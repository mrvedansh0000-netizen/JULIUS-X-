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
    fun generateFromPrefs(context: Context): SensitivityProfile {
        val dpi = EnginePrefs.getDpi(context)
        val mode = when (EnginePrefs.getAimMode(context)) {
            "SMOOTH" -> AimMode.SMOOTH
            "FLICK" -> AimMode.FLICK
            else -> AimMode.HEAD_DRAG
        }
        val weapon = EnginePrefs.getWeaponStyle(context)
        return generateBestSensitivity(dpi, mode, weapon)
    }

    fun generateBestSensitivity(
        densityDpi: Int,
        mode: AimMode = AimMode.HEAD_DRAG,
        weaponStyle: String = "ONE_TAP"
    ): SensitivityProfile {
        val baseFactor = if (densityDpi > 420) 0.92f else 1.05f
        val weaponFactor = if (weaponStyle == "ONE_TAP") 1.06f else 0.95f

        return when (mode) {
            AimMode.HEAD_DRAG -> {
                val dragMultiplier = 1.18f * weaponFactor
                val scopePrecision = if (weaponStyle == "ONE_TAP") 0.92f else 0.98f
                SensitivityProfile(
                    general = (165 * baseFactor * dragMultiplier).toInt().coerceIn(50, 200),
                    redDot = (140 * baseFactor * dragMultiplier).toInt().coerceIn(40, 200),
                    scope2x = (120 * baseFactor * scopePrecision).toInt().coerceIn(30, 200),
                    scope4x = (95 * baseFactor * scopePrecision).toInt().coerceIn(20, 200),
                    gyro = (280 * baseFactor * 1.05f).toInt().coerceIn(100, 400)
                )
            }
            AimMode.SMOOTH, AimMode.FLICK -> {
                val controlMultiplier = (if (mode == AimMode.SMOOTH) 0.88f else 1.10f) * weaponFactor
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
