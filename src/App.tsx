import { useEffect, useState } from 'react';
import { ActiveTab, TopNav } from './components/TopNav';
import { SplashOverlay } from './components/SplashOverlay';
import { EngineOverview } from './components/EngineOverview';
import { SensitivityLab } from './components/SensitivityLab';
import { OverlayHudSimulator } from './components/OverlayHudSimulator';
import { AndroidSourceExporter } from './components/AndroidSourceExporter';
import {
  AimFocusMode,
  DEFAULT_GAMES,
  DetectedGame,
  SavedSensitivityPreset,
  generateBestSensitivity,
} from './utils/sensitivityEngine';
import { useFpsMonitor } from './hooks/useFpsMonitor';

const STORAGE_KEYS = {
  GAMES: 'julius_x_games_v2',
  PRESETS: 'julius_x_sens_presets_v1',
  DPI: 'julius_x_dpi_v1',
  AIM_MODE: 'julius_x_aim_mode_v1',
};

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('engine');

  const [shizukuConnected, setShizukuConnected] = useState<boolean>(true);
  const [overlayPermission, setOverlayPermission] = useState<boolean>(true);
  const [usageAccessPermission, setUsageAccessPermission] = useState<boolean>(true);
  const [engineActive, setEngineActive] = useState<boolean>(true);
  const [zeroLagIsolation, setZeroLagIsolation] = useState<boolean>(true);
  const [boostCount, setBoostCount] = useState<number>(0);
  const [lastBoostInfo, setLastBoostInfo] = useState<{ pkg: string; timestamp: string } | null>(
    null,
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [densityDpi, setDensityDpi] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.DPI);
    return saved ? Number(saved) : 440;
  });

  const [aimMode, setAimMode] = useState<AimFocusMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.AIM_MODE);
    if (saved === 'smooth' || saved === 'head-drag' || saved === 'flick') return saved;
    return 'head-drag';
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
    localStorage.setItem(STORAGE_KEYS.DPI, String(densityDpi));
  }, [densityDpi]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AIM_MODE, aimMode);
  }, [aimMode]);

  const telemetry = useFpsMonitor(engineActive, boostCount, zeroLagIsolation);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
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
      setEngineActive(true);
      showToast('JULIUS X Engine Activated!');
    } else {
      setEngineActive(false);
      showToast('JULIUS X Foreground Service paused.');
    }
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
    showToast(`Executed 5-stage Zero-Lag boost & ART compile freeze for ${pkg}.`);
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
      targetFps: 90,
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
    setSelectedHudGamePkg(game.packageName);
    setEngineActive(true);
    setActiveTab('hud');
  };

  const handleSavePreset = (name: string) => {
    const profile = generateBestSensitivity(densityDpi, aimMode);
    const preset: SavedSensitivityPreset = {
      id: `${Date.now()}`,
      name,
      densityDpi,
      aimMode,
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
  };

  const handleDeletePreset = (id: string) => {
    setSavedPresets((prev) => prev.filter((p) => p.id !== id));
  };

  const activeHudGame =
    games.find((g) => g.packageName === selectedHudGamePkg) ?? games[0] ?? DEFAULT_GAMES[0];

  return (
    <div className="relative min-h-screen bg-[#07070A] text-zinc-100 pb-24 md:pb-12">
      {/* Subtle architectural hardware backdrop with measured obsidian scrim */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <img
          src="/src/assets/images/julius_x_studio_backdrop_1795859343469.jpg"
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-20 saturate-0"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07070A]/70 via-[#07070A]/90 to-[#07070A]" />
      </div>

      <div className="relative z-10">
        <SplashOverlay visible={showSplash} onDismiss={() => setShowSplash(false)} />

        <TopNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          engineActive={engineActive}
          onToggleEngine={handleToggleEngine}
        />

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {activeTab === 'engine' && (
            <EngineOverview
              shizukuConnected={shizukuConnected}
              onToggleShizuku={() => {
                setShizukuConnected((v) => !v);
                showToast(
                  shizukuConnected
                    ? 'Shizuku binder disconnected.'
                    : 'SHIZUKU ENGINE: CONNECTED (MAX BOOST)',
                );
              }}
              overlayPermission={overlayPermission}
              onToggleOverlayPermission={() => setOverlayPermission((v) => !v)}
              usageAccessPermission={usageAccessPermission}
              onToggleUsageAccessPermission={() => setUsageAccessPermission((v) => !v)}
              engineActive={engineActive}
              onStartEngine={handleToggleEngine}
              zeroLagIsolation={zeroLagIsolation}
              onToggleZeroLagIsolation={() => {
                setZeroLagIsolation((v) => !v);
                showToast(
                  zeroLagIsolation
                    ? 'Frame Isolation switched to standard pacing.'
                    : 'Frame Isolation active — minimizing jitter spikes.',
                );
              }}
              telemetry={telemetry}
              games={games}
              onAddGame={handleAddGame}
              onRemoveGame={handleRemoveGame}
              onToggleGameAutoBoost={handleToggleGameAutoBoost}
              onLaunchGameHud={handleLaunchGameHud}
              onRunBoost={handleRunBoost}
              onOpenSourceTab={() => setActiveTab('source')}
              lastBoostInfo={lastBoostInfo}
              statusMessage={statusMessage}
            />
          )}

          {activeTab === 'sensitivity' && (
            <SensitivityLab
              densityDpi={densityDpi}
              onChangeDpi={setDensityDpi}
              aimMode={aimMode}
              onChangeAimMode={setAimMode}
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
            />
          )}

          {activeTab === 'source' && <AndroidSourceExporter />}
        </main>
      </div>
    </div>
  );
}
