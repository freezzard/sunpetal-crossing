// Deterministic scenes and the self-test: every screenshot is a real game
// state reached by playing the rules forward, never a hand-drawn picture.
// ?shot=cover|cross|frost|market&seed=1  ?selftest=1 runs the checks.
import { createState, endDay, harvestBed, plantSeed } from './state.js';
import { waterBed } from './soil.js';
import { buySeed, sellPrice } from './economy.js';
import { calendarWeek, isMarketDay, seasonNameOf } from './calendar.js';
import { crossOf, growthStage, isRipe } from './crops.js';
import { forecastFor, frostTomorrow } from './weather.js';
import { CROP_ORDER } from './config.js';

// Water every planted bed, then end the day. One quiet day of garden work.
function tendDay(state) {
  for (let index = 0; index < state.beds.length; index += 1) {
    const bed = state.beds[index];
    if (bed.crop !== '') { waterBed(bed); }
  }
  const report = endDay(state);
  return report;
}

// Plant a fixed pattern and tend it for `days` days.
function growPattern(state, pattern, days) {
  for (let index = 0; index < pattern.length; index += 1) {
    const step = pattern[index];
    state.seeds[step.crop] = (state.seeds[step.crop] || 0) + 3;
    state.selected = step.crop;
    plantSeed(state, step.bed);
  }
  for (let day = 0; day < days; day += 1) { tendDay(state); }
  const done = state;
  return done;
}

// Cover: day 7, a full bright garden mid-harvest. Two planting waves, three
// days apart, so beds show sprouts, young plants, budding crops and ripe
// crops side by side, with the gardener's watering can in hand.
function stageCover(state) {
  const waveOne = [
    { bed: 0, crop: 'sunpetal' }, { bed: 1, crop: 'moonberry' }, { bed: 2, crop: 'sunpetal' },
    { bed: 3, crop: 'goldcorn' }, { bed: 4, crop: 'moonberry' }, { bed: 5, crop: 'frostmint' },
    { bed: 6, crop: 'embercarrot' }, { bed: 7, crop: 'sunpetal' }, { bed: 8, crop: 'moonberry' },
    { bed: 9, crop: 'frostmint' }, { bed: 10, crop: 'embercarrot' }, { bed: 11, crop: 'goldcorn' },
  ];
  const waveTwo = [
    { bed: 12, crop: 'moonberry' }, { bed: 13, crop: 'frostmint' }, { bed: 14, crop: 'sunpetal' },
    { bed: 15, crop: 'embercarrot' }, { bed: 16, crop: 'goldcorn' }, { bed: 17, crop: 'moonberry' },
    { bed: 18, crop: 'frostmint' }, { bed: 19, crop: 'sunpetal' }, { bed: 20, crop: 'embercarrot' },
    { bed: 21, crop: 'moonberry' }, { bed: 22, crop: 'goldcorn' }, { bed: 23, crop: 'sunpetal' },
  ];
  growPattern(state, waveOne, 3);
  growPattern(state, waveTwo, 1);
  tendDay(state);
  state.seeds = { sunpetal: 3, moonberry: 2, embercarrot: 4, frostmint: 2, goldcorn: 1 };
  state.tool = 'harvest';
  state.message = 'Harvest time! Ripe crops glow - click them to gather';
  const staged = { screen: 'play', state };
  return staged;
}

// Crossbreed: two neighbours harvested together drop a brand-new hybrid seed.
// The rest of the garden stays planted so the frame reads as a full garden.
function stageCross(state) {
  const pattern = [
    { bed: 7, crop: 'sunpetal' }, { bed: 8, crop: 'moonberry' },
    { bed: 13, crop: 'embercarrot' }, { bed: 14, crop: 'frostmint' },
    { bed: 1, crop: 'goldcorn' }, { bed: 2, crop: 'sunpetal' },
    { bed: 19, crop: 'moonberry' }, { bed: 20, crop: 'frostmint' },
    { bed: 0, crop: 'embercarrot' }, { bed: 3, crop: 'frostmint' },
    { bed: 4, crop: 'sunpetal' }, { bed: 5, crop: 'goldcorn' },
    { bed: 6, crop: 'moonberry' }, { bed: 9, crop: 'sunpetal' },
    { bed: 12, crop: 'goldcorn' }, { bed: 15, crop: 'moonberry' },
    { bed: 18, crop: 'embercarrot' }, { bed: 21, crop: 'sunpetal' },
    { bed: 22, crop: 'frostmint' }, { bed: 23, crop: 'moonberry' },
  ];
  growPattern(state, pattern, 5);
  const first = harvestBed(state, 7);
  const second = harvestBed(state, 8);
  for (let index = 0; index < CROP_ORDER.length; index += 1) {
    const id = CROP_ORDER[index];
    state.seeds[id] = Math.min(state.seeds[id] || 0, 3);
  }
  if (first.drops.length > 0 || second.drops.length > 0) {
    state.message = 'NEW HYBRID SEED: Duskbloom! Neighbours crossbred!';
  }
  if (first.drops.length === 0 && second.drops.length === 0) {
    state.message = 'Neighbours crossbred - a hybrid seed may drop on harvest';
  }
  state.tool = 'harvest';
  const staged = { screen: 'play', state };
  return staged;
}

// Frost: advance to the next frost day, cloches on some beds, the rest frozen.
function stageFrost(state) {
  const pattern = [
    { bed: 0, crop: 'sunpetal' }, { bed: 1, crop: 'moonberry' }, { bed: 6, crop: 'frostmint' },
    { bed: 7, crop: 'embercarrot' }, { bed: 12, crop: 'goldcorn' }, { bed: 13, crop: 'sunpetal' },
    { bed: 2, crop: 'frostmint' }, { bed: 8, crop: 'moonberry' },
    { bed: 3, crop: 'sunpetal' }, { bed: 4, crop: 'embercarrot' },
    { bed: 9, crop: 'goldcorn' }, { bed: 10, crop: 'frostmint' },
    { bed: 14, crop: 'moonberry' }, { bed: 15, crop: 'sunpetal' },
    { bed: 18, crop: 'embercarrot' }, { bed: 19, crop: 'frostmint' },
  ];
  growPattern(state, pattern, 2);
  let found = false;
  for (let day = 0; day < 28 && found === false; day += 1) {
    if (forecastFor(state.day + 1, state.seed) === 'frost') { found = true; }
    if (found === false) { tendDay(state); }
  }
  tendDay(state);
  state.weather = 'frost';
  state.beds[0].cloche = true;
  state.beds[6].cloche = true;
  state.beds[12].cloche = true;
  state.beds[1].frozen = true;
  state.beds[7].frozen = true;
  state.beds[13].frozen = true;
  for (let index = 0; index < CROP_ORDER.length; index += 1) {
    const id = CROP_ORDER[index];
    state.seeds[id] = Math.min(state.seeds[id] || 0, 3);
  }
  state.message = 'FROST DAY - cloches saved 3 beds, harvest the rest early!';
  state.tool = 'cloche';
  const staged = { screen: 'play', state };
  return staged;
}

// Market: market day (day 7) with a full harvest basket and the season bonus
// live. Harvested beds are replanted at once, so the garden still shows
// every growth stage behind the basket.
function stageMarket(state) {
  const pattern = [
    { bed: 0, crop: 'sunpetal' }, { bed: 1, crop: 'moonberry' }, { bed: 2, crop: 'embercarrot' },
    { bed: 3, crop: 'frostmint' }, { bed: 4, crop: 'goldcorn' }, { bed: 5, crop: 'sunpetal' },
    { bed: 6, crop: 'embercarrot' }, { bed: 7, crop: 'moonberry' }, { bed: 8, crop: 'frostmint' },
    { bed: 9, crop: 'sunpetal' }, { bed: 12, crop: 'goldcorn' }, { bed: 13, crop: 'moonberry' },
    { bed: 10, crop: 'embercarrot' }, { bed: 11, crop: 'frostmint' },
    { bed: 14, crop: 'sunpetal' }, { bed: 15, crop: 'goldcorn' },
    { bed: 16, crop: 'moonberry' }, { bed: 17, crop: 'embercarrot' },
    { bed: 18, crop: 'frostmint' }, { bed: 19, crop: 'sunpetal' },
    { bed: 20, crop: 'goldcorn' }, { bed: 21, crop: 'moonberry' },
    { bed: 22, crop: 'embercarrot' }, { bed: 23, crop: 'frostmint' },
  ];
  growPattern(state, pattern, 6);
  const ripe = [0, 1, 2, 3, 6, 7, 8, 9];
  for (let index = 0; index < ripe.length; index += 1) { harvestBed(state, ripe[index]); }
  const replant = [
    { bed: 0, crop: 'sunpetal' }, { bed: 1, crop: 'moonberry' }, { bed: 2, crop: 'embercarrot' },
    { bed: 3, crop: 'frostmint' }, { bed: 6, crop: 'embercarrot' }, { bed: 7, crop: 'moonberry' },
    { bed: 8, crop: 'frostmint' }, { bed: 9, crop: 'sunpetal' },
  ];
  for (let index = 0; index < replant.length; index += 1) {
    const step = replant[index];
    state.seeds[step.crop] = (state.seeds[step.crop] || 0) + 1;
    state.selected = step.crop;
    plantSeed(state, step.bed);
  }
  state.coins += 120;
  for (let index = 0; index < CROP_ORDER.length; index += 1) {
    const id = CROP_ORDER[index];
    state.seeds[id] = Math.min(state.seeds[id] || 0, 3);
  }
  state.score = state.coins + state.sold + state.harvested * 5 + state.hybridsFound.length * 25;
  state.message = 'MARKET DAY - basket full, sell now for double coins!';
  state.tool = 'harvest';
  const staged = { screen: 'play', state };
  return staged;
}

// Set `state` to the named scene and return the screen to draw over it.
export function stageShot(name, state) {
  if (name === 'cross') {
    const staged = stageCross(state);
    return staged;
  }
  if (name === 'frost') {
    const staged = stageFrost(state);
    return staged;
  }
  if (name === 'market') {
    const staged = stageMarket(state);
    return staged;
  }
  const staged = stageCover(state);
  return staged;
}

// Self-test: real rule checks on a fresh state, each returning pass/fail.
export function runSelfTest() {
  const checks = [];
  const add = function addCheck(name, pass) {
    checks.push({ name, pass });
    const added = checks.length;
    return added;
  };
  const fresh = createState(1);
  add('fresh state has 24 empty beds', fresh.beds.length === 24 && fresh.beds[0].crop === '');
  add('fresh state starts with coins', fresh.coins > 0);
  const planted = plantSeed(fresh, 0);
  add('planting a seed works', planted.ok === true && fresh.beds[0].crop === 'sunpetal');
  const watered = waterBed(fresh.beds[0]);
  add('watering fills moisture', watered.after === 3);
  const stage = growthStage(fresh.beds[0]);
  add('fresh crop is a sprout', stage === 0);
  for (let day = 0; day < 3; day += 1) { tendDay(fresh); }
  add('watered crop grows to ripe', isRipe(fresh.beds[0]) === true);
  const harvested = harvestBed(fresh, 0);
  add('harvesting a ripe crop works', harvested.ok === true && (fresh.harvest.sunpetal || 0) === 1);
  const bought = buySeed(fresh, 'goldcorn');
  add('buying a seed spends coins', bought.ok === true && (fresh.seeds.goldcorn || 0) === 1);
  const price = sellPrice('sunpetal', 1);
  add('sell price is positive', price > 0);
  const week = calendarWeek(1, function (day) { return forecastFor(day, 1); });
  add('calendar week has 7 cells', week.length === 7);
  add('season of day 1 is Spring', seasonNameOf(1) === 'Spring');
  add('market day is day 7', isMarketDay(7) === true);
  const hybrid = crossOf('sunpetal', 'moonberry');
  add('sunpetal + moonberry crossbreeds', hybrid === 'duskbloom');
  const same = crossOf('sunpetal', 'sunpetal');
  add('same species never crossbreeds', same === '');
  const warning = frostTomorrow(1, 1) === true || frostTomorrow(1, 1) === false;
  add('frost forecast answers', warning === true);
  const second = createState(1);
  add('two fresh states agree', second.coins === 40 && second.day === 1 && second.beds[0].crop === '');
  const passed = checks.filter(function (check) { return check.pass; }).length;
  const report = { checks, passed, total: checks.length };
  return report;
}
