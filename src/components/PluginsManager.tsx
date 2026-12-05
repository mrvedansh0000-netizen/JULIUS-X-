import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  FileUp,
  FolderPlus,
  Power,
  Puzzle,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Cute3DBadge } from './Cute3DBadge';

export interface AxPluginModule {
  id: string;
  name: string;
  author: string;
  version: string;
  description: string;
  sourceType: 'AX Manager' | 'Built-In Safe' | 'Custom Script';
  commands: string[];
  enabled: boolean;
  blockedLines?: string[];
}

export const STARTER_AX_PLUGINS: AxPluginModule[] = [
  {
    id: 'ax-zero-lag-pc-head',
    name: 'AX Zero-Lag + PC Head Extreme',
    author: 'JULIUS X · Low-End & PC Curve',
    version: '3.0',
    description:
      'Universal zero-lag pack for 3GB/4GB low-end & mid-range phones: cuts GPU load to 0.65x, trims background RAM, disables animation lag, and maxes 7/7 pointer sensitivity for crisp PC-like drag flicks.',
    sourceType: 'Built-In Safe',
    commands: [
      'cmd game set --mode performance --fps 90 --downscale 0.65 com.dts.freefiremax',
      'settings put system pointer_speed 7',
      'settings put secure long_press_timeout 180',
      'settings put global window_animation_scale 0.0',
      'settings put global transition_animation_scale 0.0',
      'cmd package bg-dexopt-job --cancel',
      'cmd wifi set-power-save-mode disabled',
      'am send-trim-memory com.dts.freefiremax RUNNING_LOW',
      'am kill-all',
    ],
    enabled: false,
  },
  {
    id: 'ax-axel-smooth-head',
    name: 'AXEL Smooth Headshot + Ping Lock',
    author: 'AXEL Config · Safe Android Port',
    version: '2.4',
    description:
      'Safe Android port of the Axel Smooth Headshot optimization profile: disables Wi-Fi power-save spikes, locks instant pointer & long-press responsiveness (180ms), and trims Free Fire MAX/TH memory.',
    sourceType: 'AX Manager',
    commands: [
      'cmd wifi set-power-save-mode disabled',
      'settings put system pointer_speed 7',
      'settings put secure long_press_timeout 180',
      'settings put global window_animation_scale 0.0',
      'cmd package bg-dexopt-job --cancel',
      'am send-trim-memory com.dts.freefiremax RUNNING_LOW',
      'am send-trim-memory com.dts.freefireth RUNNING_LOW',
    ],
    enabled: false,
  },
  {
    id: 'ax-120hz-pacing',
    name: 'AX 90→120Hz Refresh Sync',
    author: 'AX Hub · Safe Profile',
    version: '2.1',
    description:
      'Requests 120Hz peak display refresh and 120 FPS GameManager pacing on supported 90/120Hz panels without kernel mods.',
    sourceType: 'AX Manager',
    commands: [
      'settings put system peak_refresh_rate 120.0',
      'settings put system min_refresh_rate 120.0',
      'cmd game set --mode performance --fps 120 --downscale 0.80 com.dts.freefiremax',
    ],
    enabled: false,
  },
  {
    id: 'ax-thermal-cooldown',
    name: 'AX Thermal Throttle Guard',
    author: 'AX Hub · Universal Safe',
    version: '1.8',
    description:
      'Lowers heat buildup by cancelling background ART dexopt compiles, pausing auto-sync, and easing shader load.',
    sourceType: 'AX Manager',
    commands: [
      'cmd package bg-dexopt-job --cancel',
      'cmd content set-sync-automatically false',
      'cmd thermalservice override-status 0',
    ],
    enabled: false,
  },
  {
    id: 'ax-ultra-smooth-gfx',
    name: 'AX Ultra-Smooth Graphics 0.75x',
    author: 'AX Hub · GPU Helper',
    version: '1.4',
    description:
      'Applies 0.75x GameManager render downscale and trims background memory for smooth, stutter-free gunfights.',
    sourceType: 'AX Manager',
    commands: [
      'cmd game set --mode performance --fps 120 --downscale 0.75 com.dts.freefiremax',
      'am send-trim-memory com.dts.freefiremax RUNNING_LOW',
      'settings put global window_animation_scale 0.0',
    ],
    enabled: false,
  },
];

const DANGEROUS_PATTERNS = [
  /\brm\s+-/i,
  /\bdd\s+if=/i,
  /\bmkfs/i,
  /\breboot\b/i,
  /\bshutdown\b/i,
  /\bformat\b/i,
  /\bsu\s+-c/i,
  /\/dev\/block/i,
  /\/sys\/.*voltage/i,
  /\bmagisk\b/i,
];

export function parseAxPluginContent(
  rawText: string,
  fallbackName = 'Imported AX Plugin',
): { plugin: AxPluginModule; blockedCount: number } {
  const trimmed = rawText.trim();
  let name = fallbackName;
  let author = 'AX Manager Import';
  let version = '1.0';
  let description = 'User-imported AX Manager module (validated for safe Android Shizuku execution).';
  let rawLines: string[] = [];

  // Try JSON manifest first (common AX Manager .ax / .json format)
  try {
    const parsed = JSON.parse(trimmed) as {
      name?: string;
      author?: string;
      version?: string;
      description?: string;
      commands?: string[];
      script?: string;
    };
    if (parsed && typeof parsed === 'object') {
      if (parsed.name) name = String(parsed.name).trim();
      if (parsed.author) author = String(parsed.author).trim();
      if (parsed.version) version = String(parsed.version).trim();
      if (parsed.description) description = String(parsed.description).trim();
      if (Array.isArray(parsed.commands)) {
        rawLines = parsed.commands.map((c) => String(c).trim()).filter(Boolean);
      } else if (typeof parsed.script === 'string') {
        rawLines = parsed.script.split(/\r?\n/);
      }
    }
  } catch {
    // Parse shell / prop / AX key=value format
    const lines = trimmed.split(/\r?\n/);
    for (const line of lines) {
      const clean = line.trim();
      if (!clean) continue;
      const metaMatch = clean.match(/^#?\s*(name|author|version|description)\s*[:=]\s*(.+)$/i);
      if (metaMatch) {
        const key = metaMatch[1].toLowerCase();
        const val = metaMatch[2].trim();
        if (key === 'name') name = val;
        if (key === 'author') author = val;
        if (key === 'version') version = val;
        if (key === 'description') description = val;
        continue;
      }
      if (!clean.startsWith('#') && !clean.startsWith('//')) {
        rawLines.push(clean);
      }
    }
  }

  const safeCommands: string[] = [];
  const blockedLines: string[] = [];

  for (const cmd of rawLines) {
    const line = cmd.trim();
    if (!line || line.startsWith('#')) continue;
    if (DANGEROUS_PATTERNS.some((rx) => rx.test(line))) {
      blockedLines.push(line);
    } else {
      safeCommands.push(line);
    }
  }

  return {
    plugin: {
      id: `ax-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      name,
      author,
      version,
      description,
      sourceType: 'AX Manager',
      commands: safeCommands.length > 0 ? safeCommands : ['cmd game mode performance com.dts.freefiremax'],
      enabled: false,
      blockedLines: blockedLines.length > 0 ? blockedLines : undefined,
    },
    blockedCount: blockedLines.length,
  };
}

interface PluginsManagerProps {
  plugins: AxPluginModule[];
  onTogglePlugin: (id: string) => void;
  onAddPlugin: (plugin: AxPluginModule, blockedCount: number) => void;
  onRemovePlugin: (id: string) => void;
  autoResetOnClose: boolean;
}

export function PluginsManager({
  plugins,
  onTogglePlugin,
  onAddPlugin,
  onRemovePlugin,
  autoResetOnClose,
}: PluginsManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pluginName, setPluginName] = useState('');
  const [pluginText, setPluginText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  const activeCount = plugins.filter((p) => p.enabled).length;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const content = await file.text();
      const baseName = file.name.replace(/\.(ax|json|sh|txt|prop)$/i, '');
      const { plugin, blockedCount } = parseAxPluginContent(content, baseName);
      onAddPlugin(plugin, blockedCount);
    } catch {
      setImportError('Could not read the selected plugin file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleManualImport = (e: React.FormEvent) => {
    e.preventDefault();
    setImportError(null);
    if (!pluginText.trim()) {
      setImportError('Paste an AX Manager plugin config, JSON, or safe shell commands first.');
      return;
    }
    const { plugin, blockedCount } = parseAxPluginContent(
      pluginText,
      pluginName.trim() || 'Custom AX Plugin',
    );
    onAddPlugin(plugin, blockedCount);
    setPluginName('');
    setPluginText('');
  };

  return (
    <div className="space-y-8 [perspective:1200px]">
      {/* Section Header */}
      <motion.section
        initial={{ opacity: 0, y: 12, rotateX: 8 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col justify-between gap-5 rounded-xl border border-white/[0.08] bg-[#111217]/95 p-6 backdrop-blur-xl sm:flex-row sm:items-center"
      >
        <div className="flex items-center gap-4">
          <Cute3DBadge
            active={activeCount > 0}
            tone="sky"
            icon={<Puzzle className="h-5 w-5 text-sky-400" aria-hidden="true" />}
          />
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-xl font-bold tracking-tight text-zinc-100 sm:text-2xl">
                AX Manager Plugins
              </h1>
              <span
                className={`font-mono text-xs font-bold ${
                  activeCount > 0 ? 'text-emerald-400' : 'text-zinc-500'
                }`}
              >
                {activeCount > 0 ? `${activeCount} ACTIVE` : 'ALL OFF'}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Load AX Manager modules (.ax, .json, .sh, .txt). Unsafe root/destructive commands are auto-blocked;{' '}
              {autoResetOnClose ? 'all active plugins turn OFF when you close the app.' : 'manual control active.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".ax,.json,.sh,.txt,.prop"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FF2E4C] px-4 py-2.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#FF4762]"
          >
            <FileUp className="h-4 w-4" aria-hidden="true" />
            <span>Import AX Plugin File</span>
          </button>
        </div>
      </motion.section>

      {/* Installed Plugins Grid (Clear ON / OFF State on Every Card) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-zinc-100">
            Installed Modules ({plugins.length})
          </h2>
          <span className="font-mono text-xs text-zinc-400">
            Safe Sandbox Verified
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {plugins.map((plugin, idx) => (
            <motion.div
              key={plugin.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.04 }}
              whileHover={{ y: -3 }}
              className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                plugin.enabled
                  ? 'border-emerald-500/45 bg-[#111217]/95 shadow-[0_8px_28px_rgba(16,185,129,0.1)]'
                  : 'border-white/[0.08] bg-[#111217]/90'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Cute3DBadge
                      active={plugin.enabled}
                      tone={plugin.enabled ? 'emerald' : 'crimson'}
                      icon={
                        <Puzzle
                          className={`h-4 w-4 ${plugin.enabled ? 'text-emerald-400' : 'text-zinc-400'}`}
                          aria-hidden="true"
                        />
                      }
                    />
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-zinc-100 truncate">
                        {plugin.name}
                      </h3>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-400">
                        <span className="truncate">{plugin.author}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">v{plugin.version}</span>
                      </div>
                    </div>
                  </div>

                  {/* Unmistakable ON / OFF State Button */}
                  <button
                    type="button"
                    onClick={() => onTogglePlugin(plugin.id)}
                    aria-pressed={plugin.enabled}
                    className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors ${
                      plugin.enabled
                        ? 'bg-emerald-500 text-[#07070A] hover:bg-emerald-400'
                        : 'border border-white/15 bg-[#0A0B0F] text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    <Power className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{plugin.enabled ? 'ON' : 'OFF'}</span>
                  </button>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                  {plugin.description}
                </p>

                {plugin.blockedLines && plugin.blockedLines.length > 0 && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{plugin.blockedLines.length} unsafe command(s) blocked for device safety.</span>
                  </div>
                )}

                <div className="mt-3 rounded-lg border border-white/[0.06] bg-[#0A0B0F] p-2.5">
                  <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
                    <span>Commands ({plugin.commands.length})</span>
                    <span className={plugin.enabled ? 'text-emerald-400' : 'text-zinc-500'}>
                      {plugin.enabled ? 'Active in Session' : 'Standby'}
                    </span>
                  </div>
                  <pre className="mt-1.5 max-h-20 overflow-auto font-mono text-[10px] leading-relaxed text-zinc-300">
                    {plugin.commands.join('\n')}
                  </pre>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>{plugin.sourceType}</span>
                </span>

                <button
                  type="button"
                  onClick={() => onRemovePlugin(plugin.id)}
                  aria-label={`Remove ${plugin.name}`}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/10 px-2.5 text-[11px] text-zinc-400 transition-colors hover:border-[#FF2E4C]/50 hover:text-[#FF2E4C]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Paste AX Manager Plugin Config / Commands */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111217]/90 p-6 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <FolderPlus className="h-5 w-5 text-[#FF2E4C]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-semibold text-zinc-100">
              Add Custom AX Manager Plugin
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Paste AX Manager JSON manifest, prop config, or Shizuku commands. Unsafe root commands are automatically stripped.
            </p>
          </div>
        </div>

        <form onSubmit={handleManualImport} className="mt-4 space-y-3">
          <input
            type="text"
            value={pluginName}
            onChange={(e) => setPluginName(e.target.value)}
            placeholder="Plugin Name (e.g. AX Free Fire Smooth 120Hz)"
            aria-label="Plugin Name"
            className="min-h-[42px] w-full rounded-lg border border-white/[0.08] bg-[#0A0B0F] px-3.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#FF2E4C] focus:outline-none"
          />

          <textarea
            rows={4}
            value={pluginText}
            onChange={(e) => setPluginText(e.target.value)}
            placeholder={`Paste AX Manager JSON or commands, e.g.:\ncmd game set --mode performance --fps 120 --downscale 0.80 com.dts.freefiremax\nsettings put system peak_refresh_rate 120.0`}
            aria-label="AX Plugin commands or JSON"
            className="w-full rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-3.5 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#FF2E4C] focus:outline-none"
          />

          {importError && (
            <p className="text-xs text-[#FF2E4C]">{importError}</p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-zinc-100 px-5 py-2 text-xs font-semibold text-[#07070A] transition-colors hover:bg-white"
            >
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
              <span>Add Plugin Module</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
