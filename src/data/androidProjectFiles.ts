export interface AndroidSourceFile {
  path: string;
  label: string;
  language: 'kotlin' | 'xml' | 'gradle';
  summary: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidSourceFile[] = [
  {
    path: 'app/build.gradle.kts',
    label: 'app/build.gradle.kts',
    language: 'gradle',
    summary: 'Module Gradle configuration with Shizuku API & Provider 13.1.5 and Material Components.',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.juliusx.gamespace"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.juliusx.gamespace"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.12.0")
    implementation("androidx.appcompat:appcompat:1.6.1")
    implementation("com.google.android.material:material:1.11.0")
    implementation("dev.rikka.shizuku:api:13.1.5")
    implementation("dev.rikka.shizuku:provider:13.1.5")
}
`,
  },
  {
    path: 'build.gradle.kts',
    label: 'build.gradle.kts',
    language: 'gradle',
    summary: 'Root Gradle build file defining Android Application and Kotlin Android plugins.',
    content: `plugins {
    id("com.android.application") version "8.3.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.22" apply false
}
`,
  },
  {
    path: 'settings.gradle.kts',
    label: 'settings.gradle.kts',
    language: 'gradle',
    summary: 'Gradle project settings including Google and MavenCentral repositories.',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "JuliusXGameSpace"
include(":app")
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    label: 'AndroidManifest.xml',
    language: 'xml',
    summary: 'Permissions, Foreground Service specialUse declaration, SplashActivity, MainActivity, and ShizukuProvider.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
    <uses-permission android:name="android.permission.PACKAGE_USAGE_STATS" tools:ignore="ProtectedPermissions" />
    <uses-permission android:name="android.permission.KILL_BACKGROUND_PROCESSES" />
    <uses-permission android:name="android.permission.QUERY_ALL_PACKAGES" tools:ignore="QueryAllPackagesPermission" />

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_julius_x_logo"
        android:label="JULIUS X"
        android:roundIcon="@drawable/ic_julius_x_logo"
        android:supportsRtl="true"
        android:theme="@style/Theme.MaterialComponents.DayNight.NoActionBar">

        <activity
            android:name=".SplashActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <activity
            android:name=".MainActivity"
            android:exported="false" />

        <service
            android:name=".JuliusAutoDetectService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="game_overlay_and_fps_monitor" />
        </service>

        <provider
            android:name="rikka.shizuku.ShizukuProvider"
            android:authorities="\${applicationId}.shizuku"
            android:enabled="true"
            android:exported="true"
            android:multiprocess="false"
            android:permission="android.permission.INTERACT_ACROSS_USERS_FULL" />
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/MainActivity.kt',
    label: 'MainActivity.kt',
    language: 'kotlin',
    summary: 'Primary console screen handling Shizuku auth, DPI sensitivity calculation, installed games, and service launch.',
    content: `package com.juliusx.gamespace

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
            • General: \${sens.general}  |  Red Dot: \${sens.redDot}
            • 2x Scope: \${sens.scope2x}  |  4x Scope: \${sens.scope4x}
            • Gyroscope: \${sens.gyro}
        """.trimIndent()

        val games = GameDetectorHelper.getInstalledGames(this)
        tvDetectedGames.text = if (games.isEmpty()) {
            "No games auto-detected yet."
        } else {
            "Detected Games (\${games.size}):\n" + games.joinToString("\n") { "• \$it" }
        }

        btnStartEngine.setOnClickListener {
            if (!Settings.canDrawOverlays(this)) {
                startActivity(
                    Intent(
                        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                        Uri.parse("package:\$packageName")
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
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/SplashActivity.kt',
    label: 'SplashActivity.kt',
    language: 'kotlin',
    summary: 'Smooth animated launcher splash screen transitioning to MainActivity.',
    content: `package com.juliusx.gamespace

import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.view.animation.DecelerateInterpolator
import androidx.appcompat.app.AppCompatActivity

class SplashActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_splash)

        val root = findViewById<View>(android.R.id.content)
        root.alpha = 0f
        root.scaleX = 0.94f
        root.scaleY = 0.94f
        root.animate()
            .alpha(1f)
            .scaleX(1f)
            .scaleY(1f)
            .setDuration(550L)
            .setInterpolator(DecelerateInterpolator())
            .start()

        Handler(Looper.getMainLooper()).postDelayed({
            startActivity(Intent(this, MainActivity::class.java))
            overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out)
            finish()
        }, 1700)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/JuliusAutoDetectService.kt',
    label: 'JuliusAutoDetectService.kt',
    language: 'kotlin',
    summary: 'Foreground service monitoring foreground games and rendering a RedMagic-style side FPS pill + expandable Game Space Boost Deck.',
    content: `package com.juliusx.gamespace

import android.app.*
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.os.*
import android.view.*
import android.widget.Button
import android.widget.LinearLayout
import android.widget.Switch
import android.widget.TextView
import androidx.core.app.NotificationCompat
import kotlin.math.abs

class JuliusAutoDetectService : Service() {

    private val handler = Handler(Looper.getMainLooper())
    private lateinit var windowManager: WindowManager
    private var hudView: View? = null
    private var hudParams: WindowManager.LayoutParams? = null
    private var crosshairView: HeadLevelCrosshairView? = null
    private var fpsMonitor: FpsMonitor? = null
    private var activeGamePackage: String? = null
    private var currentMode: String = "RISE"
    private var isDeckExpanded: Boolean = false

    private val checkRunnable = object : Runnable {
        override fun run() {
            val currentApp = GameDetectorHelper.getForegroundApp(this@JuliusAutoDetectService)
            val installedGames = GameDetectorHelper.getInstalledGames(this@JuliusAutoDetectService)

            if (currentApp != null && installedGames.contains(currentApp)) {
                if (activeGamePackage != currentApp) {
                    activeGamePackage = currentApp
                    onGameDetected(currentApp)
                }
            } else if (currentApp != packageName && activeGamePackage != null) {
                activeGamePackage = null
                removeOverlays()
            }
            handler.postDelayed(this, 2000)
        }
    }

    override fun onCreate() {
        super.onCreate()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        startForeground(101, createNotification())
        handler.post(checkRunnable)
    }

    private fun onGameDetected(gamePkg: String) {
        ShizukuBooster.applyPerformanceMode(this, gamePkg, currentMode)
        showFloatingHud(gamePkg)
    }

    private fun showFloatingHud(gamePkg: String) {
        if (hudView != null) return

        val layoutFlag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            layoutFlag,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.END
            x = 0
            y = 180
        }
        hudParams = params

        val view = LayoutInflater.from(this).inflate(R.layout.layout_julius_hud, null)
        hudView = view

        val tvEdgePill = view.findViewById<TextView>(R.id.tvEdgePill)
        val panelDeck = view.findViewById<LinearLayout>(R.id.panelGameSpace)
        val btnCollapse = view.findViewById<TextView>(R.id.btnCollapseDeck)
        val tvFps = view.findViewById<TextView>(R.id.tvHudFps)
        val tvHealth = view.findViewById<TextView>(R.id.tvHudHealth)

        val btnEco = view.findViewById<Button>(R.id.btnModeEco)
        val btnBal = view.findViewById<Button>(R.id.btnModeBal)
        val btnRise = view.findViewById<Button>(R.id.btnModeRise)
        val btnWild = view.findViewById<Button>(R.id.btnModeWild)

        val switchHorizon = view.findViewById<Switch>(R.id.switchHorizonGuide)
        val switchDnd = view.findViewById<Switch>(R.id.switchDndMode)
        val btnBoost = view.findViewById<Button>(R.id.btnInstantClean)

        fun updateDeckVisibility(expanded: Boolean) {
            isDeckExpanded = expanded
            tvEdgePill.visibility = if (expanded) View.GONE else View.VISIBLE
            panelDeck.visibility = if (expanded) View.VISIBLE else View.GONE
        }

        fun highlightModeButtons(mode: String) {
            currentMode = mode
            val mapping = listOf("ECO" to btnEco, "BAL" to btnBal, "RISE" to btnRise, "WILD" to btnWild)
            for ((key, btn) in mapping) {
                val active = key == mode
                btn.setBackgroundColor(
                    if (active) Color.parseColor(if (key == "WILD") "#FF2E4C" else "#F4F4F5")
                    else Color.parseColor("#181A22")
                )
                btn.setTextColor(
                    if (active) Color.parseColor(if (key == "WILD") "#FFFFFF" else "#07070A")
                    else Color.parseColor("#A1A1AA")
                )
            }
        }

        highlightModeButtons(currentMode)
        updateDeckVisibility(false)

        // Draggable Side-Edge FPS Pill (tap to open Game Space Deck, drag up/down to reposition)
        var initialY = 0
        var initialTouchY = 0f
        var moved = false
        tvEdgePill.setOnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    initialY = params.y
                    initialTouchY = event.rawY
                    moved = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dy = (event.rawY - initialTouchY).toInt()
                    if (abs(dy) > 10) {
                        moved = true
                        params.y = (initialY + dy).coerceAtLeast(40)
                        windowManager.updateViewLayout(view, params)
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!moved) updateDeckVisibility(true)
                    true
                }
                else -> false
            }
        }

        btnCollapse.setOnClickListener { updateDeckVisibility(false) }

        btnEco.setOnClickListener {
            highlightModeButtons("ECO")
            ShizukuBooster.applyPerformanceMode(this, gamePkg, "ECO")
        }
        btnBal.setOnClickListener {
            highlightModeButtons("BAL")
            ShizukuBooster.applyPerformanceMode(this, gamePkg, "BAL")
        }
        btnRise.setOnClickListener {
            highlightModeButtons("RISE")
            ShizukuBooster.applyPerformanceMode(this, gamePkg, "RISE")
        }
        btnWild.setOnClickListener {
            highlightModeButtons("WILD")
            ShizukuBooster.applyPerformanceMode(this, gamePkg, "WILD")
        }

        fpsMonitor = FpsMonitor { fps ->
            tvEdgePill.text = "\$fps FPS ◂ \$currentMode"
            tvFps.text = "JULIUS X | \$fps FPS (\$currentMode)"
            tvHealth.text = ShizukuBooster.getDeviceHealthStats(this)
        }
        fpsMonitor?.start()

        switchHorizon.setOnCheckedChangeListener { _, isChecked ->
            if (isChecked) showHorizonCrosshair() else removeHorizonCrosshair()
        }

        switchDnd.setOnCheckedChangeListener { _, isChecked ->
            ShizukuBooster.setGameDnd(isChecked)
        }

        btnBoost.setOnClickListener {
            ShizukuBooster.boostGameAndKillLag(this, gamePkg)
        }

        windowManager.addView(view, params)
    }

    private fun showHorizonCrosshair() {
        if (crosshairView != null) return

        val layoutFlag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.MATCH_PARENT,
            layoutFlag,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE,
            PixelFormat.TRANSLUCENT
        )

        crosshairView = HeadLevelCrosshairView(this)
        windowManager.addView(crosshairView, params)
    }

    private fun removeHorizonCrosshair() {
        crosshairView?.let {
            windowManager.removeView(it)
            crosshairView = null
        }
    }

    private fun removeOverlays() {
        fpsMonitor?.stop()
        removeHorizonCrosshair()
        hudView?.let {
            windowManager.removeView(it)
            hudView = null
        }
        hudParams = null
    }

    private fun createNotification(): Notification {
        val channelId = "julius_x_engine"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                "Julius X Game Engine",
                NotificationManager.IMPORTANCE_LOW
            )
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }

        return NotificationCompat.Builder(this, channelId)
            .setContentTitle("JULIUS X Engine Active")
            .setContentText("Side FPS HUD & Wild Boost monitoring active...")
            .setSmallIcon(R.drawable.ic_julius_x_logo)
            .build()
    }

    override fun onDestroy() {
        super.onDestroy()
        handler.removeCallbacks(checkRunnable)
        removeOverlays()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/ShizukuBooster.kt',
    label: 'ShizukuBooster.kt',
    language: 'kotlin',
    summary: 'Shizuku privileged shell executor for performance game mode, animation scaling, sync pause, and memory trim.',
    content: `package com.juliusx.gamespace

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
            val process = Shizuku.newProcess(arrayOf("sh", "-c", cmd), null, null)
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
                runCommand("cmd game mode battery \$gamePackage")
                runCommand("settings put global window_animation_scale 1.0")
            }
            "BAL" -> {
                runCommand("cmd power set-fixed-performance-mode-enabled false")
                runCommand("cmd game mode standard \$gamePackage")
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
        runCommand("cmd game mode performance \$gamePackage")
        // 2. Freeze background ART dexopt compilations so matches never micro-stutter
        runCommand("cmd package bg-dexopt-job --cancel")
        // 3. Disable Wi-Fi power-save & background auto-sync to prevent ping spikes
        runCommand("cmd wifi set-power-save-mode disabled")
        runCommand("cmd content set-sync-automatically false")
        // 4. Whitelist game from Doze & lock standby bucket to active
        runCommand("dumpsys deviceidle whitelist +\$gamePackage")
        runCommand("am set-standby-bucket \$gamePackage active")
        // 5. Reduce UI animation overhead & trim memory caches
        runCommand("settings put global window_animation_scale 0.5")
        runCommand("settings put global transition_animation_scale 0.5")
        runCommand("settings put global animator_duration_scale 0.5")
        runCommand("am send-trim-memory \$gamePackage RUNNING_LOW")
    }

    fun getDeviceHealthStats(context: Context): String {
        val actManager = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
        val memInfo = ActivityManager.MemoryInfo()
        actManager.getMemoryInfo(memInfo)
        val freeRamPct = (memInfo.availMem * 100) / memInfo.totalMem

        val intent = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        val temp = (intent?.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) ?: 0) / 10.0f
        return "RAM: \${freeRamPct}% Free | \${temp}°C"
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/FpsMonitor.kt',
    label: 'FpsMonitor.kt',
    language: 'kotlin',
    summary: 'Real-time Choreographer frame callback loop calculating rendered frames per second.',
    content: `package com.juliusx.gamespace

import android.view.Choreographer

class FpsMonitor(private val onFpsUpdate: (Int) -> Unit) : Choreographer.FrameCallback {

    private var lastTimeNanos: Long = 0
    private var frameCount: Int = 0
    private var isRunning = false

    fun start() {
        if (isRunning) return
        isRunning = true
        lastTimeNanos = System.nanoTime()
        frameCount = 0
        Choreographer.getInstance().postFrameCallback(this)
    }

    fun stop() {
        isRunning = false
        Choreographer.getInstance().removeFrameCallback(this)
    }

    override fun doFrame(frameTimeNanos: Long) {
        if (!isRunning) return
        frameCount++
        val elapsedNanos = frameTimeNanos - lastTimeNanos
        if (elapsedNanos >= 1_000_000_000L) {
            val fps = (frameCount * 1_000_000_000L / elapsedNanos).toInt()
            onFpsUpdate(fps)
            frameCount = 0
            lastTimeNanos = frameTimeNanos
        }
        Choreographer.getInstance().postFrameCallback(this)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/GameDetectorHelper.kt',
    label: 'GameDetectorHelper.kt',
    language: 'kotlin',
    summary: 'Detects installed Android CATEGORY_GAME packages and polls active foreground app via UsageStatsManager.',
    content: `package com.juliusx.gamespace

import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager

object GameDetectorHelper {

    fun getInstalledGames(context: Context): List<String> {
        val pm = context.packageManager
        val apps = pm.getInstalledApplications(PackageManager.GET_META_DATA)
        val gamePackages = mutableListOf<String>()
        for (app in apps) {
            if (app.category == ApplicationInfo.CATEGORY_GAME) {
                gamePackages.add(app.packageName)
            }
        }
        return gamePackages
    }

    fun getForegroundApp(context: Context): String? {
        return try {
            val usm = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
            val time = System.currentTimeMillis()
            val stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, time - 5000, time)
            stats?.maxByOrNull { it.lastTimeUsed }?.packageName
        } catch (e: Exception) {
            null
        }
    }
}
`,
  },
    {
    path: 'app/src/main/java/com/juliusx/gamespace/SensitivityGenerator.kt',
    label: 'SensitivityGenerator.kt',
    language: 'kotlin',
    summary: 'Computes DPI-calibrated General, Red Dot, 2x, 4x, and Gyroscope values with Head-Drag curve.',
    content: `package com.juliusx.gamespace

import android.content.Context

enum class AimMode {
    SMOOTH,
    HEAD_DRAG,
    FLICK
}

data class SensitivityProfile(
    val general: Int,
    val redDot: Int,
    val scope2x: Int,
    val scope4x: Int,
    val gyro: Int
)

object SensitivityGenerator {
    fun generateBestSensitivity(
        context: Context,
        mode: AimMode = AimMode.HEAD_DRAG
    ): SensitivityProfile {
        val densityDpi = context.resources.displayMetrics.densityDpi
        val baseFactor = if (densityDpi > 420) 0.92f else 1.05f

        return when (mode) {
            AimMode.HEAD_DRAG -> {
                // Boost General & Red Dot upward drag to clear chest hitbox; tighten scopes for head-level hold
                val dragMultiplier = 1.18f
                val scopePrecision = 0.94f
                SensitivityProfile(
                    general = (165 * baseFactor * dragMultiplier).toInt().coerceIn(50, 200),
                    redDot = (140 * baseFactor * dragMultiplier).toInt().coerceIn(40, 200),
                    scope2x = (120 * baseFactor * scopePrecision).toInt().coerceIn(30, 200),
                    scope4x = (95 * baseFactor * scopePrecision).toInt().coerceIn(20, 200),
                    gyro = (280 * baseFactor * 1.05f).toInt().coerceIn(100, 400)
                )
            }
            AimMode.SMOOTH, AimMode.FLICK -> {
                val controlMultiplier = if (mode == AimMode.SMOOTH) 0.88f else 1.10f
                SensitivityProfile(
                    general = (165 * baseFactor * controlMultiplier).toInt().coerceIn(50, 200),
                    redDot = (140 * baseFactor * controlMultiplier).toInt().coerceIn(40, 200),
                    scope2x = (120 * baseFactor * controlMultiplier).toInt().coerceIn(30, 200),
                    scope4x = (95 * baseFactor * controlMultiplier).toInt().coerceIn(20, 200),
                    gyro = (280 * baseFactor).toInt().coerceIn(100, 400)
                )
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/HeadLevelCrosshairView.kt',
    label: 'HeadLevelCrosshairView.kt',
    language: 'kotlin',
    summary: 'Custom overlay View drawing the elevated head-level horizon guide and chest-to-head drag marker.',
    content: `package com.juliusx.gamespace

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.Paint
import android.view.View

class HeadLevelCrosshairView(context: Context) : View(context) {

    private val density = context.resources.displayMetrics.density
    // Slight upward offset (-12dp) keeps reticle reference aligned at head level above chest center
    var headOffsetDp: Float = -12f
    var circularOverlayEnabled: Boolean = true

    private val horizonPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#80F4F4F5")
        strokeWidth = 2f
        style = Paint.Style.STROKE
        pathEffect = DashPathEffect(floatArrayOf(18f, 12f), 0f)
    }

    private val circleOuterPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#99FF2E4C")
        strokeWidth = 2f
        style = Paint.Style.STROKE
        pathEffect = DashPathEffect(floatArrayOf(10f, 6f), 0f)
    }

    private val circleInnerPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#F0FF2E4C")
        strokeWidth = 2.5f
        style = Paint.Style.STROKE
    }

    private val reticlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#F4F4F5")
        strokeWidth = 3f
        style = Paint.Style.STROKE
    }

    private val dragGuidePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#AAFF2E4C")
        strokeWidth = 2f
        style = Paint.Style.STROKE
        pathEffect = DashPathEffect(floatArrayOf(6f, 6f), 0f)
    }

    private val dotPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#FF2E4C")
        style = Paint.Style.FILL
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val cx = width / 2f
        val cy = (height / 2f) + (headOffsetDp * density)

        // Head-level horizon guide line
        canvas.drawLine(cx - 220f, cy, cx - 28f, cy, horizonPaint)
        canvas.drawLine(cx + 28f, cy, cx + 220f, cy, horizonPaint)

        // Circular headshot precision training overlay
        if (circularOverlayEnabled) {
            canvas.drawCircle(cx, cy, 18f * density, circleOuterPaint)
            canvas.drawCircle(cx, cy, 8f * density, circleInnerPaint)
        }

        // Chest-to-head vertical drag reference tick below reticle
        val chestBaseY = cy + (26f * density)
        canvas.drawLine(cx, cy + (14f * density), cx, chestBaseY, dragGuidePaint)
        canvas.drawLine(cx - (6f * density), chestBaseY, cx + (6f * density), chestBaseY, dragGuidePaint)

        // Precision tactical crosshair brackets
        val gap = 10f
        val arm = 18f
        canvas.drawLine(cx - gap - arm, cy, cx - gap, cy, reticlePaint)
        canvas.drawLine(cx + gap, cy, cx + gap + arm, cy, reticlePaint)
        canvas.drawLine(cx, cy - gap - arm, cx, cy - gap, reticlePaint)
        canvas.drawLine(cx, cy + gap, cx, cy + gap + arm, reticlePaint)

        // Center micro dot
        canvas.drawCircle(cx, cy, 3.5f, dotPaint)
    }
}
`,
  },
  {
    path: 'app/src/main/res/layout/activity_splash.xml',
    label: 'res/layout/activity_splash.xml',
    language: 'xml',
    summary: 'Dark splash screen layout with JULIUS X emblem and wordmark.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#090C12"
    android:gravity="center"
    android:orientation="vertical"
    android:padding="32dp">

    <ImageView
        android:layout_width="88dp"
        android:layout_height="88dp"
        android:contentDescription="JULIUS X Logo"
        android:src="@drawable/ic_julius_x_logo" />

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="20dp"
        android:fontFamily="sans-serif-medium"
        android:letterSpacing="0.18"
        android:text="JULIUS X"
        android:textColor="#F1F5F9"
        android:textSize="28sp"
        android:textStyle="bold" />

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="6dp"
        android:text="GAME SPACE ENGINE"
        android:textColor="#00F0FF"
        android:textSize="12sp"
        android:letterSpacing="0.22" />
</LinearLayout>
`,
  },
  {
    path: 'app/src/main/res/layout/activity_main.xml',
    label: 'res/layout/activity_main.xml',
    language: 'xml',
    summary: 'Main dashboard XML matching all View IDs referenced in MainActivity.kt.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#090C12">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical"
        android:padding="20dp">

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="JULIUS X"
            android:textColor="#F1F5F9"
            android:textSize="24sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvShizukuStatus"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            android:background="#111622"
            android:padding="16dp"
            android:text="SHIZUKU ENGINE: NOT CONNECTED"
            android:textColor="#FF2A55"
            android:textSize="14sp"
            android:textStyle="bold" />

        <Button
            android:id="@+id/btnConnectShizuku"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginTop="12dp"
            android:backgroundTint="#1E293B"
            android:text="CONNECT SHIZUKU"
            android:textColor="#F1F5F9" />

        <TextView
            android:id="@+id/tvSensitivityResult"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="20dp"
            android:background="#111622"
            android:fontFamily="monospace"
            android:lineSpacingExtra="4dp"
            android:padding="16dp"
            android:textColor="#E2E8F0"
            android:textSize="13sp" />

        <TextView
            android:id="@+id/tvDetectedGames"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            android:background="#111622"
            android:fontFamily="monospace"
            android:lineSpacingExtra="4dp"
            android:padding="16dp"
            android:textColor="#94A3B8"
            android:textSize="13sp" />

        <Button
            android:id="@+id/btnStartEngine"
            android:layout_width="match_parent"
            android:layout_height="52dp"
            android:layout_marginTop="24dp"
            android:backgroundTint="#00F0FF"
            android:text="START JULIUS X ENGINE"
            android:textColor="#090C12"
            android:textStyle="bold" />

        <Button
            android:id="@+id/btnFollowInsta"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginTop="12dp"
            android:backgroundTint="#FF2A55"
            android:text="FOLLOW @julius_primee ON INSTAGRAM"
            android:textColor="#FFFFFF"
            android:textStyle="bold" />
    </LinearLayout>
</ScrollView>
`,
  },
  {
    path: 'app/src/main/res/layout/layout_julius_hud.xml',
    label: 'res/layout/layout_julius_hud.xml',
    language: 'xml',
    summary: 'RedMagic-style side FPS pill + expandable Game Space Boost Deck inflated by JuliusAutoDetectService.kt.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content">

    <!-- Collapsed Side-Edge FPS Pill (drag up/down or tap to open Game Space Deck) -->
    <TextView
        android:id="@+id/tvEdgePill"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:background="#E60B0C10"
        android:fontFamily="monospace"
        android:paddingLeft="12dp"
        android:paddingTop="8dp"
        android:paddingRight="10dp"
        android:paddingBottom="8dp"
        android:text="60 FPS ◂ RISE"
        android:textColor="#FF2E4C"
        android:textSize="11sp"
        android:textStyle="bold" />

    <!-- Expanded RedMagic-Style Game Space Deck -->
    <LinearLayout
        android:id="@+id/panelGameSpace"
        android:layout_width="240dp"
        android:layout_height="wrap_content"
        android:background="#F00B0C10"
        android:orientation="vertical"
        android:padding="12dp"
        android:visibility="gone">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <TextView
                android:id="@+id/tvHudFps"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:fontFamily="monospace"
                android:text="JULIUS X | 60 FPS"
                android:textColor="#FF2E4C"
                android:textSize="12sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/btnCollapseDeck"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:background="#181A22"
                android:paddingLeft="8dp"
                android:paddingTop="4dp"
                android:paddingRight="8dp"
                android:paddingBottom="4dp"
                android:text="HIDE ▸"
                android:textColor="#F4F4F5"
                android:textSize="10sp"
                android:textStyle="bold" />
        </LinearLayout>

        <TextView
            android:id="@+id/tvHudHealth"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:fontFamily="monospace"
            android:text="RAM: 68% Free | 34.0°C"
            android:textColor="#A1A1AA"
            android:textSize="11sp" />

        <!-- Performance Modes: ECO / BAL / RISE / WILD BOOST -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:orientation="horizontal">

            <Button
                android:id="@+id/btnModeEco"
                android:layout_width="0dp"
                android:layout_height="32dp"
                android:layout_marginEnd="3dp"
                android:layout_weight="1"
                android:padding="0dp"
                android:text="ECO"
                android:textSize="10sp" />

            <Button
                android:id="@+id/btnModeBal"
                android:layout_width="0dp"
                android:layout_height="32dp"
                android:layout_marginEnd="3dp"
                android:layout_weight="1"
                android:padding="0dp"
                android:text="BAL"
                android:textSize="10sp" />

            <Button
                android:id="@+id/btnModeRise"
                android:layout_width="0dp"
                android:layout_height="32dp"
                android:layout_marginEnd="3dp"
                android:layout_weight="1"
                android:padding="0dp"
                android:text="RISE"
                android:textSize="10sp" />

            <Button
                android:id="@+id/btnModeWild"
                android:layout_width="0dp"
                android:layout_height="32dp"
                android:layout_weight="1"
                android:padding="0dp"
                android:text="WILD"
                android:textSize="10sp"
                android:textStyle="bold" />
        </LinearLayout>

        <Switch
            android:id="@+id/switchHorizonGuide"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:text="Horizon + Circle Crosshair"
            android:textColor="#F4F4F5"
            android:textSize="11sp" />

        <Switch
            android:id="@+id/switchDndMode"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:text="Game DND (Mute Alerts)"
            android:textColor="#F4F4F5"
            android:textSize="11sp" />

        <Button
            android:id="@+id/btnInstantClean"
            android:layout_width="match_parent"
            android:layout_height="36dp"
            android:layout_marginTop="8dp"
            android:backgroundTint="#FF2E4C"
            android:text="ONE-TAP RAM &amp; PING CLEAN"
            android:textColor="#FFFFFF"
            android:textSize="10sp"
            android:textStyle="bold" />
    </LinearLayout>
</FrameLayout>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_julius_x_logo.xml',
    label: 'res/drawable/ic_julius_x_logo.xml',
    language: 'xml',
    summary: 'Vector drawable app icon and notification smallIcon for JULIUS X.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#090C12"
        android:pathData="M0,0h108v108h-108z" />
    <path
        android:fillColor="#00F0FF"
        android:pathData="M28,24L44,24L54,42L64,24L80,24L62,54L80,84L64,84L54,66L44,84L28,84L46,54Z" />
</vector>
`,
  },
  {
    path: 'gradle.properties',
    label: 'gradle.properties',
    language: 'gradle',
    summary: 'AndroidX and Kotlin JVM properties required for Gradle builds.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    path: 'app/proguard-rules.pro',
    label: 'app/proguard-rules.pro',
    language: 'gradle',
    summary: 'ProGuard keep rules for Shizuku AIDL and Android components.',
    content: `-keep class rikka.shizuku.** { *; }
-dontwarn rikka.shizuku.**
`,
  },
  {
    path: '.github/workflows/build-apk.yml',
    label: '.github/workflows/build-apk.yml',
    language: 'gradle',
    summary: 'GitHub Actions workflow to compile app-debug.apk automatically in the cloud.',
    content: `name: Build JULIUS X APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'
      - name: Setup Android SDK
        uses: android-actions/setup-android@v3
      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v3
        with:
          gradle-version: '8.6'
      - name: Unpack Project ZIP (if uploaded as .zip)
        run: |
          if [ ! -f build.gradle.kts ]; then
            unzip -o "*.zip"
          fi
      - name: Build Debug APK
        run: gradle assembleDebug
      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: julius-x-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
`,
  },
];
