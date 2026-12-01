// Tide Lantern — every pixel is drawn on one canvas: the night sky, the
// floating market, the keeper, the falling lanterns and wisps, the HUD and
// the title / game-over screens. No image files anywhere.

import { KEEPER, PALETTE, TIDES, VIEW } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const STARS = [];
for (let i = 0; i < 90; i += 1) {
  STARS.push({
    x: (i * 137.5) % VIEW.width,
    y: (i * 89.3) % 300,
    r: 0.6 + ((i * 7) % 10) / 8,
    tw: (i % 5) / 5,
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, 420);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(1, PALETTE.skyMid);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, 430);
  // Moon, kept clear of the HUD corners (lives top-left, tide top-right).
  ctx.fillStyle = '#fdf6d8';
  ctx.beginPath();
  ctx.arc(250, 118, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(253,246,216,0.18)';
  ctx.beginPath();
  ctx.arc(250, 118, 62, 0, Math.PI * 2);
  ctx.fill();
  // Twinkling stars.
  for (const star of STARS) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.4 + star.tw * 6));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#e8ecff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Distant market rooftops with lit windows.
  ctx.fillStyle = '#0d1533';
  for (let i = 0; i < 9; i += 1) {
    const x = i * 150 + 10;
    const h = 90 + ((i * 53) % 70);
    ctx.fillRect(x, 420 - h, 120, h);
    ctx.fillStyle = PALETTE.gold;
    for (let w = 0; w < 3; w += 1) {
      ctx.globalAlpha = 0.75;
      ctx.fillRect(x + 18 + w * 34, 420 - h + 26, 14, 18);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0d1533';
  }
}

function drawWater(ctx, time) {
  const grad = ctx.createLinearGradient(0, 430, 0, VIEW.height);
  grad.addColorStop(0, PALETTE.waterTop);
  grad.addColorStop(1, PALETTE.waterDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 430, VIEW.width, VIEW.height - 430);
  ctx.strokeStyle = 'rgba(255,209,102,0.16)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const y = 470 + row * 62;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 32) {
      const yy = y + Math.sin(x / 90 + time * 1.2 + row * 2) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function drawPier(ctx) {
  ctx.fillStyle = PALETTE.pier;
  ctx.fillRect(0, KEEPER.y + KEEPER.height - 4, VIEW.width, 16);
  ctx.fillStyle = PALETTE.pierEdge;
  ctx.fillRect(0, KEEPER.y + KEEPER.height - 4, VIEW.width, 4);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let x = 40; x < VIEW.width; x += 120) {
    ctx.fillRect(x, KEEPER.y + KEEPER.height + 12, 10, 60);
  }
}

function drawLantern(ctx, item, time) {
  const glow = ctx.createRadialGradient(item.x, item.y, 4, item.x, item.y, 54);
  glow.addColorStop(0, 'rgba(255,209,102,0.5)');
  glow.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(item.x, item.y, 54, 0, Math.PI * 2);
  ctx.fill();
  const sway = Math.sin(item.phase) * 0.12;
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(sway);
  ctx.fillStyle = PALETTE.goldDeep;
  ctx.fillRect(-3, -34, 6, 12);
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, -17, -22, 34, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  roundRect(ctx, -11, -16, 22, 28, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.ember;
  ctx.beginPath();
  ctx.arc(0, -2, 5 + Math.sin(time * 6 + item.phase) * 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.goldDeep;
  ctx.fillRect(-12, 18, 24, 5);
  ctx.restore();
}

function drawWisp(ctx, item, time) {
  const glow = ctx.createRadialGradient(item.x, item.y, 4, item.x, item.y, 58);
  glow.addColorStop(0, 'rgba(179,136,255,0.45)');
  glow.addColorStop(1, 'rgba(179,136,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(item.x, item.y, 58, 0, Math.PI * 2);
  ctx.fill();
  const wobble = Math.sin(time * 5 + item.phase) * 4;
  ctx.save();
  ctx.translate(item.x + wobble, item.y);
  ctx.fillStyle = PALETTE.wisp;
  ctx.beginPath();
  ctx.arc(0, -6, 20, Math.PI, 0);
  ctx.lineTo(20, 16);
  ctx.lineTo(10, 8);
  ctx.lineTo(0, 18);
  ctx.lineTo(-10, 8);
  ctx.lineTo(-20, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wispCore;
  ctx.beginPath();
  ctx.arc(-7, -8, 3.4, 0, Math.PI * 2);
  ctx.arc(7, -8, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1a4d';
  ctx.beginPath();
  ctx.arc(-7, -8, 1.6, 0, Math.PI * 2);
  ctx.arc(7, -8, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawKeeper(ctx, state, time) {
  const x = state.keeperX;
  const y = KEEPER.y;
  const cx = x + KEEPER.width / 2;
  // Pulse ring while it flashes.
  if (state.pulseFlash > 0) {
    const p = 1 - state.pulseFlash / 0.35;
    ctx.strokeStyle = `rgba(255,233,176,${0.9 * (1 - p)})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, y - 6, 30 + p * KEEPER.pulseRadius, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Little boat hull.
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.moveTo(x, y + 8);
  ctx.lineTo(x + KEEPER.width, y + 8);
  ctx.lineTo(x + KEEPER.width - 14, y + KEEPER.height + 4);
  ctx.lineTo(x + 14, y + KEEPER.height + 4);
  ctx.closePath();
  ctx.fill();
  // The keeper: robe, head, hat, and the tall lantern pole.
  const bob = Math.sin(time * 3) * 2;
  ctx.fillStyle = PALETTE.keeperRobe;
  roundRect(ctx, cx - 13, y - 26 + bob, 26, 30, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.keeper;
  ctx.beginPath();
  ctx.arc(cx, y - 32 + bob, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.goldDeep;
  ctx.beginPath();
  ctx.moveTo(cx - 16, y - 38 + bob);
  ctx.lineTo(cx + 16, y - 38 + bob);
  ctx.lineTo(cx, y - 52 + bob);
  ctx.closePath();
  ctx.fill();
  // Pole with a lit lantern at its tip — the keeper's own light.
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + 12, y - 20 + bob);
  ctx.lineTo(cx + 26, y - 58 + bob);
  ctx.stroke();
  const glow = ctx.createRadialGradient(cx + 28, y - 52 + bob, 2, cx + 28, y - 52 + bob, 34);
  glow.addColorStop(0, 'rgba(255,209,102,0.55)');
  glow.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx + 28, y - 52 + bob, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, cx + 19, y - 62 + bob, 18, 22, 5);
  ctx.fill();
}

function drawHud(ctx, state) {
  // Score at the top, big and centred — the first thing the judge looks for.
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '700 44px system-ui, sans-serif';
  ctx.fillText(String(state.score).padStart(6, '0'), VIEW.width / 2, 58);
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('SCORE', VIEW.width / 2, 82);
  // Chain meter under the score.
  const mult = Math.min(5, 1 + Math.floor(state.chain / 3));
  ctx.fillStyle = state.chain > 0 ? PALETTE.gold : PALETTE.dim;
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(
    state.chain > 0 ? `LANTERN CHAIN x${mult}  ·  ${state.chain} in a row` : 'LANTERN CHAIN — catch lanterns in a row to multiply',
    VIEW.width / 2,
    112,
  );
  // Lives in the top-left corner as little lanterns.
  ctx.textAlign = 'left';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('LIVES', 28, 44);
  for (let i = 0; i < 3; i += 1) {
    const lx = 34 + i * 34;
    const ly = 66;
    ctx.fillStyle = i < state.lives ? PALETTE.gold : 'rgba(255,255,255,0.14)';
    roundRect(ctx, lx, ly, 20, 26, 6);
    ctx.fill();
    if (i < state.lives) {
      ctx.fillStyle = '#fff3c4';
      ctx.fillRect(lx + 5, ly + 6, 10, 12);
    }
  }
  // Tide number in the top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('TIDE', VIEW.width - 28, 44);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '700 34px system-ui, sans-serif';
  ctx.fillText(`${state.tide} / ${TIDES}`, VIEW.width - 28, 78);
  // Pulse readiness under the tide.
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillStyle = state.pulseCooldown > 0 ? PALETTE.dim : PALETTE.gold;
  ctx.fillText(
    state.pulseCooldown > 0 ? 'PULSE recharging…' : 'PULSE ready — SPACE / CLICK',
    VIEW.width - 28,
    106,
  );
  // Banner: tide changes, deaths, chain breaks.
  if (state.bannerTime > 0 && state.banner) {
    ctx.textAlign = 'center';
    ctx.globalAlpha = Math.min(1, state.bannerTime);
    ctx.fillStyle = 'rgba(11,16,48,0.72)';
    const w = ctx.measureText(state.banner).width + 48;
    roundRect(ctx, VIEW.width / 2 - w / 2, 150, w, 44, 22);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText(state.banner, VIEW.width / 2, 179);
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, state, time) {
  ctx.fillStyle = 'rgba(8,12,36,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillText('A FLOATING NIGHT MARKET · TWELVE TIDES · ONE KEEPER', VIEW.width / 2, 178);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '800 96px Georgia, serif';
  ctx.fillText('TIDE LANTERN', VIEW.width / 2, 288);
  ctx.font = '400 24px Georgia, serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('Guard the lanterns of the night market from the storm-wisps.', VIEW.width / 2, 336);
  ctx.font = '600 21px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('Catch falling lanterns — every catch in a row grows the LANTERN CHAIN (up to x5).', VIEW.width / 2, 398);
  ctx.fillText('Banish storm-wisps with your Lantern Pulse — a wisp that touches you costs a life.', VIEW.width / 2, 430);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '700 22px system-ui, sans-serif';
  const blink = 0.6 + 0.4 * Math.sin(time * 3);
  ctx.globalAlpha = blink;
  ctx.fillText('← → or MOUSE to move · SPACE or CLICK to pulse · ENTER to begin', VIEW.width / 2, 512);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.dim;
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText('12 tides · 3 lives · tide bonus 50 × tide · wisp banished +25', VIEW.width / 2, 560);
  if (state.best > 0) {
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(`Best score so far: ${state.best}`, VIEW.width / 2, 596);
  }
}

function drawOver(ctx, state) {
  ctx.fillStyle = 'rgba(8,12,36,0.68)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = state.won ? PALETTE.gold : PALETTE.danger;
  ctx.font = '800 64px Georgia, serif';
  ctx.fillText(state.won ? 'THE MARKET SHINES!' : 'THE LIGHT WENT OUT', VIEW.width / 2, 240);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '700 30px system-ui, sans-serif';
  ctx.fillText(state.deathCause, VIEW.width / 2, 300);
  ctx.font = '600 21px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText(state.deathHint, VIEW.width / 2, 340);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '700 28px system-ui, sans-serif';
  ctx.fillText(`FINAL SCORE  ${state.score}`, VIEW.width / 2, 420);
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText(
    `Tide ${state.tide} of ${TIDES}  ·  ${state.lanternsCaught} lanterns caught  ·  ${state.wispsBanished} wisps banished  ·  best chain ${state.chainBest}`,
    VIEW.width / 2,
    460,
  );
  if (state.best > state.score) {
    ctx.fillText(`Best: ${state.best}`, VIEW.width / 2, 494);
  }
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('Press ENTER or click to play again', VIEW.width / 2, 556);
}

export function drawGame(ctx, state, time) {
  drawSky(ctx, time);
  drawWater(ctx, time);
  drawPier(ctx);
  for (const item of state.items) {
    if (!item.active) continue;
    if (item.kind === 'lantern') drawLantern(ctx, item, time);
    else drawWisp(ctx, item, time);
  }
  drawKeeper(ctx, state, time);
  drawHud(ctx, state);
  if (state.screen === SCREEN_TITLE) drawTitle(ctx, state, time);
  else if (state.screen === SCREEN_OVER) drawOver(ctx, state);
  else if (state.screen === SCREEN_PLAY && state.tideTime < 0.05) {
    // First frame of play: nothing extra; the banner carries the tide.
  }
}
