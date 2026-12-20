import { useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';

const metals = ['Zn', 'Fe', 'Cu', 'Mg'];
const solutions = ['CuSO₄', 'FeSO₄', 'ZnSO₄'];
const reactivity = { Mg: 4, Zn: 3, Fe: 2, Cu: 1 };
const baseColors = { 'CuSO₄': '#0284c7', 'FeSO₄': '#65a30d', 'ZnSO₄': '#cbd5e1' };
const reactedColors = { 'CuSO₄': '#86efac', 'FeSO₄': '#e2e8f0', 'ZnSO₄': '#e2e8f0' };
const salts = { 'CuSO₄': 'Cu', 'FeSO₄': 'Fe', 'ZnSO₄': 'Zn' };

export default function MetalDisplacementSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [metal, setMetal] = useState('Zn');
  const [solution, setSolution] = useState('CuSO₄');
  const [dipped, setDipped] = useState(true);

  const active = reactivity[metal] > reactivity[salts[solution]];
  const reacted = dipped && metal !== salts[solution] && active;
  const equation =
    metal === salts[solution]
      ? 'Same metal and ion: no displacement'
      : active
        ? `${metal} + ${solution} → ${metal}SO₄ + ${salts[solution]}`
        : `${metal} + ${solution} → No reaction`;
  const liquidColor = reacted ? reactedColors[solution] : baseColors[solution];

  const handleChange = (setter, value) => {
    setDipped(false);
    setter(value);
    window.setTimeout(() => setDipped(true), 120);
  };

  const log = () => {
    onLogObservation?.({
      metalStrip: metal,
      solution,
      reaction: reacted ? 'Displacement' : 'No reaction',
      balancedEquation: equation,
    });
    onStepComplete?.();
  };

  const reset = () => {
    setMetal('Zn');
    setSolution('CuSO₄');
    setDipped(true);
  };

  return (
    <section
      aria-label="Metal displacement simulation"
      className="w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] p-4 text-[var(--vg-ink-primary)] sm:p-6"
    >
      <header className="mb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">Chemistry · Virtual lab</p>
        <h2 className="text-xl font-bold">Metal Displacement</h2>
        <p className="text-sm text-[var(--vg-ink-secondary)]">Dip a metal strip into an aqueous salt solution to observe color shifts, bubbles, and coating.</p>
      </header>

      <div className={`grid gap-4 ${isFullScale ? 'lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]' : 'lg:grid-cols-2'}`}>
        <div className="rounded-xl border border-[var(--vg-border-hairline)] bg-slate-50 p-3 dark:bg-slate-900">
          <svg
            viewBox="0 0 520 360"
            role="img"
            aria-label={`${metal} strip in ${solution}: ${reacted ? 'displacement reaction' : 'no displacement reaction'}`}
            className={`w-full h-auto ${isFullScale ? 'max-h-[460px]' : 'max-h-[360px]'}`}
          >
            <rect x="20" y="20" width="480" height="320" rx="18" fill="#f8fafc" stroke="#cbd5e1" />
            <text x="260" y="50" textAnchor="middle" fontSize="16" fontWeight="700" fill="#0f172a">
              Aqueous {solution} test tube
            </text>

            {/* Test tube glass */}
            <path d="M170 78 V238 Q170 296 260 296 Q350 296 350 238 V78" fill="#ffffff" fillOpacity="0.85" stroke="#475569" strokeWidth="5" />

            {/* Liquid with smooth color transition */}
            <path
              d="M176 168 H344 V238 Q344 289 260 289 Q176 289 176 238Z"
              fill={liquidColor}
              fillOpacity="0.78"
              style={{ transition: shouldReduceMotion ? 'none' : 'fill 900ms ease' }}
            />
            <ellipse cx="260" cy="168" rx="84" ry="7" fill="white" fillOpacity="0.45" />

            {/* Metal strip with smooth dipping transition */}
            <g
              style={{
                transform: dipped ? 'translate(0px, 0px)' : 'translate(0px, -46px)',
                transition: shouldReduceMotion ? 'none' : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <rect x="246" y="88" width="28" height="145" rx="6" fill="#94a3b8" stroke="#475569" strokeWidth="2.5" />
              {/* Submerged metallic coating deposit */}
              <rect
                x="246"
                y="168"
                width="28"
                height="65"
                rx="5"
                fill={reacted ? '#b45309' : '#94a3b8'}
                opacity={reacted ? 0.92 : 0}
                style={{ transition: shouldReduceMotion ? 'none' : 'opacity 900ms ease' }}
              />
              <text x="260" y="122" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">
                {metal}
              </text>
            </g>

            {/* Rising micro-bubbles during active reaction */}
            {reacted && [0, 1, 2, 3, 4, 5].map((i) => (
              <circle
                key={i}
                cx={242 + (i % 3) * 18}
                cy={232 - (i % 2) * 12}
                r={2.5 + (i % 3)}
                fill="white"
                fillOpacity="0.85"
                stroke="#0f172a"
                strokeWidth="0.6"
                className={!shouldReduceMotion ? 'vg-bubble-rise' : ''}
                style={{ animationDelay: `${i * 0.28}s` }}
              />
            ))}

            <text x="260" y="270" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">
              {reacted ? `${metal}SO₄ + ${salts[solution]} deposit` : solution}
            </text>

            <rect x="44" y="308" width="432" height="24" rx="10" fill={reacted ? '#dcfce7' : '#e2e8f0'} />
            <text x="260" y="324" textAnchor="middle" fontSize="12" fontWeight="700" fill={reacted ? '#166534' : '#334155'}>
              {reacted ? 'Active displacement: color shift & coating deposit' : 'No visible displacement reaction'}
            </text>
          </svg>
        </div>

        <div className="space-y-4 rounded-xl border border-[var(--vg-border-hairline)] p-4">
          <label className="block text-sm font-semibold">
            Metal strip
            <select value={metal} onChange={(e) => handleChange(setMetal, e.target.value)} className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] px-3 text-[var(--vg-ink-primary)]">
              {metals.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Salt solution
            <select value={solution} onChange={(e) => handleChange(setSolution, e.target.value)} className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] px-3 text-[var(--vg-ink-primary)]">
              {solutions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <div className="rounded-xl bg-[var(--vg-surface-elevated)] p-3">
            <p className="text-[11px] font-bold uppercase text-[var(--vg-ink-secondary)]">Balanced equation</p>
            <p className="mt-1 font-mono-data text-sm sm:text-base font-bold" aria-live="polite">{equation}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={reset} className="min-h-[44px] rounded-xl border border-[var(--vg-border-hairline)] px-3 font-semibold hover:bg-[var(--vg-surface-elevated)]">Reset</button>
            <button type="button" onClick={log} className="min-h-[44px] rounded-xl bg-[#007AFF] px-3 font-semibold text-white hover:opacity-90">Log Reading</button>
          </div>
        </div>
      </div>
    </section>
  );
}
