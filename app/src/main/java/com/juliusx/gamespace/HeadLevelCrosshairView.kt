package com.juliusx.gamespace

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.Paint
import android.util.AttributeSet
import android.view.View

class HeadLevelCrosshairView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null
) : View(context, attrs) {

    private val density = context.resources.displayMetrics.density
    var headOffsetDp: Float = -16f
    var circularOverlayEnabled: Boolean = true
    var reticleScale: Float = 1.0f
    var reticleStyle: String = "CIRCLE"
    var precisionLockPct: Int = 86
    private var accentColor: Int = Color.parseColor("#FF2E4C")

    private val horizonPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#66F4F4F5")
        strokeWidth = 2f
        style = Paint.Style.STROKE
        pathEffect = DashPathEffect(floatArrayOf(18f, 12f), 0f)
    }

    private val circleOuterPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = accentColor
        alpha = 155
        strokeWidth = 2f
        style = Paint.Style.STROKE
        pathEffect = DashPathEffect(floatArrayOf(10f, 6f), 0f)
    }

    private val circleInnerPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = accentColor
        alpha = 235
        strokeWidth = 2.6f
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
        color = accentColor
        style = Paint.Style.FILL
    }

    fun syncFromPrefs(ctx: Context) {
        headOffsetDp = EnginePrefs.getHorizonOffsetDp(ctx).toFloat()
        circularOverlayEnabled = EnginePrefs.isCircularEnabled(ctx)
        reticleScale = EnginePrefs.getReticleScale(ctx)
        reticleStyle = EnginePrefs.getReticleStyle(ctx)
        precisionLockPct = EnginePrefs.getPrecisionLockPct(ctx)

        val aim = EnginePrefs.getAimMode(ctx)
        val weapon = EnginePrefs.getWeaponStyle(ctx)
        val hex = when {
            aim == "FLICK" -> "#F59E0B"
            aim == "SMOOTH" || weapon == "SMG_SPRAY" -> "#10B981"
            else -> "#FF2E4C"
        }
        accentColor = Color.parseColor(hex)
        circleOuterPaint.color = accentColor
        circleOuterPaint.alpha = 155
        circleInnerPaint.color = accentColor
        circleInnerPaint.alpha = 235
        dotPaint.color = accentColor
        invalidate()
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val cx = width / 2f
        val cy = (height / 2f) + (headOffsetDp * density)

        canvas.drawLine(cx - 210f, cy, cx - 28f * reticleScale, cy, horizonPaint)
        canvas.drawLine(cx + 28f * reticleScale, cy, cx + 210f, cy, horizonPaint)

        val innerDp = (16f - (precisionLockPct / 100f) * 8f).coerceAtLeast(6.5f)
        if (circularOverlayEnabled || reticleStyle == "CIRCLE") {
            canvas.drawCircle(cx, cy, 22f * density * reticleScale, circleOuterPaint)
            canvas.drawCircle(cx, cy, innerDp * density * reticleScale, circleInnerPaint)
        }

        val chestBaseY = cy + (26f * density)
        canvas.drawLine(cx, cy + (14f * density), cx, chestBaseY, dragGuidePaint)
        canvas.drawLine(cx - (6f * density), chestBaseY, cx + (6f * density), chestBaseY, dragGuidePaint)

        when (reticleStyle) {
            "BRACKETS" -> {
                val gap = 10f * reticleScale
                val arm = 18f * reticleScale
                canvas.drawLine(cx - gap - arm, cy, cx - gap, cy, reticlePaint)
                canvas.drawLine(cx + gap, cy, cx + gap + arm, cy, reticlePaint)
                canvas.drawLine(cx, cy - gap - arm, cx, cy - gap, reticlePaint)
                canvas.drawLine(cx, cy + gap, cx, cy + gap + arm, reticlePaint)
            }
            "CROSS" -> {
                val arm = 22f * reticleScale
                canvas.drawLine(cx - arm, cy, cx + arm, cy, reticlePaint)
                canvas.drawLine(cx, cy - arm, cx, cy + arm, reticlePaint)
            }
            "DOT" -> {
                canvas.drawCircle(cx, cy, 7f * reticleScale, reticlePaint)
            }
        }
        canvas.drawCircle(cx, cy, 3.8f * reticleScale, dotPaint)
    }
}
