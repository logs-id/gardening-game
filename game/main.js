// Taman Senja — bootstrap: input wiring, game loop and screenshot mode.
// The game is a canvas garden with a DOM sidebar; growth happens only when a
// day ends, so the garden is calm between player actions.

import { CANVAS_WIDTH, plotAtPoint, plotRect, renderGarden } from './render.js';
import { buySeed, createGarden, endDay, harvestPlot, plantSeed, sellHarvest, waterPlot } from './world.js';
import { hideSummary, renderBasket, renderCalendar, renderHud, renderSeedShop, showSummary } from './ui.js';
import { sounds } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const state = createGarden();

function refreshAll() {
  renderCalendar(state);
  renderSeedShop(state, selectSeed, buySeedAction);
  renderBasket(state);
  renderHud(state);
}

function selectSeed(cropId) {
  state.selectedSeed = cropId;
  state.tool = 'plant';
  if ((state.seeds[cropId] ?? 0) <= 0) {
    state.log = `${cropId} habis — beli dulu di toko benih.`;
    sounds.error();
  } else {
    state.log = `Siap menanam ${cropId}. Klik petak kosong.`;
    sounds.click();
  }
  refreshAll();
}

function buySeedAction(cropId) {
  if (buySeed(state, cropId)) {
    sounds.sell();
    state.selectedSeed = cropId;
    state.tool = 'plant';
  } else {
    sounds.error();
    state.log = 'Koin tidak cukup untuk benih itu.';
  }
  refreshAll();
}

function setTool(tool) {
  state.tool = tool;
  sounds.click();
  refreshAll();
}

function actOnPlot(plotIndex) {
  if (plotIndex < 0) return;
  if (state.tool === 'water') {
    waterPlot(state, plotIndex);
    spawnDroplets(plotIndex);
    sounds.water();
  } else if (state.tool === 'plant') {
    if (plantSeed(state, plotIndex)) sounds.plant();
    else {
      sounds.error();
      state.log = state.plots[plotIndex].crop
        ? 'Petak sudah ditanami.'
        : 'Benih habis — beli dulu di toko benih.';
    }
  } else if (state.tool === 'harvest') {
    if (harvestPlot(state, plotIndex)) sounds.harvest();
    else {
      sounds.error();
      state.log = 'Belum ada yang siap panen di petak itu.';
    }
  }
  refreshAll();
}

/** A burst of droplets above the watered plot, falling over half a second. */
function spawnDroplets(plotIndex) {
  const r = plotRect(plotIndex);
  for (let i = 0; i < 10; i += 1) {
    state.droplets.push({
      x: r.x + r.w / 2 - 30 + Math.random() * 60,
      y: r.y + 20 + Math.random() * 10,
      vy: 90 + Math.random() * 60,
      life: 0.6,
    });
  }
}

function endDayAction() {
  endDay(state);
  sounds.endDay();
  hideSummary();
  showSummary(state);
  refreshAll();
}

function sellAction() {
  if (sellHarvest(state) > 0) sounds.sell();
  else sounds.error();
  refreshAll();
}

canvas.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  state.mouse.x = ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
  state.mouse.y = ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
  state.mouse.inside = true;
});
canvas.addEventListener('mouseleave', () => { state.mouse.inside = false; });
canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
  const y = ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
  actOnPlot(plotAtPoint(x, y));
});

document.getElementById('tool-water').addEventListener('click', () => setTool('water'));
document.getElementById('tool-plant').addEventListener('click', () => setTool('plant'));
document.getElementById('tool-harvest').addEventListener('click', () => setTool('harvest'));
document.getElementById('end-day-btn').addEventListener('click', endDayAction);
document.getElementById('sell-btn').addEventListener('click', sellAction);
document.getElementById('summary-close').addEventListener('click', () => {
  hideSummary();
  sounds.click();
});

document.addEventListener('keydown', (event) => {
  if (event.key === '1') setTool('water');
  else if (event.key === '2') setTool('plant');
  else if (event.key === '3') setTool('harvest');
  else if (event.key === 'e' || event.key === 'E') endDayAction();
  else if (event.key === 'Escape') hideSummary();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const d of state.droplets) {
    d.y += d.vy * dt;
    d.life -= dt;
  }
  state.droplets = state.droplets.filter((d) => d.life > 0);
  renderGarden(ctx, state, now);
  requestAnimationFrame(frame);
}

const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) {
  const staged = stageShot(shotName, state);
  refreshAll();
  if (staged.summary) showSummary(state);
  renderGarden(ctx, state, 1000);
  window.__shotReady = true;
} else {
  refreshAll();
  requestAnimationFrame(frame);
}
