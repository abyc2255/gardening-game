// Verdant Days — game wiring: the loop, the tools, the day cycle.
//
// The canvas draws the garden; this file owns what happens in it. A day is
// 12 actions: plant a seed, water a bed, harvest a ripe crop, clear aphids.
// At night, only watered beds grow, and water carries — a bed watered to
// full stays damp into the next day. Rain waters every bed for free. Each
// season has a star crop: harvest three of it before the season turns and
// the season reward pays 15 coins on top of its doubled price.

import { CROPS, CROP_IDS, SEASON_STAR, sellPrice } from './crops.js';
import {
  ACTIONS_PER_DAY, CAN_MAX, DAYS_PER_YEAR, SEASON_REWARD_COINS, SEASON_REWARD_GOAL,
  basketValue, bedStage, isRipe, newGame, seasonOf,
} from './state.js';
import { calendarRows, seasonLabel } from './calendar.js';
import { bedAt, CANVAS_H, CANVAS_W, drawGarden } from './render.js';
import { bindInput } from './input.js';
import { sounds } from './sound.js';
import { applyShot, ensureSeedKeys } from './shots.js';

const $ = (id) => document.getElementById(id);

let state = newGame();
let canvas;
let ctx;

function log(message) {
  state.log.unshift(message);
  if (state.log.length > 5) state.log.length = 5;
  const el = $('log');
  if (el) el.innerHTML = state.log.map((m) => `<div>${m}</div>`).join('');
}

function spendAction() {
  if (state.actions <= 0) {
    log('Out of actions — end the day to rest.');
    sounds.error(state);
    return false;
  }
  state.actions -= 1;
  return true;
}

function plant(bedIndex) {
  const bed = state.beds[bedIndex];
  if (bed.crop) return log('That bed is already planted.');
  if (bed.pest) return log('Clear the aphids first.');
  const crop = CROPS[state.selectedCrop];
  if (state.seeds[crop.id] <= 0) return log(`No ${crop.name} seeds left — buy more below.`);
  if (!spendAction()) return;
  state.seeds[crop.id] -= 1;
  state.beds[bedIndex] = { crop: crop.id, progress: 0, moisture: bed.moisture, pest: false };
  log(`Planted ${crop.name} — it ripens in ${crop.days} watered nights.`);
  sounds.plant(state);
}

function water(bedIndex, x, y) {
  const bed = state.beds[bedIndex];
  if (state.can <= 0) return log('The can is empty — click the well to refill it.');
  if (bed.moisture >= 2) return log('That soil is already soaked.');
  if (!spendAction()) return;
  state.can -= 1;
  bed.moisture = 2;
  state.lastWater = { x, y, at: performance.now() };
  log(bed.crop ? `Watered the ${CROPS[bed.crop].name}.` : 'Watered the bare soil.');
  sounds.water(state);
}

function harvest(bedIndex) {
  const bed = state.beds[bedIndex];
  if (bed.pest) {
    if (!spendAction()) return;
    bed.pest = false;
    log('Cleared the aphids — the crop can grow again.');
    sounds.plant(state);
    return;
  }
  if (!bed.crop) return log('Nothing to harvest here.');
  const crop = CROPS[bed.crop];
  if (!isRipe(bed, crop.days)) {
    const stage = bedStage(bed, crop.days);
    return log(`${crop.name} is still growing (stage ${stage + 1} of 5). Water it tonight.`);
  }
  if (!spendAction()) return;
  state.basket[crop.id] += 1;
  state.harvested += 1;
  const season = seasonOf(state.day);
  if (crop.star && crop.season === season) {
    state.starBank[season] += 1;
    log(`Harvested ${crop.name} — season star! ${state.starBank[season]}/${SEASON_REWARD_GOAL} toward the reward.`);
  } else {
    log(`Harvested ${crop.name} into the basket.`);
  }
  state.beds[bedIndex] = { crop: null, progress: 0, moisture: bed.moisture, pest: false };
  sounds.harvest(state);
}

function onBed(bedIndex, x, y) {
  if (state.over) return;
  if (state.tool === 'seed') plant(bedIndex);
  else if (state.tool === 'water') water(bedIndex, x, y);
  else harvest(bedIndex);
  updateHUD();
}

function onWell() {
  if (state.over) return;
  if (state.can >= CAN_MAX) return log('The can is already full.');
  state.can = CAN_MAX;
  log('Refilled the watering can at the well.');
  sounds.water(state);
  updateHUD();
}

function rollWeather() {
  return Math.random() < 0.25 ? 'rain' : 'sunny';
}

function endDay() {
  if (state.over) return;
  const season = seasonOf(state.day);
  let grew = 0;
  let thirsty = 0;
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    if (bed.pest) continue;
    if (bed.moisture > 0) {
      bed.progress += 1;
      bed.moisture -= 1;
      grew += 1;
    } else {
      thirsty += 1;
    }
  }
  // Season reward: three star-crop harvests before the season turns.
  if (state.day % 7 === 0 && !state.seasonRewardPaid[season] && state.starBank[season] >= SEASON_REWARD_GOAL) {
    state.seasonRewardPaid[season] = true;
    state.coins += SEASON_REWARD_COINS;
    state.earned += SEASON_REWARD_COINS;
    log(`Season reward! ${SEASON_REWARD_GOAL} ${CROPS[SEASON_STAR[season]].name} harvested — +${SEASON_REWARD_COINS} coins.`);
    sounds.coin(state);
  }
  state.day += 1;
  if (state.day > DAYS_PER_YEAR) {
    state.over = true;
    showEnding();
    updateHUD();
    return;
  }
  state.actions = ACTIONS_PER_DAY;
  state.weather = rollWeather();
  if (state.weather === 'rain') {
    for (const bed of state.beds) bed.moisture = 2;
    log(`Night falls — ${grew} crops grew. Rain waters every bed!`);
  } else {
    log(`Night falls — ${grew} crops grew${thirsty ? `, ${thirsty} thirsty beds stalled` : ''}.`);
  }
  // Aphids visit on some mornings.
  if (Math.random() < 0.15) {
    const planted = state.beds.map((b, i) => (b.crop && !b.pest ? i : -1)).filter((i) => i >= 0);
    if (planted.length > 0) {
      const victim = planted[Math.floor(Math.random() * planted.length)];
      state.beds[victim].pest = true;
      log(`Aphids on the ${CROPS[state.beds[victim].crop].name}! Click the bed to clear them.`);
    }
  }
  sounds.day(state);
  updateHUD();
}

function showEnding() {
  const overlay = $('overlay');
  $('overlay-title').textContent = 'The year is done!';
  $('overlay-text').textContent =
    `28 days, ${state.harvested} crops harvested, ${state.earned} coins earned. ` +
    (state.earned >= 200
      ? 'Master Gardener — the village feasts on your harvest!'
      : 'A good year. Plant the slow crops earlier next time and the pumpkins will pay.');
  overlay.classList.add('show');
  sounds.coin(state);
}

function buySeed(cropId) {
  if (state.over) return;
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) {
    log(`Not enough coins for ${crop.name} seeds (${crop.seedCost}). Sell some harvest!`);
    sounds.error(state);
    return;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  log(`Bought a ${crop.name} seed for ${crop.seedCost} coins.`);
  sounds.coin(state);
  updateHUD();
}

function sellBasket() {
  if (state.over) return;
  const value = basketValue(state, sellPrice);
  if (value <= 0) return log('The basket is empty — harvest something first.');
  for (const id of CROP_IDS) state.basket[id] = 0;
  state.coins += value;
  state.earned += value;
  log(`Sold the harvest for ${value} coins.`);
  sounds.coin(state);
  updateHUD();
}

function setTool(tool) {
  state.tool = tool;
  for (const t of ['seed', 'water', 'hand']) {
    $(`tool-${t}`).classList.toggle('selected', t === tool);
  }
  updateHUD();
}

function selectCrop(cropId) {
  state.selectedCrop = cropId;
  setTool('seed');
  updateHUD();
}

// ---- HUD ----

function renderCalendar() {
  const grid = $('calendar-grid');
  const season = seasonOf(state.day);
  const star = CROPS[SEASON_STAR[season]];
  $('season-reward-label').textContent =
    `${season} star: ${star.name} pays double · reward ${state.starBank[season]}/${SEASON_REWARD_GOAL} (+${SEASON_REWARD_COINS} coins)`;
  grid.innerHTML = calendarRows(state)
    .map(
      (row) =>
        `<div class="cal-season" style="--sc:${{ Spring: '#7ec850', Summer: '#f2b234', Autumn: '#e07b39', Winter: '#7fb3d5' }[row.season]}">${row.season.slice(0, 3)}</div>` +
        row.cells
          .map(
            (c) =>
              `<div class="cal-day${c.isToday ? ' today' : ''}${c.isPast ? ' past' : ''}" title="Day ${c.day} · ${c.season}">${c.day}</div>`,
          )
          .join(''),
    )
    .join('');
}

function renderSeeds() {
  const season = seasonOf(state.day);
  $('seeds-list').innerHTML = CROP_IDS.map((id) => {
    const crop = CROPS[id];
    const isStar = crop.star && crop.season === season;
    return `<div class="seed-row${state.selectedCrop === id ? ' selected' : ''}" data-crop="${id}">
      <span class="seed-dot" style="background:${crop.fruit}"></span>
      <span class="seed-name">${crop.name}${isStar ? ' ★' : ''}</span>
      <span class="seed-info">${crop.days}d · ${crop.seedCost}c</span>
      <span class="seed-count">×${state.seeds[id]}</span>
      <button data-buy="${id}" title="Buy one seed">+ Buy</button>
    </div>`;
  }).join('');
  for (const row of document.querySelectorAll('.seed-row')) {
    row.addEventListener('click', (event) => {
      if (event.target.dataset.buy) return;
      selectCrop(row.dataset.crop);
    });
  }
  for (const btn of document.querySelectorAll('[data-buy]')) {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      buySeed(btn.dataset.buy);
    });
  }
}

function renderBasket() {
  const season = seasonOf(state.day);
  $('basket-list').innerHTML = CROP_IDS.map((id) => {
    const crop = CROPS[id];
    const price = sellPrice(id, season);
    const star = crop.star && crop.season === season;
    return `<div class="basket-row">
      <span class="seed-dot" style="background:${crop.fruit}"></span>
      <span class="seed-name">${crop.name}${star ? ' ★×2' : ''}</span>
      <span class="seed-info">${price}c each</span>
      <span class="seed-count">×${state.basket[id]}</span>
    </div>`;
  }).join('');
  const value = basketValue(state, sellPrice);
  $('basket-value').textContent = `Basket value: ${value} coins`;
  $('sell-btn').disabled = value <= 0;
}

function updateHUD() {
  $('day-label').textContent = `Day ${state.day} / ${DAYS_PER_YEAR}`;
  $('season-label').textContent = seasonLabel(state);
  $('weather-label').textContent = state.weather === 'rain' ? '🌧 Rainy — beds watered free' : '☀ Sunny';
  $('coins-label').textContent = `${state.coins} coins`;
  $('actions-label').textContent = `${state.actions} actions left`;
  $('score-label').textContent = `Score ${state.earned} · ${state.harvested} harvested`;
  $('can-label').textContent = `Watering can: ${state.can}/${CAN_MAX}`;
  $('can-fill').style.width = `${(state.can / CAN_MAX) * 100}%`;
  for (const t of ['seed', 'water', 'hand']) {
    $(`tool-${t}`).classList.toggle('selected', state.tool === t);
  }
  $('tool-hint').textContent =
    state.tool === 'seed'
      ? `Planting ${CROPS[state.selectedCrop].name} — click an empty bed.`
      : state.tool === 'water'
        ? 'Watering can in hand — click a bed to water it.'
        : 'Hand tool — click a ripe crop to harvest, or aphids to clear them.';
  renderCalendar();
  renderSeeds();
  renderBasket();
  $('end-day-btn').disabled = state.over;
}

function loop(t) {
  drawGarden(ctx, state, t);
  requestAnimationFrame(loop);
}

function start() {
  canvas = $('garden');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  ctx = canvas.getContext('2d');

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    ensureSeedKeys(state);
    applyShot(state, shot);
  }
  log('Welcome to Verdant Days! Plant seeds, water them, harvest at dusk.');
  bindInput(canvas, {
    onBed,
    onWell,
    onTool: setTool,
    onEndDay: endDay,
    onCursor: (x, y, inside) => {
      state.cursor = { x, y, inside };
      state.hoverBed = inside ? bedAt(x, y) : -1;
    },
  });
  canvas.addEventListener('mouseleave', () => {
    state.hoverBed = -1;
  });

  $('tool-seed').addEventListener('click', () => setTool('seed'));
  $('tool-water').addEventListener('click', () => setTool('water'));
  $('tool-hand').addEventListener('click', () => setTool('hand'));
  $('end-day-btn').addEventListener('click', endDay);
  $('sell-btn').addEventListener('click', sellBasket);
  $('mute-btn').addEventListener('click', () => {
    state.muted = !state.muted;
    $('mute-btn').textContent = state.muted ? '🔇 Muted' : '🔊 Sound on';
  });
  $('restart-btn').addEventListener('click', () => {
    state = newGame();
    $('overlay').classList.remove('show');
    log('A new year begins. Plant seeds, water them, harvest at dusk.');
    updateHUD();
  });

  updateHUD();
  requestAnimationFrame(loop);
}

document.addEventListener('DOMContentLoaded', start);
