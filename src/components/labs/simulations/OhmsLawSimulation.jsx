import { useMemo, useState } from 'react';
import { useApp } from '../../../context/AppContext';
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
  const { t } = useApp();
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [voltage, setVoltage] = useState(6);
  const [resistance, setResistance] = useState(20); // R1 (or R in Single mode)
  const [resistance2, setResistance2] = useState(20); // R2 (used in Series & Parallel modes)
  const [isOn, setIsOn] = useState(false);
  const [mode, setMode] = useState('Single');
  const [points, setPoints] = useState([]);

  // Exact circuit physics for all 3 topologies
  const r1 = resistance;
  const r2 = resistance2;
  const effectiveResistance =
    mode === 'Series'
      ? r1 + r2
      : mode === 'Parallel'
        ? (r1 * r2) / (r1 + r2)
        : r1;

  const measuredCurrent = isOn ? voltage / effectiveResistance : 0; // I_total
  const power = isOn ? voltage * measuredCurrent : 0;

  // Branch/drop calculations
  const v1 = mode === 'Series' ? measuredCurrent * r1 : isOn ? voltage : 0;
  const v2 = mode === 'Series' ? measuredCurrent * r2 : isOn ? voltage : 0;
  const i1 = mode === 'Parallel' ? (isOn ? voltage / r1 : 0) : measuredCurrent;
  const i2 = mode === 'Parallel' ? (isOn ? voltage / r2 : 0) : measuredCurrent;

  const ammeterNeedleAngle = -60 + Math.min(1, measuredCurrent / 2.0) * 120;
  const voltmeterNeedleAngle = -60 + (isOn ? Math.min(1, voltage / 12) * 120 : 0);

  // Animation durations inversely proportional to current magnitude
  const dotDuration = (amps, base = 2.6) => Math.max(0.45, Math.min(4.0, base / Math.max(0.18, amps)));
  const mainDur = dotDuration(measuredCurrent, 2.4);
  const branch1Dur = dotDuration(i1, 2.0);
  const branch2Dur = dotDuration(i2, 2.0);

  const glowFromPower = (p) => (isOn ? Math.min(0.8, p / 6) : 0);
  const singleGlow = glowFromPower(power);
  const r1Glow = glowFromPower(mode === 'Series' ? i1 * v1 : mode === 'Parallel' ? i1 * voltage : power);
  const r2Glow = glowFromPower(mode === 'Series' ? i2 * v2 : mode === 'Parallel' ? i2 * voltage : power);

  const soundOpts = { muted: soundMuted, lowDataMode };

  // Dynamic graph scaling so high Parallel currents stay inside plot
  const maxGraphI = Math.max(1.2, Math.ceil((Math.max(measuredCurrent, ...points.map((p) => p.current)) * 1.15) / 0.4) * 0.4);
  const toGraphX = (currentVal) => 42 + Math.min(1, currentVal / maxGraphI) * 252;
  const toGraphY = (voltVal) => 136 - Math.min(1, voltVal / 12) * 112;

  const graphPoints = useMemo(
    () => points.map((pt) => `${toGraphX(pt.current)},${toGraphY(pt.voltage)}`).join(' '),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [points, maxGraphI]
  );

  // Theoretical slope line (V = I * R_eq) updates immediately when toggling Single / Series / Parallel
  const slopeEndV = Math.min(12, maxGraphI * effectiveResistance);
  const slopeEndI = slopeEndV / effectiveResistance;

  const togglePower = () => {
    const next = !isOn;
    setIsOn(next);
    playSwitch(next, soundOpts);
  };

  const cycleResistor = (which = 1) => {
    const current = which === 1 ? resistance : resistance2;
    const idx = RESISTOR_STEPS.indexOf(current);
    const next = RESISTOR_STEPS[(idx + 1) % RESISTOR_STEPS.length];
    if (which === 1) setResistance(next);
    else setResistance2(next);
    playClick(soundOpts);
  };

  const applyPreset = (vals) => {
    if (vals.voltage !== undefined) setVoltage(vals.voltage);
    if (vals.resistance !== undefined) {
      setResistance(vals.resistance);
      setResistance2(vals.resistance2 !== undefined ? vals.resistance2 : vals.resistance);
    }
    if (vals.mode !== undefined) setMode(vals.mode);
    if (vals.isOn !== undefined) setIsOn(vals.isOn);
    playClick(soundOpts);
  };

  const logReading = () => {
    if (!isOn) return;
    const reading = {
      voltage,
      current: Number(measuredCurrent.toFixed(3)),
      resistance: Number(effectiveResistance.toFixed(2)),
    };
    setPoints((currentPoints) => [...currentPoints, reading]);
    onLogObservation?.(reading);
    onStepComplete?.();
    playClick(soundOpts);
  };

  const resetLocal = () => {
    setVoltage(6);
    setResistance(20);
    setResistance2(20);
    setIsOn(false);
    setMode('Single');
    setPoints([]);
    playSwitch(false, soundOpts);
  };

  const missionState = useMemo(
    () => ({ isOn, mode, current: measuredCurrent, power, voltage, resistance: effectiveResistance }),
    [isOn, mode, measuredCurrent, power, voltage, effectiveResistance]
  );

  const wireColor = isOn ? 'var(--vg-lab-wire)' : 'var(--vg-lab-wire-off)';
  const modeLabel =
    mode === 'Series'
      ? t('ohm_mode_series')
      : mode === 'Parallel'
        ? t('ohm_mode_parallel')
        : t('ohm_mode_single');

  const readoutItems =
    mode === 'Series'
      ? [
          { label: 'R_eq', value: `${effectiveResistance.toFixed(1)} Ω` },
          { label: 'I', value: `${measuredCurrent.toFixed(2)} A`, accent: true },
          { label: 'V₁', value: `${v1.toFixed(2)} V` },
          { label: 'V₂', value: `${v2.toFixed(2)} V` },
        ]
      : mode === 'Parallel'
        ? [
            { label: 'R_eq', value: `${effectiveResistance.toFixed(2)} Ω` },
            { label: 'I_total', value: `${measuredCurrent.toFixed(2)} A`, accent: true },
            { label: 'I₁', value: `${i1.toFixed(2)} A` },
            { label: 'I₂', value: `${i2.toFixed(2)} A` },
          ]
        : [
            { label: 'I', value: `${measuredCurrent.toFixed(2)} A`, accent: true },
            { label: 'V', value: `${isOn ? voltage.toFixed(1) : '0.0'} V` },
            { label: 'R', value: `${effectiveResistance.toFixed(1)} Ω` },
            { label: 'P', value: `${power.toFixed(2)} W` },
          ];

  const renderMeter = (cx, cy, label, angle, needleColor) => (
    <g transform={`translate(${cx} ${cy})`}>
      <circle cx="0" cy="0" r="22" fill="var(--vg-lab-dial-bg)" stroke="var(--vg-lab-dial-stroke)" strokeWidth="2.5" />
      <path d="M-14 6 A16 16 0 0 1 14 6" fill="none" stroke="var(--vg-lab-dial-arc)" strokeWidth="2.5" />
      <g
        style={{
          transform: `rotate(${angle}deg)`,
          transformOrigin: '0px 6px',
          transition: shouldReduceMotion ? 'none' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <line x1="0" y1="6" x2="0" y2="-13" stroke={needleColor} strokeWidth="2.3" strokeLinecap="round" />
      </g>
      <circle cx="0" cy="6" r="2.8" fill="var(--vg-lab-text)" />
      <text x="0" y="17" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="var(--vg-lab-text)">
        {label}
      </text>
    </g>
  );

  const renderResistor = ({ x, y, label, subLabel, glow, which }) => (
    <g
      role="button"
      tabIndex={0}
      aria-label={`Cycle resistor ${which}`}
      onClick={() => cycleResistor(which)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cycleResistor(which); } }}
      className="cursor-pointer"
    >
      <rect
        x={x - 38}
        y={y - 18}
        width="76"
        height="36"
        rx="12"
        fill="#f59e0b"
        opacity={glow}
        style={{ transition: shouldReduceMotion ? 'none' : 'opacity 320ms ease' }}
      />
      <rect
        x={x - 32}
        y={y - 12}
        width="64"
        height="24"
        rx="6"
        fill="var(--vg-lab-resistor-bg)"
        stroke="var(--vg-lab-resistor-stroke)"
        strokeWidth="2"
      />
      <path
        d={`M${x - 26} ${y} l6 -6 6 12 6 -12 6 12 6 -12 6 12 6 -6 4 0`}
        fill="none"
        stroke="var(--vg-lab-resistor-wire)"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <text x={x} y={y - 17} textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--vg-lab-text)">
        {label}
      </text>
      {subLabel && (
        <text x={x} y={y + 25} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--vg-accent-ink)">
          {subLabel}
        </text>
      )}
    </g>
  );

  const renderBatterySwitch = (cx, cy) => (
    <g
      role="button"
      tabIndex={0}
      aria-label="Toggle power switch"
      onClick={togglePower}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePower(); } }}
      className="cursor-pointer"
    >
      <rect
        x={cx - 26}
        y={cy - 27}
        width="52"
        height="54"
        rx="10"
        fill={isOn ? '#0F766E' : '#475569'}
        stroke="var(--vg-surface)"
        strokeWidth="2"
      />
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
        {isOn ? 'ON' : 'OFF'}
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e2e8f0">
        {voltage.toFixed(1)}V
      </text>
      {/* + / - polarity markers */}
      <text x={cx + 15} y={cy - 33} textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--vg-lab-text)">+</text>
      <text x={cx + 15} y={cy + 40} textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--vg-lab-muted)">−</text>
    </g>
  );

  return (
    <div className="space-y-4">
      {/* UNIFIED SINGLE-CARD LAB WORKBENCH: Mission + Schematic + Readout + Controls */}
      <section
        className="w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
        aria-label={t('ohm_title')}
      >
        <div className="p-2.5 sm:p-3 border-b border-[var(--vg-border-hairline)] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <h2 className="font-display text-sm sm:text-base font-bold break-words">
              {t('ohm_title')} · {modeLabel}
            </h2>
            <span className="text-[11px] text-[var(--vg-ink-secondary)] shrink-0">
              {t('ohm_tap_hint')}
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

        {/* Mode Toggle right above SVG so students flip Series ↔ Parallel while watching wires change */}
        <div className="px-3 pt-2.5 pb-1 bg-[var(--vg-lab-bg)] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Circuit mode">
            {[
              { id: 'Single', label: t('ohm_mode_single') },
              { id: 'Series', label: t('ohm_mode_series') },
              { id: 'Parallel', label: t('ohm_mode_parallel') },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => { setMode(item.id); playClick(soundOpts); }}
                aria-pressed={mode === item.id}
                className={`min-h-[40px] sm:min-h-[36px] px-3 rounded-full text-xs font-semibold border transition-colors ${
                  mode === item.id
                    ? 'vg-bg-accent border-[var(--vg-accent)]'
                    : 'bg-[var(--vg-surface)] border-[var(--vg-border-hairline)] text-[var(--vg-ink-secondary)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={togglePower}
            aria-pressed={isOn}
            className={`min-h-[40px] sm:min-h-[36px] rounded-full px-3.5 text-xs font-bold text-white transition-colors ${isOn ? 'bg-[#0F766E]' : 'bg-slate-600'}`}
          >
            {isOn ? `● ${t('ohm_power_on')}` : `○ ${t('ohm_power_off')}`}
          </button>
        </div>

        {/* Interactive SVG Circuit Stage — Distinct Wiring for Single, Series, Parallel */}
        <div className="bg-[var(--vg-lab-bg)] px-2 py-2 sm:px-4 sm:py-3">
          <svg
            viewBox="0 0 420 232"
            role="img"
            aria-label={`${mode} circuit ${isOn ? 'on' : 'off'}, current ${measuredCurrent.toFixed(2)} A`}
            className={`mx-auto block w-full ${isFullScale ? 'h-[280px] sm:h-[360px]' : 'h-[225px] sm:h-[268px]'}`}
          >
            {/* === SINGLE MODE === */}
            {mode === 'Single' && (
              <>
                {/* Main Closed Loop */}
                <path d="M56 50 H356 V178 H56 Z" fill="none" stroke={wireColor} strokeWidth="3.5" strokeLinejoin="round" />

                {/* Voltmeter tapped across resistor R */}
                <path d="M138 178 V126 H274 V178" fill="none" stroke="var(--vg-accent-ink)" strokeWidth="1.8" strokeDasharray="5 3" />

                {/* Animated Current Dots */}
                {isOn && !shouldReduceMotion && Array.from({ length: 8 }, (_, index) => (
                  <circle key={`s-${index}`} r="3.6" fill="var(--vg-accent)">
                    <animateMotion
                      dur={`${mainDur.toFixed(2)}s`}
                      repeatCount="indefinite"
                      begin={`${(-index * mainDur) / 8}s`}
                      path="M56 50 H356 V178 H56 Z"
                    />
                  </circle>
                ))}

                {renderBatterySwitch(56, 114)}
                {renderMeter(206, 50, 'A', ammeterNeedleAngle, '#dc2626')}
                {renderMeter(206, 126, 'V', voltmeterNeedleAngle, 'var(--vg-accent)')}
                {renderResistor({
                  x: 206,
                  y: 178,
                  label: `R = ${r1} Ω`,
                  subLabel: isOn ? `I = ${measuredCurrent.toFixed(2)} A` : '',
                  glow: singleGlow,
                  which: 1,
                })}
              </>
            )}

            {/* === SERIES MODE (End-to-end R1 + R2 on single wire, V across pair) === */}
            {mode === 'Series' && (
              <>
                {/* Single Closed Rectangular Loop */}
                <path d="M52 46 H368 V182 H52 Z" fill="none" stroke={wireColor} strokeWidth="3.5" strokeLinejoin="round" />

                {/* Voltmeter V tapped across the R1–R2 resistor pair */}
                <path d="M108 182 V118 H326 V182" fill="none" stroke="var(--vg-accent-ink)" strokeWidth="1.8" strokeDasharray="5 3" />
                <circle cx="108" cy="182" r="3.5" fill="var(--vg-accent-ink)" />
                <circle cx="326" cy="182" r="3.5" fill="var(--vg-accent-ink)" />

                {/* Single continuous stream of current dots (same I everywhere) */}
                {isOn && !shouldReduceMotion && Array.from({ length: 10 }, (_, index) => (
                  <circle key={`ser-${index}`} r="3.5" fill="var(--vg-accent)">
                    <animateMotion
                      dur={`${mainDur.toFixed(2)}s`}
                      repeatCount="indefinite"
                      begin={`${(-index * mainDur) / 10}s`}
                      path="M52 46 H368 V182 H52 Z"
                    />
                  </circle>
                ))}

                {renderBatterySwitch(52, 114)}
                {renderMeter(216, 46, 'A', ammeterNeedleAngle, '#dc2626')}
                {renderMeter(216, 118, 'V', voltmeterNeedleAngle, 'var(--vg-accent)')}

                {renderResistor({
                  x: 162,
                  y: 182,
                  label: `R₁ = ${r1} Ω`,
                  subLabel: `V₁ = ${v1.toFixed(2)} V`,
                  glow: r1Glow,
                  which: 1,
                })}
                {renderResistor({
                  x: 274,
                  y: 182,
                  label: `R₂ = ${r2} Ω`,
                  subLabel: `V₂ = ${v2.toFixed(2)} V`,
                  glow: r2Glow,
                  which: 2,
                })}
                <text x="216" y="222" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--vg-lab-muted)">
                  R_eq = R₁ + R₂ = {effectiveResistance.toFixed(0)} Ω · I = {measuredCurrent.toFixed(2)} A
                </text>
              </>
            )}

            {/* === PARALLEL MODE (Clean Split-Branch Ladder with Junction Nodes) === */}
            {mode === 'Parallel' && (
              <>
                {/* Main Top Trunk -> Left Rail (x=140) */}
                <path d="M46 86 V42 H140 V156" fill="none" stroke={wireColor} strokeWidth="3.5" strokeLinejoin="round" />

                {/* Branch 1 (Top parallel branch): Junction (140,86) -> (326,86) */}
                <line x1="140" y1="86" x2="326" y2="86" stroke={wireColor} strokeWidth="3.2" />

                {/* Branch 2 (Bottom parallel branch): Junction (140,156) -> (326,156) */}
                <line x1="140" y1="156" x2="326" y2="156" stroke={wireColor} strokeWidth="3.2" />

                {/* Right Rail & Main Bottom Return -> Battery */}
                <path d="M326 86 V198 H46 V142" fill="none" stroke={wireColor} strokeWidth="3.5" strokeLinejoin="round" />

                {/* Voltmeter tapped across both parallel branches on right */}
                <path d="M326 86 H380 V156 H326" fill="none" stroke="var(--vg-accent-ink)" strokeWidth="1.8" strokeDasharray="5 3" />

                {/* Animated Current Dots: Main Trunk -> Split -> Branch 1 & Branch 2 -> Recombine */}
                {isOn && !shouldReduceMotion && (
                  <>
                    {/* Main trunk top */}
                    {Array.from({ length: 4 }, (_, index) => (
                      <circle key={`pt-${index}`} r="3.8" fill="var(--vg-accent)">
                        <animateMotion
                          dur={`${mainDur.toFixed(2)}s`}
                          repeatCount="indefinite"
                          begin={`${(-index * mainDur) / 4}s`}
                          path="M46 86 V42 H140 V86"
                        />
                      </circle>
                    ))}
                    {/* Branch 1 (R1, speed proportional to I1) */}
                    {Array.from({ length: 4 }, (_, index) => (
                      <circle key={`pb1-${index}`} r="3.2" fill="#0ea5e9">
                        <animateMotion
                          dur={`${branch1Dur.toFixed(2)}s`}
                          repeatCount="indefinite"
                          begin={`${(-index * branch1Dur) / 4}s`}
                          path="M140 86 H326"
                        />
                      </circle>
                    ))}
                    {/* Branch 2 (R2, speed proportional to I2) */}
                    {Array.from({ length: 5 }, (_, index) => (
                      <circle key={`pb2-${index}`} r="3.2" fill="#10b981">
                        <animateMotion
                          dur={`${branch2Dur.toFixed(2)}s`}
                          repeatCount="indefinite"
                          begin={`${(-index * branch2Dur) / 5}s`}
                          path="M140 86 V156 H326"
                        />
                      </circle>
                    ))}
                    {/* Recombined main trunk return */}
                    {Array.from({ length: 6 }, (_, index) => (
                      <circle key={`pr-${index}`} r="3.8" fill="var(--vg-accent)">
                        <animateMotion
                          dur={`${mainDur.toFixed(2)}s`}
                          repeatCount="indefinite"
                          begin={`${(-index * mainDur) / 6}s`}
                          path="M326 86 V198 H46 V142"
                        />
                      </circle>
                    ))}
                  </>
                )}

                {/* Visible Junction Node Dots */}
                <circle cx="140" cy="86" r="5.5" fill="var(--vg-lab-text)" stroke="var(--vg-lab-bg)" strokeWidth="1.5" />
                <circle cx="140" cy="156" r="5.5" fill="var(--vg-lab-text)" stroke="var(--vg-lab-bg)" strokeWidth="1.5" />
                <circle cx="326" cy="86" r="5.5" fill="var(--vg-lab-text)" stroke="var(--vg-lab-bg)" strokeWidth="1.5" />
                <circle cx="326" cy="156" r="5.5" fill="var(--vg-lab-text)" stroke="var(--vg-lab-bg)" strokeWidth="1.5" />

                {renderBatterySwitch(46, 114)}
                {renderMeter(94, 42, 'Aₜ', ammeterNeedleAngle, '#dc2626')}
                {renderMeter(380, 121, 'V', voltmeterNeedleAngle, 'var(--vg-accent)')}

                {renderResistor({
                  x: 233,
                  y: 86,
                  label: `R₁ = ${r1} Ω (${t('ohm_branch_1')})`,
                  subLabel: `I₁ = ${i1.toFixed(2)} A`,
                  glow: r1Glow,
                  which: 1,
                })}
                {renderResistor({
                  x: 233,
                  y: 156,
                  label: `R₂ = ${r2} Ω (${t('ohm_branch_2')})`,
                  subLabel: `I₂ = ${i2.toFixed(2)} A`,
                  glow: r2Glow,
                  which: 2,
                })}

                <text x="233" y="220" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="var(--vg-lab-muted)">
                  {t('ohm_total_current')} = I₁ + I₂ = {measuredCurrent.toFixed(2)} A · R_eq = {effectiveResistance.toFixed(2)} Ω
                </text>
              </>
            )}
          </svg>
        </div>

        {/* 1-Line Live Telemetry Readout Strip (tabular-nums) */}
        <div className="px-3 py-2 border-y border-[var(--vg-border-hairline)] bg-[var(--vg-surface-elevated)] space-y-1">
          <LabReadoutStrip items={readoutItems} />
          <p className="text-center text-[11px] text-[var(--vg-ink-secondary)] break-words">
            {mode === 'Series'
              ? t('ohm_series_note')
              : mode === 'Parallel'
                ? t('ohm_parallel_note')
                : t('ohm_single_note')}
          </p>
        </div>

        {/* Compact Controls Directly Underneath Inside Same Card */}
        <div className="p-3 sm:p-4 space-y-3">
          <div className={`grid grid-cols-1 gap-3 text-xs font-semibold ${mode === 'Single' ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
            <label className="block">
              <span className="flex justify-between gap-2">
                <span>{t('ohm_voltage')} (V)</span>
                <span className="font-mono-data tabular-nums text-[var(--vg-accent-ink)]">{voltage.toFixed(1)} V</span>
              </span>
              <input type="range" min="1.5" max="12" step="0.5" value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} className="mt-1.5 block w-full accent-blue-600 min-h-[28px]" />
            </label>
            <label className="block">
              <span className="flex justify-between gap-2">
                <span>{mode === 'Single' ? `${t('ohm_resistance')} (R)` : 'R₁'}</span>
                <span className="font-mono-data tabular-nums text-[var(--vg-accent-ink)]">{resistance} Ω</span>
              </span>
              <input type="range" min="5" max="50" step="1" value={resistance} onChange={(e) => setResistance(Number(e.target.value))} className="mt-1.5 block w-full accent-blue-600 min-h-[28px]" />
            </label>
            {mode !== 'Single' && (
              <label className="block">
                <span className="flex justify-between gap-2">
                  <span>R₂</span>
                  <span className="font-mono-data tabular-nums text-[var(--vg-accent-ink)]">{resistance2} Ω</span>
                </span>
                <input type="range" min="5" max="50" step="1" value={resistance2} onChange={(e) => setResistance2(Number(e.target.value))} className="mt-1.5 block w-full accent-blue-600 min-h-[28px]" />
              </label>
            )}
          </div>

          <LabPresetsRow presets={LAB_PRESETS['lab-ohm']} onSelect={applyPreset} />

          <div className="flex gap-2 pt-1">
            <button type="button" onClick={logReading} disabled={!isOn} className="flex-1 min-h-[44px] rounded-xl vg-bg-accent px-4 text-xs sm:text-sm font-semibold disabled:opacity-45">
              {t('lab_log_reading')} ({points.length})
            </button>
            <button type="button" onClick={resetLocal} className="min-h-[44px] rounded-xl border border-[var(--vg-border-hairline)] px-4 text-xs sm:text-sm font-semibold text-[var(--vg-ink-primary)] hover:bg-[var(--vg-surface-elevated)]">
              {t('lab_reset_short')}
            </button>
          </div>
        </div>
      </section>

      {/* Live V vs I Graph — Slope Updates Immediately on Mode Toggle */}
      <div className="rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] p-3 sm:p-4">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-sm text-[var(--vg-ink-primary)]">{t('ohm_graph_title')}</h3>
          <span className="font-mono-data tabular-nums text-xs text-[var(--vg-ink-secondary)]">
            Slope R_eq = {effectiveResistance.toFixed(1)} Ω · {points.length} {t('ohm_logged')}
          </span>
        </div>
        <svg viewBox="0 0 320 165" role="img" aria-label="Voltage versus current graph" className="w-full max-h-[210px]">
          <path d="M42 12 V136 H298" fill="none" stroke="var(--vg-lab-axis)" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4].map((tick) => (
            <g key={tick}>
              <path d={`M42 ${136 - tick * 28} H294`} stroke="var(--vg-lab-grid)" />
              <text x="34" y={140 - tick * 28} textAnchor="end" fontSize="9" fill="var(--vg-lab-muted)">{tick * 3}</text>
              <text x={42 + tick * 63} y="150" textAnchor="middle" fontSize="9" fill="var(--vg-lab-muted)">{((tick * maxGraphI) / 4).toFixed(2)}</text>
            </g>
          ))}
          <text x="168" y="163" textAnchor="middle" fontSize="9.5" fill="var(--vg-lab-muted)">{t('ohm_current_axis')}</text>
          <text x="12" y="76" textAnchor="middle" fontSize="9.5" fill="var(--vg-lab-muted)" transform="rotate(-90 12 76)">{t('ohm_voltage_axis')}</text>

          {/* Theoretical Ohm's law line — slope updates instantaneously with Series ↔ Parallel */}
          <line
            x1={toGraphX(0)}
            y1={toGraphY(0)}
            x2={toGraphX(slopeEndI)}
            y2={toGraphY(slopeEndV)}
            stroke="var(--vg-accent)"
            strokeOpacity="0.5"
            strokeWidth="2"
            strokeDasharray="5 4"
          />

          {/* Current live operating point */}
          {isOn && (
            <circle cx={toGraphX(measuredCurrent)} cy={toGraphY(voltage)} r="5" fill="#10b981" stroke="var(--vg-surface)" strokeWidth="1.5" />
          )}

          {/* Logged reading points */}
          {points.length > 1 && <polyline points={graphPoints} fill="none" stroke="var(--vg-accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
          {points.map((pt, index) => (
            <circle key={`${pt.voltage}-${index}`} cx={toGraphX(pt.current)} cy={toGraphY(pt.voltage)} r="4" fill="var(--vg-accent)" stroke="var(--vg-surface)" strokeWidth="1.5" />
          ))}
        </svg>
      </div>
    </div>
  );
}
