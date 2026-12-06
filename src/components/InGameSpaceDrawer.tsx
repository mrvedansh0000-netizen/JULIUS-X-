import { AnimatePresence, motion } from 'motion/react';
import {
  BellOff,
  ChevronRight,
  CircleDot,
  Crosshair,
  Flame,
  Gauge,
  Layers,
  Smartphone,
  Sun,
  Target,
  ThermometerSnowflake,
  Wifi,
  Zap,
} from 'lucide-react';

import {
  BotTargetZone,
  FPS_EXPANDER_OPTIONS,
  FpsExpanderTier,
  GPU_SCALE_OPTIONS,
  GpuScaleTier,
  MacroLevel,
  SPOOF_DEVICE_OPTIONS,
  SpoofDeviceProfile,
  TOUCH_RATE_OPTIONS,
  TouchRateTier,
  WeaponAimType,
} from '../utils/sensitivityEngine';

export type GamePerformanceMode = 'eco' | 'balanced' | 'rise' | 'diablo';

interface InGameSpaceDrawerProps {
  open: boolean;
  onClose: () => void;
  positioning?: 'absolute' | 'fixed';
  perfMode: GamePerformanceMode;
  onChangePerfMode: (mode: GamePerformanceMode) => void;
  fpsExpanderTier: FpsExpanderTier;
  onChangeFpsExpanderTier: (tier: FpsExpanderTier) => void;
  touchRateTier: TouchRateTier;
  onChangeTouchRateTier: (tier: TouchRateTier) => void;
  gpuScaleTier: GpuScaleTier;
  onChangeGpuScaleTier: (tier: GpuScaleTier) => void;
  spoofProfile?: SpoofDeviceProfile;
  onChangeSpoofProfile?: (profile: SpoofDeviceProfile) => void;
  botTargetZone: BotTargetZone;
  onChangeBotTargetZone: (zone: BotTargetZone) => void;
  thermalGuard: boolean;
  onToggleThermalGuard: () => void;
  brightnessPct: number;
  onChangeBrightnessPct: (val: number) => void;
  dndEnabled: boolean;
  onToggleDnd: () => void;
  smartTriggerEnabled: boolean;
  onToggleSmartTrigger: () => void;
  shoulderTriggersEnabled: boolean;
  onToggleShoulderTriggers: () => void;
  headDragGain: number;
  onChangeHeadDragGain: (val: number) => void;
  circularOverlayEnabled: boolean;
  onToggleCircularOverlay: () => void;
  horizonEnabled: boolean;
  onToggleHorizon: () => void;
  macroLevel?: MacroLevel;
  onChangeMacroLevel?: (level: MacroLevel) => void;
  weaponType?: WeaponAimType;
  onChangeWeaponType?: (weapon: WeaponAimType) => void;
  multiComboEnabled?: boolean;
  onToggleMultiCombo?: () => void;
  multiComboDelayMs?: number;
  onChangeMultiComboDelayMs?: (ms: number) => void;
  onLaunchFreeFire?: () => void;
  onResetSession?: () => void;
  onInstantBoost: () => void;
  fps: number;
  pingMs?: number;
  touchPollingHz: number;
  lockStrength: number;
}

const PERF_MODES: { id: GamePerformanceMode; label: string; sub: string }[] = [
  { id: 'eco', label: 'Eco', sub: 'Cool' },
  { id: 'balanced', label: 'Balance', sub: 'Steady' },
  { id: 'rise', label: 'Rise', sub: 'High FPS' },
  { id: 'diablo', label: 'Diablo', sub: '144 Max' },
];

export function InGameSpaceDrawer({
  open,
  onClose,
  positioning = 'absolute',
  perfMode,
  onChangePerfMode,
  fpsExpanderTier,
  onChangeFpsExpanderTier,
  touchRateTier,
  onChangeTouchRateTier,
  gpuScaleTier,
  onChangeGpuScaleTier,
  spoofProfile = 's24-ultra',
  onChangeSpoofProfile,
  botTargetZone,
  onChangeBotTargetZone,
  thermalGuard,
  onToggleThermalGuard,
  brightnessPct,
  onChangeBrightnessPct,
  dndEnabled,
  onToggleDnd,
  smartTriggerEnabled,
  onToggleSmartTrigger,
  shoulderTriggersEnabled,
  onToggleShoulderTriggers,
  headDragGain,
  onChangeHeadDragGain,
  circularOverlayEnabled,
  onToggleCircularOverlay,
  horizonEnabled,
  onToggleHorizon,
  macroLevel = 'max',
  onChangeMacroLevel,
  weaponType = 'hybrid',
  onChangeWeaponType,
  multiComboEnabled = true,
  onToggleMultiCombo,
  multiComboDelayMs = 65,
  onChangeMultiComboDelayMs,
  onLaunchFreeFire,
  onResetSession,
  onInstantBoost,
  fps,
  pingMs = 22,
  touchPollingHz,
  lockStrength,
}: InGameSpaceDrawerProps) {
  const posClasses =
    positioning === 'fixed'
      ? 'fixed bottom-3 right-3 top-16 z-50'
      : 'absolute bottom-2 right-2 top-2 z-30';

  const spoofMeta =
    SPOOF_DEVICE_OPTIONS.find((s) => s.id === spoofProfile) ?? SPOOF_DEVICE_OPTIONS[0];

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          aria-label="Game Turbo Floating Drawer"
          initial={{ x: '100%', opacity: 0.65, scale: 0.96 }}
          animate={{ x: 0, opacity: 1, scale: 1 }}
          exit={{ x: '100%', opacity: 0.65, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          onClick={(e) => e.stopPropagation()}
          className={`${posClasses} flex w-80 max-w-[92%] flex-col justify-between overflow-y-auto rounded-2xl border border-[#FF2E4C]/35 bg-[#0D0E14]/95 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.8)] backdrop-blur-2xl`}
        >
          <div className="space-y-3.5">
            {/* Game Turbo Animated Header */}
            <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#FF2E4C]/20 via-[#11121A] to-sky-500/10 p-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 font-display text-xs font-extrabold tracking-wider text-zinc-100">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                    <span>GAME TURBO SPACE</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 font-mono text-[11px] tabular-nums">
                    <span className="font-bold text-emerald-400">{fps} FPS</span>
                    <span className="text-zinc-600">·</span>
                    <span className="inline-flex items-center gap-1 font-bold text-sky-400">
                      <Wifi className="h-3 w-3" aria-hidden="true" />
                      {pingMs}ms
                    </span>
                    <span className="text-zinc-600">·</span>
                    <span className="text-zinc-300">{touchPollingHz}Hz</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Game Turbo drawer"
                  className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-white/15 bg-[#07070A]/80 text-zinc-300 transition-colors hover:border-[#FF2E4C]/60 hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-white/[0.08] pt-1.5 font-mono text-[10px] text-zinc-400">
                <span>Lock Strength: {lockStrength}%</span>
                <span className="text-[#FF2E4C]">{spoofMeta.modelCode}</span>
              </div>
            </div>

            {/* Performance Profile Switcher */}
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-300">
                <Flame className="h-3.5 w-3.5 text-[#FF2E4C]" aria-hidden="true" />
                <span>Turbo Mode</span>
              </div>
              <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-xl border border-white/[0.08] bg-[#08090D] p-1">
                {PERF_MODES.map((m) => {
                  const active = perfMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChangePerfMode(m.id)}
                      className={`rounded-lg py-1.5 text-center transition-all ${
                        active
                          ? m.id === 'diablo'
                            ? 'bg-gradient-to-b from-[#FF2E4C] to-[#C81E38] text-white shadow-[0_0_16px_rgba(255,46,76,0.45)]'
                            : 'bg-zinc-100 text-[#07070A]'
                          : 'text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      <div className="text-[11px] font-bold leading-tight">{m.label}</div>
                      <div className="text-[9px] opacity-80 leading-tight">{m.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* FPS Expander Tier (incl. 144Hz Spoof) */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-300">
                <span className="inline-flex items-center gap-1.5">
                  <Gauge className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>FPS Expander</span>
                </span>
                <span className="font-mono text-emerald-400">
                  {FPS_EXPANDER_OPTIONS.find((o) => o.tier === fpsExpanderTier)?.shortLabel}
                </span>
              </div>
              <div className="mt-1.5 grid grid-cols-5 gap-1 rounded-xl border border-white/[0.08] bg-[#08090D] p-1">
                {FPS_EXPANDER_OPTIONS.map((opt) => (
                  <button
                    key={opt.tier}
                    type="button"
                    onClick={() => onChangeFpsExpanderTier(opt.tier)}
                    className={`min-h-[30px] rounded-md px-0.5 text-[9.5px] font-bold transition-colors ${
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

            {/* GPU Render Scale (0.50x Extreme Low-End -> 1.0x) */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-300">
                <span>Resolution Lag Killer</span>
                <span className="font-mono text-amber-400">
                  {GPU_SCALE_OPTIONS.find((o) => o.tier === gpuScaleTier)?.shortLabel}
                </span>
              </div>
              <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-xl border border-white/[0.08] bg-[#08090D] p-1">
                {GPU_SCALE_OPTIONS.map((opt) => (
                  <button
                    key={opt.tier}
                    type="button"
                    onClick={() => onChangeGpuScaleTier(opt.tier)}
                    className={`min-h-[30px] rounded-md px-1 text-[10px] font-bold transition-colors ${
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

            {/* Spoofing ("Scooping") Device Profile */}
            {onChangeSpoofProfile && (
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Smartphone className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                    <span>144 FPS Spoof Profile</span>
                  </span>
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl border border-white/[0.08] bg-[#08090D] p-1">
                  {SPOOF_DEVICE_OPTIONS.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => onChangeSpoofProfile(sp.id)}
                      className={`min-h-[28px] rounded-md px-1.5 text-[10px] font-bold truncate transition-colors ${
                        spoofProfile === sp.id
                          ? sp.id === 'off'
                            ? 'bg-zinc-200 text-[#07070A]'
                            : 'bg-sky-500 text-[#07070A]'
                          : 'text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      {sp.id === 'off' ? 'Stock' : sp.label.replace(' (144 FPS)', '')}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Touch Sample Rate Boost */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-300">
                <span>Touch Sample Rate</span>
                <span className="font-mono text-sky-400">{touchPollingHz}Hz</span>
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl border border-white/[0.08] bg-[#08090D] p-1">
                {TOUCH_RATE_OPTIONS.map((opt) => (
                  <button
                    key={opt.tier}
                    type="button"
                    onClick={() => onChangeTouchRateTier(opt.tier)}
                    className={`min-h-[30px] rounded-md px-1 text-[10px] font-bold transition-colors ${
                      touchRateTier === opt.tier
                        ? opt.tier === 'standard'
                          ? 'bg-zinc-200 text-[#07070A]'
                          : 'bg-sky-500 text-[#07070A]'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {opt.tier === 'standard' ? 'Std' : `${opt.hz}Hz`}
                  </button>
                ))}
              </div>
            </div>

            {/* Bot Target Zone Calibration */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-300">
                <span className="inline-flex items-center gap-1.5">
                  <Target className="h-3.5 w-3.5 text-[#FF2E4C]" aria-hidden="true" />
                  <span>AI Target Zone</span>
                </span>
                <span className="font-mono uppercase text-[#FF2E4C]">{botTargetZone}</span>
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl border border-white/[0.08] bg-[#08090D] p-1">
                {(['head', 'neck', 'chest'] as BotTargetZone[]).map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => onChangeBotTargetZone(z)}
                    className={`min-h-[30px] rounded-md text-[10px] font-bold uppercase transition-colors ${
                      botTargetZone === z
                        ? 'bg-[#FF2E4C] text-white'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {z}
                  </button>
                ))}
              </div>
            </div>

            {/* Multi-Combo Macro (1-Click Multi-Button Auto-Clicker) */}
            {onToggleMultiCombo && (
              <div className="rounded-xl border border-white/[0.08] bg-[#08090D] p-2.5 space-y-2">
                <button
                  type="button"
                  onClick={onToggleMultiCombo}
                  className="flex w-full items-center justify-between text-xs"
                >
                  <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-200">
                    <Layers className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                    <span>Multi-Button Combo</span>
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                      multiComboEnabled
                        ? 'bg-amber-400 text-[#07070A]'
                        : 'bg-[#16181F] text-zinc-400'
                    }`}
                  >
                    {multiComboEnabled ? 'ON' : 'OFF'}
                  </span>
                </button>
                {multiComboEnabled && onChangeMultiComboDelayMs && (
                  <div className="flex items-center gap-2 text-[10px] text-zinc-400">
                    <span>Delay</span>
                    <input
                      type="range"
                      min={35}
                      max={150}
                      step={5}
                      value={multiComboDelayMs}
                      onChange={(e) => onChangeMultiComboDelayMs(Number(e.target.value))}
                      aria-label="Multi-button combo delay"
                      className="h-1 flex-1 cursor-pointer appearance-none rounded bg-[#16181F] accent-amber-400"
                    />
                    <span className="font-mono text-amber-300 tabular-nums">
                      {multiComboDelayMs}ms
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Gun Style (All-Gun Hybrid + One-Tap + SMG) & Macro Switches */}
            <div className="space-y-2">
              {onChangeWeaponType && (
                <div>
                  <div className="mb-1.5 text-[11px] font-semibold text-zinc-300">
                    Gun Drag Curve
                  </div>
                  <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/[0.08] bg-[#08090D] p-1">
                    {[
                      { id: 'hybrid' as WeaponAimType, label: 'Hybrid All' },
                      { id: 'one-tap' as WeaponAimType, label: '1-Tap' },
                      { id: 'smg-spray' as WeaponAimType, label: 'SMG' },
                    ].map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => onChangeWeaponType(w.id)}
                        className={`min-h-[28px] rounded-md px-1 text-[10px] font-bold transition-colors ${
                          weaponType === w.id
                            ? w.id === 'hybrid'
                              ? 'bg-[#FF2E4C] text-white'
                              : 'bg-emerald-500 text-[#07070A]'
                            : 'text-zinc-400 hover:text-zinc-100'
                        }`}
                      >
                        {w.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {onChangeMacroLevel && (
                <div>
                  <div className="mb-1.5 text-[11px] font-semibold text-zinc-300">
                    Head-Drag Macro Assist
                  </div>
                  <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/[0.08] bg-[#08090D] p-1">
                    {(['off', 'pro', 'max'] as MacroLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onChangeMacroLevel(lvl)}
                        className={`min-h-[28px] rounded-md text-[10px] font-bold uppercase transition-colors ${
                          macroLevel === lvl
                            ? lvl === 'off'
                              ? 'bg-zinc-200 text-[#07070A]'
                              : 'bg-[#FF2E4C] text-white'
                            : 'text-zinc-400 hover:text-zinc-100'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onToggleSmartTrigger}
                className={`flex min-h-[34px] w-full items-center justify-between rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                  smartTriggerEnabled
                    ? 'border-[#10B981]/45 bg-[#10B981]/10 text-emerald-400'
                    : 'border-white/[0.08] bg-[#08090D] text-zinc-300'
                }`}
              >
                <span className="font-medium">Range Aim Assist (Bot Snap)</span>
                <span className="font-mono text-[11px] font-semibold">
                  {smartTriggerEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleThermalGuard}
                className={`flex min-h-[34px] w-full items-center justify-between rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                  thermalGuard
                    ? 'border-sky-500/45 bg-sky-500/10 text-sky-300'
                    : 'border-white/[0.08] bg-[#08090D] text-zinc-300'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <ThermometerSnowflake className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Thermal Guard</span>
                </span>
                <span className="font-mono text-[11px] font-semibold">
                  {thermalGuard ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleShoulderTriggers}
                className={`flex min-h-[34px] w-full items-center justify-between rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                  shoulderTriggersEnabled
                    ? 'border-white/25 bg-white/[0.06] text-zinc-100'
                    : 'border-white/[0.08] bg-[#08090D] text-zinc-400'
                }`}
              >
                <span className="font-medium">L / R Touch Triggers</span>
                <span className="font-mono text-[11px] font-semibold">
                  {shoulderTriggersEnabled ? 'Shown' : 'Hidden'}
                </span>
              </button>
            </div>

            {/* Drag Gain & Brightness */}
            <div className="space-y-2.5">
              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-zinc-300">Drag Touch Gain</span>
                  <span className="font-mono text-zinc-100 tabular-nums">
                    {headDragGain.toFixed(2)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.85}
                  max={1.4}
                  step={0.05}
                  value={headDragGain}
                  onChange={(e) => onChangeHeadDragGain(Number(e.target.value))}
                  aria-label="In-game head-drag touch boost"
                  className="mt-1 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#08090D] accent-[#FF2E4C]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-300">
                    <Sun className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
                    <span>Brightness Lock</span>
                  </span>
                  <span className="font-mono text-zinc-200 tabular-nums">{brightnessPct}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={130}
                  step={5}
                  value={brightnessPct}
                  onChange={(e) => onChangeBrightnessPct(Number(e.target.value))}
                  aria-label="In-game brightness lock"
                  className="mt-1 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#08090D] accent-zinc-100"
                />
              </div>
            </div>

            {/* Quick Match Pills */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={onToggleDnd}
                className={`flex min-h-[40px] flex-col items-center justify-center gap-1 rounded-xl border px-1.5 text-[10px] font-medium transition-colors ${
                  dndEnabled
                    ? 'border-[#10B981]/45 bg-[#10B981]/10 text-emerald-400'
                    : 'border-white/[0.08] bg-[#08090D] text-zinc-400'
                }`}
              >
                <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>DND</span>
              </button>

              <button
                type="button"
                onClick={onToggleCircularOverlay}
                className={`flex min-h-[40px] flex-col items-center justify-center gap-1 rounded-xl border px-1.5 text-[10px] font-medium transition-colors ${
                  circularOverlayEnabled
                    ? 'border-[#FF2E4C]/50 bg-[#FF2E4C]/12 text-[#FF2E4C]'
                    : 'border-white/[0.08] bg-[#08090D] text-zinc-400'
                }`}
              >
                <CircleDot className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ring</span>
              </button>

              <button
                type="button"
                onClick={onToggleHorizon}
                className={`flex min-h-[40px] flex-col items-center justify-center gap-1 rounded-xl border px-1.5 text-[10px] font-medium transition-colors ${
                  horizonEnabled
                    ? 'border-white/25 bg-white/[0.06] text-zinc-100'
                    : 'border-white/[0.08] bg-[#08090D] text-zinc-400'
                }`}
              >
                <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Horizon</span>
              </button>
            </div>
          </div>

          {/* Bottom Floating Actions */}
          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={onInstantBoost}
              className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FF2E4C] to-[#FF5A36] px-3 text-xs font-bold text-white shadow-lg transition-opacity hover:opacity-95"
            >
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Safe Memory Trim &amp; Ping Lock</span>
            </button>

            {(onLaunchFreeFire || onResetSession) && (
              <div className="grid grid-cols-2 gap-1.5">
                {onLaunchFreeFire && (
                  <button
                    type="button"
                    onClick={onLaunchFreeFire}
                    className="flex min-h-[36px] items-center justify-center rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-2 text-[11px] font-bold text-emerald-300 transition-colors hover:bg-emerald-500/25"
                  >
                    UNLOCK &amp; Play
                  </button>
                )}
                {onResetSession && (
                  <button
                    type="button"
                    onClick={onResetSession}
                    className={`flex min-h-[36px] items-center justify-center rounded-xl border border-white/15 bg-[#08090D] px-2 text-[11px] font-semibold text-zinc-300 transition-colors hover:border-white/30 ${
                      !onLaunchFreeFire ? 'col-span-2' : ''
                    }`}
                  >
                    Reset All OFF
                  </button>
                )}
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
