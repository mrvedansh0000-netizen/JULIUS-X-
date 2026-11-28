import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BellOff,
  ChevronRight,
  CircleDot,
  Crosshair,
  Flame,
  Gauge,
  Sun,
  Zap,
} from 'lucide-react';

export type GamePerformanceMode = 'eco' | 'balanced' | 'rise' | 'diablo';

interface InGameSpaceDrawerProps {
  open: boolean;
  onClose: () => void;
  perfMode: GamePerformanceMode;
  onChangePerfMode: (mode: GamePerformanceMode) => void;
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
  onInstantBoost: () => void;
  fps: number;
  lockStrength: number;
}

const PERF_MODES: { id: GamePerformanceMode; label: string; sub: string }[] = [
  { id: 'eco', label: 'Eco', sub: '60 FPS Cap' },
  { id: 'balanced', label: 'Balance', sub: '90 FPS' },
  { id: 'rise', label: 'Rise', sub: '120 FPS' },
  { id: 'diablo', label: 'Burn', sub: 'Max Clock' },
];

export function InGameSpaceDrawer({
  open,
  onClose,
  perfMode,
  onChangePerfMode,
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
  onInstantBoost,
  fps,
  lockStrength,
}: InGameSpaceDrawerProps) {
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
          className="absolute bottom-2 right-2 top-2 z-30 flex w-72 max-w-[85%] flex-col justify-between overflow-y-auto rounded-xl border border-white/15 bg-[#111217]/95 p-4 shadow-2xl backdrop-blur-xl"
        >
          <div className="space-y-4">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
              <div>
                <div className="font-display text-xs font-bold tracking-wider text-zinc-100">
                  GAME SPACE DECK
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
                  {fps} FPS · Lock {lockStrength}%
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

            {/* Performance Profile Switcher */}
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-300">
                <Flame className="h-3.5 w-3.5 text-[#FF2E4C]" aria-hidden="true" />
                <span>Performance Mode</span>
              </div>
              <div className="mt-2 grid grid-cols-4 gap-1 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-1">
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

            {/* Smart Head-Zone Trigger & Shoulder Triggers */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-300">
                <Crosshair className="h-3.5 w-3.5 text-[#FF2E4C]" aria-hidden="true" />
                <span>Smart Trigger &amp; Aim Assist</span>
              </div>

              <button
                type="button"
                onClick={onToggleSmartTrigger}
                className={`flex min-h-[38px] w-full items-center justify-between rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                  smartTriggerEnabled
                    ? 'border-[#10B981]/45 bg-[#10B981]/10 text-emerald-400'
                    : 'border-white/[0.08] bg-[#0A0B0F] text-zinc-300'
                }`}
              >
                <span className="font-medium">Smart Head-Zone Cue</span>
                <span className="font-mono text-[11px] font-semibold">
                  {smartTriggerEnabled ? 'Armed' : 'Off'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleShoulderTriggers}
                className={`flex min-h-[38px] w-full items-center justify-between rounded-lg border px-3 py-1.5 text-xs transition-colors ${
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
            </div>

            {/* In-Game Head-Drag Touch Gain Slider */}
            <div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-300">
                  <Gauge className="h-3.5 w-3.5 text-[#FF2E4C]" aria-hidden="true" />
                  <span>Head-Drag Touch Boost</span>
                </span>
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
                className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#0A0B0F] accent-[#FF2E4C]"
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
                className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#0A0B0F] accent-zinc-100"
              />
            </div>

            {/* Quick In-Match Toggles */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={onToggleDnd}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-lg border px-1.5 text-[10px] font-medium transition-colors ${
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
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-lg border px-1.5 text-[10px] font-medium transition-colors ${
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
                className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-lg border px-1.5 text-[10px] font-medium transition-colors ${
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

          {/* Instant Lag-Kill Action */}
          <button
            type="button"
            onClick={onInstantBoost}
            className="mt-4 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#FF2E4C] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#FF4762]"
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>One-Tap RAM &amp; Ping Clean</span>
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
