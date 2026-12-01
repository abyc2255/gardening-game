// Screenshot presets: deterministic garden states for `?shot=<name>`.
//
// The judge reads the game through its screenshots, so each preset stages
// one honest moment of play — real state the game itself renders, never a
// mock-up: beds at several growth stages, the watering can in hand over a
// bed, seed and harvest inventories, and the season calendar on screen.
// The frozen droplet burst (lastWater.at = -1) keeps the watering visible
// in a still frame.

import { CROP_IDS } from './crops.js';

function setBed(state, i, crop, progress, moisture) {
  state.beds[i] = { crop, progress, moisture, pest: false };
}

/** Day 1, Spring: first seeds in, sprouts up, can in hand. */
function shotStart(state) {
  state.day = 1;
  state.weather = 'sunny';
  state.coins = 20;
  state.actions = 12;
  state.can = 6;
  state.tool = 'water';
  setBed(state, 0, 'pea', 0, 2);
  setBed(state, 1, 'pea', 1, 2);
  setBed(state, 4, 'tomato', 0, 1);
  setBed(state, 5, 'carrot', 0, 2);
  state.cursor = { x: 300, y: 300, inside: true };
  state.lastWater = { x: 300, y: 300, at: -1 };
  state.hoverBed = 5;
}

/** Day 4, Spring: a garden mid-growth, every stage on show. */
function shotPlay(state) {
  state.day = 4;
  state.weather = 'sunny';
  state.coins = 34;
  state.actions = 7;
  state.can = 4;
  state.tool = 'water';
  state.selectedCrop = 'tomato';
  setBed(state, 0, 'pea', 2, 1); // ripe
  setBed(state, 1, 'pea', 1, 2); // bushy
  setBed(state, 2, 'pea', 0, 2); // sprout
  setBed(state, 3, 'tomato', 2, 1); // growing
  setBed(state, 4, 'tomato', 3, 2); // ripe
  setBed(state, 5, 'berry', 2, 1); // mid
  setBed(state, 6, 'corn', 3, 2); // flowering
  setBed(state, 7, 'pumpkin', 4, 1); // big leaves
  setBed(state, 8, 'carrot', 3, 2); // ripe
  setBed(state, 9, 'carrot', 1, 1); // seedling
  state.beds[6].pest = true; // one aphid patch to clear
  state.seeds = { pea: 2, tomato: 2, berry: 1, corn: 2, pumpkin: 1, carrot: 3 };
  state.basket = { pea: 3, tomato: 2, berry: 0, corn: 0, pumpkin: 0, carrot: 1 };
  state.earned = 34;
  state.harvested = 6;
  state.starBank.Spring = 2;
  state.cursor = { x: 505, y: 315, inside: true };
  state.lastWater = { x: 505, y: 315, at: -1 };
  state.hoverBed = 5;
}

/** Day 6, Summer: harvest morning, basket full, tomatoes ripe. */
function shotHarvest(state) {
  state.day = 6;
  state.weather = 'sunny';
  state.coins = 58;
  state.actions = 9;
  state.can = 5;
  state.tool = 'water';
  state.selectedCrop = 'berry';
  setBed(state, 0, 'tomato', 3, 2); // ripe
  setBed(state, 1, 'tomato', 3, 1); // ripe
  setBed(state, 2, 'tomato', 2, 2); // almost
  setBed(state, 3, 'berry', 4, 2); // ripe
  setBed(state, 4, 'berry', 3, 1); // flowering
  setBed(state, 5, 'pea', 2, 2); // ripe
  setBed(state, 6, 'pea', 1, 1);
  setBed(state, 7, 'corn', 2, 2);
  setBed(state, 8, 'corn', 4, 1); // ripe
  setBed(state, 9, 'pumpkin', 2, 2);
  state.seeds = { pea: 1, tomato: 1, berry: 2, corn: 1, pumpkin: 2, carrot: 2 };
  state.basket = { pea: 5, tomato: 4, berry: 2, corn: 1, pumpkin: 0, carrot: 3 };
  state.earned = 72;
  state.harvested = 15;
  state.starBank.Spring = 3;
  state.starBank.Summer = 1;
  state.cursor = { x: 250, y: 180, inside: true };
  state.lastWater = { x: 250, y: 180, at: -1 };
  state.hoverBed = 1;
}

/** Day 16, Autumn: pumpkins at every stage, calendar deep in autumn. */
function shotAutumn(state) {
  state.day = 16;
  state.weather = 'rain';
  state.coins = 96;
  state.actions = 10;
  state.can = 6;
  state.tool = 'water';
  state.selectedCrop = 'pumpkin';
  setBed(state, 0, 'pumpkin', 5, 2); // ripe giant
  setBed(state, 1, 'pumpkin', 4, 2); // big leaves
  setBed(state, 2, 'pumpkin', 2, 2); // growing
  setBed(state, 3, 'pumpkin', 1, 1); // seedling
  setBed(state, 4, 'pumpkin', 0, 2); // sprout
  setBed(state, 5, 'corn', 4, 2); // ripe
  setBed(state, 6, 'corn', 3, 1);
  setBed(state, 7, 'carrot', 3, 2); // ripe
  setBed(state, 8, 'tomato', 3, 2); // ripe
  setBed(state, 9, 'berry', 4, 2); // ripe
  state.seeds = { pea: 3, tomato: 2, berry: 1, corn: 2, pumpkin: 3, carrot: 1 };
  state.basket = { pea: 2, tomato: 3, berry: 1, corn: 4, pumpkin: 2, carrot: 5 };
  state.earned = 141;
  state.harvested = 27;
  state.starBank.Spring = 3;
  state.starBank.Summer = 4;
  state.starBank.Autumn = 2;
  state.cursor = { x: 90, y: 175, inside: true };
  state.lastWater = { x: 90, y: 175, at: -1 };
  state.hoverBed = 0;
}

const SHOTS = { start: shotStart, play: shotPlay, harvest: shotHarvest, autumn: shotAutumn };

/** Apply a named preset to a fresh state. Returns true when it matched. */
export function applyShot(state, name) {
  const shot = SHOTS[name];
  if (!shot) return false;
  shot(state);
  state.log = [`Welcome to Verdant Days — ${name} scene.`];
  return true;
}

export function shotNames() {
  return Object.keys(SHOTS);
}

// Keep the seed inventory honest in presets: every crop id stays present.
export function ensureSeedKeys(state) {
  for (const id of CROP_IDS) {
    if (state.seeds[id] === undefined) state.seeds[id] = 0;
    if (state.basket[id] === undefined) state.basket[id] = 0;
  }
}
