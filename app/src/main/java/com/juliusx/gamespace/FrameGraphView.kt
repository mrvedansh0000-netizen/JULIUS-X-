package com.juliusx.gamespace

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.Paint
import android.graphics.Path
import android.util.AttributeSet
import android.view.View

class FrameGraphView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null
) : View(context, attrs) {

    private val history = ArrayDeque<Int>(28)

    init {
        for (i in 0 until 24) {
            history.addLast(60)
        }
    }

    private val gridPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#26FFFFFF")
        strokeWidth = 2f
        style = Paint.Style.STROKE
        pathEffect = DashPathEffect(floatArrayOf(10f, 8f), 0f)
    }

    private val linePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#FF2E4C")
        strokeWidth = 5f
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
    }

    fun pushFps(fps: Int) {
        if (history.size >= 28) {
            history.removeFirst()
        }
        history.addLast(fps.coerceIn(10, 144))
        invalidate()
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val w = width.toFloat()
        val h = height.toFloat()
        if (w <= 0f || h <= 0f || history.isEmpty()) return

        canvas.drawLine(0f, h * 0.5f, w, h * 0.5f, gridPaint)

        val maxVal = maxOf(120, history.maxOrNull() ?: 120).toFloat()
        val path = Path()
        val list = history.toList()
        val stepX = w / (list.size - 1).coerceAtLeast(1)

        for (i in list.indices) {
            val x = i * stepX
            val normalized = (list[i] / maxVal).coerceIn(0f, 1f)
            val y = h - 10f - normalized * (h - 20f)
            if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
        }
        canvas.drawPath(path, linePaint)
    }
}
