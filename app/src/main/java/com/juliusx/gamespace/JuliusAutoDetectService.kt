package com.juliusx.gamespace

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
            tvEdgePill.text = "$fps FPS ◂ $currentMode"
            tvFps.text = "JULIUS X | $fps FPS ($currentMode)"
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
