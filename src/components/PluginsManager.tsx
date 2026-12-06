import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ChevronDown,
  FileUp,
  FolderPlus,
  Power,
  Puzzle,
  ShieldCheck,
  Sliders,
  Trash2,
} from 'lucide-react';
import { Cute3DBadge } from './Cute3DBadge';

export interface AxPluginSettings {
  renderScale: number;
  targetFps: number;
  touchHz: number;
  pingLock: boolean;
  thermalGuard: boolean;
  zeroWindowAnim: boolean;
  targetPkg: string;
}

export interface AxPluginModule {
  id: string;
  name: string;
  author: string;
  version: string;
  description: string;
  sourceType: 'AX Core Bundle' | 'AX Manager' | 'Custom Script';
  commands: string[];
  enabled: boolean;
  settings?: AxPluginSettings;
  blockedLines?: string[];
}

export function buildCommandsFromSettings(s: AxPluginSettings): string[] {
  const cmds: string[] = [
    `cmd game set --mode performance --fps ${s.targetFps} --downscale ${s.renderScale.toFixed(2)} ${s.targetPkg}`,
    `settings put system peak_refresh_rate ${s.targetFps}.0`,
  ];
  if (s.targetFps >= 90) {
    cmds.push(`settings put system min_refresh_rate ${Math.min(120, s.targetFps)}.0`);
  }
  const pointerSpeed = s.touchHz >= 360 ? 7 : s.touchHz >= 240 ? 5 : 2;
  const longPressMs = s.touchHz >= 360 ? 180 : s.touchHz >= 240 ? 220 : 300;
  cmds.push(`settings put system pointer_speed ${pointerSpeed}`);
  cmds.push(`settings put secure long_press_timeout ${longPressMs}`);
  if (s.zeroWindowAnim) {
    cmds.push('settings put global window_animation_scale 0.0');
    cmds.push('settings put global transition_animation_scale 0.0');
  }
  if (s.pingLock) {
    cmds.push('cmd wifi set-power-save-mode disabled');
    cmds.push(`am set-standby-bucket ${s.targetPkg} active`);
    cmds.push(`dumpsys deviceidle whitelist +${s.targetPkg}`);
  }
  if (s.thermalGuard) {
    cmds.push('cmd package bg-dexopt-job --cancel');
    cmds.push(`am send-trim-memory ${s.targetPkg} RUNNING_LOW`);
  }
  return cmds;
}

const DEFAULT_PRIME_SETTINGS: AxPluginSettings = {
  renderScale: 0.5,
  targetFps: 144,
  touchHz: 360,
  pingLock: true,
  thermalGuard: true,
  zeroWindowAnim: true,
  targetPkg: 'com.dts.freefiremax',
};

const DEFAULT_AXEL_SETTINGS: AxPluginSettings = {
  renderScale: 0.65,
  targetFps: 120,
  touchHz: 360,
  pingLock: true,
  thermalGuard: true,
  zeroWindowAnim: true,
  targetPkg: 'com.dts.freefiremax',
};

export const STARTER_AX_PLUGINS: AxPluginModule[] = [
  {
    id: 'ax-julius-prime-all-in-one',
    name: 'JULIUS X PRIME CORE · All-In-One',
    author: 'Nebula / AstraX Style · Merged Bundle',
    version: '8.0',
    description:
      'All essential optimizations merged into one configurable module: 0.50x–1.0x GPU low-res smoothness, 144Hz GameManager override, 360Hz touch snap, safe Wi-Fi ping lock & thermal guard.',
    sourceType: 'AX Core Bundle',
    settings: DEFAULT_PRIME_SETTINGS,
    commands: buildCommandsFromSettings(DEFAULT_PRIME_SETTINGS),
    enabled: false,
  },
  {
    id: 'ax-axel-smooth-head',
    name: 'AXEL Smooth Network + Touch Curve',
    author: 'AXEL Safe Port · Network & Drag',
    version: '3.0',
    description:
      'Safe Android port of the Axel Smooth profile: keeps Wi-Fi latency steady without killing network helpers, cuts animation delay to 0.0x, and tunes touch drag speed.',
    sourceType: 'AX Manager',
    settings: DEFAULT_AXEL_SETTINGS,
    commands: buildCommandsFromSettings(DEFAULT_AXEL_SETTINGS),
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
  /\bam\s+kill-all\b/i,
];

export function parseAxPluginContent(
  rawText: string,
  fallbackName = 'Imported AX Plugin',
): { plugin: AxPluginModule; blockedCount: number } {
  const trimmed = rawText.trim();
  let name = fallbackName;
  let author = 'AX Manager Import';
  let version = '1.0';
  let description =
    'Additional user-imported AX Manager module (validated for safe Android Shizuku execution without ping-breaking kills).';
  let rawLines: string[] = [];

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
      settings: { ...DEFAULT_AXEL_SETTINGS },
      commands:
        safeCommands.length > 0
          ? safeCommands
          : ['cmd game set --mode performance --fps 120 --downscale 0.65 com.dts.freefiremax'],
      enabled: false,
      blockedLines: blockedLines.length > 0 ? blockedLines : undefined,
    },
    blockedCount: blockedLines.length,
  };
}

interface PluginsManagerProps {
  plugins: AxPluginModule[];
  onTogglePlugin: (id: string) => void;
  onUpdatePluginSettings: (id: string, nextSettings: AxPluginSettings) => void;
  onAddPlugin: (plugin: AxPluginModule, blockedCount: number) => void;
  onRemovePlugin: (id: string) => void;
  autoResetOnClose: boolean;
}

export function PluginsManager({
  plugins,
  onTogglePlugin,
  onUpdatePluginSettings,
  onAddPlugin,
  onRemovePlugin,
  autoResetOnClose,
}: PluginsManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(plugins[0]?.id ?? null);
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
      setExpandedId(plugin.id);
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
      pluginName.trim() || 'Additional AX Plugin',
    );
    onAddPlugin(plugin, blockedCount);
    setExpandedId(plugin.id);
    setPluginName('');
    setPluginText('');
  };

  return (
    <div className="space-y-8 [perspective:1200px]">
      {/* Section Header */}
      <motion.section
        initial={{ opacity: 0, y: 12, rotateX: 6 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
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
                AX Interactive Plugin Studio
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
              All core optimizations merged into Nebula / AstraX-style interactive plugins — tap Open Config on any plugin to customize resolution scale, FPS ceiling, touch speed &amp; ping lock live.{' '}
              {autoResetOnClose ? 'Auto-resets on close.' : 'Manual reset active.'}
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
            <span>Add External AX Plugin</span>
          </button>
        </div>
      </motion.section>

      {/* Expandable Nebula/AstraX Style Interactive Plugin Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-zinc-100">
            Interactive Modules ({plugins.length})
          </h2>
          <span className="font-mono text-xs text-zinc-400">
            Tap Configure to open Nebula/AstraX settings drawer
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {plugins.map((plugin, idx) => {
            const isOpen = expandedId === plugin.id;
            const cfg = plugin.settings ?? DEFAULT_PRIME_SETTINGS;

            return (
              <motion.div
                key={plugin.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                  plugin.enabled
                    ? 'border-emerald-500/50 bg-[#111217]/95 shadow-[0_10px_32px_rgba(16,185,129,0.12)]'
                    : 'border-white/[0.09] bg-[#111217]/90'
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

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : plugin.id)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                          isOpen
                            ? 'border-[#FF2E4C]/60 bg-[#FF2E4C]/15 text-[#FF2E4C]'
                            : 'border-white/15 bg-[#0A0B0F] text-zinc-300 hover:border-white/30'
                        }`}
                      >
                        <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isOpen ? 'Close' : 'Open Config'}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onTogglePlugin(plugin.id)}
                        aria-pressed={plugin.enabled}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors ${
                          plugin.enabled
                            ? 'bg-emerald-500 text-[#07070A] hover:bg-emerald-400'
                            : 'border border-white/15 bg-[#0A0B0F] text-zinc-400 hover:text-zinc-100'
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{plugin.enabled ? 'ON' : 'OFF'}</span>
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-zinc-400">{plugin.description}</p>

                  {plugin.blockedLines && plugin.blockedLines.length > 0 && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {plugin.blockedLines.length} unsafe/ping-breaking command(s) stripped for safety.
                      </span>
                    </div>
                  )}

                  {/* Animated Nebula / AstraX Interactive Inside-Plugin Control Panel */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="config-drawer"
                        initial={{ opacity: 0, height: 0, scale: 0.98 }}
                        animate={{ opacity: 1, height: 'auto', scale: 1 }}
                        exit={{ opacity: 0, height: 0, scale: 0.98 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 space-y-3.5 rounded-xl border border-white/10 bg-[#0A0B0F] p-4">
                          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                            <span className="font-mono text-[11px] font-bold tracking-wide text-[#FF2E4C]">
                              INSIDE-PLUGIN PARAMETER TUNER
                            </span>
                            <span className="font-mono text-[10px] text-zinc-400">
                              {cfg.renderScale.toFixed(2)}x · {cfg.targetFps} FPS · {cfg.touchHz}Hz
                            </span>
                          </div>

                          {/* Resolution Scale Selector inside plugin */}
                          <div>
                            <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-zinc-300">
                              <span>Game Resolution Scale (Lag Killer)</span>
                              <span className="font-mono text-amber-300">
                                {cfg.renderScale.toFixed(2)}x
                              </span>
                            </div>
                            <div className="grid grid-cols-4 gap-1.5">
                              {[0.5, 0.65, 0.75, 1.0].map((val) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() =>
                                    onUpdatePluginSettings(plugin.id, { ...cfg, renderScale: val })
                                  }
                                  className={`min-h-[32px] rounded-lg font-mono text-[11px] font-bold transition-colors ${
                                    Math.abs(cfg.renderScale - val) < 0.03
                                      ? 'bg-amber-400 text-[#07070A]'
                                      : 'bg-[#16181F] text-zinc-400 hover:text-zinc-100'
                                  }`}
                                >
                                  {val.toFixed(2)}x
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Target FPS Override inside plugin */}
                          <div>
                            <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-zinc-300">
                              <span>FPS Override Ceiling (Incl. 144Hz)</span>
                              <span className="font-mono text-emerald-400">{cfg.targetFps} FPS</span>
                            </div>
                            <div className="grid grid-cols-4 gap-1.5">
                              {[60, 90, 120, 144].map((fpsVal) => (
                                <button
                                  key={fpsVal}
                                  type="button"
                                  onClick={() =>
                                    onUpdatePluginSettings(plugin.id, { ...cfg, targetFps: fpsVal })
                                  }
                                  className={`min-h-[32px] rounded-lg font-mono text-[11px] font-bold transition-colors ${
                                    cfg.targetFps === fpsVal
                                      ? 'bg-emerald-500 text-[#07070A]'
                                      : 'bg-[#16181F] text-zinc-400 hover:text-zinc-100'
                                  }`}
                                >
                                  {fpsVal} FPS
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Touch Rate + Package */}
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <div className="mb-1.5 text-[11px] font-medium text-zinc-300">
                                Touch Sample Boost
                              </div>
                              <div className="grid grid-cols-3 gap-1">
                                {[120, 240, 360].map((hzVal) => (
                                  <button
                                    key={hzVal}
                                    type="button"
                                    onClick={() =>
                                      onUpdatePluginSettings(plugin.id, { ...cfg, touchHz: hzVal })
                                    }
                                    className={`min-h-[30px] rounded-md font-mono text-[10px] font-bold transition-colors ${
                                      cfg.touchHz === hzVal
                                        ? 'bg-sky-500 text-[#07070A]'
                                        : 'bg-[#16181F] text-zinc-400 hover:text-zinc-100'
                                    }`}
                                  >
                                    {hzVal}Hz
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <div className="mb-1.5 text-[11px] font-medium text-zinc-300">
                                Target Game Package
                              </div>
                              <select
                                value={cfg.targetPkg}
                                onChange={(e) =>
                                  onUpdatePluginSettings(plugin.id, {
                                    ...cfg,
                                    targetPkg: e.target.value,
                                  })
                                }
                                className="min-h-[30px] w-full rounded-md border border-white/10 bg-[#16181F] px-2 font-mono text-[10px] text-zinc-100 focus:border-[#FF2E4C] focus:outline-none"
                              >
                                <option value="com.dts.freefiremax">com.dts.freefiremax</option>
                                <option value="com.dts.freefireindia">com.dts.freefireindia</option>
                                <option value="com.dts.freefireth">com.dts.freefireth</option>
                              </select>
                            </div>
                          </div>

                          {/* Ping Lock · Thermal Guard · Zero Anim switches */}
                          <div className="grid grid-cols-3 gap-1.5 pt-1">
                            {[
                              { key: 'pingLock' as const, label: 'Ping Lock' },
                              { key: 'thermalGuard' as const, label: 'Cool Guard' },
                              { key: 'zeroWindowAnim' as const, label: '0ms Anim' },
                            ].map((item) => {
                              const active = cfg[item.key];
                              return (
                                <button
                                  key={item.key}
                                  type="button"
                                  onClick={() =>
                                    onUpdatePluginSettings(plugin.id, {
                                      ...cfg,
                                      [item.key]: !active,
                                    })
                                  }
                                  className={`min-h-[32px] rounded-lg border px-2 text-[10px] font-bold transition-colors ${
                                    active
                                      ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                                      : 'border-white/10 bg-[#16181F] text-zinc-400'
                                  }`}
                                >
                                  {item.label}: {active ? 'ON' : 'OFF'}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Live Generated Shell Commands Preview */}
                  <div className="mt-3 rounded-lg border border-white/[0.06] bg-[#0A0B0F] p-2.5">
                    <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
                      <span>Shizuku Commands ({plugin.commands.length})</span>
                      <span className={plugin.enabled ? 'text-emerald-400' : 'text-zinc-500'}>
                        {plugin.enabled ? 'Active in Session' : 'Standby'}
                      </span>
                    </div>
                    <pre className="mt-1.5 max-h-24 overflow-auto font-mono text-[10px] leading-relaxed text-zinc-300">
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
            );
          })}
        </div>
      </section>

      {/* Paste Additional AX Manager Plugin Config / Commands */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111217]/90 p-6 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <FolderPlus className="h-5 w-5 text-[#FF2E4C]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-semibold text-zinc-100">
              Add Additional AX Plugin (Nebula / AstraX / Custom)
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Paste extra AX Manager JSON manifest, prop config, or Shizuku commands. Root &amp; ping-breaking commands are stripped automatically.
            </p>
          </div>
        </div>

        <form onSubmit={handleManualImport} className="mt-4 space-y-3">
          <input
            type="text"
            value={pluginName}
            onChange={(e) => setPluginName(e.target.value)}
            placeholder="Plugin Name (e.g. Nebula Extreme 0.50x + 144Hz)"
            aria-label="Plugin Name"
            className="min-h-[42px] w-full rounded-lg border border-white/[0.08] bg-[#0A0B0F] px-3.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#FF2E4C] focus:outline-none"
          />

          <textarea
            rows={4}
            value={pluginText}
            onChange={(e) => setPluginText(e.target.value)}
            placeholder={`Paste extra AX commands or JSON, e.g.:\ncmd game set --mode performance --fps 144 --downscale 0.50 com.dts.freefiremax\nsettings put system peak_refresh_rate 144.0`}
            aria-label="AX Plugin commands or JSON"
            className="w-full rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-3.5 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#FF2E4C] focus:outline-none"
          />

          {importError && <p className="text-xs text-[#FF2E4C]">{importError}</p>}

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-zinc-100 px-5 py-2 text-xs font-semibold text-[#07070A] transition-colors hover:bg-white"
            >
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
              <span>Add Additional Plugin</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
