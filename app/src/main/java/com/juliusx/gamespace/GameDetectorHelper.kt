package com.juliusx.gamespace

import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager

object GameDetectorHelper {

    fun getInstalledGames(context: Context): List<String> {
        val pm = context.packageManager
        val apps = pm.getInstalledApplications(PackageManager.GET_META_DATA)
        val gamePackages = mutableListOf<String>()
        for (app in apps) {
            if (app.category == ApplicationInfo.CATEGORY_GAME) {
                gamePackages.add(app.packageName)
            }
        }
        return gamePackages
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
