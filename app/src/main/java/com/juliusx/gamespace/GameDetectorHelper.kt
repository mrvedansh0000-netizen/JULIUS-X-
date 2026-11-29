package com.juliusx.gamespace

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
            val stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, time - 5000, time)
            stats?.maxByOrNull { it.lastTimeUsed }?.packageName
        } catch (e: Exception) {
            null
        }
    }
}
