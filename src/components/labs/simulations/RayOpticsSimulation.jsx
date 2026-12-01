import { useMemo, useState } from 'react';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function RayOpticsSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const [mode, setMode] = useState('Concave Mirror');
  const [focalLength, setFocalLength] = useState(15);
  const [objectDistance, setObjectDistance] = useState(35);
  const [logged, setLogged] = useState(false);
  const isMirror = mode === 'Concave Mirror';
  const axisX = 370;
  const scale = 4.1;
  const image = useMemo(() => {
    const v = focalLength * objectDistance / (objectDistance - focalLength);
    const real = objectDistance >= focalLength;
    const magnification = (real ? -1 : 1) * Math.abs(v / objectDistance);
    const nature = real ? 'Real' : 'Virtual';
    const orientation = real ? 'Inverted' : 'Erect';
    const ratio = Math.abs(magnification);
    const size = !Number.isFinite(ratio) || ratio > 1.08 ? 'Magnified' : ratio < 0.92 ? 'Diminished' : 'Same Size';
    const label = objectDistance > 2 * focalLength ? 'Beyond C/2F' : Math.abs(objectDistance - 2 * focalLength) < 0.8 ? 'At C/2F' : objectDistance > focalLength ? 'Between C/2F & F' : Math.abs(objectDistance - focalLength) < 0.8 ? 'At F' : 'Between F & P';
    return { v, real, magnification, nature, orientation, size, label };
  }, [focalLength, objectDistance]);
  const objectX = axisX - objectDistance * scale;
  const imageHeight = clamp(28 * Math.abs(image.magnification), 12, 86);
  const objectHeight = 28;
  const focalX = axisX - focalLength * scale;
  const centerX = axisX - 2 * focalLength * scale;
  const handleLog = () => {
    onLogObservation?.({ mode, positionLabel: image.label, uCm: objectDistance, fCm: focalLength, vCm: Number(image.v.toFixed(2)), nature: image.nature, size: image.size });
    onStepComplete?.('trace-rays');
    setLogged(true);
  };
  const resetLocal = () => {
    setMode('Concave Mirror');
    setFocalLength(15);
    setObjectDistance(35);
    setLogged(false);
  };
  const resetChange = (setter) => (event) => { setter(Number(event.target.value)); setLogged(false); };
  const objectDrag = (event) => {
    if (event.buttons !== 1) return;
    const box = event.currentTarget.ownerSVGElement.getBoundingClientRect();
    const svgX = (event.clientX - box.left) * 740 / box.width;
    setObjectDistance(clamp(Math.round((axisX - svgX) / scale), 5, 52));
    setLogged(false);
  };
  const mirrorImageX = image.real ? axisX - Math.abs(image.v) * scale : axisX + Math.min(Math.abs(image.v), 24) * scale;
  const renderedImageX = isMirror ? mirrorImageX : (image.real ? axisX + Math.abs(image.v) * scale : axisX - Math.min(Math.abs(image.v), 24) * scale);
  const tipY = 122 - (image.real ? -1 : 1) * imageHeight;
  const rayEndX = Math.max(40, Math.min(700, renderedImageX));

  return (
    <section className={`w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141D2E] p-4 text-slate-800 dark:text-slate-100 shadow-sm sm:p-6 ${isFullScale ? 'h-full flex flex-col' : ''}`} aria-label="Ray optics simulation">
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">Physics · Class 10</p><h2 className="mt-1 text-xl font-bold">Light Reflection &amp; Refraction</h2></div><span className="rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 text-xs font-semibold text-indigo-800 dark:text-indigo-200">Live ray tracing</span></header>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2.2fr)_minmax(280px,1fr)] items-start flex-1">
        <div className={`rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200/80 dark:border-white/10 p-3 sm:p-5 flex flex-col justify-center ${isFullScale ? 'min-h-[340px] lg:min-h-[480px]' : 'min-h-[340px] lg:min-h-[440px]'}`}>
          <svg viewBox="0 0 740 230" role="img" aria-label={`${mode}: object ${objectDistance} centimetres away, image ${image.nature.toLowerCase()}`} className="block w-full h-full touch-none">
            <defs><filter id="candle-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter><marker id="ray-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="#f97316"/></marker></defs>
            <line x1="22" y1="122" x2="716" y2="122" stroke="#64748b" strokeWidth="2"/><text x="22" y="145" fontSize="10" fill="#94a3b8">Principal axis</text>
            {[{ x: focalX, label: 'F' }, { x: centerX, label: isMirror ? 'C' : '2F' }].map((point) => <g key={point.label}><line x1={point.x} y1="115" x2={point.x} y2="129" stroke="#64748b"/><text x={point.x} y="146" textAnchor="middle" fontSize="11" fill="#94a3b8">{point.label}</text></g>)}
            {isMirror ? <path d={`M${axisX - 5} 55 Q${axisX + 12} 122 ${axisX - 5} 189`} fill="none" stroke="#64748b" strokeWidth="6"/> : <path d={`M${axisX} 58 Q${axisX + 20} 122 ${axisX} 186 Q${axisX - 20} 122 ${axisX} 58Z`} fill="#bfdbfe" fillOpacity=".7" stroke="#2563eb" strokeWidth="3"/>}
            {isMirror && <text x={axisX + 12} y="54" fontSize="10" fill="#94a3b8">P</text>}
            <path d={`M${objectX} ${122 - objectHeight} L${axisX} ${122 - objectHeight} L${isMirror ? Math.max(36, renderedImageX) : Math.min(704, renderedImageX)} ${tipY}`} fill="none" stroke="#f97316" strokeWidth="2" markerEnd="url(#ray-arrow)" style={{ transition: lowDataMode ? 'none' : 'all 350ms ease' }}/>
            <path d={`M${objectX} ${122 - objectHeight} L${axisX} 122 L${rayEndX} ${tipY}`} fill="none" stroke="#0ea5e9" strokeWidth="1.8" strokeDasharray="5 4" style={{ transition: lowDataMode ? 'none' : 'all 350ms ease' }}/>
            {image.nature === 'Virtual' && <g opacity=".55"><path d={`M${axisX} ${122 - objectHeight} L${renderedImageX} ${tipY}`} stroke="#f97316" strokeWidth="1.6" strokeDasharray="4 4"/><path d={`M${axisX} 122 L${renderedImageX} ${tipY}`} stroke="#0ea5e9" strokeWidth="1.5" strokeDasharray="4 4"/></g>}
            <g onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)} onPointerMove={objectDrag} className="cursor-ew-resize" aria-label="Drag the candle along the principal axis" role="slider" aria-valuemin="5" aria-valuemax="52" aria-valuenow={objectDistance}>
              <line x1={objectX} y1="122" x2={objectX} y2={122 - objectHeight} stroke="#f59e0b" strokeWidth="5" filter="url(#candle-glow)"/><path d={`M${objectX - 5} ${122 - objectHeight} Q${objectX} ${122 - objectHeight - 13} ${objectX + 5} ${122 - objectHeight}`} fill="#fb923c"/><text x={objectX} y="205" textAnchor="middle" fontSize="10" fill="#94a3b8">Object · drag</text>
            </g>
            <g style={{ transition: lowDataMode ? 'none' : 'all 350ms ease' }}><line x1={renderedImageX} y1="122" x2={renderedImageX} y2={tipY} stroke={image.real ? '#7c3aed' : '#a78bfa'} strokeWidth="5"/><path d={`M${renderedImageX - 5} ${tipY} Q${renderedImageX} ${tipY - (image.real ? -12 : 12)} ${renderedImageX + 5} ${tipY}`} fill="#8b5cf6"/><text x={renderedImageX} y="205" textAnchor="middle" fontSize="10" fill="#a78bfa">Image</text></g>
            <text x="22" y="22" fontSize="10" fill="#f97316">Parallel ray</text><text x="22" y="38" fontSize="10" fill="#0ea5e9">Center / pole ray</text>
          </svg>
        </div>
        <aside className="rounded-2xl border border-indigo-100 dark:border-white/10 bg-indigo-50/70 dark:bg-slate-900/60 p-4 space-y-4" aria-live="polite">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Optical element">
            {['Concave Mirror', 'Convex Lens'].map((option) => <button key={option} type="button" aria-pressed={mode === option} onClick={() => { setMode(option); setLogged(false); }} className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold ${mode === option ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 dark:border-white/10 bg-white dark:bg-slate-800 hover:bg-slate-50'}`}>{option}</button>)}
          </div>
          <label className="block text-sm font-semibold">Object distance u <span className="font-mono-data text-indigo-700 dark:text-indigo-300">{objectDistance} cm · {image.label}</span><input className="mt-1.5 w-full accent-indigo-600" type="range" min="5" max="52" step="1" value={objectDistance} onChange={resetChange(setObjectDistance)} aria-label="Object distance u"/></label>
          <label className="block text-sm font-semibold">Focal length f <span className="font-mono-data text-indigo-700 dark:text-indigo-300">{focalLength} cm</span><input className="mt-1.5 w-full accent-indigo-600" type="range" min="10" max="25" step="1" value={focalLength} onChange={resetChange(setFocalLength)} aria-label="Focal length f"/></label>
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Image readout</h3>
            <dl className="space-y-1.5 text-xs sm:text-sm"><div className="flex justify-between gap-2"><dt>u / f</dt><dd className="font-mono-data font-semibold">{objectDistance} / {focalLength} cm</dd></div><div className="flex justify-between gap-2"><dt>v</dt><dd className="font-mono-data font-semibold">{image.v.toFixed(1)} cm</dd></div><div className="flex justify-between gap-2"><dt>Magnification m</dt><dd className="font-mono-data font-semibold">{image.magnification.toFixed(2)}</dd></div><div className="flex justify-between gap-2"><dt>Nature</dt><dd className="font-semibold">{image.nature} · {image.orientation}</dd></div><div className="flex justify-between gap-2"><dt>Size</dt><dd className="font-semibold">{image.size}</dd></div></dl>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={handleLog} className="flex-1 rounded-xl bg-indigo-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800">{logged ? 'Log Reading Again' : 'Log Reading'}</button>
            <button type="button" onClick={resetLocal} className="rounded-xl border border-slate-300 dark:border-white/15 px-3 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800">Reset</button>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default RayOpticsSimulation;
