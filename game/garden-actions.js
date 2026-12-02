import { CROPS, SEASON_DAYS, WEATHER } from './crop-catalog.js';
import { countDifferentNeighbors } from './garden-state.js';

export function tendSelectedBed(state, index = state.selected) {
  state.selected = index;
  const bed = state.beds[index];
  if (state.ended) return { message: 'The lantern season is complete. Start a new season to garden again.', sound: 'error' };
  if (state.energy <= 0) return { message: 'Sunlight spent. End the day to rest and grow your garden.', sound: 'error' };
  if (state.tool === 'plant') return plantCrop(state, bed);
  if (state.tool === 'water') return waterCrop(state, bed);
  if (state.tool === 'harvest') return harvestCrop(state, bed);
  if (state.tool === 'mulch') return mulchGardenBed(state, bed);
  return compostBed(state, bed);
}

export function plantCrop(state, bed) {
  const crop = CROPS[state.seed];
  if (bed.crop) return { message: 'This bed is already growing. Harvest it before planting again.', sound: 'error' };
  if (state.seeds[state.seed] < 1) return { message: `No ${crop.name.toLowerCase()} seeds. Buy a packet in the satchel.`, sound: 'error' };
  state.seeds[state.seed]--;
  state.energy--;
  Object.assign(bed, { crop: state.seed, age: 0, harvestCount: 0 });
  return { message: `${crop.name} planted! ${crop.days} watered nights until harvest.`, sound: 'plant', effect: 'plant', index: bed.index };
}

export function waterCrop(state, bed) {
  if (bed.moisture >= 3) return { message: 'This soil is already soaked. Save your water for another bed.', sound: 'error' };
  if (state.water < 1) return { message: 'Your can is empty. Refill at the rain barrel [R].', sound: 'error' };
  bed.moisture = Math.min(3, bed.moisture + 2);
  state.water--;
  state.energy--;
  return { message: 'A good drink! Moisture stays in the soil between days.', sound: 'water', effect: 'water', index: bed.index };
}

export function harvestCrop(state, bed) {
  if (!bed.crop) return { message: 'An empty bed, full of possibilities. Choose a seed and plant it.', sound: 'error' };
  const crop = CROPS[bed.crop];
  if (bed.age < crop.days) return { message: `${crop.name}: ${crop.days - bed.age} more watered night${crop.days - bed.age === 1 ? '' : 's'} to grow.`, sound: 'error' };
  const diversity = countDifferentNeighbors(state, bed.index) > 0;
  const quality = bed.fertility >= 2;
  const quantity = 1 + Number(diversity && quality);
  const earned = crop.points * quantity + Number(quality) * 2;
  state.harvests[bed.crop] += quantity;
  state.coins += crop.value * quantity;
  state.score += earned;
  state.energy--;
  state.totalHarvests += quantity;
  state.compost += 1;
  bed.fertility = Math.max(0, bed.fertility - 1);
  const name = crop.name;
  if (crop.regrow && bed.harvestCount === 0) {
    bed.age = crop.days - 2;
    bed.harvestCount++;
  } else {
    bed.crop = null;
    bed.age = 0;
  }
  return { message: `+${quantity} ${name.toLowerCase()} · +${earned} pts · +${crop.value * quantity} coins${quantity > 1 ? ' · companion bonus!' : ''}`, sound: 'harvest', effect: 'harvest', index: bed.index, earned };
}

export function compostBed(state, bed) {
  if (state.compost < 1) return { message: 'No compost left. Each harvest returns one handful.', sound: 'error' };
  if (bed.fertility >= 3) return { message: 'This soil is rich already. Compost a tired bed instead.', sound: 'error' };
  bed.fertility = Math.min(3, bed.fertility + 2);
  state.compost--;
  state.energy--;
  return { message: 'Happy roots! Rich soil gives better harvests beside different crops.', sound: 'plant', effect: 'compost', index: bed.index };
}

export function refillWateringCan(state) {
  if (state.ended) return { message: 'The season is over.', sound: 'error' };
  if (state.refilled) return { message: 'The barrel needs the night to collect more dew. One refill per day.', sound: 'error' };
  if (state.water === 10) return { message: 'Your can is already full.', sound: 'error' };
  if (state.energy < 1) return { message: 'Rest first. Refilling takes one energy.', sound: 'error' };
  state.water = 10;
  state.energy--;
  state.refilled = true;
  return { message: 'Refilled from the dew barrel. 10 fresh measures of water.', sound: 'water' };
}

export function mulchGardenBed(state, bed) {
  if (bed.mulched) return { message: 'This bed already wears its warm straw blanket. It lasts the whole season.', sound: 'error' };
  if (state.coins < 8 || state.compost < 1) return { message: 'Mulch needs 8 garden coins and one compost. Harvest crops to replenish both.', sound: 'error' };
  state.coins -= 8;
  state.compost--;
  state.energy--;
  bed.mulched = true;
  return { message: 'Straw blanket laid! This bed uses water only every other growing night, all season.', sound: 'plant', effect: 'compost', index: bed.index };
}

export function buySeedPacket(state, key) {
  if (state.ended) return { message: 'The season is over.', sound: 'error' };
  const crop = CROPS[key];
  if (state.coins < crop.price) return { message: 'Not enough garden coins. A harvest will pay for more seeds.', sound: 'error' };
  state.coins -= crop.price;
  state.seeds[key] += 2;
  state.seed = key;
  return { message: `Two ${crop.name.toLowerCase()} seeds tucked into your satchel.`, sound: 'plant' };
}

export function deliverNeighborhoodOrder(state, index) {
  const order = state.orders[index];
  if (state.ended || order.delivered || state.day > order.deadline) return { message: 'This order is closed.', sound: 'error' };
  if (!Object.entries(order.needs).every(([crop, quantity]) => state.harvests[crop] >= quantity)) return { message: 'Keep growing! Your basket does not yet hold everything for this order.', sound: 'error' };
  for (const [crop, quantity] of Object.entries(order.needs)) state.harvests[crop] -= quantity;
  order.delivered = true;
  state.score += order.reward;
  state.coins += order.coins;
  state.totalDeliveries++;
  return { message: `${order.name} delivered! +${order.reward} reputation · your neighbors light another lantern.`, sound: 'delivery', effect: 'delivery', earned: order.reward };
}

export function endGardenDay(state) {
  if (state.ended) return { message: 'The lantern season is complete.', sound: 'error' };
  if (state.day === SEASON_DAYS) {
    state.ended = true;
    return { message: 'The lantern festival begins. Thank you for growing a little kindness.', sound: 'delivery', finale: true };
  }
  const tomorrow = WEATHER[state.day];
  let growing = 0;
  let resting = 0;
  for (const bed of state.beds) {
    if (tomorrow === 'rain') bed.moisture = Math.min(3, bed.moisture + 2);
    if (!bed.crop) continue;
    const crop = CROPS[bed.crop];
    if (bed.age >= crop.days) continue;
    if (bed.moisture > 0 && bed.fertility > 0) {
      const rainBonus = bed.crop === 'moon' && tomorrow === 'rain';
      bed.age = Math.min(crop.days, bed.age + 1 + Number(rainBonus));
      const usesWater = !bed.mulched || state.day % 2 === 1;
      bed.moisture = Math.max(0, bed.moisture - Number(usesWater));
      growing++;
    } else resting++;
  }
  state.history.push({ day: state.day, score: state.score, growing });
  state.day++;
  state.energy = 12;
  state.water = Math.min(10, state.water + 3);
  state.refilled = false;
  return { message: `${tomorrow === 'rain' ? 'Rain has filled the beds.' : 'A new sunrise.'} ${growing} crops grew${resting ? ` · ${resting} need water or compost` : ''}.`, sound: 'day', dawn: true };
}
