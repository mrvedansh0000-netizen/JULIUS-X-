package com.juliusx.gamespace

import android.animation.ObjectAnimator
import android.animation.PropertyValuesHolder
import android.animation.ValueAnimator
import android.app.AppOpsManager
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Process
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.view.animation.DecelerateInterpolator
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.SeekBar
import android.widget.Switch
import android.widget.TextView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import rikka.shizuku.Shizuku

class MainActivity : AppCompatActivity() {

    private lateinit var tvShizukuStatus: TextView
    private lateinit var tvMacroStatus: TextView
    private lateinit var tvLiveFps: TextView
    private lateinit var tvLiveHealth: TextView
    private lateinit var frameGraphView: FrameGraphView
    private lateinit var tvDetectedGames: TextView
    private lateinit var tvQuickSummary: TextView
    private lateinit var btnMasterPower: Button
    private lateinit var tvMasterPowerState: TextView
    private lateinit var mainCyber3dCore: Cyber3DCoreView
    private var powerPulseAnimator: ObjectAnimator? = null
    private var coreFloatAnimator: ObjectAnimator? = null
    private var pingTickCounter = 0

    private lateinit var btnDiabloMode: Button
    private lateinit var btnThermalGuard: Button
    private lateinit var btnFpsExpander: Button
    private lateinit var btnSpoofProfile: Button
    private lateinit var btnTouchBoost: Button
    private lateinit var btnTargetZone: Button
    private lateinit var btnSmoothGfxQuick: Button
    private lateinit var btnGpuScale: Button
    private lateinit var btnMultiCombo: Button
    private lateinit var switchAutoResetExit: Switch
    private lateinit var btnResetNow: Button
    private lateinit var llPluginList: LinearLayout

    private lateinit var tabEngine: View
    private lateinit var tabSens: View
    private lateinit var tabHud: View
    private lateinit var tabLag: View
    private lateinit var tabPlugins: View

    private lateinit var navEngine: TextView
    private lateinit var navSens: TextView
    private lateinit var navHud: TextView
    private lateinit var navLag: TextView
    private lateinit var navPlugins: TextView

    private var fpsMonitor: FpsMonitor? = null
    private val fpsSamples = ArrayDeque<Int>(30)

    private val openAxPluginLauncher =
        registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
            if (uri == null) return@registerForActivityResult
            try {
                val rawText = contentResolver.openInputStream(uri)?.bufferedReader()?.use { it.readText() } ?: ""
                val fileName = uri.lastPathSegment?.substringAfterLast('/') ?: "Imported AX Plugin"
                val cleanName = fileName.substringBeforeLast('.')
                val (ok, msg) = AxPluginManager.addPlugin(this, cleanName, rawText)
                Toast.makeText(this, msg, Toast.LENGTH_LONG).show()
                if (ok) refreshPluginsUi()
            } catch (_: Exception) {
                Toast.makeText(this, "Could not read AX plugin file", Toast.LENGTH_SHORT).show()
            }
        }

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

        tabEngine = findViewById(R.id.tabEngine)
        tabSens = findViewById(R.id.tabSens)
        tabHud = findViewById(R.id.tabHud)
        tabLag = findViewById(R.id.tabLag)
        tabPlugins = findViewById(R.id.tabPlugins)

        navEngine = findViewById(R.id.navEngine)
        navSens = findViewById(R.id.navSens)
        navHud = findViewById(R.id.navHud)
        navLag = findViewById(R.id.navLag)
        navPlugins = findViewById(R.id.navPlugins)

        tvShizukuStatus = findViewById(R.id.tvShizukuStatus)
        tvMacroStatus = findViewById(R.id.tvMacroStatus)
        tvLiveFps = findViewById(R.id.tvLiveFps)
        tvLiveHealth = findViewById(R.id.tvLiveHealth)
        frameGraphView = findViewById(R.id.frameGraphView)
        tvDetectedGames = findViewById(R.id.tvDetectedGames)
        tvQuickSummary = findViewById(R.id.tvQuickSummary)
        btnMasterPower = findViewById(R.id.btnMasterPower)
        tvMasterPowerState = findViewById(R.id.tvMasterPowerState)
        mainCyber3dCore = findViewById(R.id.mainCyber3dCore)

        btnDiabloMode = findViewById(R.id.btnDiabloMode)
        btnThermalGuard = findViewById(R.id.btnThermalGuard)
        btnFpsExpander = findViewById(R.id.btnFpsExpander)
        btnSpoofProfile = findViewById(R.id.btnSpoofProfile)
        btnTouchBoost = findViewById(R.id.btnTouchBoost)
        btnTargetZone = findViewById(R.id.btnTargetZone)
        btnSmoothGfxQuick = findViewById(R.id.btnSmoothGfxQuick)
        btnGpuScale = findViewById(R.id.btnGpuScale)
        btnMultiCombo = findViewById(R.id.btnMultiCombo)
        switchAutoResetExit = findViewById(R.id.switchAutoResetExit)
        btnResetNow = findViewById(R.id.btnResetNow)
        llPluginList = findViewById(R.id.llPluginList)

        coreFloatAnimator = ObjectAnimator.ofFloat(mainCyber3dCore, "translationY", -5f, 5f).apply {
            duration = 1600L
            repeatMode = ValueAnimator.REVERSE
            repeatCount = ValueAnimator.INFINITE
            start()
        }

        updateShizukuStatus(tvShizukuStatus)
        updateMacroStatus(tvMacroStatus)
        setupTabs()
        setupEngineTab()
        setupSensTab()
        setupHudTab()
        setupZeroLagTab()
        setupPluginsTab()
        selectTab(0)

        fpsMonitor = FpsMonitor { fps ->
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            if (pingTickCounter % 3 == 0) {
                ShizukuBooster.measurePingMs { }
                if (ShizukuBooster.isShizukuReady()) {
                    ShizukuBooster.pollRealGameFpsAsync(targetPkg)
                }
            }
            pingTickCounter++
            val realFps = ShizukuBooster.lastGameFps?.takeIf { ShizukuBooster.isShizukuReady() } ?: fps
            val srcTag = if (ShizukuBooster.lastGameFps != null && ShizukuBooster.isShizukuReady()) "GFX" else "DSP"
            if (fpsSamples.size >= 30) fpsSamples.removeFirst()
            fpsSamples.addLast(realFps)
            val low1Pct = fpsSamples.minOrNull() ?: realFps
            val ping = ShizukuBooster.lastPingMs
            tvLiveFps.text = "$realFps FPS ($srcTag) · 1% Low $low1Pct · ${ping}ms"
            tvLiveHealth.text = ShizukuBooster.getDeviceHealthStats(this)
            frameGraphView.pushFps(realFps)
        }
        fpsMonitor?.start()
    }

    override fun onResume() {
        super.onResume()
        if (::tvShizukuStatus.isInitialized) updateShizukuStatus(tvShizukuStatus)
        if (::tvMacroStatus.isInitialized) updateMacroStatus(tvMacroStatus)
        if (::btnMasterPower.isInitialized) refreshMasterPowerUi()
        if (::btnDiabloMode.isInitialized) refreshSafetyTogglesUi()
    }

    private fun setupTabs() {
        navEngine.setOnClickListener { selectTab(0) }
        navSens.setOnClickListener { selectTab(1) }
        navHud.setOnClickListener { selectTab(2) }
        navLag.setOnClickListener { selectTab(3) }
        navPlugins.setOnClickListener { selectTab(4) }
    }

    private fun selectTab(index: Int) {
        val tabs = listOf(tabEngine, tabSens, tabHud, tabLag, tabPlugins)
        for (i in tabs.indices) {
            if (i == index) {
                tabs[i].visibility = View.VISIBLE
                tabs[i].cameraDistance = 8000f
                tabs[i].alpha = 0f
                tabs[i].translationY = 24f
                tabs[i].rotationY = -10f
                tabs[i].animate()
                    .alpha(1f)
                    .translationY(0f)
                    .rotationY(0f)
                    .setDuration(260L)
                    .setInterpolator(DecelerateInterpolator())
                    .start()
            } else {
                tabs[i].visibility = View.GONE
            }
        }

        val navs = listOf(navEngine, navSens, navHud, navLag, navPlugins)
        for (i in navs.indices) {
            navs[i].setTextColor(
                if (i == index) Color.parseColor("#FF2E4C") else Color.parseColor("#A1A1AA")
            )
        }
    }

    private fun refreshMasterPowerUi() {
        val isOn = EnginePrefs.isEngineMasterOn(this)
        mainCyber3dCore.setActiveMode(isOn)
        mainCyber3dCore.setSpeedMultiplier(if (isOn) 1.35f else 0.35f)
        btnMasterPower.text = if (isOn) "ENGINE: ON  (TAP TO TURN OFF)" else "ENGINE: OFF  (TAP TO TURN ON)"
        btnMasterPower.setBackgroundColor(Color.parseColor(if (isOn) "#FF2E4C" else "#181A22"))
        btnMasterPower.setTextColor(Color.parseColor(if (isOn) "#FFFFFF" else "#A1A1AA"))
        tvMasterPowerState.text = if (isOn) {
            "ON · 3D Core + Thermal Guard + AI Trigger Armed"
        } else {
            "OFF · Safe Stock Defaults Ready"
        }
        tvMasterPowerState.setTextColor(Color.parseColor(if (isOn) "#10B981" else "#A1A1AA"))

        powerPulseAnimator?.cancel()
        if (isOn) {
            powerPulseAnimator = ObjectAnimator.ofPropertyValuesHolder(
                btnMasterPower,
                PropertyValuesHolder.ofFloat("scaleX", 1.0f, 1.025f),
                PropertyValuesHolder.ofFloat("scaleY", 1.0f, 1.025f)
            ).apply {
                duration = 950L
                repeatMode = ValueAnimator.REVERSE
                repeatCount = ValueAnimator.INFINITE
                start()
            }
        } else {
            btnMasterPower.scaleX = 1.0f
            btnMasterPower.scaleY = 1.0f
        }
    }

    private fun refreshSafetyTogglesUi() {
        val diablo = EnginePrefs.isDiabloMode(this)
        val thermal = EnginePrefs.isThermalGuardEnabled(this)
        val fpsTier = EnginePrefs.getFpsExpanderTier(this)
        val spoof = EnginePrefs.getSpoofProfile(this)
        val touchTier = EnginePrefs.getTouchBoostTier(this)
        val targetZone = EnginePrefs.getTargetZone(this)
        val smooth = EnginePrefs.isSmoothGraphics(this)
        val multiCombo = EnginePrefs.isMultiComboEnabled(this)

        btnDiabloMode.text = if (diablo) "DIABLO MODE: ON" else "DIABLO MODE: OFF"
        btnDiabloMode.setBackgroundColor(Color.parseColor(if (diablo) "#FF2E4C" else "#181A22"))
        btnDiabloMode.setTextColor(Color.parseColor(if (diablo) "#FFFFFF" else "#A1A1AA"))

        btnThermalGuard.text = if (thermal) "THERMAL GUARD: ON" else "THERMAL GUARD: OFF"
        btnThermalGuard.setBackgroundColor(Color.parseColor(if (thermal) "#10B981" else "#181A22"))
        btnThermalGuard.setTextColor(Color.parseColor(if (thermal) "#07070A" else "#A1A1AA"))

        val fpsLabel = when (fpsTier) {
            "40TO60" -> "FPS EXP: 40->60"
            "60TO90" -> "FPS EXP: 60->90"
            "90TO120" -> "FPS EXP: 90->120"
            "SPOOF144" -> "FPS EXP: 144Hz"
            else -> "FPS EXP: OFF"
        }
        val fpsOn = fpsTier != "OFF"
        btnFpsExpander.text = fpsLabel
        btnFpsExpander.setBackgroundColor(Color.parseColor(if (fpsOn) "#F59E0B" else "#181A22"))
        btnFpsExpander.setTextColor(Color.parseColor(if (fpsOn) "#07070A" else "#A1A1AA"))

        val spoofOn = spoof != "OFF"
        btnSpoofProfile.text = when (spoof) {
            "S24_ULTRA" -> "SPOOF: S24 ULTRA (144Hz)"
            "ROG8" -> "SPOOF: ROG 8 PRO (144Hz)"
            "IQOO12" -> "SPOOF: iQOO 12 (144Hz)"
            else -> "144Hz SPOOF: OFF"
        }
        btnSpoofProfile.setBackgroundColor(Color.parseColor(if (spoofOn) "#10B981" else "#181A22"))
        btnSpoofProfile.setTextColor(Color.parseColor(if (spoofOn) "#07070A" else "#A1A1AA"))

        val touchOn = touchTier != "OFF"
        btnTouchBoost.text = when (touchTier) {
            "360HZ" -> "TOUCH: 360HZ"
            "240HZ" -> "TOUCH: 240HZ"
            else -> "TOUCH: STD"
        }
        btnTouchBoost.setBackgroundColor(Color.parseColor(if (touchOn) "#38BDF8" else "#181A22"))
        btnTouchBoost.setTextColor(Color.parseColor(if (touchOn) "#07070A" else "#A1A1AA"))

        btnTargetZone.text = "TARGET: $targetZone"
        btnTargetZone.setBackgroundColor(Color.parseColor("#181A22"))
        btnTargetZone.setTextColor(Color.parseColor("#FF2E4C"))

        btnSmoothGfxQuick.text = if (smooth) "ULTRA SMOOTH: ON" else "ULTRA SMOOTH: OFF"
        btnSmoothGfxQuick.setBackgroundColor(Color.parseColor(if (smooth) "#10B981" else "#181A22"))
        btnSmoothGfxQuick.setTextColor(Color.parseColor(if (smooth) "#07070A" else "#A1A1AA"))

        val scale = EnginePrefs.getRenderScale(this)
        btnGpuScale.text = when {
            scale <= 0.54f -> "GPU: 0.50x EXTREME"
            scale <= 0.68f -> "GPU: 0.65x ZERO-LAG"
            scale <= 0.80f -> "GPU: 0.75x SMOOTH"
            else -> "GPU: 1.0x NATIVE"
        }
        btnGpuScale.setBackgroundColor(
            Color.parseColor(
                when {
                    scale <= 0.54f -> "#FF2E4C"
                    scale <= 0.68f -> "#10B981"
                    scale <= 0.80f -> "#F59E0B"
                    else -> "#181A22"
                }
            )
        )
        btnGpuScale.setTextColor(
            Color.parseColor(
                when {
                    scale <= 0.54f -> "#FFFFFF"
                    scale <= 0.80f -> "#07070A"
                    else -> "#A1A1AA"
                }
            )
        )

        btnMultiCombo.text = if (multiCombo) "MULTI-COMBO: ON (${EnginePrefs.getMultiComboDelayMs(this)}ms)" else "MULTI-COMBO: OFF"
        btnMultiCombo.setBackgroundColor(Color.parseColor(if (multiCombo) "#F59E0B" else "#181A22"))
        btnMultiCombo.setTextColor(Color.parseColor(if (multiCombo) "#07070A" else "#A1A1AA"))

        switchAutoResetExit.isChecked = EnginePrefs.isAutoResetOnClose(this)
    }

    private fun setupEngineTab() {
        val btnPlayVoice = findViewById<Button>(R.id.btnPlayVoice)
        val switchAlwaysFloating = findViewById<Switch>(R.id.switchAlwaysFloating)
        val btnConnectShizuku = findViewById<Button>(R.id.btnConnectShizuku)
        val btnEnableMacroAssist = findViewById<Button>(R.id.btnEnableMacroAssist)
        val btnQuickHybrid = findViewById<Button>(R.id.btnQuickHybrid)
        val btnQuickOneTap = findViewById<Button>(R.id.btnQuickOneTap)
        val btnQuickSmg = findViewById<Button>(R.id.btnQuickSmg)
        val btnMacroOff = findViewById<Button>(R.id.btnMacroOff)
        val btnMacroPro = findViewById<Button>(R.id.btnMacroPro)
        val btnMacroMax = findViewById<Button>(R.id.btnMacroMax)
        val btnPrimeProAuto = findViewById<Button>(R.id.btnPrimeProAuto)
        val btnZeroLagPcHead = findViewById<Button>(R.id.btnZeroLagPcHead)
        val btnStartEngine = findViewById<Button>(R.id.btnStartEngine)
        val btnLaunchFreeFire = findViewById<Button>(R.id.btnLaunchFreeFire)
        val btnFollowInsta = findViewById<Button>(R.id.btnFollowInsta)

        val tvCoachDiag = findViewById<TextView>(R.id.tvCoachDiag)
        val tvCoachShots = findViewById<TextView>(R.id.tvCoachShots)
        val btnCoachBody = findViewById<Button>(R.id.btnCoachBody)
        val btnCoachOver = findViewById<Button>(R.id.btnCoachOver)
        val btnCoachHead = findViewById<Button>(R.id.btnCoachHead)
        val switchAutoCoach = findViewById<Switch>(R.id.switchAutoCoach)

        btnMasterPower.setOnClickListener {
            val nextOn = !EnginePrefs.isEngineMasterOn(this)
            if (nextOn) {
                EnginePrefs.setEngineMasterOn(this, true)
                CyberVoicePlayer.playPowerOnVoice(this)
                startEngineService(silent = false, forceShowHud = true)
            } else {
                stopEngineService()
            }
            refreshMasterPowerUi()
        }

        btnPlayVoice.setOnClickListener {
            CyberVoicePlayer.playStartupVoice(this)
        }

        btnDiabloMode.setOnClickListener {
            val next = !EnginePrefs.isDiabloMode(this)
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            EnginePrefs.applyDiabloPreset(this, next)
            if (next) {
                CyberVoicePlayer.playDiabloIgnition(this)
                ShizukuBooster.applyDiabloMode(this, targetPkg)
                startEngineService(silent = true, forceShowHud = true, targetGame = targetPkg)
                Toast.makeText(this, "DIABLO MODE ON · 144Hz Spoof + 0.50x + Thermal Guard!", Toast.LENGTH_LONG).show()
            } else {
                ShizukuBooster.applyPerformanceMode(this, targetPkg, "BAL")
                Toast.makeText(this, "DIABLO MODE OFF", Toast.LENGTH_SHORT).show()
            }
            syncAllUiFromPrefs()
        }

        btnThermalGuard.setOnClickListener {
            val next = !EnginePrefs.isThermalGuardEnabled(this)
            EnginePrefs.setThermalGuardEnabled(this, next)
            ShizukuBooster.applyThermalGuard(next)
            refreshSafetyTogglesUi()
        }

        btnFpsExpander.setOnClickListener {
            val order = listOf("OFF", "40TO60", "60TO90", "90TO120", "SPOOF144")
            val cur = EnginePrefs.getFpsExpanderTier(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            EnginePrefs.setFpsExpanderTier(this, next)
            ShizukuBooster.applyFpsExpander(next, targetPkg, this)
            refreshSafetyTogglesUi()
            Toast.makeText(this, "FPS Expander: $next", Toast.LENGTH_SHORT).show()
        }

        btnSpoofProfile.setOnClickListener {
            val order = listOf("OFF", "S24_ULTRA", "ROG8", "IQOO12")
            val cur = EnginePrefs.getSpoofProfile(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            EnginePrefs.setSpoofProfile(this, next)
            ShizukuBooster.applySpoof144Profile(this, targetPkg, next)
            refreshSafetyTogglesUi()
            Toast.makeText(
                this,
                if (next == "OFF") "144Hz Spoof OFF" else "GameManager 144Hz Spoof: $next (Full Build.MODEL requires Root)",
                Toast.LENGTH_LONG
            ).show()
        }

        btnTouchBoost.setOnClickListener {
            val order = listOf("OFF", "240HZ", "360HZ")
            val cur = EnginePrefs.getTouchBoostTier(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            EnginePrefs.setTouchBoostTier(this, next)
            ShizukuBooster.applyTouchRateBoost(next)
            syncAllUiFromPrefs()
            Toast.makeText(this, "Touch Sample Boost: $next", Toast.LENGTH_SHORT).show()
        }

        btnTargetZone.setOnClickListener {
            val order = listOf("HEAD", "NECK", "CHEST")
            val cur = EnginePrefs.getTargetZone(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            EnginePrefs.setTargetZone(this, next)
            syncAllUiFromPrefs()
            Toast.makeText(this, "Target Zone Calibrated: $next", Toast.LENGTH_SHORT).show()
        }

        btnSmoothGfxQuick.setOnClickListener {
            val next = !EnginePrefs.isSmoothGraphics(this)
            EnginePrefs.setSmoothGraphics(this, next)
            syncAllUiFromPrefs()
        }

        btnGpuScale.setOnClickListener {
            val cur = EnginePrefs.getRenderScale(this)
            val next = when {
                cur > 0.90f -> 0.75f
                cur > 0.70f -> 0.65f
                cur > 0.56f -> 0.50f
                else -> 1.0f
            }
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            EnginePrefs.setRenderScale(this, next)
            ShizukuBooster.applyGpuScale(targetPkg, next)
            syncAllUiFromPrefs()
            Toast.makeText(this, "GPU Render Scale: ${next}x applied", Toast.LENGTH_SHORT).show()
        }

        btnMultiCombo.setOnClickListener {
            val next = !EnginePrefs.isMultiComboEnabled(this)
            EnginePrefs.setMultiComboEnabled(this, next)
            if (next && EnginePrefs.isEngineMasterOn(this)) {
                startEngineService(silent = true, forceShowHud = true)
            }
            refreshSafetyTogglesUi()
            Toast.makeText(
                this,
                if (next) "Multi-Button Combo Bar ON (Drag nodes 1-2-3 over buttons!)" else "Multi-Button Combo OFF",
                Toast.LENGTH_SHORT
            ).show()
        }

        switchAutoResetExit.isChecked = EnginePrefs.isAutoResetOnClose(this)
        switchAutoResetExit.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setAutoResetOnClose(this, checked)
        }

        btnResetNow.setOnClickListener {
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            EnginePrefs.resetAllSessionToggles(this)
            ShizukuBooster.restoreSafeDefaults(this, targetPkg)
            stopService(Intent(this, JuliusAutoDetectService::class.java))
            syncAllUiFromPrefs()
            refreshPluginsUi()
            Toast.makeText(this, "All tweaks OFF & stock safe defaults restored!", Toast.LENGTH_SHORT).show()
        }

        switchAlwaysFloating.isChecked = EnginePrefs.isAlwaysShowFloatingBar(this)
        switchAlwaysFloating.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setAlwaysShowFloatingBar(this, checked)
            if (EnginePrefs.isEngineMasterOn(this)) {
                startEngineService(silent = true, forceShowHud = checked)
            }
        }
        refreshMasterPowerUi()
        refreshSafetyTogglesUi()

        fun refreshCoachCard() {
            tvCoachDiag.text = EnginePrefs.getLastCoachNote(this)
            tvCoachShots.text = DragCoachEngine.getShotsSummary()
            switchAutoCoach.isChecked = EnginePrefs.isAutoCoachEnabled(this)
        }

        switchAutoCoach.isChecked = EnginePrefs.isAutoCoachEnabled(this)
        switchAutoCoach.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setAutoCoachEnabled(this, checked)
        }

        btnCoachBody.setOnClickListener {
            val res = DragCoachEngine.recordShot(this, ShotOutcome.BODY)
            syncAllUiFromPrefs()
            tvCoachDiag.text = "${res.headline}\n${res.detail}"
            tvCoachShots.text = DragCoachEngine.getShotsSummary()
        }

        btnCoachOver.setOnClickListener {
            val res = DragCoachEngine.recordShot(this, ShotOutcome.OVER)
            syncAllUiFromPrefs()
            tvCoachDiag.text = "${res.headline}\n${res.detail}"
            tvCoachShots.text = DragCoachEngine.getShotsSummary()
        }

        btnCoachHead.setOnClickListener {
            val res = DragCoachEngine.recordShot(this, ShotOutcome.HEAD)
            syncAllUiFromPrefs()
            tvCoachDiag.text = "${res.headline}\n${res.detail}"
            tvCoachShots.text = DragCoachEngine.getShotsSummary()
        }

        btnConnectShizuku.setOnClickListener {
            ShizukuBooster.requestShizukuPermission()
            updateShizukuStatus(tvShizukuStatus)
        }

        btnEnableMacroAssist.setOnClickListener {
            startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
            Toast.makeText(this, "Tap 'JULIUS X Head-Drag Macro' & turn ON", Toast.LENGTH_LONG).show()
        }

        btnQuickHybrid.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "HYBRID")
            EnginePrefs.setAimMode(this, "HEAD_DRAG")
            EnginePrefs.setMacroLevel(this, EnginePrefs.getMacroLevel(this))
            syncAllUiFromPrefs()
        }

        btnQuickOneTap.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "ONE_TAP")
            EnginePrefs.setAimMode(this, "HEAD_DRAG")
            EnginePrefs.setMacroLevel(this, EnginePrefs.getMacroLevel(this))
            syncAllUiFromPrefs()
        }

        btnQuickSmg.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "SMG_SPRAY")
            EnginePrefs.setAimMode(this, "SMOOTH")
            EnginePrefs.setMacroLevel(this, EnginePrefs.getMacroLevel(this))
            syncAllUiFromPrefs()
        }

        btnMacroOff.setOnClickListener {
            EnginePrefs.setMacroLevel(this, "OFF")
            syncAllUiFromPrefs()
        }

        btnMacroPro.setOnClickListener {
            EnginePrefs.setMacroLevel(this, "PRO")
            syncAllUiFromPrefs()
        }

        btnMacroMax.setOnClickListener {
            EnginePrefs.setMacroLevel(this, "MAX")
            syncAllUiFromPrefs()
        }

        btnPrimeProAuto.setOnClickListener {
            EnginePrefs.applyPrimeProPreset(this)
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            ShizukuBooster.applyPrimeProFullBoost(this, targetPkg)
            syncAllUiFromPrefs()
            CyberVoicePlayer.playPowerOnVoice(this)
            startEngineService(silent = true, forceShowHud = true, targetGame = targetPkg)
            tvQuickSummary.text = "ON · Prime Pro 440 DPI · 144Hz Spoof · All-Gun Hybrid"
            Toast.makeText(this, "Prime Pro + 144Hz Spoof + Game Turbo Sidebar Armed!", Toast.LENGTH_LONG).show()
        }

        btnZeroLagPcHead.setOnClickListener {
            EnginePrefs.applyZeroLagLowEndPreset(this)
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            ShizukuBooster.applyZeroLagLowEndFullBoost(this, targetPkg)
            syncAllUiFromPrefs()
            refreshPluginsUi()
            CyberVoicePlayer.playPowerOnVoice(this)
            startEngineService(silent = true, forceShowHud = true, targetGame = targetPkg)
            tvQuickSummary.text = "EXTREME 0.50x ZERO-LAG · 360 DPI · HYBRID HEAD CURVE"
            Toast.makeText(this, "Extreme 0.50x Zero-Lag + PC Hybrid Head Armed!", Toast.LENGTH_LONG).show()
        }

        btnStartEngine.setOnClickListener {
            EnginePrefs.setEngineMasterOn(this, true)
            CyberVoicePlayer.playPowerOnVoice(this)
            refreshMasterPowerUi()
            startEngineService(silent = false, forceShowHud = true, expandDeck = true)
        }

        btnLaunchFreeFire.setOnClickListener {
            val ffPkg = GameDetectorHelper.findFreeFirePackage(this)
            if (ffPkg == null) {
                Toast.makeText(this, "Install Free Fire / MAX first", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }
            EnginePrefs.setEngineMasterOn(this, true)
            refreshMasterPowerUi()
            when {
                EnginePrefs.getRenderScale(this) <= 0.68f ->
                    ShizukuBooster.applyZeroLagLowEndFullBoost(this, ffPkg)
                EnginePrefs.isDiabloMode(this) ->
                    ShizukuBooster.applyDiabloMode(this, ffPkg)
                else ->
                    ShizukuBooster.applyPrimeProFullBoost(this, ffPkg)
            }
            AxPluginManager.loadPlugins(this)
                .filter { it.enabled }
                .forEach { ShizukuBooster.executeSafeAxCommands(it.commands) }
            if (startEngineService(silent = true, forceShowHud = true, targetGame = ffPkg, expandDeck = false)) {
                val unlockIntent = Intent(this, UnlockLaunchActivity::class.java).apply {
                    putExtra(UnlockLaunchActivity.EXTRA_TARGET_PACKAGE, ffPkg)
                    putExtra(UnlockLaunchActivity.EXTRA_SPOOF_PROFILE, EnginePrefs.getSpoofProfile(this@MainActivity))
                }
                startActivity(unlockIntent)
            }
        }

        val games = GameDetectorHelper.getInstalledGames(this)
        tvDetectedGames.text = if (games.isEmpty()) {
            "No CATEGORY_GAME packages detected yet. Allow Usage Stats to auto-detect."
        } else {
            "Detected Games (${games.size}):\n" + games.joinToString("\n") { "• $it" }
        }

        btnFollowInsta.setOnClickListener {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://www.instagram.com/julius_primee/")))
        }

        refreshQuickButtons()
        refreshCoachCard()
    }

    private fun refreshQuickButtons() {
        val weapon = EnginePrefs.getWeaponStyle(this)
        val macro = EnginePrefs.getMacroLevel(this)

        val btnHybrid = findViewById<Button>(R.id.btnQuickHybrid)
        val btnOneTap = findViewById<Button>(R.id.btnQuickOneTap)
        val btnSmg = findViewById<Button>(R.id.btnQuickSmg)

        btnHybrid.setBackgroundColor(Color.parseColor(if (weapon == "HYBRID") "#FF2E4C" else "#181A22"))
        btnHybrid.setTextColor(Color.parseColor(if (weapon == "HYBRID") "#FFFFFF" else "#A1A1AA"))
        btnOneTap.setBackgroundColor(Color.parseColor(if (weapon == "ONE_TAP") "#F59E0B" else "#181A22"))
        btnOneTap.setTextColor(Color.parseColor(if (weapon == "ONE_TAP") "#07070A" else "#A1A1AA"))
        btnSmg.setBackgroundColor(Color.parseColor(if (weapon == "SMG_SPRAY") "#10B981" else "#181A22"))
        btnSmg.setTextColor(Color.parseColor(if (weapon == "SMG_SPRAY") "#07070A" else "#A1A1AA"))

        val macroMap = listOf(
            "OFF" to findViewById<Button>(R.id.btnMacroOff),
            "PRO" to findViewById<Button>(R.id.btnMacroPro),
            "MAX" to findViewById<Button>(R.id.btnMacroMax)
        )
        for ((k, b) in macroMap) {
            val active = k == macro
            b.setBackgroundColor(
                if (active) Color.parseColor(if (k == "OFF") "#F4F4F5" else "#FF2E4C")
                else Color.parseColor("#181A22")
            )
            b.setTextColor(
                if (active) Color.parseColor(if (k == "OFF") "#07070A" else "#FFFFFF")
                else Color.parseColor("#A1A1AA")
            )
        }
    }

    private fun setupSensTab() {
        val seekDpi = findViewById<SeekBar>(R.id.seekDpi)
        val tvDpiValue = findViewById<TextView>(R.id.tvDpiValue)
        val btnPrime440 = findViewById<Button>(R.id.btnPrime440)
        val btnWeaponHybrid = findViewById<Button>(R.id.btnWeaponHybrid)
        val btnWeaponOneTap = findViewById<Button>(R.id.btnWeaponOneTap)
        val btnWeaponSmg = findViewById<Button>(R.id.btnWeaponSmg)
        val btnAimSmooth = findViewById<Button>(R.id.btnAimSmooth)
        val btnAimHeadDrag = findViewById<Button>(R.id.btnAimHeadDrag)
        val btnAimFlick = findViewById<Button>(R.id.btnAimFlick)
        val btnCopySens = findViewById<Button>(R.id.btnCopySens)

        seekDpi.max = 40 // 240..640 in steps of 10
        seekDpi.progress = ((EnginePrefs.getDpi(this) - 240) / 10).coerceIn(0, 40)

        seekDpi.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, p: Int, fromUser: Boolean) {
                val dpi = 240 + p * 10
                EnginePrefs.setDpi(this@MainActivity, dpi)
                tvDpiValue.text = "$dpi DPI"
                refreshSensitivityOutput()
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        btnPrime440.setOnClickListener {
            EnginePrefs.setDpi(this, 440)
            seekDpi.progress = (440 - 240) / 10
            refreshSensitivityOutput()
        }

        btnWeaponHybrid.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "HYBRID")
            refreshSensitivityOutput()
        }

        btnWeaponOneTap.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "ONE_TAP")
            refreshSensitivityOutput()
        }

        btnWeaponSmg.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "SMG_SPRAY")
            refreshSensitivityOutput()
        }

        btnAimSmooth.setOnClickListener {
            EnginePrefs.setAimMode(this, "SMOOTH")
            refreshSensitivityOutput()
        }

        btnAimHeadDrag.setOnClickListener {
            EnginePrefs.setAimMode(this, "HEAD_DRAG")
            refreshSensitivityOutput()
        }

        btnAimFlick.setOnClickListener {
            EnginePrefs.setAimMode(this, "FLICK")
            refreshSensitivityOutput()
        }

        btnCopySens.setOnClickListener {
            val sens = SensitivityGenerator.generateFromPrefs(this)
            val summary = "JULIUS X (${EnginePrefs.getDpi(this)} DPI · ${EnginePrefs.getWeaponStyle(this)})\nGeneral: ${sens.general} | Red Dot: ${sens.redDot} | 2x: ${sens.scope2x} | 4x: ${sens.scope4x} | Gyro: ${sens.gyro}"
            val cb = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
            cb.setPrimaryClip(ClipData.newPlainText("JULIUS X Sensitivity", summary))
            Toast.makeText(this, "Sensitivity copied!", Toast.LENGTH_SHORT).show()
        }

        refreshSensitivityOutput()
    }

    private fun refreshSensitivityOutput() {
        val dpi = EnginePrefs.getDpi(this)
        val mode = EnginePrefs.getAimMode(this)
        val weapon = EnginePrefs.getWeaponStyle(this)
        val sens = SensitivityGenerator.generateFromPrefs(this)

        findViewById<TextView>(R.id.tvDpiValue).text = "$dpi DPI"
        findViewById<TextView>(R.id.tvSensGeneral).text = "${sens.general}"
        findViewById<TextView>(R.id.tvSensRedDot).text = "${sens.redDot}"
        findViewById<TextView>(R.id.tvSens2x).text = "${sens.scope2x}"
        findViewById<TextView>(R.id.tvSens4x).text = "${sens.scope4x}"
        findViewById<TextView>(R.id.tvSensGyro).text = "${sens.gyro}"

        val btnHybrid = findViewById<Button>(R.id.btnWeaponHybrid)
        val btnOneTap = findViewById<Button>(R.id.btnWeaponOneTap)
        val btnSmg = findViewById<Button>(R.id.btnWeaponSmg)
        btnHybrid.setBackgroundColor(Color.parseColor(if (weapon == "HYBRID") "#FF2E4C" else "#181A22"))
        btnHybrid.setTextColor(Color.parseColor(if (weapon == "HYBRID") "#FFFFFF" else "#A1A1AA"))
        btnOneTap.setBackgroundColor(Color.parseColor(if (weapon == "ONE_TAP") "#F59E0B" else "#181A22"))
        btnOneTap.setTextColor(Color.parseColor(if (weapon == "ONE_TAP") "#07070A" else "#A1A1AA"))
        btnSmg.setBackgroundColor(Color.parseColor(if (weapon == "SMG_SPRAY") "#10B981" else "#181A22"))
        btnSmg.setTextColor(Color.parseColor(if (weapon == "SMG_SPRAY") "#07070A" else "#A1A1AA"))

        val aimPairs = listOf(
            "SMOOTH" to findViewById<Button>(R.id.btnAimSmooth),
            "HEAD_DRAG" to findViewById<Button>(R.id.btnAimHeadDrag),
            "FLICK" to findViewById<Button>(R.id.btnAimFlick)
        )
        for ((k, b) in aimPairs) {
            val active = k == mode
            b.setBackgroundColor(
                if (active) Color.parseColor(if (k == "HEAD_DRAG") "#FF2E4C" else if (k == "SMOOTH") "#10B981" else "#F59E0B")
                else Color.parseColor("#181A22")
            )
            b.setTextColor(
                if (active) Color.parseColor(if (k == "HEAD_DRAG") "#FFFFFF" else "#07070A")
                else Color.parseColor("#A1A1AA")
            )
        }
    }

    private fun setupHudTab() {
        val previewCrosshair = findViewById<HeadLevelCrosshairView>(R.id.previewCrosshairView)
        val seekPrecision = findViewById<SeekBar>(R.id.seekPrecisionLock)
        val tvPrecision = findViewById<TextView>(R.id.tvPrecisionLockVal)
        val seekOffset = findViewById<SeekBar>(R.id.seekHorizonOffset)
        val tvOffset = findViewById<TextView>(R.id.tvHorizonOffsetVal)
        val seekScale = findViewById<SeekBar>(R.id.seekReticleScale)
        val tvScale = findViewById<TextView>(R.id.tvReticleScaleVal)
        val seekMacroLift = findViewById<SeekBar>(R.id.seekMacroLift)
        val tvMacroLift = findViewById<TextView>(R.id.tvMacroLiftVal)
        val switchMacroJHook = findViewById<Switch>(R.id.switchMacroJHook)
        val switchCircle = findViewById<Switch>(R.id.switchAdaptiveCircle)
        val switchHorizon = findViewById<Switch>(R.id.switchHudHorizon)

        val btnCircle = findViewById<Button>(R.id.btnStyleCircle)
        val btnBrackets = findViewById<Button>(R.id.btnStyleBrackets)
        val btnCross = findViewById<Button>(R.id.btnStyleCross)
        val btnDot = findViewById<Button>(R.id.btnStyleDot)

        fun refreshPreview() {
            previewCrosshair.syncFromPrefs(this)
            val lock = EnginePrefs.getPrecisionLockPct(this)
            val off = EnginePrefs.getHorizonOffsetDp(this)
            val sc = EnginePrefs.getReticleScale(this)
            val st = EnginePrefs.getReticleStyle(this)
            val lift = EnginePrefs.getMacroLiftPx(this)
            tvPrecision.text = "$lock%"
            tvOffset.text = "${off} dp"
            tvScale.text = String.format("%.1fx", sc)
            tvMacroLift.text = "${lift} px"

            val styles = listOf("CIRCLE" to btnCircle, "BRACKETS" to btnBrackets, "CROSS" to btnCross, "DOT" to btnDot)
            for ((name, btn) in styles) {
                val active = name == st
                btn.setBackgroundColor(Color.parseColor(if (active) "#FF2E4C" else "#181A22"))
                btn.setTextColor(Color.parseColor(if (active) "#FFFFFF" else "#A1A1AA"))
            }
        }

        seekPrecision.max = 100
        seekPrecision.progress = EnginePrefs.getPrecisionLockPct(this)
        seekPrecision.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, p: Int, fromUser: Boolean) {
                if (fromUser) {
                    EnginePrefs.setPrecisionLockPct(this@MainActivity, p)
                    refreshPreview()
                }
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        // -48..+24 mapped as 0..72
        seekOffset.max = 72
        seekOffset.progress = (EnginePrefs.getHorizonOffsetDp(this) + 48).coerceIn(0, 72)
        seekOffset.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, p: Int, fromUser: Boolean) {
                if (fromUser) {
                    EnginePrefs.setHorizonOffsetDp(this@MainActivity, p - 48)
                    refreshPreview()
                }
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        // 0.6..1.8 mapped as 0..12
        seekScale.max = 12
        seekScale.progress = (((EnginePrefs.getReticleScale(this) - 0.6f) * 10f).toInt()).coerceIn(0, 12)
        seekScale.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, p: Int, fromUser: Boolean) {
                if (fromUser) {
                    EnginePrefs.setReticleScale(this@MainActivity, 0.6f + p * 0.1f)
                    refreshPreview()
                }
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        // 120..340 mapped as 0..22 (step 10px)
        seekMacroLift.max = 22
        seekMacroLift.progress = ((EnginePrefs.getMacroLiftPx(this) - 120) / 10).coerceIn(0, 22)
        seekMacroLift.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, p: Int, fromUser: Boolean) {
                if (fromUser) {
                    EnginePrefs.setMacroLiftPx(this@MainActivity, 120 + p * 10)
                    refreshPreview()
                }
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        switchMacroJHook.isChecked = EnginePrefs.isMacroJHook(this)
        switchMacroJHook.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setMacroJHook(this, checked)
        }

        switchCircle.isChecked = EnginePrefs.isCircularEnabled(this)
        switchCircle.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setCircularEnabled(this, checked)
            refreshPreview()
        }

        switchHorizon.isChecked = EnginePrefs.isHorizonEnabled(this)
        switchHorizon.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setHorizonEnabled(this, checked)
            refreshPreview()
        }

        btnCircle.setOnClickListener { EnginePrefs.setReticleStyle(this, "CIRCLE"); refreshPreview() }
        btnBrackets.setOnClickListener { EnginePrefs.setReticleStyle(this, "BRACKETS"); refreshPreview() }
        btnCross.setOnClickListener { EnginePrefs.setReticleStyle(this, "CROSS"); refreshPreview() }
        btnDot.setOnClickListener { EnginePrefs.setReticleStyle(this, "DOT"); refreshPreview() }

        refreshPreview()
    }

    private fun setupZeroLagTab() {
        val switchSmoothGfx = findViewById<Switch>(R.id.switchSmoothGraphics)
        val switchTouchSpeed = findViewById<Switch>(R.id.switchMaxTouchSpeed)
        val switchDnd = findViewById<Switch>(R.id.switchZeroLagDnd)
        val switchClarity = findViewById<Switch>(R.id.switchDisplayClarity)
        val btnRunDeepBoost = findViewById<Button>(R.id.btnRunDeepBoost)

        switchSmoothGfx.isChecked = EnginePrefs.isSmoothGraphics(this)
        switchSmoothGfx.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setSmoothGraphics(this, checked)
        }

        switchTouchSpeed.isChecked = EnginePrefs.isMaxTouchSpeed(this)
        switchTouchSpeed.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setMaxTouchSpeed(this, checked)
        }

        switchDnd.isChecked = EnginePrefs.isDndEnabled(this)
        switchDnd.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setDndEnabled(this, checked)
            ShizukuBooster.setGameDnd(checked)
        }

        switchClarity.isChecked = EnginePrefs.isDisplayClarityEnabled(this)
        switchClarity.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setDisplayClarityEnabled(this, checked)
            ShizukuBooster.applyDisplayClarityBoost(checked)
        }

        btnRunDeepBoost.setOnClickListener {
            val ffPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            ShizukuBooster.applyPrimeProFullBoost(this, ffPkg)
            Toast.makeText(
                this,
                if (ShizukuBooster.isShizukuReady()) "5-Stage Zero-Lag + Brightness Clarity Executed!"
                else "Connect Shizuku first for privileged boost",
                Toast.LENGTH_SHORT
            ).show()
        }
    }

    private fun setupPluginsTab() {
        val btnImportAxFile = findViewById<Button>(R.id.btnImportAxFile)
        val etPluginName = findViewById<EditText>(R.id.etPluginName)
        val etPluginCommands = findViewById<EditText>(R.id.etPluginCommands)
        val btnAddAxPlugin = findViewById<Button>(R.id.btnAddAxPlugin)

        btnImportAxFile.setOnClickListener {
            openAxPluginLauncher.launch(arrayOf("*/*"))
        }

        btnAddAxPlugin.setOnClickListener {
            val (ok, msg) = AxPluginManager.addPlugin(
                this,
                etPluginName.text.toString(),
                etPluginCommands.text.toString()
            )
            Toast.makeText(this, msg, Toast.LENGTH_LONG).show()
            if (ok) {
                etPluginName.setText("")
                etPluginCommands.setText("")
                refreshPluginsUi()
            }
        }

        refreshPluginsUi()
    }

    private fun openPluginConfigDialog(plugin: AxPlugin) {
        val density = resources.displayMetrics.density
        val pad = (16 * density).toInt()
        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(pad, pad, pad, pad)
            setBackgroundColor(Color.parseColor("#0B0C10"))
        }

        var selectedScale = plugin.renderScale
        var selectedFps = plugin.targetFps
        var selectedTouch = plugin.touchHz

        val tvScaleLbl = TextView(this).apply {
            text = "GPU Resolution Downscale: ${String.format("%.2fx", selectedScale)}"
            setTextColor(Color.parseColor("#F4F4F5"))
            textSize = 12f
        }
        val scaleOptions = floatArrayOf(0.50f, 0.65f, 0.75f, 1.0f)
        val btnScaleCycle = Button(this).apply {
            text = "CHANGE SCALE (${String.format("%.2fx", selectedScale)})"
            setBackgroundColor(Color.parseColor("#181A22"))
            setTextColor(Color.parseColor("#10B981"))
            setOnClickListener {
                val idx = scaleOptions.indexOfFirst { kotlin.math.abs(it - selectedScale) < 0.04f }
                selectedScale = scaleOptions[(idx + 1) % scaleOptions.size]
                tvScaleLbl.text = "GPU Resolution Downscale: ${String.format("%.2fx", selectedScale)}"
                text = "CHANGE SCALE (${String.format("%.2fx", selectedScale)})"
            }
        }

        val fpsOptions = intArrayOf(60, 90, 120, 144)
        val btnFpsCycle = Button(this).apply {
            text = "TARGET FPS: ${selectedFps} FPS"
            setBackgroundColor(Color.parseColor("#181A22"))
            setTextColor(Color.parseColor("#F59E0B"))
            setOnClickListener {
                val idx = fpsOptions.indexOf(selectedFps)
                selectedFps = fpsOptions[(idx + 1) % fpsOptions.size]
                text = "TARGET FPS: ${selectedFps} FPS"
            }
        }

        val btnTouchCycle = Button(this).apply {
            text = "TOUCH SAMPLE: ${selectedTouch}Hz"
            setBackgroundColor(Color.parseColor("#181A22"))
            setTextColor(Color.parseColor("#38BDF8"))
            setOnClickListener {
                selectedTouch = if (selectedTouch >= 360) 240 else 360
                text = "TOUCH SAMPLE: ${selectedTouch}Hz"
            }
        }

        val swPing = Switch(this).apply {
            text = "Wi-Fi Power-Save Lock (Zero Ping Spike)"
            isChecked = plugin.pingLock
            setTextColor(Color.parseColor("#F4F4F5"))
        }
        val swThermal = Switch(this).apply {
            text = "Thermal Throttle Guard (Dexopt Cancel)"
            isChecked = plugin.thermalGuard
            setTextColor(Color.parseColor("#F4F4F5"))
        }

        container.addView(tvScaleLbl)
        container.addView(btnScaleCycle)
        container.addView(btnFpsCycle)
        container.addView(btnTouchCycle)
        container.addView(swPing)
        container.addView(swThermal)

        AlertDialog.Builder(this)
            .setTitle("Nebula/AstraX · ${plugin.name}")
            .setView(container)
            .setPositiveButton("SAVE & APPLY") { _, _ ->
                val pkg = GameDetectorHelper.findFreeFirePackage(this) ?: plugin.targetPackage
                val updated = AxPluginManager.updatePluginConfig(
                    this,
                    plugin.id,
                    selectedScale,
                    selectedFps,
                    selectedTouch,
                    swPing.isChecked,
                    swThermal.isChecked,
                    pkg
                )
                if (updated != null) {
                    ShizukuBooster.executeSafeAxCommands(updated.commands)
                    EnginePrefs.setRenderScale(this, selectedScale)
                    syncAllUiFromPrefs()
                    refreshPluginsUi()
                    Toast.makeText(this, "${updated.name} saved & applied!", Toast.LENGTH_SHORT).show()
                }
            }
            .setNegativeButton("CANCEL", null)
            .show()
    }

    private fun refreshPluginsUi() {
        if (!::llPluginList.isInitialized) return
        llPluginList.removeAllViews()
        val density = resources.displayMetrics.density
        val pad = (12 * density).toInt()
        val gap = (10 * density).toInt()
        val list = AxPluginManager.loadPlugins(this)

        for (plugin in list) {
            val card = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(pad, pad, pad, pad)
                background = GradientDrawable().apply {
                    setColor(Color.parseColor("#0A0B0F"))
                    cornerRadius = 12 * density
                    setStroke(2, Color.parseColor(if (plugin.enabled) "#10B981" else "#232530"))
                }
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply {
                    bottomMargin = gap
                }
            }

            val topRow = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
            }

            val titleTv = TextView(this).apply {
                text = plugin.name
                setTextColor(Color.parseColor("#F4F4F5"))
                textSize = 13f
                setTypeface(null, android.graphics.Typeface.BOLD)
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
            }

            val cfgBtn = Button(this).apply {
                text = "CONFIG"
                textSize = 10f
                setTextColor(Color.parseColor("#38BDF8"))
                setBackgroundColor(Color.parseColor("#181A22"))
                setOnClickListener { openPluginConfigDialog(plugin) }
            }

            val toggleBtn = Button(this).apply {
                text = if (plugin.enabled) "ON" else "OFF"
                textSize = 11f
                setTypeface(null, android.graphics.Typeface.BOLD)
                setTextColor(Color.parseColor(if (plugin.enabled) "#07070A" else "#A1A1AA"))
                setBackgroundColor(Color.parseColor(if (plugin.enabled) "#10B981" else "#181A22"))
                setOnClickListener {
                    val updated = AxPluginManager.togglePlugin(this@MainActivity, plugin.id)
                    if (updated != null && updated.enabled) {
                        ShizukuBooster.executeSafeAxCommands(updated.commands)
                        Toast.makeText(this@MainActivity, "${updated.name}: ON", Toast.LENGTH_SHORT).show()
                    }
                    refreshPluginsUi()
                }
            }

            val delBtn = Button(this).apply {
                text = "DEL"
                textSize = 10f
                setTextColor(Color.parseColor("#FF2E4C"))
                setBackgroundColor(Color.parseColor("#181A22"))
                setOnClickListener {
                    AxPluginManager.deletePlugin(this@MainActivity, plugin.id)
                    refreshPluginsUi()
                }
            }

            topRow.addView(titleTv)
            topRow.addView(cfgBtn)
            topRow.addView(toggleBtn)
            topRow.addView(delBtn)

            val descTv = TextView(this).apply {
                text = "${plugin.description} · ${String.format("%.2fx", plugin.renderScale)} | ${plugin.targetFps}FPS | ${plugin.commands.size} cmd"
                setTextColor(Color.parseColor("#A1A1AA"))
                textSize = 10.5f
                setPadding(0, (4 * density).toInt(), 0, 0)
            }

            card.addView(topRow)
            card.addView(descTv)
            llPluginList.addView(card)
        }
    }

    private fun syncAllUiFromPrefs() {
        findViewById<SeekBar>(R.id.seekDpi).progress = ((EnginePrefs.getDpi(this) - 240) / 10).coerceIn(0, 40)
        findViewById<SeekBar>(R.id.seekPrecisionLock).progress = EnginePrefs.getPrecisionLockPct(this)
        findViewById<TextView>(R.id.tvPrecisionLockVal).text = "${EnginePrefs.getPrecisionLockPct(this)}%"
        findViewById<SeekBar>(R.id.seekHorizonOffset).progress = (EnginePrefs.getHorizonOffsetDp(this) + 48).coerceIn(0, 72)
        findViewById<SeekBar>(R.id.seekReticleScale).progress = (((EnginePrefs.getReticleScale(this) - 0.6f) * 10f).toInt()).coerceIn(0, 12)
        findViewById<SeekBar>(R.id.seekMacroLift).progress = ((EnginePrefs.getMacroLiftPx(this) - 120) / 10).coerceIn(0, 22)
        findViewById<TextView>(R.id.tvMacroLiftVal).text = "${EnginePrefs.getMacroLiftPx(this)} px"
        findViewById<Switch>(R.id.switchMacroJHook).isChecked = EnginePrefs.isMacroJHook(this)
        findViewById<Switch>(R.id.switchAdaptiveCircle).isChecked = EnginePrefs.isCircularEnabled(this)
        findViewById<Switch>(R.id.switchHudHorizon).isChecked = EnginePrefs.isHorizonEnabled(this)
        findViewById<Switch>(R.id.switchSmoothGraphics).isChecked = EnginePrefs.isSmoothGraphics(this)
        findViewById<Switch>(R.id.switchMaxTouchSpeed).isChecked = EnginePrefs.isMaxTouchSpeed(this)
        findViewById<Switch>(R.id.switchZeroLagDnd).isChecked = EnginePrefs.isDndEnabled(this)
        findViewById<Switch>(R.id.switchDisplayClarity).isChecked = EnginePrefs.isDisplayClarityEnabled(this)
        findViewById<Switch>(R.id.switchAutoCoach).isChecked = EnginePrefs.isAutoCoachEnabled(this)
        findViewById<Switch>(R.id.switchAlwaysFloating).isChecked = EnginePrefs.isAlwaysShowFloatingBar(this)
        findViewById<TextView>(R.id.tvCoachDiag).text = EnginePrefs.getLastCoachNote(this)
        findViewById<TextView>(R.id.tvCoachShots).text = DragCoachEngine.getShotsSummary()
        findViewById<HeadLevelCrosshairView>(R.id.previewCrosshairView).syncFromPrefs(this)
        refreshMasterPowerUi()
        refreshSafetyTogglesUi()
        refreshQuickButtons()
        refreshSensitivityOutput()
    }

    private fun startEngineService(
        silent: Boolean,
        forceShowHud: Boolean = true,
        targetGame: String? = null,
        expandDeck: Boolean = false
    ): Boolean {
        if (!Settings.canDrawOverlays(this)) {
            startActivity(
                Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:$packageName"))
            )
            Toast.makeText(this, "Allow Overlay Permission (Display over other apps) first", Toast.LENGTH_LONG).show()
            return false
        }
        if (!hasUsageStatsPermission() && !EnginePrefs.isAlwaysShowFloatingBar(this)) {
            startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))
            Toast.makeText(this, "Allow Usage Access for Auto-Detect", Toast.LENGTH_SHORT).show()
            return false
        }
        EnginePrefs.setEngineMasterOn(this, true)
        val serviceIntent = Intent(this, JuliusAutoDetectService::class.java).apply {
            putExtra(JuliusAutoDetectService.EXTRA_FORCE_SHOW_HUD, forceShowHud)
            putExtra(JuliusAutoDetectService.EXTRA_EXPAND_DECK, expandDeck)
            if (targetGame != null) {
                putExtra(JuliusAutoDetectService.EXTRA_TARGET_GAME, targetGame)
            }
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(serviceIntent)
        } else {
            startService(serviceIntent)
        }
        if (!silent) {
            Toast.makeText(this, "JULIUS X Floating Game Turbo Bar Active!", Toast.LENGTH_SHORT).show()
        }
        return true
    }

    private fun stopEngineService() {
        val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
        EnginePrefs.setEngineMasterOn(this, false)
        ShizukuBooster.restoreSafeDefaults(this, targetPkg)
        stopService(Intent(this, JuliusAutoDetectService::class.java))
        Toast.makeText(this, "JULIUS X Turned OFF", Toast.LENGTH_SHORT).show()
    }

    override fun onDestroy() {
        super.onDestroy()
        coreFloatAnimator?.cancel()
        powerPulseAnimator?.cancel()
        fpsMonitor?.stop()
        Shizuku.removeRequestPermissionResultListener(shizukuPermissionListener)
        if (!isChangingConfigurations && EnginePrefs.isAutoResetOnClose(this) && !EnginePrefs.isEngineMasterOn(this)) {
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            EnginePrefs.resetAllSessionToggles(this)
            ShizukuBooster.restoreSafeDefaults(this, targetPkg)
        }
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
            tv.setTextColor(Color.parseColor("#10B981"))
        } else {
            tv.text = "SHIZUKU ENGINE: NOT CONNECTED"
            tv.setTextColor(Color.parseColor("#FF2E4C"))
        }
    }

    private fun updateMacroStatus(tv: TextView) {
        if (JuliusMacroService.isMacroServiceEnabled(this)) {
            tv.text = "MACRO ASSIST: READY (TAP HEAD BUTTON)"
            tv.setTextColor(Color.parseColor("#10B981"))
        } else {
            tv.text = "MACRO ASSIST: TAP ENABLE BELOW"
            tv.setTextColor(Color.parseColor("#F59E0B"))
        }
    }
}
