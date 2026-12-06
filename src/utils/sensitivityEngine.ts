export type AimFocusMode = 'smooth' | 'head-drag' | 'flick';
export type WeaponAimType = 'hybrid' | 'one-tap' | 'smg-spray';
export type MacroLevel = 'off' | 'pro' | 'max';
export type FpsExpanderTier = 'off' | '40to60' | '60to90' | '90to120' | 'spoof144';
export type TouchRateTier = 'standard' | '240hz' | '360hz';
export type BotTargetZone = 'head' | 'neck' | 'chest';
export type GpuScaleTier = 'native' | 'smooth' | 'ultra-light' | 'potato';
export type SpoofDeviceProfile = 'off' | 's24-ultra' | 'rog8' | 'iqoo12';

export interface MacroConfig {
  level: MacroLevel;
  speedMs: number;
  liftPx: number;
  jHook: boolean;
  stage1BreakPct?: number;
}

export interface MultiComboNode {
  id: number;
  label: string;
  xPct: number;
  yPct: number;
  enabled: boolean;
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

export const SPOOF_DEVICE_OPTIONS: {
  id: SpoofDeviceProfile;
  label: string;
  modelCode: string;
  targetHz: number;
  description: string;
}[] = [
  {
    id: 'off',
    label: 'Native Device',
    modelCode: 'Stock Hardware',
    targetHz: 120,
    description: 'Uses your actual device hardware profile without high-FPS override.',
  },
  {
    id: 's24-ultra',
    label: 'Galaxy S24 Ultra (144 FPS)',
    modelCode: 'SM-S928B',
    targetHz: 144,
    description: 'Applies GameManager 144 FPS ceiling + peak refresh override (non-root ADB; full Build.MODEL hook requires Root/LSPosed).',
  },
  {
    id: 'rog8',
    label: 'ROG Phone 8 (144 FPS)',
    modelCode: 'ASUS_AI2401',
    targetHz: 144,
    description: 'Unlocks maximum GameManager frame pacing & peak refresh ceiling.',
  },
  {
    id: 'iqoo12',
    label: 'iQOO 12 Pro (144 FPS)',
    modelCode: 'V2329A',
    targetHz: 144,
    description: 'High-refresh GameManager profile with ultra-low touch delay.',
  },
];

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
    label: '0.65x Zero-Lag',
    shortLabel: '0.65x',
    scale: 0.65,
    description: 'Cuts GPU pixel fill load by ~58% so 3GB/4GB RAM devices run stutter-free.',
  },
  {
    tier: 'potato',
    label: '0.50x Max-Smooth',
    shortLabel: '0.50x',
    scale: 0.5,
    description: 'Extreme low-res render scale (75% less GPU load) to eliminate lag on any low-end phone.',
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
    downscale: 0.5,
    description: 'Drops GPU render load (0.50x) so struggling phones lock steady 60 FPS.',
  },
  {
    tier: '60to90',
    label: '60 → 90 FPS',
    shortLabel: '60→90',
    targetHz: 90,
    downscale: 0.65,
    description: 'Unlocks 90Hz panel sync + 0.65x scale on 90/120Hz capable screens.',
  },
  {
    tier: '90to120',
    label: '90 → 120 FPS',
    shortLabel: '90→120',
    targetHz: 120,
    downscale: 0.65,
    description: 'Unlocks 120Hz peak refresh + 0.65x scale for ultra-fluid matches.',
  },
  {
    tier: 'spoof144',
    label: '144 FPS Override',
    shortLabel: '144Hz',
    targetHz: 144,
    downscale: 0.65,
    description: 'Applies GameManager 144 FPS mode & peak refresh rate for flagship/spoofed tiers.',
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
    hybridLiftPx: number;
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
    hybridLiftPx: 245,
    stage1BreakPct: 67,
    note: 'Hybrid 2-Stage curve: fast chest-break snap + controlled head-box deceleration.',
  },
  neck: {
    zone: 'neck',
    label: 'Neck',
    horizonOffsetY: -6,
    yOffsetFromCenterPx: -8,
    oneTapLiftPx: 215,
    smgLiftPx: 150,
    hybridLiftPx: 190,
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
    hybridLiftPx: 135,
    stage1BreakPct: 55,
    note: 'Compact torso stability lift for close-range burst tracking.',
  },
};

export function getTouchRateMultiplier(tier: TouchRateTier): number {
  return TOUCH_RATE_OPTIONS.find((o) => o.tier === tier)?.multiplier ?? 1.0;
}

export function getFpsExpanderConfig(tier: FpsExpanderTier) {
  return FPS_EXPANDER_OPTIONS.find((o) => o.tier === tier) ?? FPS_EXPANDER_OPTIONS[0];
}

export function getGpuScaleConfig(tier: GpuScaleTier) {
  return GPU_SCALE_OPTIONS.find((o) => o.tier === tier) ?? GPU_SCALE_OPTIONS[2];
}

export const PRIME_PRO_PRESET = {
  deviceName: 'JULIUS Prime Pro (440 DPI · Universal)',
  densityDpi: 440,
  aimMode: 'head-drag' as AimFocusMode,
  weaponType: 'hybrid' as WeaponAimType,
  precisionLockStrength: 88,
  horizonOffsetY: -18,
  reticleScale: 1.0,
  gpuScaleTier: 'ultra-light' as GpuScaleTier,
  smoothRenderScale: 0.65,
  pointerSpeed: 7,
  fpsExpanderTier: '90to120' as FpsExpanderTier,
  touchRateTier: '360hz' as TouchRateTier,
  botTargetZone: 'head' as BotTargetZone,
  macro: {
    level: 'max' as MacroLevel,
    speedMs: 95,
    liftPx: 245,
    jHook: true,
    stage1BreakPct: 67,
  },
};

export const LOW_END_ZERO_LAG_PRESET = {
  deviceName: 'Universal Low-End (0.50x Extreme Zero-Lag)',
  densityDpi: 360,
  aimMode: 'head-drag' as AimFocusMode,
  weaponType: 'hybrid' as WeaponAimType,
  precisionLockStrength: 90,
  horizonOffsetY: -18,
  reticleScale: 0.95,
  gpuScaleTier: 'potato' as GpuScaleTier,
  smoothRenderScale: 0.5,
  pointerSpeed: 7,
  fpsExpanderTier: '40to60' as FpsExpanderTier,
  touchRateTier: '360hz' as TouchRateTier,
  botTargetZone: 'head' as BotTargetZone,
  macro: {
    level: 'max' as MacroLevel,
    speedMs: 90,
    liftPx: 235,
    jHook: true,
    stage1BreakPct: 68,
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
    id: 'all-gun-hybrid',
    label: 'All-Gun Hybrid (1-Tap + SMG)',
    sub: 'Merged Adaptive Head Curve',
    densityDpi: 440,
    aimMode: 'head-drag',
    weaponType: 'hybrid',
    macro: { level: 'max', speedMs: 95, liftPx: 245, jHook: true, stage1BreakPct: 67 },
  },
  {
    id: 'deagle-m1887',
    label: 'Desert Eagle / M1887',
    sub: 'Snap 1-Tap · High Lift',
    densityDpi: 440,
    aimMode: 'head-drag',
    weaponType: 'one-tap',
    macro: { level: 'max', speedMs: 74, liftPx: 280, jHook: true, stage1BreakPct: 70 },
  },
  {
    id: 'mp40-ump',
    label: 'MP40 / UMP / Woodpecker',
    sub: 'Controlled Recoil Hybrid',
    densityDpi: 420,
    aimMode: 'head-drag',
    weaponType: 'hybrid',
    macro: { level: 'pro', speedMs: 110, liftPx: 215, jHook: true, stage1BreakPct: 64 },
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
  if (weaponType === 'hybrid') {
    const baseLift = zoneCfg.hybridLiftPx;
    return level === 'max'
      ? {
          level: 'max',
          speedMs: 95,
          liftPx: baseLift,
          jHook: true,
          stage1BreakPct: zoneCfg.stage1BreakPct,
        }
      : {
          level: 'pro',
          speedMs: 120,
          liftPx: Math.max(125, baseLift - 35),
          jHook: true,
          stage1BreakPct: zoneCfg.stage1BreakPct,
        };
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
  weaponType: WeaponAimType = 'hybrid',
  touchRateTier: TouchRateTier = 'standard',
): SensitivityProfile {
  const mode: AimFocusMode =
    typeof aimModeOrSmooth === 'boolean'
      ? aimModeOrSmooth
        ? 'smooth'
        : 'flick'
      : aimModeOrSmooth;

  const baseFactor = densityDpi > 420 ? 0.92 : 1.05;
  const weaponFactor =
    weaponType === 'hybrid' ? 1.02 : weaponType === 'one-tap' ? 1.06 : 0.95;
  const touchMultiplier = getTouchRateMultiplier(touchRateTier);

  if (mode === 'head-drag') {
    const dragMultiplier = 1.16 * weaponFactor;
    const scopePrecision =
      weaponType === 'hybrid' ? 0.96 : weaponType === 'one-tap' ? 0.92 : 0.98;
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
  { label: 'Prime Pro (440 DPI)', dpi: 440 },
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
    targetFps: 144,
  },
  {
    packageName: 'com.dts.freefireindia',
    title: 'Free Fire India',
    genre: 'Tactical Shooter',
    autoBoost: true,
    targetFps: 144,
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
    targetFps: 120,
  },
  {
    packageName: 'com.activision.callofduty.shooter',
    title: 'Call of Duty: Mobile',
    genre: 'FPS Arena',
    autoBoost: true,
    targetFps: 120,
  },
];
