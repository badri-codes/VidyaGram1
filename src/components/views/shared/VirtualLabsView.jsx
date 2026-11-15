// VidyaGram - Interactive Virtual Science & Math Labs
// Created by Team AROHA

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  FlaskConical, 
  Atom, 
  Zap, 
  Activity, 
  RotateCcw, 
  Play, 
  Pause, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  Layers, 
  Compass, 
  Droplets,
  BookOpen,
  Sparkles,
  Cpu
} from 'lucide-react';

export const VirtualLabsView = () => {
  const { lowDataMode, t } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeLabId, setActiveLabId] = useState('lab-ohm');
  const [lightweightMode, setLightweightMode] = useState(lowDataMode);

  // Sync with global low-data mode
  useEffect(() => {
    if (lowDataMode) setLightweightMode(true);
  }, [lowDataMode]);

  // LAB 1: Ohm's Law State
  const [voltage, setVoltage] = useState(6); // Volts
  const [resistance, setResistance] = useState(10); // Ohms
  const [recordedPoints, setRecordedPoints] = useState([
    { v: 2, r: 10, i: 0.2 },
    { v: 4, r: 10, i: 0.4 },
    { v: 6, r: 10, i: 0.6 }
  ]);
  const [ohmQuizAnswer, setOhmQuizAnswer] = useState(null);

  // LAB 2: Simple Pendulum State
  const [pendulumLength, setPendulumLength] = useState(1.0); // meters
  const [gravityPreset, setGravityPreset] = useState('earth'); // 9.8, 1.62, 24.79
  const [isSwinging, setIsSwinging] = useState(true);
  const [pendulumAngle, setPendulumAngle] = useState(0);

  // LAB 3: Photosynthesis State
  const [lightIntensity, setLightIntensity] = useState(75); // %
  const [lightColor, setLightColor] = useState('white'); // white, red, blue, green
  const [co2Level, setCo2Level] = useState(50); // %

  // LAB 4: Acid-Base Titration State
  const [naohAdded, setNaohAdded] = useState(15.0); // mL (equivalence at 20 mL)

  // LAB 5: Ray Optics State
  const [focalLength, setFocalLength] = useState(15); // cm
  const [objectDistance, setObjectDistance] = useState(30); // cm

  // LAB 6: Water Purification Stages
  const [filterStages, setFilterStages] = useState({
    sedimentation: true,
    sand: true,
    charcoal: true,
    chlorine: true
  });

  // Calculate Ohm's Law
  const current = (voltage / resistance).toFixed(2);
  const power = (voltage * current).toFixed(2);
  const isBurnout = voltage > 18 && resistance < 4;

  // Calculate Pendulum
  const gValues = { earth: 9.8, moon: 1.62, jupiter: 24.79 };
  const g = gValues[gravityPreset];
  const timePeriod = (2 * Math.PI * Math.sqrt(pendulumLength / g)).toFixed(2);

  // Calculate Photosynthesis Rate
  const colorEfficiency = { white: 1.0, blue: 0.9, red: 0.85, green: 0.15 };
  const bubbleRate = Math.round((lightIntensity / 100) * colorEfficiency[lightColor] * (co2Level / 100) * 45);

  // Calculate Titration pH
  const calcPH = () => {
    const diff = naohAdded - 20; // 20mL is equivalence
    if (Math.abs(diff) < 0.2) return 7.0;
    if (diff < 0) {
      // Acidic
      const remainingMoles = (20 - naohAdded) * 0.1;
      const ph = Math.max(1.0, (1.2 + Math.log10(1 + (20 - naohAdded))).toFixed(1));
      return Number(ph);
    } else {
      // Basic
      const excess = (naohAdded - 20);
      const ph = Math.min(13.8, (7.0 + 3.5 * Math.log10(1 + excess)).toFixed(1));
      return Number(ph);
    }
  };
  const phValue = calcPH();

  // Calculate Optics Image
  // 1/v - 1/u = 1/f -> 1/v = 1/f + 1/u (with Cartesian signs: u is negative)
  // 1/v = 1/f - 1/objDist
  const invV = (1 / focalLength) - (1 / objectDistance);
  const imageDistance = invV === 0 ? 'Infinity' : (1 / invV).toFixed(1);
  const magnification = imageDistance === 'Infinity' ? 'Infinity' : (-parseFloat(imageDistance) / -objectDistance).toFixed(2);

  // Animated pendulum frame loop
  useEffect(() => {
    let animId;
    let t = 0;
    if (isSwinging && !lightweightMode) {
      const loop = () => {
        t += 0.05;
        const omega = Math.sqrt(g / pendulumLength);
        const theta = Math.sin(t * omega) * 28; // 28 deg max amplitude
        setPendulumAngle(theta);
        animId = requestAnimationFrame(loop);
      };
      animId = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(animId);
  }, [isSwinging, pendulumLength, g, lightweightMode]);

  const labsCatalog = [
    {
      id: 'lab-ohm',
      title: "Ohm's Law & Circuit Analyzer",
      subject: 'Physics',
      grade: 'Class 9 & 10',
      icon: Zap,
      status: 'active',
      badge: 'Interactive Lab'
    },
    {
      id: 'lab-pendulum',
      title: 'Simple Pendulum & Gravity Twin',
      subject: 'Physics',
      grade: 'Class 8 & 11',
      icon: Activity,
      status: 'active',
      badge: 'Interactive Lab'
    },
    {
      id: 'lab-photosynthesis',
      title: 'Photosynthesis & Light Spectrum',
      subject: 'Biology',
      grade: 'Class 9 & 10',
      icon: FlaskConical,
      status: 'active',
      badge: 'Interactive Lab'
    },
    {
      id: 'lab-titration',
      title: 'Acid-Base Titration & pH Curve',
      subject: 'Chemistry',
      grade: 'Class 10 - 12',
      icon: Droplets,
      status: 'active',
      badge: 'Interactive Lab'
    },
    {
      id: 'lab-optics',
      title: 'Ray Optics: Convex Lens & Image Formation',
      subject: 'Physics',
      grade: 'Class 10',
      icon: Compass,
      status: 'active',
      badge: 'Interactive Lab'
    },
    {
      id: 'lab-water',
      title: 'Village Water Purification Multi-Stage Filter',
      subject: 'EVS & Chemistry',
      grade: 'Class 6 - 8',
      icon: Layers,
      status: 'active',
      badge: 'Interactive Lab'
    },
    {
      id: 'lab-planned-1',
      title: 'DNA Extraction from Onion Tissue',
      subject: 'Biology',
      grade: 'Class 11 & 12',
      icon: Atom,
      status: 'planned',
      badge: 'Planned for Term 2'
    },
    {
      id: 'lab-planned-2',
      title: 'Electrolysis of Water & Gas Ratio',
      subject: 'Chemistry',
      grade: 'Class 10',
      icon: Sparkles,
      status: 'planned',
      badge: 'Planned for Term 2'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
              <FlaskConical className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">VidyaGram Virtual Labs</h1>
              <p className="text-sm text-slate-500">Interactive curriculum-aligned science and mathematics simulations for Classes 6–12</p>
            </div>
          </div>
        </div>

        {/* Lightweight mode toggle */}
        <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
          <Cpu className={`w-5 h-5 ${lightweightMode ? 'text-amber-600' : 'text-slate-400'}`} />
          <div className="text-xs">
            <div className="font-semibold text-slate-800">Lightweight Mode</div>
            <div className="text-slate-500">Zero-GPU for low-bandwidth devices</div>
          </div>
          <button
            onClick={() => setLightweightMode(!lightweightMode)}
            className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
              lightweightMode ? 'bg-amber-600 justify-end' : 'bg-slate-300 justify-start'
            }`}
          >
            <span className="bg-white w-4 h-4 rounded-full shadow-md" />
          </button>
        </div>
      </div>

      {/* Lab Selector Carousel / Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {labsCatalog.map((lab) => {
          const Icon = lab.icon;
          const isSelected = activeLabId === lab.id;
          const isPlanned = lab.status === 'planned';

          return (
            <button
              key={lab.id}
              disabled={isPlanned}
              onClick={() => setActiveLabId(lab.id)}
              className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between ${
                isPlanned 
                  ? 'opacity-60 bg-slate-100 border-dashed border-slate-300 cursor-not-allowed'
                  : isSelected
                    ? 'bg-amber-50/70 border-amber-500 shadow-sm ring-2 ring-amber-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`p-2 rounded-lg ${isSelected ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    isPlanned ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {lab.badge}
                  </span>
                </div>
                <h3 className="font-semibold text-xs text-slate-800 line-clamp-2">{lab.title}</h3>
              </div>
              <div className="mt-2 text-[11px] text-slate-500">
                {lab.subject} · {lab.grade}
              </div>
            </button>
          );
        })}
      </div>

      {/* ACTIVE LAB WORKSPACE */}
      {activeLabId === 'lab-ohm' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls & Circuit Visualizer */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">Physics · Class 9 & 10</span>
                <h2 className="text-xl font-bold text-slate-800">Ohm's Law: Voltage, Current and Resistance Experiment</h2>
              </div>
              <button 
                onClick={() => { setVoltage(6); setResistance(10); }}
                className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 bg-slate-100 px-3 py-1.5 rounded-lg"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>

            {/* Objective & Instructions Banner */}
            <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Objective:</p>
                <p>Verify that current ($I$) through a metallic conductor is directly proportional to the potential difference ($V$) across its ends, provided temperature remains constant: $V = I \times R$.</p>
              </div>
            </div>

            {/* Circuit Graphic / Meter Display */}
            {lightweightMode ? (
              <div className="bg-slate-900 text-white p-5 rounded-xl font-mono text-center">
                <div className="text-xs text-amber-400 mb-2">[Lightweight Text Mode]</div>
                <div className="text-3xl font-bold mb-1 text-emerald-400">Current I = {current} A</div>
                <div className="text-sm text-slate-300">Voltage V = {voltage} V | Resistance R = {resistance} Ω | Power = {power} W</div>
              </div>
            ) : (
              <div className="bg-gradient-to-b from-slate-900 to-slate-950 p-6 rounded-2xl text-white relative overflow-hidden">
                {/* Circuit SVG Diagram */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  {/* Battery representation */}
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-24 border-4 border-amber-400 bg-amber-500/20 rounded-lg flex flex-col items-center justify-center p-2">
                      <Zap className="w-6 h-6 text-amber-400 mb-1" />
                      <span className="font-bold text-sm">{voltage} V</span>
                      <span className="text-[10px] text-amber-200">DC Supply</span>
                    </div>
                  </div>

                  {/* Wire flow with animated electrons */}
                  <div className="flex-1 flex flex-col items-center">
                    <div className="w-full flex items-center justify-center gap-2 text-xs text-slate-400 mb-1">
                      <span>Conventional Current Flow (→)</span>
                    </div>
                    <div className="w-full h-3 bg-slate-800 rounded-full relative overflow-hidden border border-slate-700">
                      <div 
                        className="absolute inset-y-0 bg-amber-400/80 rounded-full animate-pulse transition-all"
                        style={{ width: `${Math.min(100, current * 40)}%` }}
                      />
                    </div>
                  </div>

                  {/* Resistor & Bulb */}
                  <div className="flex flex-col items-center">
                    <div 
                      className={`w-20 h-20 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-300 ${
                        isBurnout
                          ? 'border-red-600 bg-red-950 text-red-400 shadow-red-900 shadow-lg'
                          : 'border-yellow-300 text-yellow-300 shadow-lg'
                      }`}
                      style={{
                        backgroundColor: isBurnout ? '#450a0a' : `rgba(250, 204, 21, ${Math.min(1, current * 0.45)})`,
                        boxShadow: isBurnout ? 'none' : `0 0 ${current * 16}px rgba(250, 204, 21, 0.8)`
                      }}
                    >
                      <Zap className={`w-8 h-8 ${isBurnout ? 'text-red-500 animate-bounce' : 'text-yellow-100'}`} />
                      <span className="text-[10px] font-bold mt-1">{resistance} Ω</span>
                    </div>
                    <span className="text-xs text-slate-300 mt-2 font-medium">
                      {isBurnout ? '⚠️ Filament Blown!' : 'Filament Lamp'}
                    </span>
                  </div>
                </div>

                {/* Digital Meters Readout */}
                <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-slate-800">
                  <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700 text-center">
                    <span className="text-[11px] text-slate-400 block">Voltmeter (V)</span>
                    <span className="text-xl font-bold text-amber-400">{voltage}.0 V</span>
                  </div>
                  <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700 text-center">
                    <span className="text-[11px] text-slate-400 block">Ammeter (I)</span>
                    <span className="text-xl font-bold text-emerald-400">{current} A</span>
                  </div>
                  <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700 text-center">
                    <span className="text-[11px] text-slate-400 block">Power Discharged (P)</span>
                    <span className="text-xl font-bold text-cyan-400">{power} W</span>
                  </div>
                </div>
              </div>
            )}

            {/* Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                  <span>Battery Voltage ($V$):</span>
                  <span className="text-amber-600 font-bold">{voltage} Volts</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="24"
                  step="1"
                  value={voltage}
                  onChange={(e) => setVoltage(Number(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>1V (AAA Battery)</span>
                  <span>12V (Car Battery)</span>
                  <span>24V (Lab Pack)</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                  <span>Rheostat Resistance ($R$):</span>
                  <span className="text-indigo-600 font-bold">{resistance} Ohms (Ω)</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  step="1"
                  value={resistance}
                  onChange={(e) => setResistance(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>1Ω (Low)</span>
                  <span>25Ω (Medium)</span>
                  <span>50Ω (High)</span>
                </div>
              </div>
            </div>

            {/* Record Data Point */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => {
                  if (recordedPoints.length < 8) {
                    setRecordedPoints(prev => [...prev, { v: voltage, r: resistance, i: Number(current) }]);
                  }
                }}
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2 shadow-sm"
              >
                <span>➕ Record Observation to Table</span>
              </button>
              <button
                onClick={() => setRecordedPoints([])}
                className="text-xs text-slate-500 hover:text-red-600"
              >
                Clear Table
              </button>
            </div>

            {/* Data Observation Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 font-semibold uppercase">
                  <tr>
                    <th className="py-2 px-3">Trial #</th>
                    <th className="py-2 px-3">Voltage V (V)</th>
                    <th className="py-2 px-3">Resistance R (Ω)</th>
                    <th className="py-2 px-3">Current I (A)</th>
                    <th className="py-2 px-3">Ratio V / I (Constant R)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {recordedPoints.map((pt, idx) => (
                    <tr key={idx} className="hover:bg-amber-50/50">
                      <td className="py-2 px-3 font-medium text-slate-500">#{idx + 1}</td>
                      <td className="py-2 px-3 font-semibold text-slate-800">{pt.v} V</td>
                      <td className="py-2 px-3 text-slate-600">{pt.r} Ω</td>
                      <td className="py-2 px-3 font-semibold text-emerald-600">{pt.i} A</td>
                      <td className="py-2 px-3 font-mono text-indigo-700">{(pt.v / pt.i).toFixed(1)} Ω</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column: Understanding Check & Theory */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
                <BookOpen className="w-4 h-4" />
                <h3>Understanding Check</h3>
              </div>
              <p className="text-xs text-slate-600">
                If the resistance in a circuit is doubled while the voltage remains strictly unchanged, what happens to the electric current?
              </p>

              <div className="space-y-2">
                {[
                  { id: 'opt1', text: 'Current is doubled', correct: false },
                  { id: 'opt2', text: 'Current is halved (divided by 2)', correct: true },
                  { id: 'opt3', text: 'Current remains exactly the same', correct: false },
                  { id: 'opt4', text: 'Current becomes zero', correct: false }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setOhmQuizAnswer(opt.correct)}
                    className={`w-full text-left p-2.5 rounded-xl text-xs border transition-all ${
                      ohmQuizAnswer === null
                        ? 'border-slate-200 hover:border-amber-400 hover:bg-amber-50/30'
                        : opt.correct
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-medium'
                          : 'border-slate-200 opacity-60'
                    }`}
                  >
                    {opt.text}
                  </button>
                ))}
              </div>

              {ohmQuizAnswer !== null && (
                <div className={`p-3 rounded-xl text-xs ${ohmQuizAnswer ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                  {ohmQuizAnswer ? (
                    <div className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                      <span>Correct! Since $I = V / R$, current and resistance are inversely proportional.</span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                      <span>Not quite. Re-check the formula $I = V / R$. When denominator doubles, value halves.</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick Math Summary */}
            <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-sm space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">Key Formulas & Units</h4>
              <ul className="text-xs space-y-2 text-slate-300">
                <li>• <strong>Ohm's Law:</strong> $V = I \times R$</li>
                <li>• <strong>Current:</strong> $I = V / R$ (SI: Ampere, A)</li>
                <li>• <strong>Resistance:</strong> $R = V / I$ (SI: Ohm, $\Omega$)</li>
                <li>• <strong>Electrical Power:</strong> $P = V \times I = I^2 R$ (SI: Watt, W)</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* LAB 2: Simple Pendulum */}
      {activeLabId === 'lab-pendulum' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">Physics · Class 8 & 11</span>
                <h2 className="text-xl font-bold text-slate-800">Simple Pendulum: Oscillation Period & Gravity</h2>
              </div>
              <button
                onClick={() => setIsSwinging(!isSwinging)}
                className="flex items-center gap-1.5 text-xs text-white bg-amber-600 hover:bg-amber-700 px-3.5 py-1.5 rounded-lg"
              >
                {isSwinging ? <><Pause className="w-3.5 h-3.5" /> Pause</> : <><Play className="w-3.5 h-3.5" /> Resume</>}
              </button>
            </div>

            {/* Pendulum Animation Canvas */}
            <div className="bg-slate-950 p-6 rounded-2xl text-white flex flex-col items-center justify-center relative min-h-[260px]">
              {/* Pivot */}
              <div className="w-12 h-3 bg-amber-500 rounded-sm mb-0 shadow-md" />
              
              {/* String & Bob */}
              <div 
                className="origin-top flex flex-col items-center transition-transform"
                style={{
                  height: `${pendulumLength * 120}px`,
                  transform: `rotate(${pendulumAngle}deg)`
                }}
              >
                <div className="w-0.5 h-full bg-slate-300" />
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg border-2 border-yellow-200 flex items-center justify-center text-[10px] font-bold text-slate-900">
                  m
                </div>
              </div>

              {/* Readout overlay */}
              <div className="absolute bottom-4 left-4 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-700 text-xs">
                Time Period T = <span className="font-bold text-amber-400">{timePeriod} s</span>
              </div>
              <div className="absolute bottom-4 right-4 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-700 text-xs">
                Gravity g = <span className="font-bold text-cyan-400">{g} m/s²</span>
              </div>
            </div>

            {/* Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                  <span>String Length ($L$):</span>
                  <span className="text-amber-600 font-bold">{pendulumLength} meters</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="1.8"
                  step="0.1"
                  value={pendulumLength}
                  onChange={(e) => setPendulumLength(Number(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-700 mb-1.5">
                  <span>Celestial Gravity Environment ($g$):</span>
                </div>
                <div className="flex gap-2">
                  {[
                    { id: 'earth', label: '🌍 Earth (9.8 m/s²)' },
                    { id: 'moon', label: '🌕 Moon (1.62 m/s²)' },
                    { id: 'jupiter', label: '🪐 Jupiter (24.8 m/s²)' }
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setGravityPreset(p.id)}
                      className={`text-xs px-2.5 py-1.5 rounded-lg border flex-1 ${
                        gravityPreset === p.id
                          ? 'bg-amber-600 text-white border-amber-600 font-medium'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800">Formula & Physics Principles</h3>
            <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 text-xs text-amber-950 space-y-2">
              <p className="font-bold text-amber-900">Period Equation:</p>
              <p className="font-mono text-sm">T = 2π √(L / g)</p>
              <p>Notice that mass of the bob ($m$) does NOT appear in the equation! A heavy steel bob and a wooden bob of identical length swing with the exact same time period.</p>
            </div>
          </div>
        </div>
      )}

      {/* LAB 3: Photosynthesis */}
      {activeLabId === 'lab-photosynthesis' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Biology · Class 9 & 10</span>
              <h2 className="text-xl font-bold text-slate-800">Photosynthesis: Light Spectrum & Oxygen Bubble Counter</h2>
            </div>

            {/* Test Tube & Beaker Simulation Graphic */}
            <div className="bg-slate-900 p-6 rounded-2xl text-white flex flex-col md:flex-row items-center justify-around gap-6">
              {/* Lamp */}
              <div className="flex flex-col items-center">
                <div 
                  className="w-16 h-16 rounded-full flex items-center justify-center border-4"
                  style={{
                    backgroundColor: lightColor === 'white' ? '#fef08a' : lightColor,
                    borderColor: '#ffffff',
                    boxShadow: `0 0 ${lightIntensity * 0.4}px ${lightColor === 'white' ? '#fef08a' : lightColor}`
                  }}
                >
                  <Sparkles className="w-8 h-8 text-slate-900" />
                </div>
                <span className="text-xs font-semibold text-slate-300 mt-2">Lamp ({lightColor})</span>
              </div>

              {/* Water Jar with Hydrilla Plant & Bubbles */}
              <div className="w-40 h-56 border-4 border-cyan-400 bg-cyan-950/40 rounded-b-2xl relative overflow-hidden flex flex-col items-center justify-end p-2">
                <div className="absolute inset-0 bg-cyan-500/10 pointer-events-none" />

                {/* Animated rising bubbles */}
                <div className="absolute inset-0 flex flex-col justify-around items-center">
                  {Array.from({ length: Math.min(10, Math.ceil(bubbleRate / 4)) }).map((_, i) => (
                    <div 
                      key={i}
                      className="w-2.5 h-2.5 rounded-full bg-white/70 border border-white animate-bounce"
                      style={{ animationDuration: `${0.8 + (i * 0.2)}s` }}
                    />
                  ))}
                </div>

                {/* Hydrilla plant stem */}
                <div className="text-4xl">🌿</div>
                <span className="text-[10px] text-cyan-200 mt-1">Hydrilla / Elodea</span>
              </div>

              {/* Bubble Rate Counter */}
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 text-center">
                <span className="text-xs text-slate-400">Oxygen Generation</span>
                <div className="text-3xl font-extrabold text-emerald-400 my-1">{bubbleRate}</div>
                <span className="text-xs text-slate-400">bubbles / minute</span>
              </div>
            </div>

            {/* Controls */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Light Spectrum Color:</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {['white', 'blue', 'red', 'green'].map((c) => (
                    <button
                      key={c}
                      onClick={() => setLightColor(c)}
                      className={`text-xs capitalize py-1 px-2 rounded-lg border font-medium ${
                        lightColor === c ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Intensity:</span>
                  <span className="text-emerald-700">{lightIntensity}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={lightIntensity}
                  onChange={(e) => setLightIntensity(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Sodium Bicarbonate ($CO_2$):</span>
                  <span className="text-emerald-700">{co2Level}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={co2Level}
                  onChange={(e) => setCo2Level(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800">Why does Green light produce few bubbles?</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Chlorophyll $a$ and $b$ absorb blue and red light spectra with maximum efficiency. Because plants reflect green light rather than absorbing it (which is why leaves appear green!), photosynthesis plummets in purely green light.
            </p>
          </div>
        </div>
      )}

      {/* LAB 4: Titration */}
      {activeLabId === 'lab-titration' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">Chemistry · Class 10 - 12</span>
              <h2 className="text-xl font-bold text-slate-800">Acid-Base Titration: $0.1M\ HCl$ with $0.1M\ NaOH$</h2>
            </div>

            <div className="bg-slate-900 p-6 rounded-2xl text-white flex flex-col md:flex-row items-center justify-around gap-6">
              {/* Burette & Flask Graphic */}
              <div className="flex flex-col items-center">
                <div className="w-8 h-28 border-2 border-slate-400 bg-slate-800 relative">
                  <div 
                    className="absolute inset-x-0 bottom-0 bg-cyan-400/50" 
                    style={{ height: `${Math.max(0, 100 - (naohAdded / 30) * 100)}%` }}
                  />
                  <span className="text-[9px] absolute -right-8 top-1 text-slate-400">Burette</span>
                </div>
                <div className="w-2 h-4 bg-slate-500" />
                
                {/* Conical Flask */}
                <div 
                  className="w-28 h-28 border-4 border-slate-300 rounded-b-3xl relative flex items-center justify-center transition-colors duration-500"
                  style={{
                    backgroundColor: phValue >= 8.2 ? 'rgba(236, 72, 153, 0.7)' : 'rgba(241, 245, 249, 0.2)'
                  }}
                >
                  <span className="text-xs font-bold text-slate-800">
                    {phValue >= 8.2 ? '🌸 Pink' : 'Clear'}
                  </span>
                </div>
              </div>

              {/* pH Meter Digital Readout */}
              <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 text-center space-y-2">
                <span className="text-xs text-slate-400">Digital pH Electrode</span>
                <div className={`text-4xl font-extrabold ${phValue < 7 ? 'text-red-400' : phValue === 7 ? 'text-emerald-400' : 'text-purple-400'}`}>
                  {phValue.toFixed(1)}
                </div>
                <span className="text-xs font-medium text-slate-300 block">
                  {phValue < 7 ? 'Acidic Solution' : phValue === 7 ? 'Neutral Equivalence Point' : 'Basic / Alkaline Solution'}
                </span>
                <span className="text-[11px] text-slate-400 block">Titrant added: {naohAdded.toFixed(1)} mL</span>
              </div>
            </div>

            {/* Slider */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                <span>Add $0.1M\ NaOH$ from Burette:</span>
                <span className="text-purple-600 font-bold">{naohAdded.toFixed(1)} mL (Endpoint = 20.0 mL)</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                step="0.5"
                value={naohAdded}
                onChange={(e) => setNaohAdded(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800">Phenolphthalein Indicator</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Phenolphthalein turns from colorless to pink between pH 8.2 and 10.0. The steep vertical jump in pH near the stoichiometric point (20 mL) makes it a textbook indicator for strong acid - strong base titrations.
            </p>
          </div>
        </div>
      )}

      {/* LAB 5: Ray Optics */}
      {activeLabId === 'lab-optics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">Physics · Class 10</span>
              <h2 className="text-xl font-bold text-slate-800">Ray Optics: Convex Lens Image Formation</h2>
            </div>

            {/* Ray Diagram Canvas Visualizer */}
            <div className="bg-slate-950 p-6 rounded-2xl text-white relative min-h-[220px] flex items-center justify-center overflow-hidden">
              {/* Principal Axis */}
              <div className="w-full h-0.5 bg-slate-600 absolute" />

              {/* Convex Lens */}
              <div className="w-4 h-40 border-2 border-cyan-400 bg-cyan-500/30 rounded-full z-10" />

              {/* Object Candle */}
              <div 
                className="absolute flex flex-col items-center"
                style={{ left: `calc(50% - ${objectDistance * 3.5}px)`, bottom: '50%' }}
              >
                <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <div className="w-3 h-14 bg-amber-600 rounded-sm" />
                <span className="text-[9px] text-amber-200">Object</span>
              </div>

              {/* Image Candle */}
              {imageDistance !== 'Infinity' && (
                <div 
                  className="absolute flex flex-col items-center"
                  style={{
                    left: `calc(50% + ${Math.min(180, parseFloat(imageDistance) * 3.5)}px)`,
                    top: '50%'
                  }}
                >
                  <div className="w-3 bg-cyan-600 rounded-sm" style={{ height: `${Math.min(60, Math.abs(magnification * 14))}px` }} />
                  <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="text-[9px] text-cyan-200">Image ({magnification < 0 ? 'Inverted' : 'Erect'})</span>
                </div>
              )}
            </div>

            {/* Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Focal Length ($f$):</span>
                  <span className="text-cyan-700 font-bold">{focalLength} cm</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="25"
                  value={focalLength}
                  onChange={(e) => setFocalLength(Number(e.target.value))}
                  className="w-full accent-cyan-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Object Distance ($u$):</span>
                  <span className="text-cyan-700 font-bold">{objectDistance} cm</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="60"
                  value={objectDistance}
                  onChange={(e) => setObjectDistance(Number(e.target.value))}
                  className="w-full accent-cyan-600"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800">Lens Formula Calculations</h3>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2 font-mono">
              <div>1/v - 1/u = 1/f</div>
              <div>Image Distance (v) = <span className="font-bold text-blue-700">{imageDistance} cm</span></div>
              <div>Magnification (m) = <span className="font-bold text-indigo-700">{magnification}</span></div>
            </div>
          </div>
        </div>
      )}

      {/* LAB 6: Water Purification */}
      {activeLabId === 'lab-water' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-600">EVS & Chemistry · Class 6 - 8</span>
            <h2 className="text-xl font-bold text-slate-800">Multi-Stage Village Water Filtration & Disinfection</h2>
            <p className="text-xs text-slate-500 mt-1">Simulate traditional rural gravity filters and solar chlorination to convert pond water to WHO-standard drinking water.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { key: 'sedimentation', name: '1. Sedimentation Tank', icon: '🪨', desc: 'Allows heavy mud and coarse silt to settle to the bottom' },
              { key: 'sand', name: '2. Fine Sand & Gravel', icon: '🏖️', desc: 'Traps suspended particles and organic matter' },
              { key: 'charcoal', name: '3. Activated Charcoal', icon: '🪵', desc: 'Adsorbs pesticide traces, unpleasant odors, and color' },
              { key: 'chlorine', name: '4. Chlorine / UV Stage', icon: '☀️', desc: 'Eliminates bacteria, amoebae, and water-borne pathogens' }
            ].map((st) => (
              <div 
                key={st.key}
                className={`p-4 rounded-xl border transition-all ${
                  filterStages[st.key] 
                    ? 'bg-teal-50/70 border-teal-500 ring-2 ring-teal-500/20' 
                    : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="text-2xl mb-2">{st.icon}</div>
                <h4 className="font-bold text-xs text-slate-800 mb-1">{st.name}</h4>
                <p className="text-[11px] text-slate-500 mb-3">{st.desc}</p>
                <button
                  onClick={() => setFilterStages(prev => ({ ...prev, [st.key]: !prev[st.key] }))}
                  className={`w-full py-1.5 rounded-lg text-xs font-medium ${
                    filterStages[st.key] ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {filterStages[st.key] ? 'Stage Active ✓' : 'Stage Bypassed ✗'}
                </button>
              </div>
            ))}
          </div>

          <div className="bg-slate-900 text-white p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs text-slate-400">Treated Water Purity Index:</span>
              <div className="text-2xl font-bold text-teal-400">
                {Object.values(filterStages).filter(Boolean).length * 25}% Drinkable
              </div>
            </div>
            <div className="text-xs text-slate-300 max-w-md">
              {Object.values(filterStages).every(Boolean) 
                ? '✅ Excellent! All 4 physical and biological filtration stages are active. Safe for school mid-day meal cooking!'
                : '⚠️ Warning: Missing filtration stages! Pathogen risk or high turbidity remains.'
              }
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
