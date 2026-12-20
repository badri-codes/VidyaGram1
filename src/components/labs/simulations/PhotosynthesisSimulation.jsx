import { useMemo, useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';
import { LabMissionBar, LabPresetsRow, LabReadoutStrip } from '../LabInteractiveChrome';
import { LAB_PRESETS } from '../../../data/labMissions';
import { playClick } from '../../../utils/labSound';

const LAMP_STEPS = [20, 60, 100];

export default function PhotosynthesisSimulation({
  onLogObservation,
  onStepComplete,
  lowDataMode = false,
  isFullScale = false,
  soundMuted = false,
  onToggleSound,
}) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [light, setLight] = useState(65);
  const [co2, setCo2] = useState(50);
  const [temperature, setTemperature] = useState(25);

  const soundOpts = { muted: soundMuted, lowDataMode };

  const lightRate = light / 100;
  const co2Rate = co2 / 100;
  const tempRate = Math.max(0, 1 - Math.abs(temperature - 30) / 30);
  const limiting = lightRate <= co2Rate && lightRate <= tempRate ? 'Light' : co2Rate <= tempRate ? 'CO₂' : 'Temperature';
  const rate = Math.round(Math.min(lightRate, co2Rate, tempRate) * 36);
  const gasPocketHeight = Math.min(46, 8 + rate * 1.05);
  const beamOpacity = 0.08 + lightRate * 0.45;
  const bubbleDur = Math.max(0.9, 3.2 - (rate / 36) * 2.1);

  const bubbles = useMemo(
    () => Array.from({ length: Math.min(rate, 16) }, (_, i) => ({ x: 214 + (i % 4) * 10, delay: `${(i * 0.22) % 2.4}s`, r: 2.5 + (i % 3) })),
    [rate]
  );

  const cycleLamp = () => {
    const next = LAMP_STEPS.find((step) => step > light) ?? LAMP_STEPS[0];
    setLight(next);
    playClick(soundOpts);
  };

  const applyPreset = (vals) => {
    if (vals.rate !== undefined && vals.rate >= 35) {
      setLight(100);
      setCo2(100);
      setTemperature(30);
    } else if (vals.limiting === 'Temperature') {
      setLight(85);
      setCo2(85);
      setTemperature(45);
    } else if (vals.limiting === 'Light') {
      setLight(12);
      setCo2(75);
      setTemperature(28);
    } else {
      if (vals.light !== undefined) setLight(vals.light);
      if (vals.temperature !== undefined) setTemperature(vals.temperature);
    }
    playClick(soundOpts);
  };

  const log = () => {
    onLogObservation?.({ lightPercent: light, co2Percent: co2, temperatureC: temperature, bubblesPerMinute: rate, limitingFactor: limiting });
    onStepComplete?.();
    playClick(soundOpts);
  };

  const reset = () => {
    setLight(65);
    setCo2(50);
    setTemperature(25);
    playClick(soundOpts);
  };

  const missionState = useMemo(
    () => ({ rate, light, temperature, limiting }),
    [rate, light, temperature, limiting]
  );

  return (
    <div className="space-y-4">
      {/* UNIFIED SINGLE-CARD LAB WORKBENCH: Mission + SVG + Readout + Controls */}
      <section
        aria-label="Photosynthesis simulation"
        className="w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
      >
        <div className="p-2.5 sm:p-3 border-b border-[var(--vg-border-hairline)] space-y-2">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h2 className="font-display text-sm sm:text-base font-bold truncate">
              Photosynthesis in Hydrilla
            </h2>
            <span className="text-[11px] text-[var(--vg-ink-secondary)] shrink-0">
              Tap lamp to adjust light
            </span>
          </div>
          <LabMissionBar
            labId="lab-photosynthesis"
            state={missionState}
            soundMuted={soundMuted}
            onToggleSound={onToggleSound}
            lowDataMode={lowDataMode}
          />
        </div>

        {/* Interactive SVG Stage */}
        <div className="bg-slate-50 dark:bg-black/40 px-2 py-2 sm:px-4 sm:py-3">
          <svg
            viewBox="0 0 500 290"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label={`Hydrilla setup producing ${rate} oxygen bubbles per minute; limiting factor ${limiting}`}
            className={`mx-auto block w-full ${isFullScale ? 'h-[260px] sm:h-[340px]' : 'h-[220px] sm:h-[260px]'}`}
          >
            <rect x="12" y="10" width="476" height="270" rx="16" fill="#f8fafc" stroke="#cbd5e1" />

            {/* Direct-tap lamp light source & beams */}
            <g
              role="button"
              tabIndex={0}
              aria-label="Cycle lamp light intensity"
              onClick={cycleLamp}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cycleLamp(); } }}
              className="cursor-pointer"
            >
              <polygon points="416,74 120,108 120,228 422,84" fill="#fde047" opacity={beamOpacity} style={{ transition: shouldReduceMotion ? 'none' : 'opacity 300ms ease' }} />
              <circle cx="430" cy="64" r="22" fill={light > 10 ? '#facc15' : '#cbd5e1'} opacity={0.4 + lightRate * 0.6} />
              <circle cx="430" cy="64" r="11" fill={light > 10 ? '#fef08a' : '#e2e8f0'} />
              <text x="430" y="104" textAnchor="middle" fontSize="11" fontWeight="700" fill="#854d0e">{light}%</text>
              <text x="430" y="118" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#64748b">Tap</text>
            </g>

            {/* Water beaker */}
            <rect x="112" y="98" width="224" height="150" rx="20" fill="#bae6fd" fillOpacity="0.72" stroke="#475569" strokeWidth="4" />
            <path d="M112 128 Q165 116 224 128 T336 128" fill="none" stroke="#0284c7" strokeWidth="3.5" />

            {/* Funnel */}
            <path d="M156 128 L224 78 L292 128 Z" fill="#e2e8f0" fillOpacity="0.7" stroke="#475569" strokeWidth="3" />

            {/* Inverted test tube + rising O2 gas pocket */}
            <path d="M198 96 V34 Q198 24 209 24 H239 Q250 24 250 34 V96" fill="#dbeafe" fillOpacity="0.75" stroke="#475569" strokeWidth="3.5" />
            <rect
              x="200"
              y="26"
              width="48"
              height={gasPocketHeight}
              rx="8"
              fill="#ffffff"
              fillOpacity="0.92"
              style={{ transition: shouldReduceMotion ? 'none' : 'height 500ms ease' }}
            />
            <text x="224" y="44" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f766e">O₂</text>

            {/* Hydrilla stem & leaves */}
            <path d="M222 232 Q208 210 226 188 Q204 176 224 156 Q212 140 224 126" fill="none" stroke="#15803d" strokeWidth="7" strokeLinecap="round" />
            <path d="M220 198 q-32 -12 -24 -28 q20 0 28 18 M224 168 q26 -16 30 -30 q-22 2 -30 22 M222 142 q-22 -12 -20 -24" fill="#22c55e" stroke="#166534" strokeWidth="1.5" />

            {/* Continuous oxygen bubble stream */}
            {bubbles.map((bubble, i) => (
              <circle
                key={i}
                cx={bubble.x}
                cy="154"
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

            <text x="224" y="268" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
              Hydrilla · {rate} O₂ bubbles/min
            </text>
          </svg>
        </div>

        {/* 1-Line Live Readout Strip */}
        <div className="px-3 py-2 border-y border-[var(--vg-border-hairline)] bg-[var(--vg-surface-elevated)]/60">
          <LabReadoutStrip
            items={[
              { label: 'Rate', value: `${rate}/min`, accent: true },
              { label: 'Limiting', value: limiting },
              { label: 'Light', value: `${light}%` },
              { label: 'CO₂', value: `${co2}%` },
              { label: 'Temp', value: `${temperature}°C` },
            ]}
          />
        </div>

        {/* Compact Controls Directly Underneath Inside Same Card */}
        <div className="p-3 sm:p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-semibold">
            <label className="block">
              Light <span className="font-mono-data text-emerald-700 dark:text-emerald-300">{light}%</span>
              <input type="range" min="0" max="100" step="1" value={light} onChange={(e) => setLight(Number(e.target.value))} className="mt-1.5 block w-full accent-emerald-600" />
            </label>
            <label className="block">
              CO₂ <span className="font-mono-data text-emerald-700 dark:text-emerald-300">{co2}%</span>
              <input type="range" min="0" max="100" step="1" value={co2} onChange={(e) => setCo2(Number(e.target.value))} className="mt-1.5 block w-full accent-emerald-600" />
            </label>
            <label className="block">
              Temp <span className="font-mono-data text-emerald-700 dark:text-emerald-300">{temperature} °C</span>
              <input type="range" min="5" max="50" step="1" value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} className="mt-1.5 block w-full accent-emerald-600" />
            </label>
          </div>

          <LabPresetsRow presets={LAB_PRESETS['lab-photosynthesis']} onSelect={applyPreset} />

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

      {/* Secondary Rate vs Limiting Factor chart placed CLEANLY BELOW the unified workbench card */}
      <div className="rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] p-3 sm:p-4">
        <div className="mb-1 flex items-center justify-between">
          <h3 className="font-bold text-sm text-[var(--vg-ink-primary)]">Rate vs limiting factor</h3>
          <span className="font-mono-data text-xs text-[var(--vg-ink-secondary)]">{rate} bubbles/min</span>
        </div>
        <svg viewBox="0 0 380 140" role="img" aria-label="Photosynthesis rate bar chart by environmental factor" className="w-full max-h-[180px]">
          <path d="M42 12 V112 H366" fill="none" stroke="#64748b" strokeWidth="1.8" />
          {[
            { name: 'Light', val: lightRate },
            { name: 'CO₂', val: co2Rate },
            { name: 'Temp', val: tempRate, key: 'Temperature' },
          ].map((item, i) => (
            <g key={item.name}>
              <rect
                x={86 + i * 94}
                y={112 - item.val * 94}
                width="48"
                height={item.val * 94}
                rx="6"
                fill={(item.key || item.name) === limiting ? '#ea580c' : '#10b981'}
                style={{ transition: shouldReduceMotion ? 'none' : 'y 320ms ease, height 320ms ease' }}
              />
              <text x={110 + i * 94} y="130" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">
                {item.name}
              </text>
            </g>
          ))}
        </svg>
        <p className="text-xs font-semibold text-[var(--vg-ink-secondary)]">
          Limiting factor: <span className="text-amber-600 dark:text-amber-400">{limiting}</span>
        </p>
      </div>
    </div>
  );
}
