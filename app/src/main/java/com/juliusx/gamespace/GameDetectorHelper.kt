package com.juliusx.gamespace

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
