// Season calendar: which season a day belongs to, the week strip the HUD
// draws, and the market-day rhythm (every 7th day pays a harvest bonus).
import { DAYS_PER_SEASON, MARKET_DAY, SEASON_COLORS, SEASON_NAMES, WEATHER_LABELS } from './config.js';

export function seasonIndexOf(day) {
  const season = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASON_NAMES.length;
  return season;
}

export function seasonNameOf(day) {
  const name = SEASON_NAMES[seasonIndexOf(day)];
  return name;
}

export function seasonColorOf(day) {
  const color = SEASON_COLORS[seasonIndexOf(day)];
  return color;
}

export function dayInSeason(day) {
  const position = ((day - 1) % DAYS_PER_SEASON) + 1;
  return position;
}

export function isMarketDay(day) {
  const market = day % MARKET_DAY === 0;
  return market;
}

// Seven calendar cells starting at `day`: label, season colour, weather word,
// frost flag and market flag, ready for the HUD strip to draw as-is.
export function calendarWeek(day, forecastFor) {
  const cells = [];
  for (let offset = 0; offset < 7; offset += 1) {
    const target = day + offset;
    const weather = forecastFor(target);
    const cell = {
      day: target,
      label: 'D' + String(target),
      season: seasonNameOf(target),
      color: seasonColorOf(target),
      weather: WEATHER_LABELS[weather],
      frost: weather === 'frost',
      market: isMarketDay(target),
      today: offset === 0,
    };
    cells.push(cell);
  }
  return cells;
}

// Short human line for the day banner, e.g. "Day 8 - Summer - Rain".
export function dayLine(day, weather) {
  const season = seasonNameOf(day);
  const label = WEATHER_LABELS[weather];
  const line = 'Day ' + String(day) + ' - ' + season + ' - ' + label;
  return line;
}
