import { useState } from 'react';

export default function ElectromagnetSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const [power, setPower] = useState(false);
  const [reversed, setReversed] = useState(false);
  const [turns, setTurns] = useState(20);
  const [current, setCurrent] = useState(1.5);
  const strength = power ? turns * current / 35 : 0;
  const clips = Math.min(12, Math.floor(strength * 1.8));
  const polarity = power ? (reversed ? 'S ← N' : 'N → S') : 'OFF';
  const log = () => { onLogObservation?.({ power: power ? 'ON' : 'OFF', polarity, turns, currentA: Number(current.toFixed(1)), paperclipsLifted: clips }); onStepComplete?.(); };
  const reset = () => { setPower(false); setReversed(false); setTurns(20); setCurrent(1.5); };
  return <section aria-label="Electromagnet simulation" className="w-full rounded-2xl border border-slate-300 bg-white p-4 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:p-6">
    <header className="mb-4"><p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">Physics · Virtual lab</p><h2 className="text-xl font-bold">Electromagnet Strength</h2><p className="text-sm text-slate-600 dark:text-slate-300">Change current, coil turns, and polarity to explore the magnetic field.</p></header>
    <div className={`grid gap-4 ${isFullScale ? 'lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]' : 'lg:grid-cols-2'}`}>
      <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800"><svg viewBox="0 0 540 360" role="img" aria-label={`Electromagnet ${power ? 'on' : 'off'}, ${clips} paperclips lifted, polarity ${polarity}`} className={`min-h-[340px] w-full ${isFullScale ? 'lg:min-h-[460px]' : ''}`}>
        <rect x="18" y="18" width="504" height="324" rx="18" fill="#f8fafc" stroke="#cbd5e1"/><g fill="none" stroke={power ? '#2563eb' : '#94a3b8'} strokeWidth="3" opacity={power ? '.7' : '.45'}>{[0,1,2].map((i) => <ellipse key={i} cx="277" cy="166" rx={175 + i * 16} ry={82 + i * 15} strokeDasharray="10 8" className={power && !lowDataMode ? 'animate-[spin_12s_linear_infinite]' : ''}/>)}</g>
        <rect x="175" y="136" width="205" height="60" rx="16" fill="#64748b" stroke="#334155" strokeWidth="4"/><text x="278" y="173" textAnchor="middle" fontSize="20" fontWeight="700" fill="white">IRON CORE</text>
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${194 + i * 23} 126 q-15 40 0 80`} fill="none" stroke={power ? '#b45309' : '#64748b'} strokeWidth="6"/>)}<text x="278" y="110" textAnchor="middle" fontSize="17" fontWeight="700" fill="#0f172a">{turns} turns · {current.toFixed(1)} A</text>
        <path d="M80 265 H155 M80 265 l-18 -12 M80 265 l-18 12" stroke="#334155" strokeWidth="5"/><circle cx="80" cy="265" r="28" fill="white" stroke="#475569" strokeWidth="4"/><path d="M80 265 l20 -16" stroke={power ? '#dc2626' : '#64748b'} strokeWidth="6" strokeLinecap="round"/><text x="80" y="313" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">Compass</text>
        <text x="278" y="229" textAnchor="middle" fontSize="18" fontWeight="700" fill={power ? '#1d4ed8' : '#475569'}>{polarity}</text>
        {Array.from({ length: clips }, (_, i) => <g key={i} transform={`translate(${194 + (i % 6) * 29} ${250 + Math.floor(i / 6) * 26})`}><path d="M0 0 v20 a8 8 0 0 0 16 0 V0" fill="none" stroke="#475569" strokeWidth="4"/></g>)}
        <text x="278" y="328" textAnchor="middle" fontSize="17" fontWeight="700" fill="#0f172a">Paperclips lifted: {clips}</text>
      </svg></div>
      <div className="space-y-4 rounded-xl border border-slate-300 p-4 dark:border-slate-700">
        <button type="button" onClick={() => setPower((value) => !value)} aria-pressed={power} className={`min-h-12 w-full rounded-lg font-bold text-white ${power ? 'bg-emerald-700' : 'bg-slate-700'}`}>{power ? '● POWER ON' : '○ POWER OFF'}</button>
        <button type="button" onClick={() => setReversed((value) => !value)} className="min-h-11 w-full rounded-lg border border-slate-400 px-3 font-semibold">Flip battery polarity <span className="font-mono-data">{reversed ? '(− / +)' : '(+ / −)'}</span></button>
        <label className="block text-sm font-semibold">Coil turns <span className="font-mono-data text-indigo-700 dark:text-indigo-300">{turns} N</span><input type="range" min="5" max="50" step="1" value={turns} onChange={(e) => setTurns(Number(e.target.value))} className="mt-3 block w-full accent-indigo-700"/></label>
        <label className="block text-sm font-semibold">Current <span className="font-mono-data text-indigo-700 dark:text-indigo-300">{current.toFixed(1)} A</span><input type="range" min="0.2" max="3" step="0.1" value={current} onChange={(e) => setCurrent(Number(e.target.value))} className="mt-3 block w-full accent-indigo-700"/></label>
        <div className="rounded-lg bg-indigo-50 p-3 dark:bg-indigo-950"><p className="text-xs font-bold uppercase text-indigo-800 dark:text-indigo-200">Field strength</p><p className="font-mono-data text-2xl font-bold text-indigo-800 dark:text-indigo-200">{strength.toFixed(2)} relative units</p></div>
        <div className="grid grid-cols-2 gap-3"><button type="button" onClick={reset} className="min-h-11 rounded-lg border border-slate-400 px-3 font-semibold">Reset</button><button type="button" onClick={log} className="min-h-11 rounded-lg bg-indigo-700 px-3 font-semibold text-white">Log Reading</button></div>
      </div>
    </div>
  </section>;
}
