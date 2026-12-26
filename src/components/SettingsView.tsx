import React, { useRef } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import type { MappingProfile, PerformanceConfig } from '../types/nebula';
import { downloadJsonFile } from '../utils/zipExport';

interface SettingsViewProps {
  performance: PerformanceConfig;
  profiles: MappingProfile[];
  onUpdatePerformance: (patch: Partial<PerformanceConfig>) => void;
  onImportProfiles: (profiles: MappingProfile[]) => void;
  onResetAll: () => void;
  onNotify: (message: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  performance,
  profiles,
  onUpdatePerformance,
  onImportProfiles,
  onResetAll,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
    downloadJsonFile('nebulaxpro2-profiles.json', {
      schemaVersion: 1,
      app: 'NebulaXPro2',
      exportedAt: new Date().toISOString(),
      performance,
      profiles,
    });
    onNotify(`Exported ${profiles.length} profile(s) to JSON`);
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list: unknown = Array.isArray(parsed) ? parsed : parsed?.profiles;
      if (!Array.isArray(list) || list.length === 0) {
        onNotify('No valid profiles array found in selected JSON file.');
        return;
      }
      const valid = list.filter(
        (item): item is MappingProfile =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as MappingProfile).id === 'string' &&
          typeof (item as MappingProfile).name === 'string' &&
          Array.isArray((item as MappingProfile).nodes)
      );
      if (valid.length === 0) {
        onNotify('Selected JSON file does not match NebulaXPro2 profile schema.');
        return;
      }
      onImportProfiles(valid);
      onNotify(`Imported ${valid.length} profile(s)`);
    } catch {
      onNotify('Unable to read JSON file. Please check file formatting.');
    } finally {
      event.target.value = '';
    }
  };

  const effectiveFrameMs = Math.round(1000 / performance.targetRefreshHz);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50">
          Performance &amp; Advanced Settings
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Configure display refresh pacing, 3GB RAM device optimization, Android API
          compatibility, and layout backup tools. Values here are bundled into the exported Android
          project defaults.
        </p>
      </div>

      {/* Display & Refresh Rate */}
      <section className="rounded-2xl border border-slate-800/80 bg-[#0d1424] p-6 space-y-5">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-100">
            Display Refresh Target
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            On Android, <span className="font-mono text-slate-300">PerformanceMonitor.kt</span>{' '}
            clamps gesture dispatch to your hardware&apos;s real supported display modes. A 60Hz
            screen will never claim 120Hz or 144Hz.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {([60, 90, 120, 144] as const).map((hz) => {
            const active = performance.targetRefreshHz === hz;
            return (
              <button
                key={hz}
                type="button"
                onClick={() =>
                  onUpdatePerformance({
                    targetRefreshHz: hz,
                    gestureDispatchIntervalMs: Math.max(8, Math.round(1000 / hz)),
                  })
                }
                className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                  active
                    ? 'border-sky-400 bg-sky-500/15 text-sky-100'
                    : 'border-slate-800 bg-[#090e1a] text-slate-300 hover:border-slate-700'
                }`}
              >
                <p className="font-mono text-lg font-semibold tabular-nums">{hz} Hz</p>
                <p className="font-mono text-[11px] tabular-nums text-slate-400">
                  ~{Math.round(1000 / hz)} ms frame
                </p>
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5 pt-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-200">Gesture Dispatch Interval</span>
            <span className="font-mono tabular-nums text-sky-300">
              {performance.gestureDispatchIntervalMs} ms (frame ~{effectiveFrameMs} ms)
            </span>
          </div>
          <input
            type="range"
            min={8}
            max={32}
            value={performance.gestureDispatchIntervalMs}
            onChange={(e) =>
              onUpdatePerformance({ gestureDispatchIntervalMs: Number(e.target.value) })
            }
            className="nebula-slider"
          />
        </div>
      </section>

      {/* Memory & Compatibility */}
      <section className="rounded-2xl border border-slate-800/80 bg-[#0d1424] p-6 space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-100">
          3GB RAM &amp; Compatibility Tuning
        </h2>

        <div className="divide-y divide-slate-800/80">
          <label className="flex items-center justify-between gap-4 py-3.5 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-100">Low RAM Mode (3GB Devices)</p>
              <p className="text-xs text-slate-400">
                Uses pre-allocated input sets, lightweight XML views, and conservative gesture
                queue intervals.
              </p>
            </div>
            <input
              type="checkbox"
              checked={performance.lowRamMode}
              onChange={(e) => onUpdatePerformance({ lowRamMode: e.target.checked })}
              className="h-4 w-4 shrink-0 rounded accent-sky-500"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-3.5 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-100">Low Latency Mode</p>
              <p className="text-xs text-slate-400">
                Skips redundant AccessibilityEvent parsing so CPU stays available for the game.
              </p>
            </div>
            <input
              type="checkbox"
              checked={performance.lowLatencyMode}
              onChange={(e) => onUpdatePerformance({ lowLatencyMode: e.target.checked })}
              className="h-4 w-4 shrink-0 rounded accent-sky-500"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-3.5 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-100">Disable Overlay Blur Shaders</p>
              <p className="text-xs text-slate-400">
                Recommended on entry-level GPUs to keep overlay rendering lightweight.
              </p>
            </div>
            <input
              type="checkbox"
              checked={performance.disableOverlayBlur}
              onChange={(e) => onUpdatePerformance({ disableOverlayBlur: e.target.checked })}
              className="h-4 w-4 shrink-0 rounded accent-sky-500"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-3.5 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-100">Auto-Suspend in Background</p>
              <p className="text-xs text-slate-400">
                Clears held movement keys whenever window focus changes or the service pauses.
              </p>
            </div>
            <input
              type="checkbox"
              checked={performance.autoSuspendInBackground}
              onChange={(e) =>
                onUpdatePerformance({ autoSuspendInBackground: e.target.checked })
              }
              className="h-4 w-4 shrink-0 rounded accent-sky-500"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-300">Android Compatibility Target</span>
            <select
              value={performance.compatibilityMode}
              onChange={(e) =>
                onUpdatePerformance({
                  compatibilityMode: e.target.value as PerformanceConfig['compatibilityMode'],
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-[#060911] px-3 py-2 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
            >
              <option value="android_12_plus">Android 12–15 (API 31–35)</option>
              <option value="standard">Android 10–11 (API 29–30)</option>
              <option value="legacy_api26">Android 8–9 Legacy (API 26–28)</option>
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-300">Max Concurrent Touch Strokes</span>
            <select
              value={performance.maxConcurrentPointers}
              onChange={(e) =>
                onUpdatePerformance({
                  maxConcurrentPointers: Number(
                    e.target.value
                  ) as PerformanceConfig['maxConcurrentPointers'],
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-[#060911] px-3 py-2 font-mono text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
            >
              <option value={2}>2 strokes (Safest for 3GB RAM)</option>
              <option value={4}>4 strokes (Balanced)</option>
              <option value={6}>6 strokes (High-end devices)</option>
            </select>
          </label>
        </div>
      </section>

      {/* Import / Export / Reset */}
      <section className="rounded-2xl border border-slate-800/80 bg-[#0d1424] p-6 space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-100">
          Backup &amp; Profile Portability
        </h2>
        <p className="text-xs text-slate-400">
          Export your layouts as JSON to share across devices or import straight into the Android
          app via <span className="font-mono text-slate-300">Import Profile JSON</span>.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-[#060911] hover:bg-sky-400 transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Profiles JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#090e1a] px-4 py-2 text-xs font-medium text-slate-100 hover:border-sky-400/60 transition-colors whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5 text-sky-400" />
            <span>Import JSON</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Workspace</span>
          </button>
        </div>
      </section>
    </div>
  );
};
