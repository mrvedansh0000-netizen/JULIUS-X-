package com.juliusx.gamespace

import android.content.Context

enum class ShotOutcome {
    HEAD,
    BODY,
    OVER
}

data class ShotSample(
    val outcome: ShotOutcome,
    val errorPx: Float
)

data class CoachResult(
    val status: String,
    val headline: String,
    val detail: String,
    val tuned: Boolean
)

object DragCoachEngine {
    private val recentShots = ArrayList<ShotSample>(10)

    @Synchronized
    fun recordShot(context: Context, outcome: ShotOutcome, errorPxOverride: Float? = null): CoachResult {
        val signedErr = errorPxOverride ?: when (outcome) {
            ShotOutcome.BODY -> -34f
            ShotOutcome.HEAD -> 0f
            ShotOutcome.OVER -> 32f
        }
        recentShots.add(0, ShotSample(outcome, signedErr))
        while (recentShots.size > 10) {
            recentShots.removeAt(recentShots.size - 1)
        }

        val total = recentShots.size
        val bodyCount = recentShots.count { it.outcome == ShotOutcome.BODY }
        val overCount = recentShots.count { it.outcome == ShotOutcome.OVER }
        val headCount = recentShots.count { it.outcome == ShotOutcome.HEAD }
        val headRatePct = ((headCount * 100f) / total).toInt()

        var weightedSum = 0f
        var weightTotal = 0f
        var decay = 1.0f
        for (s in recentShots) {
            weightedSum += s.errorPx * decay
            weightTotal += decay
            decay *= 0.78f
        }
        val emaError = if (weightTotal > 0f) weightedSum / weightTotal else 0f
        val confidencePct = ((total / 10f) * 48f + (headCount.toFloat() / total) * 52f).toInt().coerceIn(25, 99)

        val lift = EnginePrefs.getMacroLiftPx(context)
        val speed = EnginePrefs.getMacroSpeedMs(context)
        val precision = EnginePrefs.getPrecisionLockPct(context)
        val stage1Pct = EnginePrefs.getStage1BreakPct(context)
        val weapon = EnginePrefs.getWeaponStyle(context)
        val dpi = EnginePrefs.getDpi(context)
        val touchTier = EnginePrefs.getTouchBoostTier(context)

        val dpiNorm = (dpi / 440f).coerceIn(0.82f, 1.25f)
        val touchFactor = if (touchTier == "360HZ") 0.92f else 1.0f

        if (total < 2) {
            val msg = "EMA Sync (${total}/10): Log 1 more shot for PC-curve tuning"
            EnginePrefs.setLastCoachNote(context, msg)
            EnginePrefs.notifyOverlay(context)
            return CoachResult("COLLECTING", msg, "Gathering 10-shot EMA directional telemetry.", false)
        }

        if (emaError <= -10f || (bodyCount >= 2 && bodyCount >= overCount)) {
            val reason = "EMA Under-Drag (${emaError.toInt()}px) at ${dpi} DPI · ${lift}px @ ${speed}ms stopped on chest."
            if (EnginePrefs.isAutoCoachEnabled(context)) {
                if (EnginePrefs.getMacroLevel(context) == "OFF") {
                    EnginePrefs.setMacroLevel(context, "PRO")
                }
                val liftDelta = ((when (weapon) {
                    "ONE_TAP" -> 28
                    "HYBRID" -> 23
                    else -> 18
                }) * dpiNorm * touchFactor).toInt().coerceIn(10, 38)
                val nextLift = (lift + liftDelta).coerceAtMost(350)
                val nextSpeed = (speed - 8).coerceAtLeast(52)
                val nextPrecision = (precision + 4).coerceAtMost(96)
                val nextStage1 = (stage1Pct + 2).coerceAtMost(76)

                EnginePrefs.setMacroLiftPx(context, nextLift)
                EnginePrefs.setMacroSpeedMs(context, nextSpeed)
                EnginePrefs.setPrecisionLockPct(context, nextPrecision)
                EnginePrefs.setStage1BreakPct(context, nextStage1)
                if (weapon == "ONE_TAP" || weapon == "HYBRID") {
                    EnginePrefs.setMacroJHook(context, true)
                }

                val headline = "EMA UNDER-DRAG (${headRatePct}% Head · ${confidencePct}% Conf) -> ${nextLift}px @ ${nextSpeed}ms"
                EnginePrefs.setLastCoachNote(context, headline)
                EnginePrefs.notifyOverlay(context)
                return CoachResult("UNDER_DRAG", headline, reason, true)
            } else {
                val headline = "EMA UNDER-DRAG (${bodyCount}/${total} Body): Raise Lift to Break Chest"
                EnginePrefs.setLastCoachNote(context, headline)
                EnginePrefs.notifyOverlay(context)
                return CoachResult("UNDER_DRAG", headline, reason, false)
            }
        }

        if (emaError >= 10f || overCount >= 2) {
            val reason = "EMA Over-Drag (+${emaError.toInt()}px): ${lift}px @ ${speed}ms flies past head hitbox."
            if (EnginePrefs.isAutoCoachEnabled(context)) {
                if (EnginePrefs.getMacroLevel(context) == "OFF") {
                    EnginePrefs.setMacroLevel(context, "PRO")
                }
                val liftDelta = (24 * dpiNorm).toInt().coerceIn(12, 34)
                val nextLift = (lift - liftDelta).coerceAtLeast(125)
                val nextSpeed = (speed + 10).coerceAtMost(220)
                val nextPrecision = (precision - 2).coerceAtLeast(68)
                val nextStage1 = (stage1Pct - 2).coerceAtLeast(54)

                EnginePrefs.setMacroLiftPx(context, nextLift)
                EnginePrefs.setMacroSpeedMs(context, nextSpeed)
                EnginePrefs.setPrecisionLockPct(context, nextPrecision)
                EnginePrefs.setStage1BreakPct(context, nextStage1)

                val headline = "EMA OVER-DRAG (${headRatePct}% Head · ${confidencePct}% Conf) -> ${nextLift}px @ ${nextSpeed}ms"
                EnginePrefs.setLastCoachNote(context, headline)
                EnginePrefs.notifyOverlay(context)
                return CoachResult("OVER_DRAG", headline, reason, true)
            } else {
                val headline = "EMA OVER-DRAG (${overCount}/${total} Over): Lower Lift & Slow Brake"
                EnginePrefs.setLastCoachNote(context, headline)
                EnginePrefs.notifyOverlay(context)
                return CoachResult("OVER_DRAG", headline, reason, false)
            }
        }

        val headline = "PC LOCKED (${headRatePct}% Head · ${confidencePct}% Conf) · ${lift}px @ ${speed}ms"
        EnginePrefs.setLastCoachNote(context, headline)
        EnginePrefs.notifyOverlay(context)
        return CoachResult("CALIBRATED", headline, "10-shot EMA is locked cleanly inside target elevation.", false)
    }

    @Synchronized
    fun getHeadRatePct(): Int {
        if (recentShots.isEmpty()) return 0
        val heads = recentShots.count { it.outcome == ShotOutcome.HEAD }
        return ((heads * 100f) / recentShots.size).toInt()
    }

    @Synchronized
    fun getShotsSummary(): String {
        if (recentShots.isEmpty()) return "Last 10 Shots: None logged yet"
        val headPct = getHeadRatePct()
        return "Last ${recentShots.size}/10 (${headPct}% Head): " + recentShots.take(6).joinToString(" · ") {
            when (it.outcome) {
                ShotOutcome.HEAD -> "HEAD"
                ShotOutcome.BODY -> "BODY"
                ShotOutcome.OVER -> "OVER"
            }
        }
    }
}
