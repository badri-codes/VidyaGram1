import { useState } from 'react';

const PREPARATION = ['Place Onion Peel', 'Add Safranin Stain', 'Lower Coverslip'];
const LABELS = ['Cell Wall', 'Nucleus', 'Cytoplasm', 'Vacuole'];

export function MicroscopeSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const [prepStep, setPrepStep] = useState(0);
  const [objective, setObjective] = useState('10x');
  const [coarseFocus, setCoarseFocus] = useState(45);
  const [fineFocus, setFineFocus] = useState(65);
  const [showLabels, setShowLabels] = useState(true);
  const [solution, setSolution] = useState('Isotonic');
  const [logged, setLogged] = useState(false);
  const focusClarity = Math.round((coarseFocus * 0.55 + fineFocus * 0.45));
  const blur = (100 - focusClarity) * (objective === '40x' ? 0.075 : 0.045);
  const cellState = solution === 'Hypotonic (Water)' ? 'Turgid' : solution === 'Hypertonic (Salt)' ? 'Plasmolysed' : 'Flaccid';
  const cellScale = solution === 'Hypotonic (Water)' ? 1.12 : solution === 'Hypertonic (Salt)' ? 0.82 : 1;
  const prep = (index) => {
    if (index !== prepStep) return;
    setPrepStep(index + 1);
    setLogged(false);
  };
  const resetLocal = () => {
    setPrepStep(0);
    setObjective('10x');
    setCoarseFocus(45);
    setFineFocus(65);
    setShowLabels(true);
    setSolution('Isotonic');
    setLogged(false);
  };
  const logReading = () => {
    onLogObservation?.({ magnification: objective, focusClarity, solution, cellState });
    onStepComplete?.('observe-osmosis');
    setLogged(true);
  };

  return (
    <section className={`w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141D2E] p-4 text-slate-800 dark:text-slate-100 shadow-sm sm:p-6 ${isFullScale ? 'h-full flex flex-col' : ''}`} aria-label="Microscope simulation">
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Biology · Class 9</p><h2 className="mt-1 text-xl font-bold">Onion Peel &amp; Osmosis</h2></div><span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-200">Virtual microscope</span></header>
      <div className="mb-4 grid gap-2 sm:grid-cols-3" aria-label="Wet mount preparation">
        {PREPARATION.map((step, index) => <button key={step} type="button" onClick={() => prep(index)} disabled={index !== prepStep} aria-current={index === prepStep ? 'step' : undefined} className={`rounded-xl border px-3 py-2.5 text-left text-xs sm:text-sm font-semibold disabled:cursor-default ${index < prepStep ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200' : index === prepStep ? 'border-emerald-600 bg-white dark:bg-slate-800 text-emerald-900 dark:text-emerald-100 shadow-sm' : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900 text-slate-400'}`}><span className="mb-1 block text-[11px] uppercase tracking-wide">{index + 1}. {index < prepStep ? 'Done' : index === prepStep ? 'Next step' : 'Waiting'}</span>{step}</button>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2.2fr)_minmax(280px,1fr)] items-start flex-1">
        <div className={`rounded-2xl bg-slate-950 p-3 sm:p-4 flex flex-col justify-between ${isFullScale ? 'min-h-[340px] lg:min-h-[460px]' : 'min-h-[340px] lg:min-h-[420px]'}`}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-white"><span>{prepStep === 3 ? 'Wet mount ready' : 'Prepare the slide to begin observation'}</span><span className="font-mono-data rounded-full bg-white/15 px-2.5 py-1">Objective {objective} · Clarity {focusClarity}%</span></div>
          <svg viewBox="0 0 600 340" role="img" aria-label={`${cellState} onion epidermal cells at ${objective} magnification`} className="block w-full rounded-xl bg-[#f0d9a8]">
            <defs><pattern id="onion-grid" width="150" height="100" patternUnits="userSpaceOnUse"><rect x="3" y="3" width="144" height="94" rx="13" fill="#f8ebc9" stroke="#a16207" strokeWidth="4"/><path d="M14 17 Q75 10 137 18 M18 82 Q75 91 132 82" fill="none" stroke="#d6aa5c" strokeWidth="2"/></pattern></defs>
            <g style={{ filter: `blur(${blur}px)`, transition: lowDataMode ? 'none' : 'filter 300ms ease, transform 500ms ease' }} transform={`translate(300 170) scale(${cellScale}) translate(-300 -170)`}>
              <rect x="0" y="0" width="600" height="340" fill="url(#onion-grid)"/>
              {Array.from({ length: 12 }, (_, index) => {
                const col = index % 4;
                const row = Math.floor(index / 4);
                const cx = 75 + col * 150;
                const cy = 50 + row * 100;
                const shrink = solution === 'Hypertonic (Salt)' ? 0.69 : 1;
                return <g key={index} transform={`translate(${cx} ${cy})`}>
                  <rect x={-62 * shrink} y={-34 * shrink} width={124 * shrink} height={68 * shrink} rx="17" fill={solution === 'Hypotonic (Water)' ? '#d9f99d' : '#fef3c7'} fillOpacity=".7" stroke="#92400e" strokeWidth="2"/>
                  <ellipse cx={-26 * shrink} cy="2" rx="10" ry="13" fill={prepStep >= 2 ? '#be123c' : '#7c3aed'} opacity=".9"/>
                  <ellipse cx="18" cy="0" rx={solution === 'Hypertonic (Salt)' ? 25 : 43} ry={solution === 'Hypertonic (Salt)' ? 20 : 29} fill="#fef9c3" fillOpacity=".75" stroke="#eab308" strokeWidth="1.5"/>
                  {showLabels && index === 5 && <g fontSize="12" fontWeight="700" fill="#1e293b" stroke="white" strokeWidth="3" paintOrder="stroke"><text x="53" y="-30">Cell Wall</text><text x="-72" y="-50">Nucleus</text><text x="-70" y="38">Cytoplasm</text><text x="27" y="52">Vacuole</text></g>}
                </g>;
              })}
            </g>
            {prepStep < 3 && <g><rect x="155" y="135" width="290" height="70" rx="14" fill="#0f172a" fillOpacity=".82"/><text x="300" y="165" textAnchor="middle" fontSize="16" fontWeight="700" fill="white">{PREPARATION[prepStep]}</text><text x="300" y="189" textAnchor="middle" fontSize="12" fill="#cbd5e1">Use the preparation steps above</text></g>}
          </svg>
        </div>
        <aside className="space-y-3.5 rounded-2xl border border-slate-200 dark:border-white/10 p-4 bg-slate-50/70 dark:bg-slate-900/60">
          <div className="grid grid-cols-1 gap-3">
            <label className="text-xs sm:text-sm font-semibold">Coarse Focus <span className="font-mono-data text-emerald-700 dark:text-emerald-300">{coarseFocus}%</span><input className="mt-1 block w-full accent-emerald-500" type="range" min="0" max="100" value={coarseFocus} onChange={(event) => { setCoarseFocus(Number(event.target.value)); setLogged(false); }} aria-label="Coarse focus"/></label>
            <label className="text-xs sm:text-sm font-semibold">Fine Focus <span className="font-mono-data text-emerald-700 dark:text-emerald-300">{fineFocus}%</span><input className="mt-1 block w-full accent-emerald-500" type="range" min="0" max="100" value={fineFocus} onChange={(event) => { setFineFocus(Number(event.target.value)); setLogged(false); }} aria-label="Fine focus"/></label>
          </div>
          <div><h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Objective lens</h3><div className="flex gap-2">{['10x', '40x'].map((value) => <button key={value} type="button" aria-pressed={objective === value} onClick={() => { setObjective(value); setLogged(false); }} className={`flex-1 rounded-xl border px-3 py-2 text-sm font-semibold ${objective === value ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-200 dark:border-white/10 bg-white dark:bg-slate-800 hover:bg-slate-50'}`}>{value}</button>)}</div></div>
          <div><button type="button" role="switch" aria-checked={showLabels} onClick={() => setShowLabels((value) => !value)} className={`w-full rounded-xl px-3 py-2 text-xs font-semibold ${showLabels ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>{showLabels ? 'Cell Labels: ON' : 'Cell Labels: OFF'}</button><p className="mt-1.5 text-[11px] leading-4 text-slate-500 dark:text-slate-400">{LABELS.join(' · ')}</p></div>
          <label className="block text-xs sm:text-sm font-bold">Osmosis solution<select value={solution} onChange={(event) => { setSolution(event.target.value); setLogged(false); }} className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-medium"><option>Isotonic</option><option>Hypotonic (Water)</option><option>Hypertonic (Salt)</option></select></label>
          <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-white/10 p-3 text-xs"><p className="font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Observed state</p><p className="mt-1 font-bold text-sm text-emerald-800 dark:text-emerald-300">{cellState}</p><p className="mt-1 text-slate-600 dark:text-slate-300">{solution === 'Hypotonic (Water)' ? 'Water enters the cell; the vacuole expands.' : solution === 'Hypertonic (Salt)' ? 'Water leaves the cell; the membrane pulls from the wall.' : 'Water moves both ways with no net change.'}</p></div>
          <div className="flex gap-2">
            <button type="button" onClick={logReading} className="flex-1 rounded-xl bg-emerald-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">{logged ? 'Log Reading Again' : 'Log Reading'}</button>
            <button type="button" onClick={resetLocal} className="rounded-xl border border-slate-300 dark:border-white/15 px-3 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800">Reset</button>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default MicroscopeSimulation;
