// Crops and crossbreeding: growth stages, ripeness, and the companion-soil
// rule that two different neighbours can drop a brand-new hybrid seed.
import { CROPS, GRID_COLS, HYBRIDS, HYBRID_ORDER } from './config.js';

export function cropDef(id) {
  const known = CROPS[id];
  if (known !== undefined) {
    const found = known;
    return found;
  }
  const hybrid = HYBRIDS[id];
  if (hybrid !== undefined) {
    const found = hybrid;
    return found;
  }
  const missing = null;
  return missing;
}

export function cropName(id) {
  const def = cropDef(id);
  if (def === null) {
    const unknown = 'Empty';
    return unknown;
  }
  const name = def.name;
  return name;
}

// Growth stage 0..3 from days grown: sprout, young, budding, ripe.
export function growthStage(bed) {
  const def = cropDef(bed.crop);
  if (def === null) {
    const none = 0;
    return none;
  }
  if (bed.growth >= def.days) {
    const ripe = 3;
    return ripe;
  }
  const ratio = bed.growth / def.days;
  if (ratio < 0.34) {
    const sprout = 0;
    return sprout;
  }
  if (ratio < 0.67) {
    const young = 1;
    return young;
  }
  const budding = 2;
  return budding;
}

export function isRipe(bed) {
  const def = cropDef(bed.crop);
  if (def === null) {
    const no = false;
    return no;
  }
  const ripe = bed.growth >= def.days;
  return ripe;
}

// Neighbour plots (left, right, above, below) of a plot index on the grid.
export function neighbourIndexes(index) {
  const row = Math.floor(index / GRID_COLS);
  const col = index % GRID_COLS;
  const found = [];
  if (col > 0) { found.push(index - 1); }
  if (col < GRID_COLS - 1) { found.push(index + 1); }
  if (row > 0) { found.push(index - GRID_COLS); }
  if (row < 3) { found.push(index + GRID_COLS); }
  return found;
}

// The hybrid a pair of crops can make, or an empty string when they are the
// same species or no cross exists. Order does not matter.
export function crossOf(first, second) {
  if (first === second) {
    const none = '';
    return none;
  }
  for (let index = 0; index < HYBRID_ORDER.length; index += 1) {
    const id = HYBRID_ORDER[index];
    const hybrid = HYBRIDS[id];
    const parents = hybrid.parents;
    const match = parents.indexOf(first) >= 0 && parents.indexOf(second) >= 0;
    if (match) {
      const made = id;
      return made;
    }
  }
  const none = '';
  return none;
}

// Hybrids this ripe bed can drop from its ripe, different-species neighbours.
export function hybridDrops(beds, index) {
  const bed = beds[index];
  const drops = [];
  if (bed.crop === '') {
    const empty = drops;
    return empty;
  }
  const neighbours = neighbourIndexes(index);
  for (let n = 0; n < neighbours.length; n += 1) {
    const other = beds[neighbours[n]];
    if (other.crop !== '') {
      const made = crossOf(bed.crop, other.crop);
      if (made !== '' && drops.indexOf(made) < 0) { drops.push(made); }
    }
  }
  const found = drops;
  return found;
}

// One line the HUD can show for a bed: crop, stage and water, e.g. "Sunpetal - Budding - Wet".
export function bedLine(bed) {
  if (bed.crop === '') {
    const empty = 'Empty bed';
    return empty;
  }
  const stage = growthStage(bed);
  const words = ['Sprout', 'Young', 'Budding', 'RIPE'];
  const water = bed.water > 0 ? 'Wet' : 'Dry';
  const frozen = bed.frozen ? ' - FROZEN' : '';
  const line = cropName(bed.crop) + ' - ' + words[stage] + ' - ' + water + frozen;
  return line;
}
