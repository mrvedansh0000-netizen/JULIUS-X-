package com.juliusx.gamespace

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.content.Context
import android.graphics.Path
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
        // Gesture-only macro assist; no window content inspection needed.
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

        val liftPx = EnginePrefs.getMacroLiftPx(context).toFloat().coerceIn(80f, 450f)
        val durationMs = EnginePrefs.getMacroSpeedMs(context).toLong().coerceIn(45L, 350L)
        val useJHook = EnginePrefs.isMacroJHook(context)

        val endY = (startY - liftPx).coerceAtLeast(30f)
        val path = Path()
        path.moveTo(startX, startY)
        if (useJHook) {
            val midY = (startY + endY) / 2f
            val hookX = (startX - 26f).coerceAtLeast(16f)
            path.quadTo(hookX, midY, startX, endY)
        } else {
            path.lineTo(startX, endY)
        }

        val stroke = GestureDescription.StrokeDescription(path, 0L, durationMs)
        val gesture = GestureDescription.Builder().addStroke(stroke).build()
        dispatchGesture(gesture, null, null)
    }
}
