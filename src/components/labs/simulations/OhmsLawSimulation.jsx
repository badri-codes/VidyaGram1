import { useMemo, useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';

export default function OhmsLawSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [voltage, setVoltage] = useState(6);
  const [resistance, setResistance] = useState(20);
  const [isOn, setIsOn] = useState(false);
  const [mode, setMode] = useState('Single');
  const [points, setPoints] = useState([]);

  const effectiveResistance = mode === 'Series' ? resistance * 2 : mode === 'Parallel' ? resistance / 2 : resistance;
  const measuredCurrent = isOn ? voltage / effectiveResistance : 0;
  const power = isOn ? voltage * measuredCurrent : 0;
  const ammeterNeedleAngle = -60 + Math.min(1, measuredCurrent / 1.2) * 120;
  const voltmeterNeedleAngle = -60 + (isOn ? Math.min(1, voltage / 12) * 120 : 0);
  const chargeDur = Math.max(0.7, 3.2 / Math.max(0.15, measuredCurrent));
  const resistorGlow = isOn ? Math.min(0.85, power / 12) : 0;

  const graphPoints = useMemo(
    () => points.map((point) => `${38 + Math.min(1, point.current / 1.2) * 258},${137 - Math.min(1, point.voltage / 12) * 112}`).join(' '),
    [points]
  );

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
      <div className={`rounded-xl border border-[var(--vg-border-hairline)] bg-slate-50 dark:bg-slate-900 p-3 sm:p-5 flex flex-col justify-between ${isFullScale ? 'min-h-[340px] lg:min-h-[430px]' : 'min-h-[300px]'}`}>
        <svg viewBox="0 0 380 218" role="img" aria-label={`Circuit ${isOn ? 'on' : 'off'}, current ${measuredCurrent.toFixed(2)} amperes`} className="h-auto w-full max-w-full max-h-[360px]">
          {/* Circuit loop wires */}
          <path d="M62 52 H310 V170 H62 Z" fill="none" stroke={isOn ? '#334155' : '#94a3b8'} strokeWidth="4" strokeLinejoin="round" />

          {/* Animated charge dots scaled to current I */}
          {isOn && !shouldReduceMotion && Array.from({ length: 8 }, (_, index) => (
            <circle key={index} r="3.8" fill="#0A84FF">
              <animateMotion
                dur={`${chargeDur.toFixed(2)}s`}
                repeatCount="indefinite"
                begin={`${(-index * chargeDur) / 8}s`}
                path="M62 52 H310 V170 H62 Z"
              />
            </circle>
          ))}

          {/* Battery */}
          <rect x="44" y="92" width="36" height="36" rx="6" fill="#f8fafc" />
          <line x1="50" y1="103" x2="74" y2="103" stroke="#0f172a" strokeWidth="3.5" />
          <line x1="56" y1="115" x2="68" y2="115" stroke="#0f172a" strokeWidth="5.5" />
          <text x="30" y="114" textAnchor="end" fontSize="11" fontWeight="700" fill="#475569">{voltage}V</text>

          {/* Analog Ammeter dial with smooth needle sweep */}
          <g transform="translate(186 52)">
            <circle cx="0" cy="0" r="28" fill="white" stroke="#334155" strokeWidth="3" />
            <path d="M-18 8 A20 20 0 0 1 18 8" fill="none" stroke="#cbd5e1" strokeWidth="3" />
            <g style={{ transform: `rotate(${ammeterNeedleAngle}deg)`, transformOrigin: '0px 8px', transition: shouldReduceMotion ? 'none' : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
              <line x1="0" y1="8" x2="0" y2="-16" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" />
            </g>
            <circle cx="0" cy="8" r="3" fill="#0f172a" />
            <text x="0" y="21" textAnchor="middle" fontSize="9" fontWeight="700" fill="#334155">A</text>
          </g>
          <text x="186" y="94" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="monospace" fill="#0A84FF">{measuredCurrent.toFixed(2)} A</text>

          {/* Analog Voltmeter dial with smooth needle sweep */}
          <g transform="translate(310 111)">
            <circle cx="0" cy="0" r="28" fill="white" stroke="#334155" strokeWidth="3" />
            <path d="M-18 8 A20 20 0 0 1 18 8" fill="none" stroke="#cbd5e1" strokeWidth="3" />
            <g style={{ transform: `rotate(${voltmeterNeedleAngle}deg)`, transformOrigin: '0px 8px', transition: shouldReduceMotion ? 'none' : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
              <line x1="0" y1="8" x2="0" y2="-16" stroke="#0A84FF" strokeWidth="2.5" strokeLinecap="round" />
            </g>
            <circle cx="0" cy="8" r="3" fill="#0f172a" />
            <text x="0" y="21" textAnchor="middle" fontSize="9" fontWeight="700" fill="#334155">V</text>
          </g>
          <text x="348" y="114" textAnchor="start" fontSize="10" fontWeight="700" fontFamily="monospace" fill="#0A84FF">{isOn ? voltage.toFixed(0) : '0'}V</text>

          {/* Resistor with subtle warm glow proportional to power */}
          <g>
            <rect x="148" y="152" width="76" height="36" rx="14" fill="#f59e0b" opacity={resistorGlow} style={{ transition: shouldReduceMotion ? 'none' : 'opacity 350ms ease' }} />
            <rect x="152" y="158" width="68" height="24" rx="5" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
            <path d="M158 170 l7 -7 7 14 7 -14 7 14 7 -14 7 7 6 0" fill="none" stroke="#92400e" strokeWidth="2.5" strokeLinejoin="round" />
            <text x="186" y="204" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">
              {mode} · {effectiveResistance.toFixed(1)} Ω · {power.toFixed(2)} W
            </text>
          </g>
        </svg>

        <div className="flex flex-wrap justify-center gap-3 text-xs sm:text-sm pt-2">
          <span className="rounded-xl bg-[var(--vg-surface)] px-3.5 py-2 border border-[var(--vg-border-hairline)]">
            Ammeter <strong className="font-mono-data">{measuredCurrent.toFixed(2)} A</strong>
          </span>
          <span className="rounded-xl bg-[var(--vg-surface)] px-3.5 py-2 border border-[var(--vg-border-hairline)]">
            Voltmeter <strong className="font-mono-data">{isOn ? voltage.toFixed(1) : '0.0'} V</strong>
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] p-3 sm:p-4">
        <div className="mb-1 flex items-center justify-between">
          <h3 className="font-bold text-sm">V vs I Graph</h3>
          <span className="font-mono-data text-xs text-[var(--vg-ink-secondary)]">R = V / I</span>
        </div>
        <svg viewBox="0 0 320 170" role="img" aria-label="Voltage versus current graph" className="w-full max-h-[210px]">
          <path d="M38 12 V137 H300" fill="none" stroke="#64748b" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4].map((tick) => (
            <g key={tick}>
              <path d={`M38 ${137 - tick * 28} H298`} stroke="#94a3b8" strokeOpacity="0.28" />
              <text x="30" y={141 - tick * 28} textAnchor="end" fontSize="9" fill="#94a3b8">{tick * 3}</text>
              <text x={38 + tick * 64} y="152" textAnchor="middle" fontSize="9" fill="#94a3b8">{(tick * 0.3).toFixed(1)}</text>
            </g>
          ))}
          <text x="168" y="166" textAnchor="middle" fontSize="10" fill="#94a3b8">Current (A)</text>
          <text x="11" y="78" textAnchor="middle" fontSize="10" fill="#94a3b8" transform="rotate(-90 11 78)">Voltage (V)</text>
          {points.length > 1 && <polyline points={graphPoints} fill="none" stroke="#0A84FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
          {points.map((point, index) => (
            <circle
              key={`${point.voltage}-${index}`}
              cx={38 + Math.min(1, point.current / 1.2) * 258}
              cy={137 - Math.min(1, point.voltage / 12) * 112}
              r="4.5"
              fill="#0A84FF"
              stroke="white"
              strokeWidth="1.5"
            />
          ))}
        </svg>
      </div>
    </div>
  );

  const controlsMarkup = (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--vg-accent-ink)]">Circuit Controls</span>
        <button
          type="button"
          onClick={() => setIsOn((on) => !on)}
          aria-pressed={isOn}
          className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-bold text-white transition-colors ${isOn ? 'bg-[#0F766E]' : 'bg-slate-600'}`}
        >
          {isOn ? '● Power ON' : '○ Power OFF'}
        </button>
      </div>

      <label className="block text-sm font-semibold">
        Circuit mode
        <select value={mode} onChange={(event) => setMode(event.target.value)} className="mt-1.5 min-h-[44px] block w-full rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] px-3 font-normal text-[var(--vg-ink-primary)]">
          {['Single', 'Series', 'Parallel'].map((value) => <option key={value}>{value}</option>)}
        </select>
      </label>

      <label className="block text-sm font-semibold">
        Voltage <span className="font-mono-data text-[var(--vg-accent-ink)]">{voltage.toFixed(1)} V</span>
        <input type="range" min="1.5" max="12" step="0.5" value={voltage} onChange={(event) => setVoltage(Number(event.target.value))} className="mt-2 block w-full accent-blue-600" />
        <span className="flex justify-between text-xs font-normal text-[var(--vg-ink-secondary)]"><span>1.5 V</span><span>12 V</span></span>
      </label>

      <label className="block text-sm font-semibold">
        Resistance <span className="font-mono-data text-[var(--vg-accent-ink)]">{resistance} Ω</span>
        <input type="range" min="5" max="50" step="1" value={resistance} onChange={(event) => setResistance(Number(event.target.value))} className="mt-2 block w-full accent-blue-600" />
        <span className="flex justify-between text-xs font-normal text-[var(--vg-ink-secondary)]"><span>5 Ω</span><span>50 Ω</span></span>
      </label>

      <p className="text-xs text-[var(--vg-ink-secondary)]">
        Calculated R: <strong className="font-mono-data">{isOn ? (voltage / measuredCurrent).toFixed(1) : '—'} Ω</strong> (effective {effectiveResistance.toFixed(1)} Ω)
      </p>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={logReading} disabled={!isOn} className="flex-1 min-h-[44px] rounded-xl bg-[#007AFF] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45">
          Log Reading
        </button>
        <button type="button" onClick={resetLocal} className="min-h-[44px] rounded-xl border border-[var(--vg-border-hairline)] px-3.5 py-2.5 text-sm font-semibold hover:bg-[var(--vg-surface-elevated)]">
          Reset
        </button>
      </div>
    </div>
  );

  return (
    <section
      className={`w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] p-4 text-[var(--vg-ink-primary)] sm:p-6 ${isFullScale ? 'h-full flex flex-col' : ''}`}
      aria-label="Ohm's law simulation"
    >
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--vg-accent-ink)]">Physics · Virtual lab</p>
          <h2 className="mt-1 text-xl font-bold">Ohm’s Law &amp; Circuits</h2>
        </div>
        <span className="font-mono-data rounded-full bg-[var(--vg-accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--vg-accent-ink)]">
          {points.length} logged
        </span>
      </header>

      <div className={`grid gap-5 items-start flex-1 ${isFullScale ? 'grid-cols-1 lg:grid-cols-[minmax(0,2.2fr)_minmax(290px,1fr)]' : 'lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,1fr)]'}`}>
        {stageMarkup}
        <aside className="rounded-xl border border-[var(--vg-border-hairline)] p-4">{controlsMarkup}</aside>
      </div>
    </section>
  );
}
