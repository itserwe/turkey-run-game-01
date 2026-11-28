// Gobble Dash — the great turkey escape: tuning numbers in one place.
// One logical field, 1280x720, drawn scaled to the window. The turkey runs right;
// the farmer chases from the left; 1500 m of farmyard, barn and kitchen to freedom.
export const FIELD = { width: 1280, height: 720, groundY: 618 };
export const STEP = 1 / 60;
export const BEST_KEY = 'gobble-dash-best';

// The turkey: a fixed lane near the left, a jump arc and a slide.
export const TURKEY = {
  x: 300,
  width: 74,
  height: 66,
  slideHeight: 38,
  jumpVelocity: 1050,
  gravity: 2600,
};

// The run: metres are pixels / 50. Speed grows with distance; 1500 m is freedom.
export const RUN = {
  startSpeed: 270,
  maxSpeed: 580,
  speedPerMetre: 0.16,
  escapeDistance: 1500,
  pixelsPerMetre: 50,
  lives: 3,
  invulnerableSeconds: 1.3,
};

// Stages: distance bands, their palette mood and their own hazards.
export const STAGES = [
  { name: 'Farmyard', from: 0, sky: ['#ff9a3d', '#ffd27d', '#ffe9b0'], hill: '#7d9b4a', far: '#5d7f3c' },
  { name: 'The Barn', from: 400, sky: ['#e2703a', '#f2a65e', '#f7cf8a'], hill: '#6d8a44', far: '#4f7034' },
  { name: 'The Kitchen', from: 900, sky: ['#8a4a2b', '#b06a3c', '#d99a5b'], hill: '#5a3a26', far: '#46301f' },
];

// Hazards: what they ask of the player, their size and how often they appear.
export const HAZARDS = {
  fence: { need: 'jump', w: 26, h: 74, weight: 3 },
  haybale: { need: 'jump', w: 86, h: 62, weight: 3 },
  pumpkin: { need: 'jump', w: 64, h: 44, weight: 2 },
  branch: { need: 'slide', w: 90, h: 34, weight: 2 },
  crate: { need: 'jump', w: 78, h: 78, weight: 2 },
  pitchfork: { need: 'jump', w: 30, h: 52, weight: 2 },
  swingknife: { need: 'slide', w: 40, h: 96, weight: 2 },
  oven: { need: 'jump', w: 100, h: 84, weight: 3 },
  kniferack: { need: 'slide', w: 96, h: 40, weight: 2 },
  pot: { need: 'jump', w: 70, h: 52, weight: 2 },
};

// Which hazards each stage throws, in order of menace.
export const STAGE_HAZARDS = {
  Farmyard: ['fence', 'haybale', 'pumpkin', 'branch'],
  'The Barn': ['crate', 'pitchfork', 'haybale', 'swingknife', 'fence'],
  'The Kitchen': ['oven', 'kniferack', 'pot', 'pitchfork', 'swingknife'],
};

// Pickups: corn is the staple, pie is a feast, a golden egg mends a heart.
export const PICKUPS = {
  corn: { score: 10, w: 30, h: 44 },
  pie: { score: 50, w: 40, h: 34 },
  egg: { score: 25, w: 34, h: 42 },
};

// Screens the game moves between.
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';
