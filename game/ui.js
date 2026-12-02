// DOM interface for Taman Senja: the season calendar, coin and day readouts,
// seed shop, harvest basket, tool bar and the end-of-day summary panel.

import { CROP_ORDER, CROPS, DAYS_PER_SEASON, SEASONS, seasonAffinity } from './crops.js';
import { basketValue, currentSeason } from './world.js';

const AFFINITY_LABEL = { thrive: 'subur', ok: 'biasa', wilt: 'layu' };

function el(id) {
  return document.getElementById(id);
}

/** Rebuild the season calendar: four season chips with day pips. */
export function renderCalendar(state) {
  const wrap = el('calendar');
  wrap.innerHTML = '';
  SEASONS.forEach((season, index) => {
    const chip = document.createElement('div');
    chip.className = 'season-chip' + (index === state.seasonIndex ? ' current' : '');
    chip.style.setProperty('--season-color', season.color);
    const title = document.createElement('div');
    title.className = 'season-name';
    title.textContent = season.short;
    chip.appendChild(title);
    const pips = document.createElement('div');
    pips.className = 'season-pips';
    for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
      const pip = document.createElement('span');
      pip.className = 'pip' + (index < state.seasonIndex || (index === state.seasonIndex && d < state.dayInSeason) ? ' passed' : '')
        + (index === state.seasonIndex && d === state.dayInSeason ? ' today' : '');
      pips.appendChild(pip);
    }
    chip.appendChild(pips);
    wrap.appendChild(chip);
  });
}

/** Rebuild the seed shop cards, with season affinity and owned counts. */
export function renderSeedShop(state, onSelectSeed, onBuySeed) {
  const wrap = el('seed-shop');
  wrap.innerHTML = '';
  const season = currentSeason(state);
  for (const cropId of CROP_ORDER) {
    const crop = CROPS[cropId];
    const affinity = seasonAffinity(cropId, season.id);
    const card = document.createElement('div');
    card.className = 'seed-card' + (state.selectedSeed === cropId && state.tool === 'plant' ? ' selected' : '');
    card.style.setProperty('--crop-color', crop.fruit);
    const dot = document.createElement('span');
    dot.className = 'seed-dot';
    card.appendChild(dot);
    const info = document.createElement('div');
    info.className = 'seed-info';
    const name = document.createElement('div');
    name.className = 'seed-name';
    name.textContent = crop.name;
    info.appendChild(name);
    const meta = document.createElement('div');
    meta.className = 'seed-meta';
    meta.textContent = `${crop.daysToGrow} hari · ${AFFINITY_LABEL[affinity]} di ${season.short} · jual ${crop.sellPrice}`;
    info.appendChild(meta);
    card.appendChild(info);
    const owned = document.createElement('div');
    owned.className = 'seed-owned';
    owned.textContent = `x${state.seeds[cropId] ?? 0}`;
    card.appendChild(owned);
    const buy = document.createElement('button');
    buy.className = 'buy-btn';
    buy.textContent = `Beli ${crop.seedPrice}`;
    buy.addEventListener('click', (event) => {
      event.stopPropagation();
      onBuySeed(cropId);
    });
    card.appendChild(buy);
    card.addEventListener('click', () => onSelectSeed(cropId));
    card.title = crop.blurb;
    wrap.appendChild(card);
  }
}

/** Rebuild the harvest basket list and the sell button. */
export function renderBasket(state) {
  const wrap = el('basket');
  wrap.innerHTML = '';
  let any = false;
  for (const cropId of CROP_ORDER) {
    const qty = state.basket[cropId] ?? 0;
    if (qty <= 0) continue;
    any = true;
    const row = document.createElement('div');
    row.className = 'basket-row';
    const dot = document.createElement('span');
    dot.className = 'seed-dot';
    dot.style.background = CROPS[cropId].fruit;
    row.appendChild(dot);
    const label = document.createElement('span');
    label.textContent = `${CROPS[cropId].name} x${qty}`;
    row.appendChild(label);
    const value = document.createElement('span');
    value.className = 'basket-value';
    value.textContent = `${qty * CROPS[cropId].sellPrice} koin`;
    row.appendChild(value);
    wrap.appendChild(row);
  }
  if (!any) {
    const empty = document.createElement('div');
    empty.className = 'basket-empty';
    empty.textContent = 'Keranjang masih kosong — panen dulu.';
    wrap.appendChild(empty);
  }
  const sell = el('sell-btn');
  const value = basketValue(state);
  sell.textContent = value > 0 ? `Jual Semua · ${value} koin` : 'Jual Semua';
  sell.disabled = value <= 0;
}

/** Refresh every HUD readout from the state. */
export function renderHud(state) {
  const season = currentSeason(state);
  el('season-name').textContent = season.name;
  el('day-label').textContent = `Hari ${state.day} · hari ke-${state.dayInSeason} dari ${DAYS_PER_SEASON}`;
  el('coins').textContent = `${state.coins} koin`;
  const ready = state.plots.filter((p) => p.crop && p.progress >= 1).length;
  const growing = state.plots.filter((p) => p.crop && p.progress < 1).length;
  el('plot-counts').textContent = `${growing} tumbuh · ${ready} siap panen`;
  el('log').textContent = state.log;
  const toolLabel = state.tool === 'water'
    ? 'Penyiram — klik petak untuk menyiram'
    : state.tool === 'plant'
      ? `Tanam ${CROPS[state.selectedSeed].name} — klik petak kosong`
      : 'Panen — klik tanaman yang siap panen';
  el('tool-label').textContent = toolLabel;
  for (const tool of ['water', 'plant', 'harvest']) {
    el(`tool-${tool}`).classList.toggle('active', state.tool === tool);
  }
}

/** Show the end-of-day summary panel. */
export function showSummary(state) {
  const s = state.summary;
  if (!s) return;
  el('summary-title').textContent = `Hari ${s.day} selesai — ${s.seasonName}`;
  const lines = [];
  if (s.ready.length > 0) lines.push(`${s.ready.length} tanaman siap panen: ${[...new Set(s.ready)].join(', ')}.`);
  if (s.wilted.length > 0) lines.push(`${s.wilted.length} tanaman layu karena ${s.seasonName} tidak cocok — panen atau ganti tanaman.`);
  if (s.thirsty.length > 0) lines.push(`${s.thirsty.length} tanaman haus — siram sebelum hari berakhir.`);
  if (lines.length === 0) lines.push('Kebun tenang hari ini. Tanaman tumbuh perlahan.');
  lines.push(`Besok: ${s.nextSeasonName}, hari ke-${s.dayInSeason}.`);
  el('summary-lines').innerHTML = '';
  for (const line of lines) {
    const p = document.createElement('p');
    p.textContent = line;
    el('summary-lines').appendChild(p);
  }
  el('summary').hidden = false;
}

export function hideSummary() {
  el('summary').hidden = true;
}
