import { useMemo, useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';
import { LabMissionBar, LabPresetsRow, LabReadoutStrip } from '../LabInteractiveChrome';
import { LAB_PRESETS } from '../../../data/labMissions';
import { playClick } from '../../../utils/labSound';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const positions = [
  { label: 'Beyond C', distance: 38 },
  { label: 'At C', distance: 30 },
  { label: 'Between C & F', distance: 22 },
  { label: 'At F', distance: 15 },
  { label: 'Inside F', distance: 9 },
];

export function RayOpticsSimulation({
  onLogObservation,
  onStepComplete,
  lowDataMode = false,
  isFullScale = false,
  soundMuted = false,
  onToggleSound,
}) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [mode, setMode] = useState('Concave Mirror');
  const [focalLength, setFocalLength] = useState(15);
  const [objectDistance, setObjectDistance] = useState(38);
  const [logged, setLogged] = useState(false);

  const mirror = mode === 'Concave Mirror';
  const soundOpts = { muted: soundMuted, lowDataMode };

  const image = useMemo(() => {
    const atFocus = Math.abs(objectDistance - focalLength) < 0.6;
    const v = atFocus ? Infinity : (focalLength * objectDistance) / (objectDistance - focalLength);
    const real = objectDistance > focalLength;
    const magnification = atFocus ? Infinity : (real ? -1 : 1) * Math.abs(v / objectDistance);
    const ratio = Math.abs(magnification);
    return {
      v,
      real,
      magnification,
      size: atFocus ? 'At Infinity' : ratio > 1.05 ? 'Magnified' : ratio < 0.95 ? 'Diminished' : 'Same Size',
      nature: real ? 'Real & Inverted' : 'Virtual & Erect',
    };
  }, [focalLength, objectDistance]);

  const axis = 350;
  const scale = 5.2;
  const objectX = axis - objectDistance * scale;
  const virtualDistance = Number.isFinite(image.v) ? Math.min(Math.abs(image.v), 34) : 34;
  const imageX = mirror
    ? image.real ? axis - virtualDistance * scale : axis + virtualDistance * scale
    : image.real ? axis + virtualDistance * scale : axis - virtualDistance * scale;
  const imageHeight = clamp(34 * Math.abs(image.magnification || 1), 15, 76);
  const objectY = 132 - 44;
  const imageY = 132 + (image.real ? imageHeight : -imageHeight);

  const jump = (distance) => {
    setObjectDistance(distance);
    setLogged(false);
    playClick(soundOpts);
  };

  const applyPreset = (vals) => {
    if (vals.mode) setMode(vals.mode);
    if (vals.real === false) setObjectDistance(Math.max(6, focalLength - 6));
    else if (vals.size === 'Same Size') setObjectDistance(focalLength * 2);
    else if (vals.real === true) setObjectDistance(Math.max(focalLength + 12, 34));
    setLogged(false);
    playClick(soundOpts);
  };

  const drag = (event) => {
    if (event.buttons !== 1 && event.pointerType !== 'touch') return;
    const rect = event.currentTarget.ownerSVGElement.getBoundingClientRect();
    const x = ((event.clientX - rect.left) * 700) / rect.width;
    setObjectDistance(clamp(Math.round((axis - x) / scale), 6, 48));
    setLogged(false);
  };

  const logReading = () => {
    onLogObservation?.({
      mode,
      uCm: objectDistance,
      fCm: focalLength,
      vCm: Number.isFinite(image.v) ? Number(image.v.toFixed(2)) : '∞',
      magnification: Number.isFinite(image.magnification) ? Number(image.magnification.toFixed(2)) : '∞',
      nature: image.nature,
      size: image.size,
    });
    onStepComplete?.('trace-rays');
    setLogged(true);
    playClick(soundOpts);
  };

  const missionState = useMemo(
    () => ({ mode, real: image.real, size: image.size, nature: image.nature }),
    [mode, image.real, image.size, image.nature]
  );

  return (
    <section
      className="w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
      aria-label="Ray optics simulation"
    >
      <div className="p-2.5 sm:p-3 border-b border-[var(--vg-border-hairline)] space-y-2">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="font-display text-sm sm:text-base font-bold truncate">
            Ray Optics Bench
          </h2>
          <span className="text-[11px] text-[var(--vg-ink-secondary)] shrink-0">
            Drag candle along axis
          </span>
        </div>
        <LabMissionBar
          labId="lab-optics"
          state={missionState}
          soundMuted={soundMuted}
          onToggleSound={onToggleSound}
          lowDataMode={lowDataMode}
        />
      </div>

      {/* Optical Bench SVG */}
      <div className="bg-[var(--vg-lab-bg)] px-2 py-2 sm:px-4 sm:py-3">
        <svg
          viewBox="0 0 700 250"
          role="img"
          aria-label={`${mode}: ${image.nature}, ${image.size.toLowerCase()} image`}
          className={`mx-auto block w-full touch-none ${isFullScale ? 'h-[260px] sm:h-[340px]' : 'h-[215px] sm:h-[260px]'}`}
        >
          <defs>
            <filter id="ray-candle-glow"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            <linearGradient id="lens-glass"><stop stopColor="#0A84FF" stopOpacity=".14" /><stop offset=".5" stopColor="#fff" stopOpacity=".85" /><stop offset="1" stopColor="#0A84FF" stopOpacity=".24" /></linearGradient>
          </defs>
          <line x1="18" y1="132" x2="680" y2="132" stroke="#64748b" strokeWidth="2" />
          {[
            { x: axis - focalLength * scale, a: 'F' },
            { x: axis + focalLength * scale, a: 'F′' },
            { x: axis - 2 * focalLength * scale, a: mirror ? 'C' : '2F' },
            { x: axis + 2 * focalLength * scale, a: mirror ? 'C′' : '2F′' },
          ].map((p) => (
            <g key={`${p.a}-${p.x}`}>
              <path d={`M${p.x} 126v12`} stroke="#334155" />
              <text x={p.x} y="151" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--vg-lab-muted)">{p.a}</text>
            </g>
          ))}
          {mirror ? (
            <g>
              <path d={`M${axis} 52 Q${axis + 22} 132 ${axis} 212`} fill="none" stroke="#64748b" strokeWidth="7" />
              <path d={`M${axis + 8} 62l12 -7m-10 20 12 -7m-11 20 12 -7m-11 20 12 -7m-11 20 12 -7m-11 20 12 -7m-11 20 12 -7m-11 20 12 -7`} stroke="#0A84FF" strokeWidth="2" />
              <text x={axis - 14} y="48" fontSize="12" fontWeight="700" fill="#0F766E">P</text>
            </g>
          ) : (
            <g>
              <path d={`M${axis} 54 Q${axis + 34} 132 ${axis} 210 Q${axis - 34} 132 ${axis} 54Z`} fill="url(#lens-glass)" stroke="#0A84FF" strokeWidth="3" />
              <text x={axis + 10} y="48" fontSize="12" fontWeight="700" fill="#0F766E">O</text>
            </g>
          )}
          <path d={`M${objectX} ${objectY} L${axis} ${objectY} L${imageX} ${imageY}`} fill="none" stroke="#D97706" strokeWidth="2.5" strokeDasharray="12 9" className={!shouldReduceMotion ? 'vg-ray-pulse' : ''} />
          <path d={`M${objectX} ${objectY} L${axis} 132 L${imageX} ${imageY}`} fill="none" stroke="#0A84FF" strokeWidth="2.3" strokeDasharray="12 9" className={!shouldReduceMotion ? 'vg-ray-pulse' : ''} />
          <path d={`M${objectX} ${objectY} L${axis - focalLength * scale} 132 L${imageX} ${imageY}`} fill="none" stroke="#059669" strokeWidth="2" strokeDasharray="12 9" className={!shouldReduceMotion ? 'vg-ray-pulse' : ''} />
          {!image.real && (
            <g opacity=".78">
              <path d={`M${axis} ${objectY} L${imageX} ${imageY} M${axis} 132 L${imageX} ${imageY} M${axis - focalLength * scale} 132 L${imageX} ${imageY}`} fill="none" stroke="#0A84FF" strokeDasharray="6 6" strokeWidth="1.8" className={!shouldReduceMotion ? 'vg-ray-pulse' : ''} />
              <g opacity=".58" filter="url(#ray-candle-glow)">
                <path d={`M${imageX} 132v${-imageHeight}`} stroke="#D97706" strokeWidth="8" />
                <path d={`M${imageX - 7} ${132 - imageHeight}q7 -18 14 0`} fill="#FBBF24" className={!shouldReduceMotion ? 'vg-flame-flicker' : ''} />
              </g>
              <text x={imageX} y="226" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0A84FF">Virtual image</text>
            </g>
          )}
          <g
            role="slider"
            aria-label="Drag candle along optical bench"
            aria-valuemin="6"
            aria-valuemax="48"
            aria-valuenow={objectDistance}
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={drag}
            className="cursor-ew-resize"
          >
            <rect x={objectX - 18} y="64" width="36" height="80" fill="transparent" />
            <path d={`M${objectX} 132v-44`} stroke="#D97706" strokeWidth="7" filter="url(#ray-candle-glow)" />
            <path d={`M${objectX - 7} 88q7 -19 14 0`} fill="#FBBF24" className={!shouldReduceMotion ? 'vg-flame-flicker' : ''} />
            <text x={objectX} y="226" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--vg-lab-text)">Candle</text>
          </g>
          {image.real && (
            <g>
              <path d={`M${imageX} 132v${imageHeight}`} stroke="#059669" strokeWidth="6" />
              <text x={imageX} y="226" textAnchor="middle" fontSize="11" fontWeight="700" fill="#059669">Real image</text>
            </g>
          )}
        </svg>
      </div>

      {/* 1-Line Optical Math Strip */}
      <div className="px-3 py-2 border-y border-[var(--vg-border-hairline)] bg-[var(--vg-surface-elevated)]/60">
        <LabReadoutStrip
          items={[
            { label: 'u', value: `${objectDistance} cm` },
            { label: 'v', value: Number.isFinite(image.v) ? `${image.v.toFixed(1)} cm` : '∞', accent: true },
            { label: 'f', value: `${focalLength} cm` },
            { label: 'm', value: Number.isFinite(image.magnification) ? image.magnification.toFixed(2) : '∞' },
            { label: 'Image', value: `${image.nature} · ${image.size}`, accent: true },
          ]}
        />
      </div>

      {/* Compact Controls Inside Same Card */}
      <div className="p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          {['Concave Mirror', 'Convex Lens'].map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={mode === value}
              onClick={() => { setMode(value); setLogged(false); playClick(soundOpts); }}
              className={`min-h-[38px] flex-1 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                mode === value ? 'vg-bg-accent border-[var(--vg-accent)]' : 'border-[var(--vg-border-hairline)] text-[var(--vg-ink-secondary)]'
              }`}
            >
              {value}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {positions.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => jump(p.distance)}
              className="min-h-[34px] rounded-full border border-[var(--vg-border-hairline)] bg-[var(--vg-surface-elevated)]/50 px-2.5 text-[11px] font-semibold hover:border-[var(--vg-accent)]"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold">
          <label className="block">
            Object u <span className="font-mono-data text-[var(--vg-accent-ink)]">{objectDistance} cm</span>
            <input className="mt-1.5 block w-full accent-blue-600" type="range" min="6" max="48" value={objectDistance} onChange={(e) => { setObjectDistance(Number(e.target.value)); setLogged(false); }} />
          </label>
          <label className="block">
            Focal f <span className="font-mono-data text-[var(--vg-accent-ink)]">{focalLength} cm</span>
            <input className="mt-1.5 block w-full accent-blue-600" type="range" min="10" max="25" value={focalLength} onChange={(e) => { setFocalLength(Number(e.target.value)); setLogged(false); }} />
          </label>
        </div>

        <LabPresetsRow presets={LAB_PRESETS['lab-optics']} onSelect={applyPreset} />

        <div className="flex gap-2 pt-1">
          <button type="button" onClick={logReading} className="min-h-[42px] flex-1 rounded-xl vg-bg-accent px-3 text-xs sm:text-sm font-semibold">
            {logged ? 'Log Reading Again' : 'Log Reading'}
          </button>
          <button type="button" onClick={() => { setObjectDistance(38); setFocalLength(15); setLogged(false); playClick(soundOpts); }} className="min-h-[42px] rounded-xl border border-[var(--vg-border-hairline)] px-4 text-xs sm:text-sm font-semibold">
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}

export default RayOpticsSimulation;
