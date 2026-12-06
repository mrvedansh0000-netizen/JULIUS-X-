export interface AndroidSourceFile {
  path: string;
  label: string;
  language: 'kotlin' | 'xml' | 'gradle';
  summary: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidSourceFile[] = [
  {
    path: 'app/build.gradle.kts',
    label: 'app/build.gradle.kts',
    language: 'gradle',
    summary: 'Module Gradle configuration with Shizuku API 13.1.5, Material Components, and JVM 17 target.',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.juliusx.gamespace"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.juliusx.gamespace"
        minSdk = 24
        targetSdk = 34
        versionCode = 7
        versionName = "7.0-DIABLO-AX"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.12.0")
    implementation("androidx.appcompat:appcompat:1.6.1")
    implementation("com.google.android.material:material:1.11.0")
    implementation("dev.rikka.shizuku:api:13.1.5")
    implementation("dev.rikka.shizuku:provider:13.1.5")
}
`,
  },
  {
    path: 'build.gradle.kts',
    label: 'build.gradle.kts (Root)',
    language: 'gradle',
    summary: 'Root Gradle build file declaring Android Gradle Plugin and Kotlin Android plugin.',
    content: `plugins {
    id("com.android.application") version "8.3.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.22" apply false
}
`,
  },
  {
    path: 'settings.gradle.kts',
    label: 'settings.gradle.kts',
    language: 'gradle',
    summary: 'Project repositories and :app module registration.',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "JuliusXGameSpace"
include(":app")
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    label: 'AndroidManifest.xml',
    language: 'xml',
    summary: 'Permissions (Overlay, Foreground Service Special Use, Usage Stats) and Shizuku provider.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
    <uses-permission android:name="android.permission.PACKAGE_USAGE_STATS" tools:ignore="ProtectedPermissions" />
    <uses-permission android:name="android.permission.KILL_BACKGROUND_PROCESSES" />
    <uses-permission android:name="android.permission.QUERY_ALL_PACKAGES" tools:ignore="QueryAllPackagesPermission" />

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_julius_x_logo"
        android:label="JULIUS X"
        android:roundIcon="@drawable/ic_julius_x_logo"
        android:supportsRtl="true"
        android:theme="@style/Theme.MaterialComponents.DayNight.NoActionBar">

        <activity
            android:name=".SplashActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <activity
            android:name=".MainActivity"
            android:exported="false" />

        <activity
            android:name=".UnlockLaunchActivity"
            android:exported="false"
            android:theme="@style/Theme.MaterialComponents.DayNight.NoActionBar" />

        <service
            android:name=".JuliusAutoDetectService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="game_overlay_and_fps_monitor" />
        </service>

        <service
            android:name=".JuliusMacroService"
            android:exported="true"
            android:label="JULIUS X Head-Drag Macro"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>
            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/julius_macro_service" />
        </service>

        <provider
            android:name="rikka.shizuku.ShizukuProvider"
            android:authorities="\${applicationId}.shizuku"
            android:enabled="true"
            android:exported="true"
            android:multiprocess="false"
            android:permission="android.permission.INTERACT_ACROSS_USERS_FULL" />
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/EnginePrefs.kt',
    label: 'EnginePrefs.kt',
    language: 'kotlin',
    summary: 'SharedPreferences store syncing Prime Pro preset, DPI, 144Hz Spoof, 0.50x GPU Scale, Multi-Combo, Hybrid curve, and HUD reticle.',
    content: `package com.juliusx.gamespace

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
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getInt("combo_node_\${idx}_x", defaultX)

    fun getComboNodeY(context: Context, idx: Int, defaultY: Int): Int =
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).getInt("combo_node_\${idx}_y", defaultY)

    fun saveComboNodePos(context: Context, idx: Int, x: Int, y: Int) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
            .putInt("combo_node_\${idx}_x", x)
            .putInt("combo_node_\${idx}_y", y)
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
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/CyberVoicePlayer.kt',
    label: 'CyberVoicePlayer.kt',
    language: 'kotlin',
    summary: '44.1kHz multi-layer Cyber-Turbine sub-bass drop + crystalline A-major harmonic chord chime (zero robotic TTS).',
    content: `package com.juliusx.gamespace

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin

object CyberVoicePlayer {

    fun playStartupVoice(@Suppress("UNUSED_PARAMETER") context: Context) {
        playSynthSequence(baseRoot = 220.0, isDiablo = false)
    }

    fun playPowerOnVoice(@Suppress("UNUSED_PARAMETER") context: Context) {
        playSynthSequence(baseRoot = 246.94, isDiablo = false)
    }

    fun playDiabloIgnition(@Suppress("UNUSED_PARAMETER") context: Context) {
        playSynthSequence(baseRoot = 196.0, isDiablo = true)
    }

    fun playUnlockImpact(@Suppress("UNUSED_PARAMETER") context: Context) {
        val t = Thread {
            var track: AudioTrack? = null
            try {
                val sampleRate = 44100
                val durationSec = 1.25
                val numSamples = (sampleRate * durationSec).toInt()
                val buffer = ShortArray(numSamples)

                var subPhase = 0.0
                val brassFreqs = doubleArrayOf(98.0, 146.83, 196.0, 293.66, 392.0)
                val brassPhases = DoubleArray(brassFreqs.size)

                for (i in 0 until numSamples) {
                    val sec = i.toDouble() / sampleRate
                    val progress = sec / durationSec

                    // Theater deep bass impact slam
                    val subFreq = 148.0 * exp(-sec * 3.1) + 42.0
                    subPhase += 2.0 * PI * subFreq / sampleRate
                    val subEnv = if (sec < 0.015) sec / 0.015 else exp(-(sec - 0.015) * 2.4)
                    val subSlam = sin(subPhase) * subEnv * 0.56

                    // Rising cinema fifths brass fanfare
                    var brass = 0.0
                    for (idx in brassFreqs.indices) {
                        val f = brassFreqs[idx] * (0.985 + 0.018 * progress)
                        brassPhases[idx] += 2.0 * PI * f / sampleRate
                        val entry = 0.06 + idx * 0.05
                        if (sec >= entry) {
                            val el = sec - entry
                            val env = if (el < 0.08) el / 0.08 else exp(-(el - 0.08) * 1.9)
                            val sawLike = sin(brassPhases[idx]) * 0.65 + sin(brassPhases[idx] * 2.0) * 0.25 + sin(brassPhases[idx] * 3.0) * 0.1
                            brass += sawLike * env * 0.14
                        }
                    }

                    val mixed = (subSlam + brass).coerceIn(-0.94, 0.94)
                    buffer[i] = (mixed * Short.MAX_VALUE).toInt()
                        .coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt())
                        .toShort()
                }

                val attrs = AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build()
                val format = AudioFormat.Builder()
                    .setSampleRate(sampleRate)
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .build()

                track = AudioTrack.Builder()
                    .setAudioAttributes(attrs)
                    .setAudioFormat(format)
                    .setBufferSizeInBytes(buffer.size * 2)
                    .setTransferMode(AudioTrack.MODE_STATIC)
                    .build()

                track.write(buffer, 0, buffer.size)
                track.play()
                Thread.sleep(1320L)
            } catch (_: Exception) {
            } finally {
                try {
                    track?.stop()
                    track?.release()
                } catch (_: Exception) {
                }
            }
        }
        t.isDaemon = true
        t.start()
    }

    private fun playSynthSequence(baseRoot: Double, isDiablo: Boolean) {
        val t = Thread {
            var track: AudioTrack? = null
            try {
                val sampleRate = 44100
                val durationSec = 0.72
                val numSamples = (sampleRate * durationSec).toInt()
                val buffer = ShortArray(numSamples)

                var subPhase = 0.0
                var sweepPhase = 0.0
                val chordFreqs = if (isDiablo) {
                    doubleArrayOf(baseRoot, baseRoot * 1.498, baseRoot * 2.0, baseRoot * 2.378)
                } else {
                    doubleArrayOf(baseRoot, baseRoot * 1.498, baseRoot * 2.0, baseRoot * 2.52)
                }
                val chordPhases = DoubleArray(chordFreqs.size)

                for (i in 0 until numSamples) {
                    val sec = i.toDouble() / sampleRate
                    val progress = sec / durationSec

                    // Layer 1: Warm Sub-Bass Turbine Drop
                    val subFreq = (if (isDiablo) 128.0 else 112.0) - 74.0 * progress
                    subPhase += 2.0 * PI * subFreq / sampleRate
                    val subEnv = if (sec < 0.025) sec / 0.025 else exp(-(sec - 0.025) * 4.4)
                    val subVal = sin(subPhase) * subEnv * 0.48

                    // Layer 2: Crisp Turbine Rise Sweep
                    val sweepFreq = 140.0 + 420.0 * progress * progress
                    sweepPhase += 2.0 * PI * sweepFreq / sampleRate
                    val sweepEnv = if (sec < 0.10) sec / 0.10 else exp(-(sec - 0.10) * 5.2)
                    val sweepVal = (sin(sweepPhase) * 0.7 + sin(sweepPhase * 2.0) * 0.25) * sweepEnv * 0.18

                    // Layer 3: Crystalline Harmonic Synth Chord Chime
                    var chimeVal = 0.0
                    for (idx in chordFreqs.indices) {
                        val noteStart = 0.08 + idx * 0.06
                        chordPhases[idx] += 2.0 * PI * chordFreqs[idx] / sampleRate
                        if (sec >= noteStart) {
                            val noteElapsed = sec - noteStart
                            val noteEnv = if (noteElapsed < 0.02) noteElapsed / 0.02 else exp(-(noteElapsed - 0.02) * 5.0)
                            chimeVal += sin(chordPhases[idx]) * noteEnv * 0.14
                        }
                    }

                    val mixed = (subVal + sweepVal + chimeVal).coerceIn(-0.92, 0.92)
                    buffer[i] = (mixed * Short.MAX_VALUE).toInt()
                        .coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt())
                        .toShort()
                }

                val attrs = AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build()
                val format = AudioFormat.Builder()
                    .setSampleRate(sampleRate)
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .build()

                track = AudioTrack.Builder()
                    .setAudioAttributes(attrs)
                    .setAudioFormat(format)
                    .setBufferSizeInBytes(buffer.size * 2)
                    .setTransferMode(AudioTrack.MODE_STATIC)
                    .build()

                track.write(buffer, 0, buffer.size)
                track.play()
                Thread.sleep(780L)
            } catch (_: Exception) {
            } finally {
                try {
                    track?.stop()
                    track?.release()
                } catch (_: Exception) {
                }
            }
        }
        t.isDaemon = true
        t.start()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/AxPluginManager.kt',
    label: 'AxPluginManager.kt',
    language: 'kotlin',
    summary: 'Nebula/AstraX-style interactive AX plugin manager (2 consolidated All-in-One modules + inside-plugin config + am kill-all guard).',
    content: `package com.juliusx.gamespace

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

data class AxPlugin(
    val id: String,
    val name: String,
    val description: String,
    val commands: List<String>,
    val enabled: Boolean,
    val renderScale: Float = 0.65f,
    val targetFps: Int = 90,
    val touchHz: Int = 360,
    val pingLock: Boolean = true,
    val thermalGuard: Boolean = true,
    val targetPackage: String = "com.dts.freefiremax"
)

object AxPluginManager {

    private val UNSAFE_PATTERNS = listOf(
        "rm -", "rm/", "dd if=", "mkfs", "reboot", "shutdown",
        "format ", "su -c", "/dev/block", "voltage", "magisk", "chmod 777 /",
        "am kill-all", "killall"
    )

    fun buildCommandsFromConfig(
        renderScale: Float,
        targetFps: Int,
        touchHz: Int,
        pingLock: Boolean,
        thermalGuard: Boolean,
        targetPackage: String
    ): List<String> {
        val pkg = targetPackage.ifBlank { "com.dts.freefiremax" }
        val cleanScale = String.format(java.util.Locale.US, "%.2f", renderScale.coerceIn(0.50f, 1.0f))
        val fps = targetFps.coerceIn(60, 144)
        val cmds = mutableListOf(
            "cmd game set --mode performance --fps \$fps --downscale \$cleanScale \$pkg",
            "settings put system peak_refresh_rate \${fps}.0",
            "settings put system pointer_speed \${if (touchHz >= 360) 7 else 5}",
            "settings put secure long_press_timeout \${if (touchHz >= 360) 170 else 210}",
            "settings put global window_animation_scale 0.0",
            "settings put global transition_animation_scale 0.0"
        )
        if (pingLock) {
            cmds.add("cmd wifi set-power-save-mode disabled")
            cmds.add("dumpsys deviceidle whitelist +\$pkg")
            cmds.add("am set-standby-bucket \$pkg active")
        }
        if (thermalGuard) {
            cmds.add("cmd package bg-dexopt-job --cancel")
            cmds.add("cmd content set-sync-automatically false")
        }
        cmds.add("am send-trim-memory \$pkg RUNNING_LOW")
        return cmds
    }

    private val STARTER_PLUGINS = listOf(
        AxPlugin(
            id = "ax-julius-prime-all-in-one",
            name = "AX Nebula Prime · All-in-One",
            description = "Unified Nebula/AstraX pack: 0.50x-1.0x GPU downscale, 144Hz override, 360Hz touch snap, zero-ping lock & thermal guard.",
            commands = buildCommandsFromConfig(
                renderScale = 0.50f,
                targetFps = 144,
                touchHz = 360,
                pingLock = true,
                thermalGuard = true,
                targetPackage = "com.dts.freefiremax"
            ),
            enabled = false,
            renderScale = 0.50f,
            targetFps = 144,
            touchHz = 360,
            pingLock = true,
            thermalGuard = true,
            targetPackage = "com.dts.freefiremax"
        ),
        AxPlugin(
            id = "ax-axel-smooth-head",
            name = "AstraX x AXEL · Smooth Headshot",
            description = "Balanced 0.65x smooth graphics + ping lock + instant 170ms touch snap for consistent head drag.",
            commands = buildCommandsFromConfig(
                renderScale = 0.65f,
                targetFps = 90,
                touchHz = 360,
                pingLock = true,
                thermalGuard = true,
                targetPackage = "com.dts.freefiremax"
            ),
            enabled = false,
            renderScale = 0.65f,
            targetFps = 90,
            touchHz = 360,
            pingLock = true,
            thermalGuard = true,
            targetPackage = "com.dts.freefiremax"
        )
    )

    fun isCommandSafe(cmd: String): Boolean {
        val lower = cmd.lowercase()
        return UNSAFE_PATTERNS.none { lower.contains(it) }
    }

    fun loadPlugins(context: Context): List<AxPlugin> {
        val raw = EnginePrefs.getPluginsJson(context)
        if (raw.isNullOrBlank()) {
            savePlugins(context, STARTER_PLUGINS)
            return STARTER_PLUGINS
        }
        return try {
            val arr = JSONArray(raw)
            val result = mutableListOf<AxPlugin>()
            for (i in 0 until arr.length()) {
                val obj = arr.getJSONObject(i)
                val cmdsJson = obj.optJSONArray("commands") ?: JSONArray()
                val cmds = mutableListOf<String>()
                for (j in 0 until cmdsJson.length()) {
                    val c = cmdsJson.optString(j).trim()
                    if (c.isNotEmpty() && isCommandSafe(c)) cmds.add(c)
                }
                result.add(
                    AxPlugin(
                        id = obj.optString("id", "ax-\$i"),
                        name = obj.optString("name", "AX Plugin"),
                        description = obj.optString("description", "Custom AX Manager plugin"),
                        commands = cmds,
                        enabled = obj.optBoolean("enabled", false),
                        renderScale = obj.optDouble("renderScale", 0.65).toFloat().coerceIn(0.50f, 1.0f),
                        targetFps = obj.optInt("targetFps", 90).coerceIn(60, 144),
                        touchHz = obj.optInt("touchHz", 360),
                        pingLock = obj.optBoolean("pingLock", true),
                        thermalGuard = obj.optBoolean("thermalGuard", true),
                        targetPackage = obj.optString("targetPackage", "com.dts.freefiremax")
                    )
                )
            }
            if (result.isEmpty()) {
                STARTER_PLUGINS
            } else {
                var changed = false
                for (starter in STARTER_PLUGINS.asReversed()) {
                    if (result.none { it.id == starter.id }) {
                        result.add(0, starter)
                        changed = true
                    }
                }
                if (changed) {
                    savePlugins(context, result)
                }
                result
            }
        } catch (_: Exception) {
            STARTER_PLUGINS
        }
    }

    fun savePlugins(context: Context, list: List<AxPlugin>) {
        val arr = JSONArray()
        for (p in list) {
            val obj = JSONObject()
            obj.put("id", p.id)
            obj.put("name", p.name)
            obj.put("description", p.description)
            obj.put("enabled", p.enabled)
            obj.put("renderScale", p.renderScale.toDouble())
            obj.put("targetFps", p.targetFps)
            obj.put("touchHz", p.touchHz)
            obj.put("pingLock", p.pingLock)
            obj.put("thermalGuard", p.thermalGuard)
            obj.put("targetPackage", p.targetPackage)
            val cmds = JSONArray()
            p.commands.forEach { cmds.put(it) }
            obj.put("commands", cmds)
            arr.put(obj)
        }
        EnginePrefs.setPluginsJson(context, arr.toString())
    }

    fun updatePluginConfig(
        context: Context,
        pluginId: String,
        renderScale: Float,
        targetFps: Int,
        touchHz: Int,
        pingLock: Boolean,
        thermalGuard: Boolean,
        targetPackage: String
    ): AxPlugin? {
        val list = loadPlugins(context).toMutableList()
        var updated: AxPlugin? = null
        for (i in list.indices) {
            if (list[i].id == pluginId) {
                val cleanScale = renderScale.coerceIn(0.50f, 1.0f)
                val cmds = buildCommandsFromConfig(cleanScale, targetFps, touchHz, pingLock, thermalGuard, targetPackage)
                updated = list[i].copy(
                    renderScale = cleanScale,
                    targetFps = targetFps,
                    touchHz = touchHz,
                    pingLock = pingLock,
                    thermalGuard = thermalGuard,
                    targetPackage = targetPackage,
                    commands = cmds,
                    enabled = true
                )
                list[i] = updated
                break
            }
        }
        savePlugins(context, list)
        return updated
    }

    fun parsePluginInput(fallbackName: String, rawText: String): Pair<AxPlugin?, String> {
        val trimmed = rawText.trim()
        if (trimmed.isEmpty()) return null to "Paste AX plugin commands or JSON first."

        var name = fallbackName.trim().ifEmpty { "Custom AX Plugin" }
        var desc = "Custom AX Manager plugin"
        val rawCmds = mutableListOf<String>()

        if (trimmed.startsWith("{")) {
            try {
                val obj = JSONObject(trimmed)
                val jName = obj.optString("name", "").trim()
                if (jName.isNotEmpty()) name = jName
                val jDesc = obj.optString("description", "").trim()
                if (jDesc.isNotEmpty()) desc = jDesc
                val arr = obj.optJSONArray("commands")
                if (arr != null) {
                    for (i in 0 until arr.length()) {
                        rawCmds.add(arr.optString(i))
                    }
                } else {
                    val cmdField = obj.optString("command", "").trim()
                    if (cmdField.isNotEmpty()) rawCmds.addAll(cmdField.lines())
                }
            } catch (_: Exception) {
                rawCmds.addAll(trimmed.lines())
            }
        } else {
            rawCmds.addAll(trimmed.lines())
        }

        val cleaned = rawCmds
            .map { it.trim() }
            .filter { it.isNotEmpty() && !it.startsWith("#") && !it.startsWith("//") }

        if (cleaned.isEmpty()) return null to "No runnable commands found inside plugin."
        val safeCmds = cleaned.filter { isCommandSafe(it) }
        val blockedCount = cleaned.size - safeCmds.size
        if (safeCmds.isEmpty()) {
            return null to "Blocked unsafe root/destructive/ping-killer commands."
        }

        val plugin = AxPlugin(
            id = "ax-\${System.currentTimeMillis()}",
            name = name,
            description = if (blockedCount > 0) "\$desc (\$blockedCount unsafe lines skipped)" else desc,
            commands = safeCmds,
            enabled = false
        )
        return plugin to if (blockedCount > 0) {
            "Loaded safely (\$blockedCount unsafe/ping-spike command(s) filtered out)."
        } else {
            "AX Plugin added! Tap CONFIG or ON."
        }
    }

    fun addPlugin(context: Context, fallbackName: String, rawText: String): Pair<Boolean, String> {
        val (plugin, msg) = parsePluginInput(fallbackName, rawText)
        if (plugin == null) return false to msg
        val list = loadPlugins(context).toMutableList()
        list.add(0, plugin)
        savePlugins(context, list)
        return true to msg
    }

    fun togglePlugin(context: Context, pluginId: String): AxPlugin? {
        val list = loadPlugins(context).toMutableList()
        var updated: AxPlugin? = null
        for (i in list.indices) {
            if (list[i].id == pluginId) {
                updated = list[i].copy(enabled = !list[i].enabled)
                list[i] = updated
                break
            }
        }
        savePlugins(context, list)
        return updated
    }

    fun deletePlugin(context: Context, pluginId: String) {
        val list = loadPlugins(context).filterNot { it.id == pluginId }
        savePlugins(context, list)
    }

    fun enablePluginById(context: Context, pluginId: String): AxPlugin? {
        val list = loadPlugins(context).toMutableList()
        var target: AxPlugin? = null
        for (i in list.indices) {
            if (list[i].id == pluginId) {
                target = list[i].copy(enabled = true)
                list[i] = target
                break
            }
        }
        savePlugins(context, list)
        return target
    }

    fun disableAllPlugins(context: Context) {
        val list = loadPlugins(context).map { it.copy(enabled = false) }
        savePlugins(context, list)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/DragCoachEngine.kt',
    label: 'DragCoachEngine.kt',
    language: 'kotlin',
    summary: '2-4 shot Body/Over-Drag pattern analyzer that diagnoses missed headshots and auto-tunes Macro lift, speed, J-Hook, and Precision Lock.',
    content: `package com.juliusx.gamespace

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
            val msg = "EMA Sync (\${total}/10): Log 1 more shot for PC-curve tuning"
            EnginePrefs.setLastCoachNote(context, msg)
            EnginePrefs.notifyOverlay(context)
            return CoachResult("COLLECTING", msg, "Gathering 10-shot EMA directional telemetry.", false)
        }

        if (emaError <= -10f || (bodyCount >= 2 && bodyCount >= overCount)) {
            val reason = "EMA Under-Drag (\${emaError.toInt()}px) at \${dpi} DPI · \${lift}px @ \${speed}ms stopped on chest."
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

                val headline = "EMA UNDER-DRAG (\${headRatePct}% Head · \${confidencePct}% Conf) -> \${nextLift}px @ \${nextSpeed}ms"
                EnginePrefs.setLastCoachNote(context, headline)
                EnginePrefs.notifyOverlay(context)
                return CoachResult("UNDER_DRAG", headline, reason, true)
            } else {
                val headline = "EMA UNDER-DRAG (\${bodyCount}/\${total} Body): Raise Lift to Break Chest"
                EnginePrefs.setLastCoachNote(context, headline)
                EnginePrefs.notifyOverlay(context)
                return CoachResult("UNDER_DRAG", headline, reason, false)
            }
        }

        if (emaError >= 10f || overCount >= 2) {
            val reason = "EMA Over-Drag (+\${emaError.toInt()}px): \${lift}px @ \${speed}ms flies past head hitbox."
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

                val headline = "EMA OVER-DRAG (\${headRatePct}% Head · \${confidencePct}% Conf) -> \${nextLift}px @ \${nextSpeed}ms"
                EnginePrefs.setLastCoachNote(context, headline)
                EnginePrefs.notifyOverlay(context)
                return CoachResult("OVER_DRAG", headline, reason, true)
            } else {
                val headline = "EMA OVER-DRAG (\${overCount}/\${total} Over): Lower Lift & Slow Brake"
                EnginePrefs.setLastCoachNote(context, headline)
                EnginePrefs.notifyOverlay(context)
                return CoachResult("OVER_DRAG", headline, reason, false)
            }
        }

        val headline = "PC LOCKED (\${headRatePct}% Head · \${confidencePct}% Conf) · \${lift}px @ \${speed}ms"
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
        return "Last \${recentShots.size}/10 (\${headPct}% Head): " + recentShots.take(6).joinToString(" · ") {
            when (it.outcome) {
                ShotOutcome.HEAD -> "HEAD"
                ShotOutcome.BODY -> "BODY"
                ShotOutcome.OVER -> "OVER"
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/JuliusMacroService.kt',
    label: 'JuliusMacroService.kt',
    language: 'kotlin',
    summary: 'AccessibilityService with RedMagic-style 2-stage AI Trigger curve (fast chest-break + micro head-level brake).',
    content: `package com.juliusx.gamespace

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.content.Context
import android.graphics.Path
import android.os.Build
import android.provider.Settings
import android.view.accessibility.AccessibilityEvent

class JuliusMacroService : AccessibilityService() {

    companion object {
        @Volatile
        var instance: JuliusMacroService? = null

        fun isMacroServiceEnabled(context: Context): Boolean {
            if (instance != null) return true
            val expected = "\${context.packageName}/\${JuliusMacroService::class.java.name}"
            val enabled = Settings.Secure.getString(
                context.contentResolver,
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
            ) ?: ""
            return enabled.contains(expected)
        }
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // Gesture-only AI trigger assist; no window content inspection needed.
    }

    override fun onInterrupt() {
        // No-op
    }

    override fun onUnbind(intent: android.content.Intent?): Boolean {
        if (instance === this) instance = null
        return super.onUnbind(intent)
    }

    override fun onDestroy() {
        if (instance === this) instance = null
        super.onDestroy()
    }

    fun triggerHeadDrag(startX: Float, startY: Float, context: Context) {
        val level = EnginePrefs.getMacroLevel(context)
        if (level == "OFF") return

        val dpiNorm = (EnginePrefs.getDpi(context) / 440f).coerceIn(0.8f, 1.25f)
        val stage1Ratio = (EnginePrefs.getStage1BreakPct(context) / 100f).coerceIn(0.54f, 0.76f)
        val liftPx = (EnginePrefs.getMacroLiftPx(context) * dpiNorm).coerceIn(90f, 440f)
        val durationMs = EnginePrefs.getMacroSpeedMs(context).toLong().coerceIn(48L, 350L)
        val useJHook = EnginePrefs.isMacroJHook(context)
        val endY = (startY - liftPx).coerceAtLeast(30f)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            // Stage 1 (38% time): fast snap past chest aim-lock; Stage 2 (62% time): quadratic head-brake
            val stage1Ms = (durationMs * 38L / 100L).coerceAtLeast(20L)
            val stage2Ms = (durationMs - stage1Ms).coerceAtLeast(30L)
            val stage1Y = (startY - liftPx * stage1Ratio).coerceAtLeast(endY + 12f)
            val hookX = if (useJHook) (startX - 24f).coerceAtLeast(16f) else startX

            val path1 = Path().apply {
                moveTo(startX, startY)
                if (useJHook) {
                    quadTo(hookX, (startY + stage1Y) * 0.5f, startX, stage1Y)
                } else {
                    lineTo(startX, stage1Y)
                }
            }
            val path2 = Path().apply {
                moveTo(startX, stage1Y)
                // Quadratic ease-out deceleration so crosshair settles cleanly like PC drag
                quadTo(startX, (stage1Y + endY * 2f) / 3f, startX, endY)
            }

            val stroke1 = GestureDescription.StrokeDescription(path1, 0L, stage1Ms, true)
            val gesture1 = GestureDescription.Builder().addStroke(stroke1).build()
            dispatchGesture(gesture1, object : GestureResultCallback() {
                override fun onCompleted(gestureDescription: GestureDescription?) {
                    val stroke2 = stroke1.continueStroke(path2, 0L, stage2Ms, false)
                    val gesture2 = GestureDescription.Builder().addStroke(stroke2).build()
                    dispatchGesture(gesture2, null, null)
                }
            }, null)
            return
        }

        val fallbackPath = Path().apply {
            moveTo(startX, startY)
            if (useJHook) {
                val hookX = (startX - 24f).coerceAtLeast(16f)
                quadTo(hookX, (startY + endY) * 0.5f, startX, endY)
            } else {
                lineTo(startX, endY)
            }
        }
        val stroke = GestureDescription.StrokeDescription(fallbackPath, 0L, durationMs)
        val gesture = GestureDescription.Builder().addStroke(stroke).build()
        dispatchGesture(gesture, null, null)
    }

    fun dispatchMultiCombo(nodes: List<Pair<Float, Float>>, delayMs: Long, context: Context) {
        if (nodes.isEmpty()) return
        val stepDelay = delayMs.coerceIn(20L, 140L)
        val mainHandler = android.os.Handler(android.os.Looper.getMainLooper())
        nodes.forEachIndexed { index, (x, y) ->
            mainHandler.postDelayed({
                if (index == 0) {
                    triggerHeadDrag(x, y, context)
                } else {
                    val tapPath = Path().apply { moveTo(x, y) }
                    val tapStroke = GestureDescription.StrokeDescription(tapPath, 0L, 28L)
                    val tapGesture = GestureDescription.Builder().addStroke(tapStroke).build()
                    dispatchGesture(tapGesture, null, null)
                }
            }, index * stepDelay)
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/FrameGraphView.kt',
    label: 'FrameGraphView.kt',
    language: 'kotlin',
    summary: 'Real-time Canvas FPS & frame-pacing oscilloscope waveform inside the Android dashboard.',
    content: `package com.juliusx.gamespace

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.Paint
import android.graphics.Path
import android.util.AttributeSet
import android.view.View

class FrameGraphView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null
) : View(context, attrs) {

    private val history = ArrayDeque<Int>(28)

    init {
        for (i in 0 until 24) {
            history.addLast(60)
        }
    }

    private val gridPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#26FFFFFF")
        strokeWidth = 2f
        style = Paint.Style.STROKE
        pathEffect = DashPathEffect(floatArrayOf(10f, 8f), 0f)
    }

    private val linePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#FF2E4C")
        strokeWidth = 5f
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
    }

    fun pushFps(fps: Int) {
        if (history.size >= 28) {
            history.removeFirst()
        }
        history.addLast(fps.coerceIn(10, 144))
        invalidate()
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val w = width.toFloat()
        val h = height.toFloat()
        if (w <= 0f || h <= 0f || history.isEmpty()) return

        canvas.drawLine(0f, h * 0.5f, w, h * 0.5f, gridPaint)

        val maxVal = maxOf(120, history.maxOrNull() ?: 120).toFloat()
        val path = Path()
        val list = history.toList()
        val stepX = w / (list.size - 1).coerceAtLeast(1)

        for (i in list.indices) {
            val x = i * stepX
            val normalized = (list[i] / maxVal).coerceIn(0f, 1f)
            val y = h - 10f - normalized * (h - 20f)
            if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
        }
        canvas.drawPath(path, linePaint)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/Cyber3DCoreView.kt',
    label: 'Cyber3DCoreView.kt',
    language: 'kotlin',
    summary: 'Real-time 60fps 3D perspective wireframe octahedron + dual gyroscope rings + interactive touch-tilt Canvas view.',
    content: `package com.juliusx.gamespace

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.util.AttributeSet
import android.view.MotionEvent
import android.view.View
import android.view.animation.LinearInterpolator
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin

class Cyber3DCoreView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null
) : View(context, attrs) {

    private var activeMode = true
    private var speedMultiplier = 1.15f
    private var angleY = 0f
    private var angleX = 0.35f
    private var tiltOffsetX = 0f
    private var tiltOffsetY = 0f
    private var lastTouchX = 0f
    private var lastTouchY = 0f

    private var spinAnimator: ValueAnimator? = null

    private val coreVerts = arrayOf(
        floatArrayOf(0f, -1.0f, 0f),
        floatArrayOf(0.88f, 0f, 0f),
        floatArrayOf(0f, 0f, 0.88f),
        floatArrayOf(-0.88f, 0f, 0f),
        floatArrayOf(0f, 0f, -0.88f),
        floatArrayOf(0f, 1.0f, 0f)
    )

    private val coreEdges = arrayOf(
        intArrayOf(0, 1), intArrayOf(0, 2), intArrayOf(0, 3), intArrayOf(0, 4),
        intArrayOf(5, 1), intArrayOf(5, 2), intArrayOf(5, 3), intArrayOf(5, 4),
        intArrayOf(1, 2), intArrayOf(2, 3), intArrayOf(3, 4), intArrayOf(4, 1)
    )

    private val haloPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.FILL
    }

    private val edgePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
    }

    private val ringPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
    }

    private val vertexPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.FILL
    }

    fun setActiveMode(active: Boolean) {
        activeMode = active
        invalidate()
    }

    fun setSpeedMultiplier(mult: Float) {
        speedMultiplier = mult.coerceIn(0.2f, 3.5f)
    }

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        spinAnimator?.cancel()
        spinAnimator = ValueAnimator.ofFloat(0f, 1f).apply {
            duration = 1000L
            repeatCount = ValueAnimator.INFINITE
            interpolator = LinearInterpolator()
            addUpdateListener {
                angleY += 0.032f * speedMultiplier
                angleX = 0.36f + sin(angleY * 0.6f) * 0.22f
                tiltOffsetX *= 0.94f
                tiltOffsetY *= 0.94f
                invalidate()
            }
            start()
        }
    }

    override fun onDetachedFromWindow() {
        spinAnimator?.cancel()
        spinAnimator = null
        super.onDetachedFromWindow()
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.action) {
            MotionEvent.ACTION_DOWN -> {
                lastTouchX = event.x
                lastTouchY = event.y
                parent?.requestDisallowInterceptTouchEvent(true)
                return true
            }
            MotionEvent.ACTION_MOVE -> {
                tiltOffsetY += (event.x - lastTouchX) * 0.015f
                tiltOffsetX += (event.y - lastTouchY) * 0.015f
                lastTouchX = event.x
                lastTouchY = event.y
                invalidate()
                return true
            }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                parent?.requestDisallowInterceptTouchEvent(false)
                return true
            }
        }
        return super.onTouchEvent(event)
    }

    private fun project(x: Float, y: Float, z: Float, scale: Float, cx: Float, cy: Float): FloatArray {
        val rx = angleX + tiltOffsetX
        val ry = angleY + tiltOffsetY

        val cosY = cos(ry)
        val sinY = sin(ry)
        val x1 = x * cosY - z * sinY
        val z1 = x * sinY + z * cosY

        val cosX = cos(rx)
        val sinX = sin(rx)
        val y2 = y * cosX - z1 * sinX
        val z2 = y * sinX + z1 * cosX

        val fov = 3.2f
        val depth = (fov + z2).coerceAtLeast(0.8f)
        val p = fov / depth
        return floatArrayOf(cx + x1 * scale * p, cy + y2 * scale * p, z2)
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val w = width.toFloat()
        val h = height.toFloat()
        if (w <= 0f || h <= 0f) return

        val cx = w * 0.5f
        val cy = h * 0.5f
        val radius = min(w, h) * 0.29f

        val primaryColor = if (activeMode) Color.parseColor("#FF2E4C") else Color.parseColor("#64748B")
        val secondaryColor = if (activeMode) Color.parseColor("#F4F4F5") else Color.parseColor("#94A3B8")

        haloPaint.color = primaryColor
        haloPaint.alpha = if (activeMode) 28 else 14
        canvas.drawCircle(cx, cy, radius * 1.48f, haloPaint)

        // Dual 3D gyroscope orbital rings
        val segs = 28
        for (ringIdx in 0..1) {
            ringPaint.color = if (ringIdx == 0) primaryColor else secondaryColor
            ringPaint.alpha = if (activeMode) (if (ringIdx == 0) 175 else 110) else 65
            ringPaint.strokeWidth = if (ringIdx == 0) 2.5f else 1.6f
            val rScale = if (ringIdx == 0) radius * 1.24f else radius * 1.44f
            val tilt = if (ringIdx == 0) 0.72f else -0.82f
            val spin = if (ringIdx == 0) angleY * 1.3f else -angleY * 0.9f

            var prevPt: FloatArray? = null
            for (s in 0..segs) {
                val theta = (s.toFloat() / segs) * (Math.PI.toFloat() * 2f) + spin
                val ox = cos(theta)
                val oz = sin(theta)
                val oy = sin(theta + spin * 0.5f) * tilt * 0.55f
                val pt = project(ox, oy, oz, rScale, cx, cy)
                if (prevPt != null) {
                    canvas.drawLine(prevPt[0], prevPt[1], pt[0], pt[1], ringPaint)
                }
                prevPt = pt
            }
        }

        // Depth particles
        vertexPaint.color = primaryColor
        for (pIdx in 0 until 14) {
            val theta = pIdx * 0.45f + angleY * 0.85f
            val phi = pIdx * 1.1f - angleY * 0.4f
            val px = cos(theta) * 1.35f
            val py = sin(phi) * 1.15f
            val pz = sin(theta) * 1.35f
            val proj = project(px, py, pz, radius, cx, cy)
            val alpha = ((1.2f - proj[2]) * 110f).toInt().coerceIn(30, 210)
            vertexPaint.alpha = if (activeMode) alpha else alpha / 3
            canvas.drawCircle(proj[0], proj[1], 2.2f, vertexPaint)
        }

        // Project octahedron vertices & draw wireframe edges
        val projected = Array(coreVerts.size) { idx ->
            val v = coreVerts[idx]
            project(v[0], v[1], v[2], radius, cx, cy)
        }

        for (edge in coreEdges) {
            val a = projected[edge[0]]
            val b = projected[edge[1]]
            val avgZ = (a[2] + b[2]) * 0.5f
            val depthAlpha = ((1.35f - avgZ) * 145f).toInt().coerceIn(75, 255)
            edgePaint.color = primaryColor
            edgePaint.alpha = if (activeMode) depthAlpha else depthAlpha / 2
            edgePaint.strokeWidth = if (avgZ < 0f) 3.4f else 2.0f
            canvas.drawLine(a[0], a[1], b[0], b[1], edgePaint)
        }

        vertexPaint.color = secondaryColor
        for (pt in projected) {
            vertexPaint.alpha = if (activeMode) 235 else 110
            canvas.drawCircle(pt[0], pt[1], 3.4f, vertexPaint)
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/MainActivity.kt',
    label: 'MainActivity.kt',
    language: 'kotlin',
    summary: 'Full 5-Tab Cyber-Engine console matching web UI: Engine + Diablo Mode + Thermal Guard + 120 FPS, Sens Lab, Crosshair HUD, Zero-Lag, and AX Manager Plugins.',
    content: `package com.juliusx.gamespace

import android.animation.ObjectAnimator
import android.animation.PropertyValuesHolder
import android.animation.ValueAnimator
import android.app.AppOpsManager
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Process
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.view.animation.DecelerateInterpolator
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.SeekBar
import android.widget.Switch
import android.widget.TextView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import rikka.shizuku.Shizuku

class MainActivity : AppCompatActivity() {

    private lateinit var tvShizukuStatus: TextView
    private lateinit var tvMacroStatus: TextView
    private lateinit var tvLiveFps: TextView
    private lateinit var tvLiveHealth: TextView
    private lateinit var frameGraphView: FrameGraphView
    private lateinit var tvDetectedGames: TextView
    private lateinit var tvQuickSummary: TextView
    private lateinit var btnMasterPower: Button
    private lateinit var tvMasterPowerState: TextView
    private lateinit var mainCyber3dCore: Cyber3DCoreView
    private var powerPulseAnimator: ObjectAnimator? = null
    private var coreFloatAnimator: ObjectAnimator? = null
    private var pingTickCounter = 0

    private lateinit var btnDiabloMode: Button
    private lateinit var btnThermalGuard: Button
    private lateinit var btnFpsExpander: Button
    private lateinit var btnSpoofProfile: Button
    private lateinit var btnTouchBoost: Button
    private lateinit var btnTargetZone: Button
    private lateinit var btnSmoothGfxQuick: Button
    private lateinit var btnGpuScale: Button
    private lateinit var btnMultiCombo: Button
    private lateinit var switchAutoResetExit: Switch
    private lateinit var btnResetNow: Button
    private lateinit var llPluginList: LinearLayout

    private lateinit var tabEngine: View
    private lateinit var tabSens: View
    private lateinit var tabHud: View
    private lateinit var tabLag: View
    private lateinit var tabPlugins: View

    private lateinit var navEngine: TextView
    private lateinit var navSens: TextView
    private lateinit var navHud: TextView
    private lateinit var navLag: TextView
    private lateinit var navPlugins: TextView

    private var fpsMonitor: FpsMonitor? = null
    private val fpsSamples = ArrayDeque<Int>(30)

    private val openAxPluginLauncher =
        registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
            if (uri == null) return@registerForActivityResult
            try {
                val rawText = contentResolver.openInputStream(uri)?.bufferedReader()?.use { it.readText() } ?: ""
                val fileName = uri.lastPathSegment?.substringAfterLast('/') ?: "Imported AX Plugin"
                val cleanName = fileName.substringBeforeLast('.')
                val (ok, msg) = AxPluginManager.addPlugin(this, cleanName, rawText)
                Toast.makeText(this, msg, Toast.LENGTH_LONG).show()
                if (ok) refreshPluginsUi()
            } catch (_: Exception) {
                Toast.makeText(this, "Could not read AX plugin file", Toast.LENGTH_SHORT).show()
            }
        }

    private val shizukuPermissionListener =
        Shizuku.OnRequestPermissionResultListener { _, _ ->
            if (::tvShizukuStatus.isInitialized) {
                updateShizukuStatus(tvShizukuStatus)
            }
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        Shizuku.addRequestPermissionResultListener(shizukuPermissionListener)

        tabEngine = findViewById(R.id.tabEngine)
        tabSens = findViewById(R.id.tabSens)
        tabHud = findViewById(R.id.tabHud)
        tabLag = findViewById(R.id.tabLag)
        tabPlugins = findViewById(R.id.tabPlugins)

        navEngine = findViewById(R.id.navEngine)
        navSens = findViewById(R.id.navSens)
        navHud = findViewById(R.id.navHud)
        navLag = findViewById(R.id.navLag)
        navPlugins = findViewById(R.id.navPlugins)

        tvShizukuStatus = findViewById(R.id.tvShizukuStatus)
        tvMacroStatus = findViewById(R.id.tvMacroStatus)
        tvLiveFps = findViewById(R.id.tvLiveFps)
        tvLiveHealth = findViewById(R.id.tvLiveHealth)
        frameGraphView = findViewById(R.id.frameGraphView)
        tvDetectedGames = findViewById(R.id.tvDetectedGames)
        tvQuickSummary = findViewById(R.id.tvQuickSummary)
        btnMasterPower = findViewById(R.id.btnMasterPower)
        tvMasterPowerState = findViewById(R.id.tvMasterPowerState)
        mainCyber3dCore = findViewById(R.id.mainCyber3dCore)

        btnDiabloMode = findViewById(R.id.btnDiabloMode)
        btnThermalGuard = findViewById(R.id.btnThermalGuard)
        btnFpsExpander = findViewById(R.id.btnFpsExpander)
        btnSpoofProfile = findViewById(R.id.btnSpoofProfile)
        btnTouchBoost = findViewById(R.id.btnTouchBoost)
        btnTargetZone = findViewById(R.id.btnTargetZone)
        btnSmoothGfxQuick = findViewById(R.id.btnSmoothGfxQuick)
        btnGpuScale = findViewById(R.id.btnGpuScale)
        btnMultiCombo = findViewById(R.id.btnMultiCombo)
        switchAutoResetExit = findViewById(R.id.switchAutoResetExit)
        btnResetNow = findViewById(R.id.btnResetNow)
        llPluginList = findViewById(R.id.llPluginList)

        coreFloatAnimator = ObjectAnimator.ofFloat(mainCyber3dCore, "translationY", -5f, 5f).apply {
            duration = 1600L
            repeatMode = ValueAnimator.REVERSE
            repeatCount = ValueAnimator.INFINITE
            start()
        }

        updateShizukuStatus(tvShizukuStatus)
        updateMacroStatus(tvMacroStatus)
        setupTabs()
        setupEngineTab()
        setupSensTab()
        setupHudTab()
        setupZeroLagTab()
        setupPluginsTab()
        selectTab(0)

        fpsMonitor = FpsMonitor { fps ->
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            if (pingTickCounter % 3 == 0) {
                ShizukuBooster.measurePingMs { }
                if (ShizukuBooster.isShizukuReady()) {
                    ShizukuBooster.pollRealGameFpsAsync(targetPkg)
                }
            }
            pingTickCounter++
            val realFps = ShizukuBooster.lastGameFps?.takeIf { ShizukuBooster.isShizukuReady() } ?: fps
            val srcTag = if (ShizukuBooster.lastGameFps != null && ShizukuBooster.isShizukuReady()) "GFX" else "DSP"
            if (fpsSamples.size >= 30) fpsSamples.removeFirst()
            fpsSamples.addLast(realFps)
            val low1Pct = fpsSamples.minOrNull() ?: realFps
            val ping = ShizukuBooster.lastPingMs
            tvLiveFps.text = "\$realFps FPS (\$srcTag) · 1% Low \$low1Pct · \${ping}ms"
            tvLiveHealth.text = ShizukuBooster.getDeviceHealthStats(this)
            frameGraphView.pushFps(realFps)
        }
        fpsMonitor?.start()
    }

    override fun onResume() {
        super.onResume()
        if (::tvShizukuStatus.isInitialized) updateShizukuStatus(tvShizukuStatus)
        if (::tvMacroStatus.isInitialized) updateMacroStatus(tvMacroStatus)
        if (::btnMasterPower.isInitialized) refreshMasterPowerUi()
        if (::btnDiabloMode.isInitialized) refreshSafetyTogglesUi()
    }

    private fun setupTabs() {
        navEngine.setOnClickListener { selectTab(0) }
        navSens.setOnClickListener { selectTab(1) }
        navHud.setOnClickListener { selectTab(2) }
        navLag.setOnClickListener { selectTab(3) }
        navPlugins.setOnClickListener { selectTab(4) }
    }

    private fun selectTab(index: Int) {
        val tabs = listOf(tabEngine, tabSens, tabHud, tabLag, tabPlugins)
        for (i in tabs.indices) {
            if (i == index) {
                tabs[i].visibility = View.VISIBLE
                tabs[i].cameraDistance = 8000f
                tabs[i].alpha = 0f
                tabs[i].translationY = 24f
                tabs[i].rotationY = -10f
                tabs[i].animate()
                    .alpha(1f)
                    .translationY(0f)
                    .rotationY(0f)
                    .setDuration(260L)
                    .setInterpolator(DecelerateInterpolator())
                    .start()
            } else {
                tabs[i].visibility = View.GONE
            }
        }

        val navs = listOf(navEngine, navSens, navHud, navLag, navPlugins)
        for (i in navs.indices) {
            navs[i].setTextColor(
                if (i == index) Color.parseColor("#FF2E4C") else Color.parseColor("#A1A1AA")
            )
        }
    }

    private fun refreshMasterPowerUi() {
        val isOn = EnginePrefs.isEngineMasterOn(this)
        mainCyber3dCore.setActiveMode(isOn)
        mainCyber3dCore.setSpeedMultiplier(if (isOn) 1.35f else 0.35f)
        btnMasterPower.text = if (isOn) "ENGINE: ON  (TAP TO TURN OFF)" else "ENGINE: OFF  (TAP TO TURN ON)"
        btnMasterPower.setBackgroundColor(Color.parseColor(if (isOn) "#FF2E4C" else "#181A22"))
        btnMasterPower.setTextColor(Color.parseColor(if (isOn) "#FFFFFF" else "#A1A1AA"))
        tvMasterPowerState.text = if (isOn) {
            "ON · 3D Core + Thermal Guard + AI Trigger Armed"
        } else {
            "OFF · Safe Stock Defaults Ready"
        }
        tvMasterPowerState.setTextColor(Color.parseColor(if (isOn) "#10B981" else "#A1A1AA"))

        powerPulseAnimator?.cancel()
        if (isOn) {
            powerPulseAnimator = ObjectAnimator.ofPropertyValuesHolder(
                btnMasterPower,
                PropertyValuesHolder.ofFloat("scaleX", 1.0f, 1.025f),
                PropertyValuesHolder.ofFloat("scaleY", 1.0f, 1.025f)
            ).apply {
                duration = 950L
                repeatMode = ValueAnimator.REVERSE
                repeatCount = ValueAnimator.INFINITE
                start()
            }
        } else {
            btnMasterPower.scaleX = 1.0f
            btnMasterPower.scaleY = 1.0f
        }
    }

    private fun refreshSafetyTogglesUi() {
        val diablo = EnginePrefs.isDiabloMode(this)
        val thermal = EnginePrefs.isThermalGuardEnabled(this)
        val fpsTier = EnginePrefs.getFpsExpanderTier(this)
        val spoof = EnginePrefs.getSpoofProfile(this)
        val touchTier = EnginePrefs.getTouchBoostTier(this)
        val targetZone = EnginePrefs.getTargetZone(this)
        val smooth = EnginePrefs.isSmoothGraphics(this)
        val multiCombo = EnginePrefs.isMultiComboEnabled(this)

        btnDiabloMode.text = if (diablo) "DIABLO MODE: ON" else "DIABLO MODE: OFF"
        btnDiabloMode.setBackgroundColor(Color.parseColor(if (diablo) "#FF2E4C" else "#181A22"))
        btnDiabloMode.setTextColor(Color.parseColor(if (diablo) "#FFFFFF" else "#A1A1AA"))

        btnThermalGuard.text = if (thermal) "THERMAL GUARD: ON" else "THERMAL GUARD: OFF"
        btnThermalGuard.setBackgroundColor(Color.parseColor(if (thermal) "#10B981" else "#181A22"))
        btnThermalGuard.setTextColor(Color.parseColor(if (thermal) "#07070A" else "#A1A1AA"))

        val fpsLabel = when (fpsTier) {
            "40TO60" -> "FPS EXP: 40->60"
            "60TO90" -> "FPS EXP: 60->90"
            "90TO120" -> "FPS EXP: 90->120"
            "SPOOF144" -> "FPS EXP: 144Hz"
            else -> "FPS EXP: OFF"
        }
        val fpsOn = fpsTier != "OFF"
        btnFpsExpander.text = fpsLabel
        btnFpsExpander.setBackgroundColor(Color.parseColor(if (fpsOn) "#F59E0B" else "#181A22"))
        btnFpsExpander.setTextColor(Color.parseColor(if (fpsOn) "#07070A" else "#A1A1AA"))

        val spoofOn = spoof != "OFF"
        btnSpoofProfile.text = when (spoof) {
            "S24_ULTRA" -> "SPOOF: S24 ULTRA (144Hz)"
            "ROG8" -> "SPOOF: ROG 8 PRO (144Hz)"
            "IQOO12" -> "SPOOF: iQOO 12 (144Hz)"
            else -> "144Hz SPOOF: OFF"
        }
        btnSpoofProfile.setBackgroundColor(Color.parseColor(if (spoofOn) "#10B981" else "#181A22"))
        btnSpoofProfile.setTextColor(Color.parseColor(if (spoofOn) "#07070A" else "#A1A1AA"))

        val touchOn = touchTier != "OFF"
        btnTouchBoost.text = when (touchTier) {
            "360HZ" -> "TOUCH: 360HZ"
            "240HZ" -> "TOUCH: 240HZ"
            else -> "TOUCH: STD"
        }
        btnTouchBoost.setBackgroundColor(Color.parseColor(if (touchOn) "#38BDF8" else "#181A22"))
        btnTouchBoost.setTextColor(Color.parseColor(if (touchOn) "#07070A" else "#A1A1AA"))

        btnTargetZone.text = "TARGET: \$targetZone"
        btnTargetZone.setBackgroundColor(Color.parseColor("#181A22"))
        btnTargetZone.setTextColor(Color.parseColor("#FF2E4C"))

        btnSmoothGfxQuick.text = if (smooth) "ULTRA SMOOTH: ON" else "ULTRA SMOOTH: OFF"
        btnSmoothGfxQuick.setBackgroundColor(Color.parseColor(if (smooth) "#10B981" else "#181A22"))
        btnSmoothGfxQuick.setTextColor(Color.parseColor(if (smooth) "#07070A" else "#A1A1AA"))

        val scale = EnginePrefs.getRenderScale(this)
        btnGpuScale.text = when {
            scale <= 0.54f -> "GPU: 0.50x EXTREME"
            scale <= 0.68f -> "GPU: 0.65x ZERO-LAG"
            scale <= 0.80f -> "GPU: 0.75x SMOOTH"
            else -> "GPU: 1.0x NATIVE"
        }
        btnGpuScale.setBackgroundColor(
            Color.parseColor(
                when {
                    scale <= 0.54f -> "#FF2E4C"
                    scale <= 0.68f -> "#10B981"
                    scale <= 0.80f -> "#F59E0B"
                    else -> "#181A22"
                }
            )
        )
        btnGpuScale.setTextColor(
            Color.parseColor(
                when {
                    scale <= 0.54f -> "#FFFFFF"
                    scale <= 0.80f -> "#07070A"
                    else -> "#A1A1AA"
                }
            )
        )

        btnMultiCombo.text = if (multiCombo) "MULTI-COMBO: ON (\${EnginePrefs.getMultiComboDelayMs(this)}ms)" else "MULTI-COMBO: OFF"
        btnMultiCombo.setBackgroundColor(Color.parseColor(if (multiCombo) "#F59E0B" else "#181A22"))
        btnMultiCombo.setTextColor(Color.parseColor(if (multiCombo) "#07070A" else "#A1A1AA"))

        switchAutoResetExit.isChecked = EnginePrefs.isAutoResetOnClose(this)
    }

    private fun setupEngineTab() {
        val btnPlayVoice = findViewById<Button>(R.id.btnPlayVoice)
        val switchAlwaysFloating = findViewById<Switch>(R.id.switchAlwaysFloating)
        val btnConnectShizuku = findViewById<Button>(R.id.btnConnectShizuku)
        val btnEnableMacroAssist = findViewById<Button>(R.id.btnEnableMacroAssist)
        val btnQuickHybrid = findViewById<Button>(R.id.btnQuickHybrid)
        val btnQuickOneTap = findViewById<Button>(R.id.btnQuickOneTap)
        val btnQuickSmg = findViewById<Button>(R.id.btnQuickSmg)
        val btnMacroOff = findViewById<Button>(R.id.btnMacroOff)
        val btnMacroPro = findViewById<Button>(R.id.btnMacroPro)
        val btnMacroMax = findViewById<Button>(R.id.btnMacroMax)
        val btnPrimeProAuto = findViewById<Button>(R.id.btnPrimeProAuto)
        val btnZeroLagPcHead = findViewById<Button>(R.id.btnZeroLagPcHead)
        val btnStartEngine = findViewById<Button>(R.id.btnStartEngine)
        val btnLaunchFreeFire = findViewById<Button>(R.id.btnLaunchFreeFire)
        val btnFollowInsta = findViewById<Button>(R.id.btnFollowInsta)

        val tvCoachDiag = findViewById<TextView>(R.id.tvCoachDiag)
        val tvCoachShots = findViewById<TextView>(R.id.tvCoachShots)
        val btnCoachBody = findViewById<Button>(R.id.btnCoachBody)
        val btnCoachOver = findViewById<Button>(R.id.btnCoachOver)
        val btnCoachHead = findViewById<Button>(R.id.btnCoachHead)
        val switchAutoCoach = findViewById<Switch>(R.id.switchAutoCoach)

        btnMasterPower.setOnClickListener {
            val nextOn = !EnginePrefs.isEngineMasterOn(this)
            if (nextOn) {
                EnginePrefs.setEngineMasterOn(this, true)
                CyberVoicePlayer.playPowerOnVoice(this)
                startEngineService(silent = false, forceShowHud = true)
            } else {
                stopEngineService()
            }
            refreshMasterPowerUi()
        }

        btnPlayVoice.setOnClickListener {
            CyberVoicePlayer.playStartupVoice(this)
        }

        btnDiabloMode.setOnClickListener {
            val next = !EnginePrefs.isDiabloMode(this)
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            EnginePrefs.applyDiabloPreset(this, next)
            if (next) {
                CyberVoicePlayer.playDiabloIgnition(this)
                ShizukuBooster.applyDiabloMode(this, targetPkg)
                startEngineService(silent = true, forceShowHud = true, targetGame = targetPkg)
                Toast.makeText(this, "DIABLO MODE ON · 144Hz Spoof + 0.50x + Thermal Guard!", Toast.LENGTH_LONG).show()
            } else {
                ShizukuBooster.applyPerformanceMode(this, targetPkg, "BAL")
                Toast.makeText(this, "DIABLO MODE OFF", Toast.LENGTH_SHORT).show()
            }
            syncAllUiFromPrefs()
        }

        btnThermalGuard.setOnClickListener {
            val next = !EnginePrefs.isThermalGuardEnabled(this)
            EnginePrefs.setThermalGuardEnabled(this, next)
            ShizukuBooster.applyThermalGuard(next)
            refreshSafetyTogglesUi()
        }

        btnFpsExpander.setOnClickListener {
            val order = listOf("OFF", "40TO60", "60TO90", "90TO120", "SPOOF144")
            val cur = EnginePrefs.getFpsExpanderTier(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            EnginePrefs.setFpsExpanderTier(this, next)
            ShizukuBooster.applyFpsExpander(next, targetPkg, this)
            refreshSafetyTogglesUi()
            Toast.makeText(this, "FPS Expander: \$next", Toast.LENGTH_SHORT).show()
        }

        btnSpoofProfile.setOnClickListener {
            val order = listOf("OFF", "S24_ULTRA", "ROG8", "IQOO12")
            val cur = EnginePrefs.getSpoofProfile(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            EnginePrefs.setSpoofProfile(this, next)
            ShizukuBooster.applySpoof144Profile(this, targetPkg, next)
            refreshSafetyTogglesUi()
            Toast.makeText(
                this,
                if (next == "OFF") "144Hz Spoof OFF" else "GameManager 144Hz Spoof: \$next (Full Build.MODEL requires Root)",
                Toast.LENGTH_LONG
            ).show()
        }

        btnTouchBoost.setOnClickListener {
            val order = listOf("OFF", "240HZ", "360HZ")
            val cur = EnginePrefs.getTouchBoostTier(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            EnginePrefs.setTouchBoostTier(this, next)
            ShizukuBooster.applyTouchRateBoost(next)
            syncAllUiFromPrefs()
            Toast.makeText(this, "Touch Sample Boost: \$next", Toast.LENGTH_SHORT).show()
        }

        btnTargetZone.setOnClickListener {
            val order = listOf("HEAD", "NECK", "CHEST")
            val cur = EnginePrefs.getTargetZone(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            EnginePrefs.setTargetZone(this, next)
            syncAllUiFromPrefs()
            Toast.makeText(this, "Target Zone Calibrated: \$next", Toast.LENGTH_SHORT).show()
        }

        btnSmoothGfxQuick.setOnClickListener {
            val next = !EnginePrefs.isSmoothGraphics(this)
            EnginePrefs.setSmoothGraphics(this, next)
            syncAllUiFromPrefs()
        }

        btnGpuScale.setOnClickListener {
            val cur = EnginePrefs.getRenderScale(this)
            val next = when {
                cur > 0.90f -> 0.75f
                cur > 0.70f -> 0.65f
                cur > 0.56f -> 0.50f
                else -> 1.0f
            }
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            EnginePrefs.setRenderScale(this, next)
            ShizukuBooster.applyGpuScale(targetPkg, next)
            syncAllUiFromPrefs()
            Toast.makeText(this, "GPU Render Scale: \${next}x applied", Toast.LENGTH_SHORT).show()
        }

        btnMultiCombo.setOnClickListener {
            val next = !EnginePrefs.isMultiComboEnabled(this)
            EnginePrefs.setMultiComboEnabled(this, next)
            if (next && EnginePrefs.isEngineMasterOn(this)) {
                startEngineService(silent = true, forceShowHud = true)
            }
            refreshSafetyTogglesUi()
            Toast.makeText(
                this,
                if (next) "Multi-Button Combo Bar ON (Drag nodes 1-2-3 over buttons!)" else "Multi-Button Combo OFF",
                Toast.LENGTH_SHORT
            ).show()
        }

        switchAutoResetExit.isChecked = EnginePrefs.isAutoResetOnClose(this)
        switchAutoResetExit.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setAutoResetOnClose(this, checked)
        }

        btnResetNow.setOnClickListener {
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            EnginePrefs.resetAllSessionToggles(this)
            ShizukuBooster.restoreSafeDefaults(this, targetPkg)
            stopService(Intent(this, JuliusAutoDetectService::class.java))
            syncAllUiFromPrefs()
            refreshPluginsUi()
            Toast.makeText(this, "All tweaks OFF & stock safe defaults restored!", Toast.LENGTH_SHORT).show()
        }

        switchAlwaysFloating.isChecked = EnginePrefs.isAlwaysShowFloatingBar(this)
        switchAlwaysFloating.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setAlwaysShowFloatingBar(this, checked)
            if (EnginePrefs.isEngineMasterOn(this)) {
                startEngineService(silent = true, forceShowHud = checked)
            }
        }
        refreshMasterPowerUi()
        refreshSafetyTogglesUi()

        fun refreshCoachCard() {
            tvCoachDiag.text = EnginePrefs.getLastCoachNote(this)
            tvCoachShots.text = DragCoachEngine.getShotsSummary()
            switchAutoCoach.isChecked = EnginePrefs.isAutoCoachEnabled(this)
        }

        switchAutoCoach.isChecked = EnginePrefs.isAutoCoachEnabled(this)
        switchAutoCoach.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setAutoCoachEnabled(this, checked)
        }

        btnCoachBody.setOnClickListener {
            val res = DragCoachEngine.recordShot(this, ShotOutcome.BODY)
            syncAllUiFromPrefs()
            tvCoachDiag.text = "\${res.headline}\\n\${res.detail}"
            tvCoachShots.text = DragCoachEngine.getShotsSummary()
        }

        btnCoachOver.setOnClickListener {
            val res = DragCoachEngine.recordShot(this, ShotOutcome.OVER)
            syncAllUiFromPrefs()
            tvCoachDiag.text = "\${res.headline}\\n\${res.detail}"
            tvCoachShots.text = DragCoachEngine.getShotsSummary()
        }

        btnCoachHead.setOnClickListener {
            val res = DragCoachEngine.recordShot(this, ShotOutcome.HEAD)
            syncAllUiFromPrefs()
            tvCoachDiag.text = "\${res.headline}\\n\${res.detail}"
            tvCoachShots.text = DragCoachEngine.getShotsSummary()
        }

        btnConnectShizuku.setOnClickListener {
            ShizukuBooster.requestShizukuPermission()
            updateShizukuStatus(tvShizukuStatus)
        }

        btnEnableMacroAssist.setOnClickListener {
            startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
            Toast.makeText(this, "Tap 'JULIUS X Head-Drag Macro' & turn ON", Toast.LENGTH_LONG).show()
        }

        btnQuickHybrid.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "HYBRID")
            EnginePrefs.setAimMode(this, "HEAD_DRAG")
            EnginePrefs.setMacroLevel(this, EnginePrefs.getMacroLevel(this))
            syncAllUiFromPrefs()
        }

        btnQuickOneTap.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "ONE_TAP")
            EnginePrefs.setAimMode(this, "HEAD_DRAG")
            EnginePrefs.setMacroLevel(this, EnginePrefs.getMacroLevel(this))
            syncAllUiFromPrefs()
        }

        btnQuickSmg.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "SMG_SPRAY")
            EnginePrefs.setAimMode(this, "SMOOTH")
            EnginePrefs.setMacroLevel(this, EnginePrefs.getMacroLevel(this))
            syncAllUiFromPrefs()
        }

        btnMacroOff.setOnClickListener {
            EnginePrefs.setMacroLevel(this, "OFF")
            syncAllUiFromPrefs()
        }

        btnMacroPro.setOnClickListener {
            EnginePrefs.setMacroLevel(this, "PRO")
            syncAllUiFromPrefs()
        }

        btnMacroMax.setOnClickListener {
            EnginePrefs.setMacroLevel(this, "MAX")
            syncAllUiFromPrefs()
        }

        btnPrimeProAuto.setOnClickListener {
            EnginePrefs.applyPrimeProPreset(this)
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            ShizukuBooster.applyPrimeProFullBoost(this, targetPkg)
            syncAllUiFromPrefs()
            CyberVoicePlayer.playPowerOnVoice(this)
            startEngineService(silent = true, forceShowHud = true, targetGame = targetPkg)
            tvQuickSummary.text = "ON · Prime Pro 440 DPI · 144Hz Spoof · All-Gun Hybrid"
            Toast.makeText(this, "Prime Pro + 144Hz Spoof + Game Turbo Sidebar Armed!", Toast.LENGTH_LONG).show()
        }

        btnZeroLagPcHead.setOnClickListener {
            EnginePrefs.applyZeroLagLowEndPreset(this)
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            ShizukuBooster.applyZeroLagLowEndFullBoost(this, targetPkg)
            syncAllUiFromPrefs()
            refreshPluginsUi()
            CyberVoicePlayer.playPowerOnVoice(this)
            startEngineService(silent = true, forceShowHud = true, targetGame = targetPkg)
            tvQuickSummary.text = "EXTREME 0.50x ZERO-LAG · 360 DPI · HYBRID HEAD CURVE"
            Toast.makeText(this, "Extreme 0.50x Zero-Lag + PC Hybrid Head Armed!", Toast.LENGTH_LONG).show()
        }

        btnStartEngine.setOnClickListener {
            EnginePrefs.setEngineMasterOn(this, true)
            CyberVoicePlayer.playPowerOnVoice(this)
            refreshMasterPowerUi()
            startEngineService(silent = false, forceShowHud = true, expandDeck = true)
        }

        btnLaunchFreeFire.setOnClickListener {
            val ffPkg = GameDetectorHelper.findFreeFirePackage(this)
            if (ffPkg == null) {
                Toast.makeText(this, "Install Free Fire / MAX first", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }
            EnginePrefs.setEngineMasterOn(this, true)
            refreshMasterPowerUi()
            when {
                EnginePrefs.getRenderScale(this) <= 0.68f ->
                    ShizukuBooster.applyZeroLagLowEndFullBoost(this, ffPkg)
                EnginePrefs.isDiabloMode(this) ->
                    ShizukuBooster.applyDiabloMode(this, ffPkg)
                else ->
                    ShizukuBooster.applyPrimeProFullBoost(this, ffPkg)
            }
            AxPluginManager.loadPlugins(this)
                .filter { it.enabled }
                .forEach { ShizukuBooster.executeSafeAxCommands(it.commands) }
            if (startEngineService(silent = true, forceShowHud = true, targetGame = ffPkg, expandDeck = false)) {
                val unlockIntent = Intent(this, UnlockLaunchActivity::class.java).apply {
                    putExtra(UnlockLaunchActivity.EXTRA_TARGET_PACKAGE, ffPkg)
                    putExtra(UnlockLaunchActivity.EXTRA_SPOOF_PROFILE, EnginePrefs.getSpoofProfile(this@MainActivity))
                }
                startActivity(unlockIntent)
            }
        }

        val games = GameDetectorHelper.getInstalledGames(this)
        tvDetectedGames.text = if (games.isEmpty()) {
            "No CATEGORY_GAME packages detected yet. Allow Usage Stats to auto-detect."
        } else {
            "Detected Games (\${games.size}):\\n" + games.joinToString("\\n") { "• \$it" }
        }

        btnFollowInsta.setOnClickListener {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://www.instagram.com/julius_primee/")))
        }

        refreshQuickButtons()
        refreshCoachCard()
    }

    private fun refreshQuickButtons() {
        val weapon = EnginePrefs.getWeaponStyle(this)
        val macro = EnginePrefs.getMacroLevel(this)

        val btnHybrid = findViewById<Button>(R.id.btnQuickHybrid)
        val btnOneTap = findViewById<Button>(R.id.btnQuickOneTap)
        val btnSmg = findViewById<Button>(R.id.btnQuickSmg)

        btnHybrid.setBackgroundColor(Color.parseColor(if (weapon == "HYBRID") "#FF2E4C" else "#181A22"))
        btnHybrid.setTextColor(Color.parseColor(if (weapon == "HYBRID") "#FFFFFF" else "#A1A1AA"))
        btnOneTap.setBackgroundColor(Color.parseColor(if (weapon == "ONE_TAP") "#F59E0B" else "#181A22"))
        btnOneTap.setTextColor(Color.parseColor(if (weapon == "ONE_TAP") "#07070A" else "#A1A1AA"))
        btnSmg.setBackgroundColor(Color.parseColor(if (weapon == "SMG_SPRAY") "#10B981" else "#181A22"))
        btnSmg.setTextColor(Color.parseColor(if (weapon == "SMG_SPRAY") "#07070A" else "#A1A1AA"))

        val macroMap = listOf(
            "OFF" to findViewById<Button>(R.id.btnMacroOff),
            "PRO" to findViewById<Button>(R.id.btnMacroPro),
            "MAX" to findViewById<Button>(R.id.btnMacroMax)
        )
        for ((k, b) in macroMap) {
            val active = k == macro
            b.setBackgroundColor(
                if (active) Color.parseColor(if (k == "OFF") "#F4F4F5" else "#FF2E4C")
                else Color.parseColor("#181A22")
            )
            b.setTextColor(
                if (active) Color.parseColor(if (k == "OFF") "#07070A" else "#FFFFFF")
                else Color.parseColor("#A1A1AA")
            )
        }
    }

    private fun setupSensTab() {
        val seekDpi = findViewById<SeekBar>(R.id.seekDpi)
        val tvDpiValue = findViewById<TextView>(R.id.tvDpiValue)
        val btnPrime440 = findViewById<Button>(R.id.btnPrime440)
        val btnWeaponHybrid = findViewById<Button>(R.id.btnWeaponHybrid)
        val btnWeaponOneTap = findViewById<Button>(R.id.btnWeaponOneTap)
        val btnWeaponSmg = findViewById<Button>(R.id.btnWeaponSmg)
        val btnAimSmooth = findViewById<Button>(R.id.btnAimSmooth)
        val btnAimHeadDrag = findViewById<Button>(R.id.btnAimHeadDrag)
        val btnAimFlick = findViewById<Button>(R.id.btnAimFlick)
        val btnCopySens = findViewById<Button>(R.id.btnCopySens)

        seekDpi.max = 40 // 240..640 in steps of 10
        seekDpi.progress = ((EnginePrefs.getDpi(this) - 240) / 10).coerceIn(0, 40)

        seekDpi.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, p: Int, fromUser: Boolean) {
                val dpi = 240 + p * 10
                EnginePrefs.setDpi(this@MainActivity, dpi)
                tvDpiValue.text = "\$dpi DPI"
                refreshSensitivityOutput()
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        btnPrime440.setOnClickListener {
            EnginePrefs.setDpi(this, 440)
            seekDpi.progress = (440 - 240) / 10
            refreshSensitivityOutput()
        }

        btnWeaponHybrid.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "HYBRID")
            refreshSensitivityOutput()
        }

        btnWeaponOneTap.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "ONE_TAP")
            refreshSensitivityOutput()
        }

        btnWeaponSmg.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "SMG_SPRAY")
            refreshSensitivityOutput()
        }

        btnAimSmooth.setOnClickListener {
            EnginePrefs.setAimMode(this, "SMOOTH")
            refreshSensitivityOutput()
        }

        btnAimHeadDrag.setOnClickListener {
            EnginePrefs.setAimMode(this, "HEAD_DRAG")
            refreshSensitivityOutput()
        }

        btnAimFlick.setOnClickListener {
            EnginePrefs.setAimMode(this, "FLICK")
            refreshSensitivityOutput()
        }

        btnCopySens.setOnClickListener {
            val sens = SensitivityGenerator.generateFromPrefs(this)
            val summary = "JULIUS X (\${EnginePrefs.getDpi(this)} DPI · \${EnginePrefs.getWeaponStyle(this)})\\nGeneral: \${sens.general} | Red Dot: \${sens.redDot} | 2x: \${sens.scope2x} | 4x: \${sens.scope4x} | Gyro: \${sens.gyro}"
            val cb = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
            cb.setPrimaryClip(ClipData.newPlainText("JULIUS X Sensitivity", summary))
            Toast.makeText(this, "Sensitivity copied!", Toast.LENGTH_SHORT).show()
        }

        refreshSensitivityOutput()
    }

    private fun refreshSensitivityOutput() {
        val dpi = EnginePrefs.getDpi(this)
        val mode = EnginePrefs.getAimMode(this)
        val weapon = EnginePrefs.getWeaponStyle(this)
        val sens = SensitivityGenerator.generateFromPrefs(this)

        findViewById<TextView>(R.id.tvDpiValue).text = "\$dpi DPI"
        findViewById<TextView>(R.id.tvSensGeneral).text = "\${sens.general}"
        findViewById<TextView>(R.id.tvSensRedDot).text = "\${sens.redDot}"
        findViewById<TextView>(R.id.tvSens2x).text = "\${sens.scope2x}"
        findViewById<TextView>(R.id.tvSens4x).text = "\${sens.scope4x}"
        findViewById<TextView>(R.id.tvSensGyro).text = "\${sens.gyro}"

        val btnHybrid = findViewById<Button>(R.id.btnWeaponHybrid)
        val btnOneTap = findViewById<Button>(R.id.btnWeaponOneTap)
        val btnSmg = findViewById<Button>(R.id.btnWeaponSmg)
        btnHybrid.setBackgroundColor(Color.parseColor(if (weapon == "HYBRID") "#FF2E4C" else "#181A22"))
        btnHybrid.setTextColor(Color.parseColor(if (weapon == "HYBRID") "#FFFFFF" else "#A1A1AA"))
        btnOneTap.setBackgroundColor(Color.parseColor(if (weapon == "ONE_TAP") "#F59E0B" else "#181A22"))
        btnOneTap.setTextColor(Color.parseColor(if (weapon == "ONE_TAP") "#07070A" else "#A1A1AA"))
        btnSmg.setBackgroundColor(Color.parseColor(if (weapon == "SMG_SPRAY") "#10B981" else "#181A22"))
        btnSmg.setTextColor(Color.parseColor(if (weapon == "SMG_SPRAY") "#07070A" else "#A1A1AA"))

        val aimPairs = listOf(
            "SMOOTH" to findViewById<Button>(R.id.btnAimSmooth),
            "HEAD_DRAG" to findViewById<Button>(R.id.btnAimHeadDrag),
            "FLICK" to findViewById<Button>(R.id.btnAimFlick)
        )
        for ((k, b) in aimPairs) {
            val active = k == mode
            b.setBackgroundColor(
                if (active) Color.parseColor(if (k == "HEAD_DRAG") "#FF2E4C" else if (k == "SMOOTH") "#10B981" else "#F59E0B")
                else Color.parseColor("#181A22")
            )
            b.setTextColor(
                if (active) Color.parseColor(if (k == "HEAD_DRAG") "#FFFFFF" else "#07070A")
                else Color.parseColor("#A1A1AA")
            )
        }
    }

    private fun setupHudTab() {
        val previewCrosshair = findViewById<HeadLevelCrosshairView>(R.id.previewCrosshairView)
        val seekPrecision = findViewById<SeekBar>(R.id.seekPrecisionLock)
        val tvPrecision = findViewById<TextView>(R.id.tvPrecisionLockVal)
        val seekOffset = findViewById<SeekBar>(R.id.seekHorizonOffset)
        val tvOffset = findViewById<TextView>(R.id.tvHorizonOffsetVal)
        val seekScale = findViewById<SeekBar>(R.id.seekReticleScale)
        val tvScale = findViewById<TextView>(R.id.tvReticleScaleVal)
        val seekMacroLift = findViewById<SeekBar>(R.id.seekMacroLift)
        val tvMacroLift = findViewById<TextView>(R.id.tvMacroLiftVal)
        val switchMacroJHook = findViewById<Switch>(R.id.switchMacroJHook)
        val switchCircle = findViewById<Switch>(R.id.switchAdaptiveCircle)
        val switchHorizon = findViewById<Switch>(R.id.switchHudHorizon)

        val btnCircle = findViewById<Button>(R.id.btnStyleCircle)
        val btnBrackets = findViewById<Button>(R.id.btnStyleBrackets)
        val btnCross = findViewById<Button>(R.id.btnStyleCross)
        val btnDot = findViewById<Button>(R.id.btnStyleDot)

        fun refreshPreview() {
            previewCrosshair.syncFromPrefs(this)
            val lock = EnginePrefs.getPrecisionLockPct(this)
            val off = EnginePrefs.getHorizonOffsetDp(this)
            val sc = EnginePrefs.getReticleScale(this)
            val st = EnginePrefs.getReticleStyle(this)
            val lift = EnginePrefs.getMacroLiftPx(this)
            tvPrecision.text = "\$lock%"
            tvOffset.text = "\${off} dp"
            tvScale.text = String.format("%.1fx", sc)
            tvMacroLift.text = "\${lift} px"

            val styles = listOf("CIRCLE" to btnCircle, "BRACKETS" to btnBrackets, "CROSS" to btnCross, "DOT" to btnDot)
            for ((name, btn) in styles) {
                val active = name == st
                btn.setBackgroundColor(Color.parseColor(if (active) "#FF2E4C" else "#181A22"))
                btn.setTextColor(Color.parseColor(if (active) "#FFFFFF" else "#A1A1AA"))
            }
        }

        seekPrecision.max = 100
        seekPrecision.progress = EnginePrefs.getPrecisionLockPct(this)
        seekPrecision.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, p: Int, fromUser: Boolean) {
                if (fromUser) {
                    EnginePrefs.setPrecisionLockPct(this@MainActivity, p)
                    refreshPreview()
                }
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        // -48..+24 mapped as 0..72
        seekOffset.max = 72
        seekOffset.progress = (EnginePrefs.getHorizonOffsetDp(this) + 48).coerceIn(0, 72)
        seekOffset.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, p: Int, fromUser: Boolean) {
                if (fromUser) {
                    EnginePrefs.setHorizonOffsetDp(this@MainActivity, p - 48)
                    refreshPreview()
                }
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        // 0.6..1.8 mapped as 0..12
        seekScale.max = 12
        seekScale.progress = (((EnginePrefs.getReticleScale(this) - 0.6f) * 10f).toInt()).coerceIn(0, 12)
        seekScale.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, p: Int, fromUser: Boolean) {
                if (fromUser) {
                    EnginePrefs.setReticleScale(this@MainActivity, 0.6f + p * 0.1f)
                    refreshPreview()
                }
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        // 120..340 mapped as 0..22 (step 10px)
        seekMacroLift.max = 22
        seekMacroLift.progress = ((EnginePrefs.getMacroLiftPx(this) - 120) / 10).coerceIn(0, 22)
        seekMacroLift.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, p: Int, fromUser: Boolean) {
                if (fromUser) {
                    EnginePrefs.setMacroLiftPx(this@MainActivity, 120 + p * 10)
                    refreshPreview()
                }
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        switchMacroJHook.isChecked = EnginePrefs.isMacroJHook(this)
        switchMacroJHook.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setMacroJHook(this, checked)
        }

        switchCircle.isChecked = EnginePrefs.isCircularEnabled(this)
        switchCircle.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setCircularEnabled(this, checked)
            refreshPreview()
        }

        switchHorizon.isChecked = EnginePrefs.isHorizonEnabled(this)
        switchHorizon.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setHorizonEnabled(this, checked)
            refreshPreview()
        }

        btnCircle.setOnClickListener { EnginePrefs.setReticleStyle(this, "CIRCLE"); refreshPreview() }
        btnBrackets.setOnClickListener { EnginePrefs.setReticleStyle(this, "BRACKETS"); refreshPreview() }
        btnCross.setOnClickListener { EnginePrefs.setReticleStyle(this, "CROSS"); refreshPreview() }
        btnDot.setOnClickListener { EnginePrefs.setReticleStyle(this, "DOT"); refreshPreview() }

        refreshPreview()
    }

    private fun setupZeroLagTab() {
        val switchSmoothGfx = findViewById<Switch>(R.id.switchSmoothGraphics)
        val switchTouchSpeed = findViewById<Switch>(R.id.switchMaxTouchSpeed)
        val switchDnd = findViewById<Switch>(R.id.switchZeroLagDnd)
        val switchClarity = findViewById<Switch>(R.id.switchDisplayClarity)
        val btnRunDeepBoost = findViewById<Button>(R.id.btnRunDeepBoost)

        switchSmoothGfx.isChecked = EnginePrefs.isSmoothGraphics(this)
        switchSmoothGfx.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setSmoothGraphics(this, checked)
        }

        switchTouchSpeed.isChecked = EnginePrefs.isMaxTouchSpeed(this)
        switchTouchSpeed.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setMaxTouchSpeed(this, checked)
        }

        switchDnd.isChecked = EnginePrefs.isDndEnabled(this)
        switchDnd.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setDndEnabled(this, checked)
            ShizukuBooster.setGameDnd(checked)
        }

        switchClarity.isChecked = EnginePrefs.isDisplayClarityEnabled(this)
        switchClarity.setOnCheckedChangeListener { _, checked ->
            EnginePrefs.setDisplayClarityEnabled(this, checked)
            ShizukuBooster.applyDisplayClarityBoost(checked)
        }

        btnRunDeepBoost.setOnClickListener {
            val ffPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            ShizukuBooster.applyPrimeProFullBoost(this, ffPkg)
            Toast.makeText(
                this,
                if (ShizukuBooster.isShizukuReady()) "5-Stage Zero-Lag + Brightness Clarity Executed!"
                else "Connect Shizuku first for privileged boost",
                Toast.LENGTH_SHORT
            ).show()
        }
    }

    private fun setupPluginsTab() {
        val btnImportAxFile = findViewById<Button>(R.id.btnImportAxFile)
        val etPluginName = findViewById<EditText>(R.id.etPluginName)
        val etPluginCommands = findViewById<EditText>(R.id.etPluginCommands)
        val btnAddAxPlugin = findViewById<Button>(R.id.btnAddAxPlugin)

        btnImportAxFile.setOnClickListener {
            openAxPluginLauncher.launch(arrayOf("*/*"))
        }

        btnAddAxPlugin.setOnClickListener {
            val (ok, msg) = AxPluginManager.addPlugin(
                this,
                etPluginName.text.toString(),
                etPluginCommands.text.toString()
            )
            Toast.makeText(this, msg, Toast.LENGTH_LONG).show()
            if (ok) {
                etPluginName.setText("")
                etPluginCommands.setText("")
                refreshPluginsUi()
            }
        }

        refreshPluginsUi()
    }

    private fun openPluginConfigDialog(plugin: AxPlugin) {
        val density = resources.displayMetrics.density
        val pad = (16 * density).toInt()
        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(pad, pad, pad, pad)
            setBackgroundColor(Color.parseColor("#0B0C10"))
        }

        var selectedScale = plugin.renderScale
        var selectedFps = plugin.targetFps
        var selectedTouch = plugin.touchHz

        val tvScaleLbl = TextView(this).apply {
            text = "GPU Resolution Downscale: \${String.format("%.2fx", selectedScale)}"
            setTextColor(Color.parseColor("#F4F4F5"))
            textSize = 12f
        }
        val scaleOptions = floatArrayOf(0.50f, 0.65f, 0.75f, 1.0f)
        val btnScaleCycle = Button(this).apply {
            text = "CHANGE SCALE (\${String.format("%.2fx", selectedScale)})"
            setBackgroundColor(Color.parseColor("#181A22"))
            setTextColor(Color.parseColor("#10B981"))
            setOnClickListener {
                val idx = scaleOptions.indexOfFirst { kotlin.math.abs(it - selectedScale) < 0.04f }
                selectedScale = scaleOptions[(idx + 1) % scaleOptions.size]
                tvScaleLbl.text = "GPU Resolution Downscale: \${String.format("%.2fx", selectedScale)}"
                text = "CHANGE SCALE (\${String.format("%.2fx", selectedScale)})"
            }
        }

        val fpsOptions = intArrayOf(60, 90, 120, 144)
        val btnFpsCycle = Button(this).apply {
            text = "TARGET FPS: \${selectedFps} FPS"
            setBackgroundColor(Color.parseColor("#181A22"))
            setTextColor(Color.parseColor("#F59E0B"))
            setOnClickListener {
                val idx = fpsOptions.indexOf(selectedFps)
                selectedFps = fpsOptions[(idx + 1) % fpsOptions.size]
                text = "TARGET FPS: \${selectedFps} FPS"
            }
        }

        val btnTouchCycle = Button(this).apply {
            text = "TOUCH SAMPLE: \${selectedTouch}Hz"
            setBackgroundColor(Color.parseColor("#181A22"))
            setTextColor(Color.parseColor("#38BDF8"))
            setOnClickListener {
                selectedTouch = if (selectedTouch >= 360) 240 else 360
                text = "TOUCH SAMPLE: \${selectedTouch}Hz"
            }
        }

        val swPing = Switch(this).apply {
            text = "Wi-Fi Power-Save Lock (Zero Ping Spike)"
            isChecked = plugin.pingLock
            setTextColor(Color.parseColor("#F4F4F5"))
        }
        val swThermal = Switch(this).apply {
            text = "Thermal Throttle Guard (Dexopt Cancel)"
            isChecked = plugin.thermalGuard
            setTextColor(Color.parseColor("#F4F4F5"))
        }

        container.addView(tvScaleLbl)
        container.addView(btnScaleCycle)
        container.addView(btnFpsCycle)
        container.addView(btnTouchCycle)
        container.addView(swPing)
        container.addView(swThermal)

        AlertDialog.Builder(this)
            .setTitle("Nebula/AstraX · \${plugin.name}")
            .setView(container)
            .setPositiveButton("SAVE & APPLY") { _, _ ->
                val pkg = GameDetectorHelper.findFreeFirePackage(this) ?: plugin.targetPackage
                val updated = AxPluginManager.updatePluginConfig(
                    this,
                    plugin.id,
                    selectedScale,
                    selectedFps,
                    selectedTouch,
                    swPing.isChecked,
                    swThermal.isChecked,
                    pkg
                )
                if (updated != null) {
                    ShizukuBooster.executeSafeAxCommands(updated.commands)
                    EnginePrefs.setRenderScale(this, selectedScale)
                    syncAllUiFromPrefs()
                    refreshPluginsUi()
                    Toast.makeText(this, "\${updated.name} saved & applied!", Toast.LENGTH_SHORT).show()
                }
            }
            .setNegativeButton("CANCEL", null)
            .show()
    }

    private fun refreshPluginsUi() {
        if (!::llPluginList.isInitialized) return
        llPluginList.removeAllViews()
        val density = resources.displayMetrics.density
        val pad = (12 * density).toInt()
        val gap = (10 * density).toInt()
        val list = AxPluginManager.loadPlugins(this)

        for (plugin in list) {
            val card = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(pad, pad, pad, pad)
                background = GradientDrawable().apply {
                    setColor(Color.parseColor("#0A0B0F"))
                    cornerRadius = 12 * density
                    setStroke(2, Color.parseColor(if (plugin.enabled) "#10B981" else "#232530"))
                }
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply {
                    bottomMargin = gap
                }
            }

            val topRow = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
            }

            val titleTv = TextView(this).apply {
                text = plugin.name
                setTextColor(Color.parseColor("#F4F4F5"))
                textSize = 13f
                setTypeface(null, android.graphics.Typeface.BOLD)
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
            }

            val cfgBtn = Button(this).apply {
                text = "CONFIG"
                textSize = 10f
                setTextColor(Color.parseColor("#38BDF8"))
                setBackgroundColor(Color.parseColor("#181A22"))
                setOnClickListener { openPluginConfigDialog(plugin) }
            }

            val toggleBtn = Button(this).apply {
                text = if (plugin.enabled) "ON" else "OFF"
                textSize = 11f
                setTypeface(null, android.graphics.Typeface.BOLD)
                setTextColor(Color.parseColor(if (plugin.enabled) "#07070A" else "#A1A1AA"))
                setBackgroundColor(Color.parseColor(if (plugin.enabled) "#10B981" else "#181A22"))
                setOnClickListener {
                    val updated = AxPluginManager.togglePlugin(this@MainActivity, plugin.id)
                    if (updated != null && updated.enabled) {
                        ShizukuBooster.executeSafeAxCommands(updated.commands)
                        Toast.makeText(this@MainActivity, "\${updated.name}: ON", Toast.LENGTH_SHORT).show()
                    }
                    refreshPluginsUi()
                }
            }

            val delBtn = Button(this).apply {
                text = "DEL"
                textSize = 10f
                setTextColor(Color.parseColor("#FF2E4C"))
                setBackgroundColor(Color.parseColor("#181A22"))
                setOnClickListener {
                    AxPluginManager.deletePlugin(this@MainActivity, plugin.id)
                    refreshPluginsUi()
                }
            }

            topRow.addView(titleTv)
            topRow.addView(cfgBtn)
            topRow.addView(toggleBtn)
            topRow.addView(delBtn)

            val descTv = TextView(this).apply {
                text = "\${plugin.description} · \${String.format("%.2fx", plugin.renderScale)} | \${plugin.targetFps}FPS | \${plugin.commands.size} cmd"
                setTextColor(Color.parseColor("#A1A1AA"))
                textSize = 10.5f
                setPadding(0, (4 * density).toInt(), 0, 0)
            }

            card.addView(topRow)
            card.addView(descTv)
            llPluginList.addView(card)
        }
    }

    private fun syncAllUiFromPrefs() {
        findViewById<SeekBar>(R.id.seekDpi).progress = ((EnginePrefs.getDpi(this) - 240) / 10).coerceIn(0, 40)
        findViewById<SeekBar>(R.id.seekPrecisionLock).progress = EnginePrefs.getPrecisionLockPct(this)
        findViewById<TextView>(R.id.tvPrecisionLockVal).text = "\${EnginePrefs.getPrecisionLockPct(this)}%"
        findViewById<SeekBar>(R.id.seekHorizonOffset).progress = (EnginePrefs.getHorizonOffsetDp(this) + 48).coerceIn(0, 72)
        findViewById<SeekBar>(R.id.seekReticleScale).progress = (((EnginePrefs.getReticleScale(this) - 0.6f) * 10f).toInt()).coerceIn(0, 12)
        findViewById<SeekBar>(R.id.seekMacroLift).progress = ((EnginePrefs.getMacroLiftPx(this) - 120) / 10).coerceIn(0, 22)
        findViewById<TextView>(R.id.tvMacroLiftVal).text = "\${EnginePrefs.getMacroLiftPx(this)} px"
        findViewById<Switch>(R.id.switchMacroJHook).isChecked = EnginePrefs.isMacroJHook(this)
        findViewById<Switch>(R.id.switchAdaptiveCircle).isChecked = EnginePrefs.isCircularEnabled(this)
        findViewById<Switch>(R.id.switchHudHorizon).isChecked = EnginePrefs.isHorizonEnabled(this)
        findViewById<Switch>(R.id.switchSmoothGraphics).isChecked = EnginePrefs.isSmoothGraphics(this)
        findViewById<Switch>(R.id.switchMaxTouchSpeed).isChecked = EnginePrefs.isMaxTouchSpeed(this)
        findViewById<Switch>(R.id.switchZeroLagDnd).isChecked = EnginePrefs.isDndEnabled(this)
        findViewById<Switch>(R.id.switchDisplayClarity).isChecked = EnginePrefs.isDisplayClarityEnabled(this)
        findViewById<Switch>(R.id.switchAutoCoach).isChecked = EnginePrefs.isAutoCoachEnabled(this)
        findViewById<Switch>(R.id.switchAlwaysFloating).isChecked = EnginePrefs.isAlwaysShowFloatingBar(this)
        findViewById<TextView>(R.id.tvCoachDiag).text = EnginePrefs.getLastCoachNote(this)
        findViewById<TextView>(R.id.tvCoachShots).text = DragCoachEngine.getShotsSummary()
        findViewById<HeadLevelCrosshairView>(R.id.previewCrosshairView).syncFromPrefs(this)
        refreshMasterPowerUi()
        refreshSafetyTogglesUi()
        refreshQuickButtons()
        refreshSensitivityOutput()
    }

    private fun startEngineService(
        silent: Boolean,
        forceShowHud: Boolean = true,
        targetGame: String? = null,
        expandDeck: Boolean = false
    ): Boolean {
        if (!Settings.canDrawOverlays(this)) {
            startActivity(
                Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:\$packageName"))
            )
            Toast.makeText(this, "Allow Overlay Permission (Display over other apps) first", Toast.LENGTH_LONG).show()
            return false
        }
        if (!hasUsageStatsPermission() && !EnginePrefs.isAlwaysShowFloatingBar(this)) {
            startActivity(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))
            Toast.makeText(this, "Allow Usage Access for Auto-Detect", Toast.LENGTH_SHORT).show()
            return false
        }
        EnginePrefs.setEngineMasterOn(this, true)
        val serviceIntent = Intent(this, JuliusAutoDetectService::class.java).apply {
            putExtra(JuliusAutoDetectService.EXTRA_FORCE_SHOW_HUD, forceShowHud)
            putExtra(JuliusAutoDetectService.EXTRA_EXPAND_DECK, expandDeck)
            if (targetGame != null) {
                putExtra(JuliusAutoDetectService.EXTRA_TARGET_GAME, targetGame)
            }
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(serviceIntent)
        } else {
            startService(serviceIntent)
        }
        if (!silent) {
            Toast.makeText(this, "JULIUS X Floating Game Turbo Bar Active!", Toast.LENGTH_SHORT).show()
        }
        return true
    }

    private fun stopEngineService() {
        val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
        EnginePrefs.setEngineMasterOn(this, false)
        ShizukuBooster.restoreSafeDefaults(this, targetPkg)
        stopService(Intent(this, JuliusAutoDetectService::class.java))
        Toast.makeText(this, "JULIUS X Turned OFF", Toast.LENGTH_SHORT).show()
    }

    override fun onDestroy() {
        super.onDestroy()
        coreFloatAnimator?.cancel()
        powerPulseAnimator?.cancel()
        fpsMonitor?.stop()
        Shizuku.removeRequestPermissionResultListener(shizukuPermissionListener)
        if (!isChangingConfigurations && EnginePrefs.isAutoResetOnClose(this) && !EnginePrefs.isEngineMasterOn(this)) {
            val targetPkg = GameDetectorHelper.findFreeFirePackage(this) ?: "com.dts.freefiremax"
            EnginePrefs.resetAllSessionToggles(this)
            ShizukuBooster.restoreSafeDefaults(this, targetPkg)
        }
    }

    private fun hasUsageStatsPermission(): Boolean {
        val appOps = getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            appOps.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), packageName)
        } else {
            @Suppress("DEPRECATION")
            appOps.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), packageName)
        }
        return mode == AppOpsManager.MODE_ALLOWED
    }

    private fun updateShizukuStatus(tv: TextView) {
        if (ShizukuBooster.isShizukuReady()) {
            tv.text = "SHIZUKU ENGINE: CONNECTED (MAX BOOST)"
            tv.setTextColor(Color.parseColor("#10B981"))
        } else {
            tv.text = "SHIZUKU ENGINE: NOT CONNECTED"
            tv.setTextColor(Color.parseColor("#FF2E4C"))
        }
    }

    private fun updateMacroStatus(tv: TextView) {
        if (JuliusMacroService.isMacroServiceEnabled(this)) {
            tv.text = "MACRO ASSIST: READY (TAP HEAD BUTTON)"
            tv.setTextColor(Color.parseColor("#10B981"))
        } else {
            tv.text = "MACRO ASSIST: TAP ENABLE BELOW"
            tv.setTextColor(Color.parseColor("#F59E0B"))
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/SplashActivity.kt',
    label: 'SplashActivity.kt',
    language: 'kotlin',
    summary: 'Floating 3D holographic core intro with levitating bob animations and Cyber-Turbine synth chord.',
    content: `package com.juliusx.gamespace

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
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/UnlockLaunchActivity.kt',
    label: 'UnlockLaunchActivity.kt',
    language: 'kotlin',
    summary: 'BGMI/Krafton-style UNLOCK cinema screen with studio theater impact audio before launching Free Fire.',
    content: `package com.juliusx.gamespace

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
            "ENGINE ARMED · 144Hz SPOOF (\$spoof) · \$targetPkg"
        } else {
            "ENGINE ARMED · ZERO-LAG HYBRID · \$targetPkg"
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
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/JuliusAutoDetectService.kt',
    label: 'JuliusAutoDetectService.kt',
    language: 'kotlin',
    summary: 'Game Turbo rounded sidebar service with swipe-to-open, real GFX/display FPS, 144Hz Spoof, 0.50x GPU scale, Hybrid gun, and Multi-Combo floating nodes.',
    content: `package com.juliusx.gamespace

import android.app.*
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.os.*
import android.view.*
import android.view.animation.DecelerateInterpolator
import android.view.animation.OvershootInterpolator
import android.widget.Button
import android.widget.LinearLayout
import android.widget.Switch
import android.widget.TextView
import android.widget.Toast
import androidx.core.app.NotificationCompat
import kotlin.math.abs

class JuliusAutoDetectService : Service() {

    companion object {
        const val EXTRA_FORCE_SHOW_HUD = "force_show_hud"
        const val EXTRA_TARGET_GAME = "target_game"
        const val EXTRA_EXPAND_DECK = "expand_deck"
    }

    private val handler = Handler(Looper.getMainLooper())
    private lateinit var windowManager: WindowManager
    private var hudView: View? = null
    private var macroTriggerView: View? = null
    private var macroTriggerParams: WindowManager.LayoutParams? = null
    private var comboBarView: View? = null
    private var comboBarParams: WindowManager.LayoutParams? = null
    private val comboNodeViews = mutableListOf<TextView>()
    private val comboNodeParams = mutableListOf<WindowManager.LayoutParams>()
    private var crosshairView: HeadLevelCrosshairView? = null
    private var fpsMonitor: FpsMonitor? = null
    private var activeGamePackage: String? = null
    private var hudPingTick = 0
    private var expandDeckCallback: ((Boolean) -> Unit)? = null

    private val overlayUpdateReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            crosshairView?.syncFromPrefs(this@JuliusAutoDetectService)
            hudView?.findViewById<TextView>(R.id.tvHudCoachNote)?.text =
                EnginePrefs.getLastCoachNote(this@JuliusAutoDetectService)
            if (EnginePrefs.isHorizonEnabled(this@JuliusAutoDetectService)) {
                if (activeGamePackage != null) showHorizonCrosshair()
            } else {
                removeHorizonCrosshair()
            }
            if (EnginePrefs.getMacroLevel(this@JuliusAutoDetectService) != "OFF") {
                if (activeGamePackage != null) showMacroTriggerOverlay()
            } else {
                removeMacroTriggerOverlay()
            }
            if (EnginePrefs.isMultiComboEnabled(this@JuliusAutoDetectService)) {
                if (activeGamePackage != null) showMultiComboOverlay()
            } else {
                removeMultiComboOverlay()
            }
        }
    }

    private val checkRunnable = object : Runnable {
        override fun run() {
            if (!EnginePrefs.isEngineMasterOn(this@JuliusAutoDetectService)) {
                removeOverlays()
                stopSelf()
                return
            }

            val currentApp = GameDetectorHelper.getForegroundApp(this@JuliusAutoDetectService)
            val installedGames = GameDetectorHelper.getInstalledGames(this@JuliusAutoDetectService)

            if (currentApp != null && installedGames.contains(currentApp)) {
                if (activeGamePackage != currentApp || hudView == null) {
                    activeGamePackage = currentApp
                    onGameDetected(currentApp)
                }
            } else if (EnginePrefs.isAlwaysShowFloatingBar(this@JuliusAutoDetectService)) {
                val fallbackPkg = activeGamePackage
                    ?: GameDetectorHelper.findFreeFirePackage(this@JuliusAutoDetectService)
                    ?: "com.dts.freefiremax"
                if (hudView == null) {
                    activeGamePackage = fallbackPkg
                    showFloatingHud(fallbackPkg)
                }
            } else if (currentApp != packageName && activeGamePackage != null) {
                activeGamePackage = null
                removeOverlays()
            }
            handler.postDelayed(this, 1600)
        }
    }

    override fun onCreate() {
        super.onCreate()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(
                overlayUpdateReceiver,
                IntentFilter(EnginePrefs.ACTION_OVERLAY_UPDATE),
                Context.RECEIVER_NOT_EXPORTED
            )
        } else {
            registerReceiver(overlayUpdateReceiver, IntentFilter(EnginePrefs.ACTION_OVERLAY_UPDATE))
        }
        startForeground(101, createNotification())
        handler.post(checkRunnable)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (!EnginePrefs.isEngineMasterOn(this)) {
            removeOverlays()
            stopSelf()
            return START_NOT_STICKY
        }

        val forceShow = intent?.getBooleanExtra(EXTRA_FORCE_SHOW_HUD, false) ?: false
        val expandDeck = intent?.getBooleanExtra(EXTRA_EXPAND_DECK, false) ?: false
        val targetGame = intent?.getStringExtra(EXTRA_TARGET_GAME)
        if (forceShow || expandDeck || EnginePrefs.isAlwaysShowFloatingBar(this)) {
            val pkg = targetGame
                ?: activeGamePackage
                ?: GameDetectorHelper.findFreeFirePackage(this)
                ?: "com.dts.freefiremax"
            activeGamePackage = pkg
            showFloatingHud(pkg)
            if (expandDeck) {
                expandDeckCallback?.invoke(true)
            }
            if (EnginePrefs.isHorizonEnabled(this)) showHorizonCrosshair()
            if (EnginePrefs.getMacroLevel(this) != "OFF") showMacroTriggerOverlay()
            if (EnginePrefs.isMultiComboEnabled(this)) showMultiComboOverlay()
        }
        return START_STICKY
    }

    private fun onGameDetected(gamePkg: String) {
        val mode = EnginePrefs.getPerfMode(this)
        ShizukuBooster.applyPerformanceMode(this, gamePkg, mode)
        showFloatingHud(gamePkg)
        if (EnginePrefs.isHorizonEnabled(this)) {
            showHorizonCrosshair()
        }
        if (EnginePrefs.getMacroLevel(this) != "OFF") {
            showMacroTriggerOverlay()
        }
        if (EnginePrefs.isMultiComboEnabled(this)) {
            showMultiComboOverlay()
        }
    }

    private fun showFloatingHud(gamePkg: String) {
        if (hudView != null) return

        val layoutFlag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            layoutFlag,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.END
            x = 0
            y = 180
        }

        val view = LayoutInflater.from(this).inflate(R.layout.layout_julius_hud, null)
        hudView = view

        val density = resources.displayMetrics.density
        val tvEdgePill = view.findViewById<TextView>(R.id.tvEdgePill)
        val panelDeck = view.findViewById<LinearLayout>(R.id.panelGameSpace)

        // Game Turbo Glass Styling
        tvEdgePill.background = GradientDrawable().apply {
            setColor(Color.parseColor("#E60B0C10"))
            cornerRadii = floatArrayOf(18 * density, 18 * density, 0f, 0f, 0f, 0f, 18 * density, 18 * density)
            setStroke((1.5f * density).toInt(), Color.parseColor("#CCFF2E4C"))
        }
        panelDeck.background = GradientDrawable().apply {
            setColor(Color.parseColor("#F0090B10"))
            cornerRadius = 18 * density
            setStroke((1.5f * density).toInt(), Color.parseColor("#88FF2E4C"))
        }

        val btnCollapse = view.findViewById<TextView>(R.id.btnCollapseDeck)
        val btnDeckPowerOff = view.findViewById<TextView>(R.id.btnDeckPowerOff)
        val tvFps = view.findViewById<TextView>(R.id.tvHudFps)
        val tvHealth = view.findViewById<TextView>(R.id.tvHudHealth)

        val btnEco = view.findViewById<Button>(R.id.btnModeEco)
        val btnBal = view.findViewById<Button>(R.id.btnModeBal)
        val btnRise = view.findViewById<Button>(R.id.btnModeRise)
        val btnWild = view.findViewById<Button>(R.id.btnModeWild)

        val btnDeckFpsExp = view.findViewById<Button>(R.id.btnDeckFpsExpander)
        val btnDeckTouch = view.findViewById<Button>(R.id.btnDeckTouchBoost)
        val btnDeckZone = view.findViewById<Button>(R.id.btnDeckZone)

        val btnAimHybrid = view.findViewById<Button>(R.id.btnDeckHybrid)
        val btnAimOneTap = view.findViewById<Button>(R.id.btnDeckOneTap)
        val btnAimSmg = view.findViewById<Button>(R.id.btnDeckSmg)
        val btnDeckPrimePro = view.findViewById<Button>(R.id.btnDeckPrimePro)
        val btnDeckSpoof = view.findViewById<Button>(R.id.btnDeckSpoof)
        val btnDeckCombo = view.findViewById<Button>(R.id.btnDeckCombo)
        val btnDeckGpuScale = view.findViewById<Button>(R.id.btnDeckGpuScale)
        val btnDeckZeroLag = view.findViewById<Button>(R.id.btnDeckZeroLag)

        val btnDeckMacroOff = view.findViewById<Button>(R.id.btnDeckMacroOff)
        val btnDeckMacroPro = view.findViewById<Button>(R.id.btnDeckMacroPro)
        val btnDeckMacroMax = view.findViewById<Button>(R.id.btnDeckMacroMax)

        val tvHudCoachNote = view.findViewById<TextView>(R.id.tvHudCoachNote)
        val btnHudHitBody = view.findViewById<Button>(R.id.btnHudHitBody)
        val btnHudOverHead = view.findViewById<Button>(R.id.btnHudOverHead)
        val btnHudHitHead = view.findViewById<Button>(R.id.btnHudHitHead)

        val switchHorizon = view.findViewById<Switch>(R.id.switchHorizonGuide)
        val switchDnd = view.findViewById<Switch>(R.id.switchDndMode)
        val switchClarityHud = view.findViewById<Switch>(R.id.switchDisplayClarityHud)
        val btnBoost = view.findViewById<Button>(R.id.btnInstantClean)

        fun updateDeckVisibility(expanded: Boolean) {
            if (expanded) {
                tvEdgePill.visibility = View.GONE
                panelDeck.visibility = View.VISIBLE
                panelDeck.cameraDistance = 8000f
                panelDeck.alpha = 0f
                panelDeck.translationX = 96f
                panelDeck.rotationY = 18f
                panelDeck.scaleX = 0.88f
                panelDeck.scaleY = 0.92f
                panelDeck.animate()
                    .alpha(1f)
                    .translationX(0f)
                    .rotationY(0f)
                    .scaleX(1f)
                    .scaleY(1f)
                    .setDuration(280L)
                    .setInterpolator(OvershootInterpolator(1.05f))
                    .start()
            } else {
                panelDeck.animate()
                    .alpha(0f)
                    .translationX(60f)
                    .setDuration(150L)
                    .withEndAction {
                        panelDeck.visibility = View.GONE
                        panelDeck.alpha = 1f
                        panelDeck.translationX = 0f
                        tvEdgePill.visibility = View.VISIBLE
                    }
                    .start()
            }
        }
        expandDeckCallback = { open -> updateDeckVisibility(open) }

        fun refreshDeckButtons() {
            val mode = EnginePrefs.getPerfMode(this)
            val weapon = EnginePrefs.getWeaponStyle(this)
            val macro = EnginePrefs.getMacroLevel(this)
            val spoof = EnginePrefs.getSpoofProfile(this)
            val comboOn = EnginePrefs.isMultiComboEnabled(this)

            val mapping = listOf("ECO" to btnEco, "BAL" to btnBal, "RISE" to btnRise, "WILD" to btnWild)
            for ((key, btn) in mapping) {
                val active = key == mode
                btn.setBackgroundColor(
                    if (active) Color.parseColor(if (key == "WILD") "#FF2E4C" else "#F4F4F5")
                    else Color.parseColor("#181A22")
                )
                btn.setTextColor(
                    if (active) Color.parseColor(if (key == "WILD") "#FFFFFF" else "#07070A")
                    else Color.parseColor("#A1A1AA")
                )
            }

            btnAimHybrid.setBackgroundColor(Color.parseColor(if (weapon == "HYBRID") "#FF2E4C" else "#181A22"))
            btnAimHybrid.setTextColor(Color.parseColor(if (weapon == "HYBRID") "#FFFFFF" else "#A1A1AA"))
            btnAimOneTap.setBackgroundColor(Color.parseColor(if (weapon == "ONE_TAP") "#F59E0B" else "#181A22"))
            btnAimOneTap.setTextColor(Color.parseColor(if (weapon == "ONE_TAP") "#07070A" else "#A1A1AA"))
            btnAimSmg.setBackgroundColor(Color.parseColor(if (weapon == "SMG_SPRAY") "#10B981" else "#181A22"))
            btnAimSmg.setTextColor(Color.parseColor(if (weapon == "SMG_SPRAY") "#07070A" else "#A1A1AA"))

            val macroButtons = listOf("OFF" to btnDeckMacroOff, "PRO" to btnDeckMacroPro, "MAX" to btnDeckMacroMax)
            for ((mKey, mBtn) in macroButtons) {
                val active = mKey == macro
                mBtn.setBackgroundColor(
                    if (active) Color.parseColor(if (mKey == "OFF") "#F4F4F5" else "#FF2E4C")
                    else Color.parseColor("#181A22")
                )
                mBtn.setTextColor(
                    if (active) Color.parseColor(if (mKey == "OFF") "#07070A" else "#FFFFFF")
                    else Color.parseColor("#A1A1AA")
                )
            }

            val fpsTier = EnginePrefs.getFpsExpanderTier(this)
            val touchTier = EnginePrefs.getTouchBoostTier(this)
            val zone = EnginePrefs.getTargetZone(this)
            btnDeckFpsExp.text = when (fpsTier) {
                "40TO60" -> "40->60"
                "60TO90" -> "60->90"
                "90TO120" -> "90->120"
                "SPOOF144" -> "144Hz"
                else -> "FPS:OFF"
            }
            btnDeckFpsExp.setBackgroundColor(Color.parseColor(if (fpsTier == "OFF") "#181A22" else "#10B981"))
            btnDeckFpsExp.setTextColor(Color.parseColor(if (fpsTier == "OFF") "#A1A1AA" else "#07070A"))

            btnDeckTouch.text = when (touchTier) {
                "360HZ" -> "360Hz"
                "240HZ" -> "240Hz"
                else -> "TCH:STD"
            }
            btnDeckTouch.setBackgroundColor(Color.parseColor(if (touchTier == "OFF") "#181A22" else "#38BDF8"))
            btnDeckTouch.setTextColor(Color.parseColor(if (touchTier == "OFF") "#A1A1AA" else "#07070A"))

            btnDeckZone.text = "AIM:\$zone"
            btnDeckZone.setBackgroundColor(Color.parseColor("#FF2E4C"))
            btnDeckZone.setTextColor(Color.parseColor("#FFFFFF"))

            btnDeckSpoof.text = if (spoof == "OFF") "SPOOF:OFF" else "144Hz:\${spoof.take(3)}"
            btnDeckSpoof.setBackgroundColor(Color.parseColor(if (spoof == "OFF") "#181A22" else "#10B981"))
            btnDeckSpoof.setTextColor(Color.parseColor(if (spoof == "OFF") "#A1A1AA" else "#07070A"))

            btnDeckCombo.text = if (comboOn) "COMBO:ON" else "COMBO:OFF"
            btnDeckCombo.setBackgroundColor(Color.parseColor(if (comboOn) "#F59E0B" else "#181A22"))
            btnDeckCombo.setTextColor(Color.parseColor(if (comboOn) "#07070A" else "#A1A1AA"))

            val scale = EnginePrefs.getRenderScale(this)
            btnDeckGpuScale.text = when {
                scale <= 0.54f -> "GPU:0.50x"
                scale <= 0.68f -> "GPU:0.65x"
                scale <= 0.80f -> "GPU:0.75x"
                else -> "GPU:1.0x"
            }
            btnDeckGpuScale.setBackgroundColor(
                Color.parseColor(
                    when {
                        scale <= 0.54f -> "#FF2E4C"
                        scale <= 0.68f -> "#10B981"
                        scale <= 0.80f -> "#F59E0B"
                        else -> "#181A22"
                    }
                )
            )
            btnDeckGpuScale.setTextColor(
                Color.parseColor(
                    when {
                        scale <= 0.54f -> "#FFFFFF"
                        scale <= 0.80f -> "#07070A"
                        else -> "#A1A1AA"
                    }
                )
            )

            tvHudCoachNote.text = EnginePrefs.getLastCoachNote(this)
            switchHorizon.isChecked = EnginePrefs.isHorizonEnabled(this)
            switchDnd.isChecked = EnginePrefs.isDndEnabled(this)
            switchClarityHud.isChecked = EnginePrefs.isDisplayClarityEnabled(this)
        }

        refreshDeckButtons()
        panelDeck.visibility = View.GONE
        tvEdgePill.visibility = View.VISIBLE

        var initialY = 0
        var initialTouchX = 0f
        var initialTouchY = 0f
        var moved = false
        var swipedOpen = false
        tvEdgePill.setOnTouchListener { _, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    initialY = params.y
                    initialTouchX = event.rawX
                    initialTouchY = event.rawY
                    moved = false
                    swipedOpen = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dxLeft = initialTouchX - event.rawX
                    val dy = (event.rawY - initialTouchY).toInt()
                    if (dxLeft > 28f && !swipedOpen) {
                        swipedOpen = true
                        moved = true
                        updateDeckVisibility(true)
                    } else if (abs(dy) > 10 && !swipedOpen) {
                        moved = true
                        params.y = (initialY + dy).coerceAtLeast(40)
                        windowManager.updateViewLayout(view, params)
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!moved && !swipedOpen) updateDeckVisibility(true)
                    true
                }
                else -> false
            }
        }

        btnDeckFpsExp.setOnClickListener {
            val order = listOf("OFF", "40TO60", "60TO90", "90TO120", "SPOOF144")
            val cur = EnginePrefs.getFpsExpanderTier(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            EnginePrefs.setFpsExpanderTier(this, next)
            ShizukuBooster.applyFpsExpander(next, gamePkg, this)
            refreshDeckButtons()
        }

        btnDeckSpoof.setOnClickListener {
            val order = listOf("OFF", "S24_ULTRA", "ROG8", "IQOO12")
            val cur = EnginePrefs.getSpoofProfile(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            EnginePrefs.setSpoofProfile(this, next)
            ShizukuBooster.applySpoof144Profile(this, gamePkg, next)
            refreshDeckButtons()
        }

        btnDeckCombo.setOnClickListener {
            val next = !EnginePrefs.isMultiComboEnabled(this)
            EnginePrefs.setMultiComboEnabled(this, next)
            if (next) showMultiComboOverlay() else removeMultiComboOverlay()
            refreshDeckButtons()
        }

        btnDeckTouch.setOnClickListener {
            val order = listOf("OFF", "240HZ", "360HZ")
            val cur = EnginePrefs.getTouchBoostTier(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            EnginePrefs.setTouchBoostTier(this, next)
            ShizukuBooster.applyTouchRateBoost(next)
            refreshDeckButtons()
        }

        btnDeckZone.setOnClickListener {
            val order = listOf("HEAD", "NECK", "CHEST")
            val cur = EnginePrefs.getTargetZone(this)
            val next = order[(order.indexOf(cur) + 1) % order.size]
            EnginePrefs.setTargetZone(this, next)
            refreshDeckButtons()
            crosshairView?.syncFromPrefs(this)
        }

        btnDeckGpuScale.setOnClickListener {
            val cur = EnginePrefs.getRenderScale(this)
            val next = when {
                cur > 0.90f -> 0.75f
                cur > 0.70f -> 0.65f
                cur > 0.56f -> 0.50f
                else -> 1.0f
            }
            EnginePrefs.setRenderScale(this, next)
            ShizukuBooster.applyGpuScale(gamePkg, next)
            refreshDeckButtons()
        }

        btnDeckZeroLag.setOnClickListener {
            EnginePrefs.applyZeroLagLowEndPreset(this)
            ShizukuBooster.applyZeroLagLowEndFullBoost(this, gamePkg)
            refreshDeckButtons()
            showHorizonCrosshair()
            showMacroTriggerOverlay()
        }

        btnCollapse.setOnClickListener { updateDeckVisibility(false) }

        btnDeckPowerOff.setOnClickListener {
            EnginePrefs.resetAllSessionToggles(this)
            ShizukuBooster.restoreSafeDefaults(this, gamePkg)
            removeOverlays()
            stopSelf()
        }

        btnEco.setOnClickListener {
            EnginePrefs.setPerfMode(this, "ECO")
            refreshDeckButtons()
            ShizukuBooster.applyPerformanceMode(this, gamePkg, "ECO")
        }
        btnBal.setOnClickListener {
            EnginePrefs.setPerfMode(this, "BAL")
            refreshDeckButtons()
            ShizukuBooster.applyPerformanceMode(this, gamePkg, "BAL")
        }
        btnRise.setOnClickListener {
            EnginePrefs.setPerfMode(this, "RISE")
            refreshDeckButtons()
            ShizukuBooster.applyPerformanceMode(this, gamePkg, "RISE")
        }
        btnWild.setOnClickListener {
            EnginePrefs.setPerfMode(this, "WILD")
            refreshDeckButtons()
            ShizukuBooster.applyPerformanceMode(this, gamePkg, "WILD")
        }

        btnAimHybrid.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "HYBRID")
            EnginePrefs.setAimMode(this, "HEAD_DRAG")
            EnginePrefs.setMacroLevel(this, EnginePrefs.getMacroLevel(this))
            refreshDeckButtons()
            crosshairView?.syncFromPrefs(this)
        }

        btnAimOneTap.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "ONE_TAP")
            EnginePrefs.setAimMode(this, "HEAD_DRAG")
            EnginePrefs.setMacroLevel(this, EnginePrefs.getMacroLevel(this))
            refreshDeckButtons()
            crosshairView?.syncFromPrefs(this)
        }

        btnAimSmg.setOnClickListener {
            EnginePrefs.setWeaponStyle(this, "SMG_SPRAY")
            EnginePrefs.setAimMode(this, "SMOOTH")
            EnginePrefs.setMacroLevel(this, EnginePrefs.getMacroLevel(this))
            refreshDeckButtons()
            crosshairView?.syncFromPrefs(this)
        }

        btnDeckPrimePro.setOnClickListener {
            EnginePrefs.applyPrimeProPreset(this)
            ShizukuBooster.applyPrimeProFullBoost(this, gamePkg)
            refreshDeckButtons()
            showHorizonCrosshair()
            showMacroTriggerOverlay()
        }

        btnDeckMacroOff.setOnClickListener {
            EnginePrefs.setMacroLevel(this, "OFF")
            refreshDeckButtons()
            removeMacroTriggerOverlay()
        }

        btnDeckMacroPro.setOnClickListener {
            EnginePrefs.setMacroLevel(this, "PRO")
            refreshDeckButtons()
            showMacroTriggerOverlay()
        }

        btnDeckMacroMax.setOnClickListener {
            EnginePrefs.setMacroLevel(this, "MAX")
            refreshDeckButtons()
            showMacroTriggerOverlay()
        }

        btnHudHitBody.setOnClickListener {
            val res = DragCoachEngine.recordShot(this, ShotOutcome.BODY)
            tvHudCoachNote.text = res.headline
            refreshDeckButtons()
            crosshairView?.syncFromPrefs(this)
        }

        btnHudOverHead.setOnClickListener {
            val res = DragCoachEngine.recordShot(this, ShotOutcome.OVER)
            tvHudCoachNote.text = res.headline
            refreshDeckButtons()
            crosshairView?.syncFromPrefs(this)
        }

        btnHudHitHead.setOnClickListener {
            val res = DragCoachEngine.recordShot(this, ShotOutcome.HEAD)
            tvHudCoachNote.text = res.headline
            refreshDeckButtons()
            crosshairView?.syncFromPrefs(this)
        }

        fpsMonitor = FpsMonitor { fps ->
            val modeLabel = EnginePrefs.getPerfMode(this)
            if (hudPingTick % 3 == 0) {
                ShizukuBooster.measurePingMs { }
                if (ShizukuBooster.isShizukuReady()) {
                    ShizukuBooster.pollRealGameFpsAsync(activeGamePackage ?: gamePkg)
                }
            }
            hudPingTick++
            val realFps = ShizukuBooster.lastGameFps?.takeIf { ShizukuBooster.isShizukuReady() } ?: fps
            val ping = ShizukuBooster.lastPingMs
            tvEdgePill.text = "⚡ JX\\n\$realFps FPS · \${ping}ms"
            tvFps.text = "JULIUS X | \$realFps FPS · \${ping}ms (\$modeLabel)"
            tvHealth.text = ShizukuBooster.getDeviceHealthStats(this)
        }
        fpsMonitor?.start()

        switchHorizon.setOnCheckedChangeListener { _, isChecked ->
            EnginePrefs.setHorizonEnabled(this, isChecked)
            if (isChecked) showHorizonCrosshair() else removeHorizonCrosshair()
        }

        switchDnd.setOnCheckedChangeListener { _, isChecked ->
            EnginePrefs.setDndEnabled(this, isChecked)
            ShizukuBooster.setGameDnd(isChecked)
        }

        switchClarityHud.setOnCheckedChangeListener { _, isChecked ->
            EnginePrefs.setDisplayClarityEnabled(this, isChecked)
            ShizukuBooster.applyDisplayClarityBoost(isChecked)
        }

        btnBoost.setOnClickListener {
            ShizukuBooster.boostGameAndKillLag(this, gamePkg)
        }

        windowManager.addView(view, params)
    }

    private fun showMultiComboOverlay() {
        if (comboBarView != null) return
        val layoutFlag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }
        val density = resources.displayMetrics.density
        val defaultNodePositions = listOf(180 to 460, 320 to 360, 440 to 460)
        val nodeColors = listOf("#FF2E4C", "#F59E0B", "#10B981")

        defaultNodePositions.forEachIndexed { idx, (defX, defY) ->
            val nodeParams = WindowManager.LayoutParams(
                (38 * density).toInt(),
                (38 * density).toInt(),
                layoutFlag,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
                PixelFormat.TRANSLUCENT
            ).apply {
                gravity = Gravity.BOTTOM or Gravity.END
                x = EnginePrefs.getComboNodeX(this@JuliusAutoDetectService, idx, defX)
                y = EnginePrefs.getComboNodeY(this@JuliusAutoDetectService, idx, defY)
            }
            val nodeTv = TextView(this).apply {
                text = "\${idx + 1}"
                gravity = Gravity.CENTER
                setTextColor(Color.parseColor("#FFFFFF"))
                textSize = 12f
                setTypeface(null, android.graphics.Typeface.BOLD)
                background = GradientDrawable().apply {
                    shape = GradientDrawable.OVAL
                    setColor(Color.parseColor("#BB0B0C10"))
                    setStroke((2 * density).toInt(), Color.parseColor(nodeColors[idx]))
                }
            }
            var sx = 0
            var sy = 0
            var tx = 0f
            var ty = 0f
            nodeTv.setOnTouchListener { _, ev ->
                when (ev.action) {
                    MotionEvent.ACTION_DOWN -> {
                        sx = nodeParams.x
                        sy = nodeParams.y
                        tx = ev.rawX
                        ty = ev.rawY
                        true
                    }
                    MotionEvent.ACTION_MOVE -> {
                        nodeParams.x = (sx + (tx - ev.rawX).toInt()).coerceAtLeast(16)
                        nodeParams.y = (sy + (ty - ev.rawY).toInt()).coerceAtLeast(24)
                        try {
                            windowManager.updateViewLayout(nodeTv, nodeParams)
                        } catch (_: Exception) {
                        }
                        true
                    }
                    MotionEvent.ACTION_UP -> {
                        EnginePrefs.saveComboNodePos(this@JuliusAutoDetectService, idx, nodeParams.x, nodeParams.y)
                        true
                    }
                    else -> false
                }
            }
            comboNodeViews.add(nodeTv)
            comboNodeParams.add(nodeParams)
            windowManager.addView(nodeTv, nodeParams)
        }

        val barParams = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            layoutFlag,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.BOTTOM or Gravity.START
            x = 40
            y = 180
        }
        comboBarParams = barParams

        val barTv = TextView(this).apply {
            text = "⚡ 1-CLICK COMBO"
            setPadding((14 * density).toInt(), (10 * density).toInt(), (14 * density).toInt(), (10 * density).toInt())
            setTextColor(Color.parseColor("#07070A"))
            textSize = 11f
            setTypeface(null, android.graphics.Typeface.BOLD)
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#F59E0B"))
                cornerRadius = 16 * density
                setStroke((1.5f * density).toInt(), Color.parseColor("#FFFFFF"))
            }
        }
        comboBarView = barTv

        var bStartX = 0
        var bStartY = 0
        var bTouchX = 0f
        var bTouchY = 0f
        var bDragging = false
        barTv.setOnTouchListener { _, ev ->
            when (ev.action) {
                MotionEvent.ACTION_DOWN -> {
                    bStartX = barParams.x
                    bStartY = barParams.y
                    bTouchX = ev.rawX
                    bTouchY = ev.rawY
                    bDragging = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (ev.rawX - bTouchX).toInt()
                    val dy = (bTouchY - ev.rawY).toInt()
                    if (abs(dx) > 12 || abs(dy) > 12) {
                        bDragging = true
                        barParams.x = (bStartX + dx).coerceAtLeast(16)
                        barParams.y = (bStartY + dy).coerceAtLeast(24)
                        try {
                            windowManager.updateViewLayout(barTv, barParams)
                        } catch (_: Exception) {
                        }
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (!bDragging) {
                        val macroSvc = JuliusMacroService.instance
                        if (macroSvc == null) {
                            Toast.makeText(this@JuliusAutoDetectService, "Enable JULIUS X Macro in Accessibility first", Toast.LENGTH_SHORT).show()
                        } else {
                            val targets = comboNodeViews.map { node ->
                                val loc = IntArray(2)
                                node.getLocationOnScreen(loc)
                                (loc[0] + node.width / 2f) to (loc[1] + node.height / 2f)
                            }
                            val delayMs = EnginePrefs.getMultiComboDelayMs(this@JuliusAutoDetectService).toLong()
                            val totalWait = (targets.size * delayMs) + 180L

                            comboNodeViews.forEachIndexed { idx, nv ->
                                comboNodeParams[idx].flags = comboNodeParams[idx].flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
                                try { windowManager.updateViewLayout(nv, comboNodeParams[idx]) } catch (_: Exception) {}
                            }
                            barParams.flags = barParams.flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
                            try { windowManager.updateViewLayout(barTv, barParams) } catch (_: Exception) {}

                            handler.postDelayed({
                                macroSvc.dispatchMultiCombo(targets, delayMs, this@JuliusAutoDetectService)
                            }, 16L)

                            handler.postDelayed({
                                comboNodeViews.forEachIndexed { idx, nv ->
                                    comboNodeParams[idx].flags = comboNodeParams[idx].flags and WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE.inv()
                                    try { windowManager.updateViewLayout(nv, comboNodeParams[idx]) } catch (_: Exception) {}
                                }
                                comboBarView?.let { activeBar ->
                                    barParams.flags = barParams.flags and WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE.inv()
                                    try { windowManager.updateViewLayout(activeBar, barParams) } catch (_: Exception) {}
                                }
                            }, totalWait)
                        }
                    }
                    true
                }
                else -> false
            }
        }
        windowManager.addView(barTv, barParams)
    }

    private fun removeMultiComboOverlay() {
        comboBarView?.let {
            try { windowManager.removeView(it) } catch (_: Exception) {}
            comboBarView = null
            comboBarParams = null
        }
        comboNodeViews.forEach {
            try { windowManager.removeView(it) } catch (_: Exception) {}
        }
        comboNodeViews.clear()
        comboNodeParams.clear()
    }

    private fun showMacroTriggerOverlay() {
        if (macroTriggerView != null) return

        val layoutFlag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            layoutFlag,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.BOTTOM or Gravity.END
            x = EnginePrefs.getMacroPosX(this@JuliusAutoDetectService)
            y = EnginePrefs.getMacroPosY(this@JuliusAutoDetectService)
        }
        macroTriggerParams = params

        val view = LayoutInflater.from(this).inflate(R.layout.layout_macro_trigger, null)
        macroTriggerView = view
        val btnMacro = view.findViewById<TextView>(R.id.btnFloatingMacro)

        var startX = 0
        var startY = 0
        var touchX = 0f
        var touchY = 0f
        var dragging = false

        btnMacro.setOnTouchListener { v, event ->
            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    startX = params.x
                    startY = params.y
                    touchX = event.rawX
                    touchY = event.rawY
                    dragging = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = (touchX - event.rawX).toInt()
                    val dy = (touchY - event.rawY).toInt()
                    if (abs(dx) > 12 || abs(dy) > 12) {
                        dragging = true
                        params.x = (startX + dx).coerceAtLeast(16)
                        params.y = (startY + dy).coerceAtLeast(24)
                        try {
                            windowManager.updateViewLayout(view, params)
                        } catch (_: Exception) {
                        }
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    if (dragging) {
                        EnginePrefs.saveMacroPos(this@JuliusAutoDetectService, params.x, params.y)
                    } else {
                        val service = JuliusMacroService.instance
                        if (service == null) {
                            android.widget.Toast.makeText(
                                this@JuliusAutoDetectService,
                                "Enable JULIUS X Macro in Accessibility Settings",
                                android.widget.Toast.LENGTH_SHORT
                            ).show()
                        } else {
                            val loc = IntArray(2)
                            v.getLocationOnScreen(loc)
                            val cx = loc[0] + v.width / 2f
                            val cy = loc[1] + v.height / 2f
                            val duration = EnginePrefs.getMacroSpeedMs(this@JuliusAutoDetectService).toLong()

                            params.flags = params.flags or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE
                            try {
                                windowManager.updateViewLayout(view, params)
                            } catch (_: Exception) {
                            }

                            handler.postDelayed({
                                service.triggerHeadDrag(cx, cy, this@JuliusAutoDetectService)
                            }, 16L)

                            handler.postDelayed({
                                macroTriggerView?.let { activeView ->
                                    params.flags = params.flags and WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE.inv()
                                    try {
                                        windowManager.updateViewLayout(activeView, params)
                                    } catch (_: Exception) {
                                    }
                                }
                            }, duration + 90L)
                        }
                    }
                    true
                }
                else -> false
            }
        }

        windowManager.addView(view, params)
    }

    private fun removeMacroTriggerOverlay() {
        macroTriggerView?.let {
            try {
                windowManager.removeView(it)
            } catch (_: Exception) {
            }
            macroTriggerView = null
            macroTriggerParams = null
        }
    }

    private fun showHorizonCrosshair() {
        if (crosshairView != null) {
            crosshairView?.syncFromPrefs(this)
            return
        }

        val layoutFlag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.MATCH_PARENT,
            layoutFlag,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE,
            PixelFormat.TRANSLUCENT
        )

        crosshairView = HeadLevelCrosshairView(this).apply {
            syncFromPrefs(this@JuliusAutoDetectService)
        }
        windowManager.addView(crosshairView, params)
    }

    private fun removeHorizonCrosshair() {
        crosshairView?.let {
            windowManager.removeView(it)
            crosshairView = null
        }
    }

    private fun removeOverlays() {
        fpsMonitor?.stop()
        removeHorizonCrosshair()
        removeMacroTriggerOverlay()
        removeMultiComboOverlay()
        hudView?.let {
            windowManager.removeView(it)
            hudView = null
        }
    }

    private fun createNotification(): Notification {
        val channelId = "julius_x_engine"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                "Julius X Game Engine",
                NotificationManager.IMPORTANCE_LOW
            )
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }

        return NotificationCompat.Builder(this, channelId)
            .setContentTitle("JULIUS X Cyber-Engine Active")
            .setContentText("Prime Pro Zero-Lag & Game Turbo Sidebar armed...")
            .setSmallIcon(R.drawable.ic_julius_x_logo)
            .build()
    }

    override fun onTaskRemoved(rootIntent: Intent?) {
        super.onTaskRemoved(rootIntent)
        if (EnginePrefs.isAutoResetOnClose(this)) {
            val pkg = activeGamePackage ?: "com.dts.freefiremax"
            EnginePrefs.resetAllSessionToggles(this)
            ShizukuBooster.restoreSafeDefaults(this, pkg)
            removeOverlays()
            stopSelf()
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        try {
            unregisterReceiver(overlayUpdateReceiver)
        } catch (_: Exception) {
        }
        handler.removeCallbacks(checkRunnable)
        removeOverlays()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/ShizukuBooster.kt',
    label: 'ShizukuBooster.kt',
    language: 'kotlin',
    summary: 'Shizuku 13 privileged shell executor with Diablo Mode, 90->120 FPS Boost, Thermal Guard, safe AX plugin runner, and clean Exit Restore.',
    content: `package com.juliusx.gamespace

import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.hardware.display.DisplayManager
import android.os.BatteryManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.Display
import rikka.shizuku.Shizuku
import java.net.InetSocketAddress
import java.net.Socket

object ShizukuBooster {

    @Volatile
    var lastPingMs: Int = 24
        private set

    @Volatile
    var lastGameFps: Int? = null
        private set

    fun getMaxSupportedRefreshRate(context: Context): Float {
        return try {
            val dm = context.getSystemService(Context.DISPLAY_SERVICE) as DisplayManager
            val display = dm.getDisplay(Display.DEFAULT_DISPLAY)
            if (display != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                display.supportedModes.maxOfOrNull { it.refreshRate } ?: display.refreshRate
            } else {
                display?.refreshRate ?: 60f
            }
        } catch (_: Exception) {
            60f
        }
    }

    fun getDeviceTierLabel(context: Context): String {
        return try {
            val actManager = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val memInfo = ActivityManager.MemoryInfo()
            actManager.getMemoryInfo(memInfo)
            val totalGb = memInfo.totalMem / (1024f * 1024f * 1024f)
            when {
                totalGb <= 4.5f -> "LOW-END"
                totalGb <= 6.5f -> "MID"
                else -> "FLAGSHIP"
            }
        } catch (_: Exception) {
            "MID"
        }
    }

    fun measurePingMs(onResult: (Int) -> Unit) {
        val mainHandler = Handler(Looper.getMainLooper())
        val t = Thread {
            val ms = try {
                val start = SystemClock.elapsedRealtime()
                Socket().use { socket ->
                    socket.connect(InetSocketAddress("1.1.1.1", 53), 800)
                }
                (SystemClock.elapsedRealtime() - start).toInt().coerceIn(8, 250)
            } catch (_: Exception) {
                lastPingMs
            }
            lastPingMs = ms
            mainHandler.post { onResult(ms) }
        }
        t.isDaemon = true
        t.start()
    }

    fun pollRealGameFpsAsync(gamePackage: String) {
        if (!isShizukuReady()) {
            lastGameFps = null
            return
        }
        val t = Thread {
            val out = runCommandWithOutput("dumpsys gfxinfo \$gamePackage framestats")
            val parsed = parseRealFpsFromGfxInfo(out)
            if (parsed != null) {
                lastGameFps = parsed
            }
        }
        t.isDaemon = true
        t.start()
    }

    private fun parseRealFpsFromGfxInfo(output: String): Int? {
        if (output.isBlank()) return null
        val vsyncTimestamps = mutableListOf<Long>()
        var inProfile = false
        for (line in output.lineSequence()) {
            val trim = line.trim()
            if (trim.startsWith("---PROFILEDATA---")) {
                inProfile = !inProfile
                continue
            }
            if (inProfile && trim.isNotEmpty() && trim[0].isDigit()) {
                val cols = trim.split(',')
                if (cols.size > 2) {
                    val ts = cols[1].toLongOrNull() ?: 0L
                    if (ts > 1_000_000_000L) {
                        vsyncTimestamps.add(ts)
                    }
                }
            }
        }
        if (vsyncTimestamps.size < 4) return null
        val latest = vsyncTimestamps.maxOrNull() ?: return null
        val within1Sec = vsyncTimestamps.count { (latest - it) in 0L..1_000_000_000L }
        return if (within1Sec in 5..144) within1Sec else null
    }

    fun applyPingGuard(gamePackage: String) {
        runCommand("cmd wifi set-power-save-mode disabled")
        runCommand("cmd content set-sync-automatically false")
        runCommand("dumpsys deviceidle whitelist +\$gamePackage")
    }

    fun applyThermalGuard(enabled: Boolean) {
        if (enabled) {
            runCommand("cmd package bg-dexopt-job --cancel")
            runCommand("cmd content set-sync-automatically false")
            runCommand("cmd power set-fixed-performance-mode-enabled false")
        }
    }

    fun applyGpuScale(gamePackage: String, scale: Float, fpsCap: Int = 60) {
        val cleanScale = scale.coerceIn(0.50f, 1.0f)
        runCommand("cmd game set --mode performance --fps \$fpsCap --downscale \$cleanScale \$gamePackage")
    }

    fun applySpoof144Profile(context: Context, gamePackage: String, profile: String) {
        if (profile == "OFF") {
            applyFpsExpander("OFF", gamePackage, context)
            return
        }
        applyFpsExpander("SPOOF144", gamePackage, context)
        applyPingGuard(gamePackage)
    }

    fun applyFpsExpander(tier: String, gamePackage: String, context: Context? = null) {
        val maxHz = if (context != null) getMaxSupportedRefreshRate(context) else 120f
        val scale = if (context != null) EnginePrefs.getRenderScale(context) else 0.75f
        when (tier) {
            "40TO60" -> {
                val targetHz = 60.0f.coerceAtMost(maxHz)
                runCommand("cmd game set --mode performance --fps 60 --downscale \$scale \$gamePackage")
                runCommand("settings put system peak_refresh_rate \$targetHz")
                runCommand("cmd package bg-dexopt-job --cancel")
            }
            "60TO90" -> {
                val safeHz = 90.0f.coerceAtMost(maxHz)
                runCommand("settings put system peak_refresh_rate \$safeHz")
                runCommand("settings put system min_refresh_rate \$safeHz")
                runCommand("cmd game set --mode performance --fps \${safeHz.toInt()} --downscale \$scale \$gamePackage")
            }
            "90TO120" -> {
                val safeHz = 120.0f.coerceAtMost(maxHz)
                runCommand("settings put system peak_refresh_rate \$safeHz")
                runCommand("settings put system min_refresh_rate \$safeHz")
                runCommand("cmd game set --mode performance --fps \${safeHz.toInt()} --downscale \$scale \$gamePackage")
            }
            "SPOOF144" -> {
                val displayCap = 144.0f.coerceAtMost(maxHz)
                runCommand("settings put system peak_refresh_rate \$displayCap")
                runCommand("settings put system min_refresh_rate \$displayCap")
                runCommand("cmd game set --mode performance --fps 144 --downscale \$scale \$gamePackage")
            }
            else -> {
                runCommand("settings delete system peak_refresh_rate")
                runCommand("settings delete system min_refresh_rate")
            }
        }
    }

    fun applyTouchRateBoost(tier: String) {
        when (tier) {
            "360HZ" -> {
                runCommand("settings put system pointer_speed 7")
                runCommand("settings put secure long_press_timeout 180")
                runCommand("settings put secure multi_press_timeout 180")
                runCommand("settings put global window_animation_scale 0.0")
                runCommand("settings put global transition_animation_scale 0.0")
                runCommand("settings put global animator_duration_scale 0.0")
            }
            "240HZ" -> {
                runCommand("settings put system pointer_speed 5")
                runCommand("settings put secure long_press_timeout 220")
                runCommand("settings put secure multi_press_timeout 220")
                runCommand("settings put global window_animation_scale 0.5")
            }
            else -> {
                runCommand("settings put system pointer_speed 0")
                runCommand("settings put secure long_press_timeout 400")
                runCommand("settings put secure multi_press_timeout 300")
            }
        }
    }

    fun applyDiabloMode(context: Context, gamePackage: String) {
        applyThermalGuard(true)
        applyGpuScale(gamePackage, 0.50f, 144)
        applyFpsExpander("SPOOF144", gamePackage, context)
        applyTouchRateBoost("360HZ")
        boostGameAndKillLag(context, gamePackage)
        setGameDnd(true)
    }

    fun applyZeroLagLowEndFullBoost(context: Context, gamePackage: String) {
        applyThermalGuard(true)
        applyGpuScale(gamePackage, 0.50f, 60)
        applyFpsExpander(EnginePrefs.getFpsExpanderTier(context), gamePackage, context)
        applyTouchRateBoost("360HZ")
        boostGameAndKillLag(context, gamePackage)
        setGameDnd(true)
        applyDisplayClarityBoost(true)
        val plugin = AxPluginManager.loadPlugins(context).firstOrNull { it.id == "ax-julius-prime-all-in-one" }
        if (plugin != null && plugin.enabled) {
            executeSafeAxCommands(plugin.commands)
        }
    }

    fun executeSafeAxCommands(commands: List<String>) {
        for (cmd in commands) {
            if (AxPluginManager.isCommandSafe(cmd)) {
                runCommand(cmd)
            }
        }
    }

    fun restoreSafeDefaults(@Suppress("UNUSED_PARAMETER") context: Context, gamePackage: String) {
        runCommand("settings put global window_animation_scale 1.0")
        runCommand("settings put global transition_animation_scale 1.0")
        runCommand("settings put global animator_duration_scale 1.0")
        runCommand("settings put system pointer_speed 0")
        runCommand("settings put secure long_press_timeout 400")
        runCommand("settings put secure multi_press_timeout 300")
        runCommand("settings delete system peak_refresh_rate")
        runCommand("settings delete system min_refresh_rate")
        runCommand("cmd game mode standard \$gamePackage")
        runCommand("cmd power set-fixed-performance-mode-enabled false")
        runCommand("cmd notification set_dnd off")
        runCommand("settings put system screen_brightness_mode 1")
        runCommand("cmd content set-sync-automatically true")
    }

    fun isShizukuReady(): Boolean {
        return try {
            Shizuku.pingBinder() && Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED
        } catch (e: Exception) {
            false
        }
    }

    fun requestShizukuPermission(requestCode: Int = 1001) {
        try {
            if (Shizuku.pingBinder() && Shizuku.checkSelfPermission() != PackageManager.PERMISSION_GRANTED) {
                Shizuku.requestPermission(requestCode)
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    private fun runCommand(cmd: String) {
        if (!isShizukuReady()) return
        try {
            val method = Shizuku::class.java.getDeclaredMethod(
                "newProcess",
                Array<String>::class.java,
                Array<String>::class.java,
                String::class.java
            )
            method.isAccessible = true
            val process = method.invoke(null, arrayOf("sh", "-c", cmd), null, null) as Process
            process.waitFor()
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    private fun runCommandWithOutput(cmd: String): String {
        if (!isShizukuReady()) return ""
        return try {
            val method = Shizuku::class.java.getDeclaredMethod(
                "newProcess",
                Array<String>::class.java,
                Array<String>::class.java,
                String::class.java
            )
            method.isAccessible = true
            val process = method.invoke(null, arrayOf("sh", "-c", cmd), null, null) as Process
            val text = process.inputStream.bufferedReader().use { it.readText() }
            process.waitFor()
            text
        } catch (_: Exception) {
            ""
        }
    }

    fun applyPrimeProFullBoost(context: Context, gamePackage: String) {
        applyPerformanceMode(context, gamePackage, EnginePrefs.getPerfMode(context))
        applyThermalGuard(EnginePrefs.isThermalGuardEnabled(context))
        applyFpsExpander(EnginePrefs.getFpsExpanderTier(context), gamePackage, context)
        applyTouchRateBoost(EnginePrefs.getTouchBoostTier(context))
        applyPingGuard(gamePackage)
        if (EnginePrefs.isDndEnabled(context)) {
            setGameDnd(true)
        }
        if (EnginePrefs.isDisplayClarityEnabled(context)) {
            applyDisplayClarityBoost(true)
        }
    }

    fun applyDisplayClarityBoost(enabled: Boolean) {
        if (enabled) {
            runCommand("settings put system screen_brightness_mode 0")
            runCommand("settings put system screen_brightness 255")
        } else {
            runCommand("settings put system screen_brightness_mode 1")
        }
    }

    fun applyPerformanceMode(context: Context, gamePackage: String, mode: String) {
        when (mode) {
            "ECO" -> {
                runCommand("cmd power set-fixed-performance-mode-enabled false")
                runCommand("cmd game mode battery \$gamePackage")
                runCommand("settings put global window_animation_scale 1.0")
            }
            "BAL" -> {
                runCommand("cmd power set-fixed-performance-mode-enabled false")
                runCommand("cmd game mode standard \$gamePackage")
                runCommand("cmd wifi set-power-save-mode disabled")
            }
            "WILD" -> {
                applyThermalGuard(EnginePrefs.isThermalGuardEnabled(context))
                boostGameAndKillLag(context, gamePackage)
                applyFpsExpander(EnginePrefs.getFpsExpanderTier(context), gamePackage, context)
                applyTouchRateBoost(EnginePrefs.getTouchBoostTier(context))
            }
            else -> {
                runCommand("cmd power set-fixed-performance-mode-enabled false")
                boostGameAndKillLag(context, gamePackage)
            }
        }
    }

    fun setGameDnd(enabled: Boolean) {
        runCommand(if (enabled) "cmd notification set_dnd priority" else "cmd notification set_dnd off")
    }

    fun boostGameAndKillLag(context: Context, gamePackage: String) {
        runCommand("cmd game mode performance \$gamePackage")
        runCommand("cmd package bg-dexopt-job --cancel")
        applyPingGuard(gamePackage)
        runCommand("am set-standby-bucket \$gamePackage active")
        runCommand("settings put global window_animation_scale 0.5")
        runCommand("settings put global transition_animation_scale 0.5")
        runCommand("settings put global animator_duration_scale 0.5")
        runCommand("am send-trim-memory \$gamePackage RUNNING_LOW")
    }

    fun getDeviceHealthStats(context: Context): String {
        val actManager = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
        val memInfo = ActivityManager.MemoryInfo()
        actManager.getMemoryInfo(memInfo)
        val freeRamPct = (memInfo.availMem * 100) / memInfo.totalMem
        val tier = getDeviceTierLabel(context)
        val maxHz = getMaxSupportedRefreshRate(context).toInt()

        val intent = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        val temp = (intent?.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, 0) ?: 0) / 10.0f
        return "\$tier | RAM: \${freeRamPct}% | \${temp}°C | \${maxHz}Hz | \${lastPingMs}ms"
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/FpsMonitor.kt',
    label: 'FpsMonitor.kt',
    language: 'kotlin',
    summary: 'Real-time Choreographer frame callback loop calculating rendered frames per second.',
    content: `package com.juliusx.gamespace

import android.view.Choreographer

class FpsMonitor(private val onFpsUpdate: (Int) -> Unit) : Choreographer.FrameCallback {

    private var lastTimeNanos: Long = 0
    private var frameCount: Int = 0
    private var isRunning = false

    fun start() {
        if (isRunning) return
        isRunning = true
        lastTimeNanos = System.nanoTime()
        frameCount = 0
        Choreographer.getInstance().postFrameCallback(this)
    }

    fun stop() {
        isRunning = false
        Choreographer.getInstance().removeFrameCallback(this)
    }

    override fun doFrame(frameTimeNanos: Long) {
        if (!isRunning) return
        frameCount++
        val elapsedNanos = frameTimeNanos - lastTimeNanos
        if (elapsedNanos >= 1_000_000_000L) {
            val fps = (frameCount * 1_000_000_000L / elapsedNanos).toInt()
            onFpsUpdate(fps)
            frameCount = 0
            lastTimeNanos = frameTimeNanos
        }
        Choreographer.getInstance().postFrameCallback(this)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/GameDetectorHelper.kt',
    label: 'GameDetectorHelper.kt',
    language: 'kotlin',
    summary: 'Detects installed games including Free Fire MAX/India/Global and monitors active foreground app.',
    content: `package com.juliusx.gamespace

import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager

object GameDetectorHelper {

    private val KNOWN_SHOOTERS = listOf(
        "com.dts.freefiremax",
        "com.dts.freefireindia",
        "com.dts.freefireth",
        "com.pubg.imobile",
        "com.activision.callofduty.shooter",
        "com.tencent.ig"
    )

    fun findFreeFirePackage(context: Context): String? {
        val pm = context.packageManager
        val candidates = listOf("com.dts.freefiremax", "com.dts.freefireindia", "com.dts.freefireth")
        for (pkg in candidates) {
            try {
                pm.getPackageInfo(pkg, 0)
                return pkg
            } catch (_: Exception) {
            }
        }
        return null
    }

    fun getInstalledGames(context: Context): List<String> {
        val pm = context.packageManager
        val apps = pm.getInstalledApplications(PackageManager.GET_META_DATA)
        val gamePackages = LinkedHashSet<String>()
        for (app in apps) {
            if (app.category == ApplicationInfo.CATEGORY_GAME || KNOWN_SHOOTERS.contains(app.packageName)) {
                gamePackages.add(app.packageName)
            }
        }
        return gamePackages.toList()
    }

    fun getForegroundApp(context: Context): String? {
        return try {
            val usm = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
            val time = System.currentTimeMillis()
            val events = usm.queryEvents(time - 30_000L, time)
            val event = UsageEvents.Event()
            var latestPkg: String? = null
            var latestTime = 0L
            while (events.hasNextEvent()) {
                events.getNextEvent(event)
                val isForeground = if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
                    event.eventType == UsageEvents.Event.ACTIVITY_RESUMED
                } else {
                    @Suppress("DEPRECATION")
                    event.eventType == UsageEvents.Event.MOVE_TO_FOREGROUND
                }
                if (isForeground && event.timeStamp >= latestTime) {
                    latestTime = event.timeStamp
                    latestPkg = event.packageName
                }
            }
            if (latestPkg != null) return latestPkg

            val stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, time - 60_000L, time)
            stats?.maxByOrNull { it.lastTimeUsed }?.packageName
        } catch (e: Exception) {
            null
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/SensitivityGenerator.kt',
    label: 'SensitivityGenerator.kt',
    language: 'kotlin',
    summary: 'Computes DPI-calibrated General, Red Dot, 2x, 4x, and Gyroscope values for One-Tap vs SMG Spray.',
    content: `package com.juliusx.gamespace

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
        val touchTier = EnginePrefs.getTouchBoostTier(context)
        return generateBestSensitivity(dpi, mode, weapon, touchTier)
    }

    fun generateBestSensitivity(
        densityDpi: Int,
        mode: AimMode = AimMode.HEAD_DRAG,
        weaponStyle: String = "HYBRID",
        touchBoostTier: String = "OFF"
    ): SensitivityProfile {
        val baseFactor = if (densityDpi > 420) 0.92f else 1.05f
        val weaponFactor = when (weaponStyle) {
            "ONE_TAP" -> 1.06f
            "HYBRID" -> 1.02f
            else -> 0.95f
        }
        val touchMul = when (touchBoostTier) {
            "360HZ" -> 1.15f
            "240HZ" -> 1.08f
            else -> 1.0f
        }

        return when (mode) {
            AimMode.HEAD_DRAG -> {
                val dragMultiplier = 1.18f * weaponFactor
                val scopePrecision = when (weaponStyle) {
                    "ONE_TAP" -> 0.92f
                    "HYBRID" -> 0.96f
                    else -> 0.98f
                }
                SensitivityProfile(
                    general = (165 * baseFactor * dragMultiplier * touchMul).toInt().coerceIn(50, 200),
                    redDot = (140 * baseFactor * dragMultiplier * touchMul).toInt().coerceIn(40, 200),
                    scope2x = (120 * baseFactor * scopePrecision * touchMul).toInt().coerceIn(30, 200),
                    scope4x = (95 * baseFactor * scopePrecision * touchMul).toInt().coerceIn(20, 200),
                    gyro = (280 * baseFactor * 1.05f * touchMul).toInt().coerceIn(100, 400)
                )
            }
            AimMode.SMOOTH, AimMode.FLICK -> {
                val controlMultiplier = (if (mode == AimMode.SMOOTH) 0.88f else 1.10f) * weaponFactor
                SensitivityProfile(
                    general = (165 * baseFactor * controlMultiplier * touchMul).toInt().coerceIn(50, 200),
                    redDot = (140 * baseFactor * controlMultiplier * touchMul).toInt().coerceIn(40, 200),
                    scope2x = (120 * baseFactor * controlMultiplier * touchMul).toInt().coerceIn(30, 200),
                    scope4x = (95 * baseFactor * controlMultiplier * touchMul).toInt().coerceIn(20, 200),
                    gyro = (280 * baseFactor * touchMul).toInt().coerceIn(100, 400)
                )
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/juliusx/gamespace/HeadLevelCrosshairView.kt',
    label: 'HeadLevelCrosshairView.kt',
    language: 'kotlin',
    summary: 'Custom live-synced overlay View drawing Head-Level Horizon, Precision Lock ring, and aim-mode adaptive reticle.',
    content: `package com.juliusx.gamespace

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.Paint
import android.util.AttributeSet
import android.view.View

class HeadLevelCrosshairView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null
) : View(context, attrs) {

    private val density = context.resources.displayMetrics.density
    var headOffsetDp: Float = -16f
    var circularOverlayEnabled: Boolean = true
    var reticleScale: Float = 1.0f
    var reticleStyle: String = "CIRCLE"
    var precisionLockPct: Int = 86
    private var accentColor: Int = Color.parseColor("#FF2E4C")

    private val horizonPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#66F4F4F5")
        strokeWidth = 2f
        style = Paint.Style.STROKE
        pathEffect = DashPathEffect(floatArrayOf(18f, 12f), 0f)
    }

    private val circleOuterPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = accentColor
        alpha = 155
        strokeWidth = 2f
        style = Paint.Style.STROKE
        pathEffect = DashPathEffect(floatArrayOf(10f, 6f), 0f)
    }

    private val circleInnerPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = accentColor
        alpha = 235
        strokeWidth = 2.6f
        style = Paint.Style.STROKE
    }

    private val reticlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#F4F4F5")
        strokeWidth = 3f
        style = Paint.Style.STROKE
    }

    private val dragGuidePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#AAFF2E4C")
        strokeWidth = 2f
        style = Paint.Style.STROKE
        pathEffect = DashPathEffect(floatArrayOf(6f, 6f), 0f)
    }

    private val dotPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = accentColor
        style = Paint.Style.FILL
    }

    fun syncFromPrefs(ctx: Context) {
        headOffsetDp = EnginePrefs.getHorizonOffsetDp(ctx).toFloat()
        circularOverlayEnabled = EnginePrefs.isCircularEnabled(ctx)
        reticleScale = EnginePrefs.getReticleScale(ctx)
        reticleStyle = EnginePrefs.getReticleStyle(ctx)
        precisionLockPct = EnginePrefs.getPrecisionLockPct(ctx)

        val aim = EnginePrefs.getAimMode(ctx)
        val weapon = EnginePrefs.getWeaponStyle(ctx)
        val hex = when {
            aim == "FLICK" -> "#F59E0B"
            aim == "SMOOTH" || weapon == "SMG_SPRAY" -> "#10B981"
            else -> "#FF2E4C"
        }
        accentColor = Color.parseColor(hex)
        circleOuterPaint.color = accentColor
        circleOuterPaint.alpha = 155
        circleInnerPaint.color = accentColor
        circleInnerPaint.alpha = 235
        dotPaint.color = accentColor
        invalidate()
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val cx = width / 2f
        val cy = (height / 2f) + (headOffsetDp * density)

        canvas.drawLine(cx - 210f, cy, cx - 28f * reticleScale, cy, horizonPaint)
        canvas.drawLine(cx + 28f * reticleScale, cy, cx + 210f, cy, horizonPaint)

        val innerDp = (16f - (precisionLockPct / 100f) * 8f).coerceAtLeast(6.5f)
        if (circularOverlayEnabled || reticleStyle == "CIRCLE") {
            canvas.drawCircle(cx, cy, 22f * density * reticleScale, circleOuterPaint)
            canvas.drawCircle(cx, cy, innerDp * density * reticleScale, circleInnerPaint)
        }

        val chestBaseY = cy + (26f * density)
        canvas.drawLine(cx, cy + (14f * density), cx, chestBaseY, dragGuidePaint)
        canvas.drawLine(cx - (6f * density), chestBaseY, cx + (6f * density), chestBaseY, dragGuidePaint)

        when (reticleStyle) {
            "BRACKETS" -> {
                val gap = 10f * reticleScale
                val arm = 18f * reticleScale
                canvas.drawLine(cx - gap - arm, cy, cx - gap, cy, reticlePaint)
                canvas.drawLine(cx + gap, cy, cx + gap + arm, cy, reticlePaint)
                canvas.drawLine(cx, cy - gap - arm, cx, cy - gap, reticlePaint)
                canvas.drawLine(cx, cy + gap, cx, cy + gap + arm, reticlePaint)
            }
            "CROSS" -> {
                val arm = 22f * reticleScale
                canvas.drawLine(cx - arm, cy, cx + arm, cy, reticlePaint)
                canvas.drawLine(cx, cy - arm, cx, cy + arm, reticlePaint)
            }
            "DOT" -> {
                canvas.drawCircle(cx, cy, 7f * reticleScale, reticlePaint)
            }
        }
        canvas.drawCircle(cx, cy, 3.8f * reticleScale, dotPaint)
    }
}
`,
  },
  {
    path: 'app/src/main/res/layout/activity_splash.xml',
    label: 'res/layout/activity_splash.xml',
    language: 'xml',
    summary: 'Cinematic 3D holographic octahedron intro with crimson shockwave and arena typography.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#060608"
    android:gravity="center"
    android:orientation="vertical"
    android:padding="32dp">

    <FrameLayout
        android:layout_width="210dp"
        android:layout_height="210dp">

        <View
            android:id="@+id/splashShockwave"
            android:layout_width="176dp"
            android:layout_height="176dp"
            android:layout_gravity="center"
            android:alpha="0.7"
            android:background="@drawable/ic_julius_x_logo" />

        <com.juliusx.gamespace.Cyber3DCoreView
            android:id="@+id/splash3dCore"
            android:layout_width="match_parent"
            android:layout_height="match_parent"
            android:layout_gravity="center" />
    </FrameLayout>

    <TextView
        android:id="@+id/splashTitle"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="18dp"
        android:fontFamily="sans-serif-medium"
        android:letterSpacing="0.24"
        android:text="JULIUS X"
        android:textColor="#F4F4F5"
        android:textSize="34sp"
        android:textStyle="bold" />

    <View
        android:id="@+id/splashSweepLine"
        android:layout_width="210dp"
        android:layout_height="2dp"
        android:layout_marginTop="10dp"
        android:background="#FF2E4C" />

    <TextView
        android:id="@+id/splashSubtitle"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="10dp"
        android:fontFamily="monospace"
        android:letterSpacing="0.18"
        android:text="144 FPS · THERMAL GUARD · AX PLUGINS"
        android:textColor="#A1A1AA"
        android:textSize="11sp" />
</LinearLayout>
`,
  },
  {
    path: 'app/src/main/res/layout/activity_unlock_launch.xml',
    label: 'res/layout/activity_unlock_launch.xml',
    language: 'xml',
    summary: 'BGMI/Krafton-style cinematic UNLOCK launch splash layout with expanding shockwave ring and sweep beam.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#050507">

    <View
        android:id="@+id/unlockShockwave"
        android:layout_width="220dp"
        android:layout_height="220dp"
        android:layout_gravity="center"
        android:background="@drawable/ic_julius_x_logo" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_gravity="center"
        android:gravity="center"
        android:orientation="vertical"
        android:padding="28dp">

        <TextView
            android:id="@+id/tvUnlockTitle"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:fontFamily="sans-serif-black"
            android:letterSpacing="0.28"
            android:text="U N L O C K"
            android:textColor="#FFFFFF"
            android:textSize="38sp"
            android:textStyle="bold" />

        <View
            android:id="@+id/unlockSweepLine"
            android:layout_width="240dp"
            android:layout_height="3dp"
            android:layout_marginTop="14dp"
            android:background="#FF2E4C" />

        <TextView
            android:id="@+id/tvUnlockBadge"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="14dp"
            android:fontFamily="monospace"
            android:gravity="center"
            android:letterSpacing="0.14"
            android:text="ENGINE ARMED · ZERO-LAG HYBRID"
            android:textColor="#A1A1AA"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>
</FrameLayout>
`,
  },
  {
    path: 'app/src/main/res/layout/activity_main.xml',
    label: 'res/layout/activity_main.xml',
    language: 'xml',
    summary: 'Full 4-tab Cyber-Engine obsidian/crimson dashboard XML matching the web app layout.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#07070A"
    android:orientation="vertical">

    <!-- Top Header -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="#111217"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:paddingLeft="18dp"
        android:paddingTop="14dp"
        android:paddingRight="18dp"
        android:paddingBottom="14dp">

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:fontFamily="sans-serif-medium"
            android:letterSpacing="0.1"
            android:text="JULIUS X"
            android:textColor="#F4F4F5"
            android:textSize="19sp"
            android:textStyle="bold" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="#FF2E4C"
            android:fontFamily="monospace"
            android:paddingLeft="10dp"
            android:paddingTop="4dp"
            android:paddingRight="10dp"
            android:paddingBottom="4dp"
            android:text="CYBER-ENGINE"
            android:textColor="#FFFFFF"
            android:textSize="10sp"
            android:textStyle="bold" />
    </LinearLayout>

    <!-- Scrollable Tab Content Area -->
    <ScrollView
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1">

        <FrameLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:padding="16dp">

            <!-- TAB 1: ENGINE & PRIME PRO 1-CLICK -->
            <LinearLayout
                android:id="@+id/tabEngine"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical">

                <!-- JULIUS X MASTER ON/OFF POWER CORE + VOICE -->
                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginBottom="14dp"
                    android:background="#111217"
                    android:orientation="vertical"
                    android:padding="16dp">

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:gravity="center_vertical"
                        android:orientation="horizontal">

                        <com.juliusx.gamespace.Cyber3DCoreView
                            android:id="@+id/mainCyber3dCore"
                            android:layout_width="56dp"
                            android:layout_height="56dp"
                            android:layout_marginEnd="10dp" />

                        <Button
                            android:id="@+id/btnMasterPower"
                            android:layout_width="0dp"
                            android:layout_height="48dp"
                            android:layout_marginEnd="8dp"
                            android:layout_weight="1"
                            android:backgroundTint="#FF2E4C"
                            android:text="JULIUS X: ON  (TAP TO TURN OFF)"
                            android:textColor="#FFFFFF"
                            android:textSize="11sp"
                            android:textStyle="bold" />

                        <Button
                            android:id="@+id/btnPlayVoice"
                            android:layout_width="wrap_content"
                            android:layout_height="48dp"
                            android:backgroundTint="#181A22"
                            android:text="VOICE"
                            android:textColor="#F4F4F5"
                            android:textSize="11sp"
                            android:textStyle="bold" />
                    </LinearLayout>

                    <TextView
                        android:id="@+id/tvMasterPowerState"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="6dp"
                        android:fontFamily="monospace"
                        android:text="ON · 3D Core + AI Trigger + Ping Guard Armed"
                        android:textColor="#10B981"
                        android:textSize="10sp" />

                    <Switch
                        android:id="@+id/switchAlwaysFloating"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="8dp"
                        android:text="Keep Game Turbo Floating Sidebar Ready"
                        android:textColor="#F4F4F5"
                        android:textSize="11sp" />
                </LinearLayout>

                <!-- SECTION 2: DIABLO MODE · THERMAL GUARD · 90->120 FPS · SAFE RESET -->
                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginBottom="14dp"
                    android:background="#111217"
                    android:orientation="vertical"
                    android:padding="16dp">

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="PERFORMANCE &amp; SAFETY MODULES (ON / OFF)"
                        android:textColor="#FF2E4C"
                        android:textSize="12sp"
                        android:textStyle="bold" />

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="10dp"
                        android:orientation="horizontal">

                        <Button
                            android:id="@+id/btnDiabloMode"
                            android:layout_width="0dp"
                            android:layout_height="44dp"
                            android:layout_marginEnd="6dp"
                            android:layout_weight="1"
                            android:text="DIABLO MODE: OFF"
                            android:textSize="10sp"
                            android:textStyle="bold" />

                        <Button
                            android:id="@+id/btnThermalGuard"
                            android:layout_width="0dp"
                            android:layout_height="44dp"
                            android:layout_weight="1"
                            android:text="THERMAL GUARD: ON"
                            android:textSize="10sp"
                            android:textStyle="bold" />
                    </LinearLayout>

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="8dp"
                        android:orientation="horizontal">

                        <Button
                            android:id="@+id/btnFpsExpander"
                            android:layout_width="0dp"
                            android:layout_height="44dp"
                            android:layout_marginEnd="6dp"
                            android:layout_weight="1"
                            android:text="FPS EXP: OFF"
                            android:textSize="10sp"
                            android:textStyle="bold" />

                        <Button
                            android:id="@+id/btnSmoothGfxQuick"
                            android:layout_width="0dp"
                            android:layout_height="44dp"
                            android:layout_weight="1"
                            android:text="ULTRA SMOOTH: ON"
                            android:textSize="10sp"
                            android:textStyle="bold" />
                    </LinearLayout>

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="8dp"
                        android:orientation="horizontal">

                        <Button
                            android:id="@+id/btnTouchBoost"
                            android:layout_width="0dp"
                            android:layout_height="44dp"
                            android:layout_marginEnd="6dp"
                            android:layout_weight="1"
                            android:text="TOUCH: 240HZ"
                            android:textSize="10sp"
                            android:textStyle="bold" />

                        <Button
                            android:id="@+id/btnTargetZone"
                            android:layout_width="0dp"
                            android:layout_height="44dp"
                            android:layout_weight="1"
                            android:text="TARGET: HEAD"
                            android:textSize="10sp"
                            android:textStyle="bold" />
                    </LinearLayout>

                    <Button
                        android:id="@+id/btnGpuScale"
                        android:layout_width="match_parent"
                        android:layout_height="42dp"
                        android:layout_marginTop="8dp"
                        android:text="GPU: 0.75x SMOOTH"
                        android:textSize="10sp"
                        android:textStyle="bold" />

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="8dp"
                        android:orientation="horizontal">

                        <Button
                            android:id="@+id/btnSpoofProfile"
                            android:layout_width="0dp"
                            android:layout_height="44dp"
                            android:layout_marginEnd="6dp"
                            android:layout_weight="1"
                            android:text="144Hz SPOOF: OFF"
                            android:textSize="10sp"
                            android:textStyle="bold" />

                        <Button
                            android:id="@+id/btnMultiCombo"
                            android:layout_width="0dp"
                            android:layout_height="44dp"
                            android:layout_weight="1"
                            android:text="MULTI-COMBO: OFF"
                            android:textSize="10sp"
                            android:textStyle="bold" />
                    </LinearLayout>

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="10dp"
                        android:gravity="center_vertical"
                        android:orientation="horizontal">

                        <Switch
                            android:id="@+id/switchAutoResetExit"
                            android:layout_width="0dp"
                            android:layout_height="wrap_content"
                            android:layout_weight="1"
                            android:text="Turn All OFF on App Close (Device Safe)"
                            android:textColor="#F4F4F5"
                            android:textSize="11sp" />

                        <Button
                            android:id="@+id/btnResetNow"
                            android:layout_width="wrap_content"
                            android:layout_height="36dp"
                            android:backgroundTint="#181A22"
                            android:text="RESET NOW"
                            android:textColor="#F4F4F5"
                            android:textSize="10sp"
                            android:textStyle="bold" />
                    </LinearLayout>
                </LinearLayout>

                <!-- SIMPLE 3-STEP QUICK SETUP + MACRO CONTROLLER -->
                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:background="#111217"
                    android:orientation="vertical"
                    android:padding="16dp">

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="QUICK SETUP · PRIME PRO + HYBRID MACRO"
                        android:textColor="#FF2E4C"
                        android:textSize="12sp"
                        android:textStyle="bold" />

                    <TextView
                        android:id="@+id/tvQuickSummary"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="4dp"
                        android:fontFamily="monospace"
                        android:text="Step 1: Gun -> Step 2: Macro -> Step 3: 1-Click Launch"
                        android:textColor="#A1A1AA"
                        android:textSize="11sp" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="12dp"
                        android:text="1. Choose Gun Type"
                        android:textColor="#F4F4F5"
                        android:textSize="11sp"
                        android:textStyle="bold" />

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="6dp"
                        android:orientation="horizontal">

                        <Button
                            android:id="@+id/btnQuickHybrid"
                            android:layout_width="0dp"
                            android:layout_height="40dp"
                            android:layout_marginEnd="4dp"
                            android:layout_weight="1"
                            android:text="ALL-GUN HYBRID"
                            android:textSize="10sp"
                            android:textStyle="bold" />

                        <Button
                            android:id="@+id/btnQuickOneTap"
                            android:layout_width="0dp"
                            android:layout_height="40dp"
                            android:layout_marginEnd="4dp"
                            android:layout_weight="1"
                            android:text="1-TAP"
                            android:textSize="10sp"
                            android:textStyle="bold" />

                        <Button
                            android:id="@+id/btnQuickSmg"
                            android:layout_width="0dp"
                            android:layout_height="40dp"
                            android:layout_weight="1"
                            android:text="SMG"
                            android:textSize="10sp"
                            android:textStyle="bold" />
                    </LinearLayout>

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="12dp"
                        android:text="2. Smart AI Trigger Gesture (2-Stage Drag)"
                        android:textColor="#F4F4F5"
                        android:textSize="11sp"
                        android:textStyle="bold" />

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="6dp"
                        android:orientation="horizontal">

                        <Button
                            android:id="@+id/btnMacroOff"
                            android:layout_width="0dp"
                            android:layout_height="38dp"
                            android:layout_marginEnd="4dp"
                            android:layout_weight="1"
                            android:text="OFF"
                            android:textSize="11sp" />

                        <Button
                            android:id="@+id/btnMacroPro"
                            android:layout_width="0dp"
                            android:layout_height="38dp"
                            android:layout_marginEnd="4dp"
                            android:layout_weight="1"
                            android:text="PRO DRAG"
                            android:textSize="11sp" />

                        <Button
                            android:id="@+id/btnMacroMax"
                            android:layout_width="0dp"
                            android:layout_height="38dp"
                            android:layout_weight="1"
                            android:text="MAX LOCK"
                            android:textSize="11sp"
                            android:textStyle="bold" />
                    </LinearLayout>

                    <Button
                        android:id="@+id/btnPrimeProAuto"
                        android:layout_width="match_parent"
                        android:layout_height="48dp"
                        android:layout_marginTop="14dp"
                        android:backgroundTint="#FF2E4C"
                        android:text="1-CLICK APPLY ALL (PRIME PRO + HYBRID MACRO)"
                        android:textColor="#FFFFFF"
                        android:textSize="11sp"
                        android:textStyle="bold" />

                    <Button
                        android:id="@+id/btnZeroLagPcHead"
                        android:layout_width="match_parent"
                        android:layout_height="46dp"
                        android:layout_marginTop="8dp"
                        android:backgroundTint="#10B981"
                        android:text="1-CLICK LOW-END ZERO-LAG (0.50x) + PC HEAD"
                        android:textColor="#07070A"
                        android:textSize="11sp"
                        android:textStyle="bold" />

                    <Button
                        android:id="@+id/btnLaunchFreeFire"
                        android:layout_width="match_parent"
                        android:layout_height="46dp"
                        android:layout_marginTop="8dp"
                        android:backgroundTint="#F4F4F5"
                        android:text="UNLOCK &amp; LAUNCH FREE FIRE"
                        android:textColor="#07070A"
                        android:textSize="12sp"
                        android:textStyle="bold" />
                </LinearLayout>

                <!-- AI DRAG COACH (2-4 SHOT BODY/OVER ANALYZER) -->
                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="14dp"
                    android:background="#111217"
                    android:orientation="vertical"
                    android:padding="16dp">

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="AI DRAG COACH · 2-4 SHOT ANALYZER"
                        android:textColor="#FF2E4C"
                        android:textSize="12sp"
                        android:textStyle="bold" />

                    <TextView
                        android:id="@+id/tvCoachDiag"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="6dp"
                        android:background="#0A0B0F"
                        android:fontFamily="monospace"
                        android:padding="10dp"
                        android:text="Log 2-4 Body/Over hits to diagnose &amp; auto-tune"
                        android:textColor="#F4F4F5"
                        android:textSize="11sp" />

                    <TextView
                        android:id="@+id/tvCoachShots"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="6dp"
                        android:fontFamily="monospace"
                        android:text="Last Shots: None logged yet"
                        android:textColor="#A1A1AA"
                        android:textSize="10sp" />

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="8dp"
                        android:orientation="horizontal">

                        <Button
                            android:id="@+id/btnCoachBody"
                            android:layout_width="0dp"
                            android:layout_height="38dp"
                            android:layout_marginEnd="4dp"
                            android:layout_weight="1"
                            android:backgroundTint="#F59E0B"
                            android:text="+ HIT BODY"
                            android:textColor="#07070A"
                            android:textSize="10sp"
                            android:textStyle="bold" />

                        <Button
                            android:id="@+id/btnCoachOver"
                            android:layout_width="0dp"
                            android:layout_height="38dp"
                            android:layout_marginEnd="4dp"
                            android:layout_weight="1"
                            android:backgroundTint="#181A22"
                            android:text="+ OVER HEAD"
                            android:textColor="#F4F4F5"
                            android:textSize="10sp" />

                        <Button
                            android:id="@+id/btnCoachHead"
                            android:layout_width="0dp"
                            android:layout_height="38dp"
                            android:layout_weight="1"
                            android:backgroundTint="#10B981"
                            android:text="+ HEAD"
                            android:textColor="#07070A"
                            android:textSize="10sp"
                            android:textStyle="bold" />
                    </LinearLayout>

                    <Switch
                        android:id="@+id/switchAutoCoach"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="8dp"
                        android:text="Auto-Tune Macro After 2+ Body/Over Hits"
                        android:textColor="#F4F4F5"
                        android:textSize="11sp" />
                </LinearLayout>

                <!-- Frame-Pacing Oscilloscope -->
                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="14dp"
                    android:background="#111217"
                    android:orientation="vertical"
                    android:padding="16dp">

                    <TextView
                        android:id="@+id/tvLiveFps"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:fontFamily="monospace"
                        android:text="60 FPS  ·  1% Low 59"
                        android:textColor="#F4F4F5"
                        android:textSize="18sp"
                        android:textStyle="bold" />

                    <TextView
                        android:id="@+id/tvLiveHealth"
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="2dp"
                        android:fontFamily="monospace"
                        android:text="RAM: 68% Free | 34.0°C"
                        android:textColor="#A1A1AA"
                        android:textSize="11sp" />

                    <com.juliusx.gamespace.FrameGraphView
                        android:id="@+id/frameGraphView"
                        android:layout_width="match_parent"
                        android:layout_height="72dp"
                        android:layout_marginTop="10dp"
                        android:background="#0A0B0F" />
                </LinearLayout>

                <!-- Shizuku + Macro Accessibility Status -->
                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="14dp"
                    android:background="#111217"
                    android:orientation="vertical"
                    android:padding="16dp">

                    <TextView
                        android:id="@+id/tvMacroStatus"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:fontFamily="monospace"
                        android:text="MACRO ASSIST: TAP ENABLE BELOW"
                        android:textColor="#F59E0B"
                        android:textSize="12sp"
                        android:textStyle="bold" />

                    <Button
                        android:id="@+id/btnEnableMacroAssist"
                        android:layout_width="match_parent"
                        android:layout_height="44dp"
                        android:layout_marginTop="8dp"
                        android:backgroundTint="#181A22"
                        android:text="ENABLE MACRO ACCESSIBILITY (1 TAP)"
                        android:textColor="#F4F4F5"
                        android:textSize="11sp"
                        android:textStyle="bold" />

                    <TextView
                        android:id="@+id/tvShizukuStatus"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="12dp"
                        android:fontFamily="monospace"
                        android:text="SHIZUKU ENGINE: NOT CONNECTED"
                        android:textColor="#FF2E4C"
                        android:textSize="12sp"
                        android:textStyle="bold" />

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="10dp"
                        android:orientation="horizontal">

                        <Button
                            android:id="@+id/btnConnectShizuku"
                            android:layout_width="0dp"
                            android:layout_height="44dp"
                            android:layout_marginEnd="6dp"
                            android:layout_weight="1"
                            android:backgroundTint="#181A22"
                            android:text="CONNECT SHIZUKU"
                            android:textColor="#F4F4F5"
                            android:textSize="11sp" />

                        <Button
                            android:id="@+id/btnStartEngine"
                            android:layout_width="0dp"
                            android:layout_height="44dp"
                            android:layout_weight="1"
                            android:backgroundTint="#10B981"
                            android:text="START ENGINE"
                            android:textColor="#07070A"
                            android:textSize="11sp"
                            android:textStyle="bold" />
                    </LinearLayout>
                </LinearLayout>

                <!-- Detected Games + Community -->
                <TextView
                    android:id="@+id/tvDetectedGames"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="14dp"
                    android:background="#111217"
                    android:fontFamily="monospace"
                    android:lineSpacingExtra="4dp"
                    android:padding="14dp"
                    android:textColor="#A1A1AA"
                    android:textSize="11sp" />

                <Button
                    android:id="@+id/btnFollowInsta"
                    android:layout_width="match_parent"
                    android:layout_height="44dp"
                    android:layout_marginTop="12dp"
                    android:backgroundTint="#181A22"
                    android:text="FOLLOW @julius_primee ON INSTAGRAM"
                    android:textColor="#FF2E4C"
                    android:textSize="11sp"
                    android:textStyle="bold" />
            </LinearLayout>

            <!-- TAB 2: SENSITIVITY & WEAPON TUNING -->
            <LinearLayout
                android:id="@+id/tabSens"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:visibility="gone">

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:background="#111217"
                    android:orientation="vertical"
                    android:padding="16dp">

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:gravity="center_vertical"
                        android:orientation="horizontal">

                        <TextView
                            android:layout_width="0dp"
                            android:layout_height="wrap_content"
                            android:layout_weight="1"
                            android:text="DPI &amp; Weapon Calibration"
                            android:textColor="#F4F4F5"
                            android:textSize="16sp"
                            android:textStyle="bold" />

                        <Button
                            android:id="@+id/btnPrime440"
                            android:layout_width="wrap_content"
                            android:layout_height="34dp"
                            android:backgroundTint="#FF2E4C"
                            android:text="PRIME PRO (440)"
                            android:textColor="#FFFFFF"
                            android:textSize="10sp" />
                    </LinearLayout>

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="12dp"
                        android:orientation="horizontal">

                        <TextView
                            android:layout_width="0dp"
                            android:layout_height="wrap_content"
                            android:layout_weight="1"
                            android:text="Display DPI"
                            android:textColor="#A1A1AA"
                            android:textSize="12sp" />

                        <TextView
                            android:id="@+id/tvDpiValue"
                            android:layout_width="wrap_content"
                            android:layout_height="wrap_content"
                            android:fontFamily="monospace"
                            android:text="440 DPI"
                            android:textColor="#F4F4F5"
                            android:textSize="12sp"
                            android:textStyle="bold" />
                    </LinearLayout>

                    <SeekBar
                        android:id="@+id/seekDpi"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="6dp" />

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="14dp"
                        android:text="Weapon Style (Free Fire)"
                        android:textColor="#A1A1AA"
                        android:textSize="12sp" />

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="6dp"
                        android:orientation="horizontal">

                        <Button
                            android:id="@+id/btnWeaponHybrid"
                            android:layout_width="0dp"
                            android:layout_height="40dp"
                            android:layout_marginEnd="4dp"
                            android:layout_weight="1"
                            android:text="HYBRID"
                            android:textSize="10sp"
                            android:textStyle="bold" />

                        <Button
                            android:id="@+id/btnWeaponOneTap"
                            android:layout_width="0dp"
                            android:layout_height="40dp"
                            android:layout_marginEnd="4dp"
                            android:layout_weight="1"
                            android:text="ONE-TAP"
                            android:textSize="10sp"
                            android:textStyle="bold" />

                        <Button
                            android:id="@+id/btnWeaponSmg"
                            android:layout_width="0dp"
                            android:layout_height="40dp"
                            android:layout_weight="1"
                            android:text="SMG SPRAY"
                            android:textSize="10sp"
                            android:textStyle="bold" />
                    </LinearLayout>

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="14dp"
                        android:text="Aim Curve"
                        android:textColor="#A1A1AA"
                        android:textSize="12sp" />

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="6dp"
                        android:orientation="horizontal">

                        <Button
                            android:id="@+id/btnAimSmooth"
                            android:layout_width="0dp"
                            android:layout_height="38dp"
                            android:layout_marginEnd="4dp"
                            android:layout_weight="1"
                            android:text="SMOOTH"
                            android:textSize="10sp" />

                        <Button
                            android:id="@+id/btnAimHeadDrag"
                            android:layout_width="0dp"
                            android:layout_height="38dp"
                            android:layout_marginEnd="4dp"
                            android:layout_weight="1"
                            android:text="HEAD-DRAG"
                            android:textSize="10sp" />

                        <Button
                            android:id="@+id/btnAimFlick"
                            android:layout_width="0dp"
                            android:layout_height="38dp"
                            android:layout_weight="1"
                            android:text="FLICK"
                            android:textSize="10sp" />
                    </LinearLayout>
                </LinearLayout>

                <!-- Sensitivity Numbers Output -->
                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="14dp"
                    android:background="#111217"
                    android:orientation="vertical"
                    android:padding="16dp">

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:orientation="horizontal">

                        <LinearLayout
                            android:layout_width="0dp"
                            android:layout_height="wrap_content"
                            android:layout_marginEnd="6dp"
                            android:layout_weight="1"
                            android:background="#0A0B0F"
                            android:orientation="vertical"
                            android:padding="12dp">
                            <TextView android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="General" android:textColor="#A1A1AA" android:textSize="11sp" />
                            <TextView android:id="@+id/tvSensGeneral" android:layout_width="wrap_content" android:layout_height="wrap_content" android:fontFamily="monospace" android:text="190" android:textColor="#F4F4F5" android:textSize="22sp" android:textStyle="bold" />
                        </LinearLayout>

                        <LinearLayout
                            android:layout_width="0dp"
                            android:layout_height="wrap_content"
                            android:layout_weight="1"
                            android:background="#0A0B0F"
                            android:orientation="vertical"
                            android:padding="12dp">
                            <TextView android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="Red Dot" android:textColor="#A1A1AA" android:textSize="11sp" />
                            <TextView android:id="@+id/tvSensRedDot" android:layout_width="wrap_content" android:layout_height="wrap_content" android:fontFamily="monospace" android:text="161" android:textColor="#FF2E4C" android:textSize="22sp" android:textStyle="bold" />
                        </LinearLayout>
                    </LinearLayout>

                    <LinearLayout
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="8dp"
                        android:orientation="horizontal">

                        <LinearLayout
                            android:layout_width="0dp"
                            android:layout_height="wrap_content"
                            android:layout_marginEnd="6dp"
                            android:layout_weight="1"
                            android:background="#0A0B0F"
                            android:orientation="vertical"
                            android:padding="12dp">
                            <TextView android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="2x Scope" android:textColor="#A1A1AA" android:textSize="11sp" />
                            <TextView android:id="@+id/tvSens2x" android:layout_width="wrap_content" android:layout_height="wrap_content" android:fontFamily="monospace" android:text="101" android:textColor="#F4F4F5" android:textSize="18sp" android:textStyle="bold" />
                        </LinearLayout>

                        <LinearLayout
                            android:layout_width="0dp"
                            android:layout_height="wrap_content"
                            android:layout_marginEnd="6dp"
                            android:layout_weight="1"
                            android:background="#0A0B0F"
                            android:orientation="vertical"
                            android:padding="12dp">
                            <TextView android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="4x Scope" android:textColor="#A1A1AA" android:textSize="11sp" />
                            <TextView android:id="@+id/tvSens4x" android:layout_width="wrap_content" android:layout_height="wrap_content" android:fontFamily="monospace" android:text="80" android:textColor="#F4F4F5" android:textSize="18sp" android:textStyle="bold" />
                        </LinearLayout>

                        <LinearLayout
                            android:layout_width="0dp"
                            android:layout_height="wrap_content"
                            android:layout_weight="1"
                            android:background="#0A0B0F"
                            android:orientation="vertical"
                            android:padding="12dp">
                            <TextView android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="Gyro" android:textColor="#A1A1AA" android:textSize="11sp" />
                            <TextView android:id="@+id/tvSensGyro" android:layout_width="wrap_content" android:layout_height="wrap_content" android:fontFamily="monospace" android:text="270" android:textColor="#10B981" android:textSize="18sp" android:textStyle="bold" />
                        </LinearLayout>
                    </LinearLayout>

                    <Button
                        android:id="@+id/btnCopySens"
                        android:layout_width="match_parent"
                        android:layout_height="44dp"
                        android:layout_marginTop="12dp"
                        android:backgroundTint="#F4F4F5"
                        android:text="COPY FREE FIRE SENSITIVITY"
                        android:textColor="#07070A"
                        android:textSize="12sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </LinearLayout>

            <!-- TAB 3: HEADSHOT CROSSHAIR CALIBRATION -->
            <LinearLayout
                android:id="@+id/tabHud"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:visibility="gone">

                <com.juliusx.gamespace.HeadLevelCrosshairView
                    android:id="@+id/previewCrosshairView"
                    android:layout_width="match_parent"
                    android:layout_height="170dp"
                    android:background="#0A0B0F" />

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="14dp"
                    android:background="#111217"
                    android:orientation="vertical"
                    android:padding="16dp">

                    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal">
                        <TextView android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1" android:text="Precision Lock Strength" android:textColor="#F4F4F5" android:textSize="12sp" />
                        <TextView android:id="@+id/tvPrecisionLockVal" android:layout_width="wrap_content" android:layout_height="wrap_content" android:fontFamily="monospace" android:text="86%" android:textColor="#FF2E4C" android:textSize="12sp" />
                    </LinearLayout>
                    <SeekBar android:id="@+id/seekPrecisionLock" android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="4dp" />

                    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="12dp" android:orientation="horizontal">
                        <TextView android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1" android:text="Head Elevation Offset" android:textColor="#F4F4F5" android:textSize="12sp" />
                        <TextView android:id="@+id/tvHorizonOffsetVal" android:layout_width="wrap_content" android:layout_height="wrap_content" android:fontFamily="monospace" android:text="-16 dp" android:textColor="#F4F4F5" android:textSize="12sp" />
                    </LinearLayout>
                    <SeekBar android:id="@+id/seekHorizonOffset" android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="4dp" />

                    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="12dp" android:orientation="horizontal">
                        <TextView android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1" android:text="Reticle Scale" android:textColor="#F4F4F5" android:textSize="12sp" />
                        <TextView android:id="@+id/tvReticleScaleVal" android:layout_width="wrap_content" android:layout_height="wrap_content" android:fontFamily="monospace" android:text="1.0x" android:textColor="#F4F4F5" android:textSize="12sp" />
                    </LinearLayout>
                    <SeekBar android:id="@+id/seekReticleScale" android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="4dp" />

                    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="12dp" android:orientation="horizontal">
                        <TextView android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1" android:text="Macro Drag Lift" android:textColor="#F4F4F5" android:textSize="12sp" />
                        <TextView android:id="@+id/tvMacroLiftVal" android:layout_width="wrap_content" android:layout_height="wrap_content" android:fontFamily="monospace" android:text="280 px" android:textColor="#FF2E4C" android:textSize="12sp" />
                    </LinearLayout>
                    <SeekBar android:id="@+id/seekMacroLift" android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="4dp" />

                    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="14dp" android:orientation="horizontal">
                        <Button android:id="@+id/btnStyleCircle" android:layout_width="0dp" android:layout_height="36dp" android:layout_marginEnd="4dp" android:layout_weight="1" android:text="CIRCLE" android:textSize="9sp" />
                        <Button android:id="@+id/btnStyleBrackets" android:layout_width="0dp" android:layout_height="36dp" android:layout_marginEnd="4dp" android:layout_weight="1" android:text="BRACKETS" android:textSize="9sp" />
                        <Button android:id="@+id/btnStyleCross" android:layout_width="0dp" android:layout_height="36dp" android:layout_marginEnd="4dp" android:layout_weight="1" android:text="CROSS" android:textSize="9sp" />
                        <Button android:id="@+id/btnStyleDot" android:layout_width="0dp" android:layout_height="36dp" android:layout_weight="1" android:text="DOT" android:textSize="9sp" />
                    </LinearLayout>

                    <Switch android:id="@+id/switchMacroJHook" android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="12dp" android:text="J-Hook Drag Curve (One-Tap Boost)" android:textColor="#F4F4F5" android:textSize="12sp" />
                    <Switch android:id="@+id/switchAdaptiveCircle" android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="8dp" android:text="Adaptive Aim-Mode Circular Ring" android:textColor="#F4F4F5" android:textSize="12sp" />
                    <Switch android:id="@+id/switchHudHorizon" android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="8dp" android:text="Show Head-Horizon Overlay in Game" android:textColor="#F4F4F5" android:textSize="12sp" />
                </LinearLayout>
            </LinearLayout>

            <!-- TAB 4: ZERO-LAG & GRAPHICS ENGINE -->
            <LinearLayout
                android:id="@+id/tabLag"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:visibility="gone">

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:background="#111217"
                    android:orientation="vertical"
                    android:padding="16dp">

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="Smooth Graphics &amp; Zero-Lag Pipeline"
                        android:textColor="#F4F4F5"
                        android:textSize="16sp"
                        android:textStyle="bold" />

                    <Switch
                        android:id="@+id/switchSmoothGraphics"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="14dp"
                        android:text="Smooth Graphics (GameManager 0.50x-0.85x Scale)"
                        android:textColor="#F4F4F5"
                        android:textSize="12sp" />

                    <Switch
                        android:id="@+id/switchMaxTouchSpeed"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="10dp"
                        android:text="Max Pointer Touch Speed (7/7)"
                        android:textColor="#F4F4F5"
                        android:textSize="12sp" />

                    <Switch
                        android:id="@+id/switchZeroLagDnd"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="10dp"
                        android:text="Priority Game DND &amp; Wi-Fi Ping Lock"
                        android:textColor="#F4F4F5"
                        android:textSize="12sp" />

                    <Switch
                        android:id="@+id/switchDisplayClarity"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="10dp"
                        android:text="Display Clarity Lock (Max Brightness 255)"
                        android:textColor="#F4F4F5"
                        android:textSize="12sp" />

                    <TextView
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="14dp"
                        android:background="#0A0B0F"
                        android:fontFamily="monospace"
                        android:lineSpacingExtra="4dp"
                        android:padding="12dp"
                        android:text="01. cmd game set --mode performance --fps 144 --downscale 0.50\\n02. cmd package bg-dexopt-job --cancel\\n03. cmd wifi set-power-save-mode disabled\\n04. settings put system pointer_speed 7\\n05. am send-trim-memory RUNNING_LOW + Ping Guard"
                        android:textColor="#A1A1AA"
                        android:textSize="10sp" />

                    <Button
                        android:id="@+id/btnRunDeepBoost"
                        android:layout_width="match_parent"
                        android:layout_height="48dp"
                        android:layout_marginTop="14dp"
                        android:backgroundTint="#FF2E4C"
                        android:text="RUN DEEP ZERO-LAG BOOST NOW"
                        android:textColor="#FFFFFF"
                        android:textSize="12sp"
                        android:textStyle="bold" />
                </LinearLayout>
            </LinearLayout>

            <!-- TAB 5: AX MANAGER PLUGINS -->
            <LinearLayout
                android:id="@+id/tabPlugins"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:orientation="vertical"
                android:visibility="gone">

                <LinearLayout
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:background="#111217"
                    android:orientation="vertical"
                    android:padding="16dp">

                    <TextView
                        android:layout_width="wrap_content"
                        android:layout_height="wrap_content"
                        android:text="AX Manager Plugins (Safe ON / OFF)"
                        android:textColor="#FF2E4C"
                        android:textSize="15sp"
                        android:textStyle="bold" />

                    <TextView
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="4dp"
                        android:text="Import .ax, .json, .sh or paste safe tweaks. Auto turns OFF on exit."
                        android:textColor="#A1A1AA"
                        android:textSize="11sp" />

                    <Button
                        android:id="@+id/btnImportAxFile"
                        android:layout_width="match_parent"
                        android:layout_height="44dp"
                        android:layout_marginTop="12dp"
                        android:backgroundTint="#F4F4F5"
                        android:text="IMPORT .AX / .JSON / .SH PLUGIN FILE"
                        android:textColor="#07070A"
                        android:textSize="11sp"
                        android:textStyle="bold" />

                    <EditText
                        android:id="@+id/etPluginName"
                        android:layout_width="match_parent"
                        android:layout_height="wrap_content"
                        android:layout_marginTop="10dp"
                        android:background="#0A0B0F"
                        android:hint="Plugin Name (e.g. AX 120 FPS Boost)"
                        android:padding="10dp"
                        android:textColor="#F4F4F5"
                        android:textColorHint="#71717A"
                        android:textSize="12sp" />

                    <EditText
                        android:id="@+id/etPluginCommands"
                        android:layout_width="match_parent"
                        android:layout_height="96dp"
                        android:layout_marginTop="8dp"
                        android:background="#0A0B0F"
                        android:fontFamily="monospace"
                        android:gravity="top|start"
                        android:hint="Paste AX shell commands or JSON here..."
                        android:padding="10dp"
                        android:textColor="#F4F4F5"
                        android:textColorHint="#71717A"
                        android:textSize="11sp" />

                    <Button
                        android:id="@+id/btnAddAxPlugin"
                        android:layout_width="match_parent"
                        android:layout_height="44dp"
                        android:layout_marginTop="10dp"
                        android:backgroundTint="#FF2E4C"
                        android:text="ADD SAFE AX PLUGIN"
                        android:textColor="#FFFFFF"
                        android:textSize="11sp"
                        android:textStyle="bold" />
                </LinearLayout>

                <LinearLayout
                    android:id="@+id/llPluginList"
                    android:layout_width="match_parent"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="14dp"
                    android:background="#111217"
                    android:orientation="vertical"
                    android:padding="14dp" />
            </LinearLayout>
        </FrameLayout>
    </ScrollView>

    <!-- Bottom 5-Tab Bar -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="54dp"
        android:background="#111217"
        android:orientation="horizontal">

        <TextView
            android:id="@+id/navEngine"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:gravity="center"
            android:text="ENGINE"
            android:textColor="#FF2E4C"
            android:textSize="10sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/navSens"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:gravity="center"
            android:text="SENS"
            android:textColor="#A1A1AA"
            android:textSize="10sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/navHud"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:gravity="center"
            android:text="HUD"
            android:textColor="#A1A1AA"
            android:textSize="10sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/navLag"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:gravity="center"
            android:text="ZERO-LAG"
            android:textColor="#A1A1AA"
            android:textSize="10sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/navPlugins"
            android:layout_width="0dp"
            android:layout_height="match_parent"
            android:layout_weight="1"
            android:gravity="center"
            android:text="PLUGINS"
            android:textColor="#A1A1AA"
            android:textSize="10sp"
            android:textStyle="bold" />
    </LinearLayout>
</LinearLayout>
`,
  },
  {
    path: 'app/src/main/res/layout/layout_julius_hud.xml',
    label: 'res/layout/layout_julius_hud.xml',
    language: 'xml',
    summary: 'Game Turbo rounded side FPS pill + swipe-to-open Game Space Deck with Prime Pro, Hybrid Gun, 144Hz Spoof, 0.50x GPU scale & Multi-Combo.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content">

    <TextView
        android:id="@+id/tvEdgePill"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:background="#E60B0C10"
        android:fontFamily="monospace"
        android:gravity="center"
        android:paddingLeft="10dp"
        android:paddingTop="10dp"
        android:paddingRight="8dp"
        android:paddingBottom="10dp"
        android:text="⚡ JX\\n60 FPS · 24ms"
        android:textColor="#FF2E4C"
        android:textSize="10sp"
        android:textStyle="bold" />

    <LinearLayout
        android:id="@+id/panelGameSpace"
        android:layout_width="256dp"
        android:layout_height="wrap_content"
        android:background="#F20B0C10"
        android:orientation="vertical"
        android:padding="12dp"
        android:visibility="gone">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:gravity="center_vertical"
            android:orientation="horizontal">

            <TextView
                android:id="@+id/tvHudFps"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_weight="1"
                android:fontFamily="monospace"
                android:text="JULIUS X | 60 FPS"
                android:textColor="#FF2E4C"
                android:textSize="11sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/btnDeckPowerOff"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginEnd="6dp"
                android:background="#33FF2E4C"
                android:paddingLeft="7dp"
                android:paddingTop="4dp"
                android:paddingRight="7dp"
                android:paddingBottom="4dp"
                android:text="OFF"
                android:textColor="#FF2E4C"
                android:textSize="10sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/btnCollapseDeck"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:background="#181A22"
                android:paddingLeft="8dp"
                android:paddingTop="4dp"
                android:paddingRight="8dp"
                android:paddingBottom="4dp"
                android:text="HIDE ▸"
                android:textColor="#F4F4F5"
                android:textSize="10sp"
                android:textStyle="bold" />
        </LinearLayout>

        <TextView
            android:id="@+id/tvHudHealth"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:fontFamily="monospace"
            android:text="RAM: 68% Free | 34.0°C"
            android:textColor="#A1A1AA"
            android:textSize="11sp" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:orientation="horizontal">

            <Button android:id="@+id/btnModeEco" android:layout_width="0dp" android:layout_height="32dp" android:layout_marginEnd="3dp" android:layout_weight="1" android:padding="0dp" android:text="ECO" android:textSize="10sp" />
            <Button android:id="@+id/btnModeBal" android:layout_width="0dp" android:layout_height="32dp" android:layout_marginEnd="3dp" android:layout_weight="1" android:padding="0dp" android:text="BAL" android:textSize="10sp" />
            <Button android:id="@+id/btnModeRise" android:layout_width="0dp" android:layout_height="32dp" android:layout_marginEnd="3dp" android:layout_weight="1" android:padding="0dp" android:text="RISE" android:textSize="10sp" />
            <Button android:id="@+id/btnModeWild" android:layout_width="0dp" android:layout_height="32dp" android:layout_weight="1" android:padding="0dp" android:text="WILD" android:textSize="10sp" android:textStyle="bold" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:orientation="horizontal">

            <Button android:id="@+id/btnDeckFpsExpander" android:layout_width="0dp" android:layout_height="30dp" android:layout_marginEnd="3dp" android:layout_weight="1" android:padding="0dp" android:text="60-&gt;90" android:textSize="9sp" android:textStyle="bold" />
            <Button android:id="@+id/btnDeckTouchBoost" android:layout_width="0dp" android:layout_height="30dp" android:layout_marginEnd="3dp" android:layout_weight="1" android:padding="0dp" android:text="240Hz" android:textSize="9sp" android:textStyle="bold" />
            <Button android:id="@+id/btnDeckZone" android:layout_width="0dp" android:layout_height="30dp" android:layout_weight="1" android:padding="0dp" android:text="AIM:HEAD" android:textSize="9sp" android:textStyle="bold" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:orientation="horizontal">

            <Button android:id="@+id/btnDeckHybrid" android:layout_width="0dp" android:layout_height="32dp" android:layout_marginEnd="3dp" android:layout_weight="1" android:padding="0dp" android:text="HYBRID" android:textSize="9sp" android:textStyle="bold" />
            <Button android:id="@+id/btnDeckOneTap" android:layout_width="0dp" android:layout_height="32dp" android:layout_marginEnd="3dp" android:layout_weight="1" android:padding="0dp" android:text="1-TAP" android:textSize="9sp" />
            <Button android:id="@+id/btnDeckSmg" android:layout_width="0dp" android:layout_height="32dp" android:layout_weight="1" android:padding="0dp" android:text="SMG" android:textSize="9sp" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:orientation="horizontal">

            <Button android:id="@+id/btnDeckPrimePro" android:layout_width="0dp" android:layout_height="30dp" android:layout_marginEnd="3dp" android:layout_weight="1" android:backgroundTint="#181A22" android:padding="0dp" android:text="PRIME" android:textColor="#F4F4F5" android:textSize="9sp" android:textStyle="bold" />
            <Button android:id="@+id/btnDeckSpoof" android:layout_width="0dp" android:layout_height="30dp" android:layout_marginEnd="3dp" android:layout_weight="1" android:padding="0dp" android:text="SPOOF:OFF" android:textSize="9sp" android:textStyle="bold" />
            <Button android:id="@+id/btnDeckCombo" android:layout_width="0dp" android:layout_height="30dp" android:layout_weight="1" android:padding="0dp" android:text="COMBO:OFF" android:textSize="9sp" android:textStyle="bold" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:orientation="horizontal">

            <Button android:id="@+id/btnDeckGpuScale" android:layout_width="0dp" android:layout_height="30dp" android:layout_marginEnd="3dp" android:layout_weight="1" android:padding="0dp" android:text="GPU:0.50x" android:textSize="9sp" android:textStyle="bold" />
            <Button android:id="@+id/btnDeckZeroLag" android:layout_width="0dp" android:layout_height="30dp" android:layout_weight="1" android:backgroundTint="#10B981" android:padding="0dp" android:text="0-LAG PC" android:textColor="#07070A" android:textSize="9sp" android:textStyle="bold" />
        </LinearLayout>

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:text="Head-Drag Macro"
            android:textColor="#A1A1AA"
            android:textSize="10sp" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="3dp"
            android:orientation="horizontal">

            <Button android:id="@+id/btnDeckMacroOff" android:layout_width="0dp" android:layout_height="30dp" android:layout_marginEnd="3dp" android:layout_weight="1" android:padding="0dp" android:text="OFF" android:textSize="9sp" />
            <Button android:id="@+id/btnDeckMacroPro" android:layout_width="0dp" android:layout_height="30dp" android:layout_marginEnd="3dp" android:layout_weight="1" android:padding="0dp" android:text="PRO" android:textSize="9sp" />
            <Button android:id="@+id/btnDeckMacroMax" android:layout_width="0dp" android:layout_height="30dp" android:layout_weight="1" android:padding="0dp" android:text="MAX" android:textSize="9sp" android:textStyle="bold" />
        </LinearLayout>

        <TextView
            android:id="@+id/tvHudCoachNote"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:background="#07070A"
            android:fontFamily="monospace"
            android:padding="6dp"
            android:text="Coach: Tap Body/Over if shots miss"
            android:textColor="#F59E0B"
            android:textSize="9sp" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:orientation="horizontal">

            <Button android:id="@+id/btnHudHitBody" android:layout_width="0dp" android:layout_height="28dp" android:layout_marginEnd="3dp" android:layout_weight="1" android:backgroundTint="#F59E0B" android:padding="0dp" android:text="HIT BODY" android:textColor="#07070A" android:textSize="9sp" android:textStyle="bold" />
            <Button android:id="@+id/btnHudOverHead" android:layout_width="0dp" android:layout_height="28dp" android:layout_marginEnd="3dp" android:layout_weight="1" android:backgroundTint="#181A22" android:padding="0dp" android:text="OVER" android:textColor="#F4F4F5" android:textSize="9sp" />
            <Button android:id="@+id/btnHudHitHead" android:layout_width="0dp" android:layout_height="28dp" android:layout_weight="1" android:backgroundTint="#10B981" android:padding="0dp" android:text="HEAD" android:textColor="#07070A" android:textSize="9sp" android:textStyle="bold" />
        </LinearLayout>

        <Switch
            android:id="@+id/switchHorizonGuide"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:text="Horizon + Circle Crosshair"
            android:textColor="#F4F4F5"
            android:textSize="11sp" />

        <Switch
            android:id="@+id/switchDndMode"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:text="Game DND (Mute Alerts)"
            android:textColor="#F4F4F5"
            android:textSize="11sp" />

        <Switch
            android:id="@+id/switchDisplayClarityHud"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:text="Display Clarity (Max Bright)"
            android:textColor="#F4F4F5"
            android:textSize="11sp" />

        <Button
            android:id="@+id/btnInstantClean"
            android:layout_width="match_parent"
            android:layout_height="36dp"
            android:layout_marginTop="8dp"
            android:backgroundTint="#FF2E4C"
            android:text="ONE-TAP RAM &amp; PING CLEAN"
            android:textColor="#FFFFFF"
            android:textSize="10sp"
            android:textStyle="bold" />
    </LinearLayout>
</FrameLayout>
`,
  },
  {
    path: 'app/src/main/res/layout/layout_macro_trigger.xml',
    label: 'res/layout/layout_macro_trigger.xml',
    language: 'xml',
    summary: 'Floating draggable RedMagic-style AI Trigger button positioned over the in-game fire button.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content">

    <TextView
        android:id="@+id/btnFloatingMacro"
        android:layout_width="56dp"
        android:layout_height="56dp"
        android:background="#CCFF2E4C"
        android:fontFamily="monospace"
        android:gravity="center"
        android:text="AI\\nTRIG"
        android:textColor="#FFFFFF"
        android:textSize="10sp"
        android:textStyle="bold" />
</FrameLayout>
`,
  },
  {
    path: 'app/src/main/res/xml/julius_macro_service.xml',
    label: 'res/xml/julius_macro_service.xml',
    language: 'xml',
    summary: 'Android AccessibilityService capability descriptor enabling system gesture dispatch.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagDefault"
    android:canPerformGestures="true"
    android:notificationTimeout="100" />
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_julius_x_logo.xml',
    label: 'res/drawable/ic_julius_x_logo.xml',
    language: 'xml',
    summary: 'Stealth obsidian & crimson Cyber-Engine calibration emblem vector drawable.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#0B0C10"
        android:pathData="M0,0h108v108h-108z" />
    <path
        android:strokeColor="#FF2E4C"
        android:strokeWidth="3"
        android:pathData="M54,12 A42,42 0 1,1 53.9,12 Z" />
    <path
        android:fillColor="#F4F4F5"
        android:pathData="M28,28 L42,28 L54,46 L66,28 L80,28 L61,54 L80,80 L66,80 L54,62 L42,80 L28,80 L47,54 Z" />
    <path
        android:fillColor="#FF2E4C"
        android:pathData="M50,50 L58,50 L58,58 L50,58 Z" />
</vector>
`,
  },
  {
    path: 'gradle.properties',
    label: 'gradle.properties',
    language: 'gradle',
    summary: 'JVM memory flags and AndroidX configuration.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    path: 'app/proguard-rules.pro',
    label: 'proguard-rules.pro',
    language: 'gradle',
    summary: 'ProGuard keep rules for Shizuku AIDL and Android components.',
    content: `-keep class rikka.shizuku.** { *; }
-dontwarn rikka.shizuku.**
`,
  },
  {
    path: '.github/workflows/build-apk.yml',
    label: '.github/workflows/build-apk.yml',
    language: 'gradle',
    summary: 'GitHub Actions workflow compiling app-debug.apk automatically in the cloud.',
    content: `name: Build JULIUS X APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'
      - name: Accept Android SDK Licenses & Setup API 34
        run: |
          SDK_DIR="$ANDROID_HOME"
          if [ -z "$SDK_DIR" ]; then SDK_DIR="/usr/local/lib/android/sdk"; fi
          SDKMGR=$(find "$SDK_DIR/cmdline-tools" -name sdkmanager -type f | head -n 1)
          if [ -n "$SDKMGR" ]; then
            yes | "$SDKMGR" --licenses > /dev/null 2>&1 || true
            "$SDKMGR" "platforms;android-34" "build-tools;34.0.0" || true
          fi
      - name: Unpack Project ZIP (if uploaded as .zip)
        run: |
          if [ ! -f build.gradle.kts ]; then
            for z in *.zip; do
              [ -f "$z" ] && unzip -o "$z"
            done
          fi
      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v3
        with:
          gradle-version: '8.6'
      - name: Build Debug APK
        run: gradle assembleDebug
      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: julius-x-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
`,
  },
];
