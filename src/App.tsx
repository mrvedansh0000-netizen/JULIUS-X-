import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft } from 'lucide-react';
import { ActiveTab, TopNav } from './components/TopNav';
import { SplashOverlay } from './components/SplashOverlay';
import { UnlockLaunchOverlay } from './components/UnlockLaunchOverlay';
import { AnimatedBackdrop3D } from './components/AnimatedBackdrop3D';
import { EngineOverview } from './components/EngineOverview';
import {
  AxPluginModule,
  AxPluginSettings,
  PluginsManager,
  STARTER_AX_PLUGINS,
  buildCommandsFromSettings,
} from './components/PluginsManager';
import { SensitivityLab } from './components/SensitivityLab';
import { OverlayHudSimulator } from './components/OverlayHudSimulator';
import { GamePerformanceMode, InGameSpaceDrawer } from './components/InGameSpaceDrawer';
import { AndroidSourceExporter } from './components/AndroidSourceExporter';
import {
  AimFocusMode,
  BOT_ZONE_PROFILES,
  BotTargetZone,
  DEFAULT_GAMES,
  DetectedGame,
  FpsExpanderTier,
  GpuScaleTier,
  LOW_END_ZERO_LAG_PRESET,
  MacroConfig,
  MacroLevel,
  MultiComboNode,
  PRIME_PRO_PRESET,
  SavedSensitivityPreset,
  SpoofDeviceProfile,
  TouchRateTier,
  WeaponAimType,
  generateBestSensitivity,
  getFpsExpanderConfig,
  getGpuScaleConfig,
  getRecommendedMacro,
} from './utils/sensitivityEngine';
import {
  CoachDiagnosis,
  ShotOutcome,
  ShotSample,
  analyzeDragHistory,
} from './utils/dragCoachEngine';
import { useFpsMonitor } from './hooks/useFpsMonitor';
import { playDiabloIgnition, playJuliusVoice, playUnlockImpact } from './utils/cyberVoice';

const STORAGE_KEYS = {
  GAMES: 'julius_x_games_v2',
  PRESETS: 'julius_x_sens_presets_v1',
  PLUGINS: 'julius_x_ax_plugins_v2',
};

const DEFAULT_MULTI_COMBO_NODES: MultiComboNode[] = [
  { id: 1, label: 'Fire Drag', xPct: 78, yPct: 68, enabled: true },
  { id: 2, label: 'Sit', xPct: 66, yPct: 78, enabled: true },
  { id: 3, label: 'Gloo Wall', xPct: 24, yPct: 62, enabled: true },
];

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [unlockOverlay, setUnlockOverlay] = useState<{
    visible: boolean;
    game: DetectedGame | null;
  }>({ visible: false, game: null });
  const [activeTab, setActiveTab] = useState<ActiveTab>('engine');

  // Session-only runtime states (auto-reset on close so device settings never stay altered)
  const [shizukuConnected, setShizukuConnected] = useState<boolean>(true);
  const [overlayPermission, setOverlayPermission] = useState<boolean>(true);
  const [usageAccessPermission, setUsageAccessPermission] = useState<boolean>(true);
  const [macroPermission, setMacroPermission] = useState<boolean>(true);
  const [engineActive, setEngineActive] = useState<boolean>(true);
  const [diabloMode, setDiabloMode] = useState<boolean>(false);
  const [thermalGuard, setThermalGuard] = useState<boolean>(true);
  const [fpsExpanderTier, setFpsExpanderTier] = useState<FpsExpanderTier>('60to90');
  const [touchRateTier, setTouchRateTier] = useState<TouchRateTier>('240hz');
  const [gpuScaleTier, setGpuScaleTier] = useState<GpuScaleTier>('ultra-light');
  const [spoofProfile, setSpoofProfile] = useState<SpoofDeviceProfile>('s24-ultra');
  const [botTargetZone, setBotTargetZone] = useState<BotTargetZone>('head');
  const [smoothGraphics, setSmoothGraphics] = useState<boolean>(true);
  const [autoResetOnClose, setAutoResetOnClose] = useState<boolean>(true);
  const [zeroLagIsolation, setZeroLagIsolation] = useState<boolean>(true);
  const [multiComboEnabled, setMultiComboEnabled] = useState<boolean>(true);
  const [multiComboDelayMs, setMultiComboDelayMs] = useState<number>(65);
  const [multiComboNodes, setMultiComboNodes] =
    useState<MultiComboNode[]>(DEFAULT_MULTI_COMBO_NODES);
  const [boostCount, setBoostCount] = useState<number>(0);
  const [lastBoostInfo, setLastBoostInfo] = useState<{ pkg: string; timestamp: string } | null>(
    null,
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Floating Game Turbo & HUD shared state
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [perfMode, setPerfMode] = useState<GamePerformanceMode>('rise');
  const [brightnessPct, setBrightnessPct] = useState<number>(100);
  const [dndEnabled, setDndEnabled] = useState<boolean>(true);
  const [globalSmartAssist, setGlobalSmartAssist] = useState<boolean>(true);
  const [globalShoulderTriggers, setGlobalShoulderTriggers] = useState<boolean>(true);
  const [globalDragGain, setGlobalDragGain] = useState<number>(1.2);
  const [globalCircle, setGlobalCircle] = useState<boolean>(true);
  const [globalHorizon, setGlobalHorizon] = useState<boolean>(true);
  const globalSwipeStartX = useRef<number | null>(null);

  const [densityDpi, setDensityDpi] = useState<number>(440);
  const [aimMode, setAimMode] = useState<AimFocusMode>('head-drag');
  const [weaponType, setWeaponType] = useState<WeaponAimType>('hybrid');
  const [macroConfig, setMacroConfig] = useState<MacroConfig>(PRIME_PRO_PRESET.macro);

  const [shotHistory, setShotHistory] = useState<ShotSample[]>([]);
  const [autoCoachEnabled, setAutoCoachEnabled] = useState<boolean>(true);
  const [displayClarityEnabled, setDisplayClarityEnabled] = useState<boolean>(false);

  const [plugins, setPlugins] = useState<AxPluginModule[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PLUGINS);
      if (raw) {
        const parsed = JSON.parse(raw) as AxPluginModule[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map((p) => p.id));
          const missingStarters = STARTER_AX_PLUGINS.filter((s) => !existingIds.has(s.id));
          return [...missingStarters, ...parsed].map((p) => ({ ...p, enabled: false }));
        }
      }
    } catch {
      // ignore storage errors
    }
    return STARTER_AX_PLUGINS;
  });

  const [games, setGames] = useState<DetectedGame[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.GAMES);
      if (raw) {
        const parsed = JSON.parse(raw) as DetectedGame[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage parse failure
    }
    return DEFAULT_GAMES;
  });

  const [selectedHudGamePkg, setSelectedHudGamePkg] = useState<string>(games[0].packageName);

  const [savedPresets, setSavedPresets] = useState<SavedSensitivityPreset[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PRESETS);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedSensitivityPreset[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage parse failure
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GAMES, JSON.stringify(games));
  }, [games]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRESETS, JSON.stringify(savedPresets));
  }, [savedPresets]);

  useEffect(() => {
    const safeStored = plugins.map((p) => ({ ...p, enabled: false }));
    localStorage.setItem(STORAGE_KEYS.PLUGINS, JSON.stringify(safeStored));
  }, [plugins]);

  useEffect(() => {
    const handleUnload = () => {
      if (!autoResetOnClose) return;
      localStorage.removeItem('julius_x_precision_lock_v1');
      localStorage.removeItem('julius_x_persistent_circle_v1');
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [autoResetOnClose]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (window.innerWidth - e.clientX <= 36) {
        globalSwipeStartX.current = e.clientX;
      } else {
        globalSwipeStartX.current = null;
      }
    };
    const onMove = (e: PointerEvent) => {
      if (globalSwipeStartX.current !== null && globalSwipeStartX.current - e.clientX > 26) {
        globalSwipeStartX.current = null;
        setDrawerOpen(true);
      }
    };
    const onUp = () => {
      globalSwipeStartX.current = null;
    };
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  // Pure measured real FPS & live network ping monitor
  const telemetry = useFpsMonitor(
    true,
    boostCount,
    zeroLagIsolation,
    thermalGuard,
    fpsExpanderTier,
    diabloMode,
    touchRateTier,
    gpuScaleTier,
  );

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleResetAllSession = () => {
    setEngineActive(false);
    setDiabloMode(false);
    setFpsExpanderTier('off');
    setTouchRateTier('standard');
    setGpuScaleTier('native');
    setSpoofProfile('off');
    setSmoothGraphics(false);
    setThermalGuard(false);
    setDisplayClarityEnabled(false);
    setMultiComboEnabled(false);
    setPerfMode('balanced');
    setPlugins((prev) => prev.map((p) => ({ ...p, enabled: false })));
    showToast('All active boosts, 144Hz spoof, GPU downscale & plugins reset to OFF.');
  };

  const handleToggleEngine = () => {
    if (!engineActive) {
      if (!overlayPermission) {
        showToast('Allow Overlay Permission (SYSTEM_ALERT_WINDOW) first.');
        return;
      }
      if (!usageAccessPermission) {
        showToast('Allow Usage Access (PACKAGE_USAGE_STATS) for auto-detect first.');
        return;
      }
      playJuliusVoice();
      setEngineActive(true);
      showToast('JULIUS X ON — Game Turbo & Safe Ping Guard Armed.');
    } else {
      handleResetAllSession();
    }
  };

  const handleToggleDiabloMode = () => {
    const next = !diabloMode;
    setDiabloMode(next);
    if (next) {
      playDiabloIgnition();
      setEngineActive(true);
      setFpsExpanderTier(spoofProfile !== 'off' ? 'spoof144' : '90to120');
      setTouchRateTier('360hz');
      setPerfMode('diablo');
      setSmoothGraphics(true);
      setThermalGuard(true);
      setZeroLagIsolation(true);
      setBoostCount((c) => c + 1);
      showToast('DIABLO MODE ON — 144Hz Override, 360Hz Touch & Safe Ping Lock Armed!');
    } else {
      setPerfMode('balanced');
      showToast('DIABLO MODE OFF — Returned to balanced pacing.');
    }
  };

  const handleChangePerfMode = (mode: GamePerformanceMode) => {
    setPerfMode(mode);
    if (mode === 'diablo') {
      setDiabloMode(true);
      setFpsExpanderTier(spoofProfile !== 'off' ? 'spoof144' : '90to120');
      setTouchRateTier('360hz');
      setSmoothGraphics(true);
    } else if (mode === 'rise') {
      setDiabloMode(false);
      setFpsExpanderTier('60to90');
    } else if (mode === 'balanced') {
      setDiabloMode(false);
      setFpsExpanderTier('40to60');
    } else {
      setDiabloMode(false);
      setFpsExpanderTier('off');
      setTouchRateTier('standard');
    }
  };

  const handleToggleThermalGuard = () => {
    const next = !thermalGuard;
    setThermalGuard(next);
    showToast(
      next
        ? 'Thermal & Ping Guard ON — Lowering heat while keeping Wi-Fi/carrier daemons untouched.'
        : 'Thermal & Ping Guard OFF.',
    );
  };

  const handleChangeFpsExpanderTier = (tier: FpsExpanderTier) => {
    setFpsExpanderTier(tier);
    const cfg = getFpsExpanderConfig(tier);
    if (tier === '40to60') setGpuScaleTier('potato');
    else if (tier === '60to90' || tier === '90to120' || tier === 'spoof144') {
      setGpuScaleTier('ultra-light');
    }
    showToast(
      tier === 'off'
        ? 'FPS Expander OFF — Native device refresh rate.'
        : `FPS Expander set to ${cfg.label} (${cfg.downscale.toFixed(2)}x GPU scale).`,
    );
  };

  const handleChangeTouchRateTier = (tier: TouchRateTier) => {
    setTouchRateTier(tier);
    showToast(
      tier === 'standard'
        ? 'Touch Sample Rate set to Standard (120Hz).'
        : `Touch Sample Rate boosted to ${tier.toUpperCase()} — Sensitivity & drag responsiveness increased.`,
    );
  };

  const handleChangeGpuScaleTier = (tier: GpuScaleTier) => {
    setGpuScaleTier(tier);
    setSmoothGraphics(tier !== 'native');
    const cfg = getGpuScaleConfig(tier);
    showToast(`Resolution Lag Killer set to ${cfg.label}`);
  };

  const handleChangeSpoofProfile = (profile: SpoofDeviceProfile) => {
    setSpoofProfile(profile);
    if (profile !== 'off') {
      setFpsExpanderTier('spoof144');
      showToast(
        '144 FPS Spoof Override Armed — GameManager --fps 144 + peak_refresh_rate 144.0 applied.',
      );
    } else {
      setFpsExpanderTier('90to120');
      showToast('Device Spoof Override turned OFF — Native hardware target restored.');
    }
  };

  const handleChangeBotTargetZone = (zone: BotTargetZone) => {
    setBotTargetZone(zone);
    if (macroConfig.level !== 'off') {
      setMacroConfig(getRecommendedMacro(macroConfig.level, weaponType, zone));
    }
    showToast(`AI Target Zone set to ${BOT_ZONE_PROFILES[zone].label} — ${BOT_ZONE_PROFILES[zone].note}`);
  };

  const handleToggleSmoothGraphics = () => {
    const next = !smoothGraphics;
    setSmoothGraphics(next);
    setGpuScaleTier(next ? 'potato' : 'native');
    showToast(
      next
        ? 'Max-Smooth Graphics ON (0.50x resolution scale for zero lag on any device).'
        : 'Max-Smooth Graphics OFF (Native 1.0x render scale).',
    );
  };

  const handleTogglePlugin = (id: string) => {
    setPlugins((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextEnabled = !p.enabled;
        showToast(
          nextEnabled
            ? `AX Plugin "${p.name}" turned ON for this session.`
            : `AX Plugin "${p.name}" turned OFF.`,
        );
        return { ...p, enabled: nextEnabled };
      }),
    );
  };

  const handleUpdatePluginSettings = (id: string, nextSettings: AxPluginSettings) => {
    setPlugins((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        return {
          ...p,
          settings: nextSettings,
          commands: buildCommandsFromSettings(nextSettings),
        };
      }),
    );
    showToast(
      `Updated plugin config: ${nextSettings.renderScale.toFixed(2)}x scale · ${nextSettings.targetFps} FPS · ${nextSettings.touchHz}Hz`,
    );
  };

  const handleAddPlugin = (plugin: AxPluginModule, blockedCount: number) => {
    setPlugins((prev) => [plugin, ...prev]);
    showToast(
      blockedCount > 0
        ? `Imported "${plugin.name}" (${blockedCount} ping-breaking/unsafe command(s) stripped).`
        : `Imported AX Manager plugin "${plugin.name}".`,
    );
  };

  const handleRemovePlugin = (id: string) => {
    setPlugins((prev) => prev.filter((p) => p.id !== id));
    showToast('Plugin removed from library.');
  };

  const handleRunBoost = (pkg: string) => {
    if (!shizukuConnected) {
      showToast('Connect Shizuku Engine first to run performance shell commands.');
      return;
    }
    setBoostCount((c) => c + 1);
    const timeStr = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setLastBoostInfo({ pkg, timestamp: timeStr });
    showToast(`Executed ping-safe 144Hz/Downscale + Thermal Guard boost for ${pkg}.`);
  };

  const handleAddGame = (packageName: string, title: string) => {
    if (games.some((g) => g.packageName === packageName)) {
      showToast(`${packageName} is already registered.`);
      return;
    }
    const nextGame: DetectedGame = {
      packageName,
      title,
      genre: 'Custom Game',
      autoBoost: true,
      targetFps: 144,
    };
    setGames((prev) => [nextGame, ...prev]);
    showToast(`Added ${title} (${packageName}) to Game Detector.`);
  };

  const handleRemoveGame = (packageName: string) => {
    setGames((prev) => prev.filter((g) => g.packageName !== packageName));
  };

  const handleToggleGameAutoBoost = (packageName: string) => {
    setGames((prev) =>
      prev.map((g) => (g.packageName === packageName ? { ...g, autoBoost: !g.autoBoost } : g)),
    );
  };

  // Triggers cinematic Krafton/BGMI-style UNLOCK intro overlay + theater impact sound before opening HUD
  const handleLaunchGameHud = (game: DetectedGame) => {
    playUnlockImpact();
    setSelectedHudGamePkg(game.packageName);
    setEngineActive(true);
    setBoostCount((c) => c + 1);
    setLastBoostInfo({
      pkg: game.packageName,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    });
    setUnlockOverlay({ visible: true, game });
  };

  const handleUnlockComplete = () => {
    const launched = unlockOverlay.game;
    setUnlockOverlay({ visible: false, game: null });
    setActiveTab('hud');
    setDrawerOpen(true);
    if (launched) {
      showToast(`UNLOCKED ${launched.title} — Game Turbo & Multi-Combo HUD Active!`);
    }
  };

  const handleLaunchFreeFire = () => {
    const ffGame =
      games.find((g) => g.packageName.includes('freefire')) ?? games[0] ?? DEFAULT_GAMES[0];
    handleLaunchGameHud(ffGame);
  };

  const handleChangeWeaponType = (nextWeapon: WeaponAimType) => {
    setWeaponType(nextWeapon);
    if (macroConfig.level !== 'off') {
      setMacroConfig(getRecommendedMacro(macroConfig.level, nextWeapon, botTargetZone));
    }
  };

  const handleChangeMacroLevel = (level: MacroLevel) => {
    setMacroConfig(getRecommendedMacro(level, weaponType, botTargetZone));
    const gunLabel =
      weaponType === 'hybrid'
        ? 'All-Gun Hybrid'
        : weaponType === 'one-tap'
          ? 'One-Tap'
          : 'SMG Spray';
    showToast(
      level === 'off'
        ? 'AI Trigger turned OFF.'
        : `AI Trigger set to ${level.toUpperCase()} (${botTargetZone.toUpperCase()} · ${gunLabel}).`,
    );
  };

  const currentPrecisionLock = Number(localStorage.getItem('julius_x_precision_lock_v1') || 88);
  const coachDiagnosis: CoachDiagnosis = analyzeDragHistory(
    shotHistory,
    macroConfig,
    weaponType,
    currentPrecisionLock,
    densityDpi,
    touchRateTier,
    botTargetZone,
  );

  const handleRecordShot = (
    outcome: ShotOutcome,
    errorPx?: number,
    liftPx?: number,
    speedMs?: number,
  ) => {
    const nextSample: ShotSample = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      outcome,
      liftPx: liftPx ?? macroConfig.liftPx,
      speedMs: speedMs ?? macroConfig.speedMs,
      errorPx,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    };
    const nextHistory = [nextSample, ...shotHistory].slice(0, 10);
    setShotHistory(nextHistory);

    const diag = analyzeDragHistory(
      nextHistory,
      macroConfig,
      weaponType,
      currentPrecisionLock,
      densityDpi,
      touchRateTier,
      botTargetZone,
    );
    if (autoCoachEnabled && (diag.status === 'under-drag' || diag.status === 'over-drag')) {
      setMacroConfig(diag.recommendedMacro);
      localStorage.setItem('julius_x_precision_lock_v1', String(diag.recommendedPrecisionLock));
      showToast(`Drag Coach: ${diag.headline} -> ${diag.actionTaken}`);
    }
  };

  const handleApplyCoachFix = () => {
    setMacroConfig(coachDiagnosis.recommendedMacro);
    localStorage.setItem(
      'julius_x_precision_lock_v1',
      String(coachDiagnosis.recommendedPrecisionLock),
    );
    showToast(`Applied Drag Coach Fix: ${coachDiagnosis.actionTaken}`);
  };

  const handleApplyPrimeProSetup = () => {
    setDensityDpi(PRIME_PRO_PRESET.densityDpi);
    setAimMode(PRIME_PRO_PRESET.aimMode);
    setWeaponType(PRIME_PRO_PRESET.weaponType);
    setMacroConfig(PRIME_PRO_PRESET.macro);
    setSpoofProfile('s24-ultra');
    setFpsExpanderTier('spoof144');
    setTouchRateTier(PRIME_PRO_PRESET.touchRateTier);
    setGpuScaleTier(PRIME_PRO_PRESET.gpuScaleTier);
    setBotTargetZone(PRIME_PRO_PRESET.botTargetZone);
    setPerfMode('diablo');
    setZeroLagIsolation(true);
    setThermalGuard(true);
    setSmoothGraphics(true);
    setMultiComboEnabled(true);
    setEngineActive(true);
    setShizukuConnected(true);
    setOverlayPermission(true);
    setUsageAccessPermission(true);
    setMacroPermission(true);
    localStorage.setItem('julius_x_precision_lock_v1', String(PRIME_PRO_PRESET.precisionLockStrength));
    localStorage.setItem('julius_x_persistent_circle_v1', 'true');
    const ffPkg =
      games.find((g) => g.packageName.includes('freefire'))?.packageName ?? 'com.dts.freefiremax';
    setSelectedHudGamePkg(ffPkg);
    setBoostCount((c) => c + 1);
    const timeStr = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setLastBoostInfo({ pkg: ffPkg, timestamp: timeStr });
    showToast('1-Click Prime Pro Armed: 440 DPI · All-Gun Hybrid · 144Hz Spoof · 360Hz Touch!');
  };

  const handleApplyLowEndZeroLagSetup = () => {
    setDensityDpi(LOW_END_ZERO_LAG_PRESET.densityDpi);
    setAimMode(LOW_END_ZERO_LAG_PRESET.aimMode);
    setWeaponType(LOW_END_ZERO_LAG_PRESET.weaponType);
    setMacroConfig(LOW_END_ZERO_LAG_PRESET.macro);
    setFpsExpanderTier(LOW_END_ZERO_LAG_PRESET.fpsExpanderTier);
    setTouchRateTier(LOW_END_ZERO_LAG_PRESET.touchRateTier);
    setGpuScaleTier(LOW_END_ZERO_LAG_PRESET.gpuScaleTier);
    setBotTargetZone(LOW_END_ZERO_LAG_PRESET.botTargetZone);
    setPerfMode('rise');
    setZeroLagIsolation(true);
    setThermalGuard(true);
    setSmoothGraphics(true);
    setMultiComboEnabled(true);
    setEngineActive(true);
    setPlugins((prev) =>
      prev.map((p) => (p.id === 'ax-julius-prime-all-in-one' ? { ...p, enabled: true } : p)),
    );
    localStorage.setItem(
      'julius_x_precision_lock_v1',
      String(LOW_END_ZERO_LAG_PRESET.precisionLockStrength),
    );
    localStorage.setItem('julius_x_persistent_circle_v1', 'true');
    const ffPkg =
      games.find((g) => g.packageName.includes('freefire'))?.packageName ?? 'com.dts.freefiremax';
    setSelectedHudGamePkg(ffPkg);
    setBoostCount((c) => c + 1);
    const timeStr = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setLastBoostInfo({ pkg: ffPkg, timestamp: timeStr });
    showToast('0.50x Extreme Zero-Lag Armed: All-Gun Hybrid · 360Hz Touch · AX Prime Core ON!');
  };

  const handleSavePreset = (name: string) => {
    const profile = generateBestSensitivity(densityDpi, aimMode, weaponType, touchRateTier);
    const preset: SavedSensitivityPreset = {
      id: `${Date.now()}`,
      name,
      densityDpi,
      aimMode,
      weaponType,
      profile,
      createdAt: new Date().toISOString(),
    };
    setSavedPresets((prev) => [preset, ...prev]);
  };

  const handleLoadPreset = (preset: SavedSensitivityPreset) => {
    setDensityDpi(preset.densityDpi);
    if (preset.aimMode) {
      setAimMode(preset.aimMode);
    } else {
      setAimMode(preset.smoothAimFocus ? 'smooth' : 'flick');
    }
    if (preset.weaponType) {
      setWeaponType(preset.weaponType);
    }
  };

  const handleDeletePreset = (id: string) => {
    setSavedPresets((prev) => prev.filter((p) => p.id !== id));
  };

  const activeHudGame =
    games.find((g) => g.packageName === selectedHudGamePkg) ?? games[0] ?? DEFAULT_GAMES[0];
  const activePluginsCount = plugins.filter((p) => p.enabled).length;

  return (
    <div className="relative min-h-screen bg-[#07070A] text-zinc-100 pb-24 md:pb-12">
      {/* Cute 3D Faceted Crystal Companions & Perspective Cyber Backdrop */}
      <AnimatedBackdrop3D
        active={engineActive}
        diabloMode={diabloMode}
        fpsTier={fpsExpanderTier}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-[#07070A]/45 via-transparent to-[#07070A]/80"
      />

      <div className="relative z-10">
        <SplashOverlay visible={showSplash} onDismiss={() => setShowSplash(false)} />

        <UnlockLaunchOverlay
          visible={unlockOverlay.visible}
          gameTitle={unlockOverlay.game?.title ?? 'Free Fire MAX'}
          onComplete={handleUnlockComplete}
        />

        <TopNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          engineActive={engineActive}
          onToggleEngine={handleToggleEngine}
        />

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 [perspective:1200px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12, rotateX: 5 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'engine' && (
                <EngineOverview
                  shizukuConnected={shizukuConnected}
                  onToggleShizuku={() => {
                    setShizukuConnected((v) => !v);
                    showToast(
                      shizukuConnected
                        ? 'Shizuku binder disconnected.'
                        : 'SHIZUKU BINDER: ON (Safe Optimization Ready)',
                    );
                  }}
                  overlayPermission={overlayPermission}
                  onToggleOverlayPermission={() => setOverlayPermission((v) => !v)}
                  usageAccessPermission={usageAccessPermission}
                  onToggleUsageAccessPermission={() => setUsageAccessPermission((v) => !v)}
                  macroPermission={macroPermission}
                  onToggleMacroPermission={() => setMacroPermission((v) => !v)}
                  engineActive={engineActive}
                  onStartEngine={handleToggleEngine}
                  diabloMode={diabloMode}
                  onToggleDiabloMode={handleToggleDiabloMode}
                  thermalGuard={thermalGuard}
                  onToggleThermalGuard={handleToggleThermalGuard}
                  fpsExpanderTier={fpsExpanderTier}
                  onChangeFpsExpanderTier={handleChangeFpsExpanderTier}
                  touchRateTier={touchRateTier}
                  onChangeTouchRateTier={handleChangeTouchRateTier}
                  gpuScaleTier={gpuScaleTier}
                  onChangeGpuScaleTier={handleChangeGpuScaleTier}
                  spoofProfile={spoofProfile}
                  onChangeSpoofProfile={handleChangeSpoofProfile}
                  botTargetZone={botTargetZone}
                  onChangeBotTargetZone={handleChangeBotTargetZone}
                  smoothGraphics={smoothGraphics}
                  onToggleSmoothGraphics={handleToggleSmoothGraphics}
                  autoResetOnClose={autoResetOnClose}
                  onToggleAutoResetOnClose={() => {
                    const next = !autoResetOnClose;
                    setAutoResetOnClose(next);
                    showToast(
                      next
                        ? 'Exit Reset ON — All active tweaks reset automatically when app closes.'
                        : 'Exit Reset OFF — Manual reset required.',
                    );
                  }}
                  onResetAllSession={handleResetAllSession}
                  zeroLagIsolation={zeroLagIsolation}
                  onToggleZeroLagIsolation={() => {
                    setZeroLagIsolation((v) => !v);
                    showToast(
                      zeroLagIsolation
                        ? 'Frame Guard OFF.'
                        : 'Frame Guard ON — Minimizing frame pacing spikes.',
                    );
                  }}
                  multiComboEnabled={multiComboEnabled}
                  onToggleMultiCombo={() => setMultiComboEnabled((v) => !v)}
                  activePluginsCount={activePluginsCount}
                  onOpenPluginsTab={() => setActiveTab('plugins')}
                  telemetry={telemetry}
                  games={games}
                  onAddGame={handleAddGame}
                  onRemoveGame={handleRemoveGame}
                  onToggleGameAutoBoost={handleToggleGameAutoBoost}
                  onLaunchGameHud={handleLaunchGameHud}
                  onRunBoost={handleRunBoost}
                  onApplyPrimeProSetup={handleApplyPrimeProSetup}
                  onApplyLowEndZeroLagSetup={handleApplyLowEndZeroLagSetup}
                  weaponType={weaponType}
                  onChangeWeaponType={handleChangeWeaponType}
                  macroConfig={macroConfig}
                  onChangeMacroLevel={handleChangeMacroLevel}
                  onChangeMacroConfig={setMacroConfig}
                  coachDiagnosis={coachDiagnosis}
                  autoCoachEnabled={autoCoachEnabled}
                  onToggleAutoCoach={() => setAutoCoachEnabled((v) => !v)}
                  onRecordShot={handleRecordShot}
                  displayClarityEnabled={displayClarityEnabled}
                  onToggleDisplayClarity={() => setDisplayClarityEnabled((v) => !v)}
                  onOpenSourceTab={() => setActiveTab('source')}
                  onLaunchFreeFire={handleLaunchFreeFire}
                  onOpenFloatingDeck={() => setDrawerOpen(true)}
                  lastBoostInfo={lastBoostInfo}
                  statusMessage={statusMessage}
                />
              )}

              {activeTab === 'plugins' && (
                <PluginsManager
                  plugins={plugins}
                  onTogglePlugin={handleTogglePlugin}
                  onUpdatePluginSettings={handleUpdatePluginSettings}
                  onAddPlugin={handleAddPlugin}
                  onRemovePlugin={handleRemovePlugin}
                  autoResetOnClose={autoResetOnClose}
                />
              )}

              {activeTab === 'sensitivity' && (
                <SensitivityLab
                  densityDpi={densityDpi}
                  onChangeDpi={setDensityDpi}
                  aimMode={aimMode}
                  onChangeAimMode={setAimMode}
                  weaponType={weaponType}
                  onChangeWeaponType={handleChangeWeaponType}
                  touchRateTier={touchRateTier}
                  onChangeTouchRateTier={handleChangeTouchRateTier}
                  onApplyPrimeProSetup={handleApplyPrimeProSetup}
                  onApplyWeaponClassPreset={(wp) => {
                    setDensityDpi(wp.densityDpi);
                    setAimMode(wp.aimMode);
                    setWeaponType(wp.weaponType);
                    setMacroConfig(wp.macro);
                    showToast(
                      `${wp.label} armed: ${wp.densityDpi} DPI · ${wp.macro.liftPx}px @ ${wp.macro.speedMs}ms`,
                    );
                  }}
                  savedPresets={savedPresets}
                  onSavePreset={handleSavePreset}
                  onLoadPreset={handleLoadPreset}
                  onDeletePreset={handleDeletePreset}
                />
              )}

              {activeTab === 'hud' && (
                <OverlayHudSimulator
                  activeGame={activeHudGame}
                  games={games.length > 0 ? games : DEFAULT_GAMES}
                  onSelectGame={(game) => setSelectedHudGamePkg(game.packageName)}
                  telemetry={telemetry}
                  onRunBoost={handleRunBoost}
                  densityDpi={densityDpi}
                  aimMode={aimMode}
                  onChangeAimMode={setAimMode}
                  weaponType={weaponType}
                  onChangeWeaponType={handleChangeWeaponType}
                  macroConfig={macroConfig}
                  onChangeMacroLevel={handleChangeMacroLevel}
                  onChangeMacroConfig={setMacroConfig}
                  shotHistory={shotHistory}
                  coachDiagnosis={coachDiagnosis}
                  autoCoachEnabled={autoCoachEnabled}
                  onToggleAutoCoach={() => setAutoCoachEnabled((v) => !v)}
                  onRecordShot={handleRecordShot}
                  onApplyCoachFix={handleApplyCoachFix}
                  displayClarityEnabled={displayClarityEnabled}
                  onToggleDisplayClarity={() => setDisplayClarityEnabled((v) => !v)}
                  onApplyPrimeProSetup={handleApplyPrimeProSetup}
                  onApplyLowEndZeroLagSetup={handleApplyLowEndZeroLagSetup}
                  fpsExpanderTier={fpsExpanderTier}
                  onChangeFpsExpanderTier={handleChangeFpsExpanderTier}
                  touchRateTier={touchRateTier}
                  onChangeTouchRateTier={handleChangeTouchRateTier}
                  gpuScaleTier={gpuScaleTier}
                  onChangeGpuScaleTier={handleChangeGpuScaleTier}
                  spoofProfile={spoofProfile}
                  onChangeSpoofProfile={handleChangeSpoofProfile}
                  botTargetZone={botTargetZone}
                  onChangeBotTargetZone={handleChangeBotTargetZone}
                  thermalGuard={thermalGuard}
                  onToggleThermalGuard={handleToggleThermalGuard}
                  perfMode={perfMode}
                  onChangePerfMode={handleChangePerfMode}
                  brightnessPct={brightnessPct}
                  onChangeBrightnessPct={setBrightnessPct}
                  dndEnabled={dndEnabled}
                  onToggleDnd={() => setDndEnabled((v) => !v)}
                  multiComboEnabled={multiComboEnabled}
                  onToggleMultiCombo={() => setMultiComboEnabled((v) => !v)}
                  multiComboDelayMs={multiComboDelayMs}
                  onChangeMultiComboDelayMs={setMultiComboDelayMs}
                  multiComboNodes={multiComboNodes}
                  onUpdateMultiComboNodes={setMultiComboNodes}
                  drawerOpen={drawerOpen}
                  onChangeDrawerOpen={setDrawerOpen}
                  onResetAllSession={handleResetAllSession}
                />
              )}

              {activeTab === 'source' && <AndroidSourceExporter />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Global Game Turbo Right-Edge Capsule (Real FPS + Live Ping ms) */}
        {activeTab !== 'hud' && !drawerOpen && (
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Swipe left or tap for Game Turbo & Real FPS"
            className="fixed right-0 top-1/2 z-40 flex -translate-y-1/2 items-center gap-1.5 rounded-l-2xl border border-r-0 border-[#FF2E4C]/50 bg-gradient-to-b from-[#171923] to-[#0B0C11] py-3 pl-2.5 pr-2 font-mono text-[10px] font-bold text-zinc-100 shadow-[0_0_24px_rgba(255,46,76,0.35)] backdrop-blur-xl transition-all hover:border-[#FF2E4C]"
          >
            <ChevronLeft className="h-3.5 w-3.5 text-[#FF2E4C]" aria-hidden="true" />
            <div className="flex flex-col items-end leading-tight tabular-nums">
              <span className="text-emerald-400">{telemetry.fps} FPS</span>
              <span className="text-[9px] text-sky-400">{telemetry.pingMs}ms</span>
            </div>
          </button>
        )}

        {activeTab !== 'hud' && (
          <InGameSpaceDrawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            positioning="fixed"
            perfMode={perfMode}
            onChangePerfMode={handleChangePerfMode}
            fpsExpanderTier={fpsExpanderTier}
            onChangeFpsExpanderTier={handleChangeFpsExpanderTier}
            touchRateTier={touchRateTier}
            onChangeTouchRateTier={handleChangeTouchRateTier}
            gpuScaleTier={gpuScaleTier}
            onChangeGpuScaleTier={handleChangeGpuScaleTier}
            spoofProfile={spoofProfile}
            onChangeSpoofProfile={handleChangeSpoofProfile}
            botTargetZone={botTargetZone}
            onChangeBotTargetZone={handleChangeBotTargetZone}
            thermalGuard={thermalGuard}
            onToggleThermalGuard={handleToggleThermalGuard}
            brightnessPct={brightnessPct}
            onChangeBrightnessPct={setBrightnessPct}
            dndEnabled={dndEnabled}
            onToggleDnd={() => setDndEnabled((v) => !v)}
            smartTriggerEnabled={globalSmartAssist}
            onToggleSmartTrigger={() => setGlobalSmartAssist((v) => !v)}
            shoulderTriggersEnabled={globalShoulderTriggers}
            onToggleShoulderTriggers={() => setGlobalShoulderTriggers((v) => !v)}
            headDragGain={globalDragGain}
            onChangeHeadDragGain={setGlobalDragGain}
            circularOverlayEnabled={globalCircle}
            onToggleCircularOverlay={() => setGlobalCircle((v) => !v)}
            horizonEnabled={globalHorizon}
            onToggleHorizon={() => setGlobalHorizon((v) => !v)}
            macroLevel={macroConfig.level}
            onChangeMacroLevel={handleChangeMacroLevel}
            weaponType={weaponType}
            onChangeWeaponType={handleChangeWeaponType}
            multiComboEnabled={multiComboEnabled}
            onToggleMultiCombo={() => setMultiComboEnabled((v) => !v)}
            multiComboDelayMs={multiComboDelayMs}
            onChangeMultiComboDelayMs={setMultiComboDelayMs}
            onLaunchFreeFire={handleLaunchFreeFire}
            onResetSession={handleResetAllSession}
            onInstantBoost={() => handleRunBoost(activeHudGame.packageName)}
            fps={telemetry.fps}
            pingMs={telemetry.pingMs}
            touchPollingHz={telemetry.touchPollingHz}
            lockStrength={currentPrecisionLock}
          />
        )}
      </div>
    </div>
  );
}
