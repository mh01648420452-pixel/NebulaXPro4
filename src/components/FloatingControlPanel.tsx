import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  GripHorizontal,
  MousePointer2,
  Power,
  Sliders,
  X,
} from 'lucide-react';
import type { MappingProfile } from '../types/nebula';

interface FloatingControlPanelProps {
  visible: boolean;
  minimized: boolean;
  activeProfile: MappingProfile;
  gameProfiles: MappingProfile[];
  onClose: () => void;
  onToggleMinimize: () => void;
  onToggleMapping: () => void;
  onToggleCursor: () => void;
  onChangeOpacity: (value: number) => void;
  onSelectProfile: (profileId: string) => void;
  onOpenEditor: () => void;
}

export const FloatingControlPanel: React.FC<FloatingControlPanelProps> = ({
  visible,
  minimized,
  activeProfile,
  gameProfiles,
  onClose,
  onToggleMinimize,
  onToggleMapping,
  onToggleCursor,
  onChangeOpacity,
  onSelectProfile,
  onOpenEditor,
}) => {
  const [position, setPosition] = useState({ x: 28, y: 84 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );

  if (!visible) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: position.x,
      origY: position.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const nextX = Math.max(8, Math.min(window.innerWidth - 280, dragRef.current.origX + (e.clientX - dragRef.current.startX)));
    const nextY = Math.max(8, Math.min(window.innerHeight - 64, dragRef.current.origY + (e.clientY - dragRef.current.startY)));
    setPosition({ x: nextX, y: nextY });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
      }}
      className="fixed left-0 top-0 z-50 w-[272px] rounded-xl border border-sky-400/30 bg-[#0b1220]/95 shadow-2xl shadow-black/70 backdrop-blur-md"
    >
      {/* Draggable header bar */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="flex cursor-grab items-center justify-between gap-2 border-b border-slate-800/80 px-3 py-2.5 active:cursor-grabbing select-none"
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripHorizontal className="h-4 w-4 shrink-0 text-sky-400" />
          <span className="truncate font-display text-xs font-semibold tracking-wide text-slate-100">
            Overlay Control
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleMinimize}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label={minimized ? 'Expand panel' : 'Minimize panel'}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
          >
            {minimized ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Hide floating panel"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-rose-300 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!minimized && (
        <div className="space-y-3 p-3.5">
          {/* Enable / Disable mapping */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleMapping}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                activeProfile.mappingEnabled
                  ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                  : 'border-slate-700/80 bg-slate-900/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Power className="h-3.5 w-3.5 shrink-0" />
              <span>{activeProfile.mappingEnabled ? 'Active' : 'Paused'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleCursor}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                activeProfile.mouse.cursorVisible
                  ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                  : 'border-slate-700/80 bg-slate-900/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              {activeProfile.mouse.cursorVisible ? (
                <Eye className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <EyeOff className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>Cursor</span>
            </button>
          </div>

          {/* Profile selector */}
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-400">Active Profile</span>
            <select
              value={activeProfile.id}
              onChange={(e) => onSelectProfile(e.target.value)}
              className="w-full rounded-lg border border-slate-700/80 bg-[#060911] px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
            >
              {gameProfiles.map((prof) => (
                <option key={prof.id} value={prof.id}>
                  {prof.name}
                </option>
              ))}
            </select>
          </label>

          {/* Transparency */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Node Transparency</span>
              <span className="font-mono tabular-nums text-sky-300">
                {Math.round(activeProfile.globalOpacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.2}
              max={1}
              step={0.02}
              value={activeProfile.globalOpacity}
              onChange={(e) => onChangeOpacity(parseFloat(e.target.value))}
              className="nebula-slider"
            />
          </div>

          {/* Compact stats */}
          <div className="flex items-center justify-between border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <MousePointer2 className="h-3 w-3 text-sky-400" />
              <span className="font-mono tabular-nums text-slate-200">{activeProfile.mouse.dpi}</span> DPI
            </span>
            <span className="font-mono tabular-nums text-slate-200">
              {activeProfile.nodes.length} keys
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenEditor}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold text-[#060911] hover:bg-sky-400 transition-colors whitespace-nowrap"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Open Mapping Editor</span>
          </button>
        </div>
      )}
    </div>
  );
};
