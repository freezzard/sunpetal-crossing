// Plant drawing: every crop is recognisable at every stage, drawn with plain
// canvas shapes in its own colour. No image files, no network, all procedural.
import { cropDef, growthStage } from './crops.js';

function drawPetal(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawLeaf(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, size, size * 0.45, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y, size, size * 0.45, 0.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawFlowerHead(ctx, x, y, size, color) {
  const petals = 6;
  for (let index = 0; index < petals; index += 1) {
    const angle = (index / petals) * Math.PI * 2;
    const px = x + Math.cos(angle) * size * 0.62;
    const py = y + Math.sin(angle) * size * 0.62;
    drawPetal(ctx, px, py, size * 0.42, color);
  }
  drawPetal(ctx, x, y, size * 0.42, '#fff3b0');
}

function drawBerryCluster(ctx, x, y, size, color) {
  const spots = [[-0.5, -0.3], [0.4, -0.4], [0, 0.3], [-0.1, -0.7], [0.55, 0.15]];
  for (let index = 0; index < spots.length; index += 1) {
    const spot = spots[index];
    drawPetal(ctx, x + spot[0] * size, y + spot[1] * size, size * 0.3, color);
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - size * 0.2, y - size * 0.5, size * 0.1, 0, Math.PI * 2);
  ctx.fill();
}

function drawCornHead(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, size * 0.55, size * 0.95, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d98e00';
  ctx.lineWidth = 1.5;
  for (let row = -1; row <= 1; row += 1) {
    ctx.beginPath();
    ctx.moveTo(x - size * 0.4, y + row * size * 0.5);
    ctx.lineTo(x + size * 0.4, y + row * size * 0.5);
    ctx.stroke();
  }
  ctx.fillStyle = '#7ec850';
  ctx.beginPath();
  ctx.moveTo(x - size * 0.6, y + size * 0.5);
  ctx.lineTo(x, y + size * 1.1);
  ctx.lineTo(x + size * 0.6, y + size * 0.5);
  ctx.closePath();
  ctx.fill();
}

function drawRootTop(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x - size * 0.55, y + size * 0.55);
  ctx.lineTo(x + size * 0.55, y + size * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - size * 0.2, y - size * 0.3, size * 0.14, 0, Math.PI * 2);
  ctx.fill();
}

function drawHerbHead(ctx, x, y, size, color) {
  for (let index = 0; index < 5; index += 1) {
    const angle = -Math.PI / 2 + (index - 2) * 0.42;
    const lx = x + Math.cos(angle) * size * 0.8;
    const ly = y + Math.sin(angle) * size * 0.8;
    drawLeaf(ctx, lx, ly, size * 0.42, color);
  }
  drawPetal(ctx, x, y - size * 0.2, size * 0.3, '#ffffff');
}

// Draw one plant at a plot centre. Stage 0 is a sprout, 1 a young stem,
// 2 a budding plant, 3 the ripe crop in full colour. A frozen plant gets an
// icy blue tint and frost sparkles.
export function drawPlant(ctx, cropId, stage, x, y, size, frozen) {
  const def = cropDef(cropId);
  if (def === null) {
    const empty = undefined;
    return empty;
  }
  const ground = y + size * 0.9;
  ctx.strokeStyle = def.stem;
  ctx.lineWidth = Math.max(3, size * 0.12);
  ctx.beginPath();
  ctx.moveTo(x, ground);
  const height = size * (0.5 + stage * 0.35);
  ctx.lineTo(x, ground - height);
  ctx.stroke();
  drawLeaf(ctx, x - size * 0.3, ground - height * 0.45, size * 0.32, def.stem);
  drawLeaf(ctx, x + size * 0.3, ground - height * 0.65, size * 0.32, def.stem);
  if (stage === 0) {
    drawLeaf(ctx, x, ground - height - size * 0.1, size * 0.3, '#8fd07a');
    const done = undefined;
    return done;
  }
  const headY = ground - height - size * 0.15;
  const headSize = size * (0.45 + stage * 0.22);
  if (stage === 1) {
    drawPetal(ctx, x, headY, headSize * 0.4, def.color);
    const done = undefined;
    return done;
  }
  if (def.glyph === 'flower') { drawFlowerHead(ctx, x, headY, headSize, def.color); }
  if (def.glyph === 'berry') { drawBerryCluster(ctx, x, headY, headSize, def.color); }
  if (def.glyph === 'corn') { drawCornHead(ctx, x, headY, headSize, def.color); }
  if (def.glyph === 'root') { drawRootTop(ctx, x, headY, headSize, def.color); }
  if (def.glyph === 'herb') { drawHerbHead(ctx, x, headY, headSize, def.color); }
  if (stage === 3) {
    ctx.strokeStyle = '#fff8c9';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, headY, headSize * 1.25, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (frozen) {
    ctx.fillStyle = 'rgba(190, 225, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(x, headY, headSize * 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eaf6ff';
    drawPetal(ctx, x - headSize * 0.6, headY - headSize * 0.5, 3, '#eaf6ff');
    drawPetal(ctx, x + headSize * 0.6, headY + headSize * 0.4, 3, '#eaf6ff');
  }
  const done = undefined;
  return done;
}
