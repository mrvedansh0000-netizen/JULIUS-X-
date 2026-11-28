package com.juliusx.gamespace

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
