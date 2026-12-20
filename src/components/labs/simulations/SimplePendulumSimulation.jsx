import { useEffect, useRef, useState } from 'react';
import { useMotionPreferences } from '../../../hooks/useMotionPreferences';

export default function SimplePendulumSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const { shouldReduceMotion } = useMotionPreferences(lowDataMode);
  const [length, setLength] = useState(1);
  const [mass, setMass] = useState(100);
  const [planet, setPlanet] = useState('Earth');
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const lastFrameRef = useRef(null);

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

  const stringPx = Math.min(205, 88 + length * 58);
  const arcRadius = stringPx;
  const arcLeftX = 260 - Math.sin((maxAngle * Math.PI) / 180) * arcRadius;
  const arcLeftY = 76 + Math.cos((maxAngle * Math.PI) / 180) * arcRadius;
  const arcRightX = 260 + Math.sin((maxAngle * Math.PI) / 180) * arcRadius;
  const arcRightY = arcLeftY;
  const bobRadius = 22 + ((mass - 50) / 200) * 10;

  // Faint trailing ghost angles behind bob
  const trailOffsets = running && !shouldReduceMotion ? [0.06, 0.13, 0.2] : [];

  const log = () => {
    onLogObservation?.({
      lengthM: Number(length.toFixed(2)),
      massG: mass,
      planet,
      timePeriodS: Number(period.toFixed(2)),
    });
    onStepComplete?.();
  };

  const reset = () => {
    setRunning(false);
    setElapsed(0);
    lastFrameRef.current = null;
  };

  return (
    <section
      aria-label="Simple pendulum simulation"
      className="w-full min-w-0 overflow-hidden rounded-2xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] p-4 text-[var(--vg-ink-primary)] sm:p-6"
    >
      <header className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--vg-accent-ink)]">Physics · Virtual lab</p>
          <h2 className="text-xl font-bold">Simple Pendulum</h2>
          <p className="text-sm text-[var(--vg-ink-secondary)]">Explore harmonic motion and T = 2π√(L/g).</p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold font-mono-data ${
            running ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200' : 'bg-[var(--vg-surface-elevated)] text-[var(--vg-ink-secondary)]'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${running ? 'bg-emerald-500' : 'bg-slate-400'} ${running && !shouldReduceMotion ? 'animate-pulse' : ''}`} />
          {running ? 'Swinging' : 'Paused'}
        </span>
      </header>

      <div className={`grid gap-4 ${isFullScale ? 'lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]' : 'lg:grid-cols-2'}`}>
        <div className="rounded-xl border border-[var(--vg-border-hairline)] bg-slate-50 p-3 dark:bg-slate-900">
          <svg
            viewBox="0 0 520 350"
            role="img"
            aria-label={`Pendulum length ${length.toFixed(2)} metres, period ${period.toFixed(2)} seconds`}
            className={`w-full h-auto ${isFullScale ? 'max-h-[460px]' : 'max-h-[360px]'}`}
          >
            <rect x="24" y="18" width="472" height="314" rx="16" fill="#f8fafc" stroke="#cbd5e1" />
            {/* Support beam */}
            <path d="M160 66 H360 M260 66 V76" stroke="#334155" strokeWidth="10" strokeLinecap="round" />
            <circle cx="260" cy="76" r="5" fill="#0f172a" />

            {/* Reference vertical & motion arc */}
            <line x1="260" y1="76" x2="260" y2={76 + arcRadius} stroke="#94a3b8" strokeDasharray="5 5" strokeWidth="1.5" />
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
                  style={{ transformOrigin: '260px 76px', transform: `rotate(${ghostAngle}deg)` }}
                  opacity={0.28 - i * 0.08}
                >
                  <circle cx="260" cy={76 + stringPx} r={bobRadius * (0.95 - i * 0.08)} fill="#0A84FF" />
                </g>
              );
            })}

            {/* Active swinging pendulum */}
            <g
              style={{
                transformOrigin: '260px 76px',
                transform: `rotate(${angleDeg}deg)`,
              }}
            >
              <line
                x1="260"
                y1="76"
                x2="260"
                y2={76 + stringPx}
                stroke="#334155"
                strokeWidth="3.5"
                style={{ transition: shouldReduceMotion ? 'none' : 'y2 180ms ease-out' }}
              />
              <circle
                cx="260"
                cy={76 + stringPx}
                r={bobRadius}
                fill="#0A84FF"
                stroke="#0759ad"
                strokeWidth="3.5"
                style={{ transition: shouldReduceMotion ? 'none' : 'cy 180ms ease-out, r 180ms ease-out' }}
              />
              <text
                x="260"
                y={81 + stringPx}
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill="white"
              >
                {mass}g
              </text>
            </g>

            {/* Length annotation */}
            <path d={`M136 76 V${76 + stringPx} M128 76 H144 M128 ${76 + stringPx} H144`} stroke="#0f766e" strokeWidth="2.5" />
            <text x="86" y={76 + stringPx / 2 + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f766e">
              L = {length.toFixed(2)}m
            </text>
            <text x="260" y="316" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">
              {planet} · g = {gravity} m/s² · Oscillations: {Math.floor(elapsed / period)}
            </text>
          </svg>
        </div>

        <div className="space-y-4 rounded-xl border border-[var(--vg-border-hairline)] p-4">
          <label className="block text-sm font-semibold">
            String length <span className="font-mono-data text-[var(--vg-accent-ink)]">{length.toFixed(2)} m</span>
            <input type="range" min="0.4" max="2" step="0.05" value={length} onChange={(e) => setLength(Number(e.target.value))} className="mt-2 block w-full accent-blue-600" />
            <span className="flex justify-between text-xs text-[var(--vg-ink-secondary)]"><span>0.4 m</span><span>2.0 m</span></span>
          </label>
          <label className="block text-sm font-semibold">
            Bob mass <span className="font-mono-data text-[var(--vg-accent-ink)]">{mass} g</span>
            <input type="range" min="50" max="250" step="10" value={mass} onChange={(e) => setMass(Number(e.target.value))} className="mt-2 block w-full accent-blue-600" />
          </label>
          <label className="block text-sm font-semibold">
            Gravity
            <select value={planet} onChange={(e) => setPlanet(e.target.value)} className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] px-3 text-[var(--vg-ink-primary)]">
              {['Earth', 'Moon'].map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[var(--vg-surface-elevated)] p-3">
              <p className="text-[11px] font-bold uppercase text-[var(--vg-ink-secondary)]">Stopwatch</p>
              <p className="font-mono-data text-2xl font-bold">{elapsed.toFixed(2)} s</p>
            </div>
            <div className="rounded-xl bg-[var(--vg-accent-soft)] p-3">
              <p className="text-[11px] font-bold uppercase text-[var(--vg-accent-ink)]">Period T</p>
              <p className="font-mono-data text-2xl font-bold text-[var(--vg-accent-ink)]">{period.toFixed(2)} s</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setRunning((value) => !value)} className="min-h-[44px] rounded-xl bg-[#007AFF] px-3 font-semibold text-white hover:opacity-90">
              {running ? 'Pause' : 'Start Swing'}
            </button>
            <button type="button" onClick={reset} className="min-h-[44px] rounded-xl border border-[var(--vg-border-hairline)] px-3 font-semibold hover:bg-[var(--vg-surface-elevated)]">
              Reset
            </button>
          </div>
          <button type="button" onClick={log} className="min-h-[44px] w-full rounded-xl bg-[#0F766E] px-3 font-semibold text-white hover:opacity-90">
            Log Reading
          </button>
        </div>
      </div>
    </section>
  );
}
