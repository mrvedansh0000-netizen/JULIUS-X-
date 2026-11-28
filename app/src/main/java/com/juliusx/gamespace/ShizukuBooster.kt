package com.juliusx.gamespace

import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.os.BatteryManager
import rikka.shizuku.Shizuku

object ShizukuBooster {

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

    // Performance Modes: ECO (Battery), BAL (Balanced), RISE (120 FPS), WILD (Max Wild Boost)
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
                runCommand("settings put global window_animation_scale 0.0")
                runCommand("settings put global transition_animation_scale 0.0")
                runCommand("settings put global animator_duration_scale 0.0")
            }
            else -> {
                // RISE Performance Mode
                runCommand("cmd power set-fixed-performance-mode-enabled false")
                boostGameAndKillLag(context, gamePackage)
            }
        }
    }

    fun setGameDnd(enabled: Boolean) {
        runCommand(if (enabled) "cmd notification set_dnd priority" else "cmd notification set_dnd off")
    }

    // 5-Stage Deep Zero-Lag Boost + ART Freeze + Ping Spike Guard
    fun boostGameAndKillLag(context: Context, gamePackage: String) {
        // 1. Force High Performance Game Mode
        runCommand("cmd game mode performance $gamePackage")
        // 2. Freeze background ART dexopt compilations so matches never micro-stutter
        runCommand("cmd package bg-dexopt-job --cancel")
        // 3. Disable Wi-Fi power-save & background auto-sync to prevent ping spikes
        runCommand("cmd wifi set-power-save-mode disabled")
        runCommand("cmd content set-sync-automatically false")
        // 4. Whitelist game from Doze & lock standby bucket to active
        runCommand("dumpsys deviceidle whitelist +$gamePackage")
        runCommand("am set-standby-bucket $gamePackage active")
        // 5. Reduce UI animation overhead & trim memory caches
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

        val intent = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        val temp = (intent?.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) ?: 0) / 10.0f
        return "RAM: ${freeRamPct}% Free | ${temp}°C"
    }
}
