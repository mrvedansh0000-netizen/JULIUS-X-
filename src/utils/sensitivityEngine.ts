export type AimFocusMode = 'smooth' | 'head-drag' | 'flick';

export interface SensitivityProfile {
  general: number;
  redDot: number;
  scope2x: number;
  scope4x: number;
  gyro: number;
  baseFactor: number;
  controlMultiplier: number;
  mode: AimFocusMode;
}

export interface SavedSensitivityPreset {
  id: string;
  name: string;
  densityDpi: number;
  aimMode: AimFocusMode;
  smoothAimFocus?: boolean;
  profile: SensitivityProfile;
  createdAt: string;
}

export interface DetectedGame {
  packageName: string;
  title: string;
  genre: string;
  autoBoost: boolean;
  targetFps: number;
  lastBoostedAt?: string;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * TypeScript implementation of SensitivityGenerator.kt
 * densityDpi > 420 -> baseFactor = 0.92f else 1.05f
 * smooth: 0.88x steady control
 * head-drag: 1.18x General/RedDot for chest-to-head upward swipe, 0.94x Scopes to avoid head overshoot
 * flick: 1.10x fast flick
 */
export function generateBestSensitivity(
  densityDpi: number,
  aimModeOrSmooth: AimFocusMode | boolean,
): SensitivityProfile {
  const mode: AimFocusMode =
    typeof aimModeOrSmooth === 'boolean'
      ? aimModeOrSmooth
        ? 'smooth'
        : 'flick'
      : aimModeOrSmooth;

  const baseFactor = densityDpi > 420 ? 0.92 : 1.05;

  if (mode === 'head-drag') {
    const dragMultiplier = 1.18;
    const scopePrecision = 0.94;
    return {
      general: clamp(Math.trunc(165 * baseFactor * dragMultiplier), 50, 200),
      redDot: clamp(Math.trunc(140 * baseFactor * dragMultiplier), 40, 200),
      scope2x: clamp(Math.trunc(120 * baseFactor * scopePrecision), 30, 200),
      scope4x: clamp(Math.trunc(95 * baseFactor * scopePrecision), 20, 200),
      gyro: clamp(Math.trunc(280 * baseFactor * 1.05), 100, 400),
      baseFactor,
      controlMultiplier: dragMultiplier,
      mode,
    };
  }

  const controlMultiplier = mode === 'smooth' ? 0.88 : 1.1;

  return {
    general: clamp(Math.trunc(165 * baseFactor * controlMultiplier), 50, 200),
    redDot: clamp(Math.trunc(140 * baseFactor * controlMultiplier), 40, 200),
    scope2x: clamp(Math.trunc(120 * baseFactor * controlMultiplier), 30, 200),
    scope4x: clamp(Math.trunc(95 * baseFactor * controlMultiplier), 20, 200),
    gyro: clamp(Math.trunc(280 * baseFactor), 100, 400),
    baseFactor,
    controlMultiplier,
    mode,
  };
}

export const DPI_PRESETS = [
  { label: 'Compact HD (320 DPI)', dpi: 320 },
  { label: 'Balanced FHD (400 DPI)', dpi: 400 },
  { label: 'High-Density AMOLED (440 DPI)', dpi: 440 },
  { label: 'Flagship QHD+ (480 DPI)', dpi: 480 },
  { label: 'Ultra Pixel Density (560 DPI)', dpi: 560 },
];

export const DEFAULT_GAMES: DetectedGame[] = [
  {
    packageName: 'com.dts.freefiremax',
    title: 'Free Fire MAX',
    genre: 'Tactical Shooter',
    autoBoost: true,
    targetFps: 120,
  },
  {
    packageName: 'com.dts.freefireindia',
    title: 'Free Fire India',
    genre: 'Tactical Shooter',
    autoBoost: true,
    targetFps: 120,
  },
  {
    packageName: 'com.pubg.imobile',
    title: 'Battlegrounds Mobile India',
    genre: 'Battle Royale',
    autoBoost: true,
    targetFps: 90,
  },
  {
    packageName: 'com.activision.callofduty.shooter',
    title: 'Call of Duty: Mobile',
    genre: 'FPS Arena',
    autoBoost: true,
    targetFps: 120,
  },
  {
    packageName: 'com.tencent.ig',
    title: 'PUBG Mobile Global',
    genre: 'Battle Royale',
    autoBoost: true,
    targetFps: 90,
  },
];
