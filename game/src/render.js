// Canvas rendering: the garden itself.
//
// Everything the player sees of the beds is drawn here with plain canvas
// paths — no image files, so the game loads nothing over the network. Each
// crop has its own silhouette at every growth stage, watered soil is visibly
// darker than dry soil, ripe beds glow, and the watering can follows the
// mouse whenever it is the tool in hand.

import { CROPS } from './crops.js';
import { bedStage } from './state.js';

export const CANVAS_W = 820;
export const CANVAS_H = 540;

const BED_W = 172;
const BED_H = 112;
const GAP_X = 20;
const GAP_Y = 18;
const ORIGIN_X = 24;
const ORIGIN_Y = 20;
export const WELL = { x: 660, y: 480, r: 38 };

/** Pixel rect of bed i (0–11), laid out 4 across, 3 down. */
export function bedRect(i) {
  const col = i % 4;
  const row = Math.floor(i / 4);
  return {
    x: ORIGIN_X + col * (BED_W + GAP_X),
    y: ORIGIN_Y + row * (BED_H + GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

/** Which bed, if any, sits under canvas point (x, y). -1 for none. */
export function bedAt(x, y) {
  for (let i = 0; i < 12; i++) {
    const r = bedRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function wellAt(x, y) {
  const dx = x - WELL.x;
  const dy = y - WELL.y;
  return dx * dx + dy * dy <= WELL.r * WELL.r;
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

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, angle, len, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One plant, drawn at (cx, baseY) for its crop, stage 0–4 and bed size. */
function drawPlant(ctx, crop, stage, cx, baseY, scale) {
  const s = scale;
  ctx.lineCap = 'round';
  if (stage === 0) {
    // A sprout: two small leaves on a short stem.
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 14 * s);
    ctx.stroke();
    leaf(ctx, cx, baseY - 14 * s, -0.7, 16 * s, crop.leaf);
    leaf(ctx, cx, baseY - 14 * s, Math.PI + 0.7, 16 * s, crop.leaf);
    return;
  }
  if (crop.shape === 'tall') {
    // Golden Corn: tall stalks.
    const height = [0, 34, 62, 84, 104][stage] * s;
    for (const dx of [-14 * s, 0, 14 * s]) {
      ctx.strokeStyle = crop.stem;
      ctx.lineWidth = 4 * s;
      ctx.beginPath();
      ctx.moveTo(cx + dx, baseY);
      ctx.lineTo(cx + dx, baseY - height);
      ctx.stroke();
      leaf(ctx, cx + dx, baseY - height * 0.55, -0.9, 26 * s, crop.leaf);
      leaf(ctx, cx + dx, baseY - height * 0.7, Math.PI + 0.9, 26 * s, crop.leaf);
    }
    if (stage >= 3) {
      ellipse(ctx, cx - 14 * s, baseY - height * 0.45, 6 * s, 12 * s, crop.fruit);
      ellipse(ctx, cx + 14 * s, baseY - height * 0.45, 6 * s, 12 * s, crop.fruit);
      ellipse(ctx, cx, baseY - height * 0.55, 6 * s, 12 * s, crop.fruit);
    }
    if (stage === 4) {
      ellipse(ctx, cx, baseY - height - 4 * s, 10 * s, 6 * s, crop.flower);
    }
    return;
  }
  if (crop.shape === 'mound') {
    // Moon Pumpkin: wide low leaves, one big fruit when ripe.
    const spread = [0, 26, 44, 58, 68][stage] * s;
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 18 * s);
    ctx.stroke();
    for (const a of [-1.9, -1.2, -0.5, 0.3, 1.1, 1.8]) {
      leaf(ctx, cx, baseY - 8 * s, a, spread, crop.leaf);
    }
    if (stage >= 3) {
      ellipse(ctx, cx - spread * 0.5, baseY - 12 * s, 7 * s, 7 * s, crop.flower);
      ellipse(ctx, cx + spread * 0.4, baseY - 16 * s, 7 * s, 7 * s, crop.flower);
    }
    if (stage === 4) {
      ellipse(ctx, cx + 8 * s, baseY - 14 * s, 24 * s, 19 * s, crop.fruit);
      ctx.strokeStyle = '#c85f0e';
      ctx.lineWidth = 2 * s;
      for (const off of [-10, 0, 10]) {
        ctx.beginPath();
        ctx.ellipse(cx + 8 * s + off * s, baseY - 14 * s, 8 * s, 17 * s, 0, -1.1, 1.1);
        ctx.stroke();
      }
    }
    return;
  }
  if (crop.shape === 'root') {
    // Frost Carrot: leafy tops, orange shoulders showing when ripe.
    const height = [0, 26, 40, 52, 58][stage] * s;
    for (const a of [-1.1, -0.5, 0.1, 0.7, 1.2]) {
      ctx.strokeStyle = crop.stem;
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.lineTo(cx + Math.sin(a) * height * 0.5, baseY - height);
      ctx.stroke();
      leaf(ctx, cx + Math.sin(a) * height * 0.5, baseY - height, a, 20 * s, crop.leaf);
    }
    if (stage === 4) {
      for (const dx of [-16 * s, 0, 16 * s]) {
        ellipse(ctx, cx + dx, baseY - 4 * s, 8 * s, 7 * s, crop.fruit);
      }
    }
    return;
  }
  if (crop.shape === 'vine') {
    // Snap Pea: a curling vine with pods.
    const height = [0, 30, 48, 62, 72][stage] * s;
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.bezierCurveTo(cx - 16 * s, baseY - height * 0.4, cx + 16 * s, baseY - height * 0.7, cx, baseY - height);
    ctx.stroke();
    leaf(ctx, cx - 8 * s, baseY - height * 0.45, -0.8, 18 * s, crop.leaf);
    leaf(ctx, cx + 8 * s, baseY - height * 0.65, Math.PI + 0.8, 18 * s, crop.leaf);
    leaf(ctx, cx, baseY - height * 0.85, -0.4, 16 * s, crop.leaf);
    if (stage >= 3) {
      ellipse(ctx, cx - 10 * s, baseY - height - 2 * s, 5 * s, 5 * s, crop.flower);
      ellipse(ctx, cx + 8 * s, baseY - height * 0.8, 5 * s, 5 * s, crop.flower);
    }
    if (stage === 4) {
      for (const dx of [-14 * s, 2 * s, 14 * s]) {
        ellipse(ctx, cx + dx, baseY - height * 0.45, 5 * s, 13 * s, crop.fruit);
      }
    }
    return;
  }
  // Bush (tomato, berry): a round leafy bush with fruit.
  const r = [0, 20, 30, 38, 44][stage] * s;
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - r * 0.8);
  ctx.stroke();
  ellipse(ctx, cx, baseY - r * 0.9, r, r * 0.85, crop.leaf);
  ellipse(ctx, cx - r * 0.55, baseY - r * 0.5, r * 0.6, r * 0.5, crop.leaf);
  ellipse(ctx, cx + r * 0.55, baseY - r * 0.5, r * 0.6, r * 0.5, crop.leaf);
  if (stage >= 3) {
    ellipse(ctx, cx - r * 0.4, baseY - r * 1.1, 5 * s, 5 * s, crop.flower);
    ellipse(ctx, cx + r * 0.35, baseY - r * 0.9, 5 * s, 5 * s, crop.flower);
    ellipse(ctx, cx, baseY - r * 1.3, 5 * s, 5 * s, crop.flower);
  }
  if (stage === 4) {
    const spots = [[-r * 0.5, -r * 0.7], [r * 0.4, -r * 1.0], [0, -r * 0.5], [-r * 0.1, -r * 1.15], [r * 0.6, -r * 0.4]];
    for (const [dx, dy] of spots) {
      ellipse(ctx, cx + dx, baseY + dy, 8 * s, 8 * s, crop.fruit);
      ellipse(ctx, cx + dx - 2 * s, baseY + dy - 2 * s, 2.5 * s, 2.5 * s, 'rgba(255,255,255,0.55)');
    }
  }
}

/** The watering can, drawn at the cursor while it is the tool in hand. */
function drawWateringCan(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  // Body.
  ctx.fillStyle = '#3f7fbf';
  roundRect(ctx, -16, -12, 34, 26, 7);
  ctx.fill();
  ctx.fillStyle = '#356fa8';
  roundRect(ctx, -16, 6, 34, 8, 4);
  ctx.fill();
  // Spout, tipped down toward the soil.
  ctx.strokeStyle = '#3f7fbf';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(16, -4);
  ctx.lineTo(34, 6);
  ctx.stroke();
  // Rose head.
  ctx.fillStyle = '#2f6aa0';
  ctx.beginPath();
  ctx.arc(36, 8, 6, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#2f6aa0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-16, 1, 9, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  // Falling droplets while watering.
  const drops = 5;
  ctx.fillStyle = '#7ec8f0';
  for (let i = 0; i < drops; i++) {
    const fall = ((t / 380 + i / drops) % 1) * 34;
    const dx = 34 + i * 5 - 8;
    ctx.beginPath();
    ctx.ellipse(dx, 14 + fall, 2.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWell(ctx, state, t) {
  const { x, y, r } = WELL;
  // Stone rim.
  ctx.fillStyle = '#9a8f7a';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6f8fbf';
  ctx.beginPath();
  ctx.arc(x, y, r - 12, 0, Math.PI * 2);
  ctx.fill();
  // Water shimmer.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r - 20, 0.3 + Math.sin(t / 900) * 0.2, 1.8 + Math.sin(t / 900) * 0.2);
  ctx.stroke();
  // Roof posts and roof.
  ctx.fillStyle = '#7a5a3a';
  ctx.fillRect(x - r - 6, y - r - 46, 8, 52);
  ctx.fillRect(x + r - 2, y - r - 46, 8, 52);
  ctx.fillStyle = '#b0492f';
  ctx.beginPath();
  ctx.moveTo(x - r - 16, y - r - 40);
  ctx.lineTo(x, y - r - 72);
  ctx.lineTo(x + r + 16, y - r - 40);
  ctx.closePath();
  ctx.fill();
  // Label.
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.can >= 6 ? 'WELL · full' : 'WELL · click to refill', x, y + r + 20);
}

function drawBed(ctx, state, i, t) {
  const bed = state.beds[i];
  const r = bedRect(i);
  const ripe = bed.crop ? bedStage(bed, CROPS[bed.crop].days) === 4 : false;

  // Soil: watered soil is dark and damp, dry soil pale.
  const soil = bed.moisture === 2 ? '#6b4a2f' : bed.moisture === 1 ? '#7d5a38' : '#9a7a52';
  ctx.fillStyle = soil;
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 3;
  for (let fy = r.y + 26; fy < r.y + r.h - 10; fy += 26) {
    ctx.beginPath();
    ctx.moveTo(r.x + 12, fy);
    ctx.lineTo(r.x + r.w - 12, fy);
    ctx.stroke();
  }
  // Ripe glow.
  if (ripe) {
    const pulse = 0.25 + 0.12 * Math.sin(t / 300);
    ctx.strokeStyle = `rgba(255, 214, 77, ${pulse + 0.35})`;
    ctx.lineWidth = 4;
    roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 12);
    ctx.stroke();
  }
  // Hover ring.
  if (state.hoverBed === i) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 12);
    ctx.stroke();
  }
  // Plants: three per bed, staggered.
  if (bed.crop) {
    const crop = CROPS[bed.crop];
    const stage = bedStage(bed, crop.days);
    const spots = [
      { x: r.x + r.w * 0.26, y: r.y + r.h - 22 },
      { x: r.x + r.w * 0.52, y: r.y + r.h - 34 },
      { x: r.x + r.w * 0.78, y: r.y + r.h - 22 },
    ];
    for (const p of spots) drawPlant(ctx, crop, stage, p.x, p.y, 0.9);
    // Crop name tag.
    ctx.fillStyle = 'rgba(255,248,231,0.92)';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, r.x + 10, r.y + 17);
    if (ripe) {
      // A cream pill so the label reads over the leaves.
      ctx.fillStyle = 'rgba(255,248,231,0.95)';
      roundRect(ctx, r.x + r.w - 66, r.y + 7, 58, 19, 9);
      ctx.fill();
      ctx.fillStyle = '#2e7d32';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('READY!', r.x + r.w - 37, r.y + 21);
      ctx.textAlign = 'left';
    }
  } else {
    ctx.fillStyle = 'rgba(255,248,231,0.55)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', r.x + r.w / 2, r.y + r.h / 2 + 4);
    ctx.textAlign = 'left';
  }
  // Moisture drops, bottom-left.
  for (let m = 0; m < 2; m++) {
    ctx.fillStyle = m < bed.moisture ? '#7ec8f0' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(r.x + 14 + m * 16, r.y + r.h - 12, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Aphids.
  if (bed.pest) {
    ctx.fillStyle = 'rgba(58,42,26,0.85)';
    roundRect(ctx, r.x + r.w / 2 - 78, r.y + r.h - 40, 156, 20, 9);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    for (const [dx, dy] of [[-8, -8], [6, -4], [0, 6]]) {
      ctx.beginPath();
      ctx.arc(r.x + r.w / 2 + dx, r.y + 26 + dy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3cd';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('aphids! click to clear', r.x + r.w / 2, r.y + r.h - 26);
    ctx.textAlign = 'left';
  }
}

export function drawGarden(ctx, state, t) {
  // Grass.
  const grass = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grass.addColorStop(0, '#8fce62');
  grass.addColorStop(1, '#6db34a');
  ctx.fillStyle = grass;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Grass tufts.
  ctx.strokeStyle = 'rgba(46,125,50,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const gx = (i * 173) % CANVAS_W;
    const gy = 452 + ((i * 97) % 70);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 4, gy - 9);
    ctx.moveTo(gx + 4, gy);
    ctx.lineTo(gx + 8, gy - 8);
    ctx.stroke();
  }
  // Dirt path along the bottom.
  ctx.fillStyle = '#c9a06b';
  ctx.fillRect(0, 414, CANVAS_W, 24);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let x = 20; x < CANVAS_W; x += 54) {
    ctx.beginPath();
    ctx.ellipse(x, 426, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 12; i++) drawBed(ctx, state, i, t);
  drawWell(ctx, state, t);

  // Rain streaks on a rainy day.
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(174,214,241,0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 36; i++) {
      const rx = (i * 97 + t / 12) % CANVAS_W;
      const ry = (i * 61 + t / 6) % CANVAS_H;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
  }
  // Droplet burst where the can just watered. A preset screenshot freezes
  // it mid-fall (lastWater.at === -1) so the watering reads in a still.
  const frozen = state.lastWater.at === -1;
  const since = frozen ? 350 : t - state.lastWater.at;
  if ((frozen || since < 700) && state.lastWater.at !== 0) {
    ctx.fillStyle = 'rgba(126,200,240,0.9)';
    for (let i = 0; i < 8; i++) {
      const dx = state.lastWater.x - 30 + i * 9;
      const dy = state.lastWater.y + 16 + (since / 700) * 30 + Math.sin(i * 2.1) * 4;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 2.5, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The watering can in hand, following the cursor.
  if (state.tool === 'water' && state.cursor.inside) {
    drawWateringCan(ctx, state.cursor.x, state.cursor.y - 6, t);
  }
}
