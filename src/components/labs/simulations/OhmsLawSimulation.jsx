import { useMemo, useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';
import { LabMissionBar, LabPresetsRow, LabReadoutStrip } from '../LabInteractiveChrome';
import { LAB_PRESETS } from '../../../data/labMissions';
import { playClick, playSwitch } from '../../../utils/labSound';

const RESISTOR_STEPS = [5, 10, 20, 30, 50];

export default function OhmsLawSimulation({
  onLogObservation,
  onStepComplete,
  lowDataMode = false,
  isFullScale = false,
  soundMuted = false,
  onToggleSound,
}) {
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
  const resistorGlow = isOn ? Math.min(0.85, power / 10) : 0;

  const soundOpts = { muted: soundMuted, lowDataMode };

  const graphPoints = useMemo(
    () =>
      points
        .map((pt) => `${38 + Math.min(1, pt.current / 1.2) * 258},${137 - Math.min(1, pt.voltage / 12) * 112}`)
        .join(' '),
    [points]
  );

  const togglePower = () => {
    const next = !isOn;
    setIsOn(next);
    playSwitch(next, soundOpts);
  };

  const cycleResistor = () => {
    const idx = RESISTOR_STEPS.indexOf(resistance);
    const next = RESISTOR_STEPS[(idx + 1) % RESISTOR_STEPS.length];
    setResistance(next);
    playClick(soundOpts);
  };

  const applyPreset = (vals) => {
    if (vals.voltage !== undefined) setVoltage(vals.voltage);
    if (vals.resistance !== undefined) setResistance(vals.resistance);
    if (vals.mode !== undefined) setMode(vals.mode);
    if (vals.isOn !== undefined) setIsOn(vals.isOn);
    playClick(soundOpts);
  };

  const logReading = () => {
    if (!isOn) return;
    const reading = { voltage, current: measuredCurrent, resistance: effectiveResistance };
    setPoints((currentPoints) => [...currentPoints, reading]);
    onLogObservation?.(reading);
    onStepComplete?.();
    playClick(soundOpts);
  };

  const resetLocal = () => {
    setVoltage(6);
    setResistance(20);
    setIsOn(false);
    setMode('Single');
    setPoints([]);
    playSwitch(false, soundOpts);
  };

  const missionState = useMemo(
    () => ({ isOn, mode, current: measuredCurrent, power, voltage, resistance: effectiveResistance }),
    [isOn, mode, measuredCurrent, power, voltage, effectiveResistance]
  );

  return (
    <div className="space-y-4">
      {/* UNIFIED SINGLE-CARD LAB WORKBENCH: Mission + SVG + Readout + Controls */}
      <section
        className="w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
        aria-label="Ohm's law simulation"
      >
        <div className="p-2.5 sm:p-3 border-b border-[var(--vg-border-hairline)] space-y-2">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h2 className="font-display text-sm sm:text-base font-bold truncate">
              Ohm’s Law &amp; Circuits
            </h2>
            <span className="text-[11px] text-[var(--vg-ink-secondary)] shrink-0">
              Tap switch or resistor
            </span>
          </div>
          <LabMissionBar
            labId="lab-ohm"
            state={missionState}
            soundMuted={soundMuted}
            onToggleSound={onToggleSound}
            lowDataMode={lowDataMode}
          />
        </div>

        {/* Interactive SVG Stage */}
        <div className="bg-slate-50 dark:bg-black/40 px-2 py-2 sm:px-4 sm:py-3">
          <svg
            viewBox="0 0 380 210"
            role="img"
            aria-label={`Circuit ${isOn ? 'on' : 'off'}, current ${measuredCurrent.toFixed(2)} amperes`}
            className={`mx-auto block w-full ${isFullScale ? 'h-[260px] sm:h-[340px]' : 'h-[220px] sm:h-[260px]'}`}
          >
            {/* Circuit loop wires */}
            <path d="M62 48 H310 V164 H62 Z" fill="none" stroke={isOn ? '#334155' : '#94a3b8'} strokeWidth="4" strokeLinejoin="round" />

            {/* Animated charge dots scaled to current I */}
            {isOn && !shouldReduceMotion && Array.from({ length: 8 }, (_, index) => (
              <circle key={index} r="3.8" fill="#0A84FF">
                <animateMotion
                  dur={`${chargeDur.toFixed(2)}s`}
                  repeatCount="indefinite"
                  begin={`${(-index * chargeDur) / 8}s`}
                  path="M62 48 H310 V164 H62 Z"
                />
              </circle>
            ))}

            {/* Direct-tap Power / Switch block on left */}
            <g role="button" tabIndex={0} aria-label="Toggle power switch" onClick={togglePower} className="cursor-pointer">
              <rect x="34" y="76" width="56" height="58" rx="10" fill={isOn ? '#0F766E' : '#475569'} stroke="white" strokeWidth="2" />
              <text x="62" y="102" textAnchor="middle" fontSize="11" fontWeight="800" fill="white">
                {isOn ? 'ON' : 'OFF'}
              </text>
              <text x="62" y="118" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e2e8f0">
                {voltage}V
              </text>
            </g>

            {/* Analog Ammeter dial */}
            <g transform="translate(186 48)">
              <circle cx="0" cy="0" r="27" fill="white" stroke="#334155" strokeWidth="3" />
              <path d="M-18 8 A20 20 0 0 1 18 8" fill="none" stroke="#cbd5e1" strokeWidth="3" />
              <g style={{ transform: `rotate(${ammeterNeedleAngle}deg)`, transformOrigin: '0px 8px', transition: shouldReduceMotion ? 'none' : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
                <line x1="0" y1="8" x2="0" y2="-16" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" />
              </g>
              <circle cx="0" cy="8" r="3" fill="#0f172a" />
              <text x="0" y="21" textAnchor="middle" fontSize="9" fontWeight="700" fill="#334155">A</text>
            </g>

            {/* Analog Voltmeter dial */}
            <g transform="translate(310 106)">
              <circle cx="0" cy="0" r="27" fill="white" stroke="#334155" strokeWidth="3" />
              <path d="M-18 8 A20 20 0 0 1 18 8" fill="none" stroke="#cbd5e1" strokeWidth="3" />
              <g style={{ transform: `rotate(${voltmeterNeedleAngle}deg)`, transformOrigin: '0px 8px', transition: shouldReduceMotion ? 'none' : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
                <line x1="0" y1="8" x2="0" y2="-16" stroke="#0A84FF" strokeWidth="2.5" strokeLinecap="round" />
              </g>
              <circle cx="0" cy="8" r="3" fill="#0f172a" />
              <text x="0" y="21" textAnchor="middle" fontSize="9" fontWeight="700" fill="#334155">V</text>
            </g>

            {/* Direct-tap Resistor with warm glow */}
            <g role="button" tabIndex={0} aria-label="Cycle resistor value" onClick={cycleResistor} className="cursor-pointer">
              <rect x="142" y="144" width="88" height="40" rx="14" fill="#f59e0b" opacity={resistorGlow} style={{ transition: shouldReduceMotion ? 'none' : 'opacity 350ms ease' }} />
              <rect x="150" y="151" width="72" height="26" rx="6" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
              <path d="M156 164 l7 -7 7 14 7 -14 7 14 7 -14 7 7 6 0" fill="none" stroke="#92400e" strokeWidth="2.4" strokeLinejoin="round" />
              <text x="186" y="198" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">
                Tap R: {resistance} Ω ({mode})
              </text>
            </g>
          </svg>
        </div>

        {/* 1-Line Live Readout Strip */}
        <div className="px-3 py-2 border-y border-[var(--vg-border-hairline)] bg-[var(--vg-surface-elevated)]/60">
          <LabReadoutStrip
            items={[
              { label: 'I', value: `${measuredCurrent.toFixed(2)} A`, accent: true },
              { label: 'V', value: `${isOn ? voltage.toFixed(1) : '0.0'} V` },
              { label: 'R', value: `${effectiveResistance.toFixed(1)} Ω` },
              { label: 'P', value: `${power.toFixed(2)} W` },
            ]}
          />
        </div>

        {/* Compact Controls Directly Underneath Inside Same Card */}
        <div className="p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={togglePower}
              aria-pressed={isOn}
              className={`min-h-[38px] rounded-full px-4 text-xs font-bold text-white transition-colors ${isOn ? 'bg-[#0F766E]' : 'bg-slate-600'}`}
            >
              {isOn ? '● Power ON' : '○ Power OFF'}
            </button>
            <div className="flex gap-1.5">
              {['Single', 'Series', 'Parallel'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => { setMode(m); playClick(soundOpts); }}
                  aria-pressed={mode === m}
                  className={`min-h-[36px] px-3 rounded-full text-xs font-semibold border transition-colors ${
                    mode === m ? 'vg-bg-accent border-[var(--vg-accent)]' : 'border-[var(--vg-border-hairline)] text-[var(--vg-ink-secondary)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold">
            <label className="block">
              Voltage <span className="font-mono-data text-[var(--vg-accent-ink)]">{voltage.toFixed(1)} V</span>
              <input type="range" min="1.5" max="12" step="0.5" value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} className="mt-1.5 block w-full accent-blue-600" />
            </label>
            <label className="block">
              Resistance <span className="font-mono-data text-[var(--vg-accent-ink)]">{resistance} Ω</span>
              <input type="range" min="5" max="50" step="1" value={resistance} onChange={(e) => setResistance(Number(e.target.value))} className="mt-1.5 block w-full accent-blue-600" />
            </label>
          </div>

          <LabPresetsRow presets={LAB_PRESETS['lab-ohm']} onSelect={applyPreset} />

          <div className="flex gap-2 pt-1">
            <button type="button" onClick={logReading} disabled={!isOn} className="flex-1 min-h-[42px] rounded-xl vg-bg-accent px-4 text-xs sm:text-sm font-semibold disabled:opacity-45">
              Log Reading ({points.length})
            </button>
            <button type="button" onClick={resetLocal} className="min-h-[42px] rounded-xl border border-[var(--vg-border-hairline)] px-4 text-xs sm:text-sm font-semibold hover:bg-[var(--vg-surface-elevated)]">
              Reset
            </button>
          </div>
        </div>
      </section>

      {/* Secondary V vs I Graph placed CLEANLY BELOW the unified workbench card */}
      <div className="rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] p-3 sm:p-4">
        <div className="mb-1 flex items-center justify-between">
          <h3 className="font-bold text-sm text-[var(--vg-ink-primary)]">V vs I Graph</h3>
          <span className="font-mono-data text-xs text-[var(--vg-ink-secondary)]">R = V / I · {points.length} logged</span>
        </div>
        <svg viewBox="0 0 320 165" role="img" aria-label="Voltage versus current graph" className="w-full max-h-[200px]">
          <path d="M38 12 V137 H300" fill="none" stroke="#64748b" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4].map((tick) => (
            <g key={tick}>
              <path d={`M38 ${137 - tick * 28} H298`} stroke="#94a3b8" strokeOpacity="0.28" />
              <text x="30" y={141 - tick * 28} textAnchor="end" fontSize="9" fill="#94a3b8">{tick * 3}</text>
              <text x={38 + tick * 64} y="152" textAnchor="middle" fontSize="9" fill="#94a3b8">{(tick * 0.3).toFixed(1)}</text>
            </g>
          ))}
          <text x="168" y="164" textAnchor="middle" fontSize="9.5" fill="#94a3b8">Current (A)</text>
          <text x="11" y="78" textAnchor="middle" fontSize="9.5" fill="#94a3b8" transform="rotate(-90 11 78)">Voltage (V)</text>
          {points.length > 1 && <polyline points={graphPoints} fill="none" stroke="#0A84FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
          {points.map((pt, index) => (
            <circle key={`${pt.voltage}-${index}`} cx={38 + Math.min(1, pt.current / 1.2) * 258} cy={137 - Math.min(1, pt.voltage / 12) * 112} r="4.5" fill="#0A84FF" stroke="white" strokeWidth="1.5" />
          ))}
        </svg>
      </div>
    </div>
  );
}
