import { AnimatePresence, motion } from 'motion/react';
import {
  BellOff,
  ChevronRight,
  CircleDot,
  Crosshair,
  Flame,
  Gauge,
  Sun,
  Target,
  ThermometerSnowflake,
  Zap,
} from 'lucide-react';

import {
  BotTargetZone,
  FPS_EXPANDER_OPTIONS,
  FpsExpanderTier,
  GPU_SCALE_OPTIONS,
  GpuScaleTier,
  MacroLevel,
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
  onLaunchFreeFire?: () => void;
  onResetSession?: () => void;
  onInstantBoost: () => void;
  fps: number;
  touchPollingHz: number;
  lockStrength: number;
}

const PERF_MODES: { id: GamePerformanceMode; label: string; sub: string }[] = [
  { id: 'eco', label: 'Eco', sub: 'Save Heat' },
  { id: 'balanced', label: 'Balance', sub: 'Steady' },
  { id: 'rise', label: 'Rise', sub: 'High FPS' },
  { id: 'diablo', label: 'Diablo', sub: 'Max Boost' },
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
  weaponType = 'one-tap',
  onChangeWeaponType,
  onLaunchFreeFire,
  onResetSession,
  onInstantBoost,
  fps,
  touchPollingHz,
  lockStrength,
}: InGameSpaceDrawerProps) {
  const posClasses =
    positioning === 'fixed'
      ? 'fixed bottom-3 right-3 top-16 z-50'
      : 'absolute bottom-2 right-2 top-2 z-30';

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          aria-label="In-Game Space Control Drawer"
          initial={{ x: '100%', opacity: 0.7 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0.7 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className={`${posClasses} flex w-80 max-w-[90%] flex-col justify-between overflow-y-auto rounded-xl border border-white/15 bg-[#111217]/95 p-4 shadow-2xl backdrop-blur-xl`}
        >
          <div className="space-y-4">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
              <div>
                <div className="font-display text-xs font-bold tracking-wider text-zinc-100">
                  FLOATING GAME SPACE
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
                  {fps} FPS · {touchPollingHz}Hz Touch · Lock {lockStrength}%
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close in-game space drawer"
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-white/15 bg-[#0A0B0F] text-zinc-300 transition-colors hover:border-white/30 hover:text-zinc-100"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* FPS Expander Tier */}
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
              <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-1">
                {FPS_EXPANDER_OPTIONS.map((opt) => (
                  <button
                    key={opt.tier}
                    type="button"
                    onClick={() => onChangeFpsExpanderTier(opt.tier)}
                    className={`min-h-[32px] rounded-md px-1 text-[10px] font-bold transition-colors ${
                      fpsExpanderTier === opt.tier
                        ? opt.tier === 'off'
                          ? 'bg-zinc-200 text-[#07070A]'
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
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-300">
                <span>Touch Sample Rate</span>
                <span className="font-mono text-sky-400">{touchPollingHz}Hz</span>
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-1">
                {TOUCH_RATE_OPTIONS.map((opt) => (
                  <button
                    key={opt.tier}
                    type="button"
                    onClick={() => onChangeTouchRateTier(opt.tier)}
                    className={`min-h-[32px] rounded-md px-1 text-[10px] font-bold transition-colors ${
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

            {/* GPU Render Scale (Zero-Lag Low-End Control) */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-300">
                <span>GPU Render Scale</span>
                <span className="font-mono text-amber-400">
                  {GPU_SCALE_OPTIONS.find((o) => o.tier === gpuScaleTier)?.shortLabel}
                </span>
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-1">
                {GPU_SCALE_OPTIONS.map((opt) => (
                  <button
                    key={opt.tier}
                    type="button"
                    onClick={() => onChangeGpuScaleTier(opt.tier)}
                    className={`min-h-[32px] rounded-md px-1 text-[10px] font-bold transition-colors ${
                      gpuScaleTier === opt.tier
                        ? opt.tier === 'native'
                          ? 'bg-zinc-200 text-[#07070A]'
                          : 'bg-amber-400 text-[#07070A]'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {opt.tier === 'ultra-light' ? '0.65x Low' : opt.shortLabel}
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
              <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-1">
                {(['head', 'neck', 'chest'] as BotTargetZone[]).map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => onChangeBotTargetZone(z)}
                    className={`min-h-[32px] rounded-md text-[10px] font-bold uppercase transition-colors ${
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

            {/* Performance Profile Switcher */}
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-300">
                <Flame className="h-3.5 w-3.5 text-[#FF2E4C]" aria-hidden="true" />
                <span>Performance Profile</span>
              </div>
              <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-1">
                {PERF_MODES.map((m) => {
                  const active = perfMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChangePerfMode(m.id)}
                      className={`rounded-md py-1.5 text-center transition-colors ${
                        active
                          ? m.id === 'diablo'
                            ? 'bg-[#FF2E4C] text-white'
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

            {/* Smart Trigger & Macro */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={onToggleSmartTrigger}
                className={`flex min-h-[36px] w-full items-center justify-between rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                  smartTriggerEnabled
                    ? 'border-[#10B981]/45 bg-[#10B981]/10 text-emerald-400'
                    : 'border-white/[0.08] bg-[#0A0B0F] text-zinc-300'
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
                className={`flex min-h-[36px] w-full items-center justify-between rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                  thermalGuard
                    ? 'border-sky-500/45 bg-sky-500/10 text-sky-300'
                    : 'border-white/[0.08] bg-[#0A0B0F] text-zinc-300'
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
                className={`flex min-h-[36px] w-full items-center justify-between rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                  shoulderTriggersEnabled
                    ? 'border-white/25 bg-white/[0.06] text-zinc-100'
                    : 'border-white/[0.08] bg-[#0A0B0F] text-zinc-400'
                }`}
              >
                <span className="font-medium">L / R Touch Triggers</span>
                <span className="font-mono text-[11px] font-semibold">
                  {shoulderTriggersEnabled ? 'Shown' : 'Hidden'}
                </span>
              </button>

              {onChangeWeaponType && (
                <div className="pt-1">
                  <div className="mb-1.5 text-[11px] font-semibold text-zinc-300">
                    Gun Drag Profile
                  </div>
                  <div className="grid grid-cols-2 gap-1 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-1">
                    <button
                      type="button"
                      onClick={() => onChangeWeaponType('one-tap')}
                      className={`min-h-[30px] rounded-md text-[11px] font-bold transition-colors ${
                        weaponType === 'one-tap'
                          ? 'bg-[#FF2E4C] text-white'
                          : 'text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      One-Tap
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeWeaponType('smg-spray')}
                      className={`min-h-[30px] rounded-md text-[11px] font-bold transition-colors ${
                        weaponType === 'smg-spray'
                          ? 'bg-emerald-500 text-[#07070A]'
                          : 'text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      SMG Spray
                    </button>
                  </div>
                </div>
              )}

              {onChangeMacroLevel && (
                <div className="pt-1">
                  <div className="mb-1.5 text-[11px] font-semibold text-zinc-300">
                    Head-Drag Macro Assist
                  </div>
                  <div className="grid grid-cols-3 gap-1 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-1">
                    {(['off', 'pro', 'max'] as MacroLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onChangeMacroLevel(lvl)}
                        className={`min-h-[30px] rounded-md text-[11px] font-bold uppercase transition-colors ${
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
            </div>

            {/* In-Game Head-Drag Touch Gain Slider */}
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
                className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#0A0B0F] accent-[#FF2E4C]"
              />
            </div>

            {/* In-Game Brightness Lock Slider */}
            <div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-300">
                  <Sun className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
                  <span>Screen Brightness Lock</span>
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
                className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#0A0B0F] accent-zinc-100"
              />
            </div>

            {/* Quick In-Match Toggles */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={onToggleDnd}
                className={`flex min-h-[42px] flex-col items-center justify-center gap-1 rounded-lg border px-1.5 text-[10px] font-medium transition-colors ${
                  dndEnabled
                    ? 'border-[#10B981]/45 bg-[#10B981]/10 text-emerald-400'
                    : 'border-white/[0.08] bg-[#0A0B0F] text-zinc-400'
                }`}
              >
                <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>DND</span>
              </button>

              <button
                type="button"
                onClick={onToggleCircularOverlay}
                className={`flex min-h-[42px] flex-col items-center justify-center gap-1 rounded-lg border px-1.5 text-[10px] font-medium transition-colors ${
                  circularOverlayEnabled
                    ? 'border-[#FF2E4C]/50 bg-[#FF2E4C]/12 text-[#FF2E4C]'
                    : 'border-white/[0.08] bg-[#0A0B0F] text-zinc-400'
                }`}
              >
                <CircleDot className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ring</span>
              </button>

              <button
                type="button"
                onClick={onToggleHorizon}
                className={`flex min-h-[42px] flex-col items-center justify-center gap-1 rounded-lg border px-1.5 text-[10px] font-medium transition-colors ${
                  horizonEnabled
                    ? 'border-white/25 bg-white/[0.06] text-zinc-100'
                    : 'border-white/[0.08] bg-[#0A0B0F] text-zinc-400'
                }`}
              >
                <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Horizon</span>
              </button>
            </div>
          </div>

          {/* Bottom Floating Actions: Instant RAM/Ping Clean · Launch Free Fire · Reset */}
          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={onInstantBoost}
              className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#FF2E4C] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#FF4762]"
            >
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>One-Tap RAM &amp; Ping Clean</span>
            </button>

            {(onLaunchFreeFire || onResetSession) && (
              <div className="grid grid-cols-2 gap-1.5">
                {onLaunchFreeFire && (
                  <button
                    type="button"
                    onClick={onLaunchFreeFire}
                    className="flex min-h-[36px] items-center justify-center rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-2 text-[11px] font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25"
                  >
                    Launch Free Fire
                  </button>
                )}
                {onResetSession && (
                  <button
                    type="button"
                    onClick={onResetSession}
                    className={`flex min-h-[36px] items-center justify-center rounded-lg border border-white/15 bg-[#0A0B0F] px-2 text-[11px] font-semibold text-zinc-300 transition-colors hover:border-white/30 ${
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
