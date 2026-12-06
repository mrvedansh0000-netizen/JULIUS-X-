package com.juliusx.gamespace

import android.app.*
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.os.*
import android.view.*
import android.view.animation.DecelerateInterpolator
import android.view.animation.OvershootInterpolator
import android.widget.Button
import android.widget.LinearLayout
import android.widget.Switch
import android.widget.TextView
import android.widget.Toast
import androidx.core.app.NotificationCompat
import kotlin.math.abs

class JuliusAutoDetectService : Service() {

    companion object {
        const val EXTRA_FORCE_SHOW_HUD = "force_show_hud"
        const val EXTRA_TARGET_GAME = "target_game"
        const val EXTRA_EXPAND_DECK = "expand_deck"
    }

    private val handler = Handler(Looper.getMainLooper())
    private lateinit var windowManager: WindowManager
    private var hudView: View? = null
    private var macroTriggerView: View? = null
    private var macroTriggerParams: WindowManager.LayoutParams? = null
    private var comboBarView: View? = null
    private var comboBarParams: WindowManager.LayoutParams? = null
    private val comboNodeViews = mutableListOf<TextView>()
    private val comboNodeParams = mutableListOf<WindowManager.LayoutParams>()
    private var crosshairView: HeadLevelCrosshairView? = null
    private var fpsMonitor: FpsMonitor? = null
    private var activeGamePackage: String? = null
    private var hudPingTick = 0
    private var expandDeckCallback: ((Boolean) -> Unit)? = null

    private val overlayUpdateReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            crosshairView?.syncFromPrefs(this@JuliusAutoDetectService)
            hudView?.findViewById<TextView>(R.id.tvHudCoachNote)?.text =
                EnginePrefs.getLastCoachNote(this@JuliusAutoDetectService)
            if (EnginePrefs.isHorizonEnabled(this@JuliusAutoDetectService)) {
                if (activeGamePackage != null) showHorizonCrosshair()
            } else {
                removeHorizonCrosshair()
            }
            if (EnginePrefs.getMacroLevel(this@JuliusAutoDetectService) != "OFF") {
                if (activeGamePackage != null) showMacroTriggerOverlay()
            } else {
                removeMacroTriggerOverlay()
            }
            if (EnginePrefs.isMultiComboEnabled(this@JuliusAutoDetectService)) {
                if (activeGamePackage != null) showMultiComboOverlay()
            } else {
                removeMultiComboOverlay()
            }
        }
    }

    private val checkRunnable = object : Runnable {
        override fun run() {
            if (!EnginePrefs.isEngineMasterOn(this@JuliusAutoDetectService)) {
                removeOverlays()
                stopSelf()
                return
            }

            val currentApp = GameDetectorHelper.getForegroundApp(this@JuliusAutoDetectService)
            val installedGames = GameDetectorHelper.getInstalledGames(this@JuliusAutoDetectService)

            if (currentApp != null && installedGames.contains(currentApp)) {
                if (activeGamePackage != currentApp || hudView == null) {
                    activeGamePackage = currentApp
                    onGameDetected(currentApp)
                }
            } else if (EnginePrefs.isAlwaysShowFloatingBar(this@JuliusAutoDetectService)) {
                val fallbackPkg = activeGamePackage
                    ?: GameDetectorHelper.findFreeFirePackage(this@JuliusAutoDetectService)
                    ?: "com.dts.freefiremax"
                if (hudView == null) {
                    activeGamePackage = fallbackPkg
                    showFloatingHud(fallbackPkg)
                }
            } else if (currentApp != packageName && activeGamePackage != null) {
                activeGamePackage = null
                removeOverlays()
            }
            handler.postDelayed(this, 1600)
        }
    }

    override fun onCreate() {
        super.onCreate()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(
                overlayUpdateReceiver,
                IntentFilter(EnginePrefs.ACTION_OVERLAY_UPDATE),
                Context.RECEIVER_NOT_EXPORTED
            )
        } else {
            registerReceiver(overlayUpdateReceiver, IntentFilter(EnginePrefs.ACTION_OVERLAY_UPDATE))
        }
        startForeground(101, createNotification())
        handler.post(checkRunnable)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (!EnginePrefs.isEngineMasterOn(this)) {
            removeOverlays()
            stopSelf()
            return START_NOT_STICKY
        }

        val forceShow = intent?.getBooleanExtra(EXTRA_FORCE_SHOW_HUD, false) ?: false
        val expandDeck = intent?.getBooleanExtra(EXTRA_EXPAND_DECK, false) ?: false
        val targetGame = intent?.getStringExtra(EXTRA_TARGET_GAME)
        if (forceShow || expandDeck || EnginePrefs.isAlwaysShowFloatingBar(this)) {
            val pkg = targetGame
                ?: activeGamePackage
                ?: GameDetectorHelper.findFreeFirePackage(this)
                ?: "com.dts.freefiremax"
            activeGamePackage = pkg
            showFloatingHud(pkg)
            if (expandDeck) {
                expandDeckCallback?.invoke(true)
            }
            if (EnginePrefs.isHorizonEnabled(this)) showHorizonCrosshair()
            if (EnginePrefs.getMacroLevel(this) != "OFF") showMacroTriggerOverlay()
            if (EnginePrefs.isMultiComboEnabled(this)) showMultiComboOverlay()
        }
        return START_STICKY
    }

    private fun onGameDetected(gamePkg: String) {
        val mode = EnginePrefs.getPerfMode(this)
        ShizukuBooster.applyPerformanceMode(this, gamePkg, mode)
        showFloatingHud(gamePkg)
        if (EnginePrefs.isHorizonEnabled(this)) {
            showHorizonCrosshair()
        }
        if (EnginePrefs.getMacroLevel(this) != "OFF") {
            showMacroTriggerOverlay()
        }
        if (EnginePrefs.isMultiComboEnabled(this)) {
            showMultiComboOverlay()
        }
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

        val view = LayoutInflater.from(this).inflate(R.layout.layout_julius_hud, null)
        hudView = view

        val density = resources.displayMetrics.density
        val tvEdgePill = view.findViewById<TextView>(R.id.tvEdgePill)
        val panelDeck = view.findViewById<LinearLayout>(R.id.panelGameSpace)

        // Game Turbo Glass Styling
        tvEdgePill.background = GradientDrawable().apply {
            setColor(Color.parseColor("#E60B0C10"))
            cornerRadii = floatArrayOf(18 * density, 18 * density, 0f, 0f, 0f, 0f, 18 * density, 18 * density)
            setStroke((1.5f * density).toInt(), Color.parseColor("#CCFF2E4C"))
        }
        panelDeck.background = GradientDrawable().apply {
            setColor(Color.parseColor("#F0090B10"))
            cornerRadius = 18 * density
            setStroke((1.5f * density).toInt(), Color.parseColor("#88FF2E4C"))
        }

        val btnCollapse = view.findViewById<TextView>(R.id.btnCollapseDeck)
        val btnDeckPowerOff = view.findViewById<TextView>(R.id.btnDeckPowerOff)
        val tvFps = view.findViewById<TextView>(R.id.tvHudFps)
        val tvHealth = view.findViewById<TextView>(R.id.tvHudHealth)

        val btnEco = view.findViewById<Button>(R.id.btnModeEco)
        val btnBal = view.findViewById<Button>(R.id.btnModeBal)
        val btnRise = view.findViewById<Button>(R.id.btnModeRise)
        val btnWild = view.findViewById<Button>(R.id.btnModeWild)

        val btnDeckFpsExp = view.findViewById<Button>(R.id.btnDeckFpsExpander)
        val btnDeckTouch = view.findViewById<Button>(R.id.btnDeckTouchBoost)
        val btnDeckZone = view.findViewById<Button>(R.id.btnDeckZone)

        val btnAimHybrid = view.findViewById<Button>(R.id.btnDeckHybrid)
        val btnAimOneTap = view.findViewById<Button>(R.id.btnDeckOneTap)
        val btnAimSmg = view.findViewById<Button>(R.id.btnDeckSmg)
        val btnDeckPrimePro = view.findViewById<Button>(R.id.btnDeckPrimePro)
        val btnDeckSpoof = view.findViewById<Button>(R.id.btnDeckSpoof)
        val btnDeckCombo = view.findViewById<Button>(R.id.btnDeckCombo)
        val btnDeckGpuScale = view.findViewById<Button>(R.id.btnDeckGpuScale)
        val btnDeckZeroLag = view.findViewById<Button>(R.id.btnDeckZeroLag)

        val btnDeckMacroOff = view.findViewById<Button>(R.id.btnDeckMacroOff)
        val btnDeckMacroPro = view.findViewById<Button>(R.id.btnDeckMacroPro)
        val btnDeckMacroMax = view.findViewById<Button>(R.id.btnDeckMacroMax)

        val tvHudCoachNote = view.findViewById<TextView>(R.id.tvHudCoachNote)
        val btnHudHitBody = view.findViewById<Button>(R.id.btnHudHitBody)
        val btnHudOverHead = view.findViewById<Button>(R.id.btnHudOverHead)
        val btnHudHitHead = view.findViewById<Button>(R.id.btnHudHitHead)

        val switchHorizon = view.findViewById<Switch>(R.id.switchHorizonGuide)
        val switchDnd = view.findViewById<Switch>(R.id.switchDndMode)
        val switchClarityHud = view.findViewById<Switch>(R.id.switchDisplayClarityHud)
        val btnBoost = view.findViewById<Button>(R.id.btnInstantClean)

        fun updateDeckVisibility(expanded: Boolean) {
            if (expanded) {
                tvEdgePill.visibility = View.GONE
                panelDeck.visibility = View.VISIBLE
                panelDeck.cameraDistance = 8000f
                panelDeck.alpha = 0f
                panelDeck.translationX = 96f
                panelDeck.rotationY = 18f
                panelDeck.scaleX = 0.88f
                panelDeck.scaleY = 0.92f
                panelDeck.animate()
                    .alpha(1f)
                    .translationX(0f)
                    .rotationY(0f)
                    .scaleX(1f)
                    .scaleY(1f)
                    .setDuration(280L)
                    .setInterpolator(OvershootInterpolator(1.05f))
                    .start()
            } else {
                panelDeck.animate()
                    .alpha(0f)
                    .translationX(60f)
                    .setDuration(150L)
                    .withEndAction {
                        panelDeck.visibility = View.GONE
                        panelDeck.alpha = 1f
                        panelDeck.translationX = 0f
                        tvEdgePill.visibility = View.VISIBLE
                    }
                    .start()
            }
        }
        expandDeckCallback = { open -> updateDeckVisibility(open) }

        fun refreshDeckButtons() {
            val mode = EnginePrefs.getPerfMode(this)
            val weapon = EnginePrefs.getWeaponStyle(this)
            val macro = EnginePrefs.getMacroLevel(this)
            val spoof = EnginePrefs.getSpoofProfile(this)
            val comboOn = EnginePrefs.isMultiComboEnabled(this)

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

            btnAimHybrid.setBackgroundColor(Color.parseColor(if (weapon == "HYBRID") "#FF2E4C" else "#181A22"))
            btnAimHybrid.setTextColor(Color.parseColor(if (weapon == "HYBRID") "#FFFFFF" else "#A1A1AA"))
            btnAimOneTap.setBackgroundColor(Color.parseColor(if (weapon == "ONE_TAP") "#F59E0B" else "#181A22"))
            btnAimOneTap.setTextColor(Color.parseColor(if (weapon == "ONE_TAP") "#07070A" else "#A1A1AA"))
            btnAimSmg.setBackgroundColor(Color.parseColor(if (weapon == "SMG_SPRAY") "#10B981" else "#181A22"))
            btnAimSmg.setTextColor(Color.parseColor(if (weapon == "SMG_SPRAY") "#07070A" else "#A1A1AA"))

            val macroButtons = listOf("OFF" to btnDeckMacroOff, "PRO" to btnDeckMacroPro, "MAX" to btnDeckMacroMax)
            for ((mKey, mBtn) in macroButtons) {
                val active = mKey == macro
                mBtn.setBackgroundColor(
                    if (active) Color.parseColor(if (mKey == "OFF") "#F4F4F5" else "#FF2E4C")
                    else Color.parseColor("#181A22")
                )
                mBtn.setTextColor(
                    if (active) Color.parseColor(if (mKey == "OFF") "#07070A" else "#FFFFFF")
                    else Color.parseColor("#A1A1AA")
                )
            }

            val fpsTier = EnginePrefs.getFpsExpanderTier(this)
            val touchTier = EnginePrefs.getTouchBoostTier(this)
            val zone = EnginePrefs.getTargetZone(this)
            btnDeckFpsExp.text = when (fpsTier) {
                "40TO60" -> "40->60"
                "60TO90" -> "60->90"
                "90TO120" -> "90->120"
                "SPOOF144" -> "144Hz"
                else -> "FPS:OFF"
            }
            btnDeckFpsExp.setBackgroundColor(Color.parseColor(if (fpsTier == "OFF") "#181A22" else "#10B981"))
            btnDeckFpsExp.setTextColor(Color.parseColor(if (fpsTier == "OFF") "#A1A1AA" else "#07070A"))

            btnDeckTouch.text = when (touchTier) {
                "360HZ" -> "360Hz"
                "240HZ" -> "240Hz"
                else -> "TCH:STD"
            }
            btnDeckTouch.setBackgroundColor(Color.parseColor(if (touchTier == "OFF") "#181A22" else "#38BDF8"))
            btnDeckTouch.setTextColor(Color.parseColor(if (touchTier == "OFF") "#A1A1AA" else "#07070A"))

            btnDeckZone.text = "AIM:$zone"
            btnDeckZone.setBackgroundColor(Color.parseColor("#FF2E4C"))
            btnDeckZone.setTextColor(Color.parseColor("#FFFFFF"))

            btnDeckSpoof.text = if (spoof == "OFF") "SPOOF:OFF" else "144Hz:${spoof.take(3)}"
            btnDeckSpoof.setBackgroundColor(Color.parseColor(if (spoof == "OFF") "#181A22" else "#10B981"))
            btnDeckSpoof.setTextColor(Color.parseColor(if (spoof == "OFF") "#A1A1AA" else "#07070A"))

            btnDeckCombo.text = if (comboOn) "COMBO:ON" else "COMBO:OFF"
            btnDeckCombo.setBackgroundColor(Color.parseColor(if (comboOn) "#F59E0B" else "#181A22"))
            btnDeckCombo.setTextColor(Color.parseColor(if (comboOn) "#07070A" else "#A1A1AA"))

            val scale = EnginePrefs.getRenderScale(this)
            btnDeckGpuScale.text = when {
                scale <= 0.54f -> "GPU:0.50x"
                scale <= 0.68f -> "GPU:0.65x"
                scale <= 0.80f -> "GPU:0.75x"
                else -> "GPU:1.0x"
            }
            btnDeckGpuScale.setBackgroundColor(
                Color.parseColor(
                    when {
                        scale <= 0.54f -> "#FF2E4C"
                        scale <= 0.68f -> "#10B981"
                        scale <= 0.80f -> "#F59E0B"
                        else -> "#181A22"
                    }
                )
            )
            btnDeckGpuScale.setTextColor(
                Color.parseColor(
                    when {
                        scale <= 0.54f -> "#FFFFFF"
                        scale <= 0.80f -> "#07070A"
                        else -> "#A1A1AA"
                    }
                )
            )

            tvHudCoachNote.text = EnginePrefs.getLastCoachNote(this)
            switchHorizon.isChecked = EnginePrefs.isHorizonEnabled(this)
            switchDnd.isChecked = EnginePrefs.isDndEnabled(this)
            switchClarityHud.isChecked = EnginePrefs.isDisplayClarityEnabled(this)
        }

        refreshDeckButtons()
        panelDeck.visibility = View.GONE
        tvEdgePill.visibility = View.VISIBLE

        var initialY = 0
        var initialTouchX = 0f
        var initialTouchY = 0f
        var moved = false
        var swipedOpen = false
        tvEdgePill.setOnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    initialY = params.y
                    initialTouchX = event.rawX
                    initialTouchY = event.rawY
                    moved = false
                    swipedOpen = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dxLeft = initialTouchX - event.rawX
                    val dy = (event.rawY - initialTouchY).toInt()
                    if (dxLeft > 28f && !swipedOpen) {
                        swipedOpen = true
                        moved = true
                        updateDeckVisibility(true)
                    } else if (abs(dy) > 10 && !swipedOpen) {
                        moved = true
                        params.y = (initialY + dy).coerceAtLeast(40)
                        windowManager.updateViewLayout(view, params)
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!moved && !swipedOpen) updateDeckVisibility(true)
                    true
                }
                else -> false
            }
        }

        btnDeckFpsExp.setOnClickListener {
            val order = listOf("OFF", "40TO60", "60TO90", "90TO120", "SPOOF144")
            val cur = EnginePrefs.getFpsExpanderTier(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            EnginePrefs.setFpsExpanderTier(this, next)
            ShizukuBooster.applyFpsExpander(next, gamePkg, this)
            refreshDeckButtons()
        }

        btnDeckSpoof.setOnClickListener {
            val order = listOf("OFF", "S24_ULTRA", "ROG8", "IQOO12")
            val cur = EnginePrefs.getSpoofProfile(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            EnginePrefs.setSpoofProfile(this, next)
            ShizukuBooster.applySpoof144Profile(this, gamePkg, next)
            refreshDeckButtons()
        }

        btnDeckCombo.setOnClickListener {
            val next = !EnginePrefs.isMultiComboEnabled(this)
            EnginePrefs.setMultiComboEnabled(this, next)
            if (next) showMultiComboOverlay() else removeMultiComboOverlay()
            refreshDeckButtons()
        }

        btnDeckTouch.setOnClickListener {
            val order = listOf("OFF", "240HZ", "360HZ")
            val cur = EnginePrefs.getTouchBoostTier(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            EnginePrefs.setTouchBoostTier(this, next)
            ShizukuBooster.applyTouchRateBoost(next)
            refreshDeckButtons()
        }

        btnDeckZone.setOnClickListener {
            val order = listOf("HEAD", "NECK", "CHEST")
            val cur = EnginePrefs.getTargetZone(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            EnginePrefs.setTargetZone(this, next)
            refreshDeckButtons()
            crosshairView?.syncFromPrefs(this)
        }

        btnDeckGpuScale.setOnClickListener {
            val cur = EnginePrefs.getRenderScale(this)
            val next = when {
                cur > 0.90f -> 0.75f
                cur > 0.70f -> 0.65f
                cur > 0.56f -> 0.50f
                else -> 1.0f
            }
            EnginePrefs.setRenderScale(this, next)
            ShizukuBooster.applyGpuScale(gamePkg, next)
            refreshDeckButtons()
        }

        btnDeckZeroLag.setOnClickListener {
            EnginePrefs.applyZeroLagLowEndPreset(this)
            ShizukuBooster.applyZeroLagLowEndFullBoost(this, gamePkg)
            refreshDeckButtons()
            showHorizonCrosshair()
            showMacroTriggerOverlay()
        }

        btnCollapse.setOnClickListener { updateDeckVisibility(false) }

        btnDeckPowerOff.setOnClickListener {
            EnginePrefs.resetAllSessionToggles(this)
            ShizukuBooster.restoreSafeDefaults(this, gamePkg)
            removeOverlays()
            stopSelf()
        }

        btnEco.setOnClickListener {
            EnginePrefs.setPerfMode(this, "ECO")
            refreshDeckButtons()
            ShizukuBooster.applyPerformanceMode(this, gamePkg, "ECO")
        }
        btnBal.setOnClickListener {
            EnginePrefs.setPerfMode(this, "BAL")
            refreshDeckButtons()
            ShizukuBooster.applyPerformanceMode(this, gamePkg, "BAL")
        }
        btnRise.setOnClickListener {
            EnginePrefs.setPerfMode(this, "RISE")
            refreshDeckButtons()
            ShizukuBooster.applyPerformanceMode(this, gamePkg, "RISE")
        }
        btnWild.setOnClickListener {
            EnginePrefs.setPerfMode(this, "WILD")
            refreshDeckButtons()
            ShizukuBooster.applyPerformanceMode(this, gamePkg, "WILD")
        }

        btnAimHybrid.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "HYBRID")
            EnginePrefs.setAimMode(this, "HEAD_DRAG")
            EnginePrefs.setMacroLevel(this, EnginePrefs.getMacroLevel(this))
            refreshDeckButtons()
            crosshairView?.syncFromPrefs(this)
        }

        btnAimOneTap.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "ONE_TAP")
            EnginePrefs.setAimMode(this, "HEAD_DRAG")
            EnginePrefs.setMacroLevel(this, EnginePrefs.getMacroLevel(this))
            refreshDeckButtons()
            crosshairView?.syncFromPrefs(this)
        }

        btnAimSmg.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "SMG_SPRAY")
            EnginePrefs.setAimMode(this, "SMOOTH")
            EnginePrefs.setMacroLevel(this, EnginePrefs.getMacroLevel(this))
            refreshDeckButtons()
            crosshairView?.syncFromPrefs(this)
        }

        btnDeckPrimePro.setOnClickListener {
            EnginePrefs.applyPrimeProPreset(this)
            ShizukuBooster.applyPrimeProFullBoost(this, gamePkg)
            refreshDeckButtons()
            showHorizonCrosshair()
            showMacroTriggerOverlay()
        }

        btnDeckMacroOff.setOnClickListener {
            EnginePrefs.setMacroLevel(this, "OFF")
            refreshDeckButtons()
            removeMacroTriggerOverlay()
        }

        btnDeckMacroPro.setOnClickListener {
            EnginePrefs.setMacroLevel(this, "PRO")
            refreshDeckButtons()
            showMacroTriggerOverlay()
        }

        btnDeckMacroMax.setOnClickListener {
            EnginePrefs.setMacroLevel(this, "MAX")
            refreshDeckButtons()
            showMacroTriggerOverlay()
        }

        btnHudHitBody.setOnClickListener {
            val res = DragCoachEngine.recordShot(this, ShotOutcome.BODY)
            tvHudCoachNote.text = res.headline
            refreshDeckButtons()
            crosshairView?.syncFromPrefs(this)
        }

        btnHudOverHead.setOnClickListener {
            val res = DragCoachEngine.recordShot(this, ShotOutcome.OVER)
            tvHudCoachNote.text = res.headline
            refreshDeckButtons()
            crosshairView?.syncFromPrefs(this)
        }

        btnHudHitHead.setOnClickListener {
            val res = DragCoachEngine.recordShot(this, ShotOutcome.HEAD)
            tvHudCoachNote.text = res.headline
            refreshDeckButtons()
            crosshairView?.syncFromPrefs(this)
        }

        fpsMonitor = FpsMonitor { fps ->
            val modeLabel = EnginePrefs.getPerfMode(this)
            if (hudPingTick % 3 == 0) {
                ShizukuBooster.measurePingMs { }
                if (ShizukuBooster.isShizukuReady()) {
                    ShizukuBooster.pollRealGameFpsAsync(activeGamePackage ?: gamePkg)
                }
            }
            hudPingTick++
            val realFps = ShizukuBooster.lastGameFps?.takeIf { ShizukuBooster.isShizukuReady() } ?: fps
            val ping = ShizukuBooster.lastPingMs
            tvEdgePill.text = "⚡ JX\n$realFps FPS · ${ping}ms"
            tvFps.text = "JULIUS X | $realFps FPS · ${ping}ms ($modeLabel)"
            tvHealth.text = ShizukuBooster.getDeviceHealthStats(this)
        }
        fpsMonitor?.start()

        switchHorizon.setOnCheckedChangeListener { _, isChecked ->
            EnginePrefs.setHorizonEnabled(this, isChecked)
            if (isChecked) showHorizonCrosshair() else removeHorizonCrosshair()
        }

        switchDnd.setOnCheckedChangeListener { _, isChecked ->
            EnginePrefs.setDndEnabled(this, isChecked)
            ShizukuBooster.setGameDnd(isChecked)
        }

        switchClarityHud.setOnCheckedChangeListener { _, isChecked ->
            EnginePrefs.setDisplayClarityEnabled(this, isChecked)
            ShizukuBooster.applyDisplayClarityBoost(isChecked)
        }

        btnBoost.setOnClickListener {
            ShizukuBooster.boostGameAndKillLag(this, gamePkg)
        }

        windowManager.addView(view, params)
    }

    private fun showMultiComboOverlay() {
        if (comboBarView != null) return
        val layoutFlag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }
        val density = resources.displayMetrics.density
        val defaultNodePositions = listOf(180 to 460, 320 to 360, 440 to 460)
        val nodeColors = listOf("#FF2E4C", "#F59E0B", "#10B981")

        defaultNodePositions.forEachIndexed { idx, (defX, defY) ->
            val nodeParams = WindowManager.LayoutParams(
                (38 * density).toInt(),
                (38 * density).toInt(),
                layoutFlag,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
                PixelFormat.TRANSLUCENT
            ).apply {
                gravity = Gravity.BOTTOM or Gravity.END
                x = EnginePrefs.getComboNodeX(this@JuliusAutoDetectService, idx, defX)
                y = EnginePrefs.getComboNodeY(this@JuliusAutoDetectService, idx, defY)
            }
            val nodeTv = TextView(this).apply {
                text = "${idx + 1}"
                gravity = Gravity.CENTER
                setTextColor(Color.parseColor("#FFFFFF"))
                textSize = 12f
                setTypeface(null, android.graphics.Typeface.BOLD)
                background = GradientDrawable().apply {
                    shape = GradientDrawable.OVAL
                    setColor(Color.parseColor("#BB0B0C10"))
                    setStroke((2 * density).toInt(), Color.parseColor(nodeColors[idx]))
                }
            }
            var sx = 0
            var sy = 0
            var tx = 0f
            var ty = 0f
            nodeTv.setOnTouchListener { _, ev ->
                when (ev.action) {
                    MotionEvent.ACTION_DOWN -> {
                        sx = nodeParams.x
                        sy = nodeParams.y
                        tx = ev.rawX
                        ty = ev.rawY
                        true
                    }
                    MotionEvent.ACTION_MOVE -> {
                        nodeParams.x = (sx + (tx - ev.rawX).toInt()).coerceAtLeast(16)
                        nodeParams.y = (sy + (ty - ev.rawY).toInt()).coerceAtLeast(24)
                        try {
                            windowManager.updateViewLayout(nodeTv, nodeParams)
                        } catch (_: Exception) {
                        }
                        true
                    }
                    MotionEvent.ACTION_UP -> {
                        EnginePrefs.saveComboNodePos(this@JuliusAutoDetectService, idx, nodeParams.x, nodeParams.y)
                        true
                    }
                    else -> false
                }
            }
            comboNodeViews.add(nodeTv)
            comboNodeParams.add(nodeParams)
            windowManager.addView(nodeTv, nodeParams)
        }

        val barParams = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            layoutFlag,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.BOTTOM or Gravity.START
            x = 40
            y = 180
        }
        comboBarParams = barParams

        val barTv = TextView(this).apply {
            text = "⚡ 1-CLICK COMBO"
            setPadding((14 * density).toInt(), (10 * density).toInt(), (14 * density).toInt(), (10 * density).toInt())
            setTextColor(Color.parseColor("#07070A"))
            textSize = 11f
            setTypeface(null, android.graphics.Typeface.BOLD)
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#F59E0B"))
                cornerRadius = 16 * density
                setStroke((1.5f * density).toInt(), Color.parseColor("#FFFFFF"))
            }
        }
        comboBarView = barTv

        var bStartX = 0
        var bStartY = 0
        var bTouchX = 0f
        var bTouchY = 0f
        var bDragging = false
        barTv.setOnTouchListener { _, ev ->
            when (ev.action) {
                MotionEvent.ACTION_DOWN -> {
                    bStartX = barParams.x
                    bStartY = barParams.y
                    bTouchX = ev.rawX
                    bTouchY = ev.rawY
                    bDragging = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (ev.rawX - bTouchX).toInt()
                    val dy = (bTouchY - ev.rawY).toInt()
                    if (abs(dx) > 12 || abs(dy) > 12) {
                        bDragging = true
                        barParams.x = (bStartX + dx).coerceAtLeast(16)
                        barParams.y = (bStartY + dy).coerceAtLeast(24)
                        try {
                            windowManager.updateViewLayout(barTv, barParams)
                        } catch (_: Exception) {
                        }
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!bDragging) {
                        val macroSvc = JuliusMacroService.instance
                        if (macroSvc == null) {
                            Toast.makeText(this@JuliusAutoDetectService, "Enable JULIUS X Macro in Accessibility first", Toast.LENGTH_SHORT).show()
                        } else {
                            val targets = comboNodeViews.map { node ->
                                val loc = IntArray(2)
                                node.getLocationOnScreen(loc)
                                (loc[0] + node.width / 2f) to (loc[1] + node.height / 2f)
                            }
                            val delayMs = EnginePrefs.getMultiComboDelayMs(this@JuliusAutoDetectService).toLong()
                            val totalWait = (targets.size * delayMs) + 180L

                            comboNodeViews.forEachIndexed { idx, nv ->
                                comboNodeParams[idx].flags = comboNodeParams[idx].flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
                                try { windowManager.updateViewLayout(nv, comboNodeParams[idx]) } catch (_: Exception) {}
                            }
                            barParams.flags = barParams.flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
                            try { windowManager.updateViewLayout(barTv, barParams) } catch (_: Exception) {}

                            handler.postDelayed({
                                macroSvc.dispatchMultiCombo(targets, delayMs, this@JuliusAutoDetectService)
                            }, 16L)

                            handler.postDelayed({
                                comboNodeViews.forEachIndexed { idx, nv ->
                                    comboNodeParams[idx].flags = comboNodeParams[idx].flags and WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE.inv()
                                    try { windowManager.updateViewLayout(nv, comboNodeParams[idx]) } catch (_: Exception) {}
                                }
                                comboBarView?.let { activeBar ->
                                    barParams.flags = barParams.flags and WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE.inv()
                                    try { windowManager.updateViewLayout(activeBar, barParams) } catch (_: Exception) {}
                                }
                            }, totalWait)
                        }
                    }
                    true
                }
                else -> false
            }
        }
        windowManager.addView(barTv, barParams)
    }

    private fun removeMultiComboOverlay() {
        comboBarView?.let {
            try { windowManager.removeView(it) } catch (_: Exception) {}
            comboBarView = null
            comboBarParams = null
        }
        comboNodeViews.forEach {
            try { windowManager.removeView(it) } catch (_: Exception) {}
        }
        comboNodeViews.clear()
        comboNodeParams.clear()
    }

    private fun showMacroTriggerOverlay() {
        if (macroTriggerView != null) return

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
            gravity = Gravity.BOTTOM or Gravity.END
            x = EnginePrefs.getMacroPosX(this@JuliusAutoDetectService)
            y = EnginePrefs.getMacroPosY(this@JuliusAutoDetectService)
        }
        macroTriggerParams = params

        val view = LayoutInflater.from(this).inflate(R.layout.layout_macro_trigger, null)
        macroTriggerView = view
        val btnMacro = view.findViewById<TextView>(R.id.btnFloatingMacro)

        var startX = 0
        var startY = 0
        var touchX = 0f
        var touchY = 0f
        var dragging = false

        btnMacro.setOnTouchListener { v, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    startX = params.x
                    startY = params.y
                    touchX = event.rawX
                    touchY = event.rawY
                    dragging = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (touchX - event.rawX).toInt()
                    val dy = (touchY - event.rawY).toInt()
                    if (abs(dx) > 12 || abs(dy) > 12) {
                        dragging = true
                        params.x = (startX + dx).coerceAtLeast(16)
                        params.y = (startY + dy).coerceAtLeast(24)
                        try {
                            windowManager.updateViewLayout(view, params)
                        } catch (_: Exception) {
                        }
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (dragging) {
                        EnginePrefs.saveMacroPos(this@JuliusAutoDetectService, params.x, params.y)
                    } else {
                        val service = JuliusMacroService.instance
                        if (service == null) {
                            android.widget.Toast.makeText(
                                this@JuliusAutoDetectService,
                                "Enable JULIUS X Macro in Accessibility Settings",
                                android.widget.Toast.LENGTH_SHORT
                            ).show()
                        } else {
                            val loc = IntArray(2)
                            v.getLocationOnScreen(loc)
                            val cx = loc[0] + v.width / 2f
                            val cy = loc[1] + v.height / 2f
                            val duration = EnginePrefs.getMacroSpeedMs(this@JuliusAutoDetectService).toLong()

                            params.flags = params.flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
                            try {
                                windowManager.updateViewLayout(view, params)
                            } catch (_: Exception) {
                            }

                            handler.postDelayed({
                                service.triggerHeadDrag(cx, cy, this@JuliusAutoDetectService)
                            }, 16L)

                            handler.postDelayed({
                                macroTriggerView?.let { activeView ->
                                    params.flags = params.flags and WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE.inv()
                                    try {
                                        windowManager.updateViewLayout(activeView, params)
                                    } catch (_: Exception) {
                                    }
                                }
                            }, duration + 90L)
                        }
                    }
                    true
                }
                else -> false
            }
        }

        windowManager.addView(view, params)
    }

    private fun removeMacroTriggerOverlay() {
        macroTriggerView?.let {
            try {
                windowManager.removeView(it)
            } catch (_: Exception) {
            }
            macroTriggerView = null
            macroTriggerParams = null
        }
    }

    private fun showHorizonCrosshair() {
        if (crosshairView != null) {
            crosshairView?.syncFromPrefs(this)
            return
        }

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

        crosshairView = HeadLevelCrosshairView(this).apply {
            syncFromPrefs(this@JuliusAutoDetectService)
        }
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
        removeMacroTriggerOverlay()
        removeMultiComboOverlay()
        hudView?.let {
            windowManager.removeView(it)
            hudView = null
        }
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
            .setContentTitle("JULIUS X Cyber-Engine Active")
            .setContentText("Prime Pro Zero-Lag & Game Turbo Sidebar armed...")
            .setSmallIcon(R.drawable.ic_julius_x_logo)
            .build()
    }

    override fun onTaskRemoved(rootIntent: Intent?) {
        super.onTaskRemoved(rootIntent)
        if (EnginePrefs.isAutoResetOnClose(this)) {
            val pkg = activeGamePackage ?: "com.dts.freefiremax"
            EnginePrefs.resetAllSessionToggles(this)
            ShizukuBooster.restoreSafeDefaults(this, pkg)
            removeOverlays()
            stopSelf()
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        try {
            unregisterReceiver(overlayUpdateReceiver)
        } catch (_: Exception) {
        }
        handler.removeCallbacks(checkRunnable)
        removeOverlays()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
