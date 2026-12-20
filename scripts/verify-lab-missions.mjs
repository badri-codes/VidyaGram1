import assert from 'node:assert/strict';
import { LAB_MISSIONS, LAB_PRESETS } from '../src/data/labMissions.js';

const labIds = [
  'lab-ohm', 'lab-optics', 'lab-ph', 'lab-microscope',
  'lab-displacement', 'lab-pendulum', 'lab-electromagnet', 'lab-photosynthesis',
];

const samples = {
  'lab-ohm': [
    [{ isOn: true, current: 0.5 }, { isOn: false, current: 0.5 }],
    [{ isOn: true, mode: 'Parallel', current: 0.8 }, { isOn: true, mode: 'Single', current: 0.8 }],
    [{ isOn: true, power: 4 }, { isOn: false, power: 4 }],
  ],
  'lab-optics': [
    [{ real: false }, { real: true }],
    [{ size: 'Same Size' }, { size: 'Large' }],
    [{ mode: 'Convex Lens', real: true }, { mode: 'Concave Mirror', real: true }],
  ],
  'lab-ph': [
    [{ dispensed: true, ph: 7 }, { dispensed: false, ph: 7 }],
    [{ dispensed: true, ph: 13 }, { dispensed: true, ph: 7 }],
    [{ dispensed: true, ph: 1 }, { dispensed: true, ph: 7 }],
  ],
  'lab-microscope': [
    [{ objective: '40x', focusClarity: 95 }, { objective: '10x', focusClarity: 95 }],
    [{ cellState: 'Plasmolysed' }, { cellState: 'Normal' }],
    [{ cellState: 'Turgid' }, { cellState: 'Normal' }],
  ],
  'lab-displacement': [
    [{ reacted: true, solution: 'CuSO₄' }, { reacted: false, solution: 'CuSO₄' }],
    [{ active: false, metal: 'Ag', saltMetal: 'Cu' }, { active: true, metal: 'Ag', saltMetal: 'Cu' }],
    [{ reacted: true, metal: 'Mg' }, { reacted: false, metal: 'Mg' }],
  ],
  'lab-pendulum': [
    [{ planet: 'Earth', period: 2 }, { planet: 'Moon', period: 2 }],
    [{ planet: 'Moon', running: true }, { planet: 'Moon', running: false }],
    [{ length: 0.5, running: true }, { length: 0.7, running: true }],
  ],
  'lab-electromagnet': [
    [{ clips: 10 }, { clips: 9 }],
    [{ power: true, reversed: true }, { power: false, reversed: true }],
    [{ power: true, turns: 45 }, { power: true, turns: 44 }],
  ],
  'lab-photosynthesis': [
    [{ rate: 35 }, { rate: 34 }],
    [{ temperature: 43, limiting: 'Temperature' }, { temperature: 43, limiting: 'Light' }],
    [{ light: 10, limiting: 'Light' }, { light: 10, limiting: 'Temperature' }],
  ],
};

for (const labId of labIds) {
  assert.ok(Array.isArray(LAB_MISSIONS[labId]), `${labId}: missions missing`);
  assert.ok(LAB_MISSIONS[labId].length >= 2, `${labId}: fewer than two missions`);
  assert.ok(Array.isArray(LAB_PRESETS[labId]), `${labId}: presets missing`);
  assert.ok(LAB_PRESETS[labId].length >= 2, `${labId}: fewer than two presets`);
  assert.equal(samples[labId].length, LAB_MISSIONS[labId].length, `${labId}: missing predicate samples`);
  LAB_MISSIONS[labId].forEach((mission, index) => {
    const [matchingState, nonmatchingState] = samples[labId][index];
    assert.equal(mission.check(matchingState), true, `${labId}/${mission.id}: expected true`);
    assert.equal(mission.check(nonmatchingState), false, `${labId}/${mission.id}: expected false`);
  });
}

console.log(`Verified ${labIds.length} labs, ${labIds.reduce((total, id) => total + LAB_MISSIONS[id].length, 0)} mission predicates, and preset sets.`);
