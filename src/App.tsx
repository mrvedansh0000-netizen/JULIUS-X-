import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft } from 'lucide-react';
import { ActiveTab, TopNav } from './components/TopNav';
import { SplashOverlay } from './components/SplashOverlay';
import { AnimatedBackdrop3D } from './components/AnimatedBackdrop3D';
import { EngineOverview } from './components/EngineOverview';
import { AxPluginModule, PluginsManager, STARTER_AX_PLUGINS } from './components/PluginsManager';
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
  POCO_M7_PRESET,
  SavedSensitivityPreset,
  TouchRateTier,
  WeaponAimType,
  WeaponClassPreset,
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
import { playDiabloIgnition, playJuliusVoice } from './utils/cyberVoice';

const STORAGE_KEYS = {
  GAMES: 'julius_x_games_v2',
  PRESETS: 'julius_x_sens_presets_v1',
  PLUGINS: 'julius_x_ax_plugins_v1',
};

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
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
  const [gpuScaleTier, setGpuScaleTier] = useState<GpuScaleTier>('smooth');
  const [botTargetZone, setBotTargetZone] = useState<BotTargetZone>('head');
  const [smoothGraphics, setSmoothGraphics] = useState<boolean>(true);
  const [autoResetOnClose, setAutoResetOnClose] = useState<boolean>(true);
  const [zeroLagIsolation, setZeroLagIsolation] = useState<boolean>(true);
  const [boostCount, setBoostCount] = useState<number>(0);
  const [lastBoostInfo, setLastBoostInfo] = useState<{ pkg: string; timestamp: string } | null>(
    null,
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Floating Game Space & HUD shared state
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
  const [weaponType, setWeaponType] = useState<WeaponAimType>('one-tap');
  const [macroConfig, setMacroConfig] = useState<MacroConfig>(POCO_M7_PRESET.macro);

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

  // Global right-edge swipe-left listener so user can slide open Floating Game Space anywhere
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

  // Live RAF FPS monitor runs continuously for real-time floating FPS badge + dashboard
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
    setSmoothGraphics(false);
    setThermalGuard(false);
    setDisplayClarityEnabled(false);
    setPerfMode('balanced');
    setPlugins((prev) => prev.map((p) => ({ ...p, enabled: false })));
    showToast('All active boosts, FPS Expander, Touch Boost & plugins reset to OFF.');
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
      showToast('JULIUS X ON — Engine & Floating Game Space Armed.');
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
      setFpsExpanderTier('90to120');
      setTouchRateTier('360hz');
      setPerfMode('diablo');
      setSmoothGraphics(true);
      setThermalGuard(true);
      setZeroLagIsolation(true);
      setBoostCount((c) => c + 1);
      showToast('DIABLO MODE ON — 90→120 FPS Expander, 360Hz Touch & Thermal Guard Armed!');
    } else {
      setPerfMode('balanced');
      showToast('DIABLO MODE OFF — Returned to balanced pacing.');
    }
  };

  const handleChangePerfMode = (mode: GamePerformanceMode) => {
    setPerfMode(mode);
    if (mode === 'diablo') {
      setDiabloMode(true);
      setFpsExpanderTier('90to120');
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
        ? 'Thermal Throttle Guard ON — Background compiles & sync paused to reduce heat.'
        : 'Thermal Throttle Guard OFF.',
    );
  };

  const handleChangeFpsExpanderTier = (tier: FpsExpanderTier) => {
    setFpsExpanderTier(tier);
    const cfg = getFpsExpanderConfig(tier);
    if (tier === '40to60') setGpuScaleTier('ultra-light');
    else if (tier === '60to90' || tier === '90to120') setGpuScaleTier('smooth');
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
    showToast(`GPU Render Scale set to ${cfg.label}`);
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
    setGpuScaleTier(next ? 'smooth' : 'native');
    showToast(
      next
        ? 'Ultra-Smooth Graphics ON (0.75x GameManager scale for zero stutter).'
        : 'Ultra-Smooth Graphics OFF (Native 1.0x render scale).',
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

  const handleAddPlugin = (plugin: AxPluginModule, blockedCount: number) => {
    setPlugins((prev) => [plugin, ...prev]);
    showToast(
      blockedCount > 0
        ? `Imported "${plugin.name}" (${blockedCount} unsafe command(s) stripped for safety).`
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
    showToast(`Executed safe FPS Expander + Touch Rate + Thermal boost for ${pkg}.`);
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
      targetFps: 120,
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

  const handleLaunchGameHud = (game: DetectedGame) => {
    playJuliusVoice();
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
    setActiveTab('hud');
    setDrawerOpen(true);
    showToast(`Launched ${game.title} with Floating Game Space & Live FPS Deck!`);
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
    showToast(
      level === 'off'
        ? 'AI Trigger turned OFF.'
        : `AI Trigger set to ${level.toUpperCase()} (${botTargetZone.toUpperCase()} · ${weaponType === 'one-tap' ? 'One-Tap' : 'SMG Spray'}).`,
    );
  };

  const currentPrecisionLock = Number(localStorage.getItem('julius_x_precision_lock_v1') || 86);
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

  const handleApplyPocoM7Setup = () => {
    setDensityDpi(POCO_M7_PRESET.densityDpi);
    setAimMode(POCO_M7_PRESET.aimMode);
    setWeaponType(POCO_M7_PRESET.weaponType);
    setMacroConfig(POCO_M7_PRESET.macro);
    setFpsExpanderTier(POCO_M7_PRESET.fpsExpanderTier);
    setTouchRateTier(POCO_M7_PRESET.touchRateTier);
    setGpuScaleTier(POCO_M7_PRESET.gpuScaleTier);
    setBotTargetZone(POCO_M7_PRESET.botTargetZone);
    setPerfMode('diablo');
    setZeroLagIsolation(true);
    setThermalGuard(true);
    setSmoothGraphics(true);
    setEngineActive(true);
    setShizukuConnected(true);
    setOverlayPermission(true);
    setUsageAccessPermission(true);
    setMacroPermission(true);
    localStorage.setItem('julius_x_precision_lock_v1', String(POCO_M7_PRESET.precisionLockStrength));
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
    showToast('1-Click POCO M7 Pro Setup: 440 DPI · 90→120 FPS · 360Hz Touch · Thermal Guard ON!');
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
    setEngineActive(true);
    setPlugins((prev) =>
      prev.map((p) => (p.id === 'ax-zero-lag-pc-head' ? { ...p, enabled: true } : p)),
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
    showToast('Low-End Zero-Lag + PC Head Armed: 0.65x GPU · 40→60 FPS · 360Hz Touch · AX Plugin ON!');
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
                  activePluginsCount={activePluginsCount}
                  onOpenPluginsTab={() => setActiveTab('plugins')}
                  telemetry={telemetry}
                  games={games}
                  onAddGame={handleAddGame}
                  onRemoveGame={handleRemoveGame}
                  onToggleGameAutoBoost={handleToggleGameAutoBoost}
                  onLaunchGameHud={handleLaunchGameHud}
                  onRunBoost={handleRunBoost}
                  onApplyPocoM7Setup={handleApplyPocoM7Setup}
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
                  onApplyPocoM7Setup={handleApplyPocoM7Setup}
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
                  onApplyPocoM7Setup={handleApplyPocoM7Setup}
                  onApplyLowEndZeroLagSetup={handleApplyLowEndZeroLagSetup}
                  fpsExpanderTier={fpsExpanderTier}
                  onChangeFpsExpanderTier={handleChangeFpsExpanderTier}
                  touchRateTier={touchRateTier}
                  onChangeTouchRateTier={handleChangeTouchRateTier}
                  gpuScaleTier={gpuScaleTier}
                  onChangeGpuScaleTier={handleChangeGpuScaleTier}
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
                  drawerOpen={drawerOpen}
                  onChangeDrawerOpen={setDrawerOpen}
                  onResetAllSession={handleResetAllSession}
                />
              )}

              {activeTab === 'source' && <AndroidSourceExporter />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Global Right-Edge Floating FPS Pill & Slide-Out Game Space Drawer (active across all non-HUD tabs) */}
        {activeTab !== 'hud' && !drawerOpen && (
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Swipe left or tap for Floating Game Space & Live FPS"
            className="fixed right-0 top-1/2 z-40 flex -translate-y-1/2 items-center gap-1 rounded-l-xl border border-r-0 border-white/20 bg-[#111217]/95 py-3 pl-2 pr-1.5 font-mono text-[10px] font-bold text-zinc-100 shadow-2xl backdrop-blur-xl transition-colors hover:border-[#FF2E4C]/70 hover:text-[#FF2E4C]"
          >
            <ChevronLeft className="h-3.5 w-3.5 text-[#FF2E4C]" aria-hidden="true" />
            <div className="flex flex-col items-end leading-tight tabular-nums">
              <span>{telemetry.fps} FPS</span>
              <span className="text-[9px] text-sky-400">{telemetry.touchPollingHz}Hz</span>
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
            onLaunchFreeFire={handleLaunchFreeFire}
            onResetSession={handleResetAllSession}
            onInstantBoost={() => handleRunBoost(activeHudGame.packageName)}
            fps={telemetry.fps}
            touchPollingHz={telemetry.touchPollingHz}
            lockStrength={currentPrecisionLock}
          />
        )}
      </div>
    </div>
  );
}
