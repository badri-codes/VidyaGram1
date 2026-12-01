import { useMemo, useState } from 'react';

export default function PhotosynthesisSimulation({ onLogObservation, onStepComplete, lowDataMode = false, isFullScale = false }) {
  const [light, setLight] = useState(65);
  const [co2, setCo2] = useState(50);
  const [temperature, setTemperature] = useState(25);
  const lightRate = light / 100;
  const co2Rate = co2 / 100;
  const tempRate = Math.max(0, 1 - Math.abs(temperature - 30) / 30);
  const limiting = lightRate <= co2Rate && lightRate <= tempRate ? 'Light' : co2Rate <= tempRate ? 'CO₂' : 'Temperature';
  const rate = Math.round(Math.min(lightRate, co2Rate, tempRate) * 36);
  const bubbles = useMemo(() => Array.from({ length: Math.min(rate, 18) }, (_, i) => ({ x: 235 + (i % 4) * 18, delay: `${(i * 0.27) % 3}s` })), [rate]);
  const log = () => { onLogObservation?.({ lightPercent: light, co2Percent: co2, temperatureC: temperature, bubblesPerMinute: rate, limitingFactor: limiting }); onStepComplete?.(); };
  const reset = () => { setLight(65); setCo2(50); setTemperature(25); };
  return <section aria-label="Photosynthesis simulation" className="w-full rounded-2xl border border-slate-300 bg-white p-4 text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:p-6">
    <header className="mb-4"><p className="text-xs font-bold uppercase tracking-wider text-green-800 dark:text-green-300">Biology · Virtual lab</p><h2 className="text-xl font-bold">Photosynthesis in Hydrilla</h2><p className="text-sm text-slate-600 dark:text-slate-300">Measure oxygen production while changing environmental factors.</p></header>
    <div className={`grid gap-4 ${isFullScale ? 'lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]' : 'lg:grid-cols-2'}`}>
      <div className="space-y-3 rounded-xl bg-slate-100 p-3 dark:bg-slate-800"><svg viewBox="0 0 500 330" role="img" aria-label={`Hydrilla setup producing ${rate} oxygen bubbles per minute; limiting factor ${limiting}`} className={`min-h-[340px] w-full rounded-lg ${isFullScale ? 'lg:min-h-[460px]' : ''}`}>
        <rect x="12" y="12" width="476" height="306" rx="16" fill="#f8fafc" stroke="#cbd5e1"/><rect x="112" y="113" width="224" height="165" rx="20" fill="#bae6fd" fillOpacity=".75" stroke="#475569" strokeWidth="4"/><path d="M112 145 Q165 133 224 145 T336 145" fill="none" stroke="#0284c7" strokeWidth="4"/><path d="M156 113 L224 54 L292 113 Z" fill="#e2e8f0" stroke="#475569" strokeWidth="4"/><path d="M197 111 V45 Q197 34 208 34 H240 Q251 34 251 45 V111" fill="#dbeafe" fillOpacity=".8" stroke="#475569" strokeWidth="4"/><path d="M219 262 Q204 237 222 214 Q196 199 218 174 Q205 154 222 140" fill="none" stroke="#15803d" strokeWidth="8" strokeLinecap="round"/><path d="M218 222 q-35 -13 -26 -31 q23 0 30 20 M220 190 q28 -18 33 -34 q-25 1 -34 24 M220 158 q-24 -12 -22 -25" fill="#22c55e" stroke="#166534" strokeWidth="2"/>
        {!lowDataMode && bubbles.map((bubble, i) => <circle key={i} cx={bubble.x} cy="215" r={3 + (i % 3)} fill="#fff" stroke="#0284c7" strokeWidth="2"><animate attributeName="cy" values="210;80" dur="3s" repeatCount="indefinite" begin={bubble.delay}/></circle>)}
        {lowDataMode && bubbles.slice(0, 6).map((bubble, i) => <circle key={i} cx={bubble.x} cy={95 + (i % 3) * 14} r="5" fill="white" stroke="#0284c7" strokeWidth="2"/>)}
        <text x="224" y="301" textAnchor="middle" fontSize="16" fontWeight="700" fill="#0f172a">Hydrilla · oxygen collection</text>
      </svg>
      <div className="rounded-xl border border-slate-300 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"><div className="mb-1 flex items-center justify-between"><h3 className="font-bold">Rate vs limiting factor</h3><span className="font-mono-data text-xs text-slate-600 dark:text-slate-300">{rate} bubbles/min</span></div><svg viewBox="0 0 380 160" role="img" aria-label="Photosynthesis rate bar chart by environmental factor" className="w-full text-slate-900 dark:text-slate-100"><path d="M42 12 V128 H366" fill="none" stroke="#64748b" strokeWidth="2"/>{[0,1,2,3].map((i) => <g key={i}><path d={`M42 ${128 - i * 32} H364`} stroke="#94a3b8" strokeOpacity="0.35" strokeDasharray="4 4"/><text x="34" y={132 - i * 32} textAnchor="end" fontSize="11" fill="currentColor">{i * 10}</text></g>)}{[{ name: 'Light', val: lightRate }, { name: 'CO₂', val: co2Rate }, { name: 'Temp', val: tempRate }].map((item, i) => <g key={item.name}><rect x={90 + i * 90} y={128 - item.val * 110} width="48" height={item.val * 110} rx="5" fill={item.name === limiting ? '#ea580c' : '#16a34a'}/><text x={114 + i * 90} y="148" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">{item.name}</text></g>)}</svg><p className="text-sm font-semibold">Limiting factor: <span className="text-orange-700 dark:text-orange-300">{limiting}</span></p></div></div>
      <div className="space-y-4 rounded-xl border border-slate-300 p-4 dark:border-slate-700">
        <label className="block text-sm font-semibold">Light intensity <span className="font-mono-data text-green-800 dark:text-green-300">{light}%</span><input type="range" min="0" max="100" step="1" value={light} onChange={(e) => setLight(Number(e.target.value))} className="mt-3 block w-full accent-green-700"/></label>
        <label className="block text-sm font-semibold">CO₂ level <span className="font-mono-data text-green-800 dark:text-green-300">{co2}%</span><input type="range" min="0" max="100" step="1" value={co2} onChange={(e) => setCo2(Number(e.target.value))} className="mt-3 block w-full accent-green-700"/></label>
        <label className="block text-sm font-semibold">Water temperature <span className="font-mono-data text-green-800 dark:text-green-300">{temperature} °C</span><input type="range" min="5" max="50" step="1" value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} className="mt-3 block w-full accent-green-700"/></label>
        <div className="rounded-lg bg-green-50 p-3 dark:bg-green-950"><p className="text-xs font-bold uppercase text-green-900 dark:text-green-200">Oxygen production</p><p className="font-mono-data text-3xl font-bold text-green-900 dark:text-green-100" aria-live="polite">{rate} <span className="text-base">bubbles / min</span></p></div>
        <div className="grid grid-cols-2 gap-3"><button type="button" onClick={reset} className="min-h-11 rounded-lg border border-slate-400 px-3 font-semibold">Reset</button><button type="button" onClick={log} className="min-h-11 rounded-lg bg-green-800 px-3 font-semibold text-white">Log Reading</button></div>
      </div>
    </div>
  </section>;
}
