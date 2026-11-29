package com.juliusx.gamespace

import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.os.BatteryManager
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import rikka.shizuku.Shizuku
import java.net.InetSocketAddress
import java.net.Socket

object ShizukuBooster {

    @Volatile
    var lastPingMs: Int = 24
        private set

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

    fun applyPingGuard(gamePackage: String) {
        runCommand("cmd wifi set-power-save-mode disabled")
        runCommand("cmd content set-sync-automatically false")
        runCommand("dumpsys deviceidle whitelist +$gamePackage")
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

    fun applyPocoM7FullBoost(context: Context, gamePackage: String) {
        applyPerformanceMode(context, gamePackage, EnginePrefs.getPerfMode(context))
        applyPingGuard(gamePackage)
        if (EnginePrefs.isSmoothGraphics(context)) {
            runCommand("cmd game set --mode performance --fps 120 --downscale 0.85 $gamePackage")
        }
        if (EnginePrefs.isMaxTouchSpeed(context)) {
            runCommand("settings put system pointer_speed 7")
        }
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
                runCommand("cmd power set-fixed-performance-mode-enabled true")
                boostGameAndKillLag(context, gamePackage)
                if (EnginePrefs.isSmoothGraphics(context)) {
                    runCommand("cmd game set --mode performance --fps 120 --downscale 0.85 $gamePackage")
                }
                if (EnginePrefs.isMaxTouchSpeed(context)) {
                    runCommand("settings put system pointer_speed 7")
                }
                runCommand("settings put global window_animation_scale 0.0")
                runCommand("settings put global transition_animation_scale 0.0")
                runCommand("settings put global animator_duration_scale 0.0")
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
        runCommand("am kill-all")
    }

    fun getDeviceHealthStats(context: Context): String {
        val actManager = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
        val memInfo = ActivityManager.MemoryInfo()
        actManager.getMemoryInfo(memInfo)
        val freeRamPct = (memInfo.availMem * 100) / memInfo.totalMem

        val intent = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        val temp = (intent?.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) ?: 0) / 10.0f
        return "RAM: ${freeRamPct}% Free | ${temp}°C | Ping: ${lastPingMs}ms"
    }
}
