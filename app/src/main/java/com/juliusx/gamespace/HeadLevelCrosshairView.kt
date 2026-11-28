package com.juliusx.gamespace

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
