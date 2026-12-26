/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { AndroidProjectView } from './components/AndroidProjectView';
import { DashboardView } from './components/DashboardView';
import { FloatingControlPanel } from './components/FloatingControlPanel';
import { GameLibraryView } from './components/GameLibraryView';
import { MappingEditorView } from './components/MappingEditorView';
import { MouseCalibrationView } from './components/MouseCalibrationView';
import { SettingsView } from './components/SettingsView';
import {
  DEFAULT_PERFORMANCE,
  INITIAL_GAMES,
  INITIAL_PROFILES,
  STORAGE_KEY,
  createFreeFireNodes,
} from './data/defaults';
import type {
  AppRoute,
  GameEntry,
  MappingProfile,
  MouseConfig,
  NebulaStoreState,
  PerformanceConfig,
} from './types/nebula';
import { downloadAndroidProjectZip } from './utils/zipExport';

function loadInitialState(): NebulaStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<NebulaStoreState>;
      if (
        Array.isArray(parsed.games) &&
        parsed.games.length > 0 &&
        Array.isArray(parsed.profiles) &&
        parsed.profiles.length > 0
      ) {
        return {
          games: parsed.games,
          profiles: parsed.profiles,
          selectedGameId: parsed.selectedGameId || parsed.games[0].id,
          selectedProfileId: parsed.selectedProfileId || parsed.profiles[0].id,
          performance: { ...DEFAULT_PERFORMANCE, ...parsed.performance },
          floatingPanelVisible: Boolean(parsed.floatingPanelVisible),
          floatingPanelMinimized: Boolean(parsed.floatingPanelMinimized),
        };
      }
    }
  } catch {
    // Ignore storage read errors and fall back to built-in defaults.
  }

  return {
    games: INITIAL_GAMES,
    profiles: INITIAL_PROFILES,
    selectedGameId: INITIAL_GAMES[0].id,
    selectedProfileId: INITIAL_PROFILES[0].id,
    performance: DEFAULT_PERFORMANCE,
    floatingPanelVisible: false,
    floatingPanelMinimized: false,
  };
}

const NAV_ITEMS: Array<{ id: AppRoute; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'games', label: 'Games' },
  { id: 'editor', label: 'Mapping' },
  { id: 'mouse', label: 'Mouse' },
  { id: 'android', label: 'Android' },
  { id: 'settings', label: 'Settings' },
];

export default function App() {
  const [state, setState] = useState<NebulaStoreState>(() => loadInitialState());
  const [route, setRoute] = useState<AppRoute>('dashboard');
  const [toast, setToast] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Persist workspace to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully.
    }
  }, [state]);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const activeGame = useMemo(
    () => state.games.find((g) => g.id === state.selectedGameId) ?? state.games[0],
    [state.games, state.selectedGameId]
  );

  const gameProfiles = useMemo(() => {
    const matching = state.profiles.filter((p) => p.gameId === activeGame.id);
    return matching.length > 0 ? matching : state.profiles;
  }, [state.profiles, activeGame.id]);

  const activeProfile = useMemo(
    () =>
      gameProfiles.find((p) => p.id === state.selectedProfileId) ??
      gameProfiles.find((p) => p.id === activeGame.activeProfileId) ??
      gameProfiles[0],
    [gameProfiles, state.selectedProfileId, activeGame.activeProfileId]
  );

  const handleSelectGame = (gameId: string, openEditor = false) => {
    const target = state.games.find((g) => g.id === gameId);
    if (!target) return;
    const fallbackProfile =
      state.profiles.find((p) => p.id === target.activeProfileId) ??
      state.profiles.find((p) => p.gameId === gameId) ??
      state.profiles[0];
    setState((prev) => ({
      ...prev,
      selectedGameId: gameId,
      selectedProfileId: fallbackProfile.id,
    }));
    if (openEditor) {
      setRoute('editor');
    }
  };

  const handleAddGame = (gameInput: Omit<GameEntry, 'id' | 'activeProfileId'>) => {
    const gameId = `game-${Date.now()}`;
    const profileId = `prof-${Date.now()}`;
    const newProfile: MappingProfile = {
      id: profileId,
      name: `${gameInput.name} Default`,
      gameId,
      description: `Starter WASD and mouse look layout for ${gameInput.name}.`,
      updatedAt: new Date().toISOString().slice(0, 10),
      mappingEnabled: true,
      globalOpacity: 0.85,
      mouse: { ...activeProfile.mouse },
      nodes: createFreeFireNodes(),
    };
    const newGame: GameEntry = {
      ...gameInput,
      id: gameId,
      activeProfileId: profileId,
    };
    setState((prev) => ({
      ...prev,
      games: [...prev.games, newGame],
      profiles: [...prev.profiles, newProfile],
      selectedGameId: gameId,
      selectedProfileId: profileId,
    }));
    notify(`Added ${newGame.name} with starter layout`);
  };

  const handleRemoveGame = (gameId: string) => {
    setState((prev) => {
      const nextGames = prev.games.filter((g) => g.id !== gameId);
      if (nextGames.length === 0) return prev;
      const nextProfiles = prev.profiles.filter((p) => p.gameId !== gameId);
      const nextGameId =
        prev.selectedGameId === gameId ? nextGames[0].id : prev.selectedGameId;
      const nextProfId =
        nextProfiles.find((p) => p.gameId === nextGameId)?.id ?? nextProfiles[0]?.id ?? '';
      return {
        ...prev,
        games: nextGames,
        profiles: nextProfiles.length > 0 ? nextProfiles : INITIAL_PROFILES,
        selectedGameId: nextGameId,
        selectedProfileId: nextProfId,
      };
    });
    notify('Removed custom game from library');
  };

  const handleSetGameProfile = (gameId: string, profileId: string) => {
    setState((prev) => ({
      ...prev,
      games: prev.games.map((g) =>
        g.id === gameId ? { ...g, activeProfileId: profileId } : g
      ),
      selectedProfileId: prev.selectedGameId === gameId ? profileId : prev.selectedProfileId,
    }));
    notify('Updated assigned profile');
  };

  const handleCreateProfile = (name: string) => {
    const newId = `prof-${Date.now()}`;
    const cloned: MappingProfile = {
      ...activeProfile,
      id: newId,
      name,
      gameId: activeGame.id,
      updatedAt: new Date().toISOString().slice(0, 10),
      nodes: activeProfile.nodes.map((node) => ({ ...node })),
      mouse: { ...activeProfile.mouse },
    };
    setState((prev) => ({
      ...prev,
      profiles: [...prev.profiles, cloned],
      games: prev.games.map((g) =>
        g.id === activeGame.id ? { ...g, activeProfileId: newId } : g
      ),
      selectedProfileId: newId,
    }));
    notify(`Created profile "${name}"`);
  };

  const handleUpdateActiveProfile = useCallback(
    (updater: (profile: MappingProfile) => MappingProfile) => {
      setState((prev) => {
        const targetId = prev.selectedProfileId;
        return {
          ...prev,
          profiles: prev.profiles.map((p) =>
            p.id === targetId
              ? {
                  ...updater(p),
                  updatedAt: new Date().toISOString().slice(0, 10),
                }
              : p
          ),
        };
      });
    },
    []
  );

  const handleUpdateMouse = (patch: Partial<MouseConfig>) => {
    handleUpdateActiveProfile((prev) => ({
      ...prev,
      mouse: { ...prev.mouse, ...patch },
    }));
  };

  const handleUpdatePerformance = (patch: Partial<PerformanceConfig>) => {
    setState((prev) => ({
      ...prev,
      performance: { ...prev.performance, ...patch },
    }));
  };

  const handleImportProfiles = (imported: MappingProfile[]) => {
    setState((prev) => ({
      ...prev,
      profiles: imported,
      selectedProfileId: imported[0].id,
    }));
  };

  const handleResetAll = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      games: INITIAL_GAMES,
      profiles: INITIAL_PROFILES,
      selectedGameId: INITIAL_GAMES[0].id,
      selectedProfileId: INITIAL_PROFILES[0].id,
      performance: DEFAULT_PERFORMANCE,
      floatingPanelVisible: false,
      floatingPanelMinimized: false,
    });
    notify('Workspace reset to built-in defaults');
  };

  const handleExportAndroid = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const count = await downloadAndroidProjectZip(state.profiles, state.performance);
      notify(`Downloaded NebulaXPro2-Android.zip (${count} files)`);
    } catch {
      notify('Failed to package Android project ZIP.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060911] text-slate-100 flex flex-col">
      {/* Clean 3-zone Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060911]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setRoute('dashboard')}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            NebulaXPro2
          </button>

          <nav className="hidden md:flex items-center gap-6 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRoute(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-sky-400' : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-[-19px] left-0 right-0 h-[2px] bg-sky-400" />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleExportAndroid}
            disabled={isExporting}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-[#060911] hover:bg-sky-400 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isExporting ? 'Exporting...' : 'Export APK Source'}</span>
          </button>
        </div>

        {/* Compact mobile nav bar */}
        <nav className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-slate-800/70 px-3 py-2">
          {NAV_ITEMS.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRoute(item.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-sky-500/15 text-sky-300'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 lg:px-8 py-8">
        {route === 'dashboard' && (
          <DashboardView
            games={state.games}
            profiles={state.profiles}
            activeGame={activeGame}
            activeProfile={activeProfile}
            performance={state.performance}
            onNavigate={setRoute}
            onSelectGame={handleSelectGame}
            onExportAndroid={handleExportAndroid}
            onToggleFloatingPanel={() =>
              setState((prev) => ({
                ...prev,
                floatingPanelVisible: !prev.floatingPanelVisible,
              }))
            }
            isExporting={isExporting}
          />
        )}

        {route === 'games' && (
          <GameLibraryView
            games={state.games}
            profiles={state.profiles}
            activeGameId={activeGame.id}
            onSelectGame={handleSelectGame}
            onAddGame={handleAddGame}
            onRemoveGame={handleRemoveGame}
            onSetGameProfile={handleSetGameProfile}
            onNotify={notify}
          />
        )}

        {route === 'editor' && (
          <MappingEditorView
            game={activeGame}
            profile={activeProfile}
            gameProfiles={gameProfiles}
            onSelectProfile={(profileId) =>
              setState((prev) => ({
                ...prev,
                selectedProfileId: profileId,
                games: prev.games.map((g) =>
                  g.id === activeGame.id ? { ...g, activeProfileId: profileId } : g
                ),
              }))
            }
            onCreateProfile={handleCreateProfile}
            onUpdateProfile={handleUpdateActiveProfile}
            onResetProfileNodes={() => {
              handleUpdateActiveProfile((prev) => ({
                ...prev,
                nodes: createFreeFireNodes(),
              }));
              notify('Reset keymapping positions to default Free Fire layout');
            }}
            onToggleFloatingPanel={() =>
              setState((prev) => ({
                ...prev,
                floatingPanelVisible: !prev.floatingPanelVisible,
              }))
            }
            onNotify={notify}
          />
        )}

        {route === 'mouse' && (
          <MouseCalibrationView
            profile={activeProfile}
            onUpdateMouse={handleUpdateMouse}
          />
        )}

        {route === 'android' && (
          <AndroidProjectView
            profiles={state.profiles}
            performance={state.performance}
            isExporting={isExporting}
            onExportAndroid={handleExportAndroid}
            onNotify={notify}
          />
        )}

        {route === 'settings' && (
          <SettingsView
            performance={state.performance}
            profiles={state.profiles}
            onUpdatePerformance={handleUpdatePerformance}
            onImportProfiles={handleImportProfiles}
            onResetAll={handleResetAll}
            onNotify={notify}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-800/70 py-5">
        <div className="mx-auto flex max-w-[1440px] flex-col sm:flex-row items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
          <span>NebulaXPro2 · Non-root Android AccessibilityService keymapper studio</span>
          <button
            type="button"
            onClick={() => setRoute('android')}
            className="hover:text-sky-400 transition-colors"
          >
            View APK Build Guide
          </button>
        </div>
      </footer>

      {/* Draggable Floating Control Panel Overlay */}
      <FloatingControlPanel
        visible={state.floatingPanelVisible}
        minimized={state.floatingPanelMinimized}
        activeProfile={activeProfile}
        gameProfiles={gameProfiles}
        onClose={() =>
          setState((prev) => ({ ...prev, floatingPanelVisible: false }))
        }
        onToggleMinimize={() =>
          setState((prev) => ({
            ...prev,
            floatingPanelMinimized: !prev.floatingPanelMinimized,
          }))
        }
        onToggleMapping={() =>
          handleUpdateActiveProfile((prev) => ({
            ...prev,
            mappingEnabled: !prev.mappingEnabled,
          }))
        }
        onToggleCursor={() =>
          handleUpdateMouse({ cursorVisible: !activeProfile.mouse.cursorVisible })
        }
        onChangeOpacity={(value) =>
          handleUpdateActiveProfile((prev) => ({
            ...prev,
            globalOpacity: value,
          }))
        }
        onSelectProfile={(profileId) =>
          setState((prev) => ({
            ...prev,
            selectedProfileId: profileId,
            games: prev.games.map((g) =>
              g.id === activeGame.id ? { ...g, activeProfileId: profileId } : g
            ),
          }))
        }
        onOpenEditor={() => setRoute('editor')}
      />

      {/* Non-blocking feedback toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-sky-400/40 bg-[#0d1424]/95 px-4 py-2.5 text-xs font-medium text-sky-100 shadow-2xl backdrop-blur-md"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
