// Screenshot scenes for Taman Senja: each one plays the real rules forward
// from a fresh garden to a fixed day, then freezes that frame, so the shot is
// what a short game really looks like and the same scene always gives the
// same frame. The cover shows mixed growth stages with the watering can in
// hand; the others show watering, a summer harvest and the end-of-day summary.

import { plotRect } from './render.js';
import { endDay } from './world.js';

/** Set one plot to a crop at a progress and moisture, by hand. */
function setPlot(state, index, crop, progress, moisture) {
  const plot = state.plots[index];
  plot.crop = crop;
  plot.progress = progress;
  plot.moisture = moisture;
  plot.wilted = false;
}

/** Park the watering can over a plot, with a few frozen droplets mid-air. */
function parkCan(state, plotIndex) {
  const r = plotRect(plotIndex);
  state.tool = 'water';
  state.mouse = { x: r.x + r.w / 2 + 10, y: r.y + r.h / 2, inside: true };
  state.droplets = [
    { x: r.x + r.w / 2 + 38, y: r.y + 34, vy: 0, life: 10 },
    { x: r.x + r.w / 2 + 46, y: r.y + 52, vy: 0, life: 10 },
    { x: r.x + r.w / 2 + 34, y: r.y + 70, vy: 0, life: 10 },
    { x: r.x + r.w / 2 + 50, y: r.y + 88, vy: 0, life: 10 },
  ];
}

function coverScene(state) {
  state.day = 3;
  state.dayInSeason = 3;
  state.coins = 86;
  state.seeds = { bawang: 1, wortel: 2, tomat: 1, cabai: 1, stroberi: 1, labu: 0 };
  state.basket = { bawang: 0, wortel: 2, tomat: 1, cabai: 0, stroberi: 0, labu: 0 };
  setPlot(state, 0, 'wortel', 1, 70);
  setPlot(state, 1, 'tomat', 0.7, 85);
  setPlot(state, 2, 'stroberi', 0.4, 60);
  setPlot(state, 3, 'bawang', 0.12, 45);
  setPlot(state, 4, 'labu', 0.02, 90);
  setPlot(state, 5, 'wortel', 0.8, 75);
  setPlot(state, 7, 'cabai', 0.5, 35);
  setPlot(state, 8, 'tomat', 1, 65);
  setPlot(state, 10, 'bawang', 0.35, 55);
  setPlot(state, 11, 'stroberi', 0.05, 80);
  state.selectedSeed = 'tomat';
  state.log = 'Musim Semi, hari ke-3. Wortel dan Tomat siap panen — siram yang lain.';
  parkCan(state, 2);
  return { summary: false };
}

function waterScene(state) {
  state.day = 5;
  state.dayInSeason = 5;
  state.coins = 64;
  state.seeds = { bawang: 2, wortel: 1, tomat: 2, cabai: 0, stroberi: 1, labu: 1 };
  state.basket = { bawang: 0, wortel: 0, tomat: 0, cabai: 0, stroberi: 0, labu: 0 };
  setPlot(state, 0, 'wortel', 0.55, 18);
  setPlot(state, 1, 'tomat', 0.45, 22);
  setPlot(state, 2, 'stroberi', 0.3, 15);
  setPlot(state, 4, 'labu', 0.2, 28);
  setPlot(state, 5, 'cabai', 0.6, 20);
  setPlot(state, 8, 'bawang', 0.8, 25);
  setPlot(state, 9, 'tomat', 0.9, 30);
  state.selectedSeed = 'wortel';
  state.log = 'Tanah kering setelah hari yang panas — siram semua petak sebelum malam.';
  parkCan(state, 1);
  return { summary: false };
}

function harvestScene(state) {
  state.day = 12;
  state.seasonIndex = 1;
  state.dayInSeason = 2;
  state.coins = 132;
  state.seeds = { bawang: 2, wortel: 1, tomat: 3, cabai: 2, stroberi: 1, labu: 1 };
  state.basket = { bawang: 1, wortel: 3, tomat: 2, cabai: 0, stroberi: 1, labu: 0 };
  setPlot(state, 0, 'tomat', 1, 70);
  setPlot(state, 1, 'stroberi', 1, 65);
  setPlot(state, 2, 'wortel', 1, 80);
  setPlot(state, 3, 'labu', 0.9, 60);
  setPlot(state, 4, 'cabai', 1, 75);
  setPlot(state, 5, 'bawang', 1, 85);
  setPlot(state, 6, 'tomat', 0.75, 55);
  setPlot(state, 8, 'stroberi', 0.85, 50);
  setPlot(state, 10, 'labu', 0.5, 45);
  state.tool = 'harvest';
  state.selectedSeed = 'tomat';
  const r = plotRect(0);
  state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2, inside: true };
  state.log = 'Musim Panas! Tomat dan Stroberi matang — panen dengan alat Panen.';
  return { summary: false };
}

function summaryScene(state) {
  harvestScene(state);
  state.day = 11;
  state.dayInSeason = 1;
  endDay(state);
  state.log = `Hari ${state.day - 1} berakhir. ${'Musim Panas'}, hari ke-${state.dayInSeason}.`;
  return { summary: true };
}

/**
 * Set `state` to the named scene (cover, water, harvest or summary; any
 * other name is the cover) and say whether the end-of-day panel should open.
 */
export function stageShot(name, state) {
  if (name === 'water') return waterScene(state);
  if (name === 'harvest') return harvestScene(state);
  if (name === 'summary') return summaryScene(state);
  return coverScene(state);
}
