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
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getString("weapon_style", "ONE_TAP") ?: "ONE_TAP"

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
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getInt("horizon_offset", -16)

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

    fun isMaxTouchSpeed(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("max_touch_speed", true)

    fun setMaxTouchSpeed(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("max_touch_speed", enabled).apply()
    }

    fun isDndEnabled(context: Context): Boolean =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getBoolean("dnd_enabled", true)

    fun setDndEnabled(context: Context, enabled: Boolean) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit().putBoolean("dnd_enabled", enabled).apply()
    }

    fun applyPocoM7ProPreset(context: Context) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putInt("dpi", 440)
            .putString("aim_mode", "HEAD_DRAG")
            .putString("weapon_style", "ONE_TAP")
            .putString("perf_mode", "WILD")
            .putInt("precision_lock", 86)
            .putInt("horizon_offset", -16)
            .putFloat("reticle_scale", 1.0f)
            .putString("reticle_style", "CIRCLE")
            .putBoolean("horizon_enabled", true)
            .putBoolean("circular_enabled", true)
            .putBoolean("smooth_graphics", true)
            .putBoolean("max_touch_speed", true)
            .putBoolean("dnd_enabled", true)
            .putBoolean("poco_m7_applied", true)
            .apply()
        notifyOverlay(context)
    }

    fun notifyOverlay(context: Context) {
        val intent = Intent(ACTION_OVERLAY_UPDATE).setPackage(context.packageName)
        context.sendBroadcast(intent)
    }
}
