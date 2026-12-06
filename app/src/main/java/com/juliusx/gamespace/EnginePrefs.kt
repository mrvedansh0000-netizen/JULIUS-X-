package com.juliusx.gamespace

import android.content.Context
import android.content.Intent

object EnginePrefs {
    private const val PREF_NAME = "julius_x_cyber_prefs"
    const val ACTION_OVERLAY_UPDATE = "com.juliusx.gamespace.ACTION_OVERLAY_UPDATE"

    fun getDpi(context: Context): Int =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getInt("dpi", 440)

    fun setDpi(context: Context, dpi: Int) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putInt("dpi", dpi).apply()
    }

    fun getAimMode(context: Context): String =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getString("aim_mode", "HEAD_DRAG") ?: "HEAD_DRAG"

    fun setAimMode(context: Context, mode: String) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putString("aim_mode", mode).apply()
        notifyOverlay(context)
    }

    fun getWeaponStyle(context: Context): String =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getString("weapon_style", "HYBRID") ?: "HYBRID"

    fun setWeaponStyle(context: Context, style: String) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putString("weapon_style", style).apply()
        notifyOverlay(context)
    }

    fun getPerfMode(context: Context): String =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getString("perf_mode", "WILD") ?: "WILD"

    fun setPerfMode(context: Context, mode: String) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putString("perf_mode", mode).apply()
        notifyOverlay(context)
    }

    fun getPrecisionLockPct(context: Context): Int =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getInt("precision_lock", 86)

    fun setPrecisionLockPct(context: Context, pct: Int) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putInt("precision_lock", pct).apply()
        notifyOverlay(context)
    }

    fun getHorizonOffsetDp(context: Context): Int =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getInt("horizon_offset", -18)

    fun setHorizonOffsetDp(context: Context, offset: Int) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putInt("horizon_offset", offset).apply()
        notifyOverlay(context)
    }

    fun getReticleScale(context: Context): Float =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getFloat("reticle_scale", 1.0f)

    fun setReticleScale(context: Context, scale: Float) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putFloat("reticle_scale", scale).apply()
        notifyOverlay(context)
    }

    fun getReticleStyle(context: Context): String =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getString("reticle_style", "CIRCLE") ?: "CIRCLE"

    fun setReticleStyle(context: Context, style: String) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putString("reticle_style", style).apply()
        notifyOverlay(context)
    }

    fun isHorizonEnabled(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("horizon_enabled", true)

    fun setHorizonEnabled(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("horizon_enabled", enabled).apply()
        notifyOverlay(context)
    }

    fun isCircularEnabled(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("circular_enabled", true)

    fun setCircularEnabled(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("circular_enabled", enabled).apply()
        notifyOverlay(context)
    }

    fun isSmoothGraphics(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("smooth_graphics", true)

    fun setSmoothGraphics(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("smooth_graphics", enabled).apply()
    }

    fun isDiabloMode(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("diablo_mode", false)

    fun setDiabloMode(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("diablo_mode", enabled).apply()
        notifyOverlay(context)
    }

    fun isThermalGuardEnabled(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("thermal_guard", true)

    fun setThermalGuardEnabled(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("thermal_guard", enabled).apply()
    }

    fun getSpoofProfile(context: Context): String =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getString("spoof_profile", "OFF") ?: "OFF"

    fun setSpoofProfile(context: Context, profile: String) {
        val nextTier = if (profile != "OFF") "SPOOF144" else getFpsExpanderTier(context)
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putString("spoof_profile", profile)
            .putString("fps_expander_tier", nextTier)
            .putBoolean("fps_120_boost", nextTier == "90TO120" || nextTier == "SPOOF144")
            .apply()
        notifyOverlay(context)
    }

    fun getFpsExpanderTier(context: Context): String =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getString("fps_expander_tier", "OFF") ?: "OFF"

    fun setFpsExpanderTier(context: Context, tier: String) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putString("fps_expander_tier", tier)
            .putBoolean("fps_120_boost", tier == "90TO120" || tier == "SPOOF144")
            .apply()
    }

    fun isFps120BoostEnabled(context: Context): Boolean {
        val tier = getFpsExpanderTier(context)
        return tier == "90TO120" || tier == "SPOOF144"
    }

    fun setFps120BoostEnabled(context: Context, enabled: Boolean) {
        setFpsExpanderTier(context, if (enabled) "90TO120" else "OFF")
    }

    fun getTouchBoostTier(context: Context): String =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getString("touch_boost_tier", "240HZ") ?: "240HZ"

    fun setTouchBoostTier(context: Context, tier: String) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putString("touch_boost_tier", tier)
            .putBoolean("max_touch_speed", tier != "OFF")
            .apply()
    }

    fun getRenderScale(context: Context): Float =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getFloat("render_scale", 0.75f)

    fun setRenderScale(context: Context, scale: Float) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putFloat("render_scale", scale.coerceIn(0.50f, 1.0f))
            .putBoolean("smooth_graphics", scale < 0.95f)
            .apply()
    }

    fun getStage1BreakPct(context: Context): Int =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getInt("stage1_break_pct", 68)

    fun setStage1BreakPct(context: Context, pct: Int) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putInt("stage1_break_pct", pct.coerceIn(52, 76))
            .apply()
    }

    fun getTargetZone(context: Context): String =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getString("target_zone", "HEAD") ?: "HEAD"

    fun setTargetZone(context: Context, zone: String) {
        val weapon = getWeaponStyle(context)
        val liftPx = when (zone) {
            "NECK" -> when (weapon) {
                "SMG_SPRAY" -> 150
                "HYBRID" -> 185
                else -> 215
            }
            "CHEST" -> when (weapon) {
                "SMG_SPRAY" -> 115
                "HYBRID" -> 130
                else -> 145
            }
            else -> when (weapon) {
                "SMG_SPRAY" -> 185
                "HYBRID" -> 235
                else -> 280
            }
        }
        val horizonDp = when (zone) {
            "NECK" -> -6
            "CHEST" -> 10
            else -> -18
        }
        val stage1Pct = when (zone) {
            "NECK" -> 62
            "CHEST" -> 55
            else -> 68
        }
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putString("target_zone", zone)
            .putInt("macro_lift_px", liftPx)
            .putInt("horizon_offset", horizonDp)
            .putInt("stage1_break_pct", stage1Pct)
            .apply()
        notifyOverlay(context)
    }

    fun isAutoResetOnClose(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("auto_reset_on_close", true)

    fun setAutoResetOnClose(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("auto_reset_on_close", enabled).apply()
    }

    fun getPluginsJson(context: Context): String? =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getString("ax_plugins_json_v2", null)

    fun setPluginsJson(context: Context, json: String) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putString("ax_plugins_json_v2", json).apply()
    }

    fun isMaxTouchSpeed(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("max_touch_speed", true)

    fun setMaxTouchSpeed(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("max_touch_speed", enabled).apply()
    }

    fun isDndEnabled(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("dnd_enabled", false)

    fun setDndEnabled(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("dnd_enabled", enabled).apply()
    }

    fun getMacroLevel(context: Context): String =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getString("macro_level", "MAX") ?: "MAX"

    fun setMacroLevel(context: Context, level: String) {
        val weapon = getWeaponStyle(context)
        val speedMs = when {
            level == "OFF" -> 110
            weapon == "SMG_SPRAY" && level == "MAX" -> 145
            weapon == "SMG_SPRAY" -> 185
            weapon == "HYBRID" && level == "MAX" -> 86
            weapon == "HYBRID" -> 108
            level == "MAX" -> 75
            else -> 95
        }
        val liftPx = when {
            level == "OFF" -> 200
            weapon == "SMG_SPRAY" && level == "MAX" -> 185
            weapon == "SMG_SPRAY" -> 155
            weapon == "HYBRID" && level == "MAX" -> 240
            weapon == "HYBRID" -> 205
            level == "MAX" -> 280
            else -> 235
        }
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putString("macro_level", level)
            .putInt("macro_speed_ms", speedMs)
            .putInt("macro_lift_px", liftPx)
            .putBoolean("macro_j_hook", weapon != "SMG_SPRAY")
            .apply()
        notifyOverlay(context)
    }

    fun getMacroSpeedMs(context: Context): Int =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getInt("macro_speed_ms", 86)

    fun setMacroSpeedMs(context: Context, ms: Int) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putInt("macro_speed_ms", ms).apply()
    }

    fun getMacroLiftPx(context: Context): Int =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getInt("macro_lift_px", 240)

    fun setMacroLiftPx(context: Context, px: Int) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putInt("macro_lift_px", px).apply()
    }

    fun isMacroJHook(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("macro_j_hook", true)

    fun setMacroJHook(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("macro_j_hook", enabled).apply()
    }

    fun isMultiComboEnabled(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("multi_combo_enabled", false)

    fun setMultiComboEnabled(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("multi_combo_enabled", enabled).apply()
        notifyOverlay(context)
    }

    fun getMultiComboDelayMs(context: Context): Int =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getInt("multi_combo_delay_ms", 45)

    fun setMultiComboDelayMs(context: Context, delayMs: Int) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putInt("multi_combo_delay_ms", delayMs.coerceIn(20, 140))
            .apply()
    }

    fun getComboNodeX(context: Context, idx: Int, defaultX: Int): Int =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getInt("combo_node_${idx}_x", defaultX)

    fun getComboNodeY(context: Context, idx: Int, defaultY: Int): Int =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getInt("combo_node_${idx}_y", defaultY)

    fun saveComboNodePos(context: Context, idx: Int, x: Int, y: Int) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putInt("combo_node_${idx}_x", x)
            .putInt("combo_node_${idx}_y", y)
            .apply()
    }

    fun isAutoCoachEnabled(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("auto_coach", true)

    fun setAutoCoachEnabled(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("auto_coach", enabled).apply()
    }

    fun isDisplayClarityEnabled(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("display_clarity", false)

    fun setDisplayClarityEnabled(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("display_clarity", enabled).apply()
    }

    fun isEngineMasterOn(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("engine_master_on", false)

    fun setEngineMasterOn(context: Context, on: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("engine_master_on", on).apply()
    }

    fun isAlwaysShowFloatingBar(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("always_show_floating", true)

    fun setAlwaysShowFloatingBar(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("always_show_floating", enabled).apply()
    }

    fun getLastCoachNote(context: Context): String =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
            .getString("last_coach_note", "Log 2-4 Body/Over hits to diagnose & auto-tune")
            ?: "Log 2-4 Body/Over hits to diagnose & auto-tune"

    fun setLastCoachNote(context: Context, note: String) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putString("last_coach_note", note).apply()
    }

    fun getMacroPosX(context: Context): Int =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getInt("macro_pos_x", 160)

    fun getMacroPosY(context: Context): Int =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getInt("macro_pos_y", 520)

    fun saveMacroPos(context: Context, x: Int, y: Int) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putInt("macro_pos_x", x)
            .putInt("macro_pos_y", y)
            .apply()
    }

    fun applyDiabloPreset(context: Context, enabled: Boolean) {
        if (enabled) {
            context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
                .putBoolean("diablo_mode", true)
                .putBoolean("engine_master_on", true)
                .putBoolean("thermal_guard", true)
                .putString("spoof_profile", "S24_ULTRA")
                .putString("fps_expander_tier", "SPOOF144")
                .putBoolean("fps_120_boost", true)
                .putString("touch_boost_tier", "360HZ")
                .putBoolean("smooth_graphics", true)
                .putBoolean("max_touch_speed", true)
                .putBoolean("dnd_enabled", true)
                .putBoolean("display_clarity", true)
                .putString("perf_mode", "WILD")
                .putString("weapon_style", "HYBRID")
                .putString("macro_level", "MAX")
                .putInt("macro_speed_ms", 86)
                .putInt("macro_lift_px", 240)
                .putInt("stage1_break_pct", 68)
                .putFloat("render_scale", 0.50f)
                .putBoolean("macro_j_hook", true)
                .putString("last_coach_note", "DIABLO MODE ON · 144Hz Spoof + 0.50x Ultra Smooth + Thermal Guard")
                .apply()
        } else {
            context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
                .putBoolean("diablo_mode", false)
                .putString("perf_mode", "BAL")
                .apply()
        }
        notifyOverlay(context)
    }

    fun resetAllSessionToggles(context: Context) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putBoolean("engine_master_on", false)
            .putBoolean("diablo_mode", false)
            .putString("spoof_profile", "OFF")
            .putString("fps_expander_tier", "OFF")
            .putBoolean("fps_120_boost", false)
            .putString("touch_boost_tier", "OFF")
            .putBoolean("max_touch_speed", false)
            .putBoolean("thermal_guard", true)
            .putBoolean("smooth_graphics", true)
            .putFloat("render_scale", 0.75f)
            .putInt("stage1_break_pct", 68)
            .putBoolean("dnd_enabled", false)
            .putBoolean("display_clarity", false)
            .putBoolean("multi_combo_enabled", false)
            .putString("perf_mode", "BAL")
            .putString("macro_level", "OFF")
            .apply()
        AxPluginManager.disableAllPlugins(context)
        notifyOverlay(context)
    }

    fun applyZeroLagLowEndPreset(context: Context) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putInt("dpi", 360)
            .putString("aim_mode", "HEAD_DRAG")
            .putString("weapon_style", "HYBRID")
            .putString("target_zone", "HEAD")
            .putString("perf_mode", "WILD")
            .putInt("precision_lock", 90)
            .putInt("horizon_offset", -18)
            .putFloat("reticle_scale", 1.0f)
            .putString("reticle_style", "CIRCLE")
            .putBoolean("horizon_enabled", true)
            .putBoolean("circular_enabled", true)
            .putBoolean("smooth_graphics", true)
            .putFloat("render_scale", 0.50f)
            .putBoolean("thermal_guard", true)
            .putBoolean("diablo_mode", false)
            .putString("fps_expander_tier", "40TO60")
            .putBoolean("fps_120_boost", false)
            .putString("touch_boost_tier", "360HZ")
            .putBoolean("max_touch_speed", true)
            .putBoolean("dnd_enabled", true)
            .putBoolean("auto_coach", true)
            .putBoolean("display_clarity", true)
            .putBoolean("engine_master_on", true)
            .putBoolean("always_show_floating", true)
            .putString("macro_level", "MAX")
            .putInt("macro_speed_ms", 86)
            .putInt("macro_lift_px", 240)
            .putInt("stage1_break_pct", 70)
            .putBoolean("macro_j_hook", true)
            .putString("last_coach_note", "0.50x EXTREME ZERO-LAG + ALL-GUN HYBRID ARMED (360 DPI)")
            .apply()
        AxPluginManager.enablePluginById(context, "ax-julius-prime-all-in-one")
        notifyOverlay(context)
    }

    fun applyPrimeProPreset(context: Context) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putInt("dpi", 440)
            .putString("aim_mode", "HEAD_DRAG")
            .putString("weapon_style", "HYBRID")
            .putString("target_zone", "HEAD")
            .putString("perf_mode", "WILD")
            .putInt("precision_lock", 86)
            .putInt("horizon_offset", -18)
            .putFloat("reticle_scale", 1.0f)
            .putString("reticle_style", "CIRCLE")
            .putBoolean("horizon_enabled", true)
            .putBoolean("circular_enabled", true)
            .putBoolean("smooth_graphics", true)
            .putFloat("render_scale", 0.65f)
            .putBoolean("thermal_guard", true)
            .putString("spoof_profile", "S24_ULTRA")
            .putString("fps_expander_tier", "SPOOF144")
            .putBoolean("fps_120_boost", true)
            .putString("touch_boost_tier", "360HZ")
            .putBoolean("max_touch_speed", true)
            .putBoolean("dnd_enabled", true)
            .putBoolean("auto_coach", true)
            .putBoolean("display_clarity", true)
            .putBoolean("engine_master_on", true)
            .putBoolean("always_show_floating", true)
            .putString("macro_level", "MAX")
            .putInt("macro_speed_ms", 86)
            .putInt("macro_lift_px", 240)
            .putInt("stage1_break_pct", 68)
            .putBoolean("macro_j_hook", true)
            .putString("last_coach_note", "Prime Pro + 144Hz Spoof + All-Gun Hybrid Armed (440 DPI)")
            .putBoolean("prime_pro_applied", true)
            .apply()
        notifyOverlay(context)
    }

    fun notifyOverlay(context: Context) {
        val intent = Intent(ACTION_OVERLAY_UPDATE).setPackage(context.packageName)
        context.sendBroadcast(intent)
    }
}
