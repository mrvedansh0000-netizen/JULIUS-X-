package com.juliusx.gamespace

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.util.AttributeSet
import android.view.MotionEvent
import android.view.View
import android.view.animation.LinearInterpolator
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin

class Cyber3DCoreView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null
) : View(context, attrs) {

    private var activeMode = true
    private var speedMultiplier = 1.15f
    private var angleY = 0f
    private var angleX = 0.35f
    private var tiltOffsetX = 0f
    private var tiltOffsetY = 0f
    private var lastTouchX = 0f
    private var lastTouchY = 0f

    private var spinAnimator: ValueAnimator? = null

    private val coreVerts = arrayOf(
        floatArrayOf(0f, -1.0f, 0f),
        floatArrayOf(0.88f, 0f, 0f),
        floatArrayOf(0f, 0f, 0.88f),
        floatArrayOf(-0.88f, 0f, 0f),
        floatArrayOf(0f, 0f, -0.88f),
        floatArrayOf(0f, 1.0f, 0f)
    )

    private val coreEdges = arrayOf(
        intArrayOf(0, 1), intArrayOf(0, 2), intArrayOf(0, 3), intArrayOf(0, 4),
        intArrayOf(5, 1), intArrayOf(5, 2), intArrayOf(5, 3), intArrayOf(5, 4),
        intArrayOf(1, 2), intArrayOf(2, 3), intArrayOf(3, 4), intArrayOf(4, 1)
    )

    private val haloPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.FILL
    }

    private val edgePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
    }

    private val ringPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
    }

    private val vertexPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.FILL
    }

    fun setActiveMode(active: Boolean) {
        activeMode = active
        invalidate()
    }

    fun setSpeedMultiplier(mult: Float) {
        speedMultiplier = mult.coerceIn(0.2f, 3.5f)
    }

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        spinAnimator?.cancel()
        spinAnimator = ValueAnimator.ofFloat(0f, 1f).apply {
            duration = 1000L
            repeatCount = ValueAnimator.INFINITE
            interpolator = LinearInterpolator()
            addUpdateListener {
                angleY += 0.032f * speedMultiplier
                angleX = 0.36f + sin(angleY * 0.6f) * 0.22f
                tiltOffsetX *= 0.94f
                tiltOffsetY *= 0.94f
                invalidate()
            }
            start()
        }
    }

    override fun onDetachedFromWindow() {
        spinAnimator?.cancel()
        spinAnimator = null
        super.onDetachedFromWindow()
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.action) {
            MotionEvent.ACTION_DOWN -> {
                lastTouchX = event.x
                lastTouchY = event.y
                parent?.requestDisallowInterceptTouchEvent(true)
                return true
            }
            MotionEvent.ACTION_MOVE -> {
                tiltOffsetY += (event.x - lastTouchX) * 0.015f
                tiltOffsetX += (event.y - lastTouchY) * 0.015f
                lastTouchX = event.x
                lastTouchY = event.y
                invalidate()
                return true
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                parent?.requestDisallowInterceptTouchEvent(false)
                return true
            }
        }
        return super.onTouchEvent(event)
    }

    private fun project(x: Float, y: Float, z: Float, scale: Float, cx: Float, cy: Float): FloatArray {
        val rx = angleX + tiltOffsetX
        val ry = angleY + tiltOffsetY

        val cosY = cos(ry)
        val sinY = sin(ry)
        val x1 = x * cosY - z * sinY
        val z1 = x * sinY + z * cosY

        val cosX = cos(rx)
        val sinX = sin(rx)
        val y2 = y * cosX - z1 * sinX
        val z2 = y * sinX + z1 * cosX

        val fov = 3.2f
        val depth = (fov + z2).coerceAtLeast(0.8f)
        val p = fov / depth
        return floatArrayOf(cx + x1 * scale * p, cy + y2 * scale * p, z2)
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val w = width.toFloat()
        val h = height.toFloat()
        if (w <= 0f || h <= 0f) return

        val cx = w * 0.5f
        val cy = h * 0.5f
        val radius = min(w, h) * 0.29f

        val primaryColor = if (activeMode) Color.parseColor("#FF2E4C") else Color.parseColor("#64748B")
        val secondaryColor = if (activeMode) Color.parseColor("#F4F4F5") else Color.parseColor("#94A3B8")

        haloPaint.color = primaryColor
        haloPaint.alpha = if (activeMode) 28 else 14
        canvas.drawCircle(cx, cy, radius * 1.48f, haloPaint)

        // Dual 3D gyroscope orbital rings
        val segs = 28
        for (ringIdx in 0..1) {
            ringPaint.color = if (ringIdx == 0) primaryColor else secondaryColor
            ringPaint.alpha = if (activeMode) (if (ringIdx == 0) 175 else 110) else 65
            ringPaint.strokeWidth = if (ringIdx == 0) 2.5f else 1.6f
            val rScale = if (ringIdx == 0) radius * 1.24f else radius * 1.44f
            val tilt = if (ringIdx == 0) 0.72f else -0.82f
            val spin = if (ringIdx == 0) angleY * 1.3f else -angleY * 0.9f

            var prevPt: FloatArray? = null
            for (s in 0..segs) {
                val theta = (s.toFloat() / segs) * (Math.PI.toFloat() * 2f) + spin
                val ox = cos(theta)
                val oz = sin(theta)
                val oy = sin(theta + spin * 0.5f) * tilt * 0.55f
                val pt = project(ox, oy, oz, rScale, cx, cy)
                if (prevPt != null) {
                    canvas.drawLine(prevPt[0], prevPt[1], pt[0], pt[1], ringPaint)
                }
                prevPt = pt
            }
        }

        // Depth particles
        vertexPaint.color = primaryColor
        for (pIdx in 0 until 14) {
            val theta = pIdx * 0.45f + angleY * 0.85f
            val phi = pIdx * 1.1f - angleY * 0.4f
            val px = cos(theta) * 1.35f
            val py = sin(phi) * 1.15f
            val pz = sin(theta) * 1.35f
            val proj = project(px, py, pz, radius, cx, cy)
            val alpha = ((1.2f - proj[2]) * 110f).toInt().coerceIn(30, 210)
            vertexPaint.alpha = if (activeMode) alpha else alpha / 3
            canvas.drawCircle(proj[0], proj[1], 2.2f, vertexPaint)
        }

        // Project octahedron vertices & draw wireframe edges
        val projected = Array(coreVerts.size) { idx ->
            val v = coreVerts[idx]
            project(v[0], v[1], v[2], radius, cx, cy)
        }

        for (edge in coreEdges) {
            val a = projected[edge[0]]
            val b = projected[edge[1]]
            val avgZ = (a[2] + b[2]) * 0.5f
            val depthAlpha = ((1.35f - avgZ) * 145f).toInt().coerceIn(75, 255)
            edgePaint.color = primaryColor
            edgePaint.alpha = if (activeMode) depthAlpha else depthAlpha / 2
            edgePaint.strokeWidth = if (avgZ < 0f) 3.4f else 2.0f
            canvas.drawLine(a[0], a[1], b[0], b[1], edgePaint)
        }

        vertexPaint.color = secondaryColor
        for (pt in projected) {
            vertexPaint.alpha = if (activeMode) 235 else 110
            canvas.drawCircle(pt[0], pt[1], 3.4f, vertexPaint)
        }
    }
}
