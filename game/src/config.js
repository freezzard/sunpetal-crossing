// Sunpetal Crossing: shared constants, crop table, seasons and weather.
// One clear job: every number the rest of the game agrees on lives here.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const PLOT_COUNT = GRID_COLS * GRID_ROWS;
export const PLOT_SIZE = 104;
export const PLOT_GAP = 12;
export const GARDEN_X = 56;
export const GARDEN_Y = 140;
export const DAYS_PER_SEASON = 7;
export const SEASON_NAMES = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_COLORS = ['#7ec850', '#f2c14e', '#e07b39', '#7fb3d5'];
export const SEASON_SKIES = ['#aee7ff', '#ffe9a8', '#ffd9a0', '#cfe4f5'];
export const START_COINS = 40;
export const WATER_MAX = 3;
export const CLOCHE_COST = 6;
export const TOOL_NAMES = ['plant', 'water', 'harvest', 'cloche', 'shovel'];

// Crop table: days to ripe, seed price, base sell price, season that pays double.
export const CROPS = {
  sunpetal: { name: 'Sunpetal', color: '#ffd23f', stem: '#3f9e4d', days: 3, seed: 4, sell: 9, bonus: 'Summer', glyph: 'flower' },
  moonberry: { name: 'Moonberry', color: '#9b7ede', stem: '#5b8c5a', days: 4, seed: 6, sell: 13, bonus: 'Autumn', glyph: 'berry' },
  embercarrot: { name: 'Ember Carrot', color: '#ff7a2f', stem: '#4c9a4c', days: 2, seed: 3, sell: 7, bonus: 'Spring', glyph: 'root' },
  frostmint: { name: 'Frostmint', color: '#5fd3c0', stem: '#3e8f7a', days: 3, seed: 5, sell: 11, bonus: 'Winter', glyph: 'herb' },
  goldcorn: { name: 'Goldcorn', color: '#f2b705', stem: '#6da34a', days: 5, seed: 8, sell: 18, bonus: 'Summer', glyph: 'corn' },
};

// Hybrids: two neighbours, harvested together, can drop a brand-new seed.
export const HYBRIDS = {
  duskbloom: { name: 'Duskbloom', color: '#e06ba8', stem: '#6a4a9e', days: 4, seed: 0, sell: 26, bonus: 'Autumn', glyph: 'flower', parents: ['sunpetal', 'moonberry'] },
  embermint: { name: 'Embermint', color: '#ff9a5c', stem: '#2f8f6a', days: 3, seed: 0, sell: 22, bonus: 'Winter', glyph: 'herb', parents: ['embercarrot', 'frostmint'] },
  honeycorn: { name: 'Honeycorn', color: '#ffb347', stem: '#8a9a3b', days: 5, seed: 0, sell: 30, bonus: 'Summer', glyph: 'corn', parents: ['sunpetal', 'goldcorn'] },
  frostberry: { name: 'Frostberry', color: '#b388ff', stem: '#4a7d8c', days: 4, seed: 0, sell: 28, bonus: 'Winter', glyph: 'berry', parents: ['moonberry', 'frostmint'] },
  emberpetal: { name: 'Emberpetal', color: '#ff6b6b', stem: '#9e4d3f', days: 3, seed: 0, sell: 24, bonus: 'Spring', glyph: 'flower', parents: ['sunpetal', 'embercarrot'] },
  mooncorn: { name: 'Mooncorn', color: '#d9c2ff', stem: '#7a9e4d', days: 5, seed: 0, sell: 32, bonus: 'Autumn', glyph: 'corn', parents: ['moonberry', 'goldcorn'] },
};

export const CROP_ORDER = ['sunpetal', 'moonberry', 'embercarrot', 'frostmint', 'goldcorn'];
export const HYBRID_ORDER = ['duskbloom', 'embermint', 'honeycorn', 'frostberry', 'emberpetal', 'mooncorn'];
export const WEATHER_KINDS = ['sunny', 'cloudy', 'rain', 'frost'];
export const WEATHER_LABELS = { sunny: 'Sunny', cloudy: 'Cloudy', rain: 'Rain', frost: 'Frost' };
export const TOOL_LABELS = { plant: 'Plant', water: 'Water', harvest: 'Harvest', cloche: 'Cloche', shovel: 'Clear' };
export const MARKET_DAY = 7;
