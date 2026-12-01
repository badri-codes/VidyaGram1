import { useMemo, useState } from 'react';

export default function OhmsLawSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const [voltage, setVoltage] = useState(6);
  const [resistance, setResistance] = useState(20);
  const [isOn, setIsOn] = useState(false);
  const [mode, setMode] = useState('Single');
  const [points, setPoints] = useState([]);
  const effectiveResistance = mode === 'Series' ? resistance * 2 : mode === 'Parallel' ? resistance / 2 : resistance;
  const measuredCurrent = isOn ? voltage / effectiveResistance : 0;
  const graphPoints = useMemo(() => points.map((point) => `${38 + (point.current / 1.2) * 258},${137 - (point.voltage / 12) * 112}`).join(' '), [points]);

  const logReading = () => {
    if (!isOn) return;
    const reading = { voltage, current: measuredCurrent, resistance: effectiveResistance };
    setPoints((currentPoints) => [...currentPoints, reading]);
    onLogObservation?.(reading);
    onStepComplete?.();
  };

  const resetLocal = () => {
    setVoltage(6);
    setResistance(20);
    setIsOn(false);
    setMode('Single');
    setPoints([]);
  };

  const stageMarkup = (
    <div className="space-y-4">
      <div className={`rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200/80 dark:border-white/10 p-3 sm:p-5 flex flex-col justify-between ${isFullScale ? 'min-h-[340px] lg:min-h-[430px]' : 'min-h-[340px] lg:min-h-[420px]'}`}>
        <svg viewBox="0 0 380 210" role="img" aria-label={`Circuit ${isOn ? 'on' : 'off'}, current ${measuredCurrent.toFixed(2)} amperes`} className="w-full h-full max-h-[360px]">
          <path d="M65 45 H305 V165 H65 Z" fill="none" stroke="#64748b" strokeWidth="4" />
          <path d="M65 45 H114 M153 45 H305" stroke="#64748b" strokeWidth="4" />
          <path d="M114 34 V56 M126 27 V63" stroke="#94a3b8" strokeWidth="4" />
          <circle cx="185" cy="45" r="25" fill="white" stroke="#475569" strokeWidth="3" /><text x="185" y="51" textAnchor="middle" fontSize="17" fontWeight="700" fill="#334155">A</text>
          <circle cx="305" cy="105" r="25" fill="white" stroke="#475569" strokeWidth="3" /><text x="305" y="111" textAnchor="middle" fontSize="17" fontWeight="700" fill="#334155">V</text>
          <path d="M305 130 V165 H65 V45" fill="none" stroke="#64748b" strokeWidth="4" />
          <path d="M225 165 l10 -9 10 18 10 -18 10 18 10 -9" fill="none" stroke="#94a3b8" strokeWidth="3" />
          <text x="250" y="199" textAnchor="middle" fontSize="11" fill="#64748b">{mode} · {effectiveResistance.toFixed(1)} Ω</text>
          <text x="52" y="108" textAnchor="middle" fontSize="11" fill="#64748b">Source</text>
          <text x="185" y="80" textAnchor="middle" fontSize="12" fontFamily="monospace" fill="#6366f1">{measuredCurrent.toFixed(2)} A</text>
          <text x="340" y="110" textAnchor="middle" fontSize="12" fontFamily="monospace" fill="#6366f1">{isOn ? voltage.toFixed(1) : '0.0'} V</text>
          {isOn && !lowDataMode && Array.from({ length: 7 }, (_, index) => <circle key={index} r="3.5" fill="#f59e0b"><animateMotion dur={`${Math.max(1, 3 / (measuredCurrent || 1))}s`} repeatCount="indefinite" begin={`${index * -0.35}s`} path="M65 45 H305 V165 H65 Z" /></circle>)}
          {isOn && lowDataMode && [0, 1, 2, 3].map((index) => <circle key={index} cx={65 + index * 24} cy="45" r="3.5" fill="#f59e0b" />)}
        </svg>
        <div className="flex flex-wrap justify-center gap-3 text-sm pt-2">
          <span className="rounded-xl bg-white dark:bg-slate-800 px-3.5 py-2 shadow-sm border border-slate-200/70 dark:border-white/10">Ammeter <strong className="font-mono-data">{measuredCurrent.toFixed(2)} A</strong></span>
          <span className="rounded-xl bg-white dark:bg-slate-800 px-3.5 py-2 shadow-sm border border-slate-200/70 dark:border-white/10">Voltmeter <strong className="font-mono-data">{isOn ? voltage.toFixed(1) : '0.0'} V</strong></span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/70 p-3 sm:p-4">
        <div className="mb-1 flex items-center justify-between"><h3 className="font-bold text-sm">V vs I readings</h3><span className="font-mono-data text-xs text-slate-500 dark:text-slate-400">R = V/I</span></div>
        <svg viewBox="0 0 320 170" role="img" aria-label="Voltage versus current graph" className="w-full max-h-[210px]">
          <path d="M38 12 V137 H300" fill="none" stroke="#64748b" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4].map((tick) => <g key={tick}><path d={`M38 ${137 - tick * 28} H298`} stroke="#94a3b8" strokeOpacity="0.28" /><text x="30" y={141 - tick * 28} textAnchor="end" fontSize="9" fill="#94a3b8">{tick * 3}</text></g>)}
          {[0, 1, 2, 3, 4].map((tick) => <text key={tick} x={38 + tick * 64} y="152" textAnchor="middle" fontSize="9" fill="#94a3b8">{(tick * 0.3).toFixed(1)}</text>)}
          <text x="168" y="166" textAnchor="middle" fontSize="10" fill="#94a3b8">Current (A)</text><text x="11" y="78" textAnchor="middle" fontSize="10" fill="#94a3b8" transform="rotate(-90 11 78)">Voltage (V)</text>
          {points.length > 1 && <polyline points={graphPoints} fill="none" stroke="#6366f1" strokeWidth="2.5" />}
          {points.map((point, index) => <circle key={`${point.voltage}-${index}`} cx={38 + (point.current / 1.2) * 258} cy={137 - (point.voltage / 12) * 112} r="4" fill="#6366f1" />)}
        </svg>
      </div>
    </div>
  );

  const controlsMarkup = (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">Circuit Controls</span>
        <button type="button" onClick={() => setIsOn((on) => !on)} aria-pressed={isOn} className={`rounded-full px-4 py-2 text-xs font-bold text-white ${isOn ? 'bg-[#0F766E] hover:bg-[#0D5F59]' : 'bg-slate-600 hover:bg-slate-700'}`}>{isOn ? '● Power ON' : '○ Power OFF'}</button>
      </div>

      <label className="block text-sm font-semibold">Circuit mode
        <select value={mode} onChange={(event) => setMode(event.target.value)} className="mt-1.5 block w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-800 px-3 py-2.5 font-normal">
          {['Single', 'Series', 'Parallel'].map((value) => <option key={value}>{value}</option>)}
        </select>
      </label>

      <label className="block text-sm font-semibold">Voltage <span className="font-mono-data text-indigo-700 dark:text-indigo-300">{voltage.toFixed(1)} V</span>
        <input type="range" min="1.5" max="12" step="0.5" value={voltage} onChange={(event) => setVoltage(Number(event.target.value))} className="mt-2 block w-full accent-indigo-600" />
        <span className="flex justify-between text-xs font-normal text-slate-500 dark:text-slate-400"><span>1.5 V</span><span>12 V</span></span>
      </label>

      <label className="block text-sm font-semibold">Resistance <span className="font-mono-data text-indigo-700 dark:text-indigo-300">{resistance} Ω</span>
        <input type="range" min="5" max="50" step="1" value={resistance} onChange={(event) => setResistance(Number(event.target.value))} className="mt-2 block w-full accent-indigo-600" />
        <span className="flex justify-between text-xs font-normal text-slate-500 dark:text-slate-400"><span>5 Ω</span><span>50 Ω</span></span>
      </label>

      <p className="text-xs text-slate-600 dark:text-slate-300">Calculated R: <strong className="font-mono-data">{isOn ? (voltage / measuredCurrent).toFixed(1) : '—'} Ω</strong> (effective {effectiveResistance.toFixed(1)} Ω)</p>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={logReading} disabled={!isOn} className="flex-1 rounded-xl bg-indigo-700 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-45">Log Reading</button>
        <button type="button" onClick={resetLocal} className="rounded-xl border border-slate-300 dark:border-white/15 px-3.5 py-3 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800">Reset</button>
      </div>
    </div>
  );

  return (
    <section className={`w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141D2E] p-4 text-slate-800 dark:text-slate-100 shadow-sm sm:p-6 ${isFullScale ? 'h-full flex flex-col' : ''}`} aria-label="Ohm's law simulation">
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">Physics · Virtual lab</p><h2 className="mt-1 text-xl font-bold">Ohm’s Law &amp; Circuits</h2></div>
        <span className="font-mono-data rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 text-xs font-semibold text-indigo-800 dark:text-indigo-200">{points.length} logged</span>
      </header>

      {isFullScale ? (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2.2fr)_minmax(290px,1fr)] gap-5 items-start flex-1">
          {stageMarkup}
          <aside className="rounded-2xl border border-slate-200 dark:border-white/10 p-4 bg-slate-50/70 dark:bg-slate-900/50">{controlsMarkup}</aside>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,1fr)] items-start">
          {stageMarkup}
          <aside className="rounded-2xl border border-slate-200 dark:border-white/10 p-4 bg-slate-50/70 dark:bg-slate-900/50">{controlsMarkup}</aside>
        </div>
      )}
    </section>
  );
}
