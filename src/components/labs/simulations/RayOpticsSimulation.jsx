import { useMemo, useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const positions = [
  { label: 'Beyond C', distance: 38 },
  { label: 'At C', distance: 30 },
  { label: 'Between C & F', distance: 22 },
  { label: 'At F', distance: 15 },
  { label: 'Inside F', distance: 9 },
];

export function RayOpticsSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [mode, setMode] = useState('Concave Mirror');
  const [focalLength, setFocalLength] = useState(15);
  const [objectDistance, setObjectDistance] = useState(38);
  const [logged, setLogged] = useState(false);
  const mirror = mode === 'Concave Mirror';
  const image = useMemo(() => {
    const atFocus = Math.abs(objectDistance - focalLength) < 0.6;
    const v = atFocus ? Infinity : (focalLength * objectDistance) / (objectDistance - focalLength);
    const real = objectDistance > focalLength;
    const magnification = atFocus ? Infinity : (real ? -1 : 1) * Math.abs(v / objectDistance);
    const ratio = Math.abs(magnification);
    return { v, real, magnification, size: atFocus ? 'At Infinity' : ratio > 1.05 ? 'Magnified' : ratio < 0.95 ? 'Diminished' : 'Same Size', nature: real ? 'Real & Inverted' : 'Virtual & Erect' };
  }, [focalLength, objectDistance]);
  const axis = 350;
  const scale = 5.2;
  const objectX = mirror ? axis - objectDistance * scale : axis - objectDistance * scale;
  const virtualDistance = Number.isFinite(image.v) ? Math.min(Math.abs(image.v), 34) : 34;
  const imageX = mirror ? (image.real ? axis - virtualDistance * scale : axis + virtualDistance * scale) : (image.real ? axis + virtualDistance * scale : axis - virtualDistance * scale);
  const imageHeight = clamp(34 * Math.abs(image.magnification || 1), 15, 80);
  const objectY = 132 - 44;
  const imageY = 132 + (image.real ? imageHeight : -imageHeight);
  const logReading = () => {
    onLogObservation?.({ mode, uCm: objectDistance, fCm: focalLength, vCm: Number.isFinite(image.v) ? Number(image.v.toFixed(2)) : '∞', magnification: Number.isFinite(image.magnification) ? Number(image.magnification.toFixed(2)) : '∞', nature: image.nature, size: image.size });
    onStepComplete?.('trace-rays'); setLogged(true);
  };
  const jump = (distance) => { setObjectDistance(distance); setLogged(false); };
  const drag = (event) => {
    if (event.buttons !== 1) return;
    const rect = event.currentTarget.ownerSVGElement.getBoundingClientRect();
    const x = (event.clientX - rect.left) * 700 / rect.width;
    jump(clamp(Math.round((axis - x) / scale), 6, 48));
  };
  return (
    <section className={`w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 text-slate-800 shadow-sm dark:border-white/10 dark:bg-[#141D2E] dark:text-slate-100 sm:p-6 ${isFullScale ? 'h-full flex flex-col' : ''}`} aria-label="Ray optics simulation">
      <style>{`@keyframes vg-ray-pulse{to{stroke-dashoffset:-42}} .vg-ray-pulse{stroke-dasharray:12 9;animation:vg-ray-pulse 1.2s linear infinite}@media(prefers-reduced-motion:reduce){.vg-ray-pulse{animation:none}}`}</style>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">Physics · Class 10</p><h2 className="mt-1 text-xl font-bold">Light Reflection &amp; Refraction</h2></div><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800 dark:bg-blue-950/60 dark:text-blue-200">Live ray tracing</span></header>
      <div className="grid min-w-0 flex-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(270px,1fr)]">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50 p-2 dark:border-white/10 dark:bg-slate-900 sm:p-4">
          <svg viewBox="0 0 700 260" role="img" aria-label={`${mode}: ${image.nature}, ${image.size.toLowerCase()} image`} className="block h-auto w-full max-w-full touch-none">
            <defs><filter id="ray-candle-glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><linearGradient id="lens-glass"><stop stopColor="#0A84FF" stopOpacity=".12"/><stop offset=".5" stopColor="#fff" stopOpacity=".8"/><stop offset="1" stopColor="#0A84FF" stopOpacity=".22"/></linearGradient></defs>
            <line x1="18" y1="132" x2="680" y2="132" stroke="#64748b" strokeWidth="2"/><text x="20" y="154" fontSize="11" fill="#64748b">Principal axis</text>
            {[{ x: axis - focalLength * scale, a: 'F' }, { x: axis + focalLength * scale, a: "F′" }, { x: axis - 2 * focalLength * scale, a: mirror ? 'C' : '2F' }, { x: axis + 2 * focalLength * scale, a: mirror ? "C′" : "2F′" }].map((p) => <g key={`${p.a}-${p.x}`}><path d={`M${p.x} 126v12`} stroke="#334155"/><text x={p.x} y="151" textAnchor="middle" fontSize="11" fill="#334155">{p.a}</text></g>)}
            {mirror ? <g><path d={`M${axis} 55 Q${axis + 22} 132 ${axis} 209`} fill="none" stroke="#64748b" strokeWidth="7"/><path d={`M${axis + 8} 65l13 -7m-10 20 13 -7m-11 20 13 -7m-11 20 13 -7m-11 20 13 -7m-11 20 13 -7m-11 20 13 -7m-11 20 13 -7`} stroke="#0A84FF" strokeWidth="2"/><text x={axis - 12} y="52" fontSize="12" fill="#0F766E">P</text></g> : <g><path d={`M${axis} 56 Q${axis + 34} 132 ${axis} 208 Q${axis - 34} 132 ${axis} 56Z`} fill="url(#lens-glass)" stroke="#0A84FF" strokeWidth="3"/><text x={axis + 10} y="51" fontSize="12" fill="#0F766E">O</text></g>}
            <path d={`M${objectX} ${objectY} L${axis} ${objectY} L${imageX} ${imageY}`} fill="none" stroke="#D97706" strokeWidth="2.5" className={!shouldReduceMotion ? 'vg-ray-pulse' : ''}/>
            <path d={`M${objectX} ${objectY} L${axis} 132 L${imageX} ${imageY}`} fill="none" stroke="#0A84FF" strokeWidth="2.3" className={!shouldReduceMotion ? 'vg-ray-pulse' : ''}/>
            <path d={`M${objectX} ${objectY} L${axis - focalLength * scale} 132 L${imageX} ${imageY}`} fill="none" stroke="#059669" strokeWidth="2" className={!shouldReduceMotion ? 'vg-ray-pulse' : ''}/>
            {!image.real && <g opacity=".75"><path d={`M${axis} ${objectY} L${imageX} ${imageY} M${axis} 132 L${imageX} ${imageY} M${axis - focalLength * scale} 132 L${imageX} ${imageY}`} fill="none" stroke="#0A84FF" strokeDasharray="7 6" strokeWidth="1.8" className={!shouldReduceMotion ? 'vg-ray-pulse' : ''}/><g opacity=".55" filter="url(#ray-candle-glow)"><path d={`M${imageX} 132v${-imageHeight}`} stroke="#D97706" strokeWidth="8"/><path d={`M${imageX - 7} ${132 - imageHeight}q7 -18 14 0`} fill="#FBBF24" className={!shouldReduceMotion ? 'vg-flame-flicker' : ''}/></g></g>}
            <g role="slider" aria-label="Drag candle along optical bench" aria-valuemin="6" aria-valuemax="48" aria-valuenow={objectDistance} onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)} onPointerMove={drag} className="cursor-ew-resize"><path d={`M${objectX} 132v-44`} stroke="#D97706" strokeWidth="7" filter="url(#ray-candle-glow)"/><path d={`M${objectX - 7} 88q7 -19 14 0`} fill="#FBBF24" className={!shouldReduceMotion ? 'vg-flame-flicker' : ''}/><text x={objectX} y="232" textAnchor="middle" fontSize="11" fill="#334155">Object · drag</text></g>
            {image.real && <g><path d={`M${imageX} 132v${imageHeight}`} stroke="#059669" strokeWidth="6"/><text x={imageX} y="232" textAnchor="middle" fontSize="11" fill="#334155">Real image</text></g>}
            <text x="20" y="22" fontSize="11" fill="#D97706">Ray 1 · parallel → F</text><text x="20" y="39" fontSize="11" fill="#0A84FF">Ray 2 · C / O</text><text x="20" y="56" fontSize="11" fill="#059669">Ray 3 · F → parallel</text>
          </svg>
        </div>
        <aside className="min-w-0 space-y-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 dark:border-white/10 dark:bg-slate-900/60" aria-live="polite">
          <div className="flex flex-wrap gap-2">{['Concave Mirror', 'Convex Lens'].map((value) => <button key={value} type="button" aria-pressed={mode === value} onClick={() => { setMode(value); setLogged(false); }} className={`min-h-10 flex-1 rounded-xl border px-2 text-xs font-semibold ${mode === value ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white dark:bg-slate-800'}`}>{value}</button>)}</div>
          <div className="grid grid-cols-2 gap-2">{positions.map((p) => <button key={p.label} onClick={() => jump(p.distance)} className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs font-semibold dark:bg-slate-800">{p.label}</button>)}</div>
          <label className="block text-sm font-semibold">Object distance <span className="font-mono-data text-blue-700 dark:text-blue-300">u = {objectDistance} cm</span><input className="mt-1 w-full accent-blue-600" type="range" min="6" max="48" value={objectDistance} onChange={(e) => jump(Number(e.target.value))}/></label>
          <label className="block text-sm font-semibold">Focal length <span className="font-mono-data text-blue-700 dark:text-blue-300">f = {focalLength} cm</span><input className="mt-1 w-full accent-blue-600" type="range" min="10" max="25" value={focalLength} onChange={(e) => { setFocalLength(Number(e.target.value)); setLogged(false); }}/></label>
          <div className="rounded-xl bg-white p-3 dark:bg-slate-800"><h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Optical Math</h3><dl className="mt-2 grid grid-cols-2 gap-1 text-xs"><dt>u</dt><dd className="font-mono-data">{objectDistance} cm</dd><dt>v</dt><dd className="font-mono-data">{Number.isFinite(image.v) ? `${image.v.toFixed(1)} cm` : '∞'}</dd><dt>f</dt><dd className="font-mono-data">{focalLength} cm</dd><dt>m</dt><dd className="font-mono-data">{Number.isFinite(image.magnification) ? image.magnification.toFixed(2) : '∞'}</dd></dl><p className="mt-2 text-sm font-bold text-blue-800 dark:text-blue-200">{image.nature} · {image.size}</p></div>
          <div className="flex gap-2"><button onClick={logReading} className="min-h-11 flex-1 rounded-xl bg-blue-700 px-3 text-sm font-semibold text-white">{logged ? 'Log Reading Again' : 'Log Reading'}</button><button onClick={() => { setObjectDistance(38); setFocalLength(15); setLogged(false); }} className="rounded-xl border border-slate-300 px-3 text-sm font-semibold">Reset</button></div>
        </aside>
      </div>
    </section>
  );
}

export default RayOpticsSimulation;
