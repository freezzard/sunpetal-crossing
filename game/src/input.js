// Input: mouse clicks on beds and the tool bar, keyboard shortcuts for
// seeds, tools and the end-of-day key. One job: turn events into actions.
import { CROP_ORDER, TOOL_NAMES } from './config.js';
import { plotAtPoint } from './render.js';
import { waterBed } from './soil.js';
import { clocheBed, clearBed, endDay, harvestBed, plantSeed } from './state.js';
import { buySeed, sellAll } from './economy.js';
import { cropDef } from './crops.js';

// Apply the active tool to one bed and report what happened.
export function useToolOnBed(state, index) {
  if (state.tool === 'plant') {
    const done = plantSeed(state, index);
    const report = done;
    return report;
  }
  if (state.tool === 'water') {
    const bed = state.beds[index];
    if (bed.crop === '') {
      const failed = { ok: false, reason: 'Nothing to water here' };
      return failed;
    }
    waterBed(bed);
    state.message = 'Watered ' + cropDef(bed.crop).name + ' - soil is wet';
    const done = { ok: true, index };
    return done;
  }
  if (state.tool === 'harvest') {
    const done = harvestBed(state, index);
    const report = done;
    return report;
  }
  if (state.tool === 'cloche') {
    const done = clocheBed(state, index);
    const report = done;
    return report;
  }
  const done = clearBed(state, index);
  const report = done;
  return report;
}

// A click inside the tool panel (x >= 1010) picks a tool or ends the day.
export function toolPanelHit(state, px, py) {
  if (px < 1010) {
    const none = '';
    return none;
  }
  for (let index = 0; index < TOOL_NAMES.length; index += 1) {
    const y = 194 + index * 48;
    if (py >= y && py <= y + 40) {
      state.tool = TOOL_NAMES[index];
      state.message = TOOL_NAMES[index] + ' tool ready - click a bed';
      const picked = TOOL_NAMES[index];
      return picked;
    }
  }
  if (py >= 560 && py <= 592) {
    endDay(state);
    const ended = 'end-day';
    return ended;
  }
  const none = '';
  return none;
}

// A click in the seed bar (y 640..706, x 16..700) selects that seed kind.
export function seedBarHit(state, px, py) {
  if (py < 640 || py > 706 || px < 16 || px > 700) {
    const none = '';
    return none;
  }
  const kinds = CROP_ORDER.concat(Object.keys(state.seeds).filter(function (id) { return CROP_ORDER.indexOf(id) < 0; }));
  for (let index = 0; index < kinds.length; index += 1) {
    const x = 100 + index * 96;
    if (px >= x - 2 && px <= x + 90) {
      state.selected = kinds[index];
      state.tool = 'plant';
      state.message = cropDef(kinds[index]).name + ' selected - click an empty bed';
      const picked = kinds[index];
      return picked;
    }
  }
  const none = '';
  return none;
}

// A click in the harvest basket sells everything in it.
export function basketHit(state, px, py) {
  if (px < 716 || px > 1000 || py < 640 || py > 706) {
    const none = false;
    return none;
  }
  const sold = sellAll(state);
  if (sold.count > 0) {
    state.message = 'Sold ' + String(sold.count) + ' crops for ' + String(sold.earned) + ' coins!';
  }
  if (sold.count === 0) {
    state.message = 'Basket is empty - harvest ripe crops first';
  }
  const done = true;
  return done;
}

// Handle one pointer click on the canvas: tool panel, seed bar, basket, or a bed.
export function handleClick(state, px, py) {
  const tool = toolPanelHit(state, px, py);
  if (tool !== '') {
    const report = { kind: 'tool', value: tool };
    return report;
  }
  const seed = seedBarHit(state, px, py);
  if (seed !== '') {
    const report = { kind: 'seed', value: seed };
    return report;
  }
  const basket = basketHit(state, px, py);
  if (basket) {
    const report = { kind: 'sell' };
    return report;
  }
  const bed = plotAtPoint(state, px, py);
  if (bed >= 0) {
    const used = useToolOnBed(state, bed);
    const report = { kind: 'bed', index: bed, result: used };
    return report;
  }
  const report = { kind: 'none' };
  return report;
}

// Keyboard: 1-6 pick a seed, W/H/C tools, Space ends the day, B buys a seed.
export function handleKey(state, key) {
  const lower = key.toLowerCase();
  if (lower === ' ') {
    endDay(state);
    const ended = 'end-day';
    return ended;
  }
  if (lower === 'w') {
    state.tool = 'water';
    const picked = 'water';
    return picked;
  }
  if (lower === 'h') {
    state.tool = 'harvest';
    const picked = 'harvest';
    return picked;
  }
  if (lower === 'c') {
    state.tool = 'cloche';
    const picked = 'cloche';
    return picked;
  }
  if (lower === 'b') {
    const bought = buySeed(state, state.selected);
    if (bought.ok) { state.message = 'Bought 1 ' + cropDef(state.selected).name + ' seed'; }
    if (bought.ok === false) { state.message = bought.reason; }
    const done = 'buy';
    return done;
  }
  const digit = parseInt(key, 10);
  if (digit >= 1 && digit <= CROP_ORDER.length) {
    state.selected = CROP_ORDER[digit - 1];
    state.tool = 'plant';
    const picked = state.selected;
    return picked;
  }
  const none = '';
  return none;
}
