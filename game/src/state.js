// Game state: a fresh garden, the day's actions, and the end-of-day step
// that grows crops, applies weather and opens the next morning.
import { CROP_ORDER, PLOT_COUNT, START_COINS } from './config.js';
import { emptyBeds, overnightBed } from './soil.js';
import { cropDef, growthStage, hybridDrops, isRipe } from './crops.js';
import { applyWeatherToBeds, forecastFor, frostTomorrow } from './weather.js';
import { buyCloche } from './economy.js';

export function createState(seed) {
  const state = {
    seed,
    day: 1,
    coins: START_COINS,
    sold: 0,
    harvested: 0,
    hybridsFound: [],
    seeds: { sunpetal: 2, moonberry: 1, embercarrot: 2, frostmint: 1, goldcorn: 0 },
    harvest: {},
    beds: emptyBeds(PLOT_COUNT),
    selected: 'sunpetal',
    tool: 'plant',
    weather: forecastFor(1, seed),
    frostWarning: frostTomorrow(1, seed),
    message: 'Welcome to Sunpetal Crossing! Plant seeds, water them, harvest at ripe.',
    score: 0,
    dayDone: false,
  };
  return state;
}

// Plant the selected seed in an empty bed.
export function plantSeed(state, index) {
  const bed = state.beds[index];
  const report = { ok: false, index };
  if (bed.crop !== '') {
    report.reason = 'Bed already planted';
    const failed = report;
    return failed;
  }
  const held = state.seeds[state.selected] || 0;
  if (held <= 0) {
    report.reason = 'No ' + state.selected + ' seeds - buy some first';
    const failed = report;
    return failed;
  }
  state.seeds[state.selected] = held - 1;
  bed.crop = state.selected;
  bed.growth = 0;
  bed.water = 1;
  bed.frozen = false;
  state.message = 'Planted ' + cropDef(state.selected).name + ' in bed ' + String(index + 1);
  report.ok = true;
  const done = report;
  return done;
}

// Harvest a ripe bed: coins value stays in the basket until sold, and
// crossbreed neighbours may drop a brand-new hybrid seed.
export function harvestBed(state, index) {
  const bed = state.beds[index];
  const report = { ok: false, index, drops: [] };
  if (bed.crop === '') {
    report.reason = 'Nothing to harvest here';
    const failed = report;
    return failed;
  }
  if (isRipe(bed) === false) {
    report.reason = cropDef(bed.crop).name + ' is not ripe yet (' + String(growthStage(bed)) + '/3)';
    const failed = report;
    return failed;
  }
  const drops = hybridDrops(state.beds, index);
  const crop = bed.crop;
  state.harvest[crop] = (state.harvest[crop] || 0) + 1;
  state.harvested += 1;
  for (let d = 0; d < drops.length; d += 1) {
    const hybrid = drops[d];
    state.seeds[hybrid] = (state.seeds[hybrid] || 0) + 1;
    if (state.hybridsFound.indexOf(hybrid) < 0) { state.hybridsFound.push(hybrid); }
  }
  bed.crop = '';
  bed.growth = 0;
  bed.water = 0;
  bed.frozen = false;
  bed.cloche = false;
  report.ok = true;
  report.drops = drops;
  if (drops.length > 0) {
    state.message = 'NEW HYBRID SEED: ' + cropDef(drops[0]).name + '! Crossbreeding worked!';
  }
  if (drops.length === 0) {
    state.message = 'Harvested ' + cropDef(crop).name + ' - sell it at the market';
  }
  const done = report;
  return done;
}

// Cover a bed with a cloche so tonight's frost cannot touch it.
export function clocheBed(state, index) {
  const bed = state.beds[index];
  const report = { ok: false, index };
  if (bed.crop === '') {
    report.reason = 'No crop to protect here';
    const failed = report;
    return failed;
  }
  if (bed.cloche) {
    bed.cloche = false;
    state.message = 'Cloche removed from bed ' + String(index + 1);
    report.ok = true;
    const done = report;
    return done;
  }
  const bought = buyCloche(state);
  if (bought.ok === false) {
    report.reason = bought.reason;
    const failed = report;
    return failed;
  }
  bed.cloche = true;
  state.message = 'Cloche on bed ' + String(index + 1) + ' - safe from frost';
  report.ok = true;
  const done = report;
  return done;
}

// Clear a bed back to empty soil.
export function clearBed(state, index) {
  const bed = state.beds[index];
  const report = { ok: false, index };
  if (bed.crop === '') {
    report.reason = 'Bed is already empty';
    const failed = report;
    return failed;
  }
  bed.crop = '';
  bed.growth = 0;
  bed.water = 0;
  bed.frozen = false;
  bed.cloche = false;
  state.message = 'Cleared bed ' + String(index + 1);
  report.ok = true;
  const done = report;
  return done;
}

// End the day: every bed grows overnight, the weather applies, and a new
// morning opens with a fresh forecast and a frost warning when it matters.
export function endDay(state) {
  for (let index = 0; index < state.beds.length; index += 1) {
    overnightBed(state.beds[index]);
  }
  state.day += 1;
  state.weather = forecastFor(state.day, state.seed);
  applyWeatherToBeds(state.beds, state.weather);
  state.frostWarning = frostTomorrow(state.day, state.seed);
  state.dayDone = false;
  state.score = state.coins + state.sold + state.harvested * 5 + state.hybridsFound.length * 25;
  if (state.frostWarning) {
    state.message = 'FROST TOMORROW - harvest early or cover beds with cloches!';
  }
  if (state.frostWarning === false) {
    state.message = 'Day ' + String(state.day) + ' begins. ' + state.weather + ' skies over the garden.';
  }
  const report = { day: state.day, weather: state.weather, frostWarning: state.frostWarning };
  return report;
}

export function seedKinds(state) {
  const kinds = CROP_ORDER.concat(Object.keys(state.seeds).filter(function (id) { return CROP_ORDER.indexOf(id) < 0; }));
  const list = kinds;
  return list;
}
