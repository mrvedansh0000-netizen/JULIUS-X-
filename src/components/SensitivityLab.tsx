import { useState } from 'react';
import { BookmarkPlus, Check, Copy, RotateCcw, SlidersHorizontal, Trash2 } from 'lucide-react';
import {
  AimFocusMode,
  DPI_PRESETS,
  SavedSensitivityPreset,
  generateBestSensitivity,
} from '../utils/sensitivityEngine';

interface SensitivityLabProps {
  densityDpi: number;
  onChangeDpi: (dpi: number) => void;
  aimMode: AimFocusMode;
  onChangeAimMode: (mode: AimFocusMode) => void;
  savedPresets: SavedSensitivityPreset[];
  onSavePreset: (name: string) => void;
  onLoadPreset: (preset: SavedSensitivityPreset) => void;
  onDeletePreset: (id: string) => void;
}

const AIM_MODE_LABELS: Record<AimFocusMode, string> = {
  smooth: 'Smooth Aim',
  'head-drag': 'Head-Drag',
  flick: 'Fast Flick',
};

export function SensitivityLab({
  densityDpi,
  onChangeDpi,
  aimMode,
  onChangeAimMode,
  savedPresets,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
}: SensitivityLabProps) {
  const [presetName, setPresetName] = useState('');
  const [copied, setCopied] = useState(false);

  const profile = generateBestSensitivity(densityDpi, aimMode);

  const metrics = [
    { label: 'General Sensitivity', value: profile.general, range: '50 – 200', base: 165 },
    { label: 'Red Dot Sight', value: profile.redDot, range: '40 – 200', base: 140 },
    { label: '2x Scope', value: profile.scope2x, range: '30 – 200', base: 120 },
    { label: '4x Scope', value: profile.scope4x, range: '20 – 200', base: 95 },
    { label: 'Gyroscope', value: profile.gyro, range: '100 – 400', base: 280 },
  ];

  const handleCopyConfig = async () => {
    const text = [
      `JULIUS X — DPI Calibrated Sensitivity (${densityDpi} DPI, ${AIM_MODE_LABELS[aimMode]})`,
      `General: ${profile.general} | Red Dot: ${profile.redDot}`,
      `2x Scope: ${profile.scope2x} | 4x Scope: ${profile.scope4x}`,
      `Gyroscope: ${profile.gyro}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDetectDeviceDpi = () => {
    const estimated = Math.round((window.devicePixelRatio || 2.5) * 160);
    const clamped = Math.max(240, Math.min(640, estimated));
    onChangeDpi(clamped);
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const label = presetName.trim() || `${densityDpi} DPI ${AIM_MODE_LABELS[aimMode]}`;
    onSavePreset(label);
    setPresetName('');
  };

  return (
    <div className="space-y-8">
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Calibration Inputs */}
        <div className="rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
            <h1 className="font-display text-xl font-bold text-zinc-100">
              DPI Sensitivity Generator
            </h1>
          </div>
          <p className="mt-1 text-sm text-zinc-400">
            Calibrate display DPI and chest-to-head drag responsiveness without touching game memory.
          </p>

          {/* DPI Slider */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <label htmlFor="dpi-slider" className="text-xs font-medium text-zinc-300">
                Display Density (densityDpi)
              </label>
              <span className="font-mono text-sm font-semibold text-zinc-100 tabular-nums">
                {densityDpi} DPI
              </span>
            </div>
            <input
              id="dpi-slider"
              type="range"
              min={240}
              max={640}
              step={10}
              value={densityDpi}
              onChange={(e) => onChangeDpi(Number(e.target.value))}
              className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#0A0B0F] accent-[#FF2E4C]"
            />
            <div className="mt-2 flex justify-between font-mono text-[11px] text-zinc-500">
              <span>240 DPI</span>
              <span>420 Threshold</span>
              <span>640 DPI</span>
            </div>
          </div>

          {/* Preset Quick Buttons */}
          <div className="mt-5">
            <div className="text-xs font-medium text-zinc-300">Device Presets</div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {DPI_PRESETS.map((preset) => (
                <button
                  key={preset.dpi}
                  type="button"
                  onClick={() => onChangeDpi(preset.dpi)}
                  className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    densityDpi === preset.dpi
                      ? 'border-zinc-100 bg-zinc-100 text-[#07070A]'
                      : 'border-white/[0.08] bg-[#0A0B0F] text-zinc-300 hover:border-white/25'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
              <button
                type="button"
                onClick={handleDetectDeviceDpi}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0A0B0F] px-3 py-1.5 text-xs font-medium text-zinc-300 whitespace-nowrap hover:border-white/25 hover:text-zinc-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Estimate Browser DPI</span>
              </button>
            </div>
          </div>

          {/* Aim Focus Segmented Toggle */}
          <div className="mt-6">
            <div className="text-xs font-medium text-zinc-300">Aim Calibration Curve</div>
            <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl border border-white/[0.08] bg-[#0A0B0F] p-1">
              <button
                type="button"
                onClick={() => onChangeAimMode('smooth')}
                className={`min-h-[42px] rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  aimMode === 'smooth'
                    ? 'bg-emerald-500 text-[#07070A]'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                Smooth (0.88x)
              </button>
              <button
                type="button"
                onClick={() => onChangeAimMode('head-drag')}
                className={`min-h-[42px] rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  aimMode === 'head-drag'
                    ? 'bg-[#FF2E4C] text-white'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                Head-Drag (1.18x)
              </button>
              <button
                type="button"
                onClick={() => onChangeAimMode('flick')}
                className={`min-h-[42px] rounded-lg px-2 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  aimMode === 'flick'
                    ? 'bg-amber-400 text-[#07070A]'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                Flick (1.10x)
              </button>
            </div>
            <p className="mt-2 text-xs text-zinc-400">
              {aimMode === 'head-drag'
                ? 'Boosts General and Red Dot drag speed (1.18x) so upward thumb swipes clear the chest hitbox, while tightening 2x/4x scopes (0.94x) to hold head level.'
                : aimMode === 'smooth'
                  ? 'Reduces horizontal jitter (0.88x) for steady recoil tracking at mid range.'
                  : 'Increases rotational swipe response (1.10x) for rapid close-quarters target switching.'}
            </p>
          </div>

          {/* Active Math Breakdown */}
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-4 font-mono text-xs tabular-nums">
            <div>
              <div className="text-zinc-400">baseFactor</div>
              <div className="mt-0.5 text-sm font-semibold text-zinc-100">
                {profile.baseFactor.toFixed(2)} ({densityDpi > 420 ? '> 420 DPI' : '<= 420 DPI'})
              </div>
            </div>
            <div>
              <div className="text-zinc-400">controlMultiplier</div>
              <div className="mt-0.5 text-sm font-semibold text-zinc-100">
                {profile.controlMultiplier.toFixed(2)} ({AIM_MODE_LABELS[aimMode]})
              </div>
            </div>
          </div>
        </div>

        {/* Computed Sensitivity Profile Output */}
        <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl p-6 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-zinc-100">
                  Calibrated Sensitivity Profile
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Clamped output ready to apply in game settings.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyConfig}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#0A0B0F] px-4 py-2 text-xs font-semibold text-zinc-100 whitespace-nowrap transition-colors hover:border-white/30"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Copied Profile</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Values</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl border border-white/[0.08] bg-[#0A0B0F] p-4"
                >
                  <div className="text-xs font-medium text-zinc-400">{m.label}</div>
                  <div className="mt-2 font-mono text-3xl font-semibold text-zinc-100 tabular-nums">
                    {m.value}
                  </div>
                  <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-zinc-500">
                    <span>Base: {m.base}</span>
                    <span>Clamp: {m.range}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Save Preset Form */}
          <form onSubmit={handleSaveSubmit} className="mt-6 flex flex-col gap-3 border-t border-white/[0.08] pt-5 sm:flex-row">
            <input
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="Profile name (e.g. FF India Head-Drag 480 DPI)"
              aria-label="Sensitivity preset name"
              className="min-h-[44px] flex-1 rounded-lg border border-white/[0.08] bg-[#0A0B0F] px-3.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#FF2E4C] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#FF2E4C] px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#FF4762]"
            >
              <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
              <span>Save Preset</span>
            </button>
          </form>
        </div>
      </section>

      {/* Saved Presets List */}
      <section className="rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl p-6">
        <h2 className="font-display text-lg font-semibold text-zinc-100">
          Saved Sensitivity Presets ({savedPresets.length})
        </h2>
        <p className="mt-0.5 text-xs text-zinc-400">
          Stored locally in your browser so your calibrated profiles persist across sessions.
        </p>

        {savedPresets.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-white/10 bg-[#0A0B0F] p-6 text-center text-xs text-zinc-400">
            No saved sensitivity presets yet. Adjust DPI above and click Save Preset.
          </div>
        ) : (
          <div className="mt-5 divide-y divide-white/[0.07] border-t border-white/[0.07]">
            {savedPresets.map((preset) => {
              const modeLabel =
                preset.aimMode !== undefined
                  ? AIM_MODE_LABELS[preset.aimMode]
                  : preset.smoothAimFocus
                    ? 'Smooth Aim'
                    : 'Fast Flick';
              return (
                <div
                  key={preset.id}
                  className="flex flex-col justify-between gap-4 py-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-zinc-100">
                      <span>{preset.name}</span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="font-mono text-xs text-zinc-400 tabular-nums">
                        {preset.densityDpi} DPI
                      </span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="text-xs text-zinc-400">{modeLabel}</span>
                    </div>
                    <div className="mt-1 font-mono text-xs text-zinc-400 tabular-nums">
                      Gen {preset.profile.general} / Red Dot {preset.profile.redDot} / 2x {preset.profile.scope2x} / 4x {preset.profile.scope4x} / Gyro {preset.profile.gyro}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onLoadPreset(preset)}
                      className="min-h-[38px] rounded-lg border border-white/15 bg-[#0A0B0F] px-3.5 py-1.5 text-xs font-semibold text-zinc-100 whitespace-nowrap hover:border-white/30"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePreset(preset.id)}
                      aria-label={`Delete preset ${preset.name}`}
                      className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:border-[#FF2E4C]/50 hover:text-[#FF2E4C]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
