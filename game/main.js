import { CROP_KEYS, CROPS } from './crop-catalog.js';
import { createGardenSeason, loadGardenSeason, saveGardenSeason } from './garden-state.js';
import { tendSelectedBed, refillWateringCan, buySeedPacket, deliverNeighborhoodOrder, endGardenDay } from './garden-actions.js';
import { GardenRenderer, bedAtScreenPoint } from './garden-render.js';
import { renderGardenInterface, showFieldGuide, showSeasonFinale } from './garden-interface.js';
import { GardenSound } from './garden-sound.js';

let state = loadGardenSeason();
const canvas = document.getElementById('garden');
const renderer = new GardenRenderer(canvas, () => state);
const sound = new GardenSound();
let toastTimer;

function refreshGarden() {
  saveGardenSeason(state);
  renderGardenInterface(state);
}

function applyGardenAction(result) {
  document.getElementById('toast').textContent = result.message;
  document.getElementById('toast').style.color = result.sound === 'error' ? '#ffc59e' : '#fff3d1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { document.getElementById('toast').style.color = '#fff3d1'; }, 2600);
  sound.play(result.sound);
  renderer.respond(result);
  refreshGarden();
  if (result.finale) setTimeout(() => showSeasonFinale(state), 850);
}

function selectTool(tool) {
  state.tool = tool;
  refreshGarden();
}

function startNewSeason() {
  state = createGardenSeason();
  renderer.avatar.targetX = 715;
  renderer.avatar.targetY = 456;
  renderer.effects = [];
  document.getElementById('modal').classList.add('hidden');
  applyGardenAction({ message: 'A fresh season. Eight little crops are already waiting for your care.', sound: 'day', dawn: true });
}

function screenPoint(event) {
  const rectangle = canvas.getBoundingClientRect();
  return { x: (event.clientX - rectangle.left) * 884 / rectangle.width, y: (event.clientY - rectangle.top) * 598 / rectangle.height };
}

canvas.addEventListener('click', event => {
  const point = screenPoint(event);
  const bed = bedAtScreenPoint(point.x, point.y);
  if (bed !== null) applyGardenAction(tendSelectedBed(state, bed));
  else if (point.x > 110 && point.x < 190 && point.y > 280 && point.y < 365) applyGardenAction(refillWateringCan(state));
});
canvas.addEventListener('mousemove', event => {
  const point = screenPoint(event);
  renderer.hover = bedAtScreenPoint(point.x, point.y);
});
canvas.addEventListener('mouseleave', () => { renderer.hover = null; });

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.tool) selectTool(button.dataset.tool);
  if (button.dataset.seed) {
    state.seed = button.dataset.seed;
    state.tool = 'plant';
    refreshGarden();
    document.getElementById('toast').textContent = `${CROPS[state.seed].name} seeds selected. Click an empty bed to plant.`;
  }
  if (button.dataset.buy) applyGardenAction(buySeedPacket(state, button.dataset.buy));
  if (button.dataset.deliver !== undefined) applyGardenAction(deliverNeighborhoodOrder(state, Number(button.dataset.deliver)));
  if (button.id === 'refill') applyGardenAction(refillWateringCan(state));
  if (button.id === 'next-day') applyGardenAction(endGardenDay(state));
  if (button.id === 'help') showFieldGuide();
  if (button.id === 'sound') button.textContent = sound.toggle() ? '♪ SOUND ON' : '♪ SOUND OFF';
  if (button.hasAttribute('data-close')) document.getElementById('modal').classList.add('hidden');
  if (button.hasAttribute('data-new')) startNewSeason();
  if (button.id === 'restart') {
    document.getElementById('modal-content').innerHTML = '<h2>Plant a fresh beginning?</h2><p>This replaces your saved season. Your current garden is saved automatically until you start again.</p><button data-new>YES, NEW SEASON</button><button class="secondary" data-close>KEEP MY GARDEN</button>';
    document.getElementById('modal').classList.remove('hidden');
  }
});

document.addEventListener('keydown', event => {
  if (!document.getElementById('modal').classList.contains('hidden')) {
    if (event.key === 'Escape') document.getElementById('modal').classList.add('hidden');
    return;
  }
  const key = event.key.toLowerCase();
  if (['arrowup','arrowdown','arrowleft','arrowright',' ','enter'].includes(key)) event.preventDefault();
  const tools = { p: 'plant', w: 'water', h: 'harvest', c: 'compost', m: 'mulch' };
  if (tools[key]) selectTool(tools[key]);
  if (['1','2','3','4'].includes(key)) {
    state.seed = CROP_KEYS[Number(key) - 1];
    state.tool = 'plant';
    refreshGarden();
  }
  if (key === 'r') applyGardenAction(refillWateringCan(state));
  if (key === ' ') applyGardenAction(endGardenDay(state));
  if (key === 'enter') applyGardenAction(tendSelectedBed(state));
  if (key === 'arrowleft' && state.selected % 4 > 0) state.selected--;
  if (key === 'arrowright' && state.selected % 4 < 3) state.selected++;
  if (key === 'arrowup' && state.selected >= 4) state.selected -= 4;
  if (key === 'arrowdown' && state.selected < 12) state.selected += 4;
  if (key.startsWith('arrow')) refreshGarden();
  if (key === '?') showFieldGuide();
});

refreshGarden();
renderer.start();
if (state.ended) showSeasonFinale(state);
