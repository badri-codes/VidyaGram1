export const LAB_MISSIONS = {
  'lab-ohm': [
    { id: 'ohm-current', prompt: 'Set circuit to draw 0.50 A', hint: 'Turn the circuit on and adjust voltage or resistance.', check: (state) => state.isOn && Math.abs(state.current - 0.5) < 0.03 },
    { id: 'ohm-parallel', prompt: 'Double current using Parallel mode', hint: 'Switch to Parallel and power the circuit.', check: (state) => state.isOn && state.mode === 'Parallel' && state.current >= 0.6 },
    { id: 'ohm-power', prompt: 'Power a high-glow resistor (>3 W)', hint: 'Increase voltage or reduce effective resistance.', check: (state) => state.isOn && state.power >= 3 },
  ],
  'lab-optics': [
    { id: 'optics-virtual', prompt: 'Create a Virtual & Erect image', hint: 'Move the object inside the focal length.', check: (state) => !state.real },
    { id: 'optics-same-size', prompt: 'Make image same size as candle (at C)', hint: 'Place the candle at the center of curvature.', check: (state) => state.size === 'Same Size' },
    { id: 'optics-convex-real', prompt: 'Try a Convex Lens forming a real image', hint: 'Choose a convex lens and place the object beyond its focus.', check: (state) => state.mode === 'Convex Lens' && state.real },
  ],
  'lab-ph': [
    { id: 'ph-neutral', prompt: 'Find a Neutral solution (pH 7)', hint: 'Dispense the neutral sample and check its pH.', check: (state) => state.dispensed && Math.abs(state.ph - 7) < 0.2 },
    { id: 'ph-base', prompt: 'Find the strongest Base (pH > 12)', hint: 'Choose the most alkaline sample.', check: (state) => state.dispensed && state.ph > 12 },
    { id: 'ph-acid', prompt: 'Find a strong Acid (pH < 2)', hint: 'Choose the most acidic sample.', check: (state) => state.dispensed && state.ph < 2 },
  ],
  'lab-microscope': [
    { id: 'microscope-focus', prompt: 'Sharpen focus to >90% at 40x', hint: 'Select 40x and adjust focus until clarity exceeds 90%.', check: (state) => state.objective === '40x' && state.focusClarity > 90 },
    { id: 'microscope-plasmolysis', prompt: 'Trigger Plasmolysis with salt water', hint: 'Apply salt water to the cells.', check: (state) => state.cellState === 'Plasmolysed' },
    { id: 'microscope-turgid', prompt: 'Make cells Turgid in pure water', hint: 'Add pure water to the cells.', check: (state) => state.cellState === 'Turgid' },
  ],
  'lab-displacement': [
    { id: 'displacement-cuso4', prompt: 'Cause a color shift in CuSO4', hint: 'Use a metal more reactive than copper.', check: (state) => state.reacted && state.solution === 'CuSO₄' },
    { id: 'displacement-none', prompt: 'Find a pair with No Reaction', hint: 'Choose a metal that cannot displace the salt metal.', check: (state) => !state.active && state.metal !== state.saltMetal },
    { id: 'displacement-magnesium', prompt: 'Test Magnesium (Mg) displacement', hint: 'Use magnesium and observe a reaction.', check: (state) => state.reacted && state.metal === 'Mg' },
  ],
  'lab-pendulum': [
    { id: 'pendulum-earth-period', prompt: 'Get Period T close to 2.0 s on Earth', hint: 'Adjust length near one metre and start the swing.', check: (state) => state.planet === 'Earth' && Math.abs(state.period - 2) < 0.08 },
    { id: 'pendulum-moon', prompt: 'Compare same length on the Moon', hint: 'Select Moon gravity and start the pendulum.', check: (state) => state.planet === 'Moon' && state.running },
    { id: 'pendulum-short', prompt: 'Try a short fast swing (L <= 0.55 m)', hint: 'Set a short length and start the pendulum.', check: (state) => state.length <= 0.55 && state.running },
  ],
  'lab-electromagnet': [
    { id: 'electromagnet-clips', prompt: 'Lift 10+ paperclips', hint: 'Increase current and coil turns until 10 clips lift.', check: (state) => state.clips >= 10 },
    { id: 'electromagnet-polarity', prompt: 'Flip compass needle by reversing polarity', hint: 'Power the coil and reverse its polarity.', check: (state) => state.power && state.reversed },
    { id: 'electromagnet-turns', prompt: 'Test max coil turns (45+ N)', hint: 'Power the coil with at least 45 turns.', check: (state) => state.power && state.turns >= 45 },
  ],
  'lab-photosynthesis': [
    { id: 'photosynthesis-rate', prompt: 'Reach 35+ O2 bubbles/min', hint: 'Find conditions that maximize oxygen production.', check: (state) => state.rate >= 35 },
    { id: 'photosynthesis-thermal', prompt: 'Show thermal slowdown above 42°C', hint: 'Raise temperature above 42°C and inspect the limiting factor.', check: (state) => state.temperature > 42 && state.limiting === 'Temperature' },
    { id: 'photosynthesis-light', prompt: 'Find Light-limited rate (<20% light)', hint: 'Reduce light below 20%.', check: (state) => state.light < 20 && state.limiting === 'Light' },
  ],
};

export const LAB_PRESETS = {
  'lab-ohm': [
    { id: 'ohm-half-amp', label: '0.50 A', values: { voltage: 5, resistance: 10, mode: 'Single', isOn: true } },
    { id: 'ohm-parallel', label: 'Parallel current', values: { voltage: 6, resistance: 20, mode: 'Parallel', isOn: true } },
    { id: 'ohm-glow', label: 'High glow', values: { voltage: 12, resistance: 10, mode: 'Single', isOn: true } },
  ],
  'lab-optics': [
    { id: 'optics-virtual', label: 'Virtual image', values: { real: false } },
    { id: 'optics-center', label: 'At C', values: { size: 'Same Size' } },
    { id: 'optics-convex', label: 'Convex lens', values: { mode: 'Convex Lens', real: true } },
  ],
  'lab-ph': [
    { id: 'ph-neutral', label: 'Neutral', values: { dispensed: true, ph: 7 } },
    { id: 'ph-base', label: 'Strong base', values: { dispensed: true, ph: 13 } },
    { id: 'ph-acid', label: 'Strong acid', values: { dispensed: true, ph: 1 } },
  ],
  'lab-microscope': [
    { id: 'microscope-focus', label: 'Sharp 40x', values: { objective: '40x', focusClarity: 95 } },
    { id: 'microscope-plasmolysis', label: 'Salt water', values: { cellState: 'Plasmolysed' } },
    { id: 'microscope-turgid', label: 'Pure water', values: { cellState: 'Turgid' } },
  ],
  'lab-displacement': [
    { id: 'displacement-color', label: 'CuSO₄ shift', values: { active: true, reacted: true, metal: 'Fe', saltMetal: 'Cu', solution: 'CuSO₄' } },
    { id: 'displacement-none', label: 'No reaction', values: { active: false, reacted: false, metal: 'Ag', saltMetal: 'Cu' } },
    { id: 'displacement-magnesium', label: 'Magnesium', values: { active: true, reacted: true, metal: 'Mg', saltMetal: 'Cu' } },
  ],
  'lab-pendulum': [
    { id: 'pendulum-earth', label: 'Earth · 2.0 s', values: { planet: 'Earth', period: 2, length: 0.98, running: true } },
    { id: 'pendulum-moon', label: 'Moon', values: { planet: 'Moon', period: 3.5, length: 1, running: true } },
    { id: 'pendulum-short', label: 'Short swing', values: { planet: 'Earth', period: 1.4, length: 0.5, running: true } },
  ],
  'lab-electromagnet': [
    { id: 'electromagnet-clips', label: 'Lift clips', values: { clips: 12, power: true, turns: 45 } },
    { id: 'electromagnet-polarity', label: 'Reverse polarity', values: { power: true, reversed: true } },
    { id: 'electromagnet-turns', label: '45 turns', values: { power: true, turns: 45 } },
  ],
  'lab-photosynthesis': [
    { id: 'photosynthesis-rate', label: 'High O₂ rate', values: { rate: 38, light: 80, temperature: 30, limiting: 'None' } },
    { id: 'photosynthesis-thermal', label: 'Thermal slowdown', values: { rate: 12, light: 80, temperature: 44, limiting: 'Temperature' } },
    { id: 'photosynthesis-light', label: 'Low light', values: { rate: 8, light: 10, temperature: 30, limiting: 'Light' } },
  ],
};
