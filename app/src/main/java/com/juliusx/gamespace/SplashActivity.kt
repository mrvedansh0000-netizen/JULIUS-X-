package com.juliusx.gamespace

import android.animation.ObjectAnimator
import android.animation.ValueAnimator
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.view.animation.DecelerateInterpolator
import android.view.animation.OvershootInterpolator
import androidx.appcompat.app.AppCompatActivity

class SplashActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_splash)

        CyberVoicePlayer.playStartupVoice(applicationContext)

        val core3d = findViewById<Cyber3DCoreView>(R.id.splash3dCore)
        val shockwave = findViewById<View>(R.id.splashShockwave)
        val sweep = findViewById<View>(R.id.splashSweepLine)
        val title = findViewById<View>(R.id.splashTitle)
        val subtitle = findViewById<View>(R.id.splashSubtitle)

        core3d.setActiveMode(true)
        core3d.setSpeedMultiplier(2.2f)
        core3d.cameraDistance = 8000f
        core3d.alpha = 0f
        core3d.scaleX = 0.5f
        core3d.scaleY = 0.5f
        core3d.rotationY = -28f
        core3d.animate()
            .alpha(1f)
            .scaleX(1f)
            .scaleY(1f)
            .rotationY(0f)
            .setDuration(750L)
            .setInterpolator(DecelerateInterpolator())
            .start()

        ObjectAnimator.ofFloat(core3d, "translationY", -14f, 14f).apply {
            duration = 1200L
            repeatMode = ValueAnimator.REVERSE
            repeatCount = ValueAnimator.INFINITE
            start()
        }

        shockwave.scaleX = 0.4f
        shockwave.scaleY = 0.4f
        shockwave.alpha = 0.85f
        shockwave.animate()
            .scaleX(2.15f)
            .scaleY(2.15f)
            .alpha(0f)
            .setStartDelay(180L)
            .setDuration(920L)
            .setInterpolator(DecelerateInterpolator())
            .start()

        title.alpha = 0f
        title.scaleX = 2.1f
        title.scaleY = 2.1f
        title.animate()
            .alpha(1f)
            .scaleX(1f)
            .scaleY(1f)
            .setStartDelay(220L)
            .setDuration(520L)
            .setInterpolator(OvershootInterpolator(1.3f))
            .start()

        ObjectAnimator.ofFloat(title, "translationY", -5f, 5f).apply {
            startDelay = 600L
            duration = 1100L
            repeatMode = ValueAnimator.REVERSE
            repeatCount = ValueAnimator.INFINITE
            start()
        }

        sweep.scaleX = 0f
        sweep.animate()
            .scaleX(1f)
            .setStartDelay(360L)
            .setDuration(600L)
            .setInterpolator(DecelerateInterpolator())
            .start()

        subtitle.alpha = 0f
        subtitle.translationY = 14f
        subtitle.animate()
            .alpha(1f)
            .translationY(0f)
            .setStartDelay(440L)
            .setDuration(420L)
            .start()

        Handler(Looper.getMainLooper()).postDelayed({
            startActivity(Intent(this, MainActivity::class.java))
            overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out)
            finish()
        }, 2400L)
    }
}
