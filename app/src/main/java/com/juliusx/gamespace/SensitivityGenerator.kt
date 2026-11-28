package com.juliusx.gamespace

import android.content.Context

enum class AimMode {
    SMOOTH,
    HEAD_DRAG,
    FLICK
}

data class SensitivityProfile(
    val general: Int,
    val redDot: Int,
    val scope2x: Int,
    val scope4x: Int,
    val gyro: Int
)

object SensitivityGenerator {
    fun generateBestSensitivity(
        context: Context,
        mode: AimMode = AimMode.HEAD_DRAG
    ): SensitivityProfile {
        val densityDpi = context.resources.displayMetrics.densityDpi
        val baseFactor = if (densityDpi > 420) 0.92f else 1.05f

        return when (mode) {
            AimMode.HEAD_DRAG -> {
                // Boost General & Red Dot upward drag to clear chest hitbox; tighten scopes for head-level hold
                val dragMultiplier = 1.18f
                val scopePrecision = 0.94f
                SensitivityProfile(
                    general = (165 * baseFactor * dragMultiplier).toInt().coerceIn(50, 200),
                    redDot = (140 * baseFactor * dragMultiplier).toInt().coerceIn(40, 200),
                    scope2x = (120 * baseFactor * scopePrecision).toInt().coerceIn(30, 200),
                    scope4x = (95 * baseFactor * scopePrecision).toInt().coerceIn(20, 200),
                    gyro = (280 * baseFactor * 1.05f).toInt().coerceIn(100, 400)
                )
            }
            AimMode.SMOOTH, AimMode.FLICK -> {
                val controlMultiplier = if (mode == AimMode.SMOOTH) 0.88f else 1.10f
                SensitivityProfile(
                    general = (165 * baseFactor * controlMultiplier).toInt().coerceIn(50, 200),
                    redDot = (140 * baseFactor * controlMultiplier).toInt().coerceIn(40, 200),
                    scope2x = (120 * baseFactor * controlMultiplier).toInt().coerceIn(30, 200),
                    scope4x = (95 * baseFactor * controlMultiplier).toInt().coerceIn(20, 200),
                    gyro = (280 * baseFactor).toInt().coerceIn(100, 400)
                )
            }
        }
    }
}
