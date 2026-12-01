// Crop catalogue: every crop's growth schedule, season, prices and look.
//
// Each crop ripens on its own schedule, so the choice is real: quick peas pay
// back in two days, slow pumpkins pay much more but tie a bed up for five.
// The four star crops are the season's favourites — harvest one during its
// own season and it pays double, plus it counts toward the season reward.

export const SEASON_NAMES = ['Spring', 'Summer', 'Autumn', 'Winter'];

/** The star crop of a season: its harvests pay double and earn the reward. */
export const SEASON_STAR = {
  Spring: 'pea',
  Summer: 'tomato',
  Autumn: 'pumpkin',
  Winter: 'carrot',
};

/**
 * days: watered nights to ripen. seedCost: coins to buy one seed.
 * sell: coins one harvested crop sells for (doubled for the season's star).
 * shape: how the plant is drawn — vine, bush, mound, tall, leafy or root.
 */
export const CROPS = {
  pea: {
    id: 'pea', name: 'Snap Pea', days: 2, seedCost: 3, sell: 8,
    season: 'Spring', star: true, shape: 'vine',
    leaf: '#3f8f3a', stem: '#57a84e', fruit: '#9ed45a', flower: '#f2f6ff',
    blurb: 'Quick and cheerful. Two watered nights and it is ready.',
  },
  tomato: {
    id: 'tomato', name: 'Sun Tomato', days: 3, seedCost: 5, sell: 14,
    season: 'Summer', star: true, shape: 'bush',
    leaf: '#2f7d33', stem: '#4c8a3f', fruit: '#e5484d', flower: '#ffd94d',
    blurb: 'A summer bush heavy with red fruit.',
  },
  berry: {
    id: 'berry', name: 'Star Berry', days: 4, seedCost: 6, sell: 18,
    season: 'Summer', star: false, shape: 'bush',
    leaf: '#3a6b2f', stem: '#5c7a45', fruit: '#7b4fd0', flower: '#e8d5ff',
    blurb: 'Slow purple berries, worth the wait any season.',
  },
  corn: {
    id: 'corn', name: 'Golden Corn', days: 4, seedCost: 6, sell: 17,
    season: 'Autumn', star: false, shape: 'tall',
    leaf: '#5d8a2f', stem: '#7fae4a', fruit: '#f2c531', flower: '#f7e08a',
    blurb: 'Tall stalks that rustle in the autumn wind.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Moon Pumpkin', days: 5, seedCost: 8, sell: 26,
    season: 'Autumn', star: true, shape: 'mound',
    leaf: '#2e7d32', stem: '#6a9a3f', fruit: '#ef7d1a', flower: '#ffb74d',
    blurb: 'The slowest crop and the richest — five nights for a giant.',
  },
  carrot: {
    id: 'carrot', name: 'Frost Carrot', days: 3, seedCost: 4, sell: 12,
    season: 'Winter', star: true, shape: 'root',
    leaf: '#4e9a3d', stem: '#57a84e', fruit: '#ef7d1a', flower: '#ffffff',
    blurb: 'Sweetens in the cold; the winter star.',
  },
};

export const CROP_IDS = Object.keys(CROPS);

/** Coins one harvested crop sells for on the given day's season. */
export function sellPrice(cropId, seasonName) {
  const crop = CROPS[cropId];
  return crop.star && crop.season === seasonName ? crop.sell * 2 : crop.sell;
}
