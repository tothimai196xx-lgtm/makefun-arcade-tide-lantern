// Tide Lantern — one floating night market, twelve tides, one keeper.
// All tuning lives here so the other files only read numbers, never invent them.

export const VIEW = { width: 1280, height: 800 };

// The night-market palette: deep indigo water and sky, warm lantern gold,
// storm-wisp violet, ember orange for danger. High contrast on purpose:
// the eye should always find the nearest threat first.
export const PALETTE = {
  skyTop: '#0b1030',
  skyMid: '#1b2350',
  waterTop: '#14224e',
  waterDeep: '#0a1230',
  pier: '#3a2a1c',
  pierEdge: '#6b4a2f',
  gold: '#ffd166',
  goldDeep: '#f4a259',
  ember: '#ff6b35',
  wisp: '#b388ff',
  wispCore: '#e9d5ff',
  keeper: '#ffe9b0',
  keeperRobe: '#2ec4b6',
  text: '#fff7e0',
  dim: '#9aa5d6',
  danger: '#ff5964',
};

export const KEEPER = {
  width: 92,
  height: 26,
  y: 668,
  speed: 560,
  pulseRadius: 170,
  pulseCooldown: 1.15,
};

// Twelve tides. Each tide is harder than the last: faster falls, more wisps,
// shorter gaps between spawns. Tide 12 is the storm surge.
export const TIDES = 12;
export const TIDE_SECONDS = 26;

export function tideTable(tide) {
  const t = Math.max(1, Math.min(TIDES, tide));
  return {
    fallSpeed: 120 + t * 16,
    wispSpeed: 78 + t * 11,
    spawnGap: Math.max(0.42, 1.05 - t * 0.055),
    wispChance: Math.min(0.52, 0.16 + t * 0.032),
    lanternGoal: 6 + t,
    wispQuota: 4 + t,
  };
}

// Scoring: a caught lantern is worth 10 times the chain multiplier.
// The chain multiplier grows with every lantern caught in a row and tops
// out at x5. Banishing a wisp is worth 25 flat and never breaks the chain.
export const SCORE = {
  lantern: 10,
  wispBanish: 25,
  tideBonus: 50,
  maxChain: 5,
};

export const LIVES = 3;

// Pentatonic ladder the music and the catch chimes both walk on.
export const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
