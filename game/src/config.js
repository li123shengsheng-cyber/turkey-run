// Gobble Dash — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** How far the turkey must run to escape Thanksgiving, in metres. */
export const WIN_DISTANCE = 800;

/** The three legs of the escape, each with its own look, speed and hazards. */
export const STAGES = [
  { name: 'THE FARMYARD', from: 0, speed: 380, spawnEvery: 1.15, hazards: ['fence', 'bale', 'pumpkin'] },
  { name: 'THE BARN', from: 300, speed: 440, spawnEvery: 0.95, hazards: ['fence', 'bale', 'pumpkin', 'knife'] },
  { name: 'THE KITCHEN', from: 550, speed: 500, spawnEvery: 0.8, hazards: ['oven', 'knife', 'pot', 'fence'] },
];

export const TURKEY = {
  x: 300,
  width: 56,
  standHeight: 64,
  slideHeight: 34,
  jumpSpeed: 1080,
  gravity: 2500,
  slideSeconds: 0.6,
  invulnerableSeconds: 1.2,
};

export const FARMER = {
  width: 64,
  height: 92,
  /** Gap (px) between the farmer's nose and the turkey's tail at the start. */
  startGap: 240,
  /** The biggest gap hiding or corn can buy. */
  maxGap: 260,
  /** How fast the farmer closes in, px per second, when the turkey just runs. */
  creep: 5,
  /** Gap lost on a stumble. */
  hitCost: 70,
  /** Gap bought back by a corn cob. */
  cornBonus: 18,
  /** Gap bought back by a slice of pie. */
  pieBonus: 8,
};

export const HIDE = {
  /** Seconds the turkey stays tucked in the haystack. */
  seconds: 2.4,
  /** Gap after the farmer runs past the haystack. */
  resetGap: 240,
};

/** Metres gained per pixel of world scrolled. */
export const METRES_PER_PIXEL = 1 / 42;

export const SCORE = { perMetre: 1, corn: 10, pie: 25 };

export const BEST_KEY = 'gobble-dash.best';

export const PALETTE = {
  skyTop: '#f7b733',
  skyMid: '#fcb69f',
  skyLow: '#ffe3c2',
  sun: '#fff3b0',
  hillFar: '#c98a4b',
  hillNear: '#a86a35',
  grass: '#7fae4c',
  grassDark: '#5d8a38',
  ground: '#8a5a33',
  barnWood: '#7c4a21',
  barnDark: '#5e3517',
  kitchenWall: '#f3e3c8',
  kitchenTile: '#e8cfa8',
  tileLine: '#cbb28a',
  turkeyBody: '#8a5230',
  turkeyDark: '#6e3f22',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c0392b'],
  turkeyHead: '#e8e0d0',
  turkeyWattle: '#e5534b',
  turkeyBeak: '#f2a541',
  farmerShirt: '#4a7ec2',
  farmerOveralls: '#3b5b8c',
  farmerHat: '#e8d44d',
  farmerSkin: '#f0c8a0',
  knifeBlade: '#dfe5ec',
  knifeHandle: '#5b3a1e',
  ovenBody: '#3f3f46',
  ovenGlow: '#ff7a1a',
  corn: '#f2c94c',
  pie: '#e07840',
  hay: '#e0b64f',
  hayDark: '#b98f2e',
  fence: '#9c6b3f',
  text: '#2b1d12',
  textLight: '#fff8ec',
  panel: 'rgba(43, 29, 18, 0.82)',
  danger: '#d8232a',
  safe: '#2e9e5b',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
