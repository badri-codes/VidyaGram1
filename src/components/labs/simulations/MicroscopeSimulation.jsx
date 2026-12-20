import { useMemo, useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';
import { LabMissionBar, LabPresetsRow, LabReadoutStrip } from '../LabInteractiveChrome';
import { LAB_PRESETS } from '../../../data/labMissions';
import { playClick, playDrop } from '../../../utils/labSound';

const PREPARATION = ['Onion Peel', 'Safranin Stain', 'Coverslip'];

export function MicroscopeSimulation({
  onLogObservation,
  onStepComplete,
  lowDataMode = false,
  isFullScale = false,
  soundMuted = false,
  onToggleSound,
}) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [prepStep, setPrepStep] = useState(3); // Ready immediately for exploration; users can tap prep pills too
  const [objective, setObjective] = useState('10x');
  const [coarseFocus, setCoarseFocus] = useState(60);
  const [fineFocus, setFineFocus] = useState(70);
  const [showLabels, setShowLabels] = useState(true);
  const [solution, setSolution] = useState('Isotonic');
  const [logged, setLogged] = useState(false);

  const soundOpts = { muted: soundMuted, lowDataMode };
  const focusClarity = Math.round(coarseFocus * 0.55 + fineFocus * 0.45);
  const blur = (100 - focusClarity) * (objective === '40x' ? 0.07 : 0.045);
  const zoomScale = objective === '40x' ? 1.24 : 1;
  const cellState = solution === 'Hypotonic (Water)' ? 'Turgid' : solution === 'Hypertonic (Salt)' ? 'Plasmolysed' : 'Flaccid';
  const cellShrink = solution === 'Hypotonic (Water)' ? 1.06 : solution === 'Hypertonic (Salt)' ? 0.68 : 0.94;
  const vacuoleRx = solution === 'Hypotonic (Water)' ? 48 : solution === 'Hypertonic (Salt)' ? 22 : 38;
  const vacuoleRy = solution === 'Hypotonic (Water)' ? 30 : solution === 'Hypertonic (Salt)' ? 17 : 25;

  const toggleObjective = () => {
    const next = objective === '10x' ? '40x' : '10x';
    setObjective(next);
    setLogged(false);
    playClick(soundOpts);
  };

  const applyPreset = (vals) => {
    if (vals.objective) setObjective(vals.objective);
    if (vals.focusClarity) { setCoarseFocus(96); setFineFocus(96); }
    if (vals.cellState === 'Plasmolysed') { setSolution('Hypertonic (Salt)'); playDrop(soundOpts); }
    else if (vals.cellState === 'Turgid') { setSolution('Hypotonic (Water)'); playDrop(soundOpts); }
    else playClick(soundOpts);
    setPrepStep(3);
    setLogged(false);
  };

  const logReading = () => {
    onLogObservation?.({ magnification: objective, focusClarity, solution, cellState });
    onStepComplete?.('observe-osmosis');
    setLogged(true);
    playClick(soundOpts);
  };

  const resetLocal = () => {
    setPrepStep(3);
    setObjective('10x');
    setCoarseFocus(60);
    setFineFocus(70);
    setShowLabels(true);
    setSolution('Isotonic');
    setLogged(false);
    playClick(soundOpts);
  };

  const missionState = useMemo(
    () => ({ objective, focusClarity, cellState }),
    [objective, focusClarity, cellState]
  );

  return (
    <section
      className="w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
      aria-label="Microscope simulation"
    >
      <div className="p-2.5 sm:p-3 border-b border-[var(--vg-border-hairline)] space-y-2">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="font-display text-sm sm:text-base font-bold truncate">
            Onion Peel &amp; Osmosis
          </h2>
          <span className="text-[11px] text-[var(--vg-ink-secondary)] shrink-0">
            Tap lens badge on stage
          </span>
        </div>
        <LabMissionBar
          labId="lab-microscope"
          state={missionState}
          soundMuted={soundMuted}
          onToggleSound={onToggleSound}
          lowDataMode={lowDataMode}
        />
      </div>

      {/* Stage SVG */}
      <div className="bg-black px-2 py-2 sm:px-4 sm:py-3">
        <svg
          viewBox="0 0 600 320"
          role="img"
          aria-label={`${cellState} onion epidermal cells at ${objective} magnification`}
          className={`mx-auto block w-full rounded-xl bg-[#f0d9a8] ${isFullScale ? 'h-[260px] sm:h-[360px]' : 'h-[220px] sm:h-[270px]'}`}
        >
          <defs>
            <pattern id="onion-grid" width="150" height="100" patternUnits="userSpaceOnUse">
              <rect x="3" y="3" width="144" height="94" rx="13" fill="#f8ebc9" stroke="#a16207" strokeWidth="4" />
              <path d="M14 17 Q75 10 137 18 M18 82 Q75 91 132 82" fill="none" stroke="#d6aa5c" strokeWidth="2" />
            </pattern>
          </defs>

          <g
            style={{
              filter: `blur(${blur}px)`,
              transformOrigin: '300px 160px',
              transform: `scale(${zoomScale})`,
              transition: shouldReduceMotion ? 'none' : 'filter 320ms ease, transform 550ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <rect x="0" y="0" width="600" height="320" fill="url(#onion-grid)" />
            {Array.from({ length: 12 }, (_, index) => {
              const col = index % 4;
              const row = Math.floor(index / 4);
              const cx = 75 + col * 150;
              const cy = 50 + row * 100;
              return (
                <g key={index} transform={`translate(${cx} ${cy})`}>
                  <rect
                    x={-62 * cellShrink}
                    y={-34 * cellShrink}
                    width={124 * cellShrink}
                    height={68 * cellShrink}
                    rx="17"
                    fill={solution === 'Hypotonic (Water)' ? '#d9f99d' : '#fef3c7'}
                    fillOpacity="0.74"
                    stroke="#92400e"
                    strokeWidth="2"
                    className={!shouldReduceMotion ? 'vg-field-pulse' : ''}
                    style={{ transition: shouldReduceMotion ? 'none' : 'x 650ms ease, y 650ms ease, width 650ms ease, height 650ms ease, fill 500ms ease' }}
                  />
                  <ellipse cx={-26 * cellShrink} cy="2" rx="9.5" ry="12" fill={prepStep >= 2 ? '#be123c' : '#0A84FF'} opacity="0.9" />
                  <ellipse cx="18" cy="0" rx={vacuoleRx} ry={vacuoleRy} fill="#fef9c3" fillOpacity="0.82" stroke="#eab308" strokeWidth="1.5" style={{ transition: shouldReduceMotion ? 'none' : 'rx 650ms ease, ry 650ms ease' }} />
                  {showLabels && index === 5 && (
                    <g fontSize="11.5" fontWeight="700" fill="#1e293b" stroke="white" strokeWidth="3" paintOrder="stroke">
                      <text x="53" y="-30">Cell Wall</text>
                      <text x="-72" y="-48">Nucleus</text>
                      <text x="-70" y="38">Cytoplasm</text>
                      <text x="27" y="50">Vacuole</text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>

          {/* Direct-tap Objective Turret Pill on stage */}
          <g role="button" tabIndex={0} aria-label="Switch objective lens" onClick={toggleObjective} className="cursor-pointer">
            <rect x="498" y="14" width="88" height="32" rx="16" fill="#000000" fillOpacity="0.82" />
            <text x="542" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="white">
              Lens: {objective}
            </text>
          </g>
        </svg>
      </div>

      {/* 1-Line Live Readout Strip */}
      <div className="px-3 py-2 border-y border-[var(--vg-border-hairline)] bg-[var(--vg-surface-elevated)]/60">
        <LabReadoutStrip
          items={[
            { label: 'Lens', value: objective, accent: true },
            { label: 'Clarity', value: `${focusClarity}%`, accent: focusClarity > 90 },
            { label: 'State', value: cellState },
          ]}
        />
      </div>

      {/* Controls Directly Underneath Inside Same Card */}
      <div className="p-3 sm:p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold">
          <label className="block">
            Coarse Focus <span className="font-mono-data text-emerald-600 dark:text-emerald-400">{coarseFocus}%</span>
            <input className="mt-1.5 block w-full accent-emerald-500" type="range" min="0" max="100" value={coarseFocus} onChange={(e) => { setCoarseFocus(Number(e.target.value)); setLogged(false); }} />
          </label>
          <label className="block">
            Fine Focus <span className="font-mono-data text-emerald-600 dark:text-emerald-400">{fineFocus}%</span>
            <input className="mt-1.5 block w-full accent-emerald-500" type="range" min="0" max="100" value={fineFocus} onChange={(e) => { setFineFocus(Number(e.target.value)); setLogged(false); }} />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['10x', '40x'].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => { setObjective(v); setLogged(false); playClick(soundOpts); }}
              aria-pressed={objective === v}
              className={`min-h-[38px] px-4 rounded-xl border text-xs font-semibold ${
                objective === v ? 'bg-[#0F766E] border-[#0F766E] text-white' : 'border-[var(--vg-border-hairline)]'
              }`}
            >
              {v}
            </button>
          ))}
          <select
            value={solution}
            onChange={(e) => { setSolution(e.target.value); setLogged(false); playDrop(soundOpts); }}
            aria-label="Osmosis solution"
            className="flex-1 min-w-[140px] min-h-[38px] rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] px-3 text-xs font-semibold text-[var(--vg-ink-primary)]"
          >
            <option>Isotonic</option>
            <option>Hypotonic (Water)</option>
            <option>Hypertonic (Salt)</option>
          </select>
          <button
            type="button"
            onClick={() => { setShowLabels((v) => !v); playClick(soundOpts); }}
            className="min-h-[38px] px-3 rounded-xl border border-[var(--vg-border-hairline)] text-xs font-semibold"
          >
            {showLabels ? 'Labels ON' : 'Labels OFF'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-[var(--vg-ink-secondary)] font-semibold">Slide:</span>
          {PREPARATION.map((step, i) => (
            <button
              key={step}
              type="button"
              onClick={() => { setPrepStep(i + 1); playClick(soundOpts); }}
              className={`px-2.5 py-1 rounded-full border font-medium ${
                prepStep >= i + 1 ? 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-500/30' : 'border-[var(--vg-border-hairline)]'
              }`}
            >
              {i + 1}. {step}
            </button>
          ))}
        </div>

        <LabPresetsRow presets={LAB_PRESETS['lab-microscope']} onSelect={applyPreset} />

        <div className="flex gap-2 pt-1">
          <button type="button" onClick={logReading} className="flex-1 min-h-[42px] rounded-xl bg-[#0F766E] px-3 text-xs sm:text-sm font-semibold text-white">
            {logged ? 'Log Again' : 'Log Reading'}
          </button>
          <button type="button" onClick={resetLocal} className="min-h-[42px] rounded-xl border border-[var(--vg-border-hairline)] px-4 text-xs sm:text-sm font-semibold">
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}

export default MicroscopeSimulation;
