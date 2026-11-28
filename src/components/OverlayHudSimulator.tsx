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
  Move,
  RotateCcw,
  Sliders,
  Target,
  Zap,
} from 'lucide-react';
import {
  AimFocusMode,
  DetectedGame,
  generateBestSensitivity,
} from '../utils/sensitivityEngine';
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
}: OverlayHudSimulatorProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [hudPos, setHudPos] = useState<{ x: number; y: number }>({ x: 20, y: 20 });
  const draggingRef = useRef<{ offsetX: number; offsetY: number } | null>(null);

  const [horizonEnabled, setHorizonEnabled] = useState(true);
  const [headDragGuideEnabled, setHeadDragGuideEnabled] = useState(true);
  const [debuggerVisible, setDebuggerVisible] = useState(true);
  const [crosshairStyle, setCrosshairStyle] = useState<CrosshairStyle>('circle');
  const [manualColor, setManualColor] = useState<string>('#FF2E4C');
  const [horizonOffsetY, setHorizonOffsetY] = useState<number>(-18);
  const [reticleScale, setReticleScale] = useState<number>(1);
  const [boostFlash, setBoostFlash] = useState<boolean>(false);

  // Persistent Headshot Calibration controls
  const [precisionLockStrength, setPrecisionLockStrength] = useState<number>(() => {
    const saved = localStorage.getItem(HUD_STORAGE_KEYS.PRECISION_LOCK);
    return saved ? Number(saved) : 78;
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

  // RedMagic-style In-Game Space Drawer & Smart Trigger state
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [perfMode, setPerfMode] = useState<GamePerformanceMode>('rise');
  const [brightnessPct, setBrightnessPct] = useState<number>(100);
  const [dndEnabled, setDndEnabled] = useState<boolean>(true);
  const [smartTriggerEnabled, setSmartTriggerEnabled] = useState<boolean>(true);
  const [shoulderTriggersEnabled, setShoulderTriggersEnabled] = useState<boolean>(true);
  const [headDragGain, setHeadDragGain] = useState<number>(1.2);
  const [scopeZoomActive, setScopeZoomActive] = useState<boolean>(false);

  // Interactive Head vs Chest Hitbox Target Practice
  const [targetPos, setTargetPos] = useState<{ xPct: number; yPct: number }>({
    xPct: 50,
    yPct: 50,
  });
  const [headHits, setHeadHits] = useState<number>(0);
  const [chestHits, setChestHits] = useState<number>(0);
  const [misses, setMisses] = useState<number>(0);
  const [lastZoneLabel, setLastZoneLabel] = useState<'Headshot' | 'Chest' | 'Miss' | null>(null);

  // Real-time Aim Sensitivity Debugger telemetry
  const [pointerMetrics, setPointerMetrics] = useState<{
    inside: boolean;
    x: number;
    y: number;
    distToHeadPx: number;
    verticalDeltaPx: number;
    velocityPx: number;
    lockStrength: number;
    stabilityPct: number;
  }>({
    inside: false,
    x: 0,
    y: 0,
    distToHeadPx: 0,
    verticalDeltaPx: 0,
    velocityPx: 0,
    lockStrength: 0,
    stabilityPct: 100,
  });
  const [lockHistory, setLockHistory] = useState<number[]>(() => Array(24).fill(0));
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  const sensProfile = useMemo(
    () => generateBestSensitivity(densityDpi, aimMode),
    [densityDpi, aimMode],
  );

  const effectiveGeneral = Math.min(200, Math.round(sensProfile.general * headDragGain));
  const effectiveRedDot = Math.min(200, Math.round(sensProfile.redDot * headDragGain));

  // Crosshair color automatically shifts with Aim Mode when adaptive circular overlay is active
  const activeCrosshairColor = persistentAdaptiveCircle
    ? AIM_MODE_COLORS[aimMode]
    : manualColor;

  // Higher Precision Lock Strength tightens the inner headshot precision ring
  const innerPrecisionRadius = Math.max(7, Math.round(16 - (precisionLockStrength / 100) * 8));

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
    const nextX = Math.max(12, Math.min(rect.width - 236, e.clientX - draggingRef.current.offsetX));
    const nextY = Math.max(12, Math.min(rect.height - 230, e.clientY - draggingRef.current.offsetY));
    setHudPos({ x: nextX, y: nextY });
  };

  const handleHudPointerUp = () => {
    draggingRef.current = null;
  };

  const handleViewportPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!viewportRef.current) return;
    const rect = viewportRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    // Head hitbox center sits ~24px above the combined silhouette center
    const headCenterX = (targetPos.xPct / 100) * rect.width;
    const headCenterY = (targetPos.yPct / 100) * rect.height - 24;

    const dx = px - headCenterX;
    const dy = py - headCenterY;
    const distToHeadPx = Math.round(Math.hypot(dx, dy));

    const prev = lastPointerRef.current;
    const velocityPx = prev ? Math.round(Math.hypot(px - prev.x, py - prev.y)) : 0;
    lastPointerRef.current = { x: px, y: py };

    const modeStabilityFactor =
      aimMode === 'head-drag' ? 1.0 : aimMode === 'smooth' ? 0.96 : 0.88;
    const scopeBonus = scopeZoomActive ? 1.06 : 1.0;
    const circlePrecisionBonus = persistentAdaptiveCircle ? 6 : 0;
    const calibrationBoost = (precisionLockStrength / 100) * 6;

    const rawProximity = Math.max(0, 100 - (distToHeadPx / 170) * 100);
    const jitterPenalty = Math.min(35, Math.max(0, velocityPx - 14) * 1.15);
    const stabilityPct = Math.round(
      Math.max(15, Math.min(100, (100 - jitterPenalty) * modeStabilityFactor * scopeBonus)),
    );

    const lockStrength = Math.round(
      Math.max(
        0,
        Math.min(
          100,
          rawProximity * 0.74 +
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
      distToHeadPx,
      verticalDeltaPx: Math.round(dy),
      velocityPx,
      lockStrength: rawProximity > 0 ? lockStrength : 0,
      stabilityPct,
    });
    setLockHistory((prevHist) => [...prevHist.slice(1), rawProximity > 0 ? lockStrength : 0]);
  };

  const handleViewportPointerLeave = () => {
    lastPointerRef.current = null;
    setPointerMetrics((prev) => ({
      ...prev,
      inside: false,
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
    const nextX = 24 + Math.round(Math.random() * 52);
    const nextY = 42 + Math.round(Math.random() * 14);
    setTargetPos({ xPct: nextX, yPct: nextY });
  };

  const handleHeadHit = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setHeadHits((h) => h + 1);
    setLastZoneLabel('Headshot');
    relocateTarget();
  };

  const handleChestHit = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setChestHits((c) => c + 1);
    setLastZoneLabel('Chest');
    relocateTarget();
  };

  const handleMissClick = () => {
    setMisses((m) => m + 1);
    setLastZoneLabel('Miss');
  };

  const handleShoulderFire = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (pointerMetrics.lockStrength >= precisionLockStrength) {
      setHeadHits((h) => h + 1);
      setLastZoneLabel('Headshot');
      relocateTarget();
    } else if (pointerMetrics.lockStrength >= 45) {
      setChestHits((c) => c + 1);
      setLastZoneLabel('Chest');
      relocateTarget();
    } else {
      setMisses((m) => m + 1);
      setLastZoneLabel('Miss');
    }
  };

  const handleApplyFreeFirePreset = () => {
    onChangeAimMode?.('head-drag');
    setPrecisionLockStrength(82);
    setPersistentAdaptiveCircle(true);
    setHorizonOffsetY(-18);
    setHeadDragGain(1.25);
    setHorizonEnabled(true);
    setHeadDragGuideEnabled(true);
    const ffGame =
      games.find((g) => g.packageName.includes('freefire')) ?? activeGame;
    onSelectGame(ffGame);
  };

  const totalHits = headHits + chestHits;
  const totalShots = totalHits + misses;
  const headshotRate = totalHits > 0 ? Math.round((headHits * 100) / totalHits) : 0;
  const smartTriggerArmed =
    smartTriggerEnabled && pointerMetrics.lockStrength >= precisionLockStrength;

  const lockState =
    pointerMetrics.lockStrength >= precisionLockStrength
      ? { label: 'Head Locked', color: activeCrosshairColor }
      : pointerMetrics.lockStrength >= 45
        ? { label: 'Tracking Head', color: '#F59E0B' }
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
      {/* Stealth Hardware Top Header */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111217]/90 p-5 backdrop-blur-xl sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-zinc-100">
            Cyber-Engine HUD &amp; Headshot Calibration
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Calibrated for Free Fire India, Free Fire MAX &amp; competitive shooters with persistent aim-mode circular crosshair and Game Space Deck.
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
            onClick={() => {
              setHeadHits(0);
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

      {/* Main Split: Interactive Cyber Viewport + Headshot Calibration Controls */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Viewport */}
        <div className="lg:col-span-8 space-y-6">
          <div
            ref={viewportRef}
            onClick={handleMissClick}
            onPointerMove={handleViewportPointerMove}
            onPointerLeave={handleViewportPointerLeave}
            className="relative h-[470px] w-full select-none overflow-hidden rounded-xl border border-white/15 bg-[#07070A] shadow-2xl sm:h-[530px]"
          >
            <img
              src="/src/assets/images/tactical_range_backdrop_1795858286443.jpg"
              alt="Tactical firing range viewport"
              referrerPolicy="no-referrer"
              style={{
                filter: `brightness(${brightnessPct}%) saturate(0.85)`,
                transform: scopeZoomActive ? 'scale(1.12)' : 'scale(1)',
              }}
              className="h-full w-full object-cover transition-transform duration-200"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07070A]/85 via-transparent to-[#07070A]/55" />

            {/* Shoulder L / R Cyber Touch Triggers */}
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

                <button
                  type="button"
                  onClick={handleShoulderFire}
                  className={`absolute right-4 bottom-16 z-20 flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 font-mono text-xs font-semibold backdrop-blur-md transition-all duration-150 ${
                    smartTriggerArmed
                      ? 'border-[#FF2E4C] bg-[#FF2E4C] text-white shadow-lg'
                      : 'border-white/20 bg-[#111217]/80 text-zinc-200 hover:border-[#FF2E4C]/60'
                  }`}
                >
                  <span>{smartTriggerArmed ? 'R · HEAD LOCKED' : 'R · FIRE TRIGGER'}</span>
                </button>
              </>
            )}

            {/* Interactive Silhouette Target (Head Hitbox + Chest Hitbox) */}
            <div
              style={{
                left: `${targetPos.xPct}%`,
                top: `${targetPos.yPct}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute z-10 flex flex-col items-center gap-1"
            >
              <button
                type="button"
                onClick={handleHeadHit}
                aria-label="Head target hitbox"
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition-transform duration-100 active:scale-90 ${
                  smartTriggerArmed
                    ? 'border-[#FF2E4C] bg-[#FF2E4C]/45 shadow-lg'
                    : 'border-[#FF2E4C] bg-[#FF2E4C]/25 hover:bg-[#FF2E4C]/40'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-[#FF2E4C]" />
              </button>
              <button
                type="button"
                onClick={handleChestHit}
                aria-label="Chest target hitbox"
                className="flex h-12 w-10 items-center justify-center rounded-lg border border-zinc-400/70 bg-zinc-900/80 text-[10px] font-mono text-zinc-300 transition-transform duration-100 hover:border-zinc-200 active:scale-95"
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

                  {/* Persistent Customized Circular Crosshair (color shifts with Aim Mode) */}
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

            {/* Draggable Floating Obsidian-Glass JULIUS X HUD */}
            <div
              onPointerDown={handleHudPointerDown}
              onPointerMove={handleHudPointerMove}
              onPointerUp={handleHudPointerUp}
              onClick={(e) => e.stopPropagation()}
              style={{ left: `${hudPos.x}px`, top: `${hudPos.y}px` }}
              className="absolute z-20 w-56 cursor-grab rounded-xl border border-white/15 bg-[#111217]/90 p-3.5 shadow-2xl backdrop-blur-xl active:cursor-grabbing"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-zinc-100 tabular-nums">
                  JULIUS X |{' '}
                  <span className="text-[#FF2E4C]">
                    <AnimatedNumber value={telemetry.fps} suffix=" FPS" />
                  </span>
                </span>
                <Move className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
              </div>

              <div className="mt-1 font-mono text-[11px] text-zinc-300 tabular-nums">
                1% Low: {telemetry.onePercentLowFps} · {perfMode.toUpperCase()}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
                RAM: {telemetry.freeRamPct}% · {telemetry.tempCelsius}°C{dndEnabled ? ' · DND' : ''}
              </div>

              <label className="mt-2.5 flex min-h-[30px] cursor-pointer items-center justify-between gap-2 border-t border-white/[0.08] pt-2 text-xs text-zinc-200">
                <span>Head Horizon Guide</span>
                <input
                  type="checkbox"
                  checked={horizonEnabled}
                  onChange={(e) => setHorizonEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#FF2E4C]"
                />
              </label>

              <label className="flex min-h-[30px] cursor-pointer items-center justify-between gap-2 text-xs text-zinc-200">
                <span>Adaptive Circle</span>
                <input
                  type="checkbox"
                  checked={persistentAdaptiveCircle}
                  onChange={(e) => setPersistentAdaptiveCircle(e.target.checked)}
                  className="h-4 w-4 accent-[#FF2E4C]"
                />
              </label>

              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleInstantBoost}
                  className={`flex min-h-[34px] items-center justify-center gap-1 rounded-lg text-[11px] font-semibold transition-colors ${
                    boostFlash
                      ? 'bg-emerald-500 text-[#07070A]'
                      : 'bg-[#FF2E4C] text-white hover:bg-[#FF4762]'
                  }`}
                >
                  <Zap className="h-3 w-3" aria-hidden="true" />
                  <span>{boostFlash ? 'Trimmed' : 'Boost'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="flex min-h-[34px] items-center justify-center rounded-lg border border-white/15 bg-[#0A0B0F] text-[11px] font-semibold text-zinc-100 transition-colors hover:border-white/30"
                >
                  Game Deck
                </button>
              </div>
            </div>

            {/* RedMagic-style Side Edge Handle */}
            {!drawerOpen && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setDrawerOpen(true);
                }}
                aria-label="Open In-Game Space Drawer"
                className="absolute right-0 top-1/2 z-20 flex -translate-y-1/2 items-center gap-1 rounded-l-xl border border-r-0 border-white/20 bg-[#111217]/90 py-4 pl-2 pr-1.5 text-xs font-semibold text-zinc-100 shadow-lg backdrop-blur-xl transition-colors hover:border-[#FF2E4C]/60 hover:text-[#FF2E4C]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            {/* Slide-Out In-Game Space Drawer */}
            <InGameSpaceDrawer
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              perfMode={perfMode}
              onChangePerfMode={setPerfMode}
              brightnessPct={brightnessPct}
              onChangeBrightnessPct={setBrightnessPct}
              dndEnabled={dndEnabled}
              onToggleDnd={() => setDndEnabled((v) => !v)}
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
              onInstantBoost={handleInstantBoost}
              fps={telemetry.fps}
              lockStrength={pointerMetrics.lockStrength}
            />

            {/* Bottom Viewport Info Strip */}
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-[#111217]/90 px-3.5 py-2 font-mono text-xs text-zinc-300 backdrop-blur-md tabular-nums">
              <span className="truncate">
                {activeGame.packageName}
                {lastZoneLabel ? ` · Last: ${lastZoneLabel}` : ''}
              </span>
              <span>
                Headshots: {headHits} · Chest: {chestHits} · Head Rate: {headshotRate}% ({totalShots} shots)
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
                    {densityDpi} DPI · {AIM_MODE_LABELS[aimMode]} · Threshold {precisionLockStrength}%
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
                        Real-Time Lock Strength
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
                      <div className="text-[11px] text-zinc-400">Head Offset</div>
                      <div className="mt-0.5 font-semibold text-zinc-100">
                        {pointerMetrics.inside ? `${pointerMetrics.distToHeadPx} px` : '--'}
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
        </div>

        {/* Right Column: Headshot Calibration + Crosshair Controls */}
        <div className="space-y-6 lg:col-span-4">
          {/* Dedicated Headshot Calibration Section */}
          <section className="rounded-xl border border-white/10 bg-[#111217]/90 p-6 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-zinc-100">
                  Headshot Calibration
                </h2>
              </div>
              <button
                type="button"
                onClick={handleApplyFreeFirePreset}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#FF2E4C]/45 bg-[#FF2E4C]/15 px-2.5 text-[11px] font-semibold text-zinc-100 whitespace-nowrap transition-colors hover:bg-[#FF2E4C]/30"
              >
                <Flame className="h-3 w-3 text-[#FF2E4C]" aria-hidden="true" />
                <span>FF India / MAX</span>
              </button>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Tune lock-on threshold and enable a persistent circular crosshair that shifts color per aim mode.
            </p>

            <div className="mt-5 space-y-4">
              {/* Precision Lock Strength Slider (0-100%) */}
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
                Reticle &amp; Space Deck
              </h2>
            </div>

            <div className="mt-4 space-y-3">
              <button
                type="button"
                onClick={() => setDrawerOpen((v) => !v)}
                className="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-white/15 bg-zinc-100 px-4 py-2.5 text-xs font-semibold text-[#07070A] transition-colors hover:bg-white"
              >
                <span>In-Game Space Deck</span>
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

              {/* Manual Override Color when Adaptive Mode is Off */}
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
