import { BED_COUNT, CROP_KEYS, ORDER_DEFINITIONS, WEATHER } from './crop-catalog.js';

export const SAVE_KEY = 'lanternroot-season-v1';

export function createGardenSeason() {
  const beds = Array.from({ length: BED_COUNT }, (_, index) => ({ index, crop: null, age: 0, moisture: 2, fertility: 2, harvestCount: 0, mulched: false }));
  const starters = [
    [0, 'coral', 0], [1, 'coral', 1], [2, 'coral', 2],
    [4, 'ribbon', 1], [5, 'ribbon', 3], [8, 'moon', 2], [9, 'moon', 4], [10, 'sun', 2],
  ];
  for (const [index, crop, age] of starters) Object.assign(beds[index], { crop, age });
  return {
    version: 1, day: 1, energy: 12, water: 10, coins: 24, compost: 3, score: 0,
    beds, selected: 6, seed: 'coral', tool: 'water',
    seeds: { coral: 6, ribbon: 4, moon: 3, sun: 5 },
    harvests: Object.fromEntries(CROP_KEYS.map(key => [key, 0])),
    orders: ORDER_DEFINITIONS.map(order => ({ ...order, delivered: false })),
    refilled: false, ended: false, totalHarvests: 0, totalDeliveries: 0, history: [],
  };
}

export function loadGardenSeason() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (saved?.version === 1 && saved.beds?.length === BED_COUNT && saved.day >= 1 && saved.day <= 12) return saved;
  } catch {}
  return createGardenSeason();
}

export function saveGardenSeason(state) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch {}
}

export function currentWeather(state) {
  return WEATHER[state.day - 1];
}

export function countDifferentNeighbors(state, index) {
  const column = index % 4;
  const row = Math.floor(index / 4);
  return [index - 1, index + 1, index - 4, index + 4].filter(neighbor => {
    if (neighbor < 0 || neighbor >= BED_COUNT) return false;
    const distance = Math.abs(neighbor % 4 - column) + Math.abs(Math.floor(neighbor / 4) - row);
    return distance === 1 && state.beds[neighbor].crop && state.beds[neighbor].crop !== state.beds[index].crop;
  }).length;
}
