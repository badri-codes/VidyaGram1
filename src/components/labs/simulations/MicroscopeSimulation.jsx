import { useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';

const PREPARATION = ['Place Onion Peel', 'Add Safranin Stain', 'Lower Coverslip'];
const LABELS = ['Cell Wall', 'Nucleus', 'Cytoplasm', 'Vacuole'];

export function MicroscopeSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [prepStep, setPrepStep] = useState(0);
  const [objective, setObjective] = useState('10x');
  const [coarseFocus, setCoarseFocus] = useState(45);
  const [fineFocus, setFineFocus] = useState(65);
  const [showLabels, setShowLabels] = useState(true);
  const [solution, setSolution] = useState('Isotonic');
  const [logged, setLogged] = useState(false);

  const focusClarity = Math.round(coarseFocus * 0.55 + fineFocus * 0.45);
  const blur = (100 - focusClarity) * (objective === '40x' ? 0.07 : 0.045);
  const zoomScale = objective === '40x' ? 1.24 : 1;
  const cellState = solution === 'Hypotonic (Water)' ? 'Turgid' : solution === 'Hypertonic (Salt)' ? 'Plasmolysed' : 'Flaccid';
  const cellShrink = solution === 'Hypotonic (Water)' ? 1.06 : solution === 'Hypertonic (Salt)' ? 0.68 : 0.94;
  const vacuoleRx = solution === 'Hypotonic (Water)' ? 48 : solution === 'Hypertonic (Salt)' ? 22 : 38;
  const vacuoleRy = solution === 'Hypotonic (Water)' ? 30 : solution === 'Hypertonic (Salt)' ? 17 : 25;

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
    <section
      className={`w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] p-4 text-[var(--vg-ink-primary)] sm:p-6 ${isFullScale ? 'h-full flex flex-col' : ''}`}
      aria-label="Microscope simulation"
    >
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Biology · Class 9</p>
          <h2 className="mt-1 text-xl font-bold">Onion Peel &amp; Osmosis</h2>
        </div>
        <span className="rounded-full bg-emerald-100 dark:bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-900 dark:text-emerald-200 font-mono-data">
          {objective} · {cellState}
        </span>
      </header>

      <div className="mb-4 grid gap-2 sm:grid-cols-3" aria-label="Wet mount preparation">
        {PREPARATION.map((step, index) => (
          <button
            key={step}
            type="button"
            onClick={() => prep(index)}
            disabled={index !== prepStep}
            aria-current={index === prepStep ? 'step' : undefined}
            className={`min-h-[48px] rounded-xl border px-3 py-2 text-left text-xs sm:text-sm font-semibold disabled:cursor-default transition-colors ${
              index < prepStep
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200'
                : index === prepStep
                  ? 'border-[#0F766E] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]'
                  : 'border-[var(--vg-border-hairline)] bg-[var(--vg-surface-elevated)] text-[var(--vg-ink-secondary)] opacity-65'
            }`}
          >
            <span className="mb-0.5 block text-[10px] uppercase tracking-wide">
              {index + 1}. {index < prepStep ? 'Done' : index === prepStep ? 'Tap now' : 'Waiting'}
            </span>
            {step}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2.2fr)_minmax(280px,1fr)] items-start flex-1">
        <div className={`rounded-2xl bg-black p-3 sm:p-4 flex flex-col justify-between ${isFullScale ? 'min-h-[340px] lg:min-h-[460px]' : 'min-h-[320px]'}`}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-white">
            <span>{prepStep === 3 ? 'Wet mount ready' : 'Complete slide steps above'}</span>
            <span className="font-mono-data rounded-full bg-white/15 px-2.5 py-1">
              {objective} · Clarity {focusClarity}%
            </span>
          </div>

          <svg
            viewBox="0 0 600 340"
            role="img"
            aria-label={`${cellState} onion epidermal cells at ${objective} magnification`}
            className="block h-auto w-full max-w-full rounded-xl bg-[#f0d9a8]"
          >
            <defs>
              <pattern id="onion-grid" width="150" height="100" patternUnits="userSpaceOnUse">
                <rect x="3" y="3" width="144" height="94" rx="13" fill="#f8ebc9" stroke="#a16207" strokeWidth="4" />
                <path d="M14 17 Q75 10 137 18 M18 82 Q75 91 132 82" fill="none" stroke="#d6aa5c" strokeWidth="2" />
              </pattern>
            </defs>

            {/* Smooth lens turret zoom & blur-to-sharp optical sweep */}
            <g
              style={{
                filter: `blur(${blur}px)`,
                transformOrigin: '300px 170px',
                transform: `scale(${zoomScale})`,
                transition: shouldReduceMotion ? 'none' : 'filter 320ms ease, transform 550ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <rect x="0" y="0" width="600" height="340" fill="url(#onion-grid)" />
              {Array.from({ length: 12 }, (_, index) => {
                const col = index % 4;
                const row = Math.floor(index / 4);
                const cx = 75 + col * 150;
                const cy = 50 + row * 100;
                return (
                  <g key={index} transform={`translate(${cx} ${cy})`}>
                    {/* Cytoplasm / plasma membrane with osmosis contraction/expansion */}
                    <rect
                      x={-62 * cellShrink}
                      y={-34 * cellShrink}
                      width={124 * cellShrink}
                      height={68 * cellShrink}
                      rx="17"
                      fill={solution === 'Hypotonic (Water)' ? '#d9f99d' : '#fef3c7'}
                      fillOpacity="0.72"
                      stroke="#92400e"
                      strokeWidth="2"
                      className={!shouldReduceMotion ? 'vg-field-pulse' : ''}
                      style={{
                        transition: shouldReduceMotion ? 'none' : 'x 650ms ease, y 650ms ease, width 650ms ease, height 650ms ease, fill 500ms ease',
                      }}
                    />
                    {/* Nucleus */}
                    <ellipse
                      cx={-26 * cellShrink}
                      cy="2"
                      rx="9.5"
                      ry="12"
                      fill={prepStep >= 2 ? '#be123c' : '#0A84FF'}
                      opacity="0.9"
                      style={{ transition: shouldReduceMotion ? 'none' : 'cx 650ms ease, fill 450ms ease' }}
                    />
                    {/* Vacuole expanding or contracting smoothly */}
                    <ellipse
                      cx="18"
                      cy="0"
                      rx={vacuoleRx}
                      ry={vacuoleRy}
                      fill="#fef9c3"
                      fillOpacity="0.8"
                      stroke="#eab308"
                      strokeWidth="1.5"
                      style={{ transition: shouldReduceMotion ? 'none' : 'rx 650ms ease, ry 650ms ease' }}
                    />
                    {showLabels && index === 5 && (
                      <g fontSize="11.5" fontWeight="700" fill="#1e293b" stroke="white" strokeWidth="3" paintOrder="stroke">
                        <text x="53" y="-30">Cell Wall</text>
                        <text x="-72" y="-50">Nucleus</text>
                        <text x="-70" y="38">Cytoplasm</text>
                        <text x="27" y="52">Vacuole</text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>

            {prepStep < 3 && (
              <g>
                <rect x="155" y="135" width="290" height="70" rx="14" fill="#000000" fillOpacity="0.82" />
                <text x="300" y="165" textAnchor="middle" fontSize="16" fontWeight="700" fill="white">
                  {PREPARATION[prepStep]}
                </text>
                <text x="300" y="189" textAnchor="middle" fontSize="12" fill="#cbd5e1">
                  Tap the highlighted step above
                </text>
              </g>
            )}
          </svg>
        </div>

        <aside className="space-y-3.5 rounded-xl border border-[var(--vg-border-hairline)] p-4">
          <div className="grid grid-cols-1 gap-3">
            <label className="text-xs sm:text-sm font-semibold">
              Coarse Focus <span className="font-mono-data text-emerald-700 dark:text-emerald-300">{coarseFocus}%</span>
              <input className="mt-1.5 block w-full accent-emerald-500" type="range" min="0" max="100" value={coarseFocus} onChange={(e) => { setCoarseFocus(Number(e.target.value)); setLogged(false); }} aria-label="Coarse focus" />
            </label>
            <label className="text-xs sm:text-sm font-semibold">
              Fine Focus <span className="font-mono-data text-emerald-700 dark:text-emerald-300">{fineFocus}%</span>
              <input className="mt-1.5 block w-full accent-emerald-500" type="range" min="0" max="100" value={fineFocus} onChange={(e) => { setFineFocus(Number(e.target.value)); setLogged(false); }} aria-label="Fine focus" />
            </label>
          </div>

          <div>
            <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-[var(--vg-ink-secondary)]">Objective Lens</h3>
            <div className="flex gap-2">
              {['10x', '40x'].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={objective === value}
                  onClick={() => { setObjective(value); setLogged(false); }}
                  className={`flex-1 min-h-[42px] rounded-xl border px-3 text-sm font-semibold transition-colors ${
                    objective === value
                      ? 'border-[#0F766E] bg-[#0F766E] text-white'
                      : 'border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] hover:bg-[var(--vg-surface-elevated)]'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          <div>
            <button
              type="button"
              role="switch"
              aria-checked={showLabels}
              onClick={() => setShowLabels((value) => !value)}
              className={`w-full min-h-[40px] rounded-xl px-3 text-xs font-semibold transition-colors ${
                showLabels
                  ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200'
                  : 'bg-[var(--vg-surface-elevated)] text-[var(--vg-ink-secondary)]'
              }`}
            >
              {showLabels ? 'Cell Labels: ON' : 'Cell Labels: OFF'}
            </button>
            <p className="mt-1.5 text-[11px] text-[var(--vg-ink-secondary)]">{LABELS.join(' · ')}</p>
          </div>

          <label className="block text-xs sm:text-sm font-bold">
            Osmosis solution
            <select value={solution} onChange={(e) => { setSolution(e.target.value); setLogged(false); }} className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] px-3 text-sm font-medium text-[var(--vg-ink-primary)]">
              <option>Isotonic</option>
              <option>Hypotonic (Water)</option>
              <option>Hypertonic (Salt)</option>
            </select>
          </label>

          <div className="rounded-xl bg-[var(--vg-surface-elevated)] p-3 text-xs">
            <p className="font-semibold uppercase tracking-wide text-[var(--vg-ink-secondary)]">Observed state</p>
            <p className="mt-1 font-bold text-sm text-emerald-700 dark:text-emerald-300">{cellState}</p>
            <p className="mt-0.5 text-[var(--vg-ink-secondary)]">
              {solution === 'Hypotonic (Water)'
                ? 'Water enters the cell; the vacuole expands.'
                : solution === 'Hypertonic (Salt)'
                  ? 'Water leaves the cell; the membrane shrinks away.'
                  : 'Water moves equally in both directions.'}
            </p>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={logReading} className="flex-1 min-h-[44px] rounded-xl bg-[#0F766E] px-3 text-sm font-semibold text-white hover:opacity-90">
              {logged ? 'Log Again' : 'Log Reading'}
            </button>
            <button type="button" onClick={resetLocal} className="min-h-[44px] rounded-xl border border-[var(--vg-border-hairline)] px-3 text-sm font-semibold hover:bg-[var(--vg-surface-elevated)]">
              Reset
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default MicroscopeSimulation;
