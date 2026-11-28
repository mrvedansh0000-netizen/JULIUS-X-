import { useEffect, useRef, useState } from 'react';

export interface FpsTelemetry {
  fps: number;
  onePercentLowFps: number;
  frameTimeMs: number;
  jitterMs: number;
  stutterSpikes: number;
  history: number[];
  frameDeltaHistory: number[];
  freeRamPct: number;
  tempCelsius: number;
  batteryLevelPct: number | null;
  isCharging: boolean | null;
}

interface BatteryManagerLike {
  level: number;
  charging: boolean;
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string, listener: () => void) => void;
}

interface PerformanceMemoryLike {
  jsHeapSizeLimit: number;
  usedJSHeapSize: number;
}

export function useFpsMonitor(
  active: boolean,
  boostCount: number,
  zeroLagIsolation: boolean = true,
): FpsTelemetry {
  const [fps, setFps] = useState<number>(60);
  const [onePercentLowFps, setOnePercentLowFps] = useState<number>(58);
  const [frameTimeMs, setFrameTimeMs] = useState<number>(16.7);
  const [jitterMs, setJitterMs] = useState<number>(0.4);
  const [stutterSpikes, setStutterSpikes] = useState<number>(0);
  const [history, setHistory] = useState<number[]>(() => Array(30).fill(60));
  const [frameDeltaHistory, setFrameDeltaHistory] = useState<number[]>(() => Array(30).fill(16.7));
  const [batteryLevelPct, setBatteryLevelPct] = useState<number | null>(null);
  const [isCharging, setIsCharging] = useState<boolean | null>(null);
  const [freeRamPct, setFreeRamPct] = useState<number>(68);
  const [tempCelsius, setTempCelsius] = useState<number>(34.2);

  const rafIdRef = useRef<number | null>(null);
  const lastSecondRef = useRef<number>(performance.now());
  const lastFrameRef = useRef<number>(performance.now());
  const frameCountRef = useRef<number>(0);
  const secondDeltasRef = useRef<number[]>([]);

  useEffect(() => {
    let batteryRef: BatteryManagerLike | null = null;
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManagerLike> };

    const updateBattery = () => {
      if (!batteryRef) return;
      setBatteryLevelPct(Math.round(batteryRef.level * 100));
      setIsCharging(batteryRef.charging);
    };

    if (typeof nav.getBattery === 'function') {
      nav
        .getBattery()
        .then((bat) => {
          batteryRef = bat;
          updateBattery();
          bat.addEventListener('levelchange', updateBattery);
          bat.addEventListener('chargingchange', updateBattery);
        })
        .catch(() => {
          // Battery API unavailable in this browser context
        });
    }

    return () => {
      if (batteryRef) {
        batteryRef.removeEventListener('levelchange', updateBattery);
        batteryRef.removeEventListener('chargingchange', updateBattery);
      }
    };
  }, []);

  useEffect(() => {
    if (boostCount > 0) {
      setFreeRamPct((prev) => Math.min(91, Math.max(prev + 9, 78)));
      setTempCelsius((prev) => Number(Math.max(31.2, prev - 0.9).toFixed(1)));
      setStutterSpikes(0);
    }
  }, [boostCount]);

  useEffect(() => {
    if (!active) {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      return;
    }

    lastSecondRef.current = performance.now();
    lastFrameRef.current = performance.now();
    frameCountRef.current = 0;
    secondDeltasRef.current = [];

    const tick = (now: number) => {
      frameCountRef.current += 1;
      const frameDelta = now - lastFrameRef.current;
      lastFrameRef.current = now;

      if (frameDelta > 0 && frameDelta < 250) {
        secondDeltasRef.current.push(frameDelta);
      }

      const elapsed = now - lastSecondRef.current;
      if (elapsed >= 1000) {
        const measuredFps = Math.round((frameCountRef.current * 1000) / elapsed);
        const deltas = secondDeltasRef.current;

        let avgDelta = 1000 / Math.max(1, measuredFps);
        let p99Delta = avgDelta;
        let varianceMs = 0.3;
        let spikeCount = 0;

        if (deltas.length > 0) {
          const sorted = [...deltas].sort((a, b) => a - b);
          avgDelta = deltas.reduce((sum, d) => sum + d, 0) / deltas.length;
          const p99Idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.99));
          p99Delta = sorted[p99Idx];

          const meanDiffSq =
            deltas.reduce((sum, d) => sum + (d - avgDelta) * (d - avgDelta), 0) / deltas.length;
          varianceMs = Math.sqrt(meanDiffSq);
          spikeCount = deltas.filter((d) => d > 24).length;
        }

        const rawLowFps = Math.min(measuredFps, Math.max(1, Math.round(1000 / Math.max(1, p99Delta))));
        const isolatedJitter = zeroLagIsolation ? Math.min(varianceMs, varianceMs * 0.65) : varianceMs;

        setFps(measuredFps);
        setOnePercentLowFps(rawLowFps);
        setFrameTimeMs(Number(avgDelta.toFixed(1)));
        setJitterMs(Number(isolatedJitter.toFixed(2)));
        if (spikeCount > 0) {
          setStutterSpikes((prev) => prev + spikeCount);
        }
        setHistory((prev) => [...prev.slice(1), measuredFps]);
        setFrameDeltaHistory((prev) => [...prev.slice(1), Number(avgDelta.toFixed(1))]);

        const perfMem = (performance as Performance & { memory?: PerformanceMemoryLike }).memory;
        if (perfMem && perfMem.jsHeapSizeLimit > 0) {
          const freePct = Math.round(
            ((perfMem.jsHeapSizeLimit - perfMem.usedJSHeapSize) * 100) / perfMem.jsHeapSizeLimit,
          );
          setFreeRamPct(Math.max(20, Math.min(95, freePct)));
        }

        frameCountRef.current = 0;
        secondDeltasRef.current = [];
        lastSecondRef.current = now;
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [active, zeroLagIsolation]);

  return {
    fps,
    onePercentLowFps,
    frameTimeMs,
    jitterMs,
    stutterSpikes,
    history,
    frameDeltaHistory,
    freeRamPct,
    tempCelsius,
    batteryLevelPct,
    isCharging,
  };
}
