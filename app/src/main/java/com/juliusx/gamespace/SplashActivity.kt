package com.juliusx.gamespace

import android.animation.ObjectAnimator
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.view.animation.DecelerateInterpolator
import androidx.appcompat.app.AppCompatActivity

class SplashActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_splash)

        val ring = findViewById<View>(R.id.splashRing)
        val sweep = findViewById<View>(R.id.splashSweepLine)
        val root = findViewById<View>(android.R.id.content)

        root.alpha = 0f
        root.scaleX = 0.94f
        root.scaleY = 0.94f
        root.animate()
            .alpha(1f)
            .scaleX(1f)
            .scaleY(1f)
            .setDuration(550L)
            .setInterpolator(DecelerateInterpolator())
            .start()

        ObjectAnimator.ofFloat(ring, "rotation", -35f, 0f).apply {
            duration = 750L
            interpolator = DecelerateInterpolator()
            start()
        }

        sweep.scaleX = 0f
        sweep.animate()
            .scaleX(1f)
            .setStartDelay(220L)
            .setDuration(500L)
            .setInterpolator(DecelerateInterpolator())
            .start()

        Handler(Looper.getMainLooper()).postDelayed({
            startActivity(Intent(this, MainActivity::class.java))
            overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out)
            finish()
        }, 1800)
    }
}
