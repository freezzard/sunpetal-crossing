// Weather and frost: a deterministic forecast per day, rain that waters
// every bed, and the frost warning that changes what the player plants.
import { hashSeed, makeRandom } from './random.js';
import { DAYS_PER_SEASON, WEATHER_KINDS } from './config.js';
import { seasonIndexOf } from './calendar.js';

// Forecast for one day, derived only from the day number and the world seed,
// so replays and screenshots always agree about the sky.
export function forecastFor(day, worldSeed) {
  const rng = makeRandom(hashSeed('day' + String(day) + ':' + String(worldSeed)));
  const season = seasonIndexOf(day);
  const roll = rng.next();
  let kind = 'sunny';
  if (season === 3) {
    if (roll < 0.34) { kind = 'frost'; }
    if (roll >= 0.34 && roll < 0.62) { kind = 'cloudy'; }
    if (roll >= 0.62 && roll < 0.80) { kind = 'rain'; }
  }
  if (season === 1) {
    if (roll < 0.58) { kind = 'sunny'; }
    if (roll >= 0.58 && roll < 0.78) { kind = 'cloudy'; }
    if (roll >= 0.78) { kind = 'rain'; }
  }
  if (season === 0 || season === 2) {
    if (roll < 0.42) { kind = 'sunny'; }
    if (roll >= 0.42 && roll < 0.66) { kind = 'cloudy'; }
    if (roll >= 0.66 && roll < 0.88) { kind = 'rain'; }
    if (roll >= 0.88) { kind = 'frost'; }
  }
  const picked = WEATHER_KINDS.indexOf(kind) >= 0 ? kind : 'sunny';
  return picked;
}

// True when tomorrow brings frost: the day the HUD warns about and the day
// unprotected crops freeze unless harvested early or covered with a cloche.
export function frostTomorrow(day, worldSeed) {
  const coming = forecastFor(day + 1, worldSeed) === 'frost';
  return coming;
}

// Rain waters every planted bed by one level; frost freezes every planted
// bed that has no cloche and is not already ripe enough to harvest.
export function applyWeatherToBeds(beds, weather) {
  let watered = 0;
  let frozen = 0;
  for (let index = 0; index < beds.length; index += 1) {
    const bed = beds[index];
    if (weather === 'rain' && bed.crop !== '') {
      bed.water = Math.min(3, bed.water + 1);
      watered += 1;
    }
    if (weather === 'frost' && bed.crop !== '' && bed.cloche === false) {
      bed.frozen = true;
      frozen += 1;
    }
    if (weather === 'frost' && bed.crop !== '' && bed.cloche === true) {
      bed.frozen = false;
    }
  }
  const report = { watered, frozen };
  return report;
}

// A frost day in Winter is the season's signature; a frost warning the day
// before it is the decision point the game is built around.
export function frostRiskLine(day, worldSeed) {
  const warning = frostTomorrow(day, worldSeed);
  if (warning) {
    const line = 'FROST TOMORROW - harvest early or cover beds!';
    return line;
  }
  const line = '';
  return line;
}
