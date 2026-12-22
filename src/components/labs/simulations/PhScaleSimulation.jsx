import { useMemo, useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';
import { LabMissionBar, LabPresetsRow, LabReadoutStrip } from '../LabInteractiveChrome';
import { LAB_PRESETS } from '../../../data/labMissions';
import { playClick, playDrop } from '../../../utils/labSound';

const SAMPLES = [
  { sample: 'Lemon Juice', ph: 2.2, color: '#ef4444' },
  { sample: 'Dilute HCl', ph: 1.2, color: '#dc2626' },
  { sample: 'Distilled Water', ph: 7, color: '#22c55e' },
  { sample: 'Baking Soda', ph: 8.5, color: '#84cc16' },
  { sample: 'Soap Solution', ph: 10, color: '#0ea5e9' },
  { sample: 'Dilute NaOH', ph: 13, color: '#0A84FF' },
];

const natureFor = (ph) => (ph < 7 ? 'Acidic' : ph > 7 ? 'Basic' : 'Neutral');

export default function PhScaleSimulation({
  onLogObservation,
  onStepComplete,
  lowDataMode = false,
  isFullScale = false,
  soundMuted = false,
  onToggleSound,
}) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [sampleIndex, setSampleIndex] = useState(0);
  const [dispensed, setDispensed] = useState(false);
  const [dropping, setDropping] = useState(false);
  const [logged, setLogged] = useState(false);

  const selected = SAMPLES[sampleIndex];
  const markerX = 26 + (selected.ph / 14) * 308;
  const soundOpts = { muted: soundMuted, lowDataMode };

  const chooseSample = (index) => {
    setSampleIndex(index);
    setDispensed(false);
    setDropping(false);
    setLogged(false);
    playClick(soundOpts);
  };

  const dispense = () => {
    setDropping(true);
    setDispensed(true);
    setLogged(false);
    playDrop(soundOpts);
    window.setTimeout(() => setDropping(false), 1000);
  };

  const applyPreset = (vals) => {
    const idx = SAMPLES.findIndex((s) => Math.abs(s.ph - vals.ph) < 0.5);
    if (idx >= 0) setSampleIndex(idx);
    setDispensed(true);
    setDropping(true);
    setLogged(false);
    playDrop(soundOpts);
    window.setTimeout(() => setDropping(false), 900);
  };

  const logReading = () => {
    if (!dispensed || logged) return;
    onLogObservation?.({ sample: selected.sample, ph: selected.ph, nature: natureFor(selected.ph) });
    onStepComplete?.();
    setLogged(true);
    playClick(soundOpts);
  };

  const resetLocal = () => {
    setSampleIndex(0);
    setDispensed(false);
    setDropping(false);
    setLogged(false);
    playClick(soundOpts);
  };

  const missionState = useMemo(() => ({ dispensed, ph: selected.ph }), [dispensed, selected.ph]);

  return (
    <div className="space-y-4">
      {/* UNIFIED SINGLE-CARD WORKBENCH */}
      <section
        className="w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
        aria-label="pH scale simulation"
      >
        <div className="p-2.5 sm:p-3 border-b border-[var(--vg-border-hairline)] space-y-2">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h2 className="font-display text-sm sm:text-base font-bold truncate">
              pH Scale &amp; Indicator
            </h2>
            <span className="text-[11px] text-[var(--vg-ink-secondary)] shrink-0">
              Tap tube or dropper
            </span>
          </div>
          <LabMissionBar
            labId="lab-ph"
            state={missionState}
            soundMuted={soundMuted}
            onToggleSound={onToggleSound}
            lowDataMode={lowDataMode}
          />
        </div>

        {/* SVG Stage */}
        <div className="bg-[var(--vg-lab-bg)] px-2 py-2 sm:px-4 sm:py-3">
          <svg
            viewBox="0 0 380 205"
            role="img"
            aria-label={`Dropper adds ${selected.sample} to universal indicator paper`}
            className={`mx-auto block w-full ${isFullScale ? 'h-[250px] sm:h-[320px]' : 'h-[220px] sm:h-[255px]'}`}
          >
            <defs>
              <linearGradient id="ph-spectrum" x1="0" x2="1">
                <stop offset="0%" stopColor="#dc2626" /><stop offset="18%" stopColor="#f97316" /><stop offset="36%" stopColor="#eab308" /><stop offset="50%" stopColor="#22c55e" /><stop offset="66%" stopColor="#06b6d4" /><stop offset="82%" stopColor="#3b82f6" /><stop offset="100%" stopColor="#0A84FF" />
              </linearGradient>
              <radialGradient id="ph-spread" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={selected.color} stopOpacity="1" />
                <stop offset="100%" stopColor={selected.color} stopOpacity="0.18" />
              </radialGradient>
              <clipPath id="paper-clip"><rect x="122" y="150" width="160" height="18" rx="4" /></clipPath>
            </defs>

            {/* Direct-tap sample tubes */}
            {[0, 1, 2].map((i) => {
              const targetIdx = i === 0 ? sampleIndex : (sampleIndex + i) % SAMPLES.length;
              const s = SAMPLES[targetIdx];
              const tx = 20 + i * 28;
              return (
                <g key={i} role="button" tabIndex={0} onClick={() => chooseSample(targetIdx)} className="cursor-pointer">
                  <rect x={tx} y="106" width="18" height="62" rx="9" fill="#ffffff" stroke={i === 0 ? '#0A84FF' : '#64748b'} strokeWidth={i === 0 ? '2.5' : '1.8'} />
                  <rect x={tx + 2} y="130" width="14" height="36" rx="7" fill={s.color} opacity="0.82" />
                  <ellipse cx={tx + 9} cy="130" rx="7" ry="2.2" fill="white" fillOpacity="0.55" className={!shouldReduceMotion ? 'vg-field-pulse' : ''} />
                </g>
              );
            })}
            <text x="58" y="186" textAnchor="middle" fontSize="10" fill="var(--vg-lab-muted)">Tap tubes</text>

            {/* Universal indicator strip */}
            <rect x="114" y="144" width="176" height="30" rx="8" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
            <rect x="122" y="150" width="160" height="18" rx="4" fill="#fef3c7" />
            <g clipPath="url(#paper-clip)">
              <circle cx="202" cy="159" r={dispensed ? 96 : 0} fill="url(#ph-spread)" style={{ transition: shouldReduceMotion ? 'none' : 'r 900ms cubic-bezier(0.22, 1, 0.36, 1)' }} />
            </g>
            <text x="202" y="192" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--vg-lab-muted)">Indicator paper strip</text>

            {/* Direct-tap dropper */}
            <g role="button" tabIndex={0} aria-label="Dispense drop" onClick={dispense} transform="translate(188 12)" className="cursor-pointer">
              <rect x="4" y="0" width="20" height="22" rx="10" fill="#0A84FF" />
              <rect x="6" y="20" width="16" height="58" rx="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
              <rect x="8" y="42" width="12" height="33" rx="2" fill={selected.color} opacity="0.88" />
              <polygon points="9,78 19,78 14,92" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
            </g>

            {(dropping || (dispensed && !shouldReduceMotion)) && (
              <path d="M202 102 C196 111 198 117 202 118 C206 117 208 111 202 102Z" fill={selected.color} className={!shouldReduceMotion ? 'vg-drop-fall' : ''} opacity={dropping ? 1 : 0.72} />
            )}
          </svg>
        </div>

        {/* 1-Line Live Readout Strip */}
        <div className="px-3 py-2 border-y border-[var(--vg-border-hairline)] bg-[var(--vg-surface-elevated)]/60">
          <LabReadoutStrip
            items={[
              { label: 'Sample', value: selected.sample },
              { label: 'pH', value: dispensed ? selected.ph.toFixed(1) : '—', accent: true },
              { label: 'Nature', value: dispensed ? natureFor(selected.ph) : 'Tap dropper', accent: true },
            ]}
          />
        </div>

        {/* Controls Inside Same Card */}
        <div className="p-3 sm:p-4 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {SAMPLES.map((item, idx) => (
              <button
                key={item.sample}
                type="button"
                onClick={() => chooseSample(idx)}
                aria-pressed={idx === sampleIndex}
                className={`min-h-[40px] rounded-xl border px-2.5 py-1.5 text-left text-xs transition-colors ${
                  idx === sampleIndex
                    ? 'border-[#0F766E] bg-emerald-50 font-semibold text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200'
                    : 'border-[var(--vg-border-hairline)] hover:bg-[var(--vg-surface-elevated)]'
                }`}
              >
                <span className="block truncate">{item.sample}</span>
              </button>
            ))}
          </div>

          <LabPresetsRow presets={LAB_PRESETS['lab-ph']} onSelect={applyPreset} />

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={dispense} className="flex-1 min-w-[115px] min-h-[42px] rounded-xl vg-bg-accent px-4 text-xs sm:text-sm font-semibold">
              Dispense Drop
            </button>
            <button type="button" onClick={logReading} disabled={!dispensed || logged} className="flex-1 min-w-[115px] min-h-[42px] rounded-xl bg-[#0F766E] px-4 text-xs sm:text-sm font-semibold text-white disabled:opacity-45">
              {logged ? 'Logged ✓' : 'Log Reading'}
            </button>
            <button type="button" onClick={resetLocal} className="min-h-[42px] rounded-xl border border-[var(--vg-border-hairline)] px-3.5 text-xs sm:text-sm font-semibold">
              Reset
            </button>
          </div>
        </div>
      </section>

      {/* Secondary pH Spectrum Chart BELOW Unified Card */}
      <div className="rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] p-3 sm:p-4">
        <div className="flex items-center justify-between text-xs font-semibold text-[var(--vg-ink-secondary)]">
          <span>Acidic (0)</span>
          <span>Neutral (7)</span>
          <span>Basic (14)</span>
        </div>
        <svg viewBox="0 0 360 66" role="img" aria-label={`pH color scale 0 to 14, current pH ${selected.ph}`} className="mt-1 h-auto w-full">
          <rect x="18" y="12" width="324" height="20" rx="10" fill="url(#ph-spectrum)" />
          <g style={{ transform: `translateX(${markerX}px)`, transition: shouldReduceMotion ? 'none' : 'transform 400ms ease' }}>
            <path d="M0 7 l-5 -7 h10Z" fill="currentColor" />
            <circle cx="0" cy="22" r="5.5" fill="white" stroke="#0f172a" strokeWidth="2.5" />
          </g>
          {Array.from({ length: 15 }, (_, value) => (
            <text key={value} x={26 + (value / 14) * 308} y="52" textAnchor="middle" fontSize="9" fill="var(--vg-lab-muted)">{value}</text>
          ))}
        </svg>
      </div>
    </div>
  );
}
