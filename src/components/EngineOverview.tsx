import React, { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Code2,
  Cpu,
  Download,
  Flame,
  Gauge,
  Instagram,
  Layers,
  Play,
  Plus,
  Power,
  Puzzle,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  Terminal,
  ThermometerSnowflake,
  Trash2,
  Volume2,
  Wifi,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  BOT_ZONE_PROFILES,
  BotTargetZone,
  DetectedGame,
  FPS_EXPANDER_OPTIONS,
  FpsExpanderTier,
  GPU_SCALE_OPTIONS,
  GpuScaleTier,
  MacroConfig,
  MacroLevel,
  SPOOF_DEVICE_OPTIONS,
  SpoofDeviceProfile,
  TOUCH_RATE_OPTIONS,
  TouchRateTier,
  WeaponAimType,
  getFpsExpanderConfig,
  getGpuScaleConfig,
} from '../utils/sensitivityEngine';
import { CoachDiagnosis, ShotOutcome } from '../utils/dragCoachEngine';
import { FpsTelemetry } from '../hooks/useFpsMonitor';
import { ANDROID_PROJECT_FILES } from '../data/androidProjectFiles';
import { buildZipBlob } from '../utils/zipBuilder';
import { playUnlockImpact } from '../utils/cyberVoice';
import { CyberCore3D } from './CyberCore3D';
import { Cute3DBadge } from './Cute3DBadge';

interface EngineOverviewProps {
  shizukuConnected: boolean;
  onToggleShizuku: () => void;
  overlayPermission: boolean;
  onToggleOverlayPermission: () => void;
  usageAccessPermission: boolean;
  onToggleUsageAccessPermission: () => void;
  macroPermission: boolean;
  onToggleMacroPermission: () => void;
  engineActive: boolean;
  onStartEngine: () => void;
  diabloMode: boolean;
  onToggleDiabloMode: () => void;
  thermalGuard: boolean;
  onToggleThermalGuard: () => void;
  fpsExpanderTier: FpsExpanderTier;
  onChangeFpsExpanderTier: (tier: FpsExpanderTier) => void;
  touchRateTier: TouchRateTier;
  onChangeTouchRateTier: (tier: TouchRateTier) => void;
  gpuScaleTier: GpuScaleTier;
  onChangeGpuScaleTier: (tier: GpuScaleTier) => void;
  spoofProfile: SpoofDeviceProfile;
  onChangeSpoofProfile: (profile: SpoofDeviceProfile) => void;
  botTargetZone: BotTargetZone;
  onChangeBotTargetZone: (zone: BotTargetZone) => void;
  smoothGraphics: boolean;
  onToggleSmoothGraphics: () => void;
  autoResetOnClose: boolean;
  onToggleAutoResetOnClose: () => void;
  onResetAllSession: () => void;
  zeroLagIsolation: boolean;
  onToggleZeroLagIsolation: () => void;
  multiComboEnabled: boolean;
  onToggleMultiCombo: () => void;
  activePluginsCount: number;
  onOpenPluginsTab: () => void;
  telemetry: FpsTelemetry;
  games: DetectedGame[];
  onAddGame: (pkg: string, title: string) => void;
  onRemoveGame: (pkg: string) => void;
  onToggleGameAutoBoost: (pkg: string) => void;
  onLaunchGameHud: (game: DetectedGame) => void;
  onRunBoost: (pkg: string) => void;
  onApplyPrimeProSetup: () => void;
  onApplyLowEndZeroLagSetup: () => void;
  weaponType: WeaponAimType;
  onChangeWeaponType: (weapon: WeaponAimType) => void;
  macroConfig: MacroConfig;
  onChangeMacroLevel: (level: MacroLevel) => void;
  onChangeMacroConfig: (next: MacroConfig) => void;
  coachDiagnosis: CoachDiagnosis;
  autoCoachEnabled: boolean;
  onToggleAutoCoach: () => void;
  onRecordShot: (outcome: ShotOutcome, errorPx?: number) => void;
  displayClarityEnabled: boolean;
  onToggleDisplayClarity: () => void;
  onOpenSourceTab: () => void;
  onLaunchFreeFire: () => void;
  onOpenFloatingDeck: () => void;
  lastBoostInfo: { pkg: string; timestamp: string } | null;
  statusMessage: string | null;
}

export function EngineOverview({
  shizukuConnected,
  onToggleShizuku,
  overlayPermission,
  onToggleOverlayPermission,
  usageAccessPermission,
  onToggleUsageAccessPermission,
  macroPermission,
  onToggleMacroPermission,
  engineActive,
  onStartEngine,
  diabloMode,
  onToggleDiabloMode,
  thermalGuard,
  onToggleThermalGuard,
  fpsExpanderTier,
  onChangeFpsExpanderTier,
  touchRateTier,
  onChangeTouchRateTier,
  gpuScaleTier,
  onChangeGpuScaleTier,
  spoofProfile,
  onChangeSpoofProfile,
  botTargetZone,
  onChangeBotTargetZone,
  smoothGraphics,
  onToggleSmoothGraphics,
  autoResetOnClose,
  onToggleAutoResetOnClose,
  onResetAllSession,
  zeroLagIsolation,
  onToggleZeroLagIsolation,
  multiComboEnabled,
  onToggleMultiCombo,
  activePluginsCount,
  onOpenPluginsTab,
  telemetry,
  games,
  onAddGame,
  onRemoveGame,
  onToggleGameAutoBoost,
  onLaunchGameHud,
  onRunBoost,
  onApplyPrimeProSetup,
  onApplyLowEndZeroLagSetup,
  weaponType,
  onChangeWeaponType,
  macroConfig,
  onChangeMacroLevel,
  onChangeMacroConfig,
  coachDiagnosis,
  autoCoachEnabled,
  onToggleAutoCoach,
  onRecordShot,
  displayClarityEnabled,
  onToggleDisplayClarity,
  onOpenSourceTab,
  onLaunchFreeFire,
  onOpenFloatingDeck,
  lastBoostInfo,
  statusMessage,
}: EngineOverviewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [newPackage, setNewPackage] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [zipDownloaded, setZipDownloaded] = useState(false);

  const expanderCfg = getFpsExpanderConfig(fpsExpanderTier);
  const touchOpt = TOUCH_RATE_OPTIONS.find((t) => t.tier === touchRateTier) ?? TOUCH_RATE_OPTIONS[0];
  const gpuScaleCfg = getGpuScaleConfig(gpuScaleTier);
  const spoofCfg =
    SPOOF_DEVICE_OPTIONS.find((s) => s.id === spoofProfile) ?? SPOOF_DEVICE_OPTIONS[0];

  const handleDirectDownloadZip = () => {
    const entries = ANDROID_PROJECT_FILES.map((file) => ({
      path: file.path,
      content: file.content,
    }));
    const blob = buildZipBlob(entries);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'JuliusXGameSpace-AndroidProject.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setZipDownloaded(true);
    window.setTimeout(() => setZipDownloaded(false), 2400);
  };

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return games;
    return games.filter(
      (g) => g.title.toLowerCase().includes(q) || g.packageName.toLowerCase().includes(q),
    );
  }, [games, searchQuery]);

  const sparklinePoints = useMemo(() => {
    const pts = telemetry.history;
    if (pts.length === 0) return '';
    const maxVal = Math.max(120, ...pts);
    const minVal = 0;
    const width = 320;
    const height = 72;
    return pts
      .map((val, idx) => {
        const x = (idx / Math.max(1, pts.length - 1)) * width;
        const y = height - ((val - minVal) / (maxVal - minVal)) * (height - 10) - 5;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [telemetry.history]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedPkg = newPackage.trim();
    if (!trimmedPkg) return;
    const displayTitle = newTitle.trim() || trimmedPkg.split('.').pop() || trimmedPkg;
    onAddGame(trimmedPkg, displayTitle);
    setNewPackage('');
    setNewTitle('');
  };

  const activeBoostPkg = lastBoostInfo?.pkg ?? games[0]?.packageName ?? 'com.dts.freefiremax';
  const effectiveTargetFps =
    spoofProfile !== 'off' ? 144 : expanderCfg.targetHz ?? 120;

  const shizukuCommands = [
    {
      step: `01. GameManager ${effectiveTargetFps} FPS Override & ${gpuScaleCfg.shortLabel} GPU Scale`,
      cmd: `settings put system peak_refresh_rate ${effectiveTargetFps}.0 && cmd game set --mode performance --fps ${effectiveTargetFps} --downscale ${gpuScaleCfg.scale.toFixed(2)} ${activeBoostPkg}`,
    },
    {
      step: `02. Touch Sample Rate (${touchOpt.label})`,
      cmd:
        touchRateTier === 'standard'
          ? 'settings put system pointer_speed 0 && settings put secure long_press_timeout 400'
          : `settings put system pointer_speed ${touchOpt.pointerSpeed} && settings put secure long_press_timeout 180 && settings put global window_animation_scale 0.0`,
    },
    {
      step: '03. Safe Wi-Fi Ping Lock & Thermal Guard (Zero Network Daemon Kill)',
      cmd: thermalGuard
        ? `cmd package bg-dexopt-job --cancel && cmd wifi set-power-save-mode disabled && am set-standby-bucket ${activeBoostPkg} active && dumpsys deviceidle whitelist +${activeBoostPkg}`
        : `cmd wifi set-power-save-mode disabled && am set-standby-bucket ${activeBoostPkg} active && dumpsys deviceidle whitelist +${activeBoostPkg}`,
    },
    {
      step: '04. Real SurfaceFlinger / GfxInfo Frame Sampler + Auto-Restore',
      cmd: `dumpsys gfxinfo ${activeBoostPkg} framestats | tail -n 12 && settings delete system peak_refresh_rate`,
    },
  ];

  const cycleFpsExpander = () => {
    const order: FpsExpanderTier[] = ['off', '40to60', '60to90', '90to120', 'spoof144'];
    const idx = order.indexOf(fpsExpanderTier);
    onChangeFpsExpanderTier(order[(idx + 1) % order.length]);
  };

  const cycleTouchRate = () => {
    const order: TouchRateTier[] = ['standard', '240hz', '360hz'];
    const idx = order.indexOf(touchRateTier);
    onChangeTouchRateTier(order[(idx + 1) % order.length]);
  };

  return (
    <div className="space-y-8 [perspective:1200px]">
      {/* Live Feedback Toast */}
      {statusMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 rounded-xl border border-emerald-500/30 bg-[#111217]/95 backdrop-blur-md px-4 py-3 text-sm text-zinc-100"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        </div>
      )}

      {/* SECTION 1: MASTER ENGINE + UNLOCK LAUNCHER */}
      <motion.section
        initial={{ opacity: 0, y: 12, rotateX: 8 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className={`relative overflow-hidden rounded-xl border p-5 backdrop-blur-xl transition-colors ${
          diabloMode
            ? 'border-[#FF2E4C]/70 bg-[#140C10]/95 shadow-[0_0_40px_rgba(255,46,76,0.2)]'
            : engineActive
              ? 'border-[#FF2E4C]/40 bg-[#111217]/95 shadow-[0_0_28px_rgba(255,46,76,0.1)]'
              : 'border-white/[0.08] bg-[#111217]/90'
        }`}
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-4">
            <motion.div
              animate={engineActive ? { y: [0, -4, 0] } : { y: 0 }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#07070A]"
            >
              <CyberCore3D
                size={62}
                active={engineActive}
                speedMultiplier={diabloMode ? 2.1 : 1.2}
              />
            </motion.div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-lg font-bold tracking-tight text-zinc-100">
                  JULIUS X ENGINE
                </h2>
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                    engineActive
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-white/[0.06] text-zinc-400'
                  }`}
                >
                  {engineActive ? 'ON' : 'OFF'}
                </span>
                {diabloMode && (
                  <span className="rounded-md bg-[#FF2E4C]/20 px-2 py-0.5 font-mono text-[11px] font-bold text-[#FF2E4C]">
                    DIABLO 144Hz
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                Real frame telemetry, zero background-network kills (steady Wi-Fi ping), Game Turbo side drawer &amp; UNLOCK intro launcher.{' '}
                {autoResetOnClose ? 'Auto-resets all tweaks to stock when closed.' : 'Manual reset mode.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={playUnlockImpact}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#0A0B0F] px-3.5 py-2 text-xs font-semibold text-zinc-200 whitespace-nowrap transition-colors hover:border-[#FF2E4C]/50 hover:text-white"
            >
              <Volume2 className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
              <span>Test UNLOCK Audio</span>
            </button>

            <button
              type="button"
              onClick={onToggleAutoResetOnClose}
              aria-pressed={autoResetOnClose}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                autoResetOnClose
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                  : 'border-white/15 bg-[#0A0B0F] text-zinc-400'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exit Reset: {autoResetOnClose ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={onResetAllSession}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#0A0B0F] px-3 py-2 text-xs font-semibold text-zinc-300 whitespace-nowrap transition-colors hover:border-white/30 hover:text-white"
            >
              <span>Reset Now</span>
            </button>

            <button
              type="button"
              onClick={onOpenFloatingDeck}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3.5 py-2 text-xs font-semibold text-sky-300 whitespace-nowrap transition-colors hover:bg-sky-500/20"
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Game Turbo Deck</span>
            </button>

            <button
              type="button"
              onClick={onLaunchFreeFire}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-[#07070A] whitespace-nowrap transition-colors hover:bg-emerald-400"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>UNLOCK &amp; Launch Game</span>
            </button>

            <button
              type="button"
              onClick={onStartEngine}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                engineActive
                  ? 'bg-zinc-100 text-[#07070A] hover:bg-white'
                  : 'bg-[#FF2E4C] text-white hover:bg-[#FF4762]'
              }`}
            >
              <Power className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{engineActive ? 'Turn Off' : 'Turn On'}</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* SECTION 2: SPOOFING (144 FPS) · FPS EXPANDER · GPU 0.50x · TOUCH RATE */}
      <section aria-label="Performance and Spoofing Toggles" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-zinc-100">
              144 FPS Spoofing, Extreme 0.50x Scale &amp; Diablo Controls
            </h2>
            <p className="text-xs text-zinc-400">
              Every card controls real Android Shizuku GameManager downscale, refresh ceiling &amp; sensitivity multipliers.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenPluginsTab}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3.5 text-xs font-semibold text-sky-300 whitespace-nowrap transition-colors hover:bg-sky-500/20"
          >
            <Puzzle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive AX Plugins ({activePluginsCount} ON)</span>
          </button>
        </div>

        {/* Device Spoofing (Scooping) Bar */}
        <div className="rounded-xl border border-sky-500/35 bg-[#111217]/95 p-4 backdrop-blur-xl">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div className="flex items-start gap-3">
              <Cute3DBadge
                active={spoofProfile !== 'off'}
                tone="sky"
                icon={<Smartphone className="h-5 w-5 text-sky-400" aria-hidden="true" />}
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-zinc-100">
                    144 FPS Device Spoof Override (Scooping Method)
                  </h3>
                  <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-300">
                    {spoofCfg.modelCode}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-400">{spoofCfg.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-1 sm:grid-cols-4 shrink-0">
              {SPOOF_DEVICE_OPTIONS.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => onChangeSpoofProfile(sp.id)}
                  className={`min-h-[34px] rounded-md px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                    spoofProfile === sp.id
                      ? sp.id === 'off'
                        ? 'bg-zinc-200 text-[#07070A]'
                        : 'bg-sky-500 text-[#07070A]'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {sp.id === 'off' ? 'Stock Device' : sp.label.replace(' (144 FPS)', '')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dedicated Tier Selectors: FPS Expander + Touch Sample Rate + Low-End GPU Scale */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* FPS Expander */}
          <div
            className={`rounded-xl border p-4 backdrop-blur-xl transition-colors ${
              fpsExpanderTier !== 'off'
                ? 'border-emerald-500/45 bg-[#111217]/95'
                : 'border-white/[0.08] bg-[#111217]/90'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Cute3DBadge
                  active={fpsExpanderTier !== 'off'}
                  tone="emerald"
                  icon={
                    <Gauge
                      className={`h-5 w-5 ${fpsExpanderTier !== 'off' ? 'text-emerald-400' : 'text-zinc-400'}`}
                      aria-hidden="true"
                    />
                  }
                />
                <div>
                  <h3 className="text-sm font-semibold text-zinc-100">FPS Expander</h3>
                  <p className="mt-0.5 text-xs text-zinc-400">{expanderCfg.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={cycleFpsExpander}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold shrink-0 ${
                  fpsExpanderTier !== 'off'
                    ? 'bg-emerald-500 text-[#07070A]'
                    : 'border border-white/10 bg-[#0A0B0F] text-zinc-500'
                }`}
              >
                {expanderCfg.shortLabel}
              </button>
            </div>

            <div className="mt-3.5 grid grid-cols-5 gap-1 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-1">
              {FPS_EXPANDER_OPTIONS.map((opt) => (
                <button
                  key={opt.tier}
                  type="button"
                  onClick={() => onChangeFpsExpanderTier(opt.tier)}
                  className={`min-h-[36px] rounded-md px-1 text-[11px] font-semibold transition-colors ${
                    fpsExpanderTier === opt.tier
                      ? opt.tier === 'off'
                        ? 'bg-zinc-200 text-[#07070A]'
                        : opt.tier === 'spoof144'
                          ? 'bg-sky-400 text-[#07070A]'
                          : 'bg-emerald-500 text-[#07070A]'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Touch Sample Rate Boost */}
          <div
            className={`rounded-xl border p-4 backdrop-blur-xl transition-colors ${
              touchRateTier !== 'standard'
                ? 'border-sky-500/45 bg-[#111217]/95'
                : 'border-white/[0.08] bg-[#111217]/90'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Cute3DBadge
                  active={touchRateTier !== 'standard'}
                  tone="sky"
                  icon={
                    <Zap
                      className={`h-5 w-5 ${touchRateTier !== 'standard' ? 'text-sky-400' : 'text-zinc-400'}`}
                      aria-hidden="true"
                    />
                  }
                />
                <div>
                  <h3 className="text-sm font-semibold text-zinc-100">Touch Sample Rate Boost</h3>
                  <p className="mt-0.5 text-xs text-zinc-400">{touchOpt.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={cycleTouchRate}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold shrink-0 ${
                  touchRateTier !== 'standard'
                    ? 'bg-sky-500 text-[#07070A]'
                    : 'border border-white/10 bg-[#0A0B0F] text-zinc-500'
                }`}
              >
                {touchOpt.hz}Hz
              </button>
            </div>

            <div className="mt-3.5 grid grid-cols-3 gap-1.5 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-1">
              {TOUCH_RATE_OPTIONS.map((opt) => (
                <button
                  key={opt.tier}
                  type="button"
                  onClick={() => onChangeTouchRateTier(opt.tier)}
                  className={`min-h-[36px] rounded-md px-2 text-xs font-semibold transition-colors ${
                    touchRateTier === opt.tier
                      ? opt.tier === 'standard'
                        ? 'bg-zinc-200 text-[#07070A]'
                        : 'bg-sky-500 text-[#07070A]'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Low-End GPU Render Scale (0.50x to 1.0x) */}
          <div
            className={`rounded-xl border p-4 backdrop-blur-xl transition-colors ${
              gpuScaleTier !== 'native'
                ? 'border-amber-400/45 bg-[#111217]/95'
                : 'border-white/[0.08] bg-[#111217]/90'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Cute3DBadge
                  active={gpuScaleTier !== 'native'}
                  tone="amber"
                  icon={
                    <Cpu
                      className={`h-5 w-5 ${gpuScaleTier !== 'native' ? 'text-amber-400' : 'text-zinc-400'}`}
                      aria-hidden="true"
                    />
                  }
                />
                <div>
                  <h3 className="text-sm font-semibold text-zinc-100">Resolution Lag Killer</h3>
                  <p className="mt-0.5 text-xs text-zinc-400">{gpuScaleCfg.description}</p>
                </div>
              </div>
              <span className="rounded-md bg-amber-400/15 px-2.5 py-1 font-mono text-xs font-bold text-amber-300 shrink-0">
                {gpuScaleCfg.shortLabel}
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-4 gap-1 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-1">
              {GPU_SCALE_OPTIONS.map((opt) => (
                <button
                  key={opt.tier}
                  type="button"
                  onClick={() => onChangeGpuScaleTier(opt.tier)}
                  className={`min-h-[36px] rounded-md px-1 text-[11px] font-semibold transition-colors ${
                    gpuScaleTier === opt.tier
                      ? opt.tier === 'native'
                        ? 'bg-zinc-200 text-[#07070A]'
                        : 'bg-amber-400 text-[#07070A]'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Core Mode Cards: Diablo Mode · Thermal Guard · Ultra-Smooth Graphics · Multi-Button Combo */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              id: 'diablo',
              title: 'Diablo Mode',
              subtitle: 'Arms 144Hz Spoof, 360Hz Touch, 0.50x–0.65x Scale & Thermal Guard',
              active: diabloMode,
              tone: 'crimson' as const,
              icon: (
                <Flame
                  className={`h-5 w-5 ${diabloMode ? 'text-[#FF2E4C]' : 'text-zinc-400'}`}
                  aria-hidden="true"
                />
              ),
              onToggle: onToggleDiabloMode,
            },
            {
              id: 'thermal',
              title: 'Thermal & Ping Guard',
              subtitle: 'Keeps Wi-Fi latency locked without killing network helper daemons',
              active: thermalGuard,
              tone: 'sky' as const,
              icon: (
                <ThermometerSnowflake
                  className={`h-5 w-5 ${thermalGuard ? 'text-sky-400' : 'text-zinc-400'}`}
                  aria-hidden="true"
                />
              ),
              onToggle: onToggleThermalGuard,
            },
            {
              id: 'smooth',
              title: 'Max-Smooth Graphics',
              subtitle: 'Drops render resolution down to 0.50x so lag hits zero on any RAM',
              active: smoothGraphics,
              tone: 'amber' as const,
              icon: (
                <Sparkles
                  className={`h-5 w-5 ${smoothGraphics ? 'text-amber-400' : 'text-zinc-400'}`}
                  aria-hidden="true"
                />
              ),
              onToggle: onToggleSmoothGraphics,
            },
            {
              id: 'multicombo',
              title: 'Multi-Button Macro',
              subtitle: '1-click multi-node chain (Fire -> Sit -> Gloo Wall) inside HUD',
              active: multiComboEnabled,
              tone: 'emerald' as const,
              icon: (
                <Layers
                  className={`h-5 w-5 ${multiComboEnabled ? 'text-emerald-400' : 'text-zinc-400'}`}
                  aria-hidden="true"
                />
              ),
              onToggle: onToggleMultiCombo,
            },
          ].map((mod, idx) => (
            <motion.button
              key={mod.id}
              type="button"
              onClick={mod.onToggle}
              aria-pressed={mod.active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
              whileHover={{ y: -3 }}
              className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                mod.active
                  ? mod.id === 'diablo'
                    ? 'border-[#FF2E4C]/70 bg-[#1B0D12]/95 shadow-[0_10px_28px_rgba(255,46,76,0.18)]'
                    : 'border-emerald-500/45 bg-[#111217]/95'
                  : 'border-white/[0.08] bg-[#111217]/90 hover:border-white/20'
              }`}
            >
              <div className="flex w-full items-start justify-between gap-3">
                <Cute3DBadge active={mod.active} tone={mod.tone} icon={mod.icon} />
                <span
                  className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold tracking-wide ${
                    mod.active
                      ? mod.id === 'diablo'
                        ? 'bg-[#FF2E4C] text-white'
                        : 'bg-emerald-500 text-[#07070A]'
                      : 'border border-white/10 bg-[#0A0B0F] text-zinc-500'
                  }`}
                >
                  {mod.active ? 'ON' : 'OFF'}
                </span>
              </div>

              <div className="mt-4">
                <div className="text-sm font-semibold text-zinc-100">{mod.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">{mod.subtitle}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* SECTION 3: ALL-GUN HYBRID AIM, BOT TARGET ZONE & HEAD-DRAG SETUP */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111217]/95 p-5 backdrop-blur-xl">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-3.5">
            <Cute3DBadge
              active={macroConfig.level !== 'off'}
              tone="crimson"
              icon={<Target className="h-5 w-5 text-[#FF2E4C]" aria-hidden="true" />}
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold tracking-tight text-zinc-100">
                  All-Gun Hybrid Aim &amp; Drag Setup
                </h2>
                <span
                  className={`rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                    macroConfig.level !== 'off'
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-white/[0.06] text-zinc-400'
                  }`}
                >
                  {macroConfig.level !== 'off' ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-zinc-400">
                Merged One-Tap + SMG adaptive drag curve works for every weapon without mid-fight switching.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onApplyLowEndZeroLagSetup}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200 whitespace-nowrap transition-colors hover:bg-emerald-500/25"
            >
              <Zap className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>0.50x Zero-Lag + PC Head</span>
            </button>
            <button
              type="button"
              onClick={onApplyPrimeProSetup}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#FF2E4C] px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#FF4762]"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>1-Click Prime Pro 144Hz</span>
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Step 1: Bot Target Zone */}
          <div className="rounded-xl border border-white/[0.08] bg-[#0A0B0F] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-200">1. Bot Target Zone</span>
              <span className="font-mono text-[11px] uppercase text-[#FF2E4C]">
                {BOT_ZONE_PROFILES[botTargetZone].label}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              {(['head', 'neck', 'chest'] as BotTargetZone[]).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => onChangeBotTargetZone(z)}
                  className={`min-h-[38px] rounded-lg px-2 text-xs font-semibold uppercase transition-colors ${
                    botTargetZone === z
                      ? 'bg-[#FF2E4C] text-white'
                      : 'bg-[#16181F] text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {z}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Merged All-Gun Hybrid Mode */}
          <div className="rounded-xl border border-white/[0.08] bg-[#0A0B0F] p-3.5">
            <div className="text-xs font-semibold text-zinc-200">2. Gun Curve</div>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              {[
                { id: 'hybrid' as WeaponAimType, label: 'Hybrid' },
                { id: 'one-tap' as WeaponAimType, label: '1-Tap' },
                { id: 'smg-spray' as WeaponAimType, label: 'SMG' },
              ].map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onChangeWeaponType(w.id)}
                  className={`min-h-[38px] rounded-lg px-1.5 text-xs font-semibold transition-colors ${
                    weaponType === w.id
                      ? w.id === 'hybrid'
                        ? 'bg-[#FF2E4C] text-white'
                        : 'bg-emerald-500 text-[#07070A]'
                      : 'bg-[#16181F] text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: AI Trigger Strength */}
          <div className="rounded-xl border border-white/[0.08] bg-[#0A0B0F] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-200">3. AI Trigger Assist</span>
              <span className="font-mono text-[11px] text-[#FF2E4C] tabular-nums">
                {macroConfig.level === 'off'
                  ? 'OFF'
                  : `${macroConfig.speedMs}ms · ${macroConfig.liftPx}px`}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              {(['off', 'pro', 'max'] as MacroLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onChangeMacroLevel(lvl)}
                  className={`min-h-[38px] rounded-lg px-2 text-xs font-semibold uppercase transition-colors ${
                    macroConfig.level === lvl
                      ? lvl === 'off'
                        ? 'bg-zinc-200 text-[#07070A]'
                        : 'bg-[#FF2E4C] text-white'
                      : 'bg-[#16181F] text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {lvl === 'off' ? 'Off' : lvl === 'pro' ? 'Pro' : 'Max'}
                </button>
              ))}
            </div>
          </div>

          {/* Step 4: Drag Curve */}
          <div className="rounded-xl border border-white/[0.08] bg-[#0A0B0F] p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-200">
              <span>4. Drag Lift Curve</span>
              <button
                type="button"
                onClick={() =>
                  onChangeMacroConfig({ ...macroConfig, jHook: !macroConfig.jHook })
                }
                className={`rounded px-2 py-0.5 font-mono text-[11px] ${
                  macroConfig.jHook
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-[#16181F] text-zinc-400'
                }`}
              >
                {macroConfig.jHook ? 'J-Hook ON' : 'Straight'}
              </button>
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              <input
                type="range"
                min={110}
                max={340}
                step={5}
                value={macroConfig.liftPx}
                onChange={(e) =>
                  onChangeMacroConfig({ ...macroConfig, liftPx: Number(e.target.value) })
                }
                aria-label="Macro upward drag lift distance"
                className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-[#16181F] accent-[#FF2E4C]"
              />
              <span className="font-mono text-xs text-zinc-300 tabular-nums shrink-0">
                {macroConfig.liftPx}px
              </span>
            </div>
          </div>
        </div>

        {/* Drag Coach + Clarity Strip */}
        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-4 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-zinc-100">Adaptive AI Coach:</span>
              <span className="font-mono text-[#FF2E4C]">{coachDiagnosis.headline}</span>
              <span className="font-mono text-[11px] text-emerald-400">
                · {coachDiagnosis.confidencePct}% Confidence
              </span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-400">
              {coachDiagnosis.reason} {coachDiagnosis.actionTaken}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 lg:col-span-4">
            <button
              type="button"
              onClick={() => onRecordShot('body', -34)}
              className="min-h-[36px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 text-xs font-semibold text-amber-300 whitespace-nowrap hover:bg-amber-500/20"
            >
              Log Body Hit
            </button>
            <button
              type="button"
              onClick={onToggleAutoCoach}
              className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold whitespace-nowrap ${
                autoCoachEnabled
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                  : 'border-white/10 bg-[#0A0B0F] text-zinc-400'
              }`}
            >
              Coach: {autoCoachEnabled ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={onToggleDisplayClarity}
              className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold whitespace-nowrap ${
                displayClarityEnabled
                  ? 'border-white/30 bg-zinc-100 text-[#07070A]'
                  : 'border-white/10 bg-[#0A0B0F] text-zinc-400'
              }`}
            >
              Clarity: {displayClarityEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 4: PERMISSIONS + LIVE REAL FPS & PING TELEMETRY */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl p-6 lg:col-span-7">
          <div>
            <div className="flex items-center gap-4">
              <img
                src="/src/assets/images/julius_x_emblem_1795858285427.jpg"
                alt="JULIUS X Emblem"
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-xl border border-white/10 object-cover shrink-0"
              />
              <div>
                <h1 className="font-display text-xl font-bold tracking-tight text-zinc-100 sm:text-2xl [text-wrap:balance]">
                  Universal Device Engine &amp; Permissions
                </h1>
                <p className="mt-1 text-xs text-zinc-400">
                  Works safely on any Android phone without root. Toggle each permission ON/OFF cleanly.
                </p>
              </div>
            </div>

            {/* Shizuku Status Block */}
            <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#0A0B0F] p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                {shizukuConnected ? (
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#FF2E4C]" aria-hidden="true" />
                )}
                <div>
                  <p
                    className={`font-mono text-xs font-semibold tracking-wide ${
                      shizukuConnected ? 'text-emerald-400' : 'text-[#FF2E4C]'
                    }`}
                  >
                    {shizukuConnected ? 'SHIZUKU BINDER: ON' : 'SHIZUKU BINDER: OFF'}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {shizukuConnected
                      ? 'Ready to apply 144Hz override, 0.50x GPU scale, safe ping guard & AX plugins.'
                      : 'Connect Shizuku to run privileged non-root game optimizations.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleShizuku}
                className="min-h-[42px] rounded-lg border border-white/15 bg-[#16181F] px-4 py-2 text-xs font-semibold text-zinc-100 whitespace-nowrap shrink-0 transition-colors hover:border-white/30"
              >
                {shizukuConnected ? 'Disconnect' : 'Connect'}
              </button>
            </div>

            {/* Android Permissions + Frame Isolation */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: 'Overlay Window',
                  sub: 'ALERT_WINDOW',
                  on: overlayPermission,
                  toggle: onToggleOverlayPermission,
                },
                {
                  label: 'Usage Stats',
                  sub: 'USAGE_STATS',
                  on: usageAccessPermission,
                  toggle: onToggleUsageAccessPermission,
                },
                {
                  label: 'Macro Service',
                  sub: 'Accessibility',
                  on: macroPermission,
                  toggle: onToggleMacroPermission,
                },
                {
                  label: 'Frame Guard',
                  sub: 'Jitter Control',
                  on: zeroLagIsolation,
                  toggle: onToggleZeroLagIsolation,
                },
              ].map((perm) => (
                <button
                  key={perm.label}
                  type="button"
                  onClick={perm.toggle}
                  className={`flex min-h-[52px] items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                    perm.on
                      ? 'border-emerald-500/35 bg-emerald-500/[0.06]'
                      : 'border-white/[0.08] bg-[#0A0B0F] hover:border-white/20'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-zinc-200 truncate">{perm.label}</p>
                    <p className="font-mono text-[11px] text-zinc-500 truncate">{perm.sub}</p>
                  </div>
                  <span
                    className={`font-mono text-xs font-bold shrink-0 ${
                      perm.on ? 'text-emerald-400' : 'text-zinc-500'
                    }`}
                  >
                    {perm.on ? 'ON' : 'OFF'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={() => onRunBoost(activeBoostPkg)}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-xs font-semibold text-[#07070A] whitespace-nowrap transition-colors hover:bg-white"
            >
              <Cpu className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
              <span>Run Safe Boost</span>
            </button>

            <button
              type="button"
              onClick={handleDirectDownloadZip}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0A0B0F] px-4 py-2 text-xs font-semibold text-zinc-100 whitespace-nowrap transition-colors hover:border-[#FF2E4C]/60"
            >
              <Download className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
              <span>{zipDownloaded ? 'ZIP Downloaded' : 'Download Android ZIP'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSourceTab}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0A0B0F] px-4 py-2 text-xs font-semibold text-zinc-300 whitespace-nowrap transition-colors hover:border-white/30 hover:text-zinc-100"
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
              <span>View Android Source</span>
            </button>
          </div>
        </div>

        {/* Right: Pure Real FPS & Live Ping Monitor */}
        <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-zinc-100">
                  Real FPS &amp; Ping Telemetry
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-400">
                <Wifi className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                <span className="text-sky-400 tabular-nums">{telemetry.pingMs}ms Ping</span>
              </span>
            </div>

            <div className="mt-5 flex items-baseline justify-between gap-4">
              <div>
                <span className="font-mono text-5xl font-semibold tracking-tight text-zinc-100 tabular-nums">
                  {telemetry.fps}
                </span>
                <span className="ml-2 font-mono text-sm font-medium text-[#FF2E4C]">
                  REAL FPS
                </span>
              </div>
              <div className="text-right font-mono text-xs text-zinc-300 tabular-nums">
                <div>1% Low: {telemetry.onePercentLowFps} FPS</div>
                <div className="mt-1 text-sky-400">
                  Target: {effectiveTargetFps}Hz · Jitter {telemetry.jitterMs} ms
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-3">
              <svg
                viewBox="0 0 320 72"
                className="h-20 w-full overflow-visible"
                role="img"
                aria-label="Real-time measured frames per second history chart"
              >
                <line x1="0" y1="36" x2="320" y2="36" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                <polyline
                  fill="none"
                  stroke="#FF2E4C"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={sparklinePoints}
                />
              </svg>
              <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-zinc-400 tabular-nums">
                <span>Frame Time: {telemetry.frameTimeMs} ms</span>
                <span>{thermalGuard ? 'Ping Lock: SAFE' : 'Ping Lock: OFF'}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-4 gap-3 border-t border-white/[0.08] pt-4 font-mono tabular-nums">
            <div>
              <div className="text-[11px] text-zinc-400">Device Tier</div>
              <div className="mt-0.5 text-sm font-semibold text-amber-300">
                {telemetry.deviceTierLabel} · {telemetry.deviceRamGb}GB
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Free RAM</div>
              <div className="mt-0.5 text-sm font-semibold text-zinc-100">
                {telemetry.freeRamPct}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Thermal</div>
              <div className={`mt-0.5 text-sm font-semibold ${thermalGuard ? 'text-sky-400' : 'text-zinc-100'}`}>
                {telemetry.tempCelsius}°C
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Scale / Bat</div>
              <div className="mt-0.5 text-sm font-semibold text-zinc-100">
                {telemetry.gpuScaleLabel} ·{' '}
                {telemetry.batteryLevelPct !== null
                  ? `${telemetry.batteryLevelPct}%`
                  : 'AC'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: DETECTED GAMES + SAFE SHELL PIPELINE */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl p-6 lg:col-span-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-semibold text-zinc-100">
                Detected Games ({games.length})
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Launching any game plays the UNLOCK cinema intro, tunes GameManager FPS/Scale &amp; arms Game Turbo.
              </p>
            </div>

            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter package..."
                aria-label="Filter detected games"
                className="min-h-[40px] w-full rounded-lg border border-white/[0.08] bg-[#0A0B0F] pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#FF2E4C] focus:outline-none"
              />
            </div>
          </div>

          {filteredGames.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/10 bg-[#0A0B0F] p-8 text-center">
              <Layers className="mx-auto h-7 w-7 text-zinc-500" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-zinc-200">No matching game packages</p>
              <p className="mt-1 text-xs text-zinc-400">
                Clear your search filter or register a custom Android package below.
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-white/[0.07] border-t border-white/[0.07]">
              {filteredGames.map((game) => (
                <div
                  key={game.packageName}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-zinc-100">
                      <span className="truncate">{game.title}</span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="text-xs font-normal text-zinc-400 shrink-0">
                        {game.genre}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 font-mono text-xs text-zinc-400">
                      <span className="truncate">{game.packageName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums shrink-0">{game.targetFps} FPS target</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleGameAutoBoost(game.packageName)}
                      className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        game.autoBoost
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                          : 'border-white/10 bg-[#0A0B0F] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {game.autoBoost ? 'Auto: ON' : 'Auto: OFF'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onLaunchGameHud(game)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-[#07070A] whitespace-nowrap transition-colors hover:bg-[#FF2E4C] hover:text-white"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>UNLOCK &amp; Play</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveGame(game.packageName)}
                      aria-label={`Remove ${game.title}`}
                      className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-[#FF2E4C]/50 hover:text-[#FF2E4C]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleAddSubmit} className="mt-5 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-5 sm:grid-cols-12">
            <input
              type="text"
              value={newPackage}
              onChange={(e) => setNewPackage(e.target.value)}
              placeholder="Package ID (e.g. com.dts.freefiremax)"
              aria-label="Android game package name"
              className="min-h-[42px] rounded-lg border border-white/[0.08] bg-[#0A0B0F] px-3 text-xs font-mono text-zinc-100 placeholder:text-zinc-500 focus:border-[#FF2E4C] focus:outline-none sm:col-span-6"
            />
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Game Title (optional)"
              aria-label="Game display title"
              className="min-h-[42px] rounded-lg border border-white/[0.08] bg-[#0A0B0F] px-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#FF2E4C] focus:outline-none sm:col-span-3"
            />
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#16181F] px-4 text-xs font-semibold text-zinc-100 whitespace-nowrap transition-colors hover:border-white/30 sm:col-span-3"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Game</span>
            </button>
          </form>
        </div>

        {/* Safe Shell Pipeline */}
        <div className="rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-zinc-100">
                Safe Shizuku Shell Pipeline
              </h2>
            </div>
            {lastBoostInfo && (
              <span className="font-mono text-xs text-emerald-400 tabular-nums">
                Last: {lastBoostInfo.timestamp}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Ping-safe command pipeline: preserves Wi-Fi/carrier daemons while downscaling to {gpuScaleCfg.shortLabel} and capping at {effectiveTargetFps} FPS.
          </p>

          <div className="mt-5 space-y-3">
            {shizukuCommands.map((item) => (
              <div
                key={item.step}
                className="rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-3.5"
              >
                <div className="text-xs font-medium text-zinc-200">{item.step}</div>
                <pre className="mt-1.5 overflow-x-auto font-mono text-[11px] leading-relaxed text-zinc-300">
                  {item.cmd}
                </pre>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Creator Community Strip */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111217]/90 p-5 backdrop-blur-xl sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-base font-semibold text-zinc-100">
            JULIUS X Updates &amp; AX Plugin Packs
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Follow <span className="font-mono text-zinc-200">@julius_primee</span> on Instagram for new DPI configs and AX presets.
          </p>
        </div>

        <a
          href="https://www.instagram.com/julius_primee/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#FF2E4C] px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#FF4762]"
        >
          <Instagram className="h-4 w-4" aria-hidden="true" />
          <span>Follow @julius_primee</span>
        </a>
      </section>
    </div>
  );
}
