// Game state: one plain object for everything the garden remembers.
//
// Beds, seed and harvest inventories, coins, the watering can, the day and
// the season all live here. Water and soil carry between days: a bed's
// moisture only drops one level a night, so a well-watered bed keeps growing
// even if you spend the next day planting elsewhere.

import { CROP_IDS, SEASON_NAMES } from './crops.js';

export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = 28;
export const ACTIONS_PER_DAY = 12;
export const CAN_MAX = 6;
export const SEASON_REWARD_GOAL = 3;
export const SEASON_REWARD_COINS = 15;
export const BED_COUNT = 12;

export function seasonOf(day) {
  return SEASON_NAMES[Math.floor((day - 1) / DAYS_PER_SEASON) % 4];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** A bed: empty, or one crop growing in soil that holds 0–2 water. */
export function emptyBed() {
  return { crop: null, progress: 0, moisture: 0, pest: false };
}

export function newGame() {
  const state = {
    day: 1,
    coins: 20,
    actions: ACTIONS_PER_DAY,
    can: CAN_MAX,
    tool: 'water',
    selectedCrop: 'pea',
    weather: 'sunny',
    beds: Array.from({ length: BED_COUNT }, emptyBed),
    seeds: { pea: 4, tomato: 3, berry: 2, corn: 2, pumpkin: 2, carrot: 2 },
    basket: Object.fromEntries(CROP_IDS.map((id) => [id, 0])),
    earned: 0,
    harvested: 0,
    // Star-crop harvests banked per season, for the season reward.
    starBank: { Spring: 0, Summer: 0, Autumn: 0, Winter: 0 },
    seasonRewardPaid: { Spring: false, Summer: false, Autumn: false, Winter: false },
    log: [],
    over: false,
    muted: false,
    // Cursor position on the canvas, for the watering can in hand.
    cursor: { x: -100, y: -100, inside: false },
    // Last watering, for the droplet burst animation.
    lastWater: { x: 0, y: 0, at: 0 },
    // Bed the mouse is hovering, for the highlight ring.
    hoverBed: -1,
  };
  return state;
}

/** Visual growth stage of a bed: 0 sprout … 4 ripe. -1 when empty. */
export function bedStage(bed, days) {
  if (!bed.crop) return -1;
  if (bed.progress >= days) return 4;
  return Math.min(3, Math.floor((bed.progress / days) * 4));
}

export function isRipe(bed, days) {
  return !!bed.crop && bed.progress >= days;
}

/** Coins the whole basket sells for in the current season. */
export function basketValue(state, sellPrice) {
  const season = seasonOf(state.day);
  let total = 0;
  for (const id of CROP_IDS) total += state.basket[id] * sellPrice(id, season);
  return total;
}
