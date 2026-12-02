import { CROPS, WEATHER, SEASON_DAYS } from './crop-catalog.js';

export function forecastCropHarvestDay(state, cropKey, age = 0) {
  const crop = CROPS[cropKey];
  let growth = age;
  if (growth >= crop.days) return state.day;
  for (let day = state.day + 1; day <= SEASON_DAYS; day++) {
    growth += 1 + Number(cropKey === 'moon' && WEATHER[day - 1] === 'rain');
    if (growth >= crop.days) return day;
  }
  return null;
}

export function summarizeGardenPlan(state) {
  const planted = state.beds.filter(bed => bed.crop);
  const ripe = planted.filter(bed => bed.age >= CROPS[bed.crop].days).length;
  const thirsty = planted.filter(bed => bed.age < CROPS[bed.crop].days && bed.moisture === 0).length;
  const hungry = planted.filter(bed => bed.fertility === 0).length;
  const nextOrder = state.orders.find(order => !order.delivered && state.day <= order.deadline);
  const selected = state.beds[state.selected];
  const cropKey = selected.crop || state.seed;
  const harvestDay = forecastCropHarvestDay(state, cropKey, selected.crop ? selected.age : 0);
  const estimate = state.ended ? `Season complete · ${state.score} reputation` : harvestDay === state.day ? 'Ready for your basket' : harvestDay ? `Harvest by day ${harvestDay} with care` : 'Too late for this season';
  const advice = state.ended ? 'The lanterns are lit. Enjoy your little sky garden.' : hungry ? `${hungry} bed${hungry > 1 ? 's' : ''} need compost before growth` : thirsty ? `${thirsty} crop${thirsty > 1 ? 's' : ''} need a drink tonight` : WEATHER[state.day] === 'rain' ? 'Rain tomorrow: save your water' : 'Roots are happy. Grow something to share.';
  return { ripe, thirsty, planted: planted.length, nextOrder, cropKey, estimate, advice };
}
