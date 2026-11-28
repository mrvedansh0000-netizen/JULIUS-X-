package com.juliusx.gamespace

import android.app.AppOpsManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Process
import android.provider.Settings
import android.widget.Button
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import rikka.shizuku.Shizuku

class MainActivity : AppCompatActivity() {

    private lateinit var tvShizukuStatus: TextView

    private val shizukuPermissionListener =
        Shizuku.OnRequestPermissionResultListener { _, _ ->
            if (::tvShizukuStatus.isInitialized) {
                updateShizukuStatus(tvShizukuStatus)
            }
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        Shizuku.addRequestPermissionResultListener(shizukuPermissionListener)

        tvShizukuStatus = findViewById(R.id.tvShizukuStatus)
        val btnConnectShizuku = findViewById<Button>(R.id.btnConnectShizuku)
        val btnStartEngine = findViewById<Button>(R.id.btnStartEngine)
        val tvSensitivityResult = findViewById<TextView>(R.id.tvSensitivityResult)
        val tvDetectedGames = findViewById<TextView>(R.id.tvDetectedGames)

        updateShizukuStatus(tvShizukuStatus)

        btnConnectShizuku.setOnClickListener {
            ShizukuBooster.requestShizukuPermission()
            updateShizukuStatus(tvShizukuStatus)
        }

        val sens = SensitivityGenerator.generateBestSensitivity(this, AimMode.HEAD_DRAG)
        tvSensitivityResult.text = """
            HEAD-DRAG SENSITIVITY (DPI Calibrated):
            • General: ${sens.general}  |  Red Dot: ${sens.redDot}
            • 2x Scope: ${sens.scope2x}  |  4x Scope: ${sens.scope4x}
            • Gyroscope: ${sens.gyro}
        """.trimIndent()

        val games = GameDetectorHelper.getInstalledGames(this)
        tvDetectedGames.text = if (games.isEmpty()) {
            "No games auto-detected yet."
        } else {
            "Detected Games (${games.size}):\n" + games.joinToString("\n") { "• $it" }
        }

        btnStartEngine.setOnClickListener {
            if (!Settings.canDrawOverlays(this)) {
                startActivity(
                    Intent(
                        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                        Uri.parse("package:$packageName")
                    )
                )
                Toast.makeText(this, "Allow Overlay Permission first", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }
            if (!hasUsageStatsPermission()) {
                startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))
                Toast.makeText(this, "Allow Usage Access for Auto-Detect", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            val serviceIntent = Intent(this, JuliusAutoDetectService::class.java)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                startForegroundService(serviceIntent)
            } else {
                startService(serviceIntent)
            }
            Toast.makeText(this, "JULIUS X Engine Activated!", Toast.LENGTH_SHORT).show()
        }

        findViewById<Button>(R.id.btnFollowInsta).setOnClickListener {
            val instaIntent = Intent(
                Intent.ACTION_VIEW,
                Uri.parse("https://www.instagram.com/julius_primee/")
            )
            startActivity(instaIntent)
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        Shizuku.removeRequestPermissionResultListener(shizukuPermissionListener)
    }

    private fun hasUsageStatsPermission(): Boolean {
        val appOps = getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            appOps.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), packageName)
        } else {
            @Suppress("DEPRECATION")
            appOps.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), packageName)
        }
        return mode == AppOpsManager.MODE_ALLOWED
    }

    private fun updateShizukuStatus(tv: TextView) {
        if (ShizukuBooster.isShizukuReady()) {
            tv.text = "SHIZUKU ENGINE: CONNECTED (MAX BOOST)"
            tv.setTextColor(Color.parseColor("#00F0FF"))
        } else {
            tv.text = "SHIZUKU ENGINE: NOT CONNECTED"
            tv.setTextColor(Color.parseColor("#FF2A55"))
        }
    }
}
