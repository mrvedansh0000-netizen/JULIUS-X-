package com.juliusx.gamespace

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.content.Context
import android.graphics.Path
import android.os.Build
import android.provider.Settings
import android.view.accessibility.AccessibilityEvent

class JuliusMacroService : AccessibilityService() {

    companion object {
        @Volatile
        var instance: JuliusMacroService? = null

        fun isMacroServiceEnabled(context: Context): Boolean {
            if (instance != null) return true
            val expected = "${context.packageName}/${JuliusMacroService::class.java.name}"
            val enabled = Settings.Secure.getString(
                context.contentResolver,
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
            ) ?: ""
            return enabled.contains(expected)
        }
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // Gesture-only AI trigger assist; no window content inspection needed.
    }

    override fun onInterrupt() {
        // No-op
    }

    override fun onUnbind(intent: android.content.Intent?): Boolean {
        if (instance === this) instance = null
        return super.onUnbind(intent)
    }

    override fun onDestroy() {
        if (instance === this) instance = null
        super.onDestroy()
    }

    fun triggerHeadDrag(startX: Float, startY: Float, context: Context) {
        val level = EnginePrefs.getMacroLevel(context)
        if (level == "OFF") return

        val dpiNorm = (EnginePrefs.getDpi(context) / 440f).coerceIn(0.8f, 1.25f)
        val stage1Ratio = (EnginePrefs.getStage1BreakPct(context) / 100f).coerceIn(0.54f, 0.76f)
        val liftPx = (EnginePrefs.getMacroLiftPx(context) * dpiNorm).coerceIn(90f, 440f)
        val durationMs = EnginePrefs.getMacroSpeedMs(context).toLong().coerceIn(48L, 350L)
        val useJHook = EnginePrefs.isMacroJHook(context)
        val endY = (startY - liftPx).coerceAtLeast(30f)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            // Stage 1 (38% time): fast snap past chest aim-lock; Stage 2 (62% time): quadratic head-brake
            val stage1Ms = (durationMs * 38L / 100L).coerceAtLeast(20L)
            val stage2Ms = (durationMs - stage1Ms).coerceAtLeast(30L)
            val stage1Y = (startY - liftPx * stage1Ratio).coerceAtLeast(endY + 12f)
            val hookX = if (useJHook) (startX - 24f).coerceAtLeast(16f) else startX

            val path1 = Path().apply {
                moveTo(startX, startY)
                if (useJHook) {
                    quadTo(hookX, (startY + stage1Y) * 0.5f, startX, stage1Y)
                } else {
                    lineTo(startX, stage1Y)
                }
            }
            val path2 = Path().apply {
                moveTo(startX, stage1Y)
                // Quadratic ease-out deceleration so crosshair settles cleanly like PC drag
                quadTo(startX, (stage1Y + endY * 2f) / 3f, startX, endY)
            }

            val stroke1 = GestureDescription.StrokeDescription(path1, 0L, stage1Ms, true)
            val gesture1 = GestureDescription.Builder().addStroke(stroke1).build()
            dispatchGesture(gesture1, object : GestureResultCallback() {
                override fun onCompleted(gestureDescription: GestureDescription?) {
                    val stroke2 = stroke1.continueStroke(path2, 0L, stage2Ms, false)
                    val gesture2 = GestureDescription.Builder().addStroke(stroke2).build()
                    dispatchGesture(gesture2, null, null)
                }
            }, null)
            return
        }

        val fallbackPath = Path().apply {
            moveTo(startX, startY)
            if (useJHook) {
                val hookX = (startX - 24f).coerceAtLeast(16f)
                quadTo(hookX, (startY + endY) * 0.5f, startX, endY)
            } else {
                lineTo(startX, endY)
            }
        }
        val stroke = GestureDescription.StrokeDescription(fallbackPath, 0L, durationMs)
        val gesture = GestureDescription.Builder().addStroke(stroke).build()
        dispatchGesture(gesture, null, null)
    }

    fun dispatchMultiCombo(nodes: List<Pair<Float, Float>>, delayMs: Long, context: Context) {
        if (nodes.isEmpty()) return
        val stepDelay = delayMs.coerceIn(20L, 140L)
        val mainHandler = android.os.Handler(android.os.Looper.getMainLooper())
        nodes.forEachIndexed { index, (x, y) ->
            mainHandler.postDelayed({
                if (index == 0) {
                    triggerHeadDrag(x, y, context)
                } else {
                    val tapPath = Path().apply { moveTo(x, y) }
                    val tapStroke = GestureDescription.StrokeDescription(tapPath, 0L, 28L)
                    val tapGesture = GestureDescription.Builder().addStroke(tapStroke).build()
                    dispatchGesture(tapGesture, null, null)
                }
            }, index * stepDelay)
        }
    }
}
