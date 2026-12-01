import { useState } from 'react';

const SAMPLES = [
  { sample: 'Lemon Juice', ph: 2.2, color: '#ef4444' },
  { sample: 'Dilute HCl', ph: 1.2, color: '#dc2626' },
  { sample: 'Distilled Water', ph: 7, color: '#22c55e' },
  { sample: 'Baking Soda', ph: 8.5, color: '#84cc16' },
  { sample: 'Soap Solution', ph: 10, color: '#3b82f6' },
  { sample: 'Dilute NaOH', ph: 13, color: '#7c3aed' },
];

const natureFor = (ph) => (ph < 7 ? 'Acidic' : ph > 7 ? 'Basic' : 'Neutral');

export default function PhScaleSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const [sampleIndex, setSampleIndex] = useState(0);
  const [dispensed, setDispensed] = useState(false);
  const [logged, setLogged] = useState(false);
  const selected = SAMPLES[sampleIndex];
  const markerX = 26 + (selected.ph / 14) * 308;

  const chooseSample = (index) => {
    setSampleIndex(index);
    setDispensed(false);
    setLogged(false);
  };

  const dispense = () => {
    setDispensed(true);
    setLogged(false);
  };

  const resetLocal = () => {
    setSampleIndex(0);
    setDispensed(false);
    setLogged(false);
  };

  const logReading = () => {
    if (!dispensed || logged) return;
    onLogObservation?.({ sample: selected.sample, ph: selected.ph, nature: natureFor(selected.ph) });
    onStepComplete?.();
    setLogged(true);
  };

  const stageMarkup = (
    <div className="space-y-4 flex flex-col justify-between">
      <div className={`rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200/80 dark:border-white/10 p-3 sm:p-5 flex flex-col justify-center ${isFullScale ? 'min-h-[340px] lg:min-h-[430px]' : 'min-h-[340px] lg:min-h-[420px]'}`}>
        <svg viewBox="0 0 360 195" role="img" aria-label={`Dropper adds ${selected.sample} to universal indicator paper`} className="mx-auto block w-full h-full max-h-[420px]">
          <defs>
            <linearGradient id="ph-spectrum" x1="0" x2="1">
              <stop offset="0%" stopColor="#dc2626" /><stop offset="18%" stopColor="#f97316" /><stop offset="36%" stopColor="#eab308" /><stop offset="50%" stopColor="#22c55e" /><stop offset="66%" stopColor="#06b6d4" /><stop offset="82%" stopColor="#3b82f6" /><stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
          </defs>
          <rect x="118" y="133" width="155" height="27" rx="7" fill="#e2e8f0" stroke="#94a3b8" />
          <rect x="126" y="139" width="139" height="15" rx="4" fill={dispensed ? selected.color : '#fef3c7'} style={{ transition: lowDataMode ? 'none' : 'fill 700ms ease' }} />
          <text x="195" y="179" textAnchor="middle" fontSize="11" fill="#64748b">Universal indicator paper</text>
          <g transform="translate(78 20) rotate(23 16 54)">
            <rect x="7" y="16" width="19" height="91" rx="9" fill="#dbeafe" stroke="#3b82f6" strokeWidth="2" />
            <rect x="7" y="16" width="19" height="20" rx="7" fill="#60a5fa" />
            <path d="M16 107 C7 120 10 127 16 128 C22 127 25 120 16 107Z" fill={selected.color} opacity={dispensed ? 0 : 1}>
              {!lowDataMode && <animate attributeName="cy" from="0" to="55" dur=".65s" fill="freeze" begin={dispensed ? '0s' : 'indefinite'} />}
            </path>
          </g>
          {dispensed && <circle cx="198" cy="136" r="6" fill={selected.color} opacity=".65">{!lowDataMode && <animate attributeName="r" values="2;8;4" dur=".55s" />}</circle>}
          <text x="18" y="29" fontSize="11" fill="#64748b">Sample dropper</text>
        </svg>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/70 p-3 sm:p-4">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300"><span>Acidic</span><span>Neutral</span><span>Basic</span></div>
        <svg viewBox="0 0 360 72" role="img" aria-label={`pH color scale from 0 to 14, current pH ${selected.ph}`} className="mt-1 w-full">
          <rect x="18" y="12" width="324" height="22" rx="11" fill="url(#ph-spectrum)" />
          <path d={`M${markerX} 7 l-6 -7 h12Z`} fill="currentColor" />
          <circle cx={markerX} cy="23" r="5" fill="white" stroke="#0f172a" strokeWidth="2" />
          {Array.from({ length: 15 }, (_, value) => <text key={value} x={26 + (value / 14) * 308} y="55" textAnchor="middle" fontSize="9" fill="#94a3b8">{value}</text>)}
          <text x="180" y="69" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">{dispensed ? `pH ${selected.ph.toFixed(1)} · ${natureFor(selected.ph)}` : '0 — pH — 14'}</text>
        </svg>
      </div>
    </div>
  );

  const controlsMarkup = (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/70 p-3.5 space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-emerald-300">Live Readout</div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-white/10">
            <span className="text-slate-500 block">Sample</span>
            <strong className="font-bold text-sm">{selected.sample}</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-white/10">
            <span className="text-slate-500 block">pH &amp; Nature</span>
            <strong className="font-mono-data font-bold text-sm">{dispensed ? `${selected.ph.toFixed(1)} · ${natureFor(selected.ph)}` : 'Pending drop'}</strong>
          </div>
        </div>
      </div>

      <div>
        <div className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Choose Sample</div>
        <div className={`grid gap-2 ${isFullScale ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
          {SAMPLES.map((item, index) => (
            <button key={item.sample} type="button" onClick={() => chooseSample(index)} aria-pressed={index === sampleIndex} className={`rounded-xl border px-3 py-2.5 text-left text-xs sm:text-sm transition-colors ${index === sampleIndex ? 'border-teal-600 bg-teal-50 font-semibold text-teal-900 dark:bg-emerald-950/60 dark:text-emerald-200' : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
              <span className="block truncate">{item.sample}</span>
              <span className="font-mono-data text-[11px] text-slate-500 dark:text-slate-400">pH {item.ph.toFixed(1)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={dispense} className="flex-1 min-w-[120px] rounded-xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700">Dispense drop</button>
        <button type="button" onClick={logReading} disabled={!dispensed || logged} className="flex-1 min-w-[120px] rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-45">{logged ? 'Reading logged' : 'Log Reading'}</button>
        <button type="button" onClick={resetLocal} className="rounded-xl border border-slate-300 dark:border-white/15 px-3.5 py-3 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800">Reset</button>
      </div>
    </div>
  );

  return (
    <section className={`w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141D2E] p-4 text-slate-800 dark:text-slate-100 shadow-sm sm:p-6 ${isFullScale ? 'h-full flex flex-col' : ''}`} aria-label="pH scale simulation">
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-emerald-300">Chemistry · Virtual lab</p>
          <h2 className="mt-1 text-xl font-bold">pH Scale &amp; Indicator</h2>
        </div>
        <span className="rounded-full bg-teal-50 dark:bg-emerald-950/60 px-3 py-1 text-xs font-semibold text-teal-800 dark:text-emerald-200">{selected.sample}</span>
      </header>

      {isFullScale ? (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2.2fr)_minmax(290px,1fr)] gap-5 items-start flex-1">
          {stageMarkup}
          <aside className="rounded-2xl border border-slate-200 dark:border-white/10 p-4 bg-slate-50/70 dark:bg-slate-900/50">{controlsMarkup}</aside>
        </div>
      ) : (
        <div className="space-y-4">
          {stageMarkup}
          {controlsMarkup}
        </div>
      )}
    </section>
  );
}
