import React from 'react';
import {
  ArrowRight,
  Code2,
  Download,
  Gamepad2,
  Keyboard,
  MousePointer2,
  Play,
  Sliders,
} from 'lucide-react';
import type {
  AppRoute,
  GameEntry,
  MappingProfile,
  PerformanceConfig,
} from '../types/nebula';

interface DashboardViewProps {
  games: GameEntry[];
  profiles: MappingProfile[];
  activeGame: GameEntry;
  activeProfile: MappingProfile;
  performance: PerformanceConfig;
  onNavigate: (route: AppRoute) => void;
  onSelectGame: (gameId: string, openEditor?: boolean) => void;
  onExportAndroid: () => void;
  onToggleFloatingPanel: () => void;
  isExporting: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  games,
  profiles,
  activeGame,
  activeProfile,
  performance,
  onNavigate,
  onSelectGame,
  onExportAndroid,
  onToggleFloatingPanel,
  isExporting,
}) => {
  return (
    <div className="space-y-8">
      {/* Hero Split */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-800/80 bg-[#0d1424] p-7">
          <div className="space-y-4">
            <p className="text-xs font-medium text-sky-400">
              Android Keymapping Studio · Kotlin Source Included
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-50 leading-tight">
              Precision mouse and keyboard mapping built for Android gaming.
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-400">
              Configure WASD movement, camera sensitivity, DPI curves, and floating button layouts
              for Free Fire, Free Fire MAX, and custom games. Test layouts interactively right here,
              then download the complete Android Studio Kotlin project with your profiles bundled
              in.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('editor')}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-[#060911] hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Keyboard className="h-4 w-4" />
              <span>Open Mapping Editor</span>
            </button>
            <button
              type="button"
              onClick={onExportAndroid}
              disabled={isExporting}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#090e1a] px-4 py-2.5 text-sm font-medium text-slate-100 hover:border-sky-400/60 hover:text-sky-200 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4 text-sky-400" />
              <span>{isExporting ? 'Packaging ZIP...' : 'Download Android Project'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleFloatingPanel}
              className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800/70 hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Sliders className="h-4 w-4" />
              <span>Floating Panel</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-slate-800/80 bg-[#0d1424] min-h-[260px]">
          <img
            src={activeGame.coverUrl}
            alt={activeGame.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060911]/95 via-[#060911]/45 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-slate-300">Active Game Profile</p>
              <h2 className="mt-1 truncate font-display text-2xl font-semibold text-white">
                {activeGame.name}
              </h2>
              <p className="mt-1 truncate text-xs text-slate-300">
                {activeProfile.name} · <span className="font-mono">{activeGame.packageName}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('editor')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-[#060911] hover:bg-sky-400 transition-colors shrink-0 whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Configure</span>
            </button>
          </div>
        </div>
      </section>

      {/* Real Workspace Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-800/80 divide-y lg:divide-y-0 lg:divide-x divide-slate-800/80">
        <div className="py-5 px-4 lg:px-6 first:pl-0">
          <p className="text-xs text-slate-400">Configured Games</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-100">
            {games.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">{profiles.length} saved layouts</p>
        </div>
        <div className="py-5 px-4 lg:px-6">
          <p className="text-xs text-slate-400">Active Key Nodes</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-100">
            {activeProfile.nodes.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {activeProfile.mappingEnabled ? 'Mapping enabled' : 'Mapping paused'}
          </p>
        </div>
        <div className="py-5 px-4 lg:px-6">
          <p className="text-xs text-slate-400">Mouse DPI &amp; Axis</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-100">
            {activeProfile.mouse.dpi}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500">
            X {activeProfile.mouse.sensitivityX.toFixed(2)} / Y{' '}
            {activeProfile.mouse.sensitivityY.toFixed(2)}
          </p>
        </div>
        <div className="py-5 px-4 lg:px-6 last:pr-0">
          <p className="text-xs text-slate-400">Target Display &amp; RAM</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-100">
            {performance.targetRefreshHz}Hz
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {performance.lowRamMode ? '3GB RAM budget active' : 'Standard memory mode'}
          </p>
        </div>
      </section>

      {/* Quick Game Library */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-100">Game Library</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Select a game to switch its keymapping profile or open the overlay editor.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Manage library</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {games.slice(0, 3).map((game) => {
            const profileCount = profiles.filter((p) => p.gameId === game.id).length;
            const isSelected = game.id === activeGame.id;
            return (
              <div
                key={game.id}
                className={`group overflow-hidden rounded-xl border bg-[#0d1424] transition-colors ${
                  isSelected
                    ? 'border-sky-400/50'
                    : 'border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="relative h-36 overflow-hidden bg-[#090e1a]">
                  <img
                    src={game.coverUrl}
                    alt={game.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d1424] via-transparent to-transparent" />
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-slate-100 truncate">
                        {game.name}
                      </h3>
                      {isSelected && (
                        <span className="text-[11px] font-medium text-sky-400 shrink-0">
                          Selected
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400 truncate">
                      {game.genre} · {profileCount} profile{profileCount === 1 ? '' : 's'} ·{' '}
                      <span className="font-mono text-slate-500">{game.packageName}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectGame(game.id, true)}
                      className="flex-1 rounded-lg bg-sky-500/15 border border-sky-400/35 px-3 py-2 text-xs font-medium text-sky-200 hover:bg-sky-500/25 transition-colors whitespace-nowrap"
                    >
                      Edit Mapping
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectGame(game.id, false)}
                      className="rounded-lg border border-slate-700/80 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800/70 transition-colors whitespace-nowrap"
                    >
                      Select
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Workflow Pillars */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 border-t border-slate-800/80 pt-7">
        <button
          type="button"
          onClick={() => onNavigate('mouse')}
          className="text-left rounded-xl border border-slate-800/80 bg-[#0d1424] p-5 hover:border-sky-400/40 transition-colors space-y-2"
        >
          <MousePointer2 className="h-5 w-5 text-sky-400" />
          <h3 className="font-display text-base font-semibold text-slate-100">
            Mouse Calibration
          </h3>
          <p className="text-xs leading-relaxed text-slate-400">
            Tune horizontal and vertical sensitivity, DPI scaling, acceleration curves, and test
            pointer tracking directly in the browser.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('games')}
          className="text-left rounded-xl border border-slate-800/80 bg-[#0d1424] p-5 hover:border-sky-400/40 transition-colors space-y-2"
        >
          <Gamepad2 className="h-5 w-5 text-sky-400" />
          <h3 className="font-display text-base font-semibold text-slate-100">
            Per-Game Profiles
          </h3>
          <p className="text-xs leading-relaxed text-slate-400">
            Maintain distinct button coordinates and sensitivity settings for Free Fire, Free Fire
            MAX, and custom installed packages.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('android')}
          className="text-left rounded-xl border border-slate-800/80 bg-[#0d1424] p-5 hover:border-sky-400/40 transition-colors space-y-2"
        >
          <Code2 className="h-5 w-5 text-sky-400" />
          <h3 className="font-display text-base font-semibold text-slate-100">
            Kotlin &amp; Gradle Source
          </h3>
          <p className="text-xs leading-relaxed text-slate-400">
            Browse every Kotlin service, XML layout, and build script before exporting the
            Android Studio archive with APK build instructions.
          </p>
        </button>
      </section>
    </div>
  );
};
