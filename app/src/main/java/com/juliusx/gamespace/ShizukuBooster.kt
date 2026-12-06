package com.juliusx.gamespace

import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.hardware.display.DisplayManager
import android.os.BatteryManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.Display
import rikka.shizuku.Shizuku
import java.net.InetSocketAddress
import java.net.Socket

object ShizukuBooster {

    @Volatile
    var lastPingMs: Int = 24
        private set

    @Volatile
    var lastGameFps: Int? = null
        private set

    fun getMaxSupportedRefreshRate(context: Context): Float {
        return try {
            val dm = context.getSystemService(Context.DISPLAY_SERVICE) as DisplayManager
            val display = dm.getDisplay(Display.DEFAULT_DISPLAY)
            if (display != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                display.supportedModes.maxOfOrNull { it.refreshRate } ?: display.refreshRate
            } else {
                display?.refreshRate ?: 60f
            }
        } catch (_: Exception) {
            60f
        }
    }

    fun getDeviceTierLabel(context: Context): String {
        return try {
            val actManager = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val memInfo = ActivityManager.MemoryInfo()
            actManager.getMemoryInfo(memInfo)
            val totalGb = memInfo.totalMem / (1024f * 1024f * 1024f)
            when {
                totalGb <= 4.5f -> "LOW-END"
                totalGb <= 6.5f -> "MID"
                else -> "FLAGSHIP"
            }
        } catch (_: Exception) {
            "MID"
        }
    }

    fun measurePingMs(onResult: (Int) -> Unit) {
        val mainHandler = Handler(Looper.getMainLooper())
        val t = Thread {
            val ms = try {
                val start = SystemClock.elapsedRealtime()
                Socket().use { socket ->
                    socket.connect(InetSocketAddress("1.1.1.1", 53), 800)
                }
                (SystemClock.elapsedRealtime() - start).toInt().coerceIn(8, 250)
            } catch (_: Exception) {
                lastPingMs
            }
            lastPingMs = ms
            mainHandler.post { onResult(ms) }
        }
        t.isDaemon = true
        t.start()
    }

    fun pollRealGameFpsAsync(gamePackage: String) {
        if (!isShizukuReady()) {
            lastGameFps = null
            return
        }
        val t = Thread {
            val out = runCommandWithOutput("dumpsys gfxinfo $gamePackage framestats")
            val parsed = parseRealFpsFromGfxInfo(out)
            if (parsed != null) {
                lastGameFps = parsed
            }
        }
        t.isDaemon = true
        t.start()
    }

    private fun parseRealFpsFromGfxInfo(output: String): Int? {
        if (output.isBlank()) return null
        val vsyncTimestamps = mutableListOf<Long>()
        var inProfile = false
        for (line in output.lineSequence()) {
            val trim = line.trim()
            if (trim.startsWith("---PROFILEDATA---")) {
                inProfile = !inProfile
                continue
            }
            if (inProfile && trim.isNotEmpty() && trim[0].isDigit()) {
                val cols = trim.split(',')
                if (cols.size > 2) {
                    val ts = cols[1].toLongOrNull() ?: 0L
                    if (ts > 1_000_000_000L) {
                        vsyncTimestamps.add(ts)
                    }
                }
            }
        }
        if (vsyncTimestamps.size < 4) return null
        val latest = vsyncTimestamps.maxOrNull() ?: return null
        val within1Sec = vsyncTimestamps.count { (latest - it) in 0L..1_000_000_000L }
        return if (within1Sec in 5..144) within1Sec else null
    }

    fun applyPingGuard(gamePackage: String) {
        runCommand("cmd wifi set-power-save-mode disabled")
        runCommand("cmd content set-sync-automatically false")
        runCommand("dumpsys deviceidle whitelist +$gamePackage")
    }

    fun applyThermalGuard(enabled: Boolean) {
        if (enabled) {
            runCommand("cmd package bg-dexopt-job --cancel")
            runCommand("cmd content set-sync-automatically false")
            runCommand("cmd power set-fixed-performance-mode-enabled false")
        }
    }

    fun applyGpuScale(gamePackage: String, scale: Float, fpsCap: Int = 60) {
        val cleanScale = scale.coerceIn(0.50f, 1.0f)
        runCommand("cmd game set --mode performance --fps $fpsCap --downscale $cleanScale $gamePackage")
    }

    fun applySpoof144Profile(context: Context, gamePackage: String, profile: String) {
        if (profile == "OFF") {
            applyFpsExpander("OFF", gamePackage, context)
            return
        }
        applyFpsExpander("SPOOF144", gamePackage, context)
        applyPingGuard(gamePackage)
    }

    fun applyFpsExpander(tier: String, gamePackage: String, context: Context? = null) {
        val maxHz = if (context != null) getMaxSupportedRefreshRate(context) else 120f
        val scale = if (context != null) EnginePrefs.getRenderScale(context) else 0.75f
        when (tier) {
            "40TO60" -> {
                val targetHz = 60.0f.coerceAtMost(maxHz)
                runCommand("cmd game set --mode performance --fps 60 --downscale $scale $gamePackage")
                runCommand("settings put system peak_refresh_rate $targetHz")
                runCommand("cmd package bg-dexopt-job --cancel")
            }
            "60TO90" -> {
                val safeHz = 90.0f.coerceAtMost(maxHz)
                runCommand("settings put system peak_refresh_rate $safeHz")
                runCommand("settings put system min_refresh_rate $safeHz")
                runCommand("cmd game set --mode performance --fps ${safeHz.toInt()} --downscale $scale $gamePackage")
            }
            "90TO120" -> {
                val safeHz = 120.0f.coerceAtMost(maxHz)
                runCommand("settings put system peak_refresh_rate $safeHz")
                runCommand("settings put system min_refresh_rate $safeHz")
                runCommand("cmd game set --mode performance --fps ${safeHz.toInt()} --downscale $scale $gamePackage")
            }
            "SPOOF144" -> {
                val displayCap = 144.0f.coerceAtMost(maxHz)
                runCommand("settings put system peak_refresh_rate $displayCap")
                runCommand("settings put system min_refresh_rate $displayCap")
                runCommand("cmd game set --mode performance --fps 144 --downscale $scale $gamePackage")
            }
            else -> {
                runCommand("settings delete system peak_refresh_rate")
                runCommand("settings delete system min_refresh_rate")
            }
        }
    }

    fun applyTouchRateBoost(tier: String) {
        when (tier) {
            "360HZ" -> {
                runCommand("settings put system pointer_speed 7")
                runCommand("settings put secure long_press_timeout 180")
                runCommand("settings put secure multi_press_timeout 180")
                runCommand("settings put global window_animation_scale 0.0")
                runCommand("settings put global transition_animation_scale 0.0")
                runCommand("settings put global animator_duration_scale 0.0")
            }
            "240HZ" -> {
                runCommand("settings put system pointer_speed 5")
                runCommand("settings put secure long_press_timeout 220")
                runCommand("settings put secure multi_press_timeout 220")
                runCommand("settings put global window_animation_scale 0.5")
            }
            else -> {
                runCommand("settings put system pointer_speed 0")
                runCommand("settings put secure long_press_timeout 400")
                runCommand("settings put secure multi_press_timeout 300")
            }
        }
    }

    fun applyDiabloMode(context: Context, gamePackage: String) {
        applyThermalGuard(true)
        applyGpuScale(gamePackage, 0.50f, 144)
        applyFpsExpander("SPOOF144", gamePackage, context)
        applyTouchRateBoost("360HZ")
        boostGameAndKillLag(context, gamePackage)
        setGameDnd(true)
    }

    fun applyZeroLagLowEndFullBoost(context: Context, gamePackage: String) {
        applyThermalGuard(true)
        applyGpuScale(gamePackage, 0.50f, 60)
        applyFpsExpander(EnginePrefs.getFpsExpanderTier(context), gamePackage, context)
        applyTouchRateBoost("360HZ")
        boostGameAndKillLag(context, gamePackage)
        setGameDnd(true)
        applyDisplayClarityBoost(true)
        val plugin = AxPluginManager.loadPlugins(context).firstOrNull { it.id == "ax-julius-prime-all-in-one" }
        if (plugin != null && plugin.enabled) {
            executeSafeAxCommands(plugin.commands)
        }
    }

    fun executeSafeAxCommands(commands: List<String>) {
        for (cmd in commands) {
            if (AxPluginManager.isCommandSafe(cmd)) {
                runCommand(cmd)
            }
        }
    }

    fun restoreSafeDefaults(@Suppress("UNUSED_PARAMETER") context: Context, gamePackage: String) {
        runCommand("settings put global window_animation_scale 1.0")
        runCommand("settings put global transition_animation_scale 1.0")
        runCommand("settings put global animator_duration_scale 1.0")
        runCommand("settings put system pointer_speed 0")
        runCommand("settings put secure long_press_timeout 400")
        runCommand("settings put secure multi_press_timeout 300")
        runCommand("settings delete system peak_refresh_rate")
        runCommand("settings delete system min_refresh_rate")
        runCommand("cmd game mode standard $gamePackage")
        runCommand("cmd power set-fixed-performance-mode-enabled false")
        runCommand("cmd notification set_dnd off")
        runCommand("settings put system screen_brightness_mode 1")
        runCommand("cmd content set-sync-automatically true")
    }

    fun isShizukuReady(): Boolean {
        return try {
            Shizuku.pingBinder() && Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED
        } catch (e: Exception) {
            false
        }
    }

    fun requestShizukuPermission(requestCode: Int = 1001) {
        try {
            if (Shizuku.pingBinder() && Shizuku.checkSelfPermission() != PackageManager.PERMISSION_GRANTED) {
                Shizuku.requestPermission(requestCode)
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    private fun runCommand(cmd: String) {
        if (!isShizukuReady()) return
        try {
            val method = Shizuku::class.java.getDeclaredMethod(
                "newProcess",
                Array<String>::class.java,
                Array<String>::class.java,
                String::class.java
            )
            method.isAccessible = true
            val process = method.invoke(null, arrayOf("sh", "-c", cmd), null, null) as Process
            process.waitFor()
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    private fun runCommandWithOutput(cmd: String): String {
        if (!isShizukuReady()) return ""
        return try {
            val method = Shizuku::class.java.getDeclaredMethod(
                "newProcess",
                Array<String>::class.java,
                Array<String>::class.java,
                String::class.java
            )
            method.isAccessible = true
            val process = method.invoke(null, arrayOf("sh", "-c", cmd), null, null) as Process
            val text = process.inputStream.bufferedReader().use { it.readText() }
            process.waitFor()
            text
        } catch (_: Exception) {
            ""
        }
    }

    fun applyPrimeProFullBoost(context: Context, gamePackage: String) {
        applyPerformanceMode(context, gamePackage, EnginePrefs.getPerfMode(context))
        applyThermalGuard(EnginePrefs.isThermalGuardEnabled(context))
        applyFpsExpander(EnginePrefs.getFpsExpanderTier(context), gamePackage, context)
        applyTouchRateBoost(EnginePrefs.getTouchBoostTier(context))
        applyPingGuard(gamePackage)
        if (EnginePrefs.isDndEnabled(context)) {
            setGameDnd(true)
        }
        if (EnginePrefs.isDisplayClarityEnabled(context)) {
            applyDisplayClarityBoost(true)
        }
    }

    fun applyDisplayClarityBoost(enabled: Boolean) {
        if (enabled) {
            runCommand("settings put system screen_brightness_mode 0")
            runCommand("settings put system screen_brightness 255")
        } else {
            runCommand("settings put system screen_brightness_mode 1")
        }
    }

    fun applyPerformanceMode(context: Context, gamePackage: String, mode: String) {
        when (mode) {
            "ECO" -> {
                runCommand("cmd power set-fixed-performance-mode-enabled false")
                runCommand("cmd game mode battery $gamePackage")
                runCommand("settings put global window_animation_scale 1.0")
            }
            "BAL" -> {
                runCommand("cmd power set-fixed-performance-mode-enabled false")
                runCommand("cmd game mode standard $gamePackage")
                runCommand("cmd wifi set-power-save-mode disabled")
            }
            "WILD" -> {
                applyThermalGuard(EnginePrefs.isThermalGuardEnabled(context))
                boostGameAndKillLag(context, gamePackage)
                applyFpsExpander(EnginePrefs.getFpsExpanderTier(context), gamePackage, context)
                applyTouchRateBoost(EnginePrefs.getTouchBoostTier(context))
            }
            else -> {
                runCommand("cmd power set-fixed-performance-mode-enabled false")
                boostGameAndKillLag(context, gamePackage)
            }
        }
    }

    fun setGameDnd(enabled: Boolean) {
        runCommand(if (enabled) "cmd notification set_dnd priority" else "cmd notification set_dnd off")
    }

    fun boostGameAndKillLag(context: Context, gamePackage: String) {
        runCommand("cmd game mode performance $gamePackage")
        runCommand("cmd package bg-dexopt-job --cancel")
        applyPingGuard(gamePackage)
        runCommand("am set-standby-bucket $gamePackage active")
        runCommand("settings put global window_animation_scale 0.5")
        runCommand("settings put global transition_animation_scale 0.5")
        runCommand("settings put global animator_duration_scale 0.5")
        runCommand("am send-trim-memory $gamePackage RUNNING_LOW")
    }

    fun getDeviceHealthStats(context: Context): String {
        val actManager = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
        val memInfo = ActivityManager.MemoryInfo()
        actManager.getMemoryInfo(memInfo)
        val freeRamPct = (memInfo.availMem * 100) / memInfo.totalMem
        val tier = getDeviceTierLabel(context)
        val maxHz = getMaxSupportedRefreshRate(context).toInt()

        val intent = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        val temp = (intent?.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) ?: 0) / 10.0f
        return "$tier | RAM: ${freeRamPct}% | ${temp}°C | ${maxHz}Hz | ${lastPingMs}ms"
    }
}
