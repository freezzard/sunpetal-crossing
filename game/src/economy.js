// Economy: coins, the seed shop, harvest sales and the market-day bonus.
// Every price the game charges or pays is decided here, in one place.
import { CLOCHE_COST, CROPS, HYBRIDS } from './config.js';
import { cropDef } from './crops.js';
import { isMarketDay, seasonNameOf } from './calendar.js';

export function seedPrice(id) {
  const def = cropDef(id);
  if (def === null) {
    const none = 0;
    return none;
  }
  const price = def.seed;
  return price;
}

// Sell price of a ripe crop today: base, doubled on its bonus season, and
// doubled again on market day (every 7th day).
export function sellPrice(id, day) {
  const def = cropDef(id);
  if (def === null) {
    const none = 0;
    return none;
  }
  let price = def.sell;
  if (def.bonus === seasonNameOf(day)) { price = price * 2; }
  if (isMarketDay(day)) { price = price * 2; }
  const total = price;
  return total;
}

// Buy one seed when the player can afford it; returns a small report the
// caller turns into a HUD message.
export function buySeed(state, id) {
  const price = seedPrice(id);
  const report = { ok: false, price, id };
  if (price <= 0) {
    report.reason = 'Hybrid seeds cannot be bought - crossbreed to find them';
    const failed = report;
    return failed;
  }
  if (state.coins < price) {
    report.reason = 'Not enough coins for ' + id;
    const failed = report;
    return failed;
  }
  state.coins -= price;
  state.seeds[id] = (state.seeds[id] || 0) + 1;
  report.ok = true;
  const done = report;
  return done;
}

// Sell everything harvested of one crop at today's price.
export function sellCrop(state, id) {
  const held = state.harvest[id] || 0;
  const report = { ok: false, id, count: held, earned: 0 };
  if (held <= 0) {
    report.reason = 'Nothing to sell';
    const failed = report;
    return failed;
  }
  const earned = held * sellPrice(id, state.day);
  state.coins += earned;
  state.harvest[id] = 0;
  state.sold += earned;
  report.ok = true;
  report.earned = earned;
  const done = report;
  return done;
}

// Sell the whole harvest basket at once (the market-day action).
export function sellAll(state) {
  let earned = 0;
  let count = 0;
  const ids = Object.keys(state.harvest);
  for (let index = 0; index < ids.length; index += 1) {
    const id = ids[index];
    const held = state.harvest[id];
    if (held > 0) {
      earned += held * sellPrice(id, state.day);
      count += held;
      state.harvest[id] = 0;
    }
  }
  state.coins += earned;
  state.sold += earned;
  const report = { earned, count };
  return report;
}

// A cloche costs coins and is placed on one bed to shield it from frost.
export function buyCloche(state) {
  const report = { ok: false, price: CLOCHE_COST };
  if (state.coins < CLOCHE_COST) {
    report.reason = 'Not enough coins for a cloche';
    const failed = report;
    return failed;
  }
  state.coins -= CLOCHE_COST;
  report.ok = true;
  const done = report;
  return done;
}
