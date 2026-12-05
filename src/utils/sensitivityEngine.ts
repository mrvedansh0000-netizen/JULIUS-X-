export type AimFocusMode = 'smooth' | 'head-drag' | 'flick';
export type WeaponAimType = 'one-tap' | 'smg-spray';
export type MacroLevel = 'off' | 'pro' | 'max';
export type FpsExpanderTier = 'off' | '40to60' | '60to90' | '90to120';
export type TouchRateTier = 'standard' | '240hz' | '360hz';
export type BotTargetZone = 'head' | 'neck' | 'chest';
export type GpuScaleTier = 'native' | 'smooth' | 'ultra-light';

export interface MacroConfig {
  level: MacroLevel;
  speedMs: number;
  liftPx: number;
  jHook: boolean;
  stage1BreakPct?: number;
}

export interface SensitivityProfile {
  general: number;
  redDot: number;
  scope2x: number;
  scope4x: number;
  gyro: number;
  baseFactor: number;
  controlMultiplier: number;
  touchMultiplier: number;
  mode: AimFocusMode;
  weaponType: WeaponAimType;
}

export interface SavedSensitivityPreset {
  id: string;
  name: string;
  densityDpi: number;
  aimMode: AimFocusMode;
  weaponType?: WeaponAimType;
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

export const GPU_SCALE_OPTIONS: {
  tier: GpuScaleTier;
  label: string;
  shortLabel: string;
  scale: number;
  description: string;
}[] = [
  {
    tier: 'native',
    label: '1.0x Native',
    shortLabel: '1.0x',
    scale: 1.0,
    description: 'Full native resolution for flagship GPUs with high thermal headroom.',
  },
  {
    tier: 'smooth',
    label: '0.75x Smooth',
    shortLabel: '0.75x',
    scale: 0.75,
    description: 'Balanced 0.75x GameManager scale — sharper visuals with steady high FPS.',
  },
  {
    tier: 'ultra-light',
    label: '0.65x Low-End Zero-Lag',
    shortLabel: '0.65x',
    scale: 0.65,
    description: 'Cuts GPU pixel fill load by ~58% so 3GB/4GB RAM low-end phones run stutter-free.',
  },
];

export const FPS_EXPANDER_OPTIONS: {
  tier: FpsExpanderTier;
  label: string;
  shortLabel: string;
  targetHz: number | null;
  downscale: number;
  description: string;
}[] = [
  {
    tier: 'off',
    label: 'OFF (Native)',
    shortLabel: 'OFF',
    targetHz: null,
    downscale: 1.0,
    description: 'Uses phone default refresh rate and native 1.0x render scale.',
  },
  {
    tier: '40to60',
    label: '40 → 60 FPS',
    shortLabel: '40→60',
    targetHz: 60,
    downscale: 0.65,
    description: 'Lowers render load (0.65x) so low-end 40 FPS phones lock steady 60 FPS safely.',
  },
  {
    tier: '60to90',
    label: '60 → 90 FPS',
    shortLabel: '60→90',
    targetHz: 90,
    downscale: 0.75,
    description: 'Unlocks 90Hz panel sync + 0.75x scale on 90/120Hz capable screens.',
  },
  {
    tier: '90to120',
    label: '90 → 120 FPS',
    shortLabel: '90→120',
    targetHz: 120,
    downscale: 0.75,
    description: 'Unlocks 120Hz peak refresh + 0.75x scale for ultra-fluid matches.',
  },
];

export const TOUCH_RATE_OPTIONS: {
  tier: TouchRateTier;
  label: string;
  hz: number;
  multiplier: number;
  pointerSpeed: number;
  description: string;
}[] = [
  {
    tier: 'standard',
    label: 'Standard',
    hz: 120,
    multiplier: 1.0,
    pointerSpeed: 0,
    description: 'Stock touch pointer curve & default touch response.',
  },
  {
    tier: '240hz',
    label: '240Hz Fast',
    hz: 240,
    multiplier: 1.08,
    pointerSpeed: 5,
    description: 'Pointer Speed 5/7 + shortened long-press delay for faster swipe response.',
  },
  {
    tier: '360hz',
    label: '360Hz Turbo',
    hz: 360,
    multiplier: 1.15,
    pointerSpeed: 7,
    description: 'Max Pointer Speed 7/7 + 0ms UI animation latency for instant PC-like drag flicks.',
  },
];

export const BOT_ZONE_PROFILES: Record<
  BotTargetZone,
  {
    zone: BotTargetZone;
    label: string;
    horizonOffsetY: number;
    yOffsetFromCenterPx: number;
    oneTapLiftPx: number;
    smgLiftPx: number;
    stage1BreakPct: number;
    note: string;
  }
> = {
  head: {
    zone: 'head',
    label: 'Head',
    horizonOffsetY: -18,
    yOffsetFromCenterPx: -26,
    oneTapLiftPx: 280,
    smgLiftPx: 185,
    stage1BreakPct: 68,
    note: 'PC 2-Stage curve: fast chest-break snap + soft deceleration brake inside head hitbox.',
  },
  neck: {
    zone: 'neck',
    label: 'Neck',
    horizonOffsetY: -6,
    yOffsetFromCenterPx: -8,
    oneTapLiftPx: 215,
    smgLiftPx: 150,
    stage1BreakPct: 62,
    note: 'Balanced upper-chest-to-jaw drag lift to reduce over-dragging on close targets.',
  },
  chest: {
    zone: 'chest',
    label: 'Chest',
    horizonOffsetY: 10,
    yOffsetFromCenterPx: 14,
    oneTapLiftPx: 145,
    smgLiftPx: 115,
    stage1BreakPct: 55,
    note: 'Compact torso stability lift for close-range SMG bursts.',
  },
};

export function getTouchRateMultiplier(tier: TouchRateTier): number {
  return TOUCH_RATE_OPTIONS.find((o) => o.tier === tier)?.multiplier ?? 1.0;
}

export function getFpsExpanderConfig(tier: FpsExpanderTier) {
  return FPS_EXPANDER_OPTIONS.find((o) => o.tier === tier) ?? FPS_EXPANDER_OPTIONS[0];
}

export function getGpuScaleConfig(tier: GpuScaleTier) {
  return GPU_SCALE_OPTIONS.find((o) => o.tier === tier) ?? GPU_SCALE_OPTIONS[1];
}

export const POCO_M7_PRESET = {
  deviceName: 'POCO M7 / M7 Pro 5G',
  densityDpi: 440,
  aimMode: 'head-drag' as AimFocusMode,
  weaponType: 'one-tap' as WeaponAimType,
  precisionLockStrength: 88,
  horizonOffsetY: -18,
  reticleScale: 1.0,
  gpuScaleTier: 'smooth' as GpuScaleTier,
  smoothRenderScale: 0.75,
  pointerSpeed: 7,
  fpsExpanderTier: '90to120' as FpsExpanderTier,
  touchRateTier: '360hz' as TouchRateTier,
  botTargetZone: 'head' as BotTargetZone,
  macro: {
    level: 'max' as MacroLevel,
    speedMs: 75,
    liftPx: 280,
    jHook: true,
    stage1BreakPct: 68,
  },
};

export const LOW_END_ZERO_LAG_PRESET = {
  deviceName: 'Universal Low-End (3GB–4GB RAM)',
  densityDpi: 360,
  aimMode: 'head-drag' as AimFocusMode,
  weaponType: 'one-tap' as WeaponAimType,
  precisionLockStrength: 90,
  horizonOffsetY: -18,
  reticleScale: 0.95,
  gpuScaleTier: 'ultra-light' as GpuScaleTier,
  smoothRenderScale: 0.65,
  pointerSpeed: 7,
  fpsExpanderTier: '40to60' as FpsExpanderTier,
  touchRateTier: '360hz' as TouchRateTier,
  botTargetZone: 'head' as BotTargetZone,
  macro: {
    level: 'max' as MacroLevel,
    speedMs: 70,
    liftPx: 265,
    jHook: true,
    stage1BreakPct: 70,
  },
};

export interface WeaponClassPreset {
  id: string;
  label: string;
  sub: string;
  densityDpi: number;
  aimMode: AimFocusMode;
  weaponType: WeaponAimType;
  macro: MacroConfig;
}

export const WEAPON_CLASS_PRESETS: WeaponClassPreset[] = [
  {
    id: 'deagle-m1887',
    label: 'Desert Eagle / M1887',
    sub: 'Snap 1-Tap · High Lift',
    densityDpi: 440,
    aimMode: 'head-drag',
    weaponType: 'one-tap',
    macro: { level: 'max', speedMs: 72, liftPx: 285, jHook: true, stage1BreakPct: 70 },
  },
  {
    id: 'woodpecker-ac80',
    label: 'Woodpecker / AC80',
    sub: 'Mid-Range Tap',
    densityDpi: 420,
    aimMode: 'head-drag',
    weaponType: 'one-tap',
    macro: { level: 'max', speedMs: 78, liftPx: 265, jHook: true, stage1BreakPct: 68 },
  },
  {
    id: 'mp40-ump',
    label: 'MP40 / UMP Spray',
    sub: 'Controlled Recoil',
    densityDpi: 400,
    aimMode: 'smooth',
    weaponType: 'smg-spray',
    macro: { level: 'pro', speedMs: 145, liftPx: 185, jHook: false, stage1BreakPct: 62 },
  },
  {
    id: 'awm-sniper',
    label: 'AWM / Sniper Flick',
    sub: 'Fast Scope Snap',
    densityDpi: 480,
    aimMode: 'flick',
    weaponType: 'one-tap',
    macro: { level: 'pro', speedMs: 65, liftPx: 230, jHook: false, stage1BreakPct: 64 },
  },
];

export function getRecommendedMacro(
  level: MacroLevel,
  weaponType: WeaponAimType,
  botTargetZone: BotTargetZone = 'head',
): MacroConfig {
  const zoneCfg = BOT_ZONE_PROFILES[botTargetZone];
  if (level === 'off') {
    return { level: 'off', speedMs: 110, liftPx: 200, jHook: false, stage1BreakPct: 60 };
  }
  if (weaponType === 'smg-spray') {
    const baseLift = zoneCfg.smgLiftPx;
    return level === 'max'
      ? {
          level: 'max',
          speedMs: 145,
          liftPx: baseLift,
          jHook: false,
          stage1BreakPct: zoneCfg.stage1BreakPct,
        }
      : {
          level: 'pro',
          speedMs: 185,
          liftPx: Math.max(110, baseLift - 30),
          jHook: false,
          stage1BreakPct: zoneCfg.stage1BreakPct,
        };
  }
  const baseLift = zoneCfg.oneTapLiftPx;
  return level === 'max'
    ? {
        level: 'max',
        speedMs: 75,
        liftPx: baseLift,
        jHook: true,
        stage1BreakPct: zoneCfg.stage1BreakPct,
      }
    : {
        level: 'pro',
        speedMs: 95,
        liftPx: Math.max(120, baseLift - 45),
        jHook: true,
        stage1BreakPct: zoneCfg.stage1BreakPct,
      };
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function generateBestSensitivity(
  densityDpi: number,
  aimModeOrSmooth: AimFocusMode | boolean,
  weaponType: WeaponAimType = 'one-tap',
  touchRateTier: TouchRateTier = 'standard',
): SensitivityProfile {
  const mode: AimFocusMode =
    typeof aimModeOrSmooth === 'boolean'
      ? aimModeOrSmooth
        ? 'smooth'
        : 'flick'
      : aimModeOrSmooth;

  const baseFactor = densityDpi > 420 ? 0.92 : 1.05;
  const weaponFactor = weaponType === 'one-tap' ? 1.06 : 0.95;
  const touchMultiplier = getTouchRateMultiplier(touchRateTier);

  if (mode === 'head-drag') {
    const dragMultiplier = 1.18 * weaponFactor;
    const scopePrecision = weaponType === 'one-tap' ? 0.92 : 0.98;
    return {
      general: clamp(Math.trunc(165 * baseFactor * dragMultiplier * touchMultiplier), 50, 200),
      redDot: clamp(Math.trunc(140 * baseFactor * dragMultiplier * touchMultiplier), 40, 200),
      scope2x: clamp(Math.trunc(120 * baseFactor * scopePrecision * touchMultiplier), 30, 200),
      scope4x: clamp(Math.trunc(95 * baseFactor * scopePrecision * touchMultiplier), 20, 200),
      gyro: clamp(Math.trunc(280 * baseFactor * 1.05 * touchMultiplier), 100, 400),
      baseFactor,
      controlMultiplier: Number(dragMultiplier.toFixed(2)),
      touchMultiplier,
      mode,
      weaponType,
    };
  }

  const controlMultiplier = (mode === 'smooth' ? 0.88 : 1.1) * weaponFactor;

  return {
    general: clamp(Math.trunc(165 * baseFactor * controlMultiplier * touchMultiplier), 50, 200),
    redDot: clamp(Math.trunc(140 * baseFactor * controlMultiplier * touchMultiplier), 40, 200),
    scope2x: clamp(Math.trunc(120 * baseFactor * controlMultiplier * touchMultiplier), 30, 200),
    scope4x: clamp(Math.trunc(95 * baseFactor * controlMultiplier * touchMultiplier), 20, 200),
    gyro: clamp(Math.trunc(280 * baseFactor * touchMultiplier), 100, 400),
    baseFactor,
    controlMultiplier: Number(controlMultiplier.toFixed(2)),
    touchMultiplier,
    mode,
    weaponType,
  };
}

export const DPI_PRESETS = [
  { label: 'POCO M7 Optimal (440 DPI)', dpi: 440 },
  { label: 'Low-End Smooth (360 DPI)', dpi: 360 },
  { label: 'Balanced FHD (400 DPI)', dpi: 400 },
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
    packageName: 'com.dts.freefireth',
    title: 'Free Fire',
    genre: 'Tactical Shooter',
    autoBoost: true,
    targetFps: 90,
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
];
