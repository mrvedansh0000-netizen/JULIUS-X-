import React, { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Code2,
  Cpu,
  Download,
  Instagram,
  Layers,
  Play,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
  Zap,
} from 'lucide-react';
import { DetectedGame } from '../utils/sensitivityEngine';
import { FpsTelemetry } from '../hooks/useFpsMonitor';
import { ANDROID_PROJECT_FILES } from '../data/androidProjectFiles';
import { buildZipBlob } from '../utils/zipBuilder';

interface EngineOverviewProps {
  shizukuConnected: boolean;
  onToggleShizuku: () => void;
  overlayPermission: boolean;
  onToggleOverlayPermission: () => void;
  usageAccessPermission: boolean;
  onToggleUsageAccessPermission: () => void;
  engineActive: boolean;
  onStartEngine: () => void;
  zeroLagIsolation: boolean;
  onToggleZeroLagIsolation: () => void;
  telemetry: FpsTelemetry;
  games: DetectedGame[];
  onAddGame: (pkg: string, title: string) => void;
  onRemoveGame: (pkg: string) => void;
  onToggleGameAutoBoost: (pkg: string) => void;
  onLaunchGameHud: (game: DetectedGame) => void;
  onRunBoost: (pkg: string) => void;
  onOpenSourceTab: () => void;
  lastBoostInfo: { pkg: string; timestamp: string } | null;
  statusMessage: string | null;
}

export function EngineOverview({
  shizukuConnected,
  onToggleShizuku,
  overlayPermission,
  onToggleOverlayPermission,
  usageAccessPermission,
  onToggleUsageAccessPermission,
  engineActive,
  onStartEngine,
  zeroLagIsolation,
  onToggleZeroLagIsolation,
  telemetry,
  games,
  onAddGame,
  onRemoveGame,
  onToggleGameAutoBoost,
  onLaunchGameHud,
  onRunBoost,
  onOpenSourceTab,
  lastBoostInfo,
  statusMessage,
}: EngineOverviewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [newPackage, setNewPackage] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [zipDownloaded, setZipDownloaded] = useState(false);

  const handleDirectDownloadZip = () => {
    const entries = ANDROID_PROJECT_FILES.map((file) => ({
      path: file.path,
      content: file.content,
    }));
    const blob = buildZipBlob(entries);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'JuliusXGameSpace-AndroidProject.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setZipDownloaded(true);
    window.setTimeout(() => setZipDownloaded(false), 2400);
  };

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return games;
    return games.filter(
      (g) => g.title.toLowerCase().includes(q) || g.packageName.toLowerCase().includes(q),
    );
  }, [games, searchQuery]);

  const sparklinePoints = useMemo(() => {
    const pts = telemetry.history;
    if (pts.length === 0) return '';
    const maxVal = Math.max(120, ...pts);
    const minVal = 0;
    const width = 320;
    const height = 72;
    return pts
      .map((val, idx) => {
        const x = (idx / Math.max(1, pts.length - 1)) * width;
        const y = height - ((val - minVal) / (maxVal - minVal)) * (height - 10) - 5;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [telemetry.history]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedPkg = newPackage.trim();
    if (!trimmedPkg) return;
    const displayTitle = newTitle.trim() || trimmedPkg.split('.').pop() || trimmedPkg;
    onAddGame(trimmedPkg, displayTitle);
    setNewPackage('');
    setNewTitle('');
  };

  const activeBoostPkg = lastBoostInfo?.pkg ?? games[0]?.packageName ?? 'com.dts.freefiremax';

  const shizukuCommands = [
    {
      step: '01. Force High Performance Game Mode',
      cmd: `cmd game mode performance ${activeBoostPkg}`,
    },
    {
      step: '02. Freeze Background ART Dexopt Compiles (Zero Mid-Match Stutter)',
      cmd: 'cmd package bg-dexopt-job --cancel',
    },
    {
      step: '03. Disable Wi-Fi Power-Save (Ping Spike Eliminator)',
      cmd: 'cmd wifi set-power-save-mode disabled && cmd content set-sync-automatically false',
    },
    {
      step: '04. Whitelist Active Game & Trim Background Memory',
      cmd: `dumpsys deviceidle whitelist +${activeBoostPkg} && am send-trim-memory ${activeBoostPkg} RUNNING_LOW`,
    },
    {
      step: '05. Halve System Transition Animations (Instant Touch Response)',
      cmd: 'settings put global window_animation_scale 0.5 && settings put global transition_animation_scale 0.5',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Status Banner */}
      {statusMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 rounded-xl border border-emerald-500/30 bg-[#111217]/95 backdrop-blur-md px-4 py-3 text-sm text-zinc-100"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        </div>
      )}

      {/* Hero Split: Engine Readiness & Live FPS + Frame-Pacing Telemetry */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Shizuku & Permission Controller */}
        <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl p-6 lg:col-span-7">
          <div>
            <div className="flex items-center gap-4">
              <img
                src="/src/assets/images/julius_x_emblem_1795858285427.jpg"
                alt="JULIUS X Emblem"
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-xl border border-white/10 object-cover shrink-0"
              />
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl [text-wrap:balance]">
                  JULIUS X Zero-Lag Game Space
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Frame-pacing isolation, ART compile freeze, ping-spike guard, and floating precision HUD.
                </p>
              </div>
            </div>

            {/* Shizuku Status Block */}
            <div className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#0A0B0F] p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                {shizukuConnected ? (
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#FF2E4C]" aria-hidden="true" />
                )}
                <div>
                  <p
                    className={`font-mono text-xs font-semibold tracking-wide ${
                      shizukuConnected ? 'text-emerald-400' : 'text-[#FF2E4C]'
                    }`}
                  >
                    {shizukuConnected
                      ? 'SHIZUKU ENGINE: CONNECTED (MAX BOOST)'
                      : 'SHIZUKU ENGINE: NOT CONNECTED'}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {shizukuConnected
                      ? 'Binder alive. Authorized for game mode, ART freeze, Wi-Fi lock, and RAM trim.'
                      : 'Authorize Shizuku permission to execute privileged lag-elimination commands.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleShizuku}
                className="min-h-[44px] rounded-lg border border-white/15 bg-[#16181F] px-4 py-2 text-xs font-semibold text-zinc-100 whitespace-nowrap shrink-0 transition-colors hover:border-white/30"
              >
                {shizukuConnected ? 'Disconnect Binder' : 'Connect Shizuku'}
              </button>
            </div>

            {/* Android Permissions + Zero-Lag Isolation Toggle */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={onToggleOverlayPermission}
                className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0A0B0F] px-4 py-3 text-left transition-colors hover:border-white/20"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-zinc-200 truncate">Overlay Window</p>
                  <p className="font-mono text-[11px] text-zinc-500 truncate">ALERT_WINDOW</p>
                </div>
                <span
                  className={`font-mono text-xs font-semibold shrink-0 ${
                    overlayPermission ? 'text-emerald-400' : 'text-[#FF2E4C]'
                  }`}
                >
                  {overlayPermission ? 'On' : 'Off'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleUsageAccessPermission}
                className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0A0B0F] px-4 py-3 text-left transition-colors hover:border-white/20"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-zinc-200 truncate">Usage Stats</p>
                  <p className="font-mono text-[11px] text-zinc-500 truncate">USAGE_STATS</p>
                </div>
                <span
                  className={`font-mono text-xs font-semibold shrink-0 ${
                    usageAccessPermission ? 'text-emerald-400' : 'text-[#FF2E4C]'
                  }`}
                >
                  {usageAccessPermission ? 'On' : 'Off'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleZeroLagIsolation}
                className={`flex min-h-[52px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                  zeroLagIsolation
                    ? 'border-[#FF2E4C]/40 bg-[#FF2E4C]/10'
                    : 'border-white/[0.08] bg-[#0A0B0F] hover:border-white/20'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-zinc-100 truncate">Frame Isolation</p>
                  <p className="font-mono text-[11px] text-zinc-400 truncate">Jitter Guard</p>
                </div>
                <span
                  className={`font-mono text-xs font-semibold shrink-0 ${
                    zeroLagIsolation ? 'text-[#FF2E4C]' : 'text-zinc-500'
                  }`}
                >
                  {zeroLagIsolation ? 'Active' : 'Off'}
                </span>
              </button>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onStartEngine}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-[#07070A] whitespace-nowrap transition-colors hover:bg-white"
            >
              <Zap className="h-4 w-4" aria-hidden="true" />
              <span>{engineActive ? 'Restart Foreground Service' : 'Start JULIUS X Engine'}</span>
            </button>

            <button
              type="button"
              onClick={() => onRunBoost(activeBoostPkg)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#FF2E4C] px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#FF4762]"
            >
              <Cpu className="h-4 w-4" aria-hidden="true" />
              <span>Run Deep Zero-Lag Boost</span>
            </button>

            <button
              type="button"
              onClick={handleDirectDownloadZip}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0A0B0F] px-4 py-2.5 text-sm font-semibold text-zinc-100 whitespace-nowrap transition-colors hover:border-[#FF2E4C]/60"
            >
              <Download className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
              <span>{zipDownloaded ? 'ZIP Downloaded' : 'Download APK Project (.zip)'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSourceTab}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0A0B0F] px-4 py-2.5 text-sm font-semibold text-zinc-300 whitespace-nowrap transition-colors hover:border-white/30 hover:text-zinc-100"
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
              <span>Android Source</span>
            </button>
          </div>
        </div>

        {/* Right: Real-Time FPS, 1% Low FPS & Frame-Pacing Jitter Oscilloscope */}
        <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-zinc-100">
                  Frame-Pacing Oscilloscope
                </h2>
              </div>
              <span className="font-mono text-xs text-zinc-400">
                {engineActive ? 'Sampling Active' : 'Standby'}
              </span>
            </div>

            <div className="mt-5 flex items-baseline justify-between gap-4">
              <div>
                <span className="font-mono text-5xl font-semibold tracking-tight text-zinc-100 tabular-nums">
                  {telemetry.fps}
                </span>
                <span className="ml-2 font-mono text-sm font-medium text-[#FF2E4C]">FPS</span>
              </div>
              <div className="text-right font-mono text-xs text-zinc-300 tabular-nums">
                <div>1% Low: {telemetry.onePercentLowFps} FPS</div>
                <div className="mt-1 text-zinc-400">
                  Jitter: {telemetry.jitterMs} ms · Spikes: {telemetry.stutterSpikes}
                </div>
              </div>
            </div>

            {/* Live SVG Frame History Sparkline */}
            <div className="mt-5 rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-3">
              <svg
                viewBox="0 0 320 72"
                className="h-20 w-full overflow-visible"
                role="img"
                aria-label="Real-time frames per second history chart"
              >
                <line x1="0" y1="36" x2="320" y2="36" stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
                <polyline
                  fill="none"
                  stroke="#FF2E4C"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={sparklinePoints}
                />
              </svg>
              <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-zinc-400 tabular-nums">
                <span>Frame Time: {telemetry.frameTimeMs} ms</span>
                <span>{zeroLagIsolation ? 'Frame Pacing Locked' : 'Standard Pacing'}</span>
              </div>
            </div>
          </div>

          {/* Health Stats Strip */}
          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/[0.08] pt-4 font-mono tabular-nums">
            <div>
              <div className="text-[11px] text-zinc-400">Free RAM</div>
              <div className="mt-0.5 text-base font-semibold text-zinc-100">
                {telemetry.freeRamPct}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Thermal</div>
              <div className="mt-0.5 text-base font-semibold text-zinc-100">
                {telemetry.tempCelsius}°C
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Battery</div>
              <div className="mt-0.5 text-base font-semibold text-zinc-100">
                {telemetry.batteryLevelPct !== null
                  ? `${telemetry.batteryLevelPct}%${telemetry.isCharging ? ' +' : ''}`
                  : 'AC / Sim'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Detected Games + Add Package */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl p-6 lg:col-span-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-semibold text-zinc-100">
                Detected Games ({games.length})
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Packages matching Android CATEGORY_GAME monitored by JuliusAutoDetectService.
              </p>
            </div>

            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter package..."
                aria-label="Filter detected games"
                className="min-h-[40px] w-full rounded-lg border border-white/[0.08] bg-[#0A0B0F] pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#FF2E4C] focus:outline-none"
              />
            </div>
          </div>

          {filteredGames.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/10 bg-[#0A0B0F] p-8 text-center">
              <Layers className="mx-auto h-7 w-7 text-zinc-500" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-zinc-200">No matching game packages</p>
              <p className="mt-1 text-xs text-zinc-400">
                Clear your search filter or register a custom Android package below.
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-white/[0.07] border-t border-white/[0.07]">
              {filteredGames.map((game) => (
                <div
                  key={game.packageName}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-zinc-100">
                      <span className="truncate">{game.title}</span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="text-xs font-normal text-zinc-400 shrink-0">
                        {game.genre}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 font-mono text-xs text-zinc-400">
                      <span className="truncate">{game.packageName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums shrink-0">{game.targetFps} FPS target</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleGameAutoBoost(game.packageName)}
                      className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        game.autoBoost
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                          : 'border-white/10 bg-[#0A0B0F] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {game.autoBoost ? 'Auto-Boost On' : 'Auto-Boost Off'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onLaunchGameHud(game)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-[#07070A] whitespace-nowrap transition-colors hover:bg-[#FF2E4C] hover:text-white"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Test HUD</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveGame(game.packageName)}
                      aria-label={`Remove ${game.title}`}
                      className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-[#FF2E4C]/50 hover:text-[#FF2E4C]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Custom Android Package */}
          <form onSubmit={handleAddSubmit} className="mt-5 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-5 sm:grid-cols-12">
            <input
              type="text"
              value={newPackage}
              onChange={(e) => setNewPackage(e.target.value)}
              placeholder="Package ID (e.g. com.riotgames.league.wildrift)"
              aria-label="Android game package name"
              className="min-h-[42px] rounded-lg border border-white/[0.08] bg-[#0A0B0F] px-3 text-xs font-mono text-zinc-100 placeholder:text-zinc-500 focus:border-[#FF2E4C] focus:outline-none sm:col-span-6"
            />
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Game Title (optional)"
              aria-label="Game display title"
              className="min-h-[42px] rounded-lg border border-white/[0.08] bg-[#0A0B0F] px-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#FF2E4C] focus:outline-none sm:col-span-3"
            />
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#16181F] px-4 text-xs font-semibold text-zinc-100 whitespace-nowrap transition-colors hover:border-white/30 sm:col-span-3"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Game</span>
            </button>
          </form>
        </div>

        {/* Right: Shizuku Deep Zero-Lag Shell Pipeline */}
        <div className="rounded-xl border border-white/[0.08] bg-[#111217]/90 backdrop-blur-xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-zinc-100">
                Deep Zero-Lag Shell Pipeline
              </h2>
            </div>
            {lastBoostInfo && (
              <span className="font-mono text-xs text-emerald-400 tabular-nums">
                Last: {lastBoostInfo.timestamp}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            5-stage Shizuku system shell sequence targeting frame drops, ART stutters, and ping spikes.
          </p>

          <div className="mt-5 space-y-3">
            {shizukuCommands.map((item) => (
              <div
                key={item.step}
                className="rounded-lg border border-white/[0.08] bg-[#0A0B0F] p-3.5"
              >
                <div className="text-xs font-medium text-zinc-200">{item.step}</div>
                <pre className="mt-1.5 overflow-x-auto font-mono text-[11px] leading-relaxed text-zinc-300">
                  {item.cmd}
                </pre>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Creator Community Strip */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111217]/90 p-5 backdrop-blur-xl sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-base font-semibold text-zinc-100">
            JULIUS X Creator Updates &amp; Sensitivity Drops
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Follow <span className="font-mono text-zinc-200">@julius_primee</span> on Instagram for new DPI configs, Game Space builds, and zero-lag presets.
          </p>
        </div>

        <a
          href="https://www.instagram.com/julius_primee/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#FF2E4C] px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#FF4762]"
        >
          <Instagram className="h-4 w-4" aria-hidden="true" />
          <span>Follow @julius_primee</span>
        </a>
      </section>
    </div>
  );
}
