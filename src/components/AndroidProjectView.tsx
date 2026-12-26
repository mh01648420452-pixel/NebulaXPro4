import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FolderOpen } from 'lucide-react';
import { buildAndroidProjectFiles } from '../data/androidProject';
import type { MappingProfile, PerformanceConfig } from '../types/nebula';

interface AndroidProjectViewProps {
  profiles: MappingProfile[];
  performance: PerformanceConfig;
  isExporting: boolean;
  onExportAndroid: () => void;
  onNotify: (message: string) => void;
}

export const AndroidProjectView: React.FC<AndroidProjectViewProps> = ({
  profiles,
  performance,
  isExporting,
  onExportAndroid,
  onNotify,
}) => {
  const files = useMemo(
    () => buildAndroidProjectFiles(profiles, performance),
    [profiles, performance]
  );

  const [selectedPath, setSelectedPath] = useState<string>(files[5]?.path ?? files[0].path);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [copied, setCopied] = useState(false);

  const categories = ['All', 'Config', 'Core', 'Services', 'UI & Layouts', 'Docs'];
  const visibleFiles =
    categoryFilter === 'All'
      ? files
      : files.filter((file) => file.category === categoryFilter);

  const activeFile = files.find((f) => f.path === selectedPath) ?? visibleFiles[0] ?? files[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      onNotify(`Copied ${activeFile.path}`);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      onNotify('Clipboard access blocked by browser.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50">
            Android Studio Kotlin Project
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Browse all {files.length} Kotlin, XML, Gradle, and documentation files before
            downloading. Your current studio profiles are automatically injected into{' '}
            <span className="font-mono text-slate-300">app/src/main/assets/default_profiles.json</span>.
            Note that APK compilation runs locally in Android Studio or Gradle — not inside this
            browser session.
          </p>
        </div>

        <button
          type="button"
          onClick={onExportAndroid}
          disabled={isExporting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-[#060911] hover:bg-sky-400 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>{isExporting ? 'Generating ZIP...' : 'Download Android ZIP'}</span>
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800/80 pb-3">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              categoryFilter === cat
                ? 'bg-sky-500/15 text-sky-200 border border-sky-400/40'
                : 'text-slate-400 border border-transparent hover:bg-slate-800/60 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Explorer + Code Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <aside className="lg:col-span-4 rounded-2xl border border-slate-800/80 bg-[#0d1424] overflow-hidden">
          <div className="flex items-center gap-2 border-b border-slate-800/80 px-4 py-3 text-xs font-medium text-slate-300">
            <FolderOpen className="h-4 w-4 text-sky-400" />
            <span>NebulaXPro2 ({visibleFiles.length} files)</span>
          </div>
          <div className="max-h-[560px] overflow-y-auto divide-y divide-slate-800/50">
            {visibleFiles.map((file) => {
              const isSelected = file.path === activeFile.path;
              const shortName = file.path.split('/').pop() ?? file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full text-left px-4 py-3 transition-colors ${
                    isSelected ? 'bg-sky-500/12' : 'hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FileCode2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isSelected ? 'text-sky-400' : 'text-slate-500'
                      }`}
                    />
                    <span
                      className={`truncate font-mono text-xs ${
                        isSelected ? 'text-sky-200 font-medium' : 'text-slate-200'
                      }`}
                    >
                      {shortName}
                    </span>
                  </div>
                  <p className="mt-1 truncate pl-5 text-[11px] text-slate-500">{file.path}</p>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="lg:col-span-8 rounded-2xl border border-slate-800/80 bg-[#0d1424] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate font-mono text-xs font-medium text-sky-300">
                {activeFile.path}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">{activeFile.summary}</p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#090e1a] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/50 transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-sky-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <pre className="max-h-[560px] overflow-auto bg-[#060911] p-4 font-mono text-[12px] leading-relaxed text-slate-200">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>

      {/* Build Commands Summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-800/80 pt-6">
        <div className="rounded-xl border border-slate-800/80 bg-[#0d1424] p-4 space-y-2">
          <h2 className="font-display text-sm font-semibold text-slate-100">01. Debug APK</h2>
          <pre className="rounded-lg bg-[#060911] px-3 py-2 font-mono text-[11px] text-sky-300 overflow-x-auto">
            ./gradlew assembleDebug
          </pre>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#0d1424] p-4 space-y-2">
          <h2 className="font-display text-sm font-semibold text-slate-100">02. Release APK</h2>
          <pre className="rounded-lg bg-[#060911] px-3 py-2 font-mono text-[11px] text-sky-300 overflow-x-auto">
            ./gradlew assembleRelease
          </pre>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#0d1424] p-4 space-y-2">
          <h2 className="font-display text-sm font-semibold text-slate-100">03. Install via ADB</h2>
          <pre className="rounded-lg bg-[#060911] px-3 py-2 font-mono text-[11px] text-sky-300 overflow-x-auto">
            adb install -r app-debug.apk
          </pre>
        </div>
      </section>
    </div>
  );
};
