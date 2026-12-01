import { useEffect, useState } from 'react';

export default function SimplePendulumSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const [length, setLength] = useState(1);
  const [mass, setMass] = useState(100);
  const [planet, setPlanet] = useState('Earth');
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const gravity = planet === 'Earth' ? 9.8 : 1.62;
  const period = 2 * Math.PI * Math.sqrt(length / gravity);
  useEffect(() => { if (!running) return undefined; const timer = window.setInterval(() => setElapsed((value) => value + 0.05), 50); return () => window.clearInterval(timer); }, [running]);
  const log = () => { onLogObservation?.({ lengthM: Number(length.toFixed(2)), massG: mass, planet, timePeriodS: Number(period.toFixed(2)) }); onStepComplete?.(); };
  const reset = () => { setRunning(false); setElapsed(0); };
  const angle = running ? Math.sin((elapsed / period) * Math.PI * 2) * 28 : 18;
  return <section aria-label="Simple pendulum simulation" className="w-full rounded-2xl border border-slate-300 bg-white p-4 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:p-6">
    <header className="mb-4"><p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">Physics · Virtual lab</p><h2 className="text-xl font-bold">Simple Pendulum</h2><p className="text-sm text-slate-600 dark:text-slate-300">Explore the time period T = 2π√(L/g).</p></header>
    <div className={`grid gap-4 ${isFullScale ? 'lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]' : 'lg:grid-cols-2'}`}>
      <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800"><svg viewBox="0 0 520 360" role="img" aria-label={`Pendulum length ${length} metres, swinging with period ${period.toFixed(2)} seconds`} className={`min-h-[340px] w-full ${isFullScale ? 'lg:min-h-[460px]' : ''}`}>
        <rect x="50" y="24" width="420" height="300" rx="16" fill="#f8fafc" stroke="#cbd5e1"/><path d="M170 70 H350 M260 70 V83" stroke="#475569" strokeWidth="12" strokeLinecap="round"/><g style={{ transformOrigin: '260px 83px', transform: `rotate(${angle}deg)`, transition: lowDataMode ? 'none' : 'transform 120ms linear' }}><path d={`M260 83 V${83 + 190 * length}`} stroke="#334155" strokeWidth="4"/><circle cx="260" cy={83 + Math.min(190 * length, 205)} r="30" fill="#4f46e5" stroke="#312e81" strokeWidth="4"/><text x="260" y={88 + Math.min(190 * length, 205)} textAnchor="middle" fontSize="15" fontWeight="700" fill="white">{mass} g</text></g><path d="M170 110 V275 M160 110 H180 M160 275 H180" stroke="#0f766e" strokeWidth="3"/><text x="143" y="196" textAnchor="middle" fontSize="18" fontWeight="700" fill="#115e59">L = {length.toFixed(2)} m</text><text x="260" y="310" textAnchor="middle" fontSize="18" fontWeight="700" fill="#0f172a">{planet} · g = {gravity} m/s²</text>
      </svg></div>
      <div className="space-y-4 rounded-xl border border-slate-300 p-4 dark:border-slate-700">
        <label className="block text-sm font-semibold">String length <span className="font-mono-data text-indigo-700 dark:text-indigo-300">{length.toFixed(2)} m</span><input type="range" min="0.4" max="2" step="0.05" value={length} onChange={(e) => setLength(Number(e.target.value))} className="mt-3 block w-full accent-indigo-700"/><span className="flex justify-between text-xs text-slate-600 dark:text-slate-300"><span>0.4 m</span><span>2.0 m</span></span></label>
        <label className="block text-sm font-semibold">Bob mass <span className="font-mono-data text-indigo-700 dark:text-indigo-300">{mass} g</span><input type="range" min="50" max="250" step="10" value={mass} onChange={(e) => setMass(Number(e.target.value))} className="mt-3 block w-full accent-indigo-700"/></label>
        <label className="block text-sm font-semibold">Gravity<select value={planet} onChange={(e) => setPlanet(e.target.value)} className="mt-2 min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 dark:bg-slate-800">{['Earth', 'Moon'].map((p) => <option key={p}>{p}</option>)}</select></label>
        <div className="grid grid-cols-2 gap-3"><div className="rounded-lg bg-slate-100 p-3 dark:bg-slate-800"><p className="text-xs font-bold uppercase text-slate-600 dark:text-slate-300">Stopwatch</p><p className="font-mono-data text-2xl font-bold" aria-live="off">{elapsed.toFixed(2)} s</p></div><div className="rounded-lg bg-indigo-50 p-3 dark:bg-indigo-950"><p className="text-xs font-bold uppercase text-indigo-800 dark:text-indigo-200">Calculated T</p><p className="font-mono-data text-2xl font-bold text-indigo-800 dark:text-indigo-200">{period.toFixed(2)} s</p></div></div>
        <div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => setRunning((value) => !value)} className="min-h-11 rounded-lg bg-indigo-700 px-3 font-semibold text-white">{running ? 'Pause' : 'Start'}</button><button type="button" onClick={reset} className="min-h-11 rounded-lg border border-slate-400 px-3 font-semibold">Reset</button></div><button type="button" onClick={log} className="min-h-11 w-full rounded-lg bg-teal-700 px-3 font-semibold text-white">Log Reading</button>
      </div>
    </div>
  </section>;
}
