import { useEffect, useMemo, useRef, useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';
import { LabMissionBar, LabPresetsRow, LabReadoutStrip } from '../LabInteractiveChrome';
import { LAB_PRESETS } from '../../../data/labMissions';
import { playClick, playDrop } from '../../../utils/labSound';

const metals = ['Zn', 'Fe', 'Cu', 'Mg', 'Ag'];
const solutions = ['CuSO₄', 'FeSO₄', 'ZnSO₄'];
const reactivity = { Mg: 4, Zn: 3, Fe: 2, Cu: 1, Ag: 0 };
const baseColors = { 'CuSO₄': '#0284c7', 'FeSO₄': '#65a30d', 'ZnSO₄': '#cbd5e1' };
const reactedColors = { 'CuSO₄': '#86efac', 'FeSO₄': '#e2e8f0', 'ZnSO₄': '#e2e8f0' };
const salts = { 'CuSO₄': 'Cu', 'FeSO₄': 'Fe', 'ZnSO₄': 'Zn' };

export default function MetalDisplacementSimulation({
  onLogObservation,
  onStepComplete,
  lowDataMode = false,
  isFullScale = false,
  soundMuted = false,
  onToggleSound,
}) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [metal, setMetal] = useState('Zn');
  const [solution, setSolution] = useState('CuSO₄');
  const [dipped, setDipped] = useState(true);
  const dipTimerRef = useRef(null);

  const soundOpts = { muted: soundMuted, lowDataMode };

  useEffect(() => () => {
    if (dipTimerRef.current) window.clearTimeout(dipTimerRef.current);
  }, []);

  const saltMetal = salts[solution];
  const active = reactivity[metal] > reactivity[saltMetal];
  const reacted = dipped && metal !== saltMetal && active;
  const equation =
    metal === saltMetal
      ? 'Same metal and ion: no displacement'
      : active
        ? `${metal} + ${solution} → ${metal}SO₄ + ${saltMetal}`
        : `${metal} + ${solution} → No reaction`;
  const liquidColor = reacted ? reactedColors[solution] : baseColors[solution];

  const triggerDip = () => {
    setDipped(false);
    if (dipTimerRef.current) window.clearTimeout(dipTimerRef.current);
    dipTimerRef.current = window.setTimeout(() => setDipped(true), 120);
  };

  const handleChange = (setter, value, useDrop = true) => {
    setter(value);
    triggerDip();
    if (useDrop) playDrop(soundOpts);
    else playClick(soundOpts);
  };

  const cycleMetal = () => {
    const idx = metals.indexOf(metal);
    const next = metals[(idx + 1) % metals.length];
    handleChange(setMetal, next, true);
  };

  const cycleSolution = () => {
    const idx = solutions.indexOf(solution);
    const next = solutions[(idx + 1) % solutions.length];
    handleChange(setSolution, next, true);
  };

  const applyPreset = (vals) => {
    if (vals.metal && metals.includes(vals.metal)) setMetal(vals.metal);
    if (vals.solution && solutions.includes(vals.solution)) setSolution(vals.solution);
    triggerDip();
    playClick(soundOpts);
  };

  const log = () => {
    onLogObservation?.({
      metalStrip: metal,
      solution,
      reaction: reacted ? 'Displacement' : 'No reaction',
      balancedEquation: equation,
    });
    onStepComplete?.();
    playClick(soundOpts);
  };

  const reset = () => {
    setMetal('Zn');
    setSolution('CuSO₄');
    setDipped(true);
    playClick(soundOpts);
  };

  const missionState = useMemo(
    () => ({ active, reacted, metal, saltMetal, solution }),
    [active, reacted, metal, saltMetal, solution]
  );

  return (
    <section
      aria-label="Metal displacement simulation"
      className="w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
    >
      <div className="p-2.5 sm:p-3 border-b border-[var(--vg-border-hairline)] space-y-2">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="font-display text-sm sm:text-base font-bold truncate">
            Metal Displacement
          </h2>
          <span className="text-[11px] text-[var(--vg-ink-secondary)] shrink-0">
            Tap strip or tube
          </span>
        </div>
        <LabMissionBar
          labId="lab-displacement"
          state={missionState}
          soundMuted={soundMuted}
          onToggleSound={onToggleSound}
          lowDataMode={lowDataMode}
        />
      </div>

      {/* Interactive SVG Stage */}
      <div className="bg-slate-50 dark:bg-black/40 px-2 py-2 sm:px-4 sm:py-3">
        <svg
          viewBox="0 0 520 295"
          role="img"
          aria-label={`${metal} strip in ${solution}: ${reacted ? 'displacement reaction' : 'no displacement reaction'}`}
          className={`mx-auto block w-full ${isFullScale ? 'h-[260px] sm:h-[340px]' : 'h-[220px] sm:h-[260px]'}`}
        >
          <rect x="20" y="10" width="480" height="275" rx="18" fill="#f8fafc" stroke="#cbd5e1" />
          <text x="260" y="34" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">
            Aqueous {solution} test tube
          </text>

          {/* Direct-tap test tube glass & liquid to cycle solution */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Cycle salt solution"
            onClick={cycleSolution}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cycleSolution(); } }}
            className="cursor-pointer"
          >
            <path d="M170 52 V198 Q170 250 260 250 Q350 250 350 198 V52" fill="#ffffff" fillOpacity="0.9" stroke="#475569" strokeWidth="4.5" />
            <path
              d="M176 132 H344 V198 Q344 244 260 244 Q176 244 176 198Z"
              fill={liquidColor}
              fillOpacity="0.82"
              style={{ transition: shouldReduceMotion ? 'none' : 'fill 900ms ease' }}
            />
            <ellipse cx="260" cy="132" rx="84" ry="7" fill="white" fillOpacity="0.45" />
            <text x="260" y="232" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0f172a">
              {reacted ? `${metal}SO₄ + ${saltMetal} deposit` : solution}
            </text>
          </g>

          {/* Direct-tap metal strip to cycle metal & re-dip */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Cycle metal strip"
            onClick={cycleMetal}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cycleMetal(); } }}
            className="cursor-pointer"
            style={{
              transform: dipped ? 'translate(0px, 0px)' : 'translate(0px, -38px)',
              transition: shouldReduceMotion ? 'none' : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <rect x="244" y="56" width="32" height="142" rx="6" fill="#94a3b8" stroke="#475569" strokeWidth="2.5" />
            <rect
              x="244"
              y="132"
              width="32"
              height="66"
              rx="5"
              fill={reacted ? '#b45309' : '#94a3b8'}
              opacity={reacted ? 0.92 : 0}
              style={{ transition: shouldReduceMotion ? 'none' : 'opacity 900ms ease' }}
            />
            <text x="260" y="92" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">
              {metal}
            </text>
          </g>

          {/* Rising micro-bubbles during active reaction */}
          {reacted && [0, 1, 2, 3, 4, 5].map((i) => (
            <circle
              key={i}
              cx={240 + (i % 3) * 20}
              cy={196 - (i % 2) * 14}
              r={2.5 + (i % 3)}
              fill="white"
              fillOpacity="0.88"
              stroke="#0f172a"
              strokeWidth="0.6"
              className={!shouldReduceMotion ? 'vg-bubble-rise' : ''}
              style={{ animationDelay: `${i * 0.28}s` }}
            />
          ))}

          {/* Status pill */}
          <rect x="44" y="256" width="432" height="22" rx="10" fill={reacted ? '#dcfce7' : '#e2e8f0'} />
          <text x="260" y="271" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={reacted ? '#166534' : '#334155'}>
            {reacted ? 'Active displacement: color shift & coating deposit' : 'No visible displacement reaction'}
          </text>
        </svg>
      </div>

      {/* 1-Line Live Readout Strip */}
      <div className="px-3 py-2 border-y border-[var(--vg-border-hairline)] bg-[var(--vg-surface-elevated)]/60">
        <LabReadoutStrip
          items={[
            { label: 'Metal', value: metal, accent: true },
            { label: 'Solution', value: solution },
            { label: 'Result', value: reacted ? 'Displacement' : 'No reaction' },
          ]}
        />
      </div>

      {/* Compact Controls Directly Underneath Inside Same Card */}
      <div className="p-3 sm:p-4 space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <label className="block text-xs font-semibold">
            Metal strip
            <select
              value={metal}
              onChange={(e) => handleChange(setMetal, e.target.value, true)}
              className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] px-2.5 text-xs sm:text-sm text-[var(--vg-ink-primary)]"
            >
              {metals.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="block text-xs font-semibold">
            Salt solution
            <select
              value={solution}
              onChange={(e) => handleChange(setSolution, e.target.value, true)}
              className="mt-1 min-h-[40px] w-full rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] px-2.5 text-xs sm:text-sm text-[var(--vg-ink-primary)]"
            >
              {solutions.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        </div>

        <div className="rounded-xl bg-[var(--vg-surface-elevated)] px-3 py-2 flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--vg-ink-secondary)] shrink-0">Equation</span>
          <p className="font-mono-data text-xs sm:text-sm font-bold text-right truncate" aria-live="polite">{equation}</p>
        </div>

        <LabPresetsRow presets={LAB_PRESETS['lab-displacement']} onSelect={applyPreset} />

        <div className="flex gap-2 pt-1">
          <button type="button" onClick={log} className="flex-1 min-h-[42px] rounded-xl vg-bg-accent px-4 text-xs sm:text-sm font-semibold">
            Log Reading
          </button>
          <button type="button" onClick={reset} className="min-h-[42px] rounded-xl border border-[var(--vg-border-hairline)] px-4 text-xs sm:text-sm font-semibold hover:bg-[var(--vg-surface-elevated)]">
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}
