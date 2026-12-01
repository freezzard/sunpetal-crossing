// HUD: top bar (coins, day, season, weather, score), the season calendar
// strip, the seed + harvest inventory bars, the tool bar and the message line.
// Big bold text on dark plates so the contact sheet stays readable.
import { CROP_ORDER, HYBRID_ORDER, TOOL_LABELS, TOOL_NAMES } from './config.js';
import { calendarWeek, dayLine, isMarketDay, seasonNameOf } from './calendar.js';
import { cropDef, cropName } from './crops.js';
import { forecastFor } from './weather.js';
import { sellPrice } from './economy.js';

function plate(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(10,14,22,0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
}

function barText(ctx, text, x, y, size, color) {
  ctx.font = 'bold ' + String(size) + 'px system-ui, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.fillText(text, x, y);
}

// Short seed label that fits its 100px slot: first word, five letters.
function shortSeedName(id) {
  const full = cropName(id);
  const first = full.split(' ')[0];
  const short = first.slice(0, 5);
  return short;
}

function drawTopBar(ctx, state) {
  plate(ctx, 16, 12, 1248, 52);
  barText(ctx, state.coins + ' coins', 32, 46, 26, '#ffd23f');
  barText(ctx, dayLine(state.day, state.weather), 300, 46, 24, '#ffffff');
  barText(ctx, 'Score ' + String(state.score), 640, 46, 24, '#9fd4ff');
  const hybrids = 'Hybrids ' + String(state.hybridsFound.length) + '/6';
  barText(ctx, hybrids, 830, 46, 24, '#e06ba8');
  const market = isMarketDay(state.day) ? 'MARKET DAY x2!' : 'Harvest ' + String(state.harvested);
  barText(ctx, market, 1040, 46, 24, '#7ec850');
}

function drawCalendar(ctx, state) {
  plate(ctx, 16, 72, 1248, 56);
  barText(ctx, 'Season calendar', 30, 107, 20, '#ffffff');
  const week = calendarWeek(state.day, function (day) { return forecastFor(day, state.seed); });
  for (let index = 0; index < week.length; index += 1) {
    const cell = week[index];
    const x = 230 + index * 142;
    ctx.fillStyle = cell.color;
    ctx.beginPath();
    ctx.roundRect(x, 80, 132, 40, 8);
    ctx.fill();
    if (cell.today) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x, 80, 132, 40, 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#10201a';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(cell.label + ' ' + cell.season, x + 66, 97);
    ctx.font = 'bold 15px system-ui, sans-serif';
    const note = cell.frost ? 'FROST!' : cell.weather;
    ctx.fillText(note, x + 66, 114);
    ctx.textAlign = 'left';
  }
}

function drawInventory(ctx, state) {
  plate(ctx, 16, 640, 684, 66);
  barText(ctx, 'Seeds', 30, 668, 18, '#9fd4ff');
  const kinds = CROP_ORDER.concat(HYBRID_ORDER.filter(function (id) { return (state.seeds[id] || 0) > 0; })).slice(0, 6);
  for (let index = 0; index < kinds.length; index += 1) {
    const id = kinds[index];
    const def = cropDef(id);
    const x = 100 + index * 100;
    const held = state.seeds[id] || 0;
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.arc(x + 12, 678, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = state.selected === id ? '#ffd23f' : '#ffffff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(shortSeedName(id) + ' x' + String(held), x + 26, 683);
    if (state.selected === id) {
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x - 2, 660, 96, 30, 6);
      ctx.stroke();
    }
  }
  plate(ctx, 716, 640, 284, 66);
  barText(ctx, 'Harvest basket', 730, 668, 18, '#9fd4ff');
  const held = Object.keys(state.harvest);
  const parts = [];
  for (let index = 0; index < held.length; index += 1) {
    const id = held[index];
    const count = state.harvest[id];
    if (count > 0) {
      const price = sellPrice(id, state.day);
      parts.push(shortSeedName(id) + ' x' + String(count) + ' (' + String(price) + 'c)');
    }
  }
  const basket = parts.length > 0 ? parts.join(', ').slice(0, 30) : 'empty - harvest ripe crops!';
  barText(ctx, basket, 730, 694, 15, '#ffffff');
}

function drawTools(ctx, state) {
  plate(ctx, 1010, 150, 254, 450);
  barText(ctx, 'Tools', 1026, 182, 22, '#ffffff');
  for (let index = 0; index < TOOL_NAMES.length; index += 1) {
    const tool = TOOL_NAMES[index];
    const y = 194 + index * 48;
    const active = state.tool === tool;
    ctx.fillStyle = active ? '#ffd23f' : 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.roundRect(1022, y, 230, 40, 8);
    ctx.fill();
    ctx.fillStyle = active ? '#10201a' : '#ffffff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(TOOL_LABELS[tool], 1036, y + 27);
  }
  barText(ctx, 'Keys: 1-6 seeds', 1026, 452, 17, '#cfe4f5');
  barText(ctx, 'W water  H harvest', 1026, 476, 17, '#cfe4f5');
  barText(ctx, 'C cloche  Space = next day', 1026, 500, 17, '#cfe4f5');
  barText(ctx, 'Click a bed to use', 1026, 524, 17, '#cfe4f5');
  barText(ctx, 'the active tool.', 1026, 548, 17, '#cfe4f5');
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.roundRect(1022, 560, 230, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#10201a';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('END DAY  (Space)', 1040, 582);
}

export function drawHUD(ctx, state) {
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawInventory(ctx, state);
  drawTools(ctx, state);
  plate(ctx, 16, 596, 984, 36);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.message.slice(0, 88), 30, 620);
}
