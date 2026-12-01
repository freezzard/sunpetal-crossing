// Garden rendering: sky, lawn, beds, the gardener with the watering can,
// weather dressing and the frost overlay. The beds stay the hero.
import { GARDEN_X, GARDEN_Y, GRID_COLS, GRID_ROWS, PLOT_GAP, PLOT_SIZE, SEASON_SKIES } from './config.js';
import { seasonIndexOf } from './calendar.js';
import { soilColor } from './soil.js';
import { cropDef, growthStage, isRipe } from './crops.js';
import { drawPlant } from './plants.js';

export function plotRect(index) {
  const col = index % GRID_COLS;
  const row = Math.floor(index / GRID_COLS);
  const rect = {
    x: GARDEN_X + col * (PLOT_SIZE + PLOT_GAP),
    y: GARDEN_Y + row * (PLOT_SIZE + PLOT_GAP),
    w: PLOT_SIZE,
    h: PLOT_SIZE,
  };
  return rect;
}

export function plotAtPoint(state, px, py) {
  for (let index = 0; index < state.beds.length; index += 1) {
    const rect = plotRect(index);
    const inside = px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
    if (inside) {
      const found = index;
      return found;
    }
  }
  const none = -1;
  return none;
}

function drawSky(ctx, day, weather) {
  const sky = SEASON_SKIES[seasonIndexOf(day)];
  const gradient = ctx.createLinearGradient(0, 0, 0, 720);
  gradient.addColorStop(0, sky);
  gradient.addColorStop(0.55, '#e8f7d8');
  gradient.addColorStop(1, '#c9e8a8');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 720);
  if (weather === 'rain') {
    ctx.strokeStyle = 'rgba(80,140,220,0.7)';
    ctx.lineWidth = 2;
    for (let drop = 0; drop < 40; drop += 1) {
      const dx = (drop * 173) % 1280;
      const dy = (drop * 97) % 500 + 120;
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.lineTo(dx - 6, dy + 14);
      ctx.stroke();
    }
  }
}

function drawBed(ctx, state, index) {
  const bed = state.beds[index];
  const rect = plotRect(index);
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.roundRect(rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 12);
  ctx.fill();
  ctx.fillStyle = soilColor(bed);
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 2;
  for (let furrow = 1; furrow <= 3; furrow += 1) {
    ctx.beginPath();
    ctx.moveTo(rect.x + 8, rect.y + (furrow * rect.h) / 4);
    ctx.lineTo(rect.x + rect.w - 8, rect.y + (furrow * rect.h) / 4);
    ctx.stroke();
  }
  if (bed.crop !== '') {
    const stage = growthStage(bed);
    drawPlant(ctx, bed.crop, stage, rect.x + rect.w / 2, rect.y + rect.h / 2 - 6, 26, bed.frozen);
    if (isRipe(bed)) {
      ctx.fillStyle = '#ffe14d';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RIPE!', rect.x + rect.w / 2, rect.y + rect.h - 8);
    }
  }
  if (bed.cloche) {
    ctx.fillStyle = 'rgba(190,230,255,0.4)';
    ctx.strokeStyle = '#7fb3d5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(rect.x + rect.w / 2, rect.y + rect.h - 6, 46, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  if (bed.frozen) {
    ctx.fillStyle = 'rgba(200,230,255,0.35)';
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 10);
    ctx.fill();
  }
}

// The gardener Pip, standing with the watering can in hand: wide hat,
// green apron, blue can with a spout.
export function drawGardener(ctx, x, y, scale) {
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(x, y + 58 * scale, 26 * scale, 7 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(x, y, 20 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a9a3b';
  ctx.beginPath();
  ctx.moveTo(x - 24 * scale, y - 14 * scale);
  ctx.lineTo(x + 24 * scale, y - 14 * scale);
  ctx.lineTo(x + 14 * scale, y - 30 * scale);
  ctx.lineTo(x - 14 * scale, y - 30 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3f7a4d';
  ctx.beginPath();
  ctx.roundRect(x - 20 * scale, y + 16 * scale, 40 * scale, 44 * scale, 8);
  ctx.fill();
  ctx.strokeStyle = '#2c5a35';
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.moveTo(x - 18 * scale, y + 30 * scale);
  ctx.lineTo(x - 30 * scale, y + 44 * scale);
  ctx.stroke();
  ctx.fillStyle = '#4a90d9';
  ctx.beginPath();
  ctx.roundRect(x + 22 * scale, y + 26 * scale, 26 * scale, 20 * scale, 5);
  ctx.fill();
  ctx.strokeStyle = '#2c5a8a';
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.moveTo(x + 46 * scale, y + 32 * scale);
  ctx.lineTo(x + 62 * scale, y + 22 * scale);
  ctx.stroke();
  ctx.fillStyle = '#9fd4ff';
  ctx.beginPath();
  ctx.arc(x + 64 * scale, y + 20 * scale, 4 * scale, 0, Math.PI * 2);
  ctx.fill();
}

export function drawGarden(ctx, state) {
  drawSky(ctx, state.day, state.weather);
  ctx.fillStyle = '#6da34a';
  ctx.fillRect(0, 132, 1280, 588);
  ctx.fillStyle = '#5c8f3e';
  ctx.fillRect(0, 132, 1280, 10);
  for (let index = 0; index < state.beds.length; index += 1) { drawBed(ctx, state, index); }
  drawGardener(ctx, 1130, 640, 1.0);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Pip - watering can ready', 1130, 706);
  ctx.textAlign = 'left';
  if (state.weather === 'frost') {
    ctx.fillStyle = 'rgba(180,215,255,0.18)';
    ctx.fillRect(0, 0, 1280, 720);
  }
}
