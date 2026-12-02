// Garden state for Taman Senja: plots, days, seasons, coins, seeds and the
// harvest basket. Pure state transitions — no drawing, no DOM — so the
// screenshot scenes can drive the same rules forward.

import { AFFINITY_RATE, CROPS, DAYS_PER_SEASON, SEASONS, seasonAffinity } from './crops.js';

export const PLOT_COUNT = 12;
export const MOISTURE_DECAY = 45;
export const MOISTURE_DECAY_SUMMER = 60;
export const MOISTURE_DECAY_WINTER = 30;
export const MOISTURE_NEEDED_TO_GROW = 30;

/** A fresh garden: three beds of four plots, a starter purse and starter seeds. */
export function createGarden() {
  return {
    day: 1,
    seasonIndex: 0,
    dayInSeason: 1,
    coins: 40,
    seeds: { bawang: 3, wortel: 3, tomat: 2, cabai: 0, stroberi: 0, labu: 0 },
    basket: { bawang: 0, wortel: 0, tomat: 0, cabai: 0, stroberi: 0, labu: 0 },
    plots: Array.from({ length: PLOT_COUNT }, () => ({
      crop: null, progress: 0, moisture: 55, wilted: false,
    })),
    tool: 'water',
    selectedSeed: 'wortel',
    log: 'Selamat datang di Taman Senja. Pilih benih, tanam, lalu siram.',
    summary: null,
    mouse: { x: -1, y: -1, inside: false },
    droplets: [],
    wateredJustNow: -1,
  };
}

export function currentSeason(state) {
  return SEASONS[state.seasonIndex];
}

/** Plant the selected seed in an empty plot. Returns false when it cannot. */
export function plantSeed(state, plotIndex) {
  const plot = state.plots[plotIndex];
  const seed = state.selectedSeed;
  if (!plot || plot.crop) return false;
  if ((state.seeds[seed] ?? 0) <= 0) return false;
  state.seeds[seed] -= 1;
  plot.crop = seed;
  plot.progress = 0;
  plot.wilted = false;
  state.log = `Menanam ${CROPS[seed].name}. Siram agar tumbuh.`;
  return true;
}

/** Soak one plot: moisture back to full, with a splash of droplets to draw. */
export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return false;
  plot.moisture = 100;
  state.wateredJustNow = plotIndex;
  state.log = plot.crop
    ? `Menyiram ${CROPS[plot.crop].name}. Tanah lembap, siap tumbuh.`
    : 'Menyiram tanah kosong. Tanam benih di sini.';
  return true;
}

/** Pick a harvestable crop into the basket. Returns false when not ready. */
export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop || plot.progress < 1) return false;
  state.basket[plot.crop] += 1;
  state.log = `Panen ${CROPS[plot.crop].name}! Masuk keranjang.`;
  plot.crop = null;
  plot.progress = 0;
  plot.wilted = false;
  return true;
}

/** Buy one seed of a crop when the purse covers it. */
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) return false;
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  state.log = `Membeli benih ${crop.name} seharga ${crop.seedPrice} koin.`;
  return true;
}

/** Sell the whole harvest basket. Returns the coins earned. */
export function sellHarvest(state) {
  let earned = 0;
  let count = 0;
  for (const [cropId, qty] of Object.entries(state.basket)) {
    earned += qty * CROPS[cropId].sellPrice;
    count += qty;
  }
  if (count === 0) return 0;
  state.coins += earned;
  state.basket = Object.fromEntries(Object.keys(state.basket).map((k) => [k, 0]));
  state.log = `Menjual ${count} hasil panen, dapat ${earned} koin.`;
  return earned;
}

/** Value of everything currently sitting in the basket. */
export function basketValue(state) {
  return Object.entries(state.basket)
    .reduce((sum, [cropId, qty]) => sum + qty * CROPS[cropId].sellPrice, 0);
}

/**
 * End the day: watered crops grow at the season's pace, soil dries out, the
 * calendar moves on. Returns the day summary shown to the player.
 */
export function endDay(state) {
  const season = currentSeason(state);
  const decay = season.id === 'summer'
    ? MOISTURE_DECAY_SUMMER
    : season.id === 'winter' ? MOISTURE_DECAY_WINTER : MOISTURE_DECAY;
  const ready = [];
  const wilted = [];
  const thirsty = [];
  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    if (plot.crop) {
      const before = plot.progress;
      if (plot.moisture >= MOISTURE_NEEDED_TO_GROW) {
        const rate = AFFINITY_RATE[seasonAffinity(plot.crop, season.id)];
        plot.progress = Math.min(1, plot.progress + rate / CROPS[plot.crop].daysToGrow);
        if (rate <= AFFINITY_RATE.wilt) {
          plot.wilted = true;
          wilted.push(CROPS[plot.crop].name);
        }
      } else {
        thirsty.push(CROPS[plot.crop].name);
      }
      if (before < 1 && plot.progress >= 1) ready.push(CROPS[plot.crop].name);
    }
    plot.moisture = Math.max(0, plot.moisture - decay);
  }
  state.day += 1;
  state.dayInSeason += 1;
  if (state.dayInSeason > DAYS_PER_SEASON) {
    state.dayInSeason = 1;
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
  }
  const next = currentSeason(state);
  state.summary = {
    day: state.day - 1,
    seasonName: season.name,
    nextSeasonName: next.name,
    dayInSeason: state.dayInSeason,
    ready,
    wilted,
    thirsty,
  };
  state.log = `Hari ${state.day - 1} berakhir. ${next.name}, hari ke-${state.dayInSeason}.`;
  state.wateredJustNow = -1;
  return state.summary;
}
