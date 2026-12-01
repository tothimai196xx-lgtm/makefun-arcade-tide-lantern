// Tide Lantern — the world: keeper, falling lanterns, storm-wisps, tides,
// the Lantern Chain combo, lives and the two ways a run ends.
//
// One rule in ten seconds: move under a falling lantern to catch it.
// The depth is the chain: every lantern caught in a row multiplies the next
// one, a lantern that drowns breaks it, and a wisp either costs a life or
// is banished by your pulse for points.

import { KEEPER, LIVES, SCORE, TIDES, TIDE_SECONDS, VIEW, tideTable } from './config.js';
import { mulberry32, range } from './rng.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const CAUSE_WISP = 'wisp';
export const CAUSE_DROWNED = 'drowned';

export function freshState(seed) {
  return {
    screen: SCREEN_TITLE,
    score: 0,
    best: 0,
    lives: LIVES,
    tide: 1,
    tideTime: 0,
    chain: 0,
    chainBest: 0,
    lanternsCaught: 0,
    wispsBanished: 0,
    keeperX: VIEW.width / 2 - KEEPER.width / 2,
    keeperVX: 0,
    pulseCooldown: 0,
    pulseFlash: 0,
    items: [],
    spawnTimer: 0.4,
    banner: '',
    bannerTime: 0,
    deathCause: '',
    deathHint: '',
    won: false,
    elapsed: 0,
    rng: mulberry32(seed ?? ((Math.random() * 1e9) | 0)),
    over: false,
  };
}

export class LanternWorld {
  constructor(seed) {
    this.state = freshState(seed);
    this.events = [];
  }

  reset(seed) {
    this.state = freshState(seed);
    this.events = [];
  }

  start() {
    const s = this.state;
    s.screen = SCREEN_PLAY;
    s.banner = 'TIDE 1 — light the lanterns, dodge the wisps!';
    s.bannerTime = 3;
    this.events.push('start');
  }

  chainMultiplier() {
    return Math.min(SCORE.maxChain, 1 + Math.floor(this.state.chain / 3));
  }

  spawnItem() {
    const s = this.state;
    const table = tideTable(s.tide);
    const isWisp = s.rng() < table.wispChance;
    const x = range(s.rng, 60, VIEW.width - 60);
    if (isWisp) {
      s.items.push({
        kind: 'wisp',
        x,
        y: -40,
        speed: range(s.rng, table.wispSpeed * 0.8, table.wispSpeed * 1.3),
        drift: range(s.rng, -28, 28),
        radius: 24,
        phase: s.rng() * Math.PI * 2,
        active: true,
      });
    } else {
      s.items.push({
        kind: 'lantern',
        x,
        y: -36,
        speed: range(s.rng, table.fallSpeed * 0.85, table.fallSpeed * 1.25),
        drift: range(s.rng, -12, 12),
        radius: 20,
        phase: s.rng() * Math.PI * 2,
        active: true,
      });
    }
  }

  // The Lantern Pulse: a ring of light that banishes every wisp near the
  // keeper. It costs nothing but a short cooldown, so the skill is timing.
  pulse() {
    const s = this.state;
    if (s.screen !== SCREEN_PLAY || s.pulseCooldown > 0) return 0;
    s.pulseCooldown = KEEPER.pulseCooldown;
    s.pulseFlash = 0.35;
    let banished = 0;
    const cx = s.keeperX + KEEPER.width / 2;
    const cy = KEEPER.y - 6;
    for (const item of s.items) {
      if (!item.active || item.kind !== 'wisp') continue;
      const dx = item.x - cx;
      const dy = item.y - cy;
      if (dx * dx + dy * dy < KEEPER.pulseRadius * KEEPER.pulseRadius) {
        item.active = false;
        banished += 1;
      }
    }
    if (banished > 0) {
      s.wispsBanished += banished;
      s.score += SCORE.wispBanish * banished;
      this.events.push('pulse');
    }
    return banished;
  }

  loseLife(cause) {
    const s = this.state;
    s.lives -= 1;
    s.chain = 0;
    if (cause === CAUSE_WISP) {
      s.deathCause = 'A storm-wisp snuffed your lantern!';
      s.deathHint = 'Pulse (Space / click) when a wisp closes in — or step aside.';
      this.events.push('wispHit');
    } else {
      s.deathCause = 'A lantern drowned in the dark water.';
      s.deathHint = 'Chase the gold glow first — a drowned lantern breaks your chain.';
      this.events.push('drowned');
    }
    s.banner = s.deathCause;
    s.bannerTime = 2.6;
    if (s.lives <= 0) this.endRun(false);
  }

  endRun(won) {
    const s = this.state;
    s.won = won;
    s.over = true;
    s.screen = SCREEN_OVER;
    s.banner = '';
    s.bannerTime = 0;
    if (won) {
      s.deathCause = 'All twelve tides weathered — the market shines!';
      s.deathHint = 'The night market is safe until the next storm.';
    }
    s.best = Math.max(s.best, s.score);
    this.events.push(won ? 'win' : 'over');
  }

  nextTide() {
    const s = this.state;
    s.score += SCORE.tideBonus * s.tide;
    s.tide += 1;
    s.tideTime = 0;
    s.items = s.items.filter((item) => item.kind === 'wisp');
    s.banner = `TIDE ${s.tide} — the storm thickens!`;
    s.bannerTime = 2.6;
    this.events.push('tide');
    if (s.tide > TIDES) this.endRun(true);
  }

  step(dt, move, wantPulse) {
    const s = this.state;
    if (s.screen !== SCREEN_PLAY) return;
    s.elapsed += dt;
    s.tideTime += dt;
    if (s.bannerTime > 0) s.bannerTime -= dt;
    if (s.pulseCooldown > 0) s.pulseCooldown -= dt;
    if (s.pulseFlash > 0) s.pulseFlash -= dt;
    if (wantPulse) this.pulse();

    // Keeper glides; the velocity eases so the controls answer in one frame
    // but never feel twitchy.
    const target = move * KEEPER.speed;
    s.keeperVX += (target - s.keeperVX) * Math.min(1, dt * 14);
    s.keeperX = Math.max(8, Math.min(VIEW.width - KEEPER.width - 8, s.keeperX + s.keeperVX * dt));

    // Spawn the tide's weather.
    const table = tideTable(s.tide);
    s.spawnTimer -= dt;
    if (s.spawnTimer <= 0) {
      this.spawnItem();
      s.spawnTimer = table.spawnGap * range(s.rng, 0.7, 1.3);
    }

    const kx0 = s.keeperX;
    const kx1 = s.keeperX + KEEPER.width;
    const ky = KEEPER.y;
    for (const item of s.items) {
      if (!item.active) continue;
      item.phase += dt * 3;
      item.y += item.speed * dt;
      item.x += (item.drift + Math.sin(item.phase) * 22) * dt;
      if (item.x < 30) item.x = 30;
      if (item.x > VIEW.width - 30) item.x = VIEW.width - 30;

      const nearKeeper = item.y + item.radius > ky - 14 && item.y - item.radius < ky + KEEPER.height;
      const overlapsX = item.x + item.radius > kx0 && item.x - item.radius < kx1;
      if (nearKeeper && overlapsX) {
        item.active = false;
        if (item.kind === 'lantern') {
          s.chain += 1;
          s.chainBest = Math.max(s.chainBest, s.chain);
          s.lanternsCaught += 1;
          s.score += SCORE.lantern * this.chainMultiplier();
          this.events.push('catch');
        } else {
          this.loseLife(CAUSE_WISP);
          if (s.over) return;
        }
        continue;
      }
      // A lantern that reaches the water drowns: no points, chain broken.
      if (item.y > VIEW.height - 58) {
        item.active = false;
        if (item.kind === 'lantern') {
          if (s.chain >= 3) {
            s.banner = 'A lantern drowned — chain broken!';
            s.bannerTime = 2;
          }
          s.chain = 0;
          this.events.push('drowned');
        }
      }
    }
    s.items = s.items.filter((item) => item.active);

    if (s.tideTime >= TIDE_SECONDS) this.nextTide();
  }
}
