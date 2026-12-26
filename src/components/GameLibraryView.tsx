import React, { useState } from 'react';
import {
  Keyboard,
  Play,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ASSETS, QUICK_ADD_TEMPLATES } from '../data/defaults';
import type { GameEntry, MappingProfile } from '../types/nebula';

interface GameLibraryViewProps {
  games: GameEntry[];
  profiles: MappingProfile[];
  activeGameId: string;
  onSelectGame: (gameId: string, openEditor?: boolean) => void;
  onAddGame: (game: Omit<GameEntry, 'id' | 'activeProfileId'>) => void;
  onRemoveGame: (gameId: string) => void;
  onSetGameProfile: (gameId: string, profileId: string) => void;
  onNotify: (message: string) => void;
}

export const GameLibraryView: React.FC<GameLibraryViewProps> = ({
  games,
  profiles,
  activeGameId,
  onSelectGame,
  onAddGame,
  onRemoveGame,
  onSetGameProfile,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPackage, setNewPackage] = useState('');
  const [newGenre, setNewGenre] = useState('Battle Royale');
  const [formError, setFormError] = useState('');

  const filtered = games.filter((game) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      game.name.toLowerCase().includes(q) ||
      game.packageName.toLowerCase().includes(q) ||
      game.genre.toLowerCase().includes(q)
    );
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    const trimmedPkg = newPackage.trim();
    if (!trimmedName || !trimmedPkg) {
      setFormError('Enter both a game name and Android package ID.');
      return;
    }
    if (!trimmedPkg.includes('.')) {
      setFormError('Package name should use reverse-domain format (for example com.studio.game).');
      return;
    }
    if (games.some((g) => g.packageName.toLowerCase() === trimmedPkg.toLowerCase())) {
      setFormError('That package is already in your library.');
      return;
    }

    onAddGame({
      name: trimmedName,
      packageName: trimmedPkg,
      genre: newGenre.trim() || 'Action',
      coverUrl: ASSETS.customFps,
      supportedModes: ['WASD Move', 'Tap & Hold', 'Swipe Camera'],
      lastPlayed: 'Added just now',
      isBuiltin: false,
    });
    setNewName('');
    setNewPackage('');
    setFormError('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50">
            Game Library
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage supported Android titles, package IDs, and individual mapping profiles. On an
            Android device, NebulaXPro2 detects installed games via the manifest{' '}
            <span className="font-mono text-slate-300">&lt;queries&gt;</span> block.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-[#060911] hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add Game</span>
        </button>
      </div>

      {/* Search bar */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by title, genre, or package name"
          className="w-full rounded-lg border border-slate-800 bg-[#0d1424] py-2.5 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-12 text-center space-y-3">
          <p className="font-display text-base font-semibold text-slate-200">No matching games</p>
          <p className="text-sm text-slate-400">
            Clear your search or add a custom Android package name.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setShowAddModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-[#060911] hover:bg-sky-400 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Game</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((game) => {
            const gameProfiles = profiles.filter((p) => p.gameId === game.id);
            const isSelected = game.id === activeGameId;
            return (
              <div
                key={game.id}
                className={`flex flex-col overflow-hidden rounded-xl border bg-[#0d1424] ${
                  isSelected ? 'border-sky-400/50' : 'border-slate-800/80'
                }`}
              >
                <div className="relative h-40 overflow-hidden bg-[#090e1a]">
                  <img
                    src={game.coverUrl}
                    alt={game.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d1424] via-[#0d1424]/25 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                    <h2 className="font-display text-lg font-semibold text-white truncate">
                      {game.name}
                    </h2>
                    {isSelected && (
                      <span className="text-xs font-medium text-sky-300 shrink-0">Active</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                  <div className="space-y-3">
                    <p className="text-xs text-slate-400">
                      {game.genre} ·{' '}
                      <span className="font-mono text-slate-300">{game.packageName}</span>
                    </p>
                    {game.notes && (
                      <p className="text-xs leading-relaxed text-slate-400">{game.notes}</p>
                    )}

                    <label className="block space-y-1">
                      <span className="text-[11px] font-medium text-slate-400">
                        Assigned Profile
                      </span>
                      <select
                        value={game.activeProfileId}
                        onChange={(e) => onSetGameProfile(game.id, e.target.value)}
                        className="w-full rounded-lg border border-slate-700/80 bg-[#060911] px-2.5 py-2 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                      >
                        {gameProfiles.map((prof) => (
                          <option key={prof.id} value={prof.id}>
                            {prof.name} ({prof.nodes.length} keys)
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => onSelectGame(game.id, true)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold text-[#060911] hover:bg-sky-400 transition-colors whitespace-nowrap"
                    >
                      <Keyboard className="h-3.5 w-3.5" />
                      <span>Map Keys</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectGame(game.id, false);
                        onNotify(
                          `Selected ${game.name}. On Android, NebulaXPro2 launches ${game.packageName} with this profile.`
                        );
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700/80 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>Launch Info</span>
                    </button>
                    {!game.isBuiltin && (
                      <button
                        type="button"
                        onClick={() => onRemoveGame(game.id)}
                        aria-label={`Remove ${game.name}`}
                        className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-300 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Game Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0d1424] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-slate-50">
                Add Game to Library
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-400">Quick Templates</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {QUICK_ADD_TEMPLATES.map((tpl) => {
                  const exists = games.some(
                    (g) => g.packageName.toLowerCase() === tpl.packageName.toLowerCase()
                  );
                  return (
                    <button
                      key={tpl.packageName}
                      type="button"
                      disabled={exists}
                      onClick={() => {
                        setNewName(tpl.name);
                        setNewPackage(tpl.packageName);
                        setNewGenre(tpl.genre);
                        setFormError('');
                      }}
                      className="text-left rounded-lg border border-slate-800 bg-[#090e1a] px-3 py-2 hover:border-sky-400/50 transition-colors disabled:opacity-40"
                    >
                      <p className="text-xs font-medium text-slate-100 truncate">{tpl.name}</p>
                      <p className="font-mono text-[11px] text-slate-500 truncate">
                        {exists ? 'Already added' : tpl.packageName}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Display Name</span>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Call of Duty: Mobile"
                  className="w-full rounded-lg border border-slate-700 bg-[#060911] px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">Android Package Name</span>
                  <input
                    type="text"
                    value={newPackage}
                    onChange={(e) => setNewPackage(e.target.value)}
                    placeholder="com.studio.game"
                    className="w-full rounded-lg border border-slate-700 bg-[#060911] px-3 py-2 font-mono text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">Genre</span>
                  <input
                    type="text"
                    value={newGenre}
                    onChange={(e) => setNewGenre(e.target.value)}
                    placeholder="Battle Royale"
                    className="w-full rounded-lg border border-slate-700 bg-[#060911] px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
                  />
                </label>
              </div>

              {formError && <p className="text-xs text-rose-400">{formError}</p>}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-[#060911] hover:bg-sky-400"
                >
                  Add to Library
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
