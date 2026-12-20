import { useMemo, useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';

export default function PhotosynthesisSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [light, setLight] = useState(65);
  const [co2, setCo2] = useState(50);
  const [temperature, setTemperature] = useState(25);

  const lightRate = light / 100;
  const co2Rate = co2 / 100;
  const tempRate = Math.max(0, 1 - Math.abs(temperature - 30) / 30);
  const limiting = lightRate <= co2Rate && lightRate <= tempRate ? 'Light' : co2Rate <= tempRate ? 'CO₂' : 'Temperature';
  const rate = Math.round(Math.min(lightRate, co2Rate, tempRate) * 36);
  const gasPocketHeight = Math.min(48, 8 + rate * 1.1);
  const beamOpacity = 0.08 + lightRate * 0.45;
  const bubbleDur = Math.max(0.9, 3.2 - (rate / 36) * 2.1);

  const bubbles = useMemo(
    () => Array.from({ length: Math.min(rate, 16) }, (_, i) => ({ x: 214 + (i % 4) * 10, delay: `${(i * 0.22) % 2.4}s`, r: 2.5 + (i % 3) })),
    [rate]
  );

  const log = () => {
    onLogObservation?.({ lightPercent: light, co2Percent: co2, temperatureC: temperature, bubblesPerMinute: rate, limitingFactor: limiting });
    onStepComplete?.();
  };

  const reset = () => {
    setLight(65);
    setCo2(50);
    setTemperature(25);
  };

  return (
    <section
      aria-label="Photosynthesis simulation"
      className="w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] p-4 text-[var(--vg-ink-primary)] sm:p-6"
    >
      <header className="mb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">Biology · Virtual lab</p>
        <h2 className="text-xl font-bold">Photosynthesis in Hydrilla</h2>
        <p className="text-sm text-[var(--vg-ink-secondary)]">Adjust light, CO₂, and temperature to track oxygen bubble production.</p>
      </header>

      <div className={`grid gap-4 ${isFullScale ? 'lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]' : 'lg:grid-cols-2'}`}>
        <div className="space-y-3">
          <div className="rounded-xl border border-[var(--vg-border-hairline)] bg-slate-50 p-3 dark:bg-slate-900">
            <svg
              viewBox="0 0 500 330"
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label={`Hydrilla setup producing ${rate} oxygen bubbles per minute; limiting factor ${limiting}`}
              className={`w-full h-auto rounded-lg ${isFullScale ? 'max-h-[440px]' : 'max-h-[340px]'}`}
            >
              <rect x="12" y="12" width="476" height="306" rx="16" fill="#f8fafc" stroke="#cbd5e1" />

              {/* Animated lamp light source & beams */}
              <g>
                <circle cx="430" cy="70" r="22" fill={light > 10 ? '#facc15' : '#cbd5e1'} opacity={0.4 + lightRate * 0.6} />
                <circle cx="430" cy="70" r="11" fill={light > 10 ? '#fef08a' : '#e2e8f0'} />
                <polygon points="416,80 120,120 120,250 422,90" fill="#fde047" opacity={beamOpacity} style={{ transition: shouldReduceMotion ? 'none' : 'opacity 300ms ease' }} />
                <text x="430" y="112" textAnchor="middle" fontSize="11" fontWeight="700" fill="#854d0e">{light}%</text>
              </g>

              {/* Water beaker */}
              <rect x="112" y="113" width="224" height="165" rx="20" fill="#bae6fd" fillOpacity="0.72" stroke="#475569" strokeWidth="4" />
              <path d="M112 145 Q165 133 224 145 T336 145" fill="none" stroke="#0284c7" strokeWidth="3.5" />

              {/* Funnel */}
              <path d="M156 145 L224 92 L292 145 Z" fill="#e2e8f0" fillOpacity="0.7" stroke="#475569" strokeWidth="3" />

              {/* Inverted test tube + rising O2 gas pocket */}
              <path d="M198 112 V45 Q198 34 209 34 H239 Q250 34 250 45 V112" fill="#dbeafe" fillOpacity="0.75" stroke="#475569" strokeWidth="3.5" />
              <rect
                x="200"
                y="36"
                width="48"
                height={gasPocketHeight}
                rx="8"
                fill="#ffffff"
                fillOpacity="0.92"
                style={{ transition: shouldReduceMotion ? 'none' : 'height 500ms ease' }}
              />
              <text x="224" y="54" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f766e">O₂</text>

              {/* Hydrilla stem & leaves */}
              <path d="M222 260 Q208 236 226 212 Q204 198 224 176 Q212 158 224 142" fill="none" stroke="#15803d" strokeWidth="7" strokeLinecap="round" />
              <path d="M220 222 q-32 -12 -24 -28 q20 0 28 18 M224 190 q26 -16 30 -30 q-22 2 -30 22 M222 162 q-22 -12 -20 -24" fill="#22c55e" stroke="#166534" strokeWidth="1.5" />

              {/* Continuous oxygen bubble stream */}
              {bubbles.map((bubble, i) => (
                <circle
                  key={i}
                  cx={bubble.x}
                  cy="170"
                  r={bubble.r}
                  fill="#ffffff"
                  stroke="#0284c7"
                  strokeWidth="1.6"
                  className={!shouldReduceMotion ? 'vg-bubble-rise' : ''}
                  style={{
                    animationDuration: `${bubbleDur}s`,
                    animationDelay: bubble.delay,
                  }}
                />
              ))}

              <text x="224" y="302" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">
                Hydrilla · {rate} O₂ bubbles/min
              </text>
            </svg>
          </div>

          <div className="rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] p-3">
            <div className="mb-1 flex items-center justify-between">
              <h3 className="font-bold text-sm">Rate vs limiting factor</h3>
              <span className="font-mono-data text-xs text-[var(--vg-ink-secondary)]">{rate} bubbles/min</span>
            </div>
            <svg viewBox="0 0 380 140" role="img" aria-label="Photosynthesis rate bar chart by environmental factor" className="w-full">
              <path d="M42 12 V112 H366" fill="none" stroke="#64748b" strokeWidth="1.8" />
              {[
                { name: 'Light', val: lightRate },
                { name: 'CO₂', val: co2Rate },
                { name: 'Temp', val: tempRate },
              ].map((item, i) => (
                <g key={item.name}>
                  <rect
                    x={86 + i * 94}
                    y={112 - item.val * 94}
                    width="48"
                    height={item.val * 94}
                    rx="6"
                    fill={item.name === limiting ? '#ea580c' : '#10b981'}
                    style={{ transition: shouldReduceMotion ? 'none' : 'y 320ms ease, height 320ms ease' }}
                  />
                  <text x={110 + i * 94} y="130" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">
                    {item.name}
                  </text>
                </g>
              ))}
            </svg>
            <p className="text-xs font-semibold">
              Limiting factor: <span className="text-amber-600 dark:text-amber-400">{limiting}</span>
            </p>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-[var(--vg-border-hairline)] p-4">
          <label className="block text-sm font-semibold">
            Light intensity <span className="font-mono-data text-emerald-700 dark:text-emerald-300">{light}%</span>
            <input type="range" min="0" max="100" step="1" value={light} onChange={(e) => setLight(Number(e.target.value))} className="mt-2 block w-full accent-emerald-600" />
          </label>
          <label className="block text-sm font-semibold">
            CO₂ level <span className="font-mono-data text-emerald-700 dark:text-emerald-300">{co2}%</span>
            <input type="range" min="0" max="100" step="1" value={co2} onChange={(e) => setCo2(Number(e.target.value))} className="mt-2 block w-full accent-emerald-600" />
          </label>
          <label className="block text-sm font-semibold">
            Water temperature <span className="font-mono-data text-emerald-700 dark:text-emerald-300">{temperature} °C</span>
            <input type="range" min="5" max="50" step="1" value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} className="mt-2 block w-full accent-emerald-600" />
          </label>
          <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-500/15">
            <p className="text-[11px] font-bold uppercase text-emerald-800 dark:text-emerald-300">Oxygen production</p>
            <p className="font-mono-data text-3xl font-bold text-emerald-900 dark:text-emerald-100" aria-live="polite">
              {rate} <span className="text-sm">bubbles/min</span>
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={reset} className="min-h-[44px] rounded-xl border border-[var(--vg-border-hairline)] px-3 font-semibold hover:bg-[var(--vg-surface-elevated)]">Reset</button>
            <button type="button" onClick={log} className="min-h-[44px] rounded-xl bg-[#0F766E] px-3 font-semibold text-white hover:opacity-90">Log Reading</button>
          </div>
        </div>
      </div>
    </section>
  );
}
