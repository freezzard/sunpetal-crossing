// Sunpetal Crossing: the game loop, screens, and wiring. Reads the URL for
// ?shot=<scene>&seed=1 (deterministic screenshot scenes) and ?selftest=1
// (rule checks written into #selftest). Plays live otherwise.
import { createState } from './state.js';
import { drawGarden } from './render.js';
import { drawHUD } from './hud.js';
import { handleClick, handleKey } from './input.js';
import { makeSound } from './audio.js';
import { runSelfTest, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusNode = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seedParam = parseInt(params.get('seed') || '1', 10);
const seed = Number.isNaN(seedParam) ? 1 : seedParam;
const sound = makeSound();
const state = createState(seed);
let screen = 'title';
let frame = 0;

function resizeCanvas() {
  canvas.width = 1280;
  canvas.height = 720;
  const done = undefined;
  return done;
}

function drawTitle(ctx2d, gameState) {
  drawGarden(ctx2d, gameState);
  ctx2d.fillStyle = 'rgba(10,14,22,0.72)';
  ctx2d.fillRect(0, 0, 1280, 720);
  ctx2d.fillStyle = '#ffd23f';
  ctx2d.font = 'bold 64px system-ui, sans-serif';
  ctx2d.textAlign = 'center';
  ctx2d.fillText('Sunpetal Crossing', 640, 190);
  ctx2d.fillStyle = '#ffffff';
  ctx2d.font = 'bold 28px system-ui, sans-serif';
  ctx2d.fillText('A companion-soil crossbreeding garden', 640, 240);
  ctx2d.font = '22px system-ui, sans-serif';
  ctx2d.fillText('Plant neighbours together to breed brand-new hybrid seeds.', 640, 290);
  ctx2d.fillText('Watch the sky: frost is coming, and only cloches save a bed.', 640, 322);
  ctx2d.fillText('Water daily, harvest ripe crops, sell on market day for double.', 640, 354);
  ctx2d.fillStyle = '#7ec850';
  ctx2d.beginPath();
  ctx2d.roundRect(490, 400, 300, 60, 12);
  ctx2d.fill();
  ctx2d.fillStyle = '#10201a';
  ctx2d.font = 'bold 26px system-ui, sans-serif';
  ctx2d.fillText('CLICK TO PLAY', 640, 439);
  ctx2d.fillStyle = '#ffffff';
  ctx2d.font = '20px system-ui, sans-serif';
  ctx2d.fillText('Mouse + keyboard  -  1-6 seeds  -  W water  -  H harvest  -  Space next day', 640, 510);
  ctx2d.textAlign = 'left';
  const done = undefined;
  return done;
}

function drawPlay(ctx2d, gameState) {
  drawGarden(ctx2d, gameState);
  drawHUD(ctx2d, gameState);
  const done = undefined;
  return done;
}

function drawFrame() {
  resizeCanvas();
  if (screen === 'title') { drawTitle(ctx, state); }
  if (screen === 'play') { drawPlay(ctx, state); }
  const done = undefined;
  return done;
}

function announce(text) {
  if (statusNode !== null) { statusNode.textContent = text; }
  const done = undefined;
  return done;
}

function startShotScene() {
  const name = params.get('shot') || 'cover';
  const staged = stageShot(name, state);
  screen = staged.screen;
  window.__shotReady = true;
  const done = undefined;
  return done;
}

function startSelfTest() {
  const report = runSelfTest();
  const lines = report.checks.map(function (check) { return (check.pass ? 'PASS' : 'FAIL') + ' ' + check.name; });
  const text = 'SELFTEST ' + String(report.passed) + '/' + String(report.total) + '\n' + lines.join('\n');
  const node = document.getElementById('selftest');
  if (node !== null) { node.textContent = text; }
  screen = 'play';
  window.__selftest = report;
  const done = undefined;
  return done;
}

canvas.addEventListener('click', function onCanvasClick(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (1280 / rect.width);
  const py = (event.clientY - rect.top) * (720 / rect.height);
  if (screen === 'title') {
    screen = 'play';
    sound.ensure();
    sound.day();
    announce('Playing Sunpetal Crossing');
    drawFrame();
    const started = undefined;
    return started;
  }
  const result = handleClick(state, px, py);
  if (result.kind === 'bed' && result.result !== undefined && result.result.ok) {
    if (state.tool === 'water') { sound.water(); }
    if (state.tool === 'plant') { sound.plant(); }
    if (state.tool === 'harvest') { sound.harvest(); }
  }
  if (result.kind === 'tool' && result.value === 'end-day') { sound.day(); }
  announce(state.message);
  drawFrame();
  const done = undefined;
  return done;
});

window.addEventListener('keydown', function onKey(event) {
  if (screen === 'title') {
    screen = 'play';
    sound.ensure();
    drawFrame();
    const started = undefined;
    return started;
  }
  const key = event.key;
  const result = handleKey(state, key);
  if (result === 'end-day') { sound.day(); }
  announce(state.message);
  drawFrame();
  const done = undefined;
  return done;
});

function tick() {
  frame += 1;
  if (screen === 'play' && frame % 60 === 0) {
    state.score = state.coins + state.sold + state.harvested * 5 + state.hybridsFound.length * 25;
  }
  drawFrame();
  window.requestAnimationFrame(tick);
  const done = undefined;
  return done;
}

if (params.get('selftest') === '1') {
  startSelfTest();
  drawFrame();
  window.__shotReady = true;
}
if (params.get('selftest') !== '1' && params.get('shot') !== null) {
  startShotScene();
  drawFrame();
  window.__shotReady = true;
}
if (params.get('selftest') !== '1' && params.get('shot') === null) {
  drawFrame();
  window.requestAnimationFrame(tick);
}
