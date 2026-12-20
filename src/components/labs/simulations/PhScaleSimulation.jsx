import { useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';

const SAMPLES = [
  { sample: 'Lemon Juice', ph: 2.2, color: '#ef4444' },
  { sample: 'Dilute HCl', ph: 1.2, color: '#dc2626' },
  { sample: 'Distilled Water', ph: 7, color: '#22c55e' },
  { sample: 'Baking Soda', ph: 8.5, color: '#84cc16' },
  { sample: 'Soap Solution', ph: 10, color: '#0ea5e9' },
  { sample: 'Dilute NaOH', ph: 13, color: '#0A84FF' },
];

const natureFor = (ph) => (ph < 7 ? 'Acidic' : ph > 7 ? 'Basic' : 'Neutral');

export default function PhScaleSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [sampleIndex, setSampleIndex] = useState(0);
  const [dispensed, setDispensed] = useState(false);
  const [dropping, setDropping] = useState(false);
  const [logged, setLogged] = useState(false);

  const selected = SAMPLES[sampleIndex];
  const markerX = 26 + (selected.ph / 14) * 308;

  const chooseSample = (index) => {
    setSampleIndex(index);
    setDispensed(false);
    setDropping(false);
    setLogged(false);
  };

  const dispense = () => {
    setDropping(true);
    setDispensed(true);
    setLogged(false);
    window.setTimeout(() => setDropping(false), 1100);
  };

  const resetLocal = () => {
    setSampleIndex(0);
    setDispensed(false);
    setDropping(false);
    setLogged(false);
  };

  const logReading = () => {
    if (!dispensed || logged) return;
    onLogObservation?.({ sample: selected.sample, ph: selected.ph, nature: natureFor(selected.ph) });
    onStepComplete?.();
    setLogged(true);
  };

  const stageMarkup = (
    <div className="space-y-4">
      <div className={`rounded-xl border border-[var(--vg-border-hairline)] bg-slate-50 dark:bg-slate-900 p-3 sm:p-5 flex flex-col justify-center ${isFullScale ? 'min-h-[340px] lg:min-h-[430px]' : 'min-h-[300px]'}`}>
        <svg viewBox="0 0 380 215" role="img" aria-label={`Dropper adds ${selected.sample} to universal indicator paper`} className="mx-auto block h-auto w-full max-w-full max-h-[380px]">
          <defs>
            <linearGradient id="ph-spectrum" x1="0" x2="1">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="18%" stopColor="#f97316" />
              <stop offset="36%" stopColor="#eab308" />
              <stop offset="50%" stopColor="#22c55e" />
              <stop offset="66%" stopColor="#06b6d4" />
              <stop offset="82%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#0A84FF" />
            </linearGradient>
            <radialGradient id="ph-spread" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={selected.color} stopOpacity="1" />
              <stop offset="100%" stopColor={selected.color} stopOpacity="0.15" />
            </radialGradient>
            <clipPath id="paper-clip">
              <rect x="116" y="152" width="160" height="18" rx="4" />
            </clipPath>
          </defs>

          {/* Sample tubes rack with meniscus shimmer */}
          {[0, 1, 2].map((i) => {
            const sample = SAMPLES[i === 0 ? sampleIndex : (sampleIndex + i) % SAMPLES.length];
            const tx = 24 + i * 28;
            return (
              <g key={i}>
                <rect x={tx} y="108" width="18" height="62" rx="9" fill="#ffffff" stroke="#64748b" strokeWidth="2" />
                <rect x={tx + 2} y="132" width="14" height="36" rx="7" fill={sample.color} opacity="0.82" />
                <ellipse
                  cx={tx + 9}
                  cy="132"
                  rx="7"
                  ry="2.5"
                  fill="white"
                  fillOpacity="0.55"
                  className={!shouldReduceMotion ? 'vg-field-pulse' : ''}
                />
              </g>
            );
          })}
          <text x="61" y="188" textAnchor="middle" fontSize="10" fill="#64748b">Samples</text>

          {/* Universal indicator paper strip with smooth radial spread */}
          <rect x="108" y="146" width="176" height="30" rx="8" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="116" y="152" width="160" height="18" rx="4" fill="#fef3c7" />
          <g clipPath="url(#paper-clip)">
            <circle
              cx="196"
              cy="161"
              r={dispensed ? 96 : 0}
              fill="url(#ph-spread)"
              style={{ transition: shouldReduceMotion ? 'none' : 'r 950ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </g>
          <text x="196" y="196" textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">
            Universal indicator strip
          </text>

          {/* Pipette dropper */}
          <g transform="translate(182 14)">
            <rect x="4" y="0" width="20" height="22" rx="10" fill="#0A84FF" />
            <rect x="6" y="20" width="16" height="60" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
            <rect x="8" y="42" width="12" height="35" rx="2" fill={selected.color} opacity="0.85" />
            <polygon points="9,80 19,80 14,94" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
          </g>

          {/* Animated falling liquid drop */}
          {(dropping || (dispensed && !shouldReduceMotion)) && (
            <path
              d="M196 104 C190 113 192 119 196 120 C200 119 202 113 196 104Z"
              fill={selected.color}
              className={!shouldReduceMotion ? 'vg-drop-fall' : ''}
              opacity={dropping ? 1 : 0.75}
            />
          )}

          {/* Splash ripple on strip */}
          {dispensed && (
            <circle
              cx="196"
              cy="161"
              r={dropping ? 14 : 6}
              fill="none"
              stroke={selected.color}
              strokeWidth="2"
              opacity={dropping ? 0.7 : 0}
              style={{ transition: shouldReduceMotion ? 'none' : 'r 600ms ease, opacity 600ms ease' }}
            />
          )}
        </svg>
      </div>

      <div className="rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] p-3 sm:p-4">
        <div className="flex items-center justify-between text-xs font-semibold text-[var(--vg-ink-secondary)]">
          <span>Acidic</span>
          <span>Neutral</span>
          <span>Basic</span>
        </div>
        <svg viewBox="0 0 360 72" role="img" aria-label={`pH color scale from 0 to 14, current pH ${selected.ph}`} className="mt-1 h-auto w-full max-w-full">
          <rect x="18" y="12" width="324" height="22" rx="11" fill="url(#ph-spectrum)" />
          <g style={{ transform: `translateX(${markerX}px)`, transition: shouldReduceMotion ? 'none' : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
            <path d="M0 7 l-6 -7 h12Z" fill="currentColor" />
            <circle cx="0" cy="23" r="6" fill="white" stroke="#0f172a" strokeWidth="2.5" />
          </g>
          {Array.from({ length: 15 }, (_, value) => (
            <text key={value} x={26 + (value / 14) * 308} y="54" textAnchor="middle" fontSize="9" fill="#94a3b8">
              {value}
            </text>
          ))}
          <text x="180" y="69" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">
            {dispensed ? `pH ${selected.ph.toFixed(1)} · ${natureFor(selected.ph)}` : '0 — pH Scale — 14'}
          </text>
        </svg>
      </div>
    </div>
  );

  const controlsMarkup = (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 text-xs">
        <div className="p-3 rounded-xl bg-[var(--vg-surface-elevated)]">
          <span className="text-[var(--vg-ink-secondary)] block">Sample</span>
          <strong className="font-bold text-sm">{selected.sample}</strong>
        </div>
        <div className="p-3 rounded-xl bg-[var(--vg-surface-elevated)]">
          <span className="text-[var(--vg-ink-secondary)] block">pH &amp; Nature</span>
          <strong className="font-mono-data font-bold text-sm">
            {dispensed ? `${selected.ph.toFixed(1)} · ${natureFor(selected.ph)}` : 'Drop pending'}
          </strong>
        </div>
      </div>

      <div>
        <div className="text-xs font-bold text-[var(--vg-ink-secondary)] mb-2">Choose Sample</div>
        <div className={`grid gap-2 ${isFullScale ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
          {SAMPLES.map((item, index) => (
            <button
              key={item.sample}
              type="button"
              onClick={() => chooseSample(index)}
              aria-pressed={index === sampleIndex}
              className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                index === sampleIndex
                  ? 'border-[#0F766E] bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200'
                  : 'border-[var(--vg-border-hairline)] hover:bg-[var(--vg-surface-elevated)]'
              }`}
            >
              <span className="block truncate">{item.sample}</span>
              <span className="font-mono-data text-[11px] opacity-75">pH {item.ph.toFixed(1)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={dispense} className="flex-1 min-w-[120px] min-h-[44px] rounded-xl bg-[#007AFF] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90">
          Dispense Drop
        </button>
        <button type="button" onClick={logReading} disabled={!dispensed || logged} className="flex-1 min-w-[120px] min-h-[44px] rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45">
          {logged ? 'Logged ✓' : 'Log Reading'}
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
      aria-label="pH scale simulation"
    >
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">Chemistry · Virtual lab</p>
          <h2 className="mt-1 text-xl font-bold">pH Scale &amp; Indicator</h2>
        </div>
        <span className="rounded-full bg-emerald-100 dark:bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
          {selected.sample}
        </span>
      </header>

      {isFullScale ? (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2.2fr)_minmax(290px,1fr)] gap-5 items-start flex-1">
          {stageMarkup}
          <aside className="rounded-xl border border-[var(--vg-border-hairline)] p-4">{controlsMarkup}</aside>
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
