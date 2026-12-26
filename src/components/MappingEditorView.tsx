import React, { useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  Grid,
  Keyboard,
  Play,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Trash2,
} from 'lucide-react';
import { ASSETS } from '../data/defaults';
import type { GameEntry, MappingNode, MappingNodeType, MappingProfile } from '../types/nebula';

interface MappingEditorViewProps {
  game: GameEntry;
  profile: MappingProfile;
  gameProfiles: MappingProfile[];
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (name: string) => void;
  onUpdateProfile: (updater: (profile: MappingProfile) => MappingProfile) => void;
  onResetProfileNodes: () => void;
  onToggleFloatingPanel: () => void;
  onNotify: (message: string) => void;
}

const QUICK_ADD_NODES: Array<{
  type: MappingNodeType;
  label: string;
  keyCode: string;
  size: number;
  mode: MappingNode['mode'];
}> = [
  { type: 'custom', label: 'Key', keyCode: 'F', size: 48, mode: 'tap' },
  { type: 'fire', label: 'Fire', keyCode: 'LMB', size: 64, mode: 'hold' },
  { type: 'scope', label: 'Scope', keyCode: 'RMB', size: 54, mode: 'tap' },
  { type: 'jump', label: 'Jump', keyCode: 'SPACE', size: 50, mode: 'tap' },
  { type: 'crouch', label: 'Crouch', keyCode: 'C', size: 48, mode: 'tap' },
  { type: 'reload', label: 'Reload', keyCode: 'R', size: 46, mode: 'tap' },
];

function normalizeKeyLabel(event: KeyboardEvent): string {
  const key = event.key;
  if (key === ' ') return 'SPACE';
  if (key === 'Shift') return 'SHIFT';
  if (key === 'Control') return 'CTRL';
  if (key === 'Alt') return 'ALT';
  if (key === 'Tab') return 'TAB';
  if (key === 'Escape') return 'ESC';
  return key.length === 1 ? key.toUpperCase() : key.toUpperCase();
}

export const MappingEditorView: React.FC<MappingEditorViewProps> = ({
  game,
  profile,
  gameProfiles,
  onSelectProfile,
  onCreateProfile,
  onUpdateProfile,
  onResetProfileNodes,
  onToggleFloatingPanel,
  onNotify,
}) => {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<{ id: string; rect: DOMRect } | null>(null);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    profile.nodes[0]?.id ?? null
  );
  const [showGrid, setShowGrid] = useState(true);
  const [testMode, setTestMode] = useState(false);
  const [capturingKey, setCapturingKey] = useState(false);
  const [activeKeys, setActiveKeys] = useState<Set<string>>(() => new Set());
  const [lastGesture, setLastGesture] = useState<string>('Ready — press keys in Test Mode');
  const [newProfileName, setNewProfileName] = useState('');
  const [showNewProfileInput, setShowNewProfileInput] = useState(false);

  const selectedNode = profile.nodes.find((n) => n.id === selectedNodeId) ?? null;

  useEffect(() => {
    if (!profile.nodes.some((n) => n.id === selectedNodeId)) {
      setSelectedNodeId(profile.nodes[0]?.id ?? null);
    }
  }, [profile.id, profile.nodes, selectedNodeId]);

  // Real keyboard capture for key rebinding and live Test Mode feedback
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLSelectElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const label = normalizeKeyLabel(event);

      if (capturingKey && selectedNodeId) {
        event.preventDefault();
        onUpdateProfile((prev) => ({
          ...prev,
          nodes: prev.nodes.map((node) =>
            node.id === selectedNodeId ? { ...node, keyCode: label } : node
          ),
        }));
        setCapturingKey(false);
        onNotify(`Bound key "${label}"`);
        return;
      }

      if (!testMode || !profile.mappingEnabled) return;
      event.preventDefault();
      setActiveKeys((prev) => {
        const next = new Set(prev);
        next.add(label);
        return next;
      });
      const matched = profile.nodes.find(
        (node) =>
          (node.type === 'wasd' && ['W', 'A', 'S', 'D'].includes(label)) ||
          node.keyCode.toUpperCase() === label
      );
      if (matched) {
        setLastGesture(
          `Key ${label} → ${matched.label} (${matched.x.toFixed(1)}%, ${matched.y.toFixed(1)}%)`
        );
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (!testMode) return;
      const label = normalizeKeyLabel(event);
      setActiveKeys((prev) => {
        if (!prev.has(label)) return prev;
        const next = new Set(prev);
        next.delete(label);
        return next;
      });
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [capturingKey, selectedNodeId, testMode, profile, onUpdateProfile, onNotify]);

  // Compute live WASD joystick offset for Test Mode visual puck
  let joyX = 0;
  let joyY = 0;
  if (testMode) {
    if (activeKeys.has('A')) joyX -= 1;
    if (activeKeys.has('D')) joyX += 1;
    if (activeKeys.has('W')) joyY -= 1;
    if (activeKeys.has('S')) joyY += 1;
    const len = Math.hypot(joyX, joyY);
    if (len > 0) {
      joyX = (joyX / len) * 26;
      joyY = (joyY / len) * 26;
    }
  }

  const handleNodePointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
    nodeId: string
  ) => {
    event.stopPropagation();
    setSelectedNodeId(nodeId);
    setCapturingKey(false);
    if (testMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    draggingRef.current = {
      id: nodeId,
      rect: canvas.getBoundingClientRect(),
    };
  };

  const handleNodePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = draggingRef.current;
    if (!drag) return;
    const nextX = ((event.clientX - drag.rect.left) / drag.rect.width) * 100;
    const nextY = ((event.clientY - drag.rect.top) / drag.rect.height) * 100;
    const clampedX = Math.max(3, Math.min(97, Number(nextX.toFixed(1))));
    const clampedY = Math.max(5, Math.min(95, Number(nextY.toFixed(1))));

    onUpdateProfile((prev) => ({
      ...prev,
      nodes: prev.nodes.map((node) =>
        node.id === drag.id ? { ...node, x: clampedX, y: clampedY } : node
      ),
    }));
  };

  const handleNodePointerUp = () => {
    draggingRef.current = null;
  };

  const handleCanvasMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!testMode || !profile.mappingEnabled) return;
    event.preventDefault();
    const buttonLabel = event.button === 2 ? 'RMB' : event.button === 1 ? 'MMB' : 'LMB';
    setActiveKeys((prev) => new Set(prev).add(buttonLabel));
    const matched = profile.nodes.find((n) => n.keyCode.toUpperCase() === buttonLabel);
    if (matched) {
      setLastGesture(
        `Mouse ${buttonLabel} → ${matched.label} (${matched.x.toFixed(1)}%, ${matched.y.toFixed(1)}%)`
      );
    }
  };

  const handleCanvasMouseUp = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!testMode) return;
    const buttonLabel = event.button === 2 ? 'RMB' : event.button === 1 ? 'MMB' : 'LMB';
    setActiveKeys((prev) => {
      const next = new Set(prev);
      next.delete(buttonLabel);
      return next;
    });
  };

  const handleAddNode = (preset: (typeof QUICK_ADD_NODES)[number]) => {
    const id = `node-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const nextNode: MappingNode = {
      id,
      type: preset.type,
      label: preset.label,
      keyCode: preset.keyCode,
      x: 50 + Math.round((Math.random() - 0.5) * 14),
      y: 50 + Math.round((Math.random() - 0.5) * 14),
      size: preset.size,
      opacity: 0.85,
      mode: preset.mode,
    };
    onUpdateProfile((prev) => ({
      ...prev,
      nodes: [...prev.nodes, nextNode],
    }));
    setSelectedNodeId(id);
    onNotify(`Added "${preset.label}" button (${preset.keyCode})`);
  };

  const handleRemoveNode = (id: string) => {
    onUpdateProfile((prev) => ({
      ...prev,
      nodes: prev.nodes.filter((n) => n.id !== id),
    }));
    if (selectedNodeId === id) {
      setSelectedNodeId(null);
    }
  };

  const handleCreateProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newProfileName.trim();
    if (!trimmed) return;
    onCreateProfile(trimmed);
    setNewProfileName('');
    setShowNewProfileInput(false);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-50">
            Mapping Editor
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            {game.name} · Drag nodes to align with in-game HUD controls, then press keys in Test
            Mode to verify triggers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={profile.id}
            onChange={(e) => onSelectProfile(e.target.value)}
            aria-label="Active profile"
            className="rounded-lg border border-slate-700 bg-[#0d1424] px-3 py-2 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
          >
            {gameProfiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowNewProfileInput((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0d1424] px-3 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/50 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Profile</span>
          </button>

          <button
            type="button"
            onClick={() => setTestMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              testMode
                ? 'border-sky-400 bg-sky-500 text-[#060911]'
                : 'border-slate-700 bg-[#0d1424] text-slate-200 hover:border-sky-400/50'
            }`}
          >
            <Play className="h-3.5 w-3.5" />
            <span>{testMode ? 'Stop Test' : 'Test Keys'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateProfile((prev) => ({
                ...prev,
                mappingEnabled: !prev.mappingEnabled,
              }))
            }
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              profile.mappingEnabled
                ? 'border-sky-400/40 bg-sky-500/15 text-sky-200'
                : 'border-slate-700 bg-[#0d1424] text-slate-400'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            <span>{profile.mappingEnabled ? 'Enabled' : 'Paused'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowGrid((v) => !v)}
            aria-label="Toggle alignment grid"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              showGrid
                ? 'border-sky-400/40 bg-sky-500/10 text-sky-200'
                : 'border-slate-700 bg-[#0d1424] text-slate-400'
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
            <span>Grid</span>
          </button>

          <button
            type="button"
            onClick={onToggleFloatingPanel}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0d1424] px-3 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/50 transition-colors whitespace-nowrap"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Overlay</span>
          </button>
        </div>
      </div>

      {showNewProfileInput && (
        <form
          onSubmit={handleCreateProfileSubmit}
          className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-[#0d1424] p-3"
        >
          <input
            type="text"
            value={newProfileName}
            onChange={(e) => setNewProfileName(e.target.value)}
            placeholder="Profile name (e.g. Custom 4-Finger)"
            className="flex-1 min-w-[200px] rounded-lg border border-slate-700 bg-[#060911] px-3 py-1.5 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-[#060911] hover:bg-sky-400"
          >
            Save Profile
          </button>
          <button
            type="button"
            onClick={() => setShowNewProfileInput(false)}
            className="rounded-lg px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Main Editor Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* 16:9 Interactive Game Canvas */}
        <div className="xl:col-span-9 space-y-3">
          <div
            ref={canvasRef}
            onMouseDown={handleCanvasMouseDown}
            onMouseUp={handleCanvasMouseUp}
            onContextMenu={(e) => testMode && e.preventDefault()}
            className={`relative aspect-video w-full overflow-hidden rounded-2xl border bg-[#060911] select-none ${
              testMode ? 'border-sky-400/70 cursor-crosshair' : 'border-slate-800'
            }`}
          >
            <img
              src={ASSETS.arena}
              alt="Game HUD layout preview canvas"
              referrerPolicy="no-referrer"
              draggable={false}
              className="pointer-events-none h-full w-full object-cover opacity-85"
            />
            <div className="pointer-events-none absolute inset-0 bg-[#060911]/25" />

            {/* Alignment Grid */}
            {showGrid && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(56,189,248,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.12) 1px, transparent 1px)',
                  backgroundSize: '10% 10%',
                }}
              />
            )}

            {/* Center crosshair marker */}
            <Crosshair
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-sky-400/45"
            />

            {/* Mapping Nodes */}
            {profile.nodes.map((node) => {
              const isSelected = node.id === selectedNodeId;
              const isWasdTriggered =
                testMode &&
                node.type === 'wasd' &&
                (activeKeys.has('W') ||
                  activeKeys.has('A') ||
                  activeKeys.has('S') ||
                  activeKeys.has('D'));
              const isTriggered =
                isWasdTriggered ||
                (testMode && activeKeys.has(node.keyCode.toUpperCase()));

              const effectiveOpacity = profile.mappingEnabled
                ? node.opacity * profile.globalOpacity
                : 0.25;

              return (
                <div
                  key={node.id}
                  onPointerDown={(e) => handleNodePointerDown(e, node.id)}
                  onPointerMove={handleNodePointerMove}
                  onPointerUp={handleNodePointerUp}
                  style={{
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    width: `${node.size}px`,
                    height: `${node.size}px`,
                    opacity: effectiveOpacity,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute flex flex-col items-center justify-center rounded-full border-2 text-center transition-transform duration-100 ${
                    testMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
                  } ${
                    isTriggered
                      ? 'border-sky-300 bg-sky-400/45 text-white scale-105 shadow-[0_0_24px_rgba(56,189,248,0.65)]'
                      : isSelected
                        ? 'border-sky-400 bg-[#0b1529]/90 text-sky-100 shadow-[0_0_16px_rgba(56,189,248,0.35)]'
                        : 'border-sky-400/55 bg-[#090e1a]/80 text-slate-100 hover:border-sky-300'
                  }`}
                >
                  {node.type === 'wasd' ? (
                    <div className="relative flex h-full w-full items-center justify-center">
                      <span className="absolute top-1.5 text-[10px] font-mono font-semibold text-sky-300">
                        W
                      </span>
                      <span className="absolute bottom-1.5 text-[10px] font-mono font-semibold text-sky-300">
                        S
                      </span>
                      <span className="absolute left-2 text-[10px] font-mono font-semibold text-sky-300">
                        A
                      </span>
                      <span className="absolute right-2 text-[10px] font-mono font-semibold text-sky-300">
                        D
                      </span>
                      <div
                        style={{
                          transform: `translate3d(${joyX}px, ${joyY}px, 0)`,
                        }}
                        className="h-7 w-7 rounded-full border border-sky-300/80 bg-sky-400/35 transition-transform duration-75"
                      />
                    </div>
                  ) : (
                    <>
                      <span className="font-mono text-[11px] font-semibold leading-none tracking-tight">
                        {node.keyCode}
                      </span>
                      <span className="mt-0.5 text-[9px] text-slate-300/90 leading-none truncate max-w-[85%]">
                        {node.label}
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Canvas Helper Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#0d1424] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs text-slate-400">Add control:</span>
              {QUICK_ADD_NODES.map((preset) => (
                <button
                  key={`${preset.type}-${preset.keyCode}`}
                  type="button"
                  onClick={() => handleAddNode(preset)}
                  className="rounded-md border border-slate-700/80 bg-[#090e1a] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-sky-400/60 hover:text-sky-200 transition-colors whitespace-nowrap"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
            <p className="font-mono text-[11px] tabular-nums text-sky-300 truncate max-w-full">
              {lastGesture}
            </p>
          </div>
        </div>

        {/* Node Inspector Sidebar */}
        <aside className="xl:col-span-3 rounded-2xl border border-slate-800/80 bg-[#0d1424] p-5 space-y-5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <h2 className="font-display text-sm font-semibold text-slate-100">
              Control Inspector
            </h2>
            <button
              type="button"
              onClick={onResetProfileNodes}
              title="Reset layout nodes"
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-sky-300 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {selectedNode ? (
            <div className="space-y-4">
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-slate-400">Action Label</span>
                <input
                  type="text"
                  value={selectedNode.label}
                  onChange={(e) =>
                    onUpdateProfile((prev) => ({
                      ...prev,
                      nodes: prev.nodes.map((n) =>
                        n.id === selectedNode.id ? { ...n, label: e.target.value } : n
                      ),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#060911] px-3 py-1.5 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                />
              </label>

              <div className="space-y-1.5">
                <span className="text-[11px] font-medium text-slate-400">Key / Mouse Binding</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={selectedNode.type === 'wasd'}
                    onClick={() => setCapturingKey((v) => !v)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 font-mono text-xs font-semibold transition-colors disabled:opacity-50 ${
                      capturingKey
                        ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                        : 'border-slate-700 bg-[#060911] text-slate-100 hover:border-sky-400/50'
                    }`}
                  >
                    <Keyboard className="h-3.5 w-3.5 text-sky-400" />
                    <span>{capturingKey ? 'Press any key...' : selectedNode.keyCode}</span>
                  </button>
                </div>
              </div>

              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-slate-400">Gesture Mode</span>
                <select
                  value={selectedNode.mode}
                  onChange={(e) =>
                    onUpdateProfile((prev) => ({
                      ...prev,
                      nodes: prev.nodes.map((n) =>
                        n.id === selectedNode.id
                          ? { ...n, mode: e.target.value as MappingNode['mode'] }
                          : n
                      ),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#060911] px-3 py-1.5 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                >
                  <option value="tap">Tap Gesture</option>
                  <option value="hold">Hold While Pressed</option>
                  <option value="swipe">Camera Swipe Anchor</option>
                  <option value="joystick">Directional Joystick</option>
                </select>
              </label>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Button Size</span>
                  <span className="font-mono tabular-nums text-sky-300">
                    {selectedNode.size}px
                  </span>
                </div>
                <input
                  type="range"
                  min={36}
                  max={140}
                  value={selectedNode.size}
                  onChange={(e) =>
                    onUpdateProfile((prev) => ({
                      ...prev,
                      nodes: prev.nodes.map((n) =>
                        n.id === selectedNode.id
                          ? { ...n, size: Number(e.target.value) }
                          : n
                      ),
                    }))
                  }
                  className="nebula-slider"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Node Opacity</span>
                  <span className="font-mono tabular-nums text-sky-300">
                    {Math.round(selectedNode.opacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={1}
                  step={0.05}
                  value={selectedNode.opacity}
                  onChange={(e) =>
                    onUpdateProfile((prev) => ({
                      ...prev,
                      nodes: prev.nodes.map((n) =>
                        n.id === selectedNode.id
                          ? { ...n, opacity: parseFloat(e.target.value) }
                          : n
                      ),
                    }))
                  }
                  className="nebula-slider"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-3">
                <div>
                  <p className="text-[11px] text-slate-500">Position X</p>
                  <p className="font-mono text-xs tabular-nums text-slate-200">
                    {selectedNode.x.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Position Y</p>
                  <p className="font-mono text-xs tabular-nums text-slate-200">
                    {selectedNode.y.toFixed(1)}%
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleRemoveNode(selectedNode.id)}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove Control</span>
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Select a control node on the canvas to adjust its binding, size, and opacity.
            </p>
          )}

          {/* Global Overlay Transparency */}
          <div className="space-y-1.5 border-t border-slate-800/80 pt-4">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Global Transparency</span>
              <span className="font-mono tabular-nums text-sky-300">
                {Math.round(profile.globalOpacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.2}
              max={1}
              step={0.02}
              value={profile.globalOpacity}
              onChange={(e) =>
                onUpdateProfile((prev) => ({
                  ...prev,
                  globalOpacity: parseFloat(e.target.value),
                }))
              }
              className="nebula-slider"
            />
          </div>
        </aside>
      </div>
    </div>
  );
};
