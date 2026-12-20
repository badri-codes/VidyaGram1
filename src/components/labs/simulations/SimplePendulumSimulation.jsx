import { useEffect, useMemo, useRef, useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';
import { LabMissionBar, LabPresetsRow, LabReadoutStrip } from '../LabInteractiveChrome';
import { LAB_PRESETS } from '../../../data/labMissions';
import { playClick, playSwitch } from '../../../utils/labSound';

export default function SimplePendulumSimulation({
  onLogObservation,
  onStepComplete,
  lowDataMode = false,
  isFullScale = false,
  soundMuted = false,
  onToggleSound,
}) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [length, setLength] = useState(1);
  const [mass, setMass] = useState(100);
  const [planet, setPlanet] = useState('Earth');
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const lastFrameRef = useRef(null);

  const soundOpts = { muted: soundMuted, lowDataMode };

  const gravity = planet === 'Earth' ? 9.8 : 1.62;
  const period = 2 * Math.PI * Math.sqrt(length / gravity);

  // Physics-accurate harmonic swing synced to T = 2*pi*sqrt(L/g) via requestAnimationFrame
  useEffect(() => {
    if (!running) {
      lastFrameRef.current = null;
      return undefined;
    }
    let rafId;
    const tick = (now) => {
      if (lastFrameRef.current == null) lastFrameRef.current = now;
      const dt = Math.min(0.1, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;
      setElapsed((value) => value + dt);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [running]);

  const maxAngle = 28;
  const angleDeg = running && !shouldReduceMotion
    ? Math.sin((elapsed / period) * Math.PI * 2) * maxAngle
    : running
      ? ((Math.floor(elapsed / (period / 2)) % 2 === 0 ? 1 : -1) * 18)
      : 18;

  const stringPx = Math.min(182, 82 + length * 50);
  const arcRadius = stringPx;
  const arcLeftX = 260 - Math.sin((maxAngle * Math.PI) / 180) * arcRadius;
  const arcLeftY = 48 + Math.cos((maxAngle * Math.PI) / 180) * arcRadius;
  const arcRightX = 260 + Math.sin((maxAngle * Math.PI) / 180) * arcRadius;
  const arcRightY = arcLeftY;
  const bobRadius = 20 + ((mass - 50) / 200) * 9;

  // Faint trailing ghost angles behind bob
  const trailOffsets = running && !shouldReduceMotion ? [0.06, 0.13, 0.2] : [];

  const toggleRun = () => {
    const next = !running;
    setRunning(next);
    playSwitch(next, soundOpts);
  };

  const releaseFreshSwing = () => {
    setElapsed(0);
    lastFrameRef.current = null;
    setRunning(true);
    playClick(soundOpts);
  };

  const togglePlanet = () => {
    setPlanet((prev) => (prev === 'Earth' ? 'Moon' : 'Earth'));
    playClick(soundOpts);
  };

  const applyPreset = (vals) => {
    if (vals.planet) setPlanet(vals.planet);
    if (vals.length !== undefined) setLength(vals.length);
    if (vals.running !== undefined) {
      setElapsed(0);
      lastFrameRef.current = null;
      setRunning(vals.running);
    }
    playClick(soundOpts);
  };

  const log = () => {
    onLogObservation?.({
      lengthM: Number(length.toFixed(2)),
      massG: mass,
      planet,
      timePeriodS: Number(period.toFixed(2)),
    });
    onStepComplete?.();
    playClick(soundOpts);
  };

  const reset = () => {
    setRunning(false);
    setElapsed(0);
    lastFrameRef.current = null;
    playSwitch(false, soundOpts);
  };

  const missionState = useMemo(
    () => ({ planet, period, length, running }),
    [planet, period, length, running]
  );

  return (
    <section
      aria-label="Simple pendulum simulation"
      className="w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
    >
      <div className="p-2.5 sm:p-3 border-b border-[var(--vg-border-hairline)] space-y-2">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <h2 className="font-display text-sm sm:text-base font-bold truncate">
            Simple Pendulum
          </h2>
          <span className="text-[11px] text-[var(--vg-ink-secondary)] shrink-0">
            Tap bob or gravity badge
          </span>
        </div>
        <LabMissionBar
          labId="lab-pendulum"
          state={missionState}
          soundMuted={soundMuted}
          onToggleSound={onToggleSound}
          lowDataMode={lowDataMode}
        />
      </div>

      {/* Interactive SVG Stage */}
      <div className="bg-slate-50 dark:bg-black/40 px-2 py-2 sm:px-4 sm:py-3">
        <svg
          viewBox="0 0 520 285"
          role="img"
          aria-label={`Pendulum length ${length.toFixed(2)} metres, period ${period.toFixed(2)} seconds`}
          className={`mx-auto block w-full ${isFullScale ? 'h-[260px] sm:h-[340px]' : 'h-[220px] sm:h-[260px]'}`}
        >
          <rect x="24" y="10" width="472" height="265" rx="16" fill="#f8fafc" stroke="#cbd5e1" />

          {/* Direct-tap Earth/Moon badge */}
          <g
            role="button"
            tabIndex={0}
            aria-label={`Switch gravity (currently ${planet})`}
            onClick={togglePlanet}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePlanet(); } }}
            className="cursor-pointer"
          >
            <rect
              x="388"
              y="22"
              width="94"
              height="30"
              rx="15"
              fill={planet === 'Earth' ? '#0A84FF' : '#334155'}
            />
            <text x="435" y="41" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="white">
              {planet} · {gravity}
            </text>
          </g>

          {/* Support beam */}
          <path d="M160 38 H360 M260 38 V48" stroke="#334155" strokeWidth="9" strokeLinecap="round" />
          <circle cx="260" cy="48" r="5" fill="#0f172a" />

          {/* Reference vertical & motion arc */}
          <line x1="260" y1="48" x2="260" y2={48 + arcRadius} stroke="#94a3b8" strokeDasharray="5 5" strokeWidth="1.5" />
          <path
            d={`M ${arcLeftX} ${arcLeftY} A ${arcRadius} ${arcRadius} 0 0 0 ${arcRightX} ${arcRightY}`}
            fill="none"
            stroke="#0A84FF"
            strokeOpacity="0.28"
            strokeWidth="2.5"
            strokeDasharray="6 6"
          />

          {/* Faint motion-arc ghost trail */}
          {trailOffsets.map((lag, i) => {
            const ghostAngle = Math.sin(((elapsed - lag) / period) * Math.PI * 2) * maxAngle;
            return (
              <g
                key={lag}
                style={{ transformOrigin: '260px 48px', transform: `rotate(${ghostAngle}deg)` }}
                opacity={0.28 - i * 0.08}
              >
                <circle cx="260" cy={48 + stringPx} r={bobRadius * (0.95 - i * 0.08)} fill="#0A84FF" />
              </g>
            );
          })}

          {/* Active swinging pendulum (tap bob to release fresh swing) */}
          <g
            style={{
              transformOrigin: '260px 48px',
              transform: `rotate(${angleDeg}deg)`,
            }}
          >
            <line
              x1="260"
              y1="48"
              x2="260"
              y2={48 + stringPx}
              stroke="#334155"
              strokeWidth="3.5"
              style={{ transition: shouldReduceMotion ? 'none' : 'y2 180ms ease-out' }}
            />
            <g
              role="button"
              tabIndex={0}
              aria-label="Release fresh pendulum swing"
              onClick={releaseFreshSwing}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); releaseFreshSwing(); } }}
              className="cursor-pointer"
            >
              <circle
                cx="260"
                cy={48 + stringPx}
                r={bobRadius}
                fill="#0A84FF"
                stroke="#0759ad"
                strokeWidth="3.5"
                style={{ transition: shouldReduceMotion ? 'none' : 'cy 180ms ease-out, r 180ms ease-out' }}
              />
              <text
                x="260"
                y={53 + stringPx}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="white"
              >
                {mass}g
              </text>
            </g>
          </g>

          {/* Length annotation */}
          <path d={`M136 48 V${48 + stringPx} M128 48 H144 M128 ${48 + stringPx} H144`} stroke="#0f766e" strokeWidth="2.5" />
          <text x="86" y={48 + stringPx / 2 + 5} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#0f766e">
            L = {length.toFixed(2)}m
          </text>

          <text x="260" y="264" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0f172a">
            {running ? 'Swinging' : 'Paused'} · Oscillations: {Math.floor(elapsed / period)}
          </text>
        </svg>
      </div>

      {/* 1-Line Live Readout Strip */}
      <div className="px-3 py-2 border-y border-[var(--vg-border-hairline)] bg-[var(--vg-surface-elevated)]/60">
        <LabReadoutStrip
          items={[
            { label: 'T', value: `${period.toFixed(2)} s`, accent: true },
            { label: 'L', value: `${length.toFixed(2)} m` },
            { label: 'g', value: `${gravity} m/s²` },
            { label: 'Time', value: `${elapsed.toFixed(1)} s` },
          ]}
        />
      </div>

      {/* Compact Controls Directly Underneath Inside Same Card */}
      <div className="p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleRun}
            className={`min-h-[38px] rounded-full px-4 text-xs font-bold text-white transition-colors ${running ? 'bg-amber-600' : 'bg-[#0F766E]'}`}
          >
            {running ? 'Pause Swing' : 'Start Swing'}
          </button>
          <div className="flex gap-1.5">
            {['Earth', 'Moon'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => { setPlanet(p); playClick(soundOpts); }}
                aria-pressed={planet === p}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border transition-colors ${
                  planet === p ? 'vg-bg-accent border-[var(--vg-accent)]' : 'border-[var(--vg-border-hairline)] text-[var(--vg-ink-secondary)]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold">
          <label className="block">
            String length <span className="font-mono-data text-[var(--vg-accent-ink)]">{length.toFixed(2)} m</span>
            <input type="range" min="0.4" max="2" step="0.05" value={length} onChange={(e) => setLength(Number(e.target.value))} className="mt-1.5 block w-full accent-blue-600" />
          </label>
          <label className="block">
            Bob mass <span className="font-mono-data text-[var(--vg-accent-ink)]">{mass} g</span>
            <input type="range" min="50" max="250" step="10" value={mass} onChange={(e) => setMass(Number(e.target.value))} className="mt-1.5 block w-full accent-blue-600" />
          </label>
        </div>

        <LabPresetsRow presets={LAB_PRESETS['lab-pendulum']} onSelect={applyPreset} />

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
