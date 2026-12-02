// Canvas rendering for Taman Senja: the three beds, soil moisture, crops at
// every growth stage, the watering can in the player's hand and droplets.

import { CROPS, growthStage, stageName } from './crops.js';

export const CANVAS_WIDTH = 860;
export const CANVAS_HEIGHT = 600;
const BED_ROWS = 3;
const PLOTS_PER_BED = 4;
const PLOT_W = 168;
const PLOT_H = 132;
const GAP_X = 26;
const GAP_Y = 30;
const ORIGIN_X = 42;
const ORIGIN_Y = 36;

export function plotRect(index) {
  const row = Math.floor(index / PLOTS_PER_BED);
  const col = index % PLOTS_PER_BED;
  return {
    x: ORIGIN_X + col * (PLOT_W + GAP_X),
    y: ORIGIN_Y + row * (PLOT_H + GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAtPoint(x, y) {
  for (let i = 0; i < BED_ROWS * PLOTS_PER_BED; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Soil colour: pale dry tan to dark wet brown, by moisture 0..100. */
function soilColor(moisture) {
  const t = moisture / 100;
  const r = Math.round(201 - 105 * t);
  const g = Math.round(160 - 78 * t);
  const b = Math.round(106 - 52 * t);
  return `rgb(${r},${g},${b})`;
}

function drawLeaf(ctx, x, y, angle, len, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw one crop at a growth stage, centred at (cx, baseY). */
function drawCrop(ctx, crop, stage, cx, baseY, wilted) {
  const leaf = wilted ? '#8a9a5b' : crop.leaf;
  const fruit = crop.fruit;
  if (stage === 0) {
    ctx.fillStyle = '#5b3a1e';
    for (const [dx, dy] of [[-14, -4], [0, 2], [14, -4]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 8 + dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 6);
    ctx.quadraticCurveTo(cx - 4, baseY - 22, cx - 12, baseY - 30);
    ctx.moveTo(cx, baseY - 6);
    ctx.quadraticCurveTo(cx + 4, baseY - 22, cx + 12, baseY - 30);
    ctx.stroke();
    drawLeaf(ctx, cx - 12, baseY - 30, -0.7, 16, leaf);
    drawLeaf(ctx, cx + 12, baseY - 30, 0.7, 16, leaf);
    return;
  }
  const height = stage === 2 ? 44 : 66;
  ctx.strokeStyle = wilted ? '#7a8a4a' : '#2e7d32';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 6);
  ctx.quadraticCurveTo(cx + 3, baseY - height * 0.6, cx, baseY - height);
  ctx.stroke();
  drawLeaf(ctx, cx - 6, baseY - height * 0.45, -0.9, 26, leaf);
  drawLeaf(ctx, cx + 6, baseY - height * 0.5, 0.9, 26, leaf);
  drawLeaf(ctx, cx - 4, baseY - height * 0.8, -0.5, 24, leaf);
  drawLeaf(ctx, cx + 5, baseY - height * 0.85, 0.6, 24, leaf);
  if (stage >= 3) {
    const fruits = crop.id === 'labu'
      ? [[0, -height * 0.35, 20]]
      : crop.id === 'wortel'
        ? [[-12, -10, 7], [10, -8, 7], [0, -14, 7]]
        : [[-16, -height * 0.55, 9], [14, -height * 0.65, 9], [0, -height * 0.4, 9]];
    ctx.fillStyle = fruit;
    for (const [dx, dy, r] of fruits) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(cx + dx - r * 0.3, baseY + dy - r * 0.3, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fruit;
    }
    if (crop.id === 'wortel') {
      ctx.fillStyle = '#e07b39';
      ctx.beginPath();
      ctx.moveTo(cx - 10, baseY - 4);
      ctx.lineTo(cx + 10, baseY - 4);
      ctx.lineTo(cx, baseY + 16);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (stage === 4) {
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 2;
    for (const [dx, dy] of [[-34, -58], [36, -44], [30, -70]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, dy + baseY - 8);
      ctx.lineTo(cx + dx, dy + baseY + 8);
      ctx.moveTo(cx + dx - 6, dy + baseY);
      ctx.lineTo(cx + dx + 6, dy + baseY);
      ctx.stroke();
    }
  }
}

function drawWateringCan(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, -34, -18, 56, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#3a78b8';
  ctx.beginPath();
  ctx.moveTo(22, -10);
  ctx.lineTo(52, 6);
  ctx.lineTo(48, 14);
  ctx.lineTo(20, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2f6da3';
  ctx.beginPath();
  ctx.arc(56, 12, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f6da3';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-30, 0, 14, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#7ec8e3';
  ctx.fillRect(-28, -26, 22, 8);
  ctx.restore();
}

function drawDroplets(ctx, droplets) {
  ctx.fillStyle = 'rgba(90,170,230,0.9)';
  for (const d of droplets) {
    ctx.beginPath();
    ctx.arc(d.x, d.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Paint the whole garden canvas from the current state. */
export function renderGarden(ctx, state, now) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#8a9a5b';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#7d8f52';
  for (let gx = 0; gx < CANVAS_WIDTH; gx += 44) {
    ctx.fillRect(gx, 0, 2, CANVAS_HEIGHT);
  }

  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    const r = plotRect(i);
    ctx.fillStyle = '#5d3f22';
    roundRect(ctx, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 14);
    ctx.fill();
    ctx.fillStyle = soilColor(plot.moisture);
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + r.h * 0.45);
    ctx.lineTo(r.x + r.w - 10, r.y + r.h * 0.45);
    ctx.moveTo(r.x + 10, r.y + r.h * 0.72);
    ctx.lineTo(r.x + r.w - 10, r.y + r.h * 0.72);
    ctx.stroke();

    if (plot.crop) {
      const crop = CROPS[plot.crop];
      const stage = growthStage(plot.progress);
      if (stage === 4) {
        ctx.fillStyle = 'rgba(255,214,10,0.25)';
        ctx.beginPath();
        ctx.arc(r.x + r.w / 2, r.y + r.h / 2 - 6, 62, 0, Math.PI * 2);
        ctx.fill();
      }
      drawCrop(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 22, plot.wilted);
      ctx.fillStyle = '#fff8e1';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        `${crop.name} · ${stageName(stage)}${plot.wilted ? ' · layu' : ''}`,
        r.x + r.w / 2,
        r.y + r.h - 6,
      );
    } else {
      ctx.fillStyle = 'rgba(255,248,225,0.75)';
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Petak kosong — tanam benih', r.x + r.w / 2, r.y + r.h / 2);
    }

    const barW = r.w - 24;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    roundRect(ctx, r.x + 12, r.y + 8, barW, 7, 3);
    ctx.fill();
    ctx.fillStyle = '#5aa9e6';
    if (plot.moisture > 0) {
      roundRect(ctx, r.x + 12, r.y + 8, barW * (plot.moisture / 100), 7, 3);
      ctx.fill();
    }
  }

  const hovered = state.mouse.inside ? plotAtPoint(state.mouse.x, state.mouse.y) : -1;
  if (hovered >= 0) {
    const r = plotRect(hovered);
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
    ctx.stroke();
  }

  drawDroplets(ctx, state.droplets);
  if (state.tool === 'water' && state.mouse.inside) {
    const tilt = hovered >= 0 ? 0.35 : 0.1;
    drawWateringCan(ctx, state.mouse.x, state.mouse.y - 34, tilt);
    if (hovered >= 0) {
      const r = plotRect(hovered);
      ctx.fillStyle = 'rgba(90,170,230,0.9)';
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(r.x + r.w / 2 - 18 + i * 18, r.y + 26 + ((now / 90 + i * 7) % 14), 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
