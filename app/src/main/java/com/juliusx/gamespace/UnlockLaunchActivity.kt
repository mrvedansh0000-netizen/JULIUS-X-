package com.juliusx.gamespace

import android.animation.ObjectAnimator
import android.animation.ValueAnimator
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.view.animation.DecelerateInterpolator
import android.view.animation.OvershootInterpolator
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

class UnlockLaunchActivity : AppCompatActivity() {

    companion object {
        const val EXTRA_TARGET_PACKAGE = "extra_target_pkg"
        const val EXTRA_SPOOF_PROFILE = "extra_spoof_profile"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_unlock_launch)

        val targetPkg = intent.getStringExtra(EXTRA_TARGET_PACKAGE) ?: "com.dts.freefiremax"
        val spoof = intent.getStringExtra(EXTRA_SPOOF_PROFILE) ?: "OFF"

        CyberVoicePlayer.playUnlockImpact(applicationContext)

        val shockwave = findViewById<View>(R.id.unlockShockwave)
        val title = findViewById<TextView>(R.id.tvUnlockTitle)
        val sweep = findViewById<View>(R.id.unlockSweepLine)
        val badge = findViewById<TextView>(R.id.tvUnlockBadge)

        badge.text = if (spoof != "OFF") {
            "ENGINE ARMED · 144Hz SPOOF ($spoof) · $targetPkg"
        } else {
            "ENGINE ARMED · ZERO-LAG HYBRID · $targetPkg"
        }

        shockwave.scaleX = 0.25f
        shockwave.scaleY = 0.25f
        shockwave.alpha = 0.9f
        shockwave.animate()
            .scaleX(2.6f)
            .scaleY(2.6f)
            .alpha(0f)
            .setDuration(1050L)
            .setInterpolator(DecelerateInterpolator())
            .start()

        title.alpha = 0f
        title.scaleX = 2.6f
        title.scaleY = 2.6f
        title.animate()
            .alpha(1f)
            .scaleX(1f)
            .scaleY(1f)
            .setDuration(580L)
            .setInterpolator(OvershootInterpolator(1.25f))
            .start()

        ObjectAnimator.ofFloat(title, "letterSpacing", 0.72f, 0.28f).apply {
            duration = 950L
            interpolator = DecelerateInterpolator()
            start()
        }

        sweep.scaleX = 0f
        sweep.animate()
            .scaleX(1f)
            .setStartDelay(220L)
            .setDuration(680L)
            .setInterpolator(DecelerateInterpolator())
            .start()

        badge.alpha = 0f
        badge.animate()
            .alpha(1f)
            .setStartDelay(360L)
            .setDuration(420L)
            .start()

        Handler(Looper.getMainLooper()).postDelayed({
            val launchIntent = packageManager.getLaunchIntentForPackage(targetPkg)
            if (launchIntent != null) {
                startActivity(launchIntent)
            }
            overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out)
            finish()
        }, 1480L)
    }
}
