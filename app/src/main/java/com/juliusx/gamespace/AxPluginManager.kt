package com.juliusx.gamespace

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

data class AxPlugin(
    val id: String,
    val name: String,
    val description: String,
    val commands: List<String>,
    val enabled: Boolean
)

object AxPluginManager {

    private val UNSAFE_PATTERNS = listOf(
        "rm -", "rm/", "dd if=", "mkfs", "reboot", "shutdown",
        "format ", "su -c", "/dev/block", "voltage", "magisk", "chmod 777 /"
    )

    private val STARTER_PLUGINS = listOf(
        AxPlugin(
            id = "ax-zero-lag-pc-head",
            name = "AX Zero-Lag + PC Head Extreme",
            description = "0.65x GPU downscale, 360Hz touch snap, zero window anims & deep RAM trim for low-end zero-lag.",
            commands = listOf(
                "cmd game set --mode performance --fps 60 --downscale 0.65 com.dts.freefiremax",
                "settings put system pointer_speed 7",
                "settings put secure long_press_timeout 180",
                "settings put global window_animation_scale 0.0",
                "settings put global transition_animation_scale 0.0",
                "cmd package bg-dexopt-job --cancel",
                "am send-trim-memory com.dts.freefiremax RUNNING_LOW",
                "am kill-all"
            ),
            enabled = false
        ),
        AxPlugin(
            id = "ax-axel-smooth-head",
            name = "AXEL Smooth Headshot + Ping Lock",
            description = "Safe Android port of Smooth by AXEL: Wi-Fi power-save lock, instant 180ms touch snap, 0.0x window lag & Free Fire RAM trim.",
            commands = listOf(
                "cmd wifi set-power-save-mode disabled",
                "settings put system pointer_speed 7",
                "settings put secure long_press_timeout 180",
                "settings put global window_animation_scale 0.0",
                "cmd package bg-dexopt-job --cancel",
                "am send-trim-memory com.dts.freefiremax RUNNING_LOW",
                "am send-trim-memory com.dts.freefireth RUNNING_LOW"
            ),
            enabled = false
        ),
        AxPlugin(
            id = "ax-120hz-sync",
            name = "AX 90->120Hz Refresh Sync",
            description = "Pushes 90Hz/120Hz capable displays to 120Hz refresh target safely.",
            commands = listOf(
                "settings put system peak_refresh_rate 120.0",
                "settings put system min_refresh_rate 120.0"
            ),
            enabled = false
        ),
        AxPlugin(
            id = "ax-thermal-cool",
            name = "AX Thermal Throttle Guard",
            description = "Halts background dexopt & auto-sync to prevent SoC heat spikes.",
            commands = listOf(
                "cmd package bg-dexopt-job --cancel",
                "cmd content set-sync-automatically false",
                "cmd power set-fixed-performance-mode-enabled false"
            ),
            enabled = false
        ),
        AxPlugin(
            id = "ax-smooth-tex",
            name = "AX Ultra-Smooth Graphics 0.75x",
            description = "0.75x frame scaling + 0.0x animations for steady high FPS.",
            commands = listOf(
                "cmd game set --mode performance --fps 120 --downscale 0.75 com.dts.freefiremax",
                "settings put global window_animation_scale 0.0",
                "settings put global transition_animation_scale 0.0"
            ),
            enabled = false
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
                        enabled = obj.optBoolean("enabled", false)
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
            val cmds = JSONArray()
            p.commands.forEach { cmds.put(it) }
            obj.put("commands", cmds)
            arr.put(obj)
        }
        EnginePrefs.setPluginsJson(context, arr.toString())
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
            return null to "Blocked unsafe root/destructive commands for device protection."
        }

        val plugin = AxPlugin(
            id = "ax-${System.currentTimeMillis()}",
            name = name,
            description = if (blockedCount > 0) "$desc ($blockedCount unsafe lines skipped)" else desc,
            commands = safeCmds,
            enabled = false
        )
        return plugin to if (blockedCount > 0) {
            "Loaded safely ($blockedCount unsafe command(s) filtered out)."
        } else {
            "AX Plugin added! Tap ON to activate."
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
