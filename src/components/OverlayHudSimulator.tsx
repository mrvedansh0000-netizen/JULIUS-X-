import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  ChevronLeft,
  CircleDot,
  Crosshair,
  Eye,
  EyeOff,
  Flame,
  Instagram,
  Layers,
  Move,
  RotateCcw,
  Sliders,
  Target,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  AimFocusMode,
  BOT_ZONE_PROFILES,
  BotTargetZone,
  DetectedGame,
  FpsExpanderTier,
  GpuScaleTier,
  MacroConfig,
  MacroLevel,
  MultiComboNode,
  PRIME_PRO_PRESET,
  SpoofDeviceProfile,
  TouchRateTier,
  WeaponAimType,
  generateBestSensitivity,
} from '../utils/sensitivityEngine';
import { CoachDiagnosis, ShotOutcome, ShotSample } from '../utils/dragCoachEngine';
import { FpsTelemetry } from '../hooks/useFpsMonitor';
import { AnimatedNumber } from './AnimatedNumber';
import { GamePerformanceMode, InGameSpaceDrawer } from './InGameSpaceDrawer';

interface OverlayHudSimulatorProps {
  activeGame: DetectedGame;
  games: DetectedGame[];
  onSelectGame: (game: DetectedGame) => void;
  telemetry: FpsTelemetry;
  onRunBoost: (pkg: string) => void;
  densityDpi?: number;
  aimMode?: AimFocusMode;
  onChangeAimMode?: (mode: AimFocusMode) => void;
  weaponType?: WeaponAimType;
  onChangeWeaponType?: (weapon: WeaponAimType) => void;
  macroConfig?: MacroConfig;
  onChangeMacroLevel?: (level: MacroLevel) => void;
  onChangeMacroConfig?: (next: MacroConfig) => void;
  shotHistory?: ShotSample[];
  coachDiagnosis?: CoachDiagnosis;
  autoCoachEnabled?: boolean;
  onToggleAutoCoach?: () => void;
  onRecordShot?: (outcome: ShotOutcome, errorPx?: number, liftPx?: number, speedMs?: number) => void;
  onApplyCoachFix?: () => void;
  displayClarityEnabled?: boolean;
  onToggleDisplayClarity?: () => void;
  onApplyPrimeProSetup?: () => void;
  onApplyLowEndZeroLagSetup?: () => void;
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
  perfMode: GamePerformanceMode;
  onChangePerfMode: (mode: GamePerformanceMode) => void;
  brightnessPct: number;
  onChangeBrightnessPct: (val: number) => void;
  dndEnabled: boolean;
  onToggleDnd: () => void;
  multiComboEnabled: boolean;
  onToggleMultiCombo: () => void;
  multiComboDelayMs: number;
  onChangeMultiComboDelayMs: (ms: number) => void;
  multiComboNodes: MultiComboNode[];
  onUpdateMultiComboNodes: (nodes: MultiComboNode[]) => void;
  drawerOpen: boolean;
  onChangeDrawerOpen: (open: boolean) => void;
  onResetAllSession?: () => void;
}

type CrosshairStyle = 'brackets' | 'cross' | 'dot' | 'circle';

const AIM_MODE_LABELS: Record<AimFocusMode, string> = {
  smooth: 'Smooth Aim',
  'head-drag': 'Head-Drag',
  flick: 'Fast Flick',
};

const AIM_MODE_COLORS: Record<AimFocusMode, string> = {
  'head-drag': '#FF2E4C',
  flick: '#F59E0B',
  smooth: '#10B981',
};

const HUD_STORAGE_KEYS = {
  PRECISION_LOCK: 'julius_x_precision_lock_v1',
  PERSISTENT_CIRCLE: 'julius_x_persistent_circle_v1',
};

export function OverlayHudSimulator({
  activeGame,
  games,
  onSelectGame,
  telemetry,
  onRunBoost,
  densityDpi = 440,
  aimMode = 'head-drag',
  onChangeAimMode,
  weaponType = 'hybrid',
  onChangeWeaponType,
  macroConfig = PRIME_PRO_PRESET.macro,
  onChangeMacroLevel,
  onChangeMacroConfig,
  shotHistory = [],
  coachDiagnosis,
  autoCoachEnabled = true,
  onToggleAutoCoach,
  onRecordShot,
  onApplyCoachFix,
  displayClarityEnabled = true,
  onToggleDisplayClarity,
  onApplyPrimeProSetup,
  onApplyLowEndZeroLagSetup,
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
  perfMode,
  onChangePerfMode,
  brightnessPct,
  onChangeBrightnessPct,
  dndEnabled,
  onToggleDnd,
  multiComboEnabled,
  onToggleMultiCombo,
  multiComboDelayMs,
  onChangeMultiComboDelayMs,
  multiComboNodes,
  onUpdateMultiComboNodes,
  drawerOpen,
  onChangeDrawerOpen,
  onResetAllSession,
}: OverlayHudSimulatorProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [hudPos, setHudPos] = useState<{ x: number; y: number }>({ x: 20, y: 20 });
  const draggingRef = useRef<{ offsetX: number; offsetY: number } | null>(null);
  const draggingNodeIdRef = useRef<number | null>(null);
  const edgeSwipeStartX = useRef<number | null>(null);
  const dragSwipeRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startTime: number;
    points: { x: number; y: number }[];
  } | null>(null);
  const suppressNextClickRef = useRef<boolean>(false);
  const [dragTrace, setDragTrace] = useState<{ x: number; y: number }[]>([]);
  const [lastSwipeTelemetry, setLastSwipeTelemetry] = useState<string | null>(null);
  const [activeComboStep, setActiveComboStep] = useState<number | null>(null);
  const [comboStatusText, setComboStatusText] = useState<string | null>(null);
  const botVelRef = useRef<{ vxPct: number; vyPct: number }>({ vxPct: 0, vyPct: 0 });

  const [horizonEnabled, setHorizonEnabled] = useState(true);
  const [headDragGuideEnabled, setHeadDragGuideEnabled] = useState(true);
  const [debuggerVisible, setDebuggerVisible] = useState(true);
  const [crosshairStyle, setCrosshairStyle] = useState<CrosshairStyle>('circle');
  const [manualColor, setManualColor] = useState<string>('#FF2E4C');
  const [horizonOffsetY, setHorizonOffsetY] = useState<number>(-18);
  const [reticleScale, setReticleScale] = useState<number>(1);
  const [boostFlash, setBoostFlash] = useState<boolean>(false);

  const [precisionLockStrength, setPrecisionLockStrength] = useState<number>(() => {
    const saved = localStorage.getItem(HUD_STORAGE_KEYS.PRECISION_LOCK);
    return saved ? Number(saved) : 88;
  });
  const [persistentAdaptiveCircle, setPersistentAdaptiveCircle] = useState<boolean>(() => {
    const saved = localStorage.getItem(HUD_STORAGE_KEYS.PERSISTENT_CIRCLE);
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem(HUD_STORAGE_KEYS.PRECISION_LOCK, String(precisionLockStrength));
  }, [precisionLockStrength]);

  useEffect(() => {
    localStorage.setItem(HUD_STORAGE_KEYS.PERSISTENT_CIRCLE, String(persistentAdaptiveCircle));
  }, [persistentAdaptiveCircle]);

  useEffect(() => {
    setHorizonOffsetY(BOT_ZONE_PROFILES[botTargetZone].horizonOffsetY);
  }, [botTargetZone]);

  const [smartTriggerEnabled, setSmartTriggerEnabled] = useState<boolean>(true);
  const [shoulderTriggersEnabled, setShoulderTriggersEnabled] = useState<boolean>(true);
  const [headDragGain, setHeadDragGain] = useState<number>(1.2);
  const [scopeZoomActive, setScopeZoomActive] = useState<boolean>(false);
  const [macroSweepActive, setMacroSweepActive] = useState<boolean>(false);
  const [movingBotEnabled, setMovingBotEnabled] = useState<boolean>(false);

  const [targetPos, setTargetPos] = useState<{ xPct: number; yPct: number }>({
    xPct: 50,
    yPct: 50,
  });
  const [headHits, setHeadHits] = useState<number>(0);
  const [neckHits, setNeckHits] = useState<number>(0);
  const [chestHits, setChestHits] = useState<number>(0);
  const [misses, setMisses] = useState<number>(0);
  const [lastZoneLabel, setLastZoneLabel] = useState<'Head' | 'Neck' | 'Chest' | 'Miss' | null>(null);

  useEffect(() => {
    if (!movingBotEnabled) {
      botVelRef.current = { vxPct: 0, vyPct: 0 };
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = (now - start) / 1000;
      const nextX = 50 + Math.sin(t * 1.45) * 19;
      const nextY = 49 + Math.cos(t * 0.9) * 4;
      botVelRef.current = {
        vxPct: Math.cos(t * 1.45) * 19 * 1.45,
        vyPct: -Math.sin(t * 0.9) * 4 * 0.9,
      };
      setTargetPos({ xPct: nextX, yPct: nextY });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [movingBotEnabled]);

  const [pointerMetrics, setPointerMetrics] = useState<{
    inside: boolean;
    x: number;
    y: number;
    assistedX: number;
    assistedY: number;
    magnetActive: boolean;
    distToTargetPx: number;
    verticalDeltaPx: number;
    velocityPx: number;
    lockStrength: number;
    stabilityPct: number;
  }>({
    inside: false,
    x: 0,
    y: 0,
    assistedX: 0,
    assistedY: 0,
    magnetActive: false,
    distToTargetPx: 0,
    verticalDeltaPx: 0,
    velocityPx: 0,
    lockStrength: 0,
    stabilityPct: 100,
  });
  const [lockHistory, setLockHistory] = useState<number[]>(() => Array(24).fill(0));
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  const sensProfile = useMemo(
    () => generateBestSensitivity(densityDpi, aimMode, weaponType, touchRateTier),
    [densityDpi, aimMode, weaponType, touchRateTier],
  );

  const effectiveGeneral = Math.min(200, Math.round(sensProfile.general * headDragGain));
  const effectiveRedDot = Math.min(200, Math.round(sensProfile.redDot * headDragGain));

  const activeCrosshairColor = persistentAdaptiveCircle
    ? AIM_MODE_COLORS[aimMode]
    : manualColor;

  const innerPrecisionRadius = Math.max(7, Math.round(16 - (precisionLockStrength / 100) * 8));
  const zoneProfile = BOT_ZONE_PROFILES[botTargetZone];

  const handleHudPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const targetEl = e.target as HTMLElement;
    if (targetEl.closest('button') || targetEl.closest('input') || targetEl.closest('label')) {
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = {
      offsetX: e.clientX - hudPos.x,
      offsetY: e.clientY - hudPos.y,
    };
  };

  const handleHudPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !viewportRef.current) return;
    const rect = viewportRef.current.getBoundingClientRect();
    const nextX = Math.max(12, Math.min(rect.width - 246, e.clientX - draggingRef.current.offsetX));
    const nextY = Math.max(12, Math.min(rect.height - 230, e.clientY - draggingRef.current.offsetY));
    setHudPos({ x: nextX, y: nextY });
  };

  const handleHudPointerUp = () => {
    draggingRef.current = null;
  };

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!viewportRef.current || draggingNodeIdRef.current !== null) return;
    const targetEl = e.target as HTMLElement;
    if (targetEl.closest('button') || targetEl.closest('input') || targetEl.closest('label')) {
      return;
    }
    const rect = viewportRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    if (px >= rect.width - 56) {
      edgeSwipeStartX.current = e.clientX;
      dragSwipeRef.current = null;
    } else {
      edgeSwipeStartX.current = null;
      dragSwipeRef.current = {
        active: true,
        startX: px,
        startY: py,
        startTime: performance.now(),
        points: [{ x: px, y: py }],
      };
      setDragTrace([{ x: px, y: py }]);
    }
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!viewportRef.current) return;
    const rect = viewportRef.current.getBoundingClientRect();

    // Update draggable Multi-Button Combo node if active
    if (draggingNodeIdRef.current !== null) {
      const nextXPct = Math.max(8, Math.min(92, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
      const nextYPct = Math.max(14, Math.min(86, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
      const targetNodeId = draggingNodeIdRef.current;
      onUpdateMultiComboNodes(
        multiComboNodes.map((n) =>
          n.id === targetNodeId ? { ...n, xPct: nextXPct, yPct: nextYPct } : n,
        ),
      );
      return;
    }

    if (edgeSwipeStartX.current !== null && edgeSwipeStartX.current - e.clientX > 28) {
      edgeSwipeStartX.current = null;
      onChangeDrawerOpen(true);
    }

    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    if (dragSwipeRef.current?.active) {
      const pts = dragSwipeRef.current.points;
      const lastPt = pts[pts.length - 1];
      if (!lastPt || Math.hypot(px - lastPt.x, py - lastPt.y) >= 4) {
        pts.push({ x: px, y: py });
        if (pts.length > 48) pts.shift();
        setDragTrace([...pts]);
      }
    }

    const leadSec = touchRateTier === '360hz' ? 0.045 : touchRateTier === '240hz' ? 0.06 : 0.08;
    const predictedXPct = movingBotEnabled
      ? targetPos.xPct + botVelRef.current.vxPct * leadSec
      : targetPos.xPct;
    const predictedYPct = movingBotEnabled
      ? targetPos.yPct + botVelRef.current.vyPct * leadSec
      : targetPos.yPct;

    const zoneCenterX = (predictedXPct / 100) * rect.width;
    const zoneCenterY = (predictedYPct / 100) * rect.height + zoneProfile.yOffsetFromCenterPx;

    const dx = px - zoneCenterX;
    const dy = py - zoneCenterY;
    const distToTargetPx = Math.round(Math.hypot(dx, dy));

    const assistRadiusPx = 125 + (precisionLockStrength / 100) * 40;
    const magnetActive = smartTriggerEnabled && distToTargetPx <= assistRadiusPx;
    let assistedX = px;
    let assistedY = py;
    if (magnetActive) {
      const proximityRatio = 1 - distToTargetPx / assistRadiusPx;
      const pull = Math.min(0.92, 0.4 + proximityRatio * (precisionLockStrength / 145));
      assistedX = Math.round(px + (zoneCenterX - px) * pull);
      assistedY = Math.round(py + (zoneCenterY - py) * pull);
    }

    const prev = lastPointerRef.current;
    const rawVel = prev ? Math.hypot(px - prev.x, py - prev.y) : 0;
    const velocityPx = Math.round(rawVel * sensProfile.touchMultiplier);
    lastPointerRef.current = { x: px, y: py };

    const modeStabilityFactor =
      aimMode === 'head-drag' ? 1.0 : aimMode === 'smooth' ? 0.96 : 0.88;
    const scopeBonus = scopeZoomActive ? 1.06 : 1.0;
    const circlePrecisionBonus = persistentAdaptiveCircle ? 6 : 0;
    const calibrationBoost = (precisionLockStrength / 100) * 8;

    const rawProximity = Math.max(0, 100 - (distToTargetPx / 170) * 100);
    const jitterPenalty = Math.min(30, Math.max(0, velocityPx - 14) * 1.05);
    const stabilityPct = Math.round(
      Math.max(15, Math.min(100, (100 - jitterPenalty) * modeStabilityFactor * scopeBonus)),
    );

    const lockStrength = Math.round(
      Math.max(
        0,
        Math.min(
          100,
          rawProximity * 0.72 +
            (stabilityPct / 100) * 14 +
            circlePrecisionBonus +
            calibrationBoost,
        ),
      ),
    );

    setPointerMetrics({
      inside: true,
      x: Math.round(px),
      y: Math.round(py),
      assistedX,
      assistedY,
      magnetActive,
      distToTargetPx,
      verticalDeltaPx: Math.round(dy),
      velocityPx,
      lockStrength: rawProximity > 0 ? lockStrength : 0,
      stabilityPct,
    });
    setLockHistory((prevHist) => [...prevHist.slice(1), rawProximity > 0 ? lockStrength : 0]);
  };

  const handleViewportPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingNodeIdRef.current !== null) {
      draggingNodeIdRef.current = null;
      return;
    }
    const swipe = dragSwipeRef.current;
    dragSwipeRef.current = null;
    if (!swipe || !swipe.active || !viewportRef.current) return;

    const rect = viewportRef.current.getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;
    const upwardLiftPx = Math.round(swipe.startY - endY);
    const durationMs = Math.max(25, Math.round(performance.now() - swipe.startTime));

    if (upwardLiftPx >= 18) {
      suppressNextClickRef.current = true;
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 60);

      const zoneCenterX = (targetPos.xPct / 100) * rect.width;
      const zoneCenterY = (targetPos.yPct / 100) * rect.height + zoneProfile.yOffsetFromCenterPx;
      const horizDist = Math.abs(endX - zoneCenterX);
      const maxHoriz = smartTriggerEnabled ? 130 : 48;
      const vertErrPx = Math.round(zoneCenterY - endY);

      if (horizDist <= maxHoriz && Math.abs(vertErrPx) <= (smartTriggerEnabled ? 46 : 24)) {
        setLastSwipeTelemetry(
          `${upwardLiftPx}px @ ${durationMs}ms -> ${zoneProfile.label.toUpperCase()} HIT`,
        );
        registerZoneHit(botTargetZone, 0, upwardLiftPx, durationMs);
      } else if (horizDist <= maxHoriz && vertErrPx < 0) {
        setLastSwipeTelemetry(`${upwardLiftPx}px @ ${durationMs}ms -> BODY (${vertErrPx}px short)`);
        registerZoneHit('chest', vertErrPx, upwardLiftPx, durationMs);
      } else if (horizDist <= maxHoriz && vertErrPx > 0) {
        setLastSwipeTelemetry(`${upwardLiftPx}px @ ${durationMs}ms -> OVER (+${vertErrPx}px high)`);
        setMisses((m) => m + 1);
        setLastZoneLabel('Miss');
        onRecordShot?.('over', vertErrPx, upwardLiftPx, durationMs);
      } else {
        setLastSwipeTelemetry(`${upwardLiftPx}px @ ${durationMs}ms -> OFF-AXIS`);
        setMisses((m) => m + 1);
        setLastZoneLabel('Miss');
        onRecordShot?.('over', 28, upwardLiftPx, durationMs);
      }
      window.setTimeout(() => setDragTrace([]), 550);
    } else {
      setDragTrace([]);
    }
  };

  const handleViewportPointerLeave = () => {
    draggingNodeIdRef.current = null;
    edgeSwipeStartX.current = null;
    dragSwipeRef.current = null;
    setDragTrace([]);
    lastPointerRef.current = null;
    setPointerMetrics((prev) => ({
      ...prev,
      inside: false,
      magnetActive: false,
      velocityPx: 0,
      lockStrength: 0,
    }));
  };

  const handleInstantBoost = () => {
    onRunBoost(activeGame.packageName);
    setBoostFlash(true);
    window.setTimeout(() => setBoostFlash(false), 1200);
  };

  const relocateTarget = () => {
    if (movingBotEnabled) return;
    const nextX = 24 + Math.round(Math.random() * 52);
    const nextY = 42 + Math.round(Math.random() * 14);
    setTargetPos({ xPct: nextX, yPct: nextY });
  };

  const registerZoneHit = (
    zone: BotTargetZone,
    errorPx: number = 0,
    liftPx?: number,
    speedMs?: number,
  ) => {
    if (zone === 'head') {
      setHeadHits((h) => h + 1);
      setLastZoneLabel('Head');
      onRecordShot?.('head', errorPx, liftPx, speedMs);
    } else if (zone === 'neck') {
      setNeckHits((n) => n + 1);
      setLastZoneLabel('Neck');
      onRecordShot?.('head', errorPx, liftPx, speedMs);
    } else {
      setChestHits((c) => c + 1);
      setLastZoneLabel('Chest');
      onRecordShot?.('body', errorPx === 0 ? -34 : errorPx, liftPx, speedMs);
    }
    relocateTarget();
  };

  const handleViewportFireClick = () => {
    if (suppressNextClickRef.current) return;
    if (pointerMetrics.magnetActive && smartTriggerEnabled) {
      setMacroSweepActive(true);
      window.setTimeout(() => setMacroSweepActive(false), Math.max(220, macroConfig.speedMs + 140));
      registerZoneHit(botTargetZone, 0, macroConfig.liftPx, macroConfig.speedMs);
      return;
    }
    setMisses((m) => m + 1);
    setLastZoneLabel('Miss');
    onRecordShot?.('over', 32, macroConfig.liftPx, macroConfig.speedMs);
  };

  const handleShoulderFire = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (pointerMetrics.magnetActive || pointerMetrics.lockStrength >= precisionLockStrength) {
      registerZoneHit(botTargetZone);
    } else if (pointerMetrics.lockStrength >= 45) {
      registerZoneHit('chest');
    } else {
      setMisses((m) => m + 1);
      setLastZoneLabel('Miss');
    }
  };

  const handleTriggerMultiCombo = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!multiComboEnabled) return;
    const enabledNodes = multiComboNodes.filter((n) => n.enabled);
    if (enabledNodes.length === 0) return;

    setComboStatusText(`Combo: ${enabledNodes.map((n) => n.label).join(' -> ')}`);
    enabledNodes.forEach((node, idx) => {
      window.setTimeout(() => {
        setActiveComboStep(node.id);
        if (idx === 0) {
          setMacroSweepActive(true);
          registerZoneHit(botTargetZone, 0, macroConfig.liftPx, macroConfig.speedMs);
        }
        if (idx === enabledNodes.length - 1) {
          window.setTimeout(() => {
            setActiveComboStep(null);
            setMacroSweepActive(false);
          }, 180);
        }
      }, idx * multiComboDelayMs);
    });
    window.setTimeout(() => setComboStatusText(null), enabledNodes.length * multiComboDelayMs + 950);
  };

  const handleApplyFreeFirePreset = () => {
    onApplyPrimeProSetup?.();
    onChangeAimMode?.('head-drag');
    onChangeWeaponType?.('hybrid');
    onChangeMacroLevel?.('max');
    onChangeBotTargetZone('head');
    setPrecisionLockStrength(PRIME_PRO_PRESET.precisionLockStrength);
    setPersistentAdaptiveCircle(true);
    setHorizonOffsetY(PRIME_PRO_PRESET.horizonOffsetY);
    setHeadDragGain(1.25);
    setHorizonEnabled(true);
    setHeadDragGuideEnabled(true);
    onChangePerfMode('diablo');
    const ffGame =
      games.find((g) => g.packageName.includes('freefire')) ?? activeGame;
    onSelectGame(ffGame);
  };

  const handleMacroFireClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (macroConfig.level === 'off') return;
    setMacroSweepActive(true);
    window.setTimeout(() => setMacroSweepActive(false), Math.max(240, macroConfig.speedMs + 150));
    registerZoneHit(botTargetZone);
  };

  const totalHits = headHits + neckHits + chestHits;
  const totalShots = totalHits + misses;
  const targetHitRate =
    totalHits > 0 ? Math.round(((headHits + neckHits) * 100) / totalHits) : 0;
  const smartTriggerArmed =
    smartTriggerEnabled && (pointerMetrics.magnetActive || pointerMetrics.lockStrength >= precisionLockStrength);

  const lockState =
    pointerMetrics.lockStrength >= precisionLockStrength
      ? { label: `${zoneProfile.label} Locked`, color: activeCrosshairColor }
      : pointerMetrics.magnetActive
        ? { label: `Assisting -> ${zoneProfile.label}`, color: '#10B981' }
        : pointerMetrics.lockStrength >= 45
          ? { label: `Tracking ${zoneProfile.label}`, color: '#F59E0B' }
          : { label: pointerMetrics.inside ? 'Acquiring' : 'Idle', color: '#A1A1AA' };

  const lockSparklinePoints = useMemo(() => {
    const width = 260;
    const height = 44;
    return lockHistory
      .map((val, idx) => {
        const x = (idx / Math.max(1, lockHistory.length - 1)) * width;
        const y = height - (val / 100) * (height - 8) - 4;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [lockHistory]);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111217]/90 p-5 backdrop-blur-xl sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-zinc-100">
            Game Turbo HUD, Multi-Combo Macro &amp; Practice Range
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Drag nodes ①/②/③ onto Fire, Sit &amp; Gloo buttons for 1-click multi-button combo, or swipe left from the right edge to open Game Turbo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://www.instagram.com/julius_primee/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/15 bg-[#0A0B0F] px-3.5 text-xs font-semibold text-zinc-200 whitespace-nowrap transition-colors hover:border-[#FF2E4C]/60 hover:text-white"
          >
            <Instagram className="h-3.5 w-3.5 text-[#FF2E4C]" aria-hidden="true" />
            <span>Follow @julius_primee</span>
          </a>

          <label htmlFor="sim-game-select" className="sr-only">
            Simulated Foreground Game
          </label>
          <select
            id="sim-game-select"
            value={activeGame.packageName}
            onChange={(e) => {
              const found = games.find((g) => g.packageName === e.target.value);
              if (found) onSelectGame(found);
            }}
            className="min-h-[42px] rounded-lg border border-white/15 bg-[#0A0B0F] px-3 text-xs font-medium text-zinc-100 focus:border-[#FF2E4C] focus:outline-none"
          >
            {games.map((g) => (
              <option key={g.packageName} value={g.packageName}>
                {g.title} ({g.packageName})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onChangeDrawerOpen(!drawerOpen)}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              drawerOpen
                ? 'bg-[#FF2E4C] text-white'
                : 'border border-sky-500/45 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{drawerOpen ? 'Hide Game Turbo' : 'Game Turbo Deck'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setHeadHits(0);
              setNeckHits(0);
              setChestHits(0);
              setMisses(0);
              setLastZoneLabel(null);
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#0A0B0F] px-3.5 text-xs font-medium text-zinc-300 whitespace-nowrap transition-colors hover:border-white/30 hover:text-zinc-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Score</span>
          </button>
        </div>
      </section>

      {/* Main Split: Interactive Viewport + Controls */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Viewport */}
        <div className="lg:col-span-8 space-y-6">
          <div
            ref={viewportRef}
            onClick={handleViewportFireClick}
            onPointerDown={handleViewportPointerDown}
            onPointerMove={handleViewportPointerMove}
            onPointerUp={handleViewportPointerUp}
            onPointerLeave={handleViewportPointerLeave}
            className="relative h-[470px] w-full touch-none select-none overflow-hidden rounded-xl border border-white/15 bg-[#07070A] shadow-2xl sm:h-[530px]"
          >
            <img
              src="/src/assets/images/tactical_range_backdrop_1795858286443.jpg"
              alt="Tactical firing range viewport"
              referrerPolicy="no-referrer"
              style={{
                filter: displayClarityEnabled
                  ? `brightness(${Math.max(108, brightnessPct)}%) contrast(1.18) saturate(1.12)`
                  : `brightness(${brightnessPct}%) saturate(0.85)`,
                transform: scopeZoomActive ? 'scale(1.12)' : 'scale(1)',
              }}
              className="h-full w-full object-cover transition-transform duration-200"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07070A]/85 via-transparent to-[#07070A]/55" />

            {/* Live User Swipe-to-Fire Trajectory Trace */}
            {dragTrace.length >= 2 && (
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 h-full w-full"
              >
                <polyline
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={dragTrace.map((pt) => `${pt.x},${pt.y}`).join(' ')}
                />
                <circle
                  cx={dragTrace[dragTrace.length - 1].x}
                  cy={dragTrace[dragTrace.length - 1].y}
                  r="6"
                  fill="#FF2E4C"
                />
              </svg>
            )}

            {/* Draggable Multi-Button Combo Macro Nodes (Auto-Clicker Chain ① -> ② -> ③) */}
            {multiComboEnabled &&
              multiComboNodes
                .filter((n) => n.enabled)
                .map((node) => {
                  const firing = activeComboStep === node.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        draggingNodeIdRef.current = node.id;
                      }}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        left: `${node.xPct}%`,
                        top: `${node.yPct}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      title={`Drag Node ${node.id}: ${node.label}`}
                      className={`absolute z-20 flex h-9 min-w-[36px] cursor-grab items-center justify-center gap-1 rounded-full border-2 px-2 font-mono text-[10px] font-extrabold shadow-lg active:cursor-grabbing transition-transform ${
                        firing
                          ? 'scale-125 border-white bg-emerald-400 text-[#07070A] shadow-[0_0_20px_rgba(52,211,153,0.9)]'
                          : 'border-amber-400 bg-[#111217]/90 text-amber-300'
                      }`}
                    >
                      <span>{node.id}</span>
                      <span className="hidden sm:inline">{node.label}</span>
                    </button>
                  );
                })}

            {/* Top Range Controls Strip */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-3 top-3 z-20 flex flex-wrap items-center gap-1.5 rounded-xl border border-white/15 bg-[#111217]/90 p-1.5 backdrop-blur-xl"
            >
              <span className="px-1.5 font-mono text-[10px] font-semibold text-zinc-400">
                BOT TARGET:
              </span>
              {(['head', 'neck', 'chest'] as BotTargetZone[]).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => onChangeBotTargetZone(z)}
                  className={`rounded-md px-2 py-1 font-mono text-[10px] font-bold uppercase transition-colors ${
                    botTargetZone === z
                      ? 'bg-[#FF2E4C] text-white'
                      : 'bg-[#0A0B0F] text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {z}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setMovingBotEnabled((v) => !v)}
                className={`rounded-md border px-2 py-1 font-mono text-[10px] font-semibold transition-colors ${
                  movingBotEnabled
                    ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                    : 'border-white/10 bg-[#0A0B0F] text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {movingBotEnabled ? 'Bot Moving' : 'Static Bot'}
              </button>
            </div>

            {(lastSwipeTelemetry || comboStatusText) && (
              <div className="pointer-events-none absolute right-3 top-14 z-20 rounded-lg border border-sky-500/35 bg-[#0A0B0F]/90 px-2.5 py-1 font-mono text-[10px] font-semibold text-sky-300 backdrop-blur-md">
                {comboStatusText ?? `Swipe: ${lastSwipeTelemetry}`}
              </div>
            )}

            {/* Magnetic Assisted Reticle Follower inside Practice Range */}
            {pointerMetrics.inside && smartTriggerEnabled && (
              <div
                aria-hidden="true"
                style={{
                  left: `${pointerMetrics.assistedX}px`,
                  top: `${pointerMetrics.assistedY}px`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="pointer-events-none absolute z-20 transition-all duration-75"
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                    pointerMetrics.magnetActive
                      ? 'border-emerald-400 bg-emerald-400/20 shadow-[0_0_16px_rgba(16,185,129,0.7)]'
                      : 'border-white/40 bg-transparent'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      pointerMetrics.magnetActive ? 'bg-emerald-300' : 'bg-white/75'
                    }`}
                  />
                </div>
                {pointerMetrics.magnetActive && (
                  <div className="mt-0.5 text-center font-mono text-[9px] font-bold uppercase text-emerald-300">
                    LOCK {zoneProfile.label}
                  </div>
                )}
              </div>
            )}

            {/* Shoulder L / R Triggers + Multi-Combo Trigger + Head-Drag Macro Fire */}
            {shoulderTriggersEnabled && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setScopeZoomActive((z) => !z);
                  }}
                  className={`absolute left-4 bottom-16 z-20 flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-xs font-semibold backdrop-blur-md transition-colors ${
                    scopeZoomActive
                      ? 'border-zinc-100 bg-zinc-100 text-[#07070A]'
                      : 'border-white/20 bg-[#111217]/80 text-zinc-200 hover:border-white/40'
                  }`}
                >
                  <span>L · ADS ZOOM</span>
                </button>

                <div className="absolute right-4 bottom-16 z-20 flex items-center gap-2">
                  {multiComboEnabled && (
                    <button
                      type="button"
                      onClick={handleTriggerMultiCombo}
                      className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-amber-400/70 bg-amber-400/90 px-3 py-2 font-mono text-[11px] font-extrabold text-[#07070A] shadow-lg transition-transform active:scale-95 hover:bg-amber-300"
                    >
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>1-CLICK COMBO</span>
                    </button>
                  )}

                  {macroConfig.level !== 'off' && (
                    <button
                      type="button"
                      onClick={handleMacroFireClick}
                      className={`relative flex h-12 w-12 items-center justify-center rounded-full border-2 font-mono text-[10px] font-bold shadow-lg transition-transform active:scale-90 ${
                        macroSweepActive
                          ? 'border-white bg-emerald-500 text-[#07070A] scale-105'
                          : 'border-[#FF2E4C] bg-[#FF2E4C]/90 text-white hover:bg-[#FF2E4C]'
                      }`}
                    >
                      <span>MACRO</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleShoulderFire}
                    className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 font-mono text-xs font-semibold backdrop-blur-md transition-all duration-150 ${
                      smartTriggerArmed
                        ? 'border-[#FF2E4C] bg-[#FF2E4C] text-white shadow-lg'
                        : 'border-white/20 bg-[#111217]/80 text-zinc-200 hover:border-[#FF2E4C]/60'
                    }`}
                  >
                    <span>
                      {smartTriggerArmed ? `R · ${zoneProfile.label.toUpperCase()} LOCKED` : 'R · FIRE TRIGGER'}
                    </span>
                  </button>
                </div>
              </>
            )}

            {/* Animated J-Drag Macro Trajectory Indicator when MACRO fires */}
            {macroSweepActive && (
              <svg
                aria-hidden="true"
                viewBox="0 0 120 140"
                className="pointer-events-none absolute right-20 bottom-20 z-20 h-32 w-24"
              >
                <path
                  d={macroConfig.jHook ? 'M 60 130 Q 44 80 60 12' : 'M 60 130 L 60 12'}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray="6 4"
                />
                <circle cx="60" cy="12" r="5" fill="#FF2E4C" />
              </svg>
            )}

            {/* Interactive Tactical Bot Dummy */}
            <div
              style={{
                left: `${targetPos.xPct}%`,
                top: `${targetPos.yPct}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute z-10 flex flex-col items-center gap-0.5"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  registerZoneHit('head');
                }}
                aria-label="Head target hitbox"
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-transform duration-100 active:scale-90 ${
                  botTargetZone === 'head'
                    ? 'border-[#FF2E4C] bg-[#FF2E4C]/45 shadow-[0_0_16px_rgba(255,46,76,0.75)]'
                    : 'border-zinc-400/70 bg-zinc-900/60 hover:border-[#FF2E4C]'
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF2E4C]" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  registerZoneHit('neck');
                }}
                aria-label="Neck target hitbox"
                className={`flex h-4 w-7 items-center justify-center rounded border text-[8px] font-mono transition-transform duration-100 active:scale-95 ${
                  botTargetZone === 'neck'
                    ? 'border-amber-400 bg-amber-400/35 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.7)]'
                    : 'border-zinc-500/60 bg-zinc-900/80 text-zinc-400 hover:border-amber-300'
                }`}
              >
                NECK
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  registerZoneHit('chest');
                }}
                aria-label="Chest target hitbox"
                className={`flex h-12 w-11 items-center justify-center rounded-lg border text-[10px] font-mono transition-transform duration-100 active:scale-95 ${
                  botTargetZone === 'chest'
                    ? 'border-sky-400 bg-sky-400/30 text-sky-100 shadow-[0_0_14px_rgba(56,189,248,0.6)]'
                    : 'border-zinc-400/70 bg-zinc-900/80 text-zinc-300 hover:border-zinc-200'
                }`}
              >
                Chest
              </button>
            </div>

            {/* HeadLevelCrosshairView Overlay */}
            {horizonEnabled && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
                style={{ transform: `translateY(${horizonOffsetY}px)` }}
              >
                <svg
                  viewBox="0 0 480 180"
                  className="h-44 w-[480px] max-w-full overflow-visible"
                >
                  <line
                    x1="20"
                    y1="90"
                    x2="206"
                    y2="90"
                    stroke={activeCrosshairColor}
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                    strokeDasharray="10 7"
                  />
                  <line
                    x1="274"
                    y1="90"
                    x2="460"
                    y2="90"
                    stroke={activeCrosshairColor}
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                    strokeDasharray="10 7"
                  />

                  {headDragGuideEnabled && (
                    <g opacity="0.7">
                      <line
                        x1="240"
                        y1="118"
                        x2="240"
                        y2="140"
                        stroke="#F4F4F5"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                      />
                      <line x1="232" y1="140" x2="248" y2="140" stroke="#F4F4F5" strokeWidth="1.5" />
                    </g>
                  )}

                  {(persistentAdaptiveCircle || crosshairStyle === 'circle') && (
                    <g transform={`translate(240, 90) scale(${reticleScale})`}>
                      <circle
                        cx="0"
                        cy="0"
                        r="24"
                        fill="none"
                        stroke={activeCrosshairColor}
                        strokeOpacity={smartTriggerArmed ? '0.95' : '0.62'}
                        strokeWidth={smartTriggerArmed ? '2' : '1.5'}
                        strokeDasharray="6 4"
                      />
                      <circle
                        cx="0"
                        cy="0"
                        r={innerPrecisionRadius}
                        fill="none"
                        stroke={activeCrosshairColor}
                        strokeOpacity="0.92"
                        strokeWidth="1.8"
                      />
                      <line x1="-29" y1="0" x2="-21" y2="0" stroke={activeCrosshairColor} strokeWidth="1.8" />
                      <line x1="21" y1="0" x2="29" y2="0" stroke={activeCrosshairColor} strokeWidth="1.8" />
                      <line x1="0" y1="-29" x2="0" y2="-21" stroke={activeCrosshairColor} strokeWidth="1.8" />
                      <line x1="0" y1="21" x2="0" y2="29" stroke={activeCrosshairColor} strokeWidth="1.8" />
                    </g>
                  )}

                  <g transform={`translate(240, 90) scale(${reticleScale})`}>
                    {crosshairStyle === 'brackets' && (
                      <>
                        <line x1="-22" y1="0" x2="-9" y2="0" stroke={activeCrosshairColor} strokeWidth="2.5" />
                        <line x1="9" y1="0" x2="22" y2="0" stroke={activeCrosshairColor} strokeWidth="2.5" />
                        <line x1="0" y1="-22" x2="0" y2="-9" stroke={activeCrosshairColor} strokeWidth="2.5" />
                        <line x1="0" y1="9" x2="0" y2="22" stroke={activeCrosshairColor} strokeWidth="2.5" />
                        <circle cx="0" cy="0" r="2.8" fill="#F4F4F5" />
                      </>
                    )}
                    {crosshairStyle === 'cross' && (
                      <>
                        <line x1="-18" y1="0" x2="18" y2="0" stroke={activeCrosshairColor} strokeWidth="2" />
                        <line x1="0" y1="-18" x2="0" y2="18" stroke={activeCrosshairColor} strokeWidth="2" />
                        <circle cx="0" cy="0" r="2.5" fill={activeCrosshairColor} />
                      </>
                    )}
                    {crosshairStyle === 'dot' && (
                      <>
                        <circle cx="0" cy="0" r="6" fill="none" stroke={activeCrosshairColor} strokeWidth="1.5" strokeOpacity="0.7" />
                        <circle cx="0" cy="0" r="2.8" fill={activeCrosshairColor} />
                      </>
                    )}
                    {crosshairStyle === 'circle' && (
                      <circle cx="0" cy="0" r="2.6" fill={activeCrosshairColor} />
                    )}
                  </g>
                </svg>
              </div>
            )}

            {/* Draggable Floating Game Turbo HUD Card */}
            <div
              onPointerDown={handleHudPointerDown}
              onPointerMove={handleHudPointerMove}
              onPointerUp={handleHudPointerUp}
              onClick={(e) => e.stopPropagation()}
              style={{ left: `${hudPos.x}px`, top: `${hudPos.y}px` }}
              className="absolute z-20 w-64 cursor-grab rounded-2xl border border-[#FF2E4C]/35 bg-[#0D0E14]/92 p-3.5 shadow-2xl backdrop-blur-xl active:cursor-grabbing"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-zinc-100 tabular-nums">
                  JULIUS TURBO ·{' '}
                  <span className="text-emerald-400">
                    <AnimatedNumber value={telemetry.fps} suffix=" FPS" />
                  </span>
                </span>
                <Move className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
              </div>

              <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-zinc-300 tabular-nums">
                <span className="inline-flex items-center gap-1 text-sky-400">
                  <Wifi className="h-3 w-3" aria-hidden="true" />
                  {telemetry.pingMs}ms
                </span>
                <span className="text-zinc-600">·</span>
                <span>{telemetry.touchPollingHz}Hz</span>
                <span className="text-zinc-600">·</span>
                <span>{telemetry.gpuScaleLabel}</span>
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-zinc-400 tabular-nums">
                RAM: {telemetry.freeRamPct}% · {telemetry.tempCelsius}°C{dndEnabled ? ' · DND' : ''}
              </div>

              <label className="mt-2.5 flex min-h-[28px] cursor-pointer items-center justify-between gap-2 border-t border-white/[0.08] pt-2 text-xs text-zinc-200">
                <span>Head Horizon Guide</span>
                <input
                  type="checkbox"
                  checked={horizonEnabled}
                  onChange={(e) => setHorizonEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#FF2E4C]"
                />
              </label>

              <label className="flex min-h-[28px] cursor-pointer items-center justify-between gap-2 text-xs text-zinc-200">
                <span>Bot Range Assist</span>
                <input
                  type="checkbox"
                  checked={smartTriggerEnabled}
                  onChange={(e) => setSmartTriggerEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#FF2E4C]"
                />
              </label>

              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleInstantBoost}
                  className={`flex min-h-[34px] items-center justify-center gap-1 rounded-xl text-[11px] font-bold transition-colors ${
                    boostFlash
                      ? 'bg-emerald-500 text-[#07070A]'
                      : 'bg-[#FF2E4C] text-white hover:bg-[#FF4762]'
                  }`}
                >
                  <Zap className="h-3 w-3" aria-hidden="true" />
                  <span>{boostFlash ? 'Clean' : 'Trim & Ping'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeDrawerOpen(true)}
                  className="flex min-h-[34px] items-center justify-center rounded-xl border border-white/15 bg-[#07070A] text-[11px] font-semibold text-zinc-100 transition-colors hover:border-[#FF2E4C]/50"
                >
                  Game Turbo
                </button>
              </div>
            </div>

            {/* Game Turbo Edge Capsule (Swipe-Left + Tap with Real FPS + Ping) */}
            {!drawerOpen && (
              <button
                type="button"
                onPointerDown={(e) => {
                  edgeSwipeStartX.current = e.clientX;
                }}
                onPointerMove={(e) => {
                  if (edgeSwipeStartX.current !== null && edgeSwipeStartX.current - e.clientX > 20) {
                    edgeSwipeStartX.current = null;
                    onChangeDrawerOpen(true);
                  }
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeDrawerOpen(true);
                }}
                aria-label="Swipe left or tap to open Game Turbo Drawer"
                className="absolute right-0 top-1/2 z-20 flex -translate-y-1/2 items-center gap-1.5 rounded-l-2xl border border-r-0 border-[#FF2E4C]/50 bg-gradient-to-b from-[#171923] to-[#0B0C11] py-3.5 pl-2.5 pr-2 font-mono text-[10px] font-bold text-zinc-100 shadow-[0_0_24px_rgba(255,46,76,0.35)] backdrop-blur-xl transition-all hover:border-[#FF2E4C]"
              >
                <ChevronLeft className="h-3.5 w-3.5 text-[#FF2E4C]" aria-hidden="true" />
                <div className="flex flex-col items-end leading-tight tabular-nums">
                  <span className="text-emerald-400">{telemetry.fps} FPS</span>
                  <span className="text-[9px] text-sky-400">{telemetry.pingMs}ms</span>
                </div>
              </button>
            )}

            {/* Slide-Out Game Turbo Drawer */}
            <InGameSpaceDrawer
              open={drawerOpen}
              onClose={() => onChangeDrawerOpen(false)}
              positioning="absolute"
              perfMode={perfMode}
              onChangePerfMode={onChangePerfMode}
              fpsExpanderTier={fpsExpanderTier}
              onChangeFpsExpanderTier={onChangeFpsExpanderTier}
              touchRateTier={touchRateTier}
              onChangeTouchRateTier={onChangeTouchRateTier}
              gpuScaleTier={gpuScaleTier}
              onChangeGpuScaleTier={onChangeGpuScaleTier}
              spoofProfile={spoofProfile}
              onChangeSpoofProfile={onChangeSpoofProfile}
              botTargetZone={botTargetZone}
              onChangeBotTargetZone={onChangeBotTargetZone}
              thermalGuard={thermalGuard}
              onToggleThermalGuard={onToggleThermalGuard}
              brightnessPct={brightnessPct}
              onChangeBrightnessPct={onChangeBrightnessPct}
              dndEnabled={dndEnabled}
              onToggleDnd={onToggleDnd}
              smartTriggerEnabled={smartTriggerEnabled}
              onToggleSmartTrigger={() => setSmartTriggerEnabled((v) => !v)}
              shoulderTriggersEnabled={shoulderTriggersEnabled}
              onToggleShoulderTriggers={() => setShoulderTriggersEnabled((v) => !v)}
              headDragGain={headDragGain}
              onChangeHeadDragGain={setHeadDragGain}
              circularOverlayEnabled={persistentAdaptiveCircle}
              onToggleCircularOverlay={() => setPersistentAdaptiveCircle((v) => !v)}
              horizonEnabled={horizonEnabled}
              onToggleHorizon={() => setHorizonEnabled((v) => !v)}
              macroLevel={macroConfig.level}
              onChangeMacroLevel={onChangeMacroLevel}
              weaponType={weaponType}
              onChangeWeaponType={onChangeWeaponType}
              multiComboEnabled={multiComboEnabled}
              onToggleMultiCombo={onToggleMultiCombo}
              multiComboDelayMs={multiComboDelayMs}
              onChangeMultiComboDelayMs={onChangeMultiComboDelayMs}
              onResetSession={onResetAllSession}
              onInstantBoost={handleInstantBoost}
              fps={telemetry.fps}
              pingMs={telemetry.pingMs}
              touchPollingHz={telemetry.touchPollingHz}
              lockStrength={pointerMetrics.lockStrength}
            />

            {/* Bottom Viewport Info Strip */}
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-[#111217]/90 px-3.5 py-2 font-mono text-xs text-zinc-300 backdrop-blur-md tabular-nums">
              <span className="truncate">
                {activeGame.packageName} · Target: {zoneProfile.label}
                {lastZoneLabel ? ` · Last: ${lastZoneLabel}` : ''}
              </span>
              <span>
                Head: {headHits} · Neck: {neckHits} · Chest: {chestHits} · Precision Rate: {targetHitRate}% ({totalShots})
              </span>
            </div>
          </div>

          {/* Aim Sensitivity Debugger Panel */}
          {debuggerVisible && (
            <div className="rounded-xl border border-white/[0.08] bg-[#111217]/90 p-5 backdrop-blur-xl">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
                  <h2 className="font-display text-base font-semibold text-zinc-100">
                    Aim Sensitivity Debugger
                  </h2>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="text-zinc-400">
                    {densityDpi} DPI · {AIM_MODE_LABELS[aimMode]} · {telemetry.touchPollingHz}Hz
                  </span>
                  <span aria-hidden="true" className="text-zinc-600">·</span>
                  <motion.span
                    key={lockState.label}
                    initial={{ opacity: 0.6, y: -2 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    style={{ color: lockState.color }}
                    className="font-semibold"
                  >
                    {lockState.label}
                  </motion.span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-12 md:items-center">
                <div className="space-y-3 md:col-span-7">
                  <div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-medium text-zinc-300">
                        Real-Time {zoneProfile.label} Lock Strength
                      </span>
                      <AnimatedNumber
                        value={pointerMetrics.lockStrength}
                        suffix="%"
                        className="font-mono text-2xl font-semibold"
                        style={{ color: lockState.color }}
                      />
                    </div>
                    <div className="relative mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#0A0B0F]">
                      <motion.div
                        className="h-full w-full origin-left rounded-full"
                        animate={{ scaleX: pointerMetrics.lockStrength / 100 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                        style={{ backgroundColor: lockState.color }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1 font-mono text-xs tabular-nums sm:grid-cols-4">
                    <div>
                      <div className="text-[11px] text-zinc-400">Zone Offset</div>
                      <div className="mt-0.5 font-semibold text-zinc-100">
                        {pointerMetrics.inside ? `${pointerMetrics.distToTargetPx} px` : '--'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-zinc-400">Drag Lift (dY)</div>
                      <div className="mt-0.5 font-semibold text-zinc-100">
                        {pointerMetrics.inside ? `${pointerMetrics.verticalDeltaPx} px` : '--'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-zinc-400">Aim Stability</div>
                      <div className="mt-0.5 font-semibold text-zinc-100">
                        {pointerMetrics.stabilityPct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-zinc-400">Gen / Red Dot</div>
                      <div className="mt-0.5 font-semibold text-[#FF2E4C]">
                        {effectiveGeneral} / {effectiveRedDot}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-3 md:col-span-5">
                  <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 text-[#FF2E4C]" aria-hidden="true" />
                      <span>Lock Trace</span>
                    </span>
                    <span className="tabular-nums">Vel: {pointerMetrics.velocityPx} px/f</span>
                  </div>
                  <svg
                    viewBox="0 0 260 44"
                    className="mt-2 h-11 w-full overflow-visible"
                    role="img"
                    aria-label="Real-time lock strength sparkline"
                  >
                    <line
                      x1="0"
                      y1="22"
                      x2="260"
                      y2="22"
                      stroke="rgba(255,255,255,0.06)"
                      strokeDasharray="3 3"
                    />
                    <polyline
                      fill="none"
                      stroke={lockState.color}
                      strokeWidth="2"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      points={lockSparklinePoints}
                    />
                  </svg>
                </div>
              </div>
            </div>
          )}

          {/* AI Drag Coach */}
          {coachDiagnosis && (
            <div className="rounded-xl border border-white/[0.08] bg-[#111217]/90 p-5 backdrop-blur-xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-base font-semibold text-zinc-100">
                      AI Drag Coach (10-Shot EMA + All-Gun Curve)
                    </h2>
                    <span className="font-mono text-[11px] font-semibold text-emerald-400">
                      {coachDiagnosis.confidencePct}% Confidence · {coachDiagnosis.hitRatePct}% Hit Rate
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Swipe upward inside the Practice Range to measure your real lift velocity &amp; lead, and calibrate your Android 2-Stage PC Drag Macro.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onToggleAutoCoach}
                    className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
                      autoCoachEnabled
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                        : 'border-white/10 bg-[#0A0B0F] text-zinc-400'
                    }`}
                  >
                    Auto-Tune {autoCoachEnabled ? 'On' : 'Off'}
                  </button>
                  <button
                    type="button"
                    onClick={onToggleDisplayClarity}
                    className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
                      displayClarityEnabled
                        ? 'border-white/30 bg-zinc-100 text-[#07070A]'
                        : 'border-white/10 bg-[#0A0B0F] text-zinc-400'
                    }`}
                  >
                    Display Clarity {displayClarityEnabled ? 'Max' : 'Std'}
                  </button>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#0A0B0F] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#FF2E4C]">
                    {coachDiagnosis.headline}
                  </span>
                  <div className="flex items-center gap-1 font-mono text-[10px]">
                    {shotHistory.slice(0, 8).map((s) => (
                      <span
                        key={s.id}
                        className={`rounded px-1.5 py-0.5 uppercase ${
                          s.outcome === 'head'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : s.outcome === 'body'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-red-500/20 text-red-300'
                        }`}
                      >
                        {s.outcome}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="mt-2 text-xs text-zinc-300">{coachDiagnosis.reason}</p>
                <p className="mt-1 font-mono text-[11px] text-emerald-400">
                  Fix: {coachDiagnosis.actionTaken}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onRecordShot?.('body', -34)}
                    className="min-h-[34px] rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
                  >
                    + Hit Body (Too Low)
                  </button>
                  <button
                    type="button"
                    onClick={() => onRecordShot?.('over', 32)}
                    className="min-h-[34px] rounded-lg border border-red-500/40 bg-red-500/10 px-3 text-xs font-semibold text-red-300 hover:bg-red-500/20"
                  >
                    + Over-Drag (Too High)
                  </button>
                  <button
                    type="button"
                    onClick={() => onRecordShot?.('head', 0)}
                    className="min-h-[34px] rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                  >
                    + Hit Head
                  </button>
                  {onApplyCoachFix && (
                    <button
                      type="button"
                      onClick={onApplyCoachFix}
                      className="ml-auto min-h-[34px] rounded-lg bg-[#FF2E4C] px-3.5 text-xs font-semibold text-white hover:bg-[#FF4762]"
                    >
                      Apply Fix Now
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Headshot Calibration + Multi-Combo Config + Crosshair */}
        <div className="space-y-6 lg:col-span-4">
          {/* Dedicated Headshot Calibration Section */}
          <section className="rounded-xl border border-white/10 bg-[#111217]/90 p-6 backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-zinc-100">
                  Headshot Calibration
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleApplyFreeFirePreset}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#FF2E4C]/45 bg-[#FF2E4C]/15 px-2.5 text-[11px] font-semibold text-zinc-100 whitespace-nowrap transition-colors hover:bg-[#FF2E4C]/30"
                >
                  <Flame className="h-3 w-3 text-[#FF2E4C]" aria-hidden="true" />
                  <span>Prime Pro · FF</span>
                </button>
                {onApplyLowEndZeroLagSetup && (
                  <button
                    type="button"
                    onClick={onApplyLowEndZeroLagSetup}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-emerald-500/45 bg-emerald-500/15 px-2.5 text-[11px] font-semibold text-emerald-200 whitespace-nowrap transition-colors hover:bg-emerald-500/25"
                  >
                    <Zap className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                    <span>0.50x Zero-Lag</span>
                  </button>
                )}
              </div>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              1-click Prime Pro 144Hz or Low-End 0.50x Zero-Lag calibration with merged All-Gun Hybrid Curve &amp; Touch Boost.
            </p>

            {/* All-Gun Hybrid / One-Tap / SMG Spray Selector */}
            <div className="mt-4 grid grid-cols-3 gap-1 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-1">
              {[
                { id: 'hybrid' as WeaponAimType, label: 'All-Gun Hybrid' },
                { id: 'one-tap' as WeaponAimType, label: '1-Tap' },
                { id: 'smg-spray' as WeaponAimType, label: 'SMG Spray' },
              ].map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onChangeWeaponType?.(w.id)}
                  className={`min-h-[34px] rounded-md px-1.5 text-[11px] font-semibold transition-colors ${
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

            {/* Multi-Button Combo Auto-Clicker Card */}
            <div className="mt-3 rounded-lg border border-amber-400/30 bg-[#0A0B0F] p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-200">
                  <Layers className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  <span>Multi-Button Combo (Auto-Tap)</span>
                </span>
                <button
                  type="button"
                  onClick={onToggleMultiCombo}
                  className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                    multiComboEnabled
                      ? 'bg-amber-400 text-[#07070A]'
                      : 'bg-[#16181F] text-zinc-400'
                  }`}
                >
                  {multiComboEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              {multiComboEnabled && (
                <div className="mt-2 space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {multiComboNodes.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() =>
                          onUpdateMultiComboNodes(
                            multiComboNodes.map((item) =>
                              item.id === n.id ? { ...item, enabled: !item.enabled } : item,
                            ),
                          )
                        }
                        className={`rounded-md border px-2 py-1 font-mono text-[10px] font-semibold ${
                          n.enabled
                            ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                            : 'border-white/10 bg-[#16181F] text-zinc-500'
                        }`}
                      >
                        {n.id}. {n.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                    <span>Gap</span>
                    <input
                      type="range"
                      min={35}
                      max={150}
                      step={5}
                      value={multiComboDelayMs}
                      onChange={(e) => onChangeMultiComboDelayMs(Number(e.target.value))}
                      aria-label="Multi-combo tap interval ms"
                      className="h-1.5 flex-1 cursor-pointer appearance-none rounded bg-[#16181F] accent-amber-400"
                    />
                    <span className="font-mono text-amber-300 tabular-nums">
                      {multiComboDelayMs}ms
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Simple Head-Drag Macro Selector */}
            <div className="mt-3 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-200">Head-Drag Macro</span>
                <span className="font-mono text-[11px] text-[#FF2E4C] tabular-nums">
                  {macroConfig.level === 'off'
                    ? 'OFF'
                    : `${macroConfig.speedMs}ms · ${macroConfig.liftPx}px`}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {(['off', 'pro', 'max'] as MacroLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onChangeMacroLevel?.(lvl)}
                    className={`min-h-[32px] rounded-md text-xs font-semibold uppercase transition-colors ${
                      macroConfig.level === lvl
                        ? lvl === 'off'
                          ? 'bg-zinc-200 text-[#07070A]'
                          : 'bg-[#FF2E4C] text-white'
                        : 'bg-[#16181F] text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              {onChangeMacroConfig && macroConfig.level !== 'off' && (
                <div className="mt-2.5 flex items-center gap-2 text-[11px] text-zinc-400">
                  <span className="shrink-0">Drag Lift</span>
                  <input
                    type="range"
                    min={110}
                    max={340}
                    step={5}
                    value={macroConfig.liftPx}
                    onChange={(e) =>
                      onChangeMacroConfig({ ...macroConfig, liftPx: Number(e.target.value) })
                    }
                    aria-label="Macro drag lift pixels"
                    className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-[#16181F] accent-[#FF2E4C]"
                  />
                  <span className="font-mono text-zinc-200 tabular-nums shrink-0">
                    {macroConfig.liftPx}px
                  </span>
                </div>
              )}
            </div>

            <div className="mt-5 space-y-4">
              {/* Precision Lock Strength Slider */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="precision-lock-slider" className="font-medium text-zinc-200">
                    Precision Lock Strength
                  </label>
                  <span className="font-mono font-semibold text-zinc-100 tabular-nums">
                    {precisionLockStrength}%
                  </span>
                </div>
                <input
                  id="precision-lock-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={precisionLockStrength}
                  onChange={(e) => setPrecisionLockStrength(Number(e.target.value))}
                  className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#0A0B0F] accent-[#FF2E4C]"
                />
                <div className="mt-1.5 flex justify-between font-mono text-[10px] text-zinc-500">
                  <span>0% Wide Assist</span>
                  <span>Ring r={innerPrecisionRadius}px</span>
                  <span>100% Pinpoint</span>
                </div>
              </div>

              {/* Persistent Aim-Mode Circular Crosshair Toggle */}
              <button
                type="button"
                onClick={() => setPersistentAdaptiveCircle((v) => !v)}
                className="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-white/[0.08] bg-[#0A0B0F] px-4 py-2.5 text-xs font-semibold text-zinc-100 transition-colors hover:border-white/20"
              >
                <span className="inline-flex items-center gap-2">
                  <CircleDot
                    className="h-4 w-4"
                    style={{ color: activeCrosshairColor }}
                    aria-hidden="true"
                  />
                  <span>Persistent Circular Crosshair</span>
                </span>
                <span
                  className="font-mono"
                  style={{ color: persistentAdaptiveCircle ? activeCrosshairColor : '#A1A1AA' }}
                >
                  {persistentAdaptiveCircle ? 'Adaptive On' : 'Off'}
                </span>
              </button>

              {/* Aim Mode Color Shift Selector */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-300">Aim Mode Color Shift</span>
                  <span className="font-mono text-[11px]" style={{ color: AIM_MODE_COLORS[aimMode] }}>
                    {AIM_MODE_LABELS[aimMode]}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(['head-drag', 'flick', 'smooth'] as AimFocusMode[]).map((mode) => {
                    const active = aimMode === mode;
                    const modeHex = AIM_MODE_COLORS[mode];
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onChangeAimMode?.(mode)}
                        style={
                          active
                            ? { borderColor: modeHex, backgroundColor: `${modeHex}1F`, color: modeHex }
                            : undefined
                        }
                        className={`min-h-[38px] rounded-lg border px-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                          active
                            ? ''
                            : 'border-white/[0.08] bg-[#0A0B0F] text-zinc-400 hover:text-zinc-100'
                        }`}
                      >
                        {mode === 'head-drag' ? 'Head-Drag' : mode === 'flick' ? 'Flick' : 'Smooth'}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Alignment & In-Game Deck Controls */}
          <section className="rounded-xl border border-white/[0.08] bg-[#111217]/90 p-6 backdrop-blur-xl">
            <div className="flex items-center gap-2">
              <Crosshair className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-zinc-100">
                Reticle &amp; Game Turbo
              </h2>
            </div>

            <div className="mt-4 space-y-3">
              <button
                type="button"
                onClick={() => onChangeDrawerOpen(!drawerOpen)}
                className="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-white/15 bg-zinc-100 px-4 py-2.5 text-xs font-semibold text-[#07070A] transition-colors hover:bg-white"
              >
                <span>Game Turbo Deck</span>
                <span className="font-mono">{drawerOpen ? 'Open' : 'Slide Open'}</span>
              </button>

              <button
                type="button"
                onClick={() => setDebuggerVisible((v) => !v)}
                className="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-white/[0.08] bg-[#0A0B0F] px-4 py-2.5 text-xs font-semibold text-zinc-100 transition-colors hover:border-white/20"
              >
                <span>Aim Sensitivity Debugger</span>
                <span
                  className={`font-mono ${
                    debuggerVisible ? 'text-emerald-400' : 'text-zinc-400'
                  }`}
                >
                  {debuggerVisible ? 'Visible' : 'Hidden'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setHorizonEnabled((v) => !v)}
                className="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-white/[0.08] bg-[#0A0B0F] px-4 py-2.5 text-xs font-semibold text-zinc-100 transition-colors hover:border-white/20"
              >
                <span>Horizon Guide Overlay</span>
                <span className="inline-flex items-center gap-1.5 font-mono text-emerald-400">
                  {horizonEnabled ? (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Visible</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                      <span className="text-zinc-400">Hidden</span>
                    </>
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setHeadDragGuideEnabled((v) => !v)}
                className="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-white/[0.08] bg-[#0A0B0F] px-4 py-2.5 text-xs font-semibold text-zinc-100 transition-colors hover:border-white/20"
              >
                <span>Chest-to-Head Drag Marker</span>
                <span
                  className={`font-mono ${
                    headDragGuideEnabled ? 'text-emerald-400' : 'text-zinc-400'
                  }`}
                >
                  {headDragGuideEnabled ? 'Active' : 'Off'}
                </span>
              </button>

              {/* Reticle Style */}
              <div className="pt-1">
                <div className="text-xs font-medium text-zinc-300">Reticle Style</div>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {(['circle', 'brackets', 'cross', 'dot'] as CrosshairStyle[]).map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setCrosshairStyle(style)}
                      className={`min-h-[38px] rounded-lg border px-2 text-xs font-medium capitalize transition-colors ${
                        crosshairStyle === style
                          ? 'border-[#FF2E4C] bg-[#FF2E4C]/15 text-white'
                          : 'border-white/[0.08] bg-[#0A0B0F] text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              {/* Manual Override Color */}
              {!persistentAdaptiveCircle && (
                <div>
                  <div className="text-xs font-medium text-zinc-300">Custom Reticle Color</div>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {[
                      { label: 'Crimson', hex: '#FF2E4C' },
                      { label: 'Emerald', hex: '#10B981' },
                      { label: 'Amber', hex: '#F59E0B' },
                      { label: 'Platinum', hex: '#F4F4F5' },
                    ].map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setManualColor(c.hex)}
                        className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-medium transition-colors ${
                          manualColor === c.hex
                            ? 'border-white bg-[#181A20] text-zinc-100'
                            : 'border-white/[0.08] bg-[#0A0B0F] text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Head-Level Elevation Offset */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-300">Head-Level Elevation Offset</span>
                  <span className="font-mono text-zinc-100 tabular-nums">
                    {horizonOffsetY > 0 ? `+${horizonOffsetY}` : horizonOffsetY} px
                  </span>
                </div>
                <input
                  type="range"
                  min={-48}
                  max={24}
                  step={2}
                  value={horizonOffsetY}
                  onChange={(e) => setHorizonOffsetY(Number(e.target.value))}
                  aria-label="Head-level elevation offset"
                  className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#0A0B0F] accent-[#FF2E4C]"
                />
              </div>

              {/* Reticle Scale */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-300">Reticle Scale</span>
                  <span className="font-mono text-zinc-100 tabular-nums">
                    {reticleScale.toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={1.8}
                  step={0.1}
                  value={reticleScale}
                  onChange={(e) => setReticleScale(Number(e.target.value))}
                  aria-label="Reticle scale"
                  className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#0A0B0F] accent-zinc-100"
                />
              </div>
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
