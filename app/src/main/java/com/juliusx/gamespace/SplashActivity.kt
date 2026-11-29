package com.juliusx.gamespace

import android.animation.ObjectAnimator
import android.animation.PropertyValuesHolder
import android.animation.ValueAnimator
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.view.animation.DecelerateInterpolator
import android.view.animation.LinearInterpolator
import androidx.appcompat.app.AppCompatActivity

class SplashActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_splash)

        CyberVoicePlayer.playStartupVoice(applicationContext)

        val outerRing = findViewById<View>(R.id.splashOuterRing)
        val ring = findViewById<View>(R.id.splashRing)
        val glow = findViewById<View>(R.id.splashGlow)
        val sweep = findViewById<View>(R.id.splashSweepLine)
        val title = findViewById<View>(R.id.splashTitle)
        val root = findViewById<View>(android.R.id.content)

        root.alpha = 0f
        root.scaleX = 0.92f
        root.scaleY = 0.92f
        root.animate()
            .alpha(1f)
            .scaleX(1f)
            .scaleY(1f)
            .setDuration(600L)
            .setInterpolator(DecelerateInterpolator())
            .start()

        ObjectAnimator.ofFloat(outerRing, "rotation", 0f, 360f).apply {
            duration = 4200L
            repeatCount = ValueAnimator.INFINITE
            interpolator = LinearInterpolator()
            start()
        }

        ObjectAnimator.ofFloat(ring, "rotation", 0f, -360f).apply {
            duration = 2800L
            repeatCount = ValueAnimator.INFINITE
            interpolator = LinearInterpolator()
            start()
        }

        ObjectAnimator.ofPropertyValuesHolder(
            glow,
            PropertyValuesHolder.ofFloat("scaleX", 0.85f, 1.25f),
            PropertyValuesHolder.ofFloat("scaleY", 0.85f, 1.25f),
            PropertyValuesHolder.ofFloat("alpha", 0.35f, 0.9f)
        ).apply {
            duration = 950L
            repeatMode = ValueAnimator.REVERSE
            repeatCount = ValueAnimator.INFINITE
            start()
        }

        title.alpha = 0f
        title.translationY = 26f
        title.animate()
            .alpha(1f)
            .translationY(0f)
            .setStartDelay(180L)
            .setDuration(550L)
            .setInterpolator(DecelerateInterpolator())
            .start()

        sweep.scaleX = 0f
        sweep.animate()
            .scaleX(1f)
            .setStartDelay(280L)
            .setDuration(650L)
            .setInterpolator(DecelerateInterpolator())
            .start()

        Handler(Looper.getMainLooper()).postDelayed({
            startActivity(Intent(this, MainActivity::class.java))
            overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out)
            finish()
        }, 2350L)
    }
}
