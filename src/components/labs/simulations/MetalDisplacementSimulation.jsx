import { useState } from 'react';

const metals = ['Zn', 'Fe', 'Cu', 'Mg'];
const solutions = ['CuSO₄', 'FeSO₄', 'ZnSO₄'];
const reactivity = { Mg: 4, Zn: 3, Fe: 2, Cu: 1 };
const colors = { 'CuSO₄': '#38bdf8', 'FeSO₄': '#86a34a', 'ZnSO₄': '#dbeafe' };
const salts = { 'CuSO₄': 'Cu', 'FeSO₄': 'Fe', 'ZnSO₄': 'Zn' };

export default function MetalDisplacementSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const [metal, setMetal] = useState('Zn');
  const [solution, setSolution] = useState('CuSO₄');
  const active = reactivity[metal] > reactivity[salts[solution]];
  const reacted = metal !== salts[solution] && active;
  const equation = reacted ? `${metal} + ${solution} → ${metal}SO₄ + ${salts[solution]}` : metal === salts[solution] ? 'Same metal and ion: no displacement' : `${metal} + ${solution} → No reaction`;
  const solutionColor = reacted && solution === 'CuSO₄' ? '#bfdbfe' : colors[solution];
  const log = () => { onLogObservation?.({ metalStrip: metal, solution, reaction: reacted ? 'Displacement' : 'No reaction', balancedEquation: equation }); onStepComplete?.(); };
  const reset = () => { setMetal('Zn'); setSolution('CuSO₄'); };
  return <section aria-label="Metal displacement simulation" className="w-full rounded-2xl border border-slate-300 bg-white p-4 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:p-6">
    <header className="mb-4"><p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">Chemistry · Virtual lab</p><h2 className="text-xl font-bold">Metal Displacement</h2><p className="text-sm text-slate-600 dark:text-slate-300">Place a metal strip into a salt solution and observe the evidence.</p></header>
    <div className={`grid gap-4 ${isFullScale ? 'lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]' : 'lg:grid-cols-2'}`}>
      <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800"><svg viewBox="0 0 520 360" role="img" aria-label={`${metal} strip in ${solution}: ${reacted ? 'displacement reaction' : 'no displacement reaction'}`} className={`min-h-[340px] w-full ${isFullScale ? 'lg:min-h-[460px]' : ''}`}>
        <rect x="20" y="20" width="480" height="320" rx="18" fill="#e0f2fe" stroke="#64748b" strokeWidth="2"/><text x="260" y="52" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0f172a">Salt solution test tube</text>
        <path d="M168 82 V240 Q168 300 260 300 Q352 300 352 240 V82" fill="#fff" fillOpacity=".68" stroke="#475569" strokeWidth="6"/><path d="M175 176 H345 V239 Q345 291 260 291 Q175 291 175 239Z" fill={solutionColor} opacity=".88"/><text x="260" y="270" textAnchor="middle" fontSize="20" fontWeight="700" fill="#102a43">{solution}</text>
        <g className={reacted && !lowDataMode ? 'animate-pulse' : ''}><path d="M246 89 L259 213" stroke="#94a3b8" strokeWidth="20" strokeLinecap="round"/><path d="M246 89 L259 213" stroke={reacted ? '#b45309' : '#cbd5e1'} strokeWidth="12" strokeLinecap="round"/><text x="260" y="115" textAnchor="middle" fontSize="16" fontWeight="700" fill="#111827">{metal}</text></g>
        {reacted && <g fill="#b45309"><circle cx="252" cy="201" r="5"/><circle cx="262" cy="185" r="4"/><circle cx="250" cy="170" r="3"/></g>}
        <rect x="34" y="310" width="452" height="22" rx="10" fill={reacted ? '#dcfce7' : '#f1f5f9'}/><text x="260" y="326" textAnchor="middle" fontSize="14" fontWeight="700" fill={reacted ? '#166534' : '#334155'}>{reacted ? 'REACTION: metal deposit forms' : 'REACTION: no visible displacement'}</text>
      </svg></div>
      <div className="space-y-4 rounded-xl border border-slate-300 p-4 dark:border-slate-700">
        <label className="block text-sm font-semibold">Metal strip<select value={metal} onChange={(e) => setMetal(e.target.value)} className="mt-2 min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-slate-900 dark:bg-slate-800 dark:text-white">{metals.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="block text-sm font-semibold">Test tube solution<select value={solution} onChange={(e) => setSolution(e.target.value)} className="mt-2 min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-slate-900 dark:bg-slate-800 dark:text-white">{solutions.map((item) => <option key={item}>{item}</option>)}</select></label>
        <div className="rounded-lg bg-slate-100 p-3 dark:bg-slate-800"><p className="text-xs font-bold uppercase text-slate-600 dark:text-slate-300">Balanced equation / result</p><p className="mt-1 font-mono-data text-base font-bold" aria-live="polite">{equation}</p></div>
        <div className="grid grid-cols-2 gap-3"><button type="button" onClick={reset} className="min-h-11 rounded-lg border border-slate-400 px-3 font-semibold">Reset</button><button type="button" onClick={log} className="min-h-11 rounded-lg bg-indigo-700 px-3 font-semibold text-white">Log Reading</button></div>
      </div>
    </div>
  </section>;
}
