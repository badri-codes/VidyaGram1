import { useMemo, useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';
import { LabMissionBar, LabPresetsRow, LabReadoutStrip } from '../LabInteractiveChrome';
import { LAB_PRESETS } from '../../../data/labMissions';
import { playClick, playSwitch } from '../../../utils/labSound';

export default function ElectromagnetSimulation({
  onLogObservation,
  onStepComplete,
  lowDataMode = false,
  isFullScale = false,
  soundMuted = false,
  onToggleSound,
}) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [power, setPower] = useState(false);
  const [reversed, setReversed] = useState(false);
  const [turns, setTurns] = useState(20);
  const [current, setCurrent] = useState(1.5);

  const soundOpts = { muted: soundMuted, lowDataMode };

  const strength = power ? (turns * current) / 35 : 0;
  const clips = Math.min(12, Math.floor(strength * 1.8));
  const polarity = power ? (reversed ? 'S ← N' : 'N → S') : 'OFF';
  const compassAngle = power ? (reversed ? -145 : 35) : -90;
  const fieldScale = power ? 0.92 + Math.min(0.24, strength * 0.07) : 0.85;
  const coilCount = Math.min(12, Math.max(4, Math.round(turns / 4)));

  const togglePower = () => {
    const next = !power;
    setPower(next);
    playSwitch(next, soundOpts);
  };

  const flipPolarity = () => {
    setReversed((prev) => !prev);
    playClick(soundOpts);
  };

  const applyPreset = (vals) => {
    if (vals.power !== undefined) setPower(vals.power);
    if (vals.reversed !== undefined) setReversed(vals.reversed);
    if (vals.turns !== undefined) setTurns(vals.turns);
    if (vals.clips !== undefined && vals.clips >= 10) {
      setPower(true);
      setTurns(vals.turns ?? 45);
      setCurrent(3.0);
    }
    playClick(soundOpts);
  };

  const log = () => {
    onLogObservation?.({
      power: power ? 'ON' : 'OFF',
      polarity,
      turns,
      currentA: Number(current.toFixed(1)),
      paperclipsLifted: clips,
    });
    onStepComplete?.();
    playClick(soundOpts);
  };

  const reset = () => {
    setPower(false);
    setReversed(false);
    setTurns(20);
    setCurrent(1.5);
    playSwitch(false, soundOpts);
  };

  const missionState = useMemo(
    () => ({ clips, power, reversed, turns }),
    [clips, power, reversed, turns]
  );

  return (
    <section
      aria-label="Electromagnet simulation"
      className="w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
    >
      <div className="p-2.5 sm:p-3 border-b border-[var(--vg-border-hairline)] space-y-2">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="font-display text-sm sm:text-base font-bold truncate">
            Electromagnet &amp; Solenoid
          </h2>
          <span className="text-[11px] text-[var(--vg-ink-secondary)] shrink-0">
            Tap coil or compass
          </span>
        </div>
        <LabMissionBar
          labId="lab-electromagnet"
          state={missionState}
          soundMuted={soundMuted}
          onToggleSound={onToggleSound}
          lowDataMode={lowDataMode}
        />
      </div>

      {/* Interactive SVG Stage */}
      <div className="bg-slate-50 dark:bg-black/40 px-2 py-2 sm:px-4 sm:py-3">
        <svg
          viewBox="0 0 540 285"
          role="img"
          aria-label={`Electromagnet ${power ? 'on' : 'off'}, ${clips} paperclips lifted, polarity ${polarity}`}
          className={`mx-auto block w-full ${isFullScale ? 'h-[260px] sm:h-[340px]' : 'h-[220px] sm:h-[260px]'}`}
        >
          <rect x="18" y="10" width="504" height="265" rx="18" fill="#f8fafc" stroke="#cbd5e1" />

          {/* Pulsing magnetic field loops */}
          <g
            fill="none"
            stroke={power ? '#0A84FF' : '#cbd5e1'}
            strokeWidth={power ? '2.5' : '1.5'}
            className={power && !shouldReduceMotion ? 'vg-field-pulse' : ''}
            style={{
              transformOrigin: '278px 118px',
              transform: `scale(${fieldScale})`,
              transition: shouldReduceMotion ? 'none' : 'transform 450ms ease, stroke 250ms ease',
            }}
          >
            {[0, 1, 2].map((i) => (
              <ellipse
                key={i}
                cx="278"
                cy="118"
                rx={136 + i * 26}
                ry={44 + i * 19}
                strokeDasharray="10 8"
                className={power && !shouldReduceMotion ? 'vg-ray-pulse' : ''}
                opacity={power ? 0.85 - i * 0.18 : 0.35}
              />
            ))}
          </g>

          {/* Direct-tap Iron core & copper coil to toggle power */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Toggle electromagnet power"
            onClick={togglePower}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePower(); } }}
            className="cursor-pointer"
          >
            <rect x="165" y="94" width="226" height="48" rx="14" fill="#64748b" stroke="#334155" strokeWidth="3.5" />
            <text x="278" y="124" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="white">
              IRON CORE · {power ? 'ON' : 'OFF'}
            </text>

            {Array.from({ length: coilCount }, (_, i) => {
              const x = 186 + (i / Math.max(1, coilCount - 1)) * 184;
              return (
                <path
                  key={i}
                  d={`M${x} 84 q-10 34 0 68`}
                  fill="none"
                  stroke={power ? '#d97706' : '#64748b'}
                  strokeWidth="5"
                  strokeLinecap="round"
                  style={{ transition: shouldReduceMotion ? 'none' : 'stroke 250ms ease' }}
                />
              );
            })}
          </g>

          <text x="278" y="42" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">
            {turns} turns · {current.toFixed(1)} A
          </text>

          {/* Polarity indicators */}
          <text x="150" y="124" textAnchor="end" fontSize="17" fontWeight="800" fill={power ? '#0A84FF' : '#94a3b8'}>
            {power ? (reversed ? 'S' : 'N') : ''}
          </text>
          <text x="406" y="124" textAnchor="start" fontSize="17" fontWeight="800" fill={power ? '#dc2626' : '#94a3b8'}>
            {power ? (reversed ? 'N' : 'S') : ''}
          </text>

          {/* Direct-tap Compass to flip battery polarity */}
          <g
            transform="translate(82 212)"
            role="button"
            tabIndex={0}
            aria-label="Flip battery polarity"
            onClick={flipPolarity}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipPolarity(); } }}
            className="cursor-pointer"
          >
            <circle cx="0" cy="0" r="28" fill="white" stroke="#334155" strokeWidth="3" />
            <text x="0" y="-15" textAnchor="middle" fontSize="8" fontWeight="700" fill="#64748b">N</text>
            <g
              style={{
                transform: `rotate(${compassAngle}deg)`,
                transition: shouldReduceMotion ? 'none' : 'transform 600ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <polygon points="0,-20 4.5,0 -4.5,0" fill={power ? '#dc2626' : '#64748b'} />
              <polygon points="0,20 4.5,0 -4.5,0" fill="#334155" />
              <circle cx="0" cy="0" r="3.5" fill="white" stroke="#0f172a" strokeWidth="1.5" />
            </g>
            <text x="0" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">Tap to flip</text>
          </g>

          {/* Paperclips lifting dynamically to the nail */}
          {Array.from({ length: 12 }, (_, i) => {
            const lifted = i < clips;
            const col = i % 6;
            const row = Math.floor(i / 6);
            const baseX = 195 + col * 29;
            const baseY = lifted ? 144 + row * 17 : 210 + row * 19;
            return (
              <g
                key={i}
                style={{
                  transform: `translate(${baseX}px, ${baseY}px)`,
                  transition: shouldReduceMotion ? 'none' : `transform ${340 + i * 25}ms cubic-bezier(0.34, 1.4, 0.64, 1)`,
                }}
              >
                <path
                  d="M0 0 v15 a6 6 0 0 0 12 0 V0"
                  fill="none"
                  stroke={lifted ? '#0f172a' : '#94a3b8'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          <text x="278" y="264" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0f172a">
            Paperclips lifted: {clips} / 12 · {polarity}
          </text>
        </svg>
      </div>

      {/* 1-Line Live Readout Strip */}
      <div className="px-3 py-2 border-y border-[var(--vg-border-hairline)] bg-[var(--vg-surface-elevated)]/60">
        <LabReadoutStrip
          items={[
            { label: 'Clips', value: `${clips}/12`, accent: true },
            { label: 'Strength', value: strength.toFixed(2) },
            { label: 'Turns', value: `${turns} N` },
            { label: 'I', value: `${current.toFixed(1)} A` },
            { label: 'Polarity', value: polarity },
          ]}
        />
      </div>

      {/* Compact Controls Directly Underneath Inside Same Card */}
      <div className="p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={togglePower}
            aria-pressed={power}
            className={`min-h-[38px] rounded-full px-4 text-xs font-bold text-white transition-colors ${power ? 'bg-[#0F766E]' : 'bg-slate-600'}`}
          >
            {power ? '● Power ON' : '○ Power OFF'}
          </button>
          <button
            type="button"
            onClick={flipPolarity}
            className="min-h-[38px] rounded-full border border-[var(--vg-border-hairline)] px-3.5 text-xs font-semibold hover:bg-[var(--vg-surface-elevated)]"
          >
            Flip Polarity <span className="font-mono-data">{reversed ? '(−/+)' : '(+/−)'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold">
          <label className="block">
            Coil turns <span className="font-mono-data text-[var(--vg-accent-ink)]">{turns} N</span>
            <input type="range" min="5" max="50" step="1" value={turns} onChange={(e) => setTurns(Number(e.target.value))} className="mt-1.5 block w-full accent-blue-600" />
          </label>
          <label className="block">
            Current <span className="font-mono-data text-[var(--vg-accent-ink)]">{current.toFixed(1)} A</span>
            <input type="range" min="0.2" max="3" step="0.1" value={current} onChange={(e) => setCurrent(Number(e.target.value))} className="mt-1.5 block w-full accent-blue-600" />
          </label>
        </div>

        <LabPresetsRow presets={LAB_PRESETS['lab-electromagnet']} onSelect={applyPreset} />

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
