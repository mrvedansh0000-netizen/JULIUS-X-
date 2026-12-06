import { BotTargetZone, MacroConfig, TouchRateTier, WeaponAimType, getTouchRateMultiplier } from './sensitivityEngine';

export type ShotOutcome = 'head' | 'body' | 'over';

export interface ShotSample {
  id: number;
  outcome: ShotOutcome;
  liftPx: number;
  speedMs: number;
  errorPx?: number;
  timestamp: string;
}

export interface CoachDiagnosis {
  status: 'calibrated' | 'under-drag' | 'over-drag' | 'collecting';
  headline: string;
  reason: string;
  actionTaken: string;
  hitRatePct: number;
  confidencePct: number;
  avgErrorPx: number;
  recommendedMacro: MacroConfig;
  recommendedPrecisionLock: number;
}

/**
 * Adaptive 10-shot EMA Drag Coach AI
 * Weighs recent misses more heavily, normalizes against DPI and Touch Sample Rate,
 * and calibrates the 2-Stage PC Drag Curve (Stage-1 Chest Break + Stage-2 Head Brake).
 */
export function analyzeDragHistory(
  shots: ShotSample[],
  currentMacro: MacroConfig,
  weaponType: WeaponAimType,
  precisionLock: number,
  densityDpi: number,
  touchRateTier: TouchRateTier = '240hz',
  botTargetZone: BotTargetZone = 'head',
): CoachDiagnosis {
  const recent = shots.slice(0, 10);
  const headCount = recent.filter((s) => s.outcome === 'head').length;
  const hitRatePct = recent.length > 0 ? Math.round((headCount * 100) / recent.length) : 0;
  const dpiNorm = Math.max(0.75, Math.min(1.3, densityDpi / 440));
  const touchMul = getTouchRateMultiplier(touchRateTier);
  const stage1Break = currentMacro.stage1BreakPct ?? 68;

  if (recent.length < 2) {
    return {
      status: 'collecting',
      headline: 'Adaptive Drag AI Ready (Log or Swipe 2–4 Shots)',
      reason:
        'Swipe up in the Practice Range or log shots so the AI can learn your thumb lift velocity and DPI curve.',
      actionTaken: `2-Stage PC Curve armed (${stage1Break}% chest-break + soft head brake).`,
      hitRatePct,
      confidencePct: recent.length === 1 ? 38 : 20,
      avgErrorPx: 0,
      recommendedMacro: currentMacro,
      recommendedPrecisionLock: precisionLock,
    };
  }

  // Exponentially weighted directional error over last 10 shots (newest has highest weight)
  let weightedSum = 0;
  let weightTotal = 0;
  recent.forEach((s, idx) => {
    const w = Math.pow(0.78, idx);
    const signedErr =
      typeof s.errorPx === 'number'
        ? s.errorPx
        : s.outcome === 'body'
          ? -36
          : s.outcome === 'over'
            ? 34
            : 0;
    weightedSum += signedErr * w;
    weightTotal += w;
  });

  const avgErrorPx = Math.round(weightedSum / Math.max(0.01, weightTotal));
  const window4 = recent.slice(0, 4);
  const bodyRecent = window4.filter((s) => s.outcome === 'body').length;
  const overRecent = window4.filter((s) => s.outcome === 'over').length;
  const confidencePct = Math.min(98, Math.round(40 + recent.length * 5.8));

  // Under-drag (landing on chest/body below selected target zone)
  if ((bodyRecent >= 2 && bodyRecent >= overRecent) || avgErrorPx <= -14) {
    const baseStep = weaponType === 'one-tap' ? 28 : weaponType === 'hybrid' ? 24 : 18;
    const stepLift = Math.round((baseStep * dpiNorm) / touchMul);
    const nextLift = Math.min(350, currentMacro.liftPx + Math.max(12, stepLift));
    const nextSpeed = Math.max(52, currentMacro.speedMs - 9);
    const nextStage1 = Math.min(76, stage1Break + 2);
    const nextPrecision = Math.min(96, precisionLock + 4);
    const useHook = weaponType === 'one-tap' || weaponType === 'hybrid' ? true : currentMacro.jHook;

    return {
      status: 'under-drag',
      headline: `Under-Drag Detected (${avgErrorPx}px short · ${hitRatePct}% Hit Rate)`,
      reason: `At ${densityDpi} DPI (${touchRateTier.toUpperCase()}), ${currentMacro.liftPx}px @ ${currentMacro.speedMs}ms stopped below ${botTargetZone.toUpperCase()} hitbox.`,
      actionTaken: `Boosted lift to ${nextLift}px @ ${nextSpeed}ms (${nextStage1}% chest-break${useHook ? ' + J-Hook' : ''}).`,
      hitRatePct,
      confidencePct,
      avgErrorPx,
      recommendedMacro: {
        level: currentMacro.level === 'off' ? 'pro' : currentMacro.level,
        liftPx: nextLift,
        speedMs: nextSpeed,
        jHook: useHook,
        stage1BreakPct: nextStage1,
      },
      recommendedPrecisionLock: nextPrecision,
    };
  }

  // Over-drag (overshooting past the head)
  if (overRecent >= 2 || avgErrorPx >= 14) {
    const stepDown = Math.round(24 * dpiNorm);
    const nextLift = Math.max(120, currentMacro.liftPx - Math.max(10, stepDown));
    const nextSpeed = Math.min(220, currentMacro.speedMs + 10);
    const nextStage1 = Math.max(54, stage1Break - 3);
    const nextPrecision = Math.max(70, precisionLock - 2);

    return {
      status: 'over-drag',
      headline: `Over-Drag Detected (+${avgErrorPx}px high · ${hitRatePct}% Hit Rate)`,
      reason: `Swipe (${currentMacro.liftPx}px @ ${currentMacro.speedMs}ms) carried crosshair above ${botTargetZone.toUpperCase()}.`,
      actionTaken: `Tightened Head Brake: ${nextLift}px @ ${nextSpeed}ms (${nextStage1}% Stage-1 break).`,
      hitRatePct,
      confidencePct,
      avgErrorPx,
      recommendedMacro: {
        level: currentMacro.level === 'off' ? 'pro' : currentMacro.level,
        liftPx: nextLift,
        speedMs: nextSpeed,
        jHook: currentMacro.jHook,
        stage1BreakPct: nextStage1,
      },
      recommendedPrecisionLock: nextPrecision,
    };
  }

  return {
    status: 'calibrated',
    headline: `AI Locked (${headCount}/${recent.length} Target Hits · ${hitRatePct}% Precision)`,
    reason: `2-Stage PC curve (${currentMacro.liftPx}px @ ${currentMacro.speedMs}ms, ${stage1Break}% break) stops cleanly on ${botTargetZone.toUpperCase()}.`,
    actionTaken: `Maintaining adaptive lock (${precisionLock}% strength · ${confidencePct}% AI confidence).`,
    hitRatePct,
    confidencePct,
    avgErrorPx,
    recommendedMacro: currentMacro,
    recommendedPrecisionLock: precisionLock,
  };
}
