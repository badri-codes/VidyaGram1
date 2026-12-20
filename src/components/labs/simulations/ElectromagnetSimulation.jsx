import { useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';

export default function ElectromagnetSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [power, setPower] = useState(false);
  const [reversed, setReversed] = useState(false);
  const [turns, setTurns] = useState(20);
  const [current, setCurrent] = useState(1.5);

  const strength = power ? (turns * current) / 35 : 0;
  const clips = Math.min(12, Math.floor(strength * 1.8));
  const polarity = power ? (reversed ? 'S ← N' : 'N → S') : 'OFF';
  const compassAngle = power ? (reversed ? -145 : 35) : -90;
  const fieldScale = power ? 0.92 + Math.min(0.28, strength * 0.08) : 0.85;
  const coilCount = Math.min(12, Math.max(4, Math.round(turns / 4)));

  const log = () => {
    onLogObservation?.({
      power: power ? 'ON' : 'OFF',
      polarity,
      turns,
      currentA: Number(current.toFixed(1)),
      paperclipsLifted: clips,
    });
    onStepComplete?.();
  };

  const reset = () => {
    setPower(false);
    setReversed(false);
    setTurns(20);
    setCurrent(1.5);
  };

  return (
    <section
      aria-label="Electromagnet simulation"
      className="w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] p-4 text-[var(--vg-ink-primary)] sm:p-6"
    >
      <header className="mb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--vg-accent-ink)]">Physics · Virtual lab</p>
        <h2 className="text-xl font-bold">Electromagnet &amp; Solenoid</h2>
        <p className="text-sm text-[var(--vg-ink-secondary)]">Change current, coil turns, and polarity to observe magnetic field loops and compass deflection.</p>
      </header>

      <div className={`grid gap-4 ${isFullScale ? 'lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]' : 'lg:grid-cols-2'}`}>
        <div className="rounded-xl border border-[var(--vg-border-hairline)] bg-slate-50 p-3 dark:bg-slate-900">
          <svg
            viewBox="0 0 540 360"
            role="img"
            aria-label={`Electromagnet ${power ? 'on' : 'off'}, ${clips} paperclips lifted, polarity ${polarity}`}
            className={`w-full h-auto ${isFullScale ? 'max-h-[460px]' : 'max-h-[360px]'}`}
          >
            <rect x="18" y="18" width="504" height="324" rx="18" fill="#f8fafc" stroke="#cbd5e1" />

            {/* Pulsing magnetic field loops */}
            <g
              fill="none"
              stroke={power ? '#0A84FF' : '#cbd5e1'}
              strokeWidth={power ? '2.5' : '1.5'}
              className={power && !shouldReduceMotion ? 'vg-field-pulse' : ''}
              style={{
                transformOrigin: '278px 158px',
                transform: `scale(${fieldScale})`,
                transition: shouldReduceMotion ? 'none' : 'transform 450ms ease, stroke 250ms ease',
              }}
            >
              {[0, 1, 2].map((i) => (
                <ellipse
                  key={i}
                  cx="278"
                  cy="158"
                  rx={145 + i * 28}
                  ry={56 + i * 24}
                  strokeDasharray="10 8"
                  className={power && !shouldReduceMotion ? 'vg-ray-pulse' : ''}
                  opacity={power ? 0.85 - i * 0.18 : 0.35}
                />
              ))}
            </g>

            {/* Iron core nail */}
            <rect x="165" y="132" width="226" height="52" rx="14" fill="#64748b" stroke="#334155" strokeWidth="3.5" />
            <text x="278" y="164" textAnchor="middle" fontSize="15" fontWeight="700" fill="white">
              IRON CORE
            </text>

            {/* Copper coil turns */}
            {Array.from({ length: coilCount }, (_, i) => {
              const x = 186 + (i / Math.max(1, coilCount - 1)) * 184;
              return (
                <path
                  key={i}
                  d={`M${x} 122 q-10 36 0 72`}
                  fill="none"
                  stroke={power ? '#d97706' : '#64748b'}
                  strokeWidth="5"
                  strokeLinecap="round"
                  style={{ transition: shouldReduceMotion ? 'none' : 'stroke 250ms ease' }}
                />
              );
            })}

            <text x="278" y="96" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">
              {turns} turns · {current.toFixed(1)} A
            </text>

            {/* Polarity indicators */}
            <text x="150" y="164" textAnchor="end" fontSize="18" fontWeight="800" fill={power ? '#0A84FF' : '#94a3b8'}>
              {power ? (reversed ? 'S' : 'N') : ''}
            </text>
            <text x="406" y="164" textAnchor="start" fontSize="18" fontWeight="800" fill={power ? '#dc2626' : '#94a3b8'}>
              {power ? (reversed ? 'N' : 'S') : ''}
            </text>

            {/* Smoothly damped compass needle */}
            <g transform="translate(82 268)">
              <circle cx="0" cy="0" r="30" fill="white" stroke="#334155" strokeWidth="3" />
              <text x="0" y="-17" textAnchor="middle" fontSize="8" fontWeight="700" fill="#64748b">N</text>
              <g
                style={{
                  transform: `rotate(${compassAngle}deg)`,
                  transition: shouldReduceMotion ? 'none' : 'transform 600ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
              >
                <polygon points="0,-22 5,0 -5,0" fill={power ? '#dc2626' : '#64748b'} />
                <polygon points="0,22 5,0 -5,0" fill="#334155" />
                <circle cx="0" cy="0" r="3.5" fill="white" stroke="#0f172a" strokeWidth="1.5" />
              </g>
              <text x="0" y="46" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">Compass</text>
            </g>

            {/* Paperclips lifting dynamically to the nail */}
            {Array.from({ length: 12 }, (_, i) => {
              const lifted = i < clips;
              const col = i % 6;
              const row = Math.floor(i / 6);
              const baseX = 195 + col * 29;
              const baseY = lifted ? 186 + row * 18 : 272 + row * 20;
              return (
                <g
                  key={i}
                  style={{
                    transform: `translate(${baseX}px, ${baseY}px)`,
                    transition: shouldReduceMotion ? 'none' : `transform ${340 + i * 25}ms cubic-bezier(0.34, 1.4, 0.64, 1)`,
                  }}
                >
                  <path
                    d="M0 0 v16 a6 6 0 0 0 12 0 V0"
                    fill="none"
                    stroke={lifted ? '#0f172a' : '#94a3b8'}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            <text x="278" y="328" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">
              Paperclips lifted: {clips} / 12 · {polarity}
            </text>
          </svg>
        </div>

        <div className="space-y-4 rounded-xl border border-[var(--vg-border-hairline)] p-4">
          <button
            type="button"
            onClick={() => setPower((value) => !value)}
            aria-pressed={power}
            className={`min-h-[46px] w-full rounded-xl font-bold text-white transition-colors ${power ? 'bg-[#0F766E] hover:opacity-90' : 'bg-slate-600 hover:bg-slate-700'}`}
          >
            {power ? '● Power ON' : '○ Power OFF'}
          </button>
          <button
            type="button"
            onClick={() => setReversed((value) => !value)}
            className="min-h-[44px] w-full rounded-xl border border-[var(--vg-border-hairline)] px-3 font-semibold hover:bg-[var(--vg-surface-elevated)]"
          >
            Flip battery polarity <span className="font-mono-data">{reversed ? '(− / +)' : '(+ / −)'}</span>
          </button>
          <label className="block text-sm font-semibold">
            Coil turns <span className="font-mono-data text-[var(--vg-accent-ink)]">{turns} N</span>
            <input type="range" min="5" max="50" step="1" value={turns} onChange={(e) => setTurns(Number(e.target.value))} className="mt-2 block w-full accent-blue-600" />
          </label>
          <label className="block text-sm font-semibold">
            Current <span className="font-mono-data text-[var(--vg-accent-ink)]">{current.toFixed(1)} A</span>
            <input type="range" min="0.2" max="3" step="0.1" value={current} onChange={(e) => setCurrent(Number(e.target.value))} className="mt-2 block w-full accent-blue-600" />
          </label>
          <div className="rounded-xl bg-[var(--vg-accent-soft)] p-3">
            <p className="text-[11px] font-bold uppercase text-[var(--vg-accent-ink)]">Field strength</p>
            <p className="font-mono-data text-2xl font-bold text-[var(--vg-accent-ink)]">{strength.toFixed(2)} units</p>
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
