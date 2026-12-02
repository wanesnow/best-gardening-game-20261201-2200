export const CROPS = {
  coral: { name: 'Coral bulb', icon: '◕', color: '#f39b81', leaf: '#8fc77a', days: 2, price: 3, value: 5, points: 4, regrow: false, description: '2 days · quick roots' },
  ribbon: { name: 'Ribbon bean', icon: '♧', color: '#9ec9a0', leaf: '#66a995', days: 4, price: 5, value: 8, points: 6, regrow: true, description: '4 days · grows twice' },
  moon: { name: 'Moonbell', icon: '✦', color: '#c7a8d9', leaf: '#83b7ac', days: 5, price: 7, value: 11, points: 9, regrow: false, description: '5 days · rain bonus' },
  sun: { name: 'Sunwheel', icon: '✺', color: '#ebc365', leaf: '#a6bd71', days: 3, price: 4, value: 7, points: 5, regrow: false, description: '3 days · warm petals' },
};
export const CROP_KEYS = Object.keys(CROPS);
export const WEATHER = ['clear', 'clear', 'clear', 'rain', 'clear', 'clear', 'rain', 'clear', 'clear', 'rain', 'clear', 'clear'];
export const ORDER_DEFINITIONS = [
  { name: 'The welcome supper', deadline: 4, needs: { coral: 3 }, reward: 22, coins: 12 },
  { name: 'Tea on the terrace', deadline: 8, needs: { ribbon: 2, moon: 1 }, reward: 38, coins: 20 },
  { name: 'The lantern festival', deadline: 12, needs: { sun: 3, moon: 2 }, reward: 55, coins: 30 },
];
export const BED_COUNT = 16;
export const SEASON_DAYS = 12;
