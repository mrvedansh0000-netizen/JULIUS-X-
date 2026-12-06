package com.juliusx.gamespace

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
            "cmd game set --mode performance --fps $fps --downscale $cleanScale $pkg",
            "settings put system peak_refresh_rate ${fps}.0",
            "settings put system pointer_speed ${if (touchHz >= 360) 7 else 5}",
            "settings put secure long_press_timeout ${if (touchHz >= 360) 170 else 210}",
            "settings put global window_animation_scale 0.0",
            "settings put global transition_animation_scale 0.0"
        )
        if (pingLock) {
            cmds.add("cmd wifi set-power-save-mode disabled")
            cmds.add("dumpsys deviceidle whitelist +$pkg")
            cmds.add("am set-standby-bucket $pkg active")
        }
        if (thermalGuard) {
            cmds.add("cmd package bg-dexopt-job --cancel")
            cmds.add("cmd content set-sync-automatically false")
        }
        cmds.add("am send-trim-memory $pkg RUNNING_LOW")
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
                        id = obj.optString("id", "ax-$i"),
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
            id = "ax-${System.currentTimeMillis()}",
            name = name,
            description = if (blockedCount > 0) "$desc ($blockedCount unsafe lines skipped)" else desc,
            commands = safeCmds,
            enabled = false
        )
        return plugin to if (blockedCount > 0) {
            "Loaded safely ($blockedCount unsafe/ping-spike command(s) filtered out)."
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
