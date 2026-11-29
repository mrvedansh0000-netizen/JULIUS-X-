package com.juliusx.gamespace

import android.content.Context

enum class ShotOutcome {
    HEAD,
    BODY,
    OVER
}

data class CoachResult(
    val status: String,
    val headline: String,
    val detail: String,
    val tuned: Boolean
)

object DragCoachEngine {
    private val recentShots = ArrayList<ShotOutcome>(4)

    @Synchronized
    fun recordShot(context: Context, outcome: ShotOutcome): CoachResult {
        recentShots.add(0, outcome)
        while (recentShots.size > 4) {
            recentShots.removeAt(recentShots.size - 1)
        }

        val total = recentShots.size
        val bodyCount = recentShots.count { it == ShotOutcome.BODY }
        val overCount = recentShots.count { it == ShotOutcome.OVER }
        val headCount = recentShots.count { it == ShotOutcome.HEAD }

        val lift = EnginePrefs.getMacroLiftPx(context)
        val speed = EnginePrefs.getMacroSpeedMs(context)
        val precision = EnginePrefs.getPrecisionLockPct(context)
        val weapon = EnginePrefs.getWeaponStyle(context)
        val dpi = EnginePrefs.getDpi(context)

        if (total < 2) {
            val msg = "Monitoring (${total}/2): Log 1 more shot for diagnosis"
            EnginePrefs.setLastCoachNote(context, msg)
            EnginePrefs.notifyOverlay(context)
            return CoachResult("COLLECTING", msg, "Need 2-4 shots to detect under-drag or over-drag.", false)
        }

        if (bodyCount >= 2 && bodyCount >= overCount) {
            val reason = "At ${dpi} DPI, ${lift}px @ ${speed}ms stopped on chest before head."
            if (EnginePrefs.isAutoCoachEnabled(context)) {
                if (EnginePrefs.getMacroLevel(context) == "OFF") {
                    EnginePrefs.setMacroLevel(context, "PRO")
                }
                val nextLift = (lift + if (weapon == "ONE_TAP") 30 else 20).coerceAtMost(340)
                val nextSpeed = (speed - 10).coerceAtLeast(55)
                val nextPrecision = (precision + 4).coerceAtMost(95)

                EnginePrefs.setMacroLiftPx(context, nextLift)
                EnginePrefs.setMacroSpeedMs(context, nextSpeed)
                EnginePrefs.setPrecisionLockPct(context, nextPrecision)
                if (weapon == "ONE_TAP") {
                    EnginePrefs.setMacroJHook(context, true)
                }

                val headline = "BODY x${bodyCount}/${total} -> Auto-Tuned ${nextLift}px @ ${nextSpeed}ms"
                EnginePrefs.setLastCoachNote(context, headline)
                EnginePrefs.notifyOverlay(context)
                return CoachResult("UNDER_DRAG", headline, reason, true)
            } else {
                val headline = "BODY x${bodyCount}/${total} (Under-Drag): Raise Macro Lift"
                EnginePrefs.setLastCoachNote(context, headline)
                EnginePrefs.notifyOverlay(context)
                return CoachResult("UNDER_DRAG", headline, reason, false)
            }
        }

        if (overCount >= 2) {
            val reason = "Swipe ${lift}px @ ${speed}ms is overshooting above head hitbox."
            if (EnginePrefs.isAutoCoachEnabled(context)) {
                if (EnginePrefs.getMacroLevel(context) == "OFF") {
                    EnginePrefs.setMacroLevel(context, "PRO")
                }
                val nextLift = (lift - 25).coerceAtLeast(130)
                val nextSpeed = (speed + 12).coerceAtMost(220)
                val nextPrecision = (precision - 3).coerceAtLeast(68)

                EnginePrefs.setMacroLiftPx(context, nextLift)
                EnginePrefs.setMacroSpeedMs(context, nextSpeed)
                EnginePrefs.setPrecisionLockPct(context, nextPrecision)

                val headline = "OVER x${overCount}/${total} -> Calibrated ${nextLift}px @ ${nextSpeed}ms"
                EnginePrefs.setLastCoachNote(context, headline)
                EnginePrefs.notifyOverlay(context)
                return CoachResult("OVER_DRAG", headline, reason, true)
            } else {
                val headline = "OVER x${overCount}/${total} (Over-Drag): Lower Macro Lift"
                EnginePrefs.setLastCoachNote(context, headline)
                EnginePrefs.notifyOverlay(context)
                return CoachResult("OVER_DRAG", headline, reason, false)
            }
        }

        val headline = "CALIBRATED (${headCount}/${total} Head) · ${lift}px @ ${speed}ms"
        EnginePrefs.setLastCoachNote(context, headline)
        EnginePrefs.notifyOverlay(context)
        return CoachResult("CALIBRATED", headline, "Current drag lands inside head elevation.", false)
    }

    @Synchronized
    fun getShotsSummary(): String {
        if (recentShots.isEmpty()) return "Last Shots: None logged yet"
        return "Last Shots: " + recentShots.joinToString(" · ") {
            when (it) {
                ShotOutcome.HEAD -> "HEAD"
                ShotOutcome.BODY -> "BODY"
                ShotOutcome.OVER -> "OVER"
            }
        }
    }
}
