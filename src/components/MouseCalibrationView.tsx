import React, { useRef, useState } from 'react';
import { Crosshair, RotateCcw } from 'lucide-react';
import { MOUSE_PRESETS } from '../data/defaults';
import type { MappingProfile, MouseConfig } from '../types/nebula';

interface MouseCalibrationViewProps {
  profile: MappingProfile;
  onUpdateMouse: (patch: Partial<MouseConfig>) => void;
}

export const MouseCalibrationView: React.FC<MouseCalibrationViewProps> = ({
  profile,
  onUpdateMouse,
}) => {
  const { mouse } = profile;
  const padRef = useRef<HTMLDivElement | null>(null);
  const [reticle, setReticle] = useState({ x: 50, y: 50 });
  const [lastDelta, setLastDelta] = useState({ dx: 0, dy: 0 });
  const lastRawRef = useRef<{ x: number; y: number } | null>(null);

  const handlePadMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!padRef.current) return;
    if (lastRawRef.current) {
      const rawDx = event.clientX - lastRawRef.current.x;
      const rawDy = event.clientY - lastRawRef.current.y;
      const mag = Math.hypot(rawDx, rawDy);
      if (mag >= mouse.deadzonePx) {
        const dpiNorm = mouse.dpi / 800;
        const accelGain =
          mouse.acceleration > 0
            ? 1 + Math.pow(mag / 40, 1.15) * mouse.acceleration * 0.35
            : 1;
        const sx = mouse.overallSensitivity * mouse.sensitivityX * dpiNorm * accelGain;
        const sy = mouse.overallSensitivity * mouse.sensitivityY * dpiNorm * accelGain;
        const signedDy = mouse.invertY ? -rawDy : rawDy;
        const scaledDx = rawDx * sx;
        const scaledDy = signedDy * sy;
        setLastDelta({ dx: scaledDx, dy: scaledDy });
        setReticle((prev) => ({
          x: Math.max(4, Math.min(96, prev.x + scaledDx * 0.22)),
          y: Math.max(6, Math.min(94, prev.y + scaledDy * 0.22)),
        }));
      }
    }
    lastRawRef.current = { x: event.clientX, y: event.clientY };
  };

  const handlePadLeave = () => {
    lastRawRef.current = null;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50">
            Mouse &amp; Aim Calibration
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Editing profile <span className="font-medium text-slate-200">{profile.name}</span>.
            Adjust sensitivity, DPI scaling, acceleration, and cursor visibility using the exact
            math formula implemented in <span className="font-mono text-slate-300">InputMappingEngine.kt</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onUpdateMouse(MOUSE_PRESETS.balanced.config)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0d1424] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/50 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Balanced</span>
        </button>
      </div>

      {/* Presets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {Object.entries(MOUSE_PRESETS).map(([key, preset]) => (
          <button
            key={key}
            type="button"
            onClick={() => onUpdateMouse(preset.config)}
            className="text-left rounded-xl border border-slate-800/80 bg-[#0d1424] p-4 hover:border-sky-400/50 transition-colors space-y-1.5"
          >
            <h2 className="font-display text-sm font-semibold text-slate-100">{preset.name}</h2>
            <p className="text-xs leading-relaxed text-slate-400">{preset.description}</p>
            <p className="pt-1 font-mono text-[11px] tabular-nums text-sky-300">
              {preset.config.dpi} DPI · X {preset.config.sensitivityX?.toFixed(2)} / Y{' '}
              {preset.config.sensitivityY?.toFixed(2)}
            </p>
          </button>
        ))}
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 rounded-2xl border border-slate-800/80 bg-[#0d1424] p-6 space-y-5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-200">Overall Sensitivity</span>
              <span className="font-mono tabular-nums text-sky-300">
                {mouse.overallSensitivity.toFixed(2)}×
              </span>
            </div>
            <input
              type="range"
              min={0.1}
              max={4}
              step={0.05}
              value={mouse.overallSensitivity}
              onChange={(e) => onUpdateMouse({ overallSensitivity: parseFloat(e.target.value) })}
              className="nebula-slider"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">Horizontal (X)</span>
                <span className="font-mono tabular-nums text-sky-300">
                  {mouse.sensitivityX.toFixed(2)}×
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={4}
                step={0.05}
                value={mouse.sensitivityX}
                onChange={(e) => onUpdateMouse({ sensitivityX: parseFloat(e.target.value) })}
                className="nebula-slider"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">Vertical (Y)</span>
                <span className="font-mono tabular-nums text-sky-300">
                  {mouse.sensitivityY.toFixed(2)}×
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={4}
                step={0.05}
                value={mouse.sensitivityY}
                onChange={(e) => onUpdateMouse({ sensitivityY: parseFloat(e.target.value) })}
                className="nebula-slider"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-200">Effective Mouse DPI</span>
              <span className="font-mono tabular-nums text-sky-300">{mouse.dpi} DPI</span>
            </div>
            <input
              type="range"
              min={400}
              max={3200}
              step={50}
              value={mouse.dpi}
              onChange={(e) => onUpdateMouse({ dpi: Number(e.target.value) })}
              className="nebula-slider"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-200">Acceleration Curve</span>
              <span className="font-mono tabular-nums text-sky-300">
                {mouse.acceleration.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1.5}
              step={0.02}
              value={mouse.acceleration}
              onChange={(e) => onUpdateMouse({ acceleration: parseFloat(e.target.value) })}
              className="nebula-slider"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-300">Target Mouse Response</span>
              <select
                value={mouse.responseRateHz}
                onChange={(e) =>
                  onUpdateMouse({
                    responseRateHz: Number(e.target.value) as MouseConfig['responseRateHz'],
                  })
                }
                className="w-full rounded-lg border border-slate-700 bg-[#060911] px-3 py-2 font-mono text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
              >
                <option value={125}>125 Hz (8 ms)</option>
                <option value={250}>250 Hz (4 ms)</option>
                <option value={500}>500 Hz (2 ms)</option>
                <option value={1000}>1000 Hz (1 ms)</option>
              </select>
            </label>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Deadzone</span>
                <span className="font-mono tabular-nums text-sky-300">{mouse.deadzonePx}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={12}
                value={mouse.deadzonePx}
                onChange={(e) => onUpdateMouse({ deadzonePx: Number(e.target.value) })}
                className="nebula-slider"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-slate-800/80">
            <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={mouse.cursorVisible}
                onChange={(e) => onUpdateMouse({ cursorVisible: e.target.checked })}
                className="h-4 w-4 rounded border-slate-600 bg-[#060911] accent-sky-500"
              />
              <span>Show Cursor Overlay</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={mouse.invertY}
                onChange={(e) => onUpdateMouse({ invertY: e.target.checked })}
                className="h-4 w-4 rounded border-slate-600 bg-[#060911] accent-sky-500"
              />
              <span>Invert Y Axis</span>
            </label>
          </div>
        </div>

        {/* Live Tracking Test Pad */}
        <div className="lg:col-span-6 space-y-3">
          <div
            ref={padRef}
            onPointerMove={handlePadMove}
            onPointerLeave={handlePadLeave}
            onClick={() => setReticle({ x: 50, y: 50 })}
            className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#060911] select-none cursor-crosshair"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(56,189,248,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.08) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          >
            <div className="absolute left-4 top-3 text-xs text-slate-400">
              Move cursor here to preview scaled tracking · Click to recenter
            </div>

            <div
              style={{
                left: `${reticle.x}%`,
                top: `${reticle.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="pointer-events-none absolute flex items-center justify-center rounded-full border border-sky-400 bg-sky-500/20 h-11 w-11 transition-transform duration-75"
            >
              <Crosshair className="h-5 w-5 text-sky-300" />
            </div>

            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs">
              <span className="font-mono tabular-nums text-slate-300">
                Scaled ΔX: {lastDelta.dx.toFixed(1)} · ΔY: {lastDelta.dy.toFixed(1)}
              </span>
              <span className="text-slate-400">
                {mouse.invertY ? 'Y inverted' : 'Standard Y'}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-[#0d1424] p-4 text-xs leading-relaxed text-slate-400">
            <span className="font-semibold text-slate-200">Android Input Note:</span> USB OTG and
            Bluetooth mice can report high polling rates, but standard non-root Android
            Accessibility gestures are paced by the display refresh rate (60–144Hz depending on
            device hardware). No root or anti-cheat bypass is used.
          </div>
        </div>
      </div>
    </div>
  );
};
