// Crop catalogue for Taman Senja: every crop's schedule, season affinity and
// economy. A crop grows only on watered soil; how fast it grows depends on
// whether the current season suits it (thrive / ok / wilt).

export const SEASONS = [
  { id: 'spring', name: 'Musim Semi', short: 'Semi', color: '#7fb069' },
  { id: 'summer', name: 'Musim Panas', short: 'Panas', color: '#e9c46a' },
  { id: 'autumn', name: 'Musim Gugur', short: 'Gugur', color: '#e07a5f' },
  { id: 'winter', name: 'Musim Dingin', short: 'Dingin', color: '#8ecae6' },
];

export const DAYS_PER_SEASON = 10;

/** Growth speed multiplier for a season affinity. */
export const AFFINITY_RATE = { thrive: 1.0, ok: 0.6, wilt: 0.15 };

export const CROPS = {
  bawang: {
    id: 'bawang', name: 'Bawang', daysToGrow: 2, seedPrice: 4, sellPrice: 9,
    leaf: '#4c9a4c', fruit: '#f5f0e1',
    seasons: { spring: 'ok', summer: 'ok', autumn: 'ok', winter: 'ok' },
    blurb: 'Tumbuh di segala musim, panen cepat.',
  },
  wortel: {
    id: 'wortel', name: 'Wortel', daysToGrow: 3, seedPrice: 5, sellPrice: 12,
    leaf: '#3e8e41', fruit: '#e07b39',
    seasons: { spring: 'thrive', summer: 'ok', autumn: 'thrive', winter: 'wilt' },
    blurb: 'Suka udara sejuk Semi dan Gugur.',
  },
  tomat: {
    id: 'tomat', name: 'Tomat', daysToGrow: 4, seedPrice: 8, sellPrice: 20,
    leaf: '#2f7d32', fruit: '#d62828',
    seasons: { spring: 'ok', summer: 'thrive', autumn: 'ok', winter: 'wilt' },
    blurb: 'Berbuah lebat di terik Panas.',
  },
  cabai: {
    id: 'cabai', name: 'Cabai', daysToGrow: 4, seedPrice: 9, sellPrice: 22,
    leaf: '#2e7d32', fruit: '#c1121f',
    seasons: { spring: 'ok', summer: 'thrive', autumn: 'wilt', winter: 'wilt' },
    blurb: 'Pedasnya butuh matahari Panas.',
  },
  stroberi: {
    id: 'stroberi', name: 'Stroberi', daysToGrow: 5, seedPrice: 12, sellPrice: 30,
    leaf: '#388e3c', fruit: '#e63946',
    seasons: { spring: 'thrive', summer: 'thrive', autumn: 'wilt', winter: 'wilt' },
    blurb: 'Manis di Semi, layu di Gugur.',
  },
  labu: {
    id: 'labu', name: 'Labu', daysToGrow: 6, seedPrice: 10, sellPrice: 28,
    leaf: '#558b2f', fruit: '#ef8354',
    seasons: { spring: 'wilt', summer: 'ok', autumn: 'thrive', winter: 'wilt' },
    blurb: 'Raksasa Gugur, butuh waktu lama.',
  },
};

export const CROP_ORDER = ['bawang', 'wortel', 'tomat', 'cabai', 'stroberi', 'labu'];

/** Growth stage of a plot: 0 seed, 1 sprout, 2 growing, 3 mature, 4 harvestable. */
export function growthStage(progress) {
  if (progress >= 1) return 4;
  if (progress >= 0.66) return 3;
  if (progress >= 0.33) return 2;
  if (progress > 0) return 1;
  return 0;
}

export function stageName(stage) {
  return ['Benih', 'Kecambah', 'Tumbuh', 'Matang', 'Siap Panen'][stage];
}

/** Season affinity of a crop in a season id: 'thrive' | 'ok' | 'wilt'. */
export function seasonAffinity(cropId, seasonId) {
  return CROPS[cropId].seasons[seasonId];
}

/** Days of watering a crop still needs, at the current season's pace. */
export function daysLeft(cropId, progress, seasonId) {
  const rate = AFFINITY_RATE[seasonAffinity(cropId, seasonId)];
  if (rate <= 0) return Infinity;
  return Math.max(0, Math.ceil(((1 - progress) * CROPS[cropId].daysToGrow) / rate));
}
