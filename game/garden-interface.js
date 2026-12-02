import { CROPS, CROP_KEYS, WEATHER } from './crop-catalog.js';
import { countDifferentNeighbors } from './garden-state.js';
import { summarizeGardenPlan } from './garden-planner.js';

const element = id => document.getElementById(id);

export function renderGardenInterface(state) {
  element('energy').textContent = `${state.energy} / 12`;
  element('water').textContent = `${state.water} / 10`;
  element('energy-meter').style.width = `${state.energy / 12 * 100}%`;
  element('water-meter').style.width = `${state.water * 10}%`;
  element('coins').textContent = state.coins;
  element('score').innerHTML = `${state.score} <small>pts</small>`;
  element('score-caption').textContent = state.score >= 240 ? 'A luminous garden. The whole neighborhood knows your name.' : state.score >= 140 ? 'A lantern keeper. Your garden brings people together.' : state.score >= 70 ? 'A generous grower. Kindness is taking root.' : 'Grow something worth sharing.';
  element('compost-count').textContent = `◆ ${state.compost} COMPOST`;
  element('day-count').textContent = `${String(state.day).padStart(2, '0')} / 12`;
  element('day-title').textContent = `Day ${state.day} · ${state.ended ? 'Lantern festival' : WEATHER[state.day - 1] === 'rain' ? 'A gift from the clouds' : state.day === 1 ? 'First light' : 'A little more alive'}`;
  const nextRain = WEATHER.findIndex((weather, index) => index >= state.day && weather === 'rain');
  element('weather').textContent = WEATHER[state.day - 1] === 'rain' ? '☂ RAIN · moonbells grow faster' : `☀ CLEAR${nextRain >= 0 ? ` · rain in ${nextRain + 1 - state.day} day${nextRain + 1 - state.day > 1 ? 's' : ''}` : ' · a golden forecast'}`;
  element('calendar').innerHTML = WEATHER.map((weather, index) => `<div class="calendar-day ${index + 1 === state.day ? 'today' : ''} ${index + 1 < state.day ? 'past' : ''}" title="Day ${index + 1}: ${weather}${[4,8,12].includes(index + 1) ? ', order deadline' : ''}">${String(index + 1).padStart(2, '0')}<small>${[4,8,12].includes(index + 1) ? '✦' : weather === 'rain' ? '☂' : '☀'}</small></div>`).join('');
  element('seeds').innerHTML = CROP_KEYS.map((key, index) => {
    const crop = CROPS[key];
    return `<div class="seed-row ${state.seed === key ? 'selected' : ''}"><span class="crop-icon" style="background:${crop.color}">${crop.icon}</span><button class="seed-select" data-seed="${key}"><b>${index + 1} · ${crop.name}</b><small>${crop.description}</small></button><span class="seed-count">${state.seeds[key]}</span><button class="buy-seed" data-buy="${key}" title="Buy two seeds for ${crop.price} coins" ${state.coins < crop.price || state.ended ? 'disabled' : ''}>+2 / ${crop.price}¢</button></div>`;
  }).join('');
  element('harvests').innerHTML = CROP_KEYS.map(key => `<div class="harvest-slot" title="${CROPS[key].name}"><span style="color:${key === 'coral' ? '#d47e67' : key === 'ribbon' ? '#659a79' : key === 'moon' ? '#9d7cb0' : '#c39b46'}">${CROPS[key].icon}</span>${state.harvests[key]}</div>`).join('');
  element('orders').innerHTML = state.orders.map((order, index) => {
    const expired = state.day > order.deadline && !order.delivered;
    const ready = Object.entries(order.needs).every(([key, quantity]) => state.harvests[key] >= quantity);
    const needs = Object.entries(order.needs).map(([key, quantity]) => `${CROPS[key].icon} ${Math.min(state.harvests[key], quantity)}/${quantity} ${CROPS[key].name.toLowerCase()}`).join(' + ');
    return `<div class="order ${order.delivered ? 'delivered' : ''} ${expired ? 'expired' : ''}"><div class="order-head"><span>${order.name}</span><small>DAY ${order.deadline}</small></div><p>${needs}</p><button data-deliver="${index}" ${order.delivered || expired || !ready || state.ended ? 'disabled' : ''}>${order.delivered ? '✓ DELIVERED · A LANTERN LIT' : expired ? 'MISSED THIS SEASON' : `DELIVER · +${order.reward} PTS`}</button></div>`;
  }).join('');
  document.querySelectorAll('[data-tool]').forEach(button => button.classList.toggle('active', button.dataset.tool === state.tool));
  element('next-day').disabled = state.ended;
  element('next-day').innerHTML = `${state.day === 12 ? 'LIGHT LANTERNS' : 'END DAY'} <span>→</span><kbd>SPACE</kbd>`;
  element('refill').disabled = state.refilled || state.water === 10 || state.ended;
  const bed = state.beds[state.selected];
  const crop = bed.crop ? CROPS[bed.crop] : null;
  element('bed-detail').innerHTML = `<b>BED ${String(state.selected + 1).padStart(2, '0')} · ${crop ? crop.name : 'Ready to plant'}</b><span>MOISTURE ${'●'.repeat(bed.moisture)}${'○'.repeat(3 - bed.moisture)}</span><span>SOIL ${'◆'.repeat(bed.fertility)}${'◇'.repeat(3 - bed.fertility)}</span><span>${crop ? bed.age >= crop.days ? '✓ HARVEST READY' : `GROWTH ${bed.age}/${crop.days}` : `${CROPS[state.seed].days} NIGHTS TO GROW`}${crop && countDifferentNeighbors(state, bed.index) ? ' · COMPANION BONUS' : ''}</span>`;
  const plan = summarizeGardenPlan(state);
  element('garden-plan').innerHTML = `<div><span>YOUR GARDEN AT A GLANCE</span><b>${plan.ripe} ripe · ${plan.thirsty} thirsty · ${plan.planted}/16 planted</b><small>${plan.advice}</small></div><div><span>${state.ended ? 'THE TWELFTH NIGHT' : `${CROPS[plan.cropKey].name.toUpperCase()} OUTLOOK`}</span><b>${plan.estimate}</b><small>${state.ended ? `${state.totalDeliveries}/3 orders shared · ${state.totalHarvests} crops gathered` : plan.nextOrder ? `Next order: ${plan.nextOrder.name} · day ${plan.nextOrder.deadline}` : 'All neighborhood orders shared. Keep growing!'}</small></div><button data-tool="mulch" class="mulch-button ${state.tool === 'mulch' ? 'active' : ''}" ${state.ended ? 'disabled' : ''}>${bed.mulched ? '✧ STRAW BLANKET' : '✧ MULCH A BED'}<small>${bed.mulched ? 'Saves water all season' : '8¢ + 1 compost · [M]'}</small></button>`;
}

export function showFieldGuide() {
  element('modal-content').innerHTML = `<span class="eyebrow">THE SKY GARDENER'S NOTEBOOK</span><h2>A little care. A lot of life.</h2><p class="subtitle">Twelve days to grow a garden and light the neighborhood lanterns.</p><div class="guide-grid"><div><h3>Plant, tend, gather</h3><p>Select seeds with <b>1–4</b>. Pick a tool with <b>P / W / H / C</b>, then click a bed. Arrow keys select beds; <b>Enter</b> uses your tool.</p><h3>Keep the roots happy</h3><p>Moisture and soil carry between days. A watered night grows a crop. Water adds two moisture; growth uses one. Empty soil stops growth. Compost restores fertility. <b>M</b> lays permanent mulch for 8 coins + 1 compost: water is used only every other growing night.</p></div><div><h3>Plan for the weather</h3><p><b>Space</b> ends a day. You get 12 energy and three can measures at dawn. Rain on days 4, 7 and 10 waters every bed and gives moonbells an extra growth step. <b>R</b> refills once daily. The outlook predicts harvest days if you keep roots watered and fed.</p><h3>Grow something to share</h3><p>Rich soil beside a different crop doubles a harvest. Ribbon beans regrow once. Buy two seeds with garden coins. Deliver orders before days 4, 8 and 12. Aim for <b>240 reputation</b>!</p></div></div><button data-close>BACK TO THE GARDEN →</button>`;
  element('modal').classList.remove('hidden');
}

export function showSeasonFinale(state) {
  const title = state.score >= 240 ? 'Keeper of the Sky Lanterns' : state.score >= 140 ? 'The Garden That Brought Us Together' : state.score >= 70 ? 'Kindness Has Taken Root' : 'Every Garden Begins Somewhere';
  element('modal-content').innerHTML = `<span class="eyebrow">THE TWELFTH NIGHT · SEASON COMPLETE</span><h2>${title}</h2><p class="subtitle">The neighborhood gathers beneath your lanterns.</p><h3>${state.score} reputation · ${state.totalHarvests} crops gathered · ${state.totalDeliveries}/3 orders shared</h3><p>${state.score >= 240 ? 'Your generous, thriving garden has made this rooftop a home for everyone.' : 'The clouds carry your little garden’s story. Try another season: plan around the rain, feed tired soil, and plant different neighbors.'}</p><button data-new>GROW ANOTHER SEASON →</button><button class="secondary" data-close>ADMIRE THE GARDEN</button>`;
  element('modal').classList.remove('hidden');
}
