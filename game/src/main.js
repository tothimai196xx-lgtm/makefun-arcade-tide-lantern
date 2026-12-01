// Tide Lantern — boot and the frame loop. Title, play and game over all run
// through the same world and the same renderer; ?shot=start|play|wave|end
// jumps straight to a staged scene for screenshots.

import { VIEW } from './config.js';
import { LanternAudio } from './audio.js';
import { LanternInput } from './input.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';
import { LanternWorld, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

const world = new LanternWorld();
const input = new LanternInput(canvas);
input.attachKeyUp();
const audio = new LanternAudio();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let frozen = false;
if (shot) {
  stageShot(shot, world);
  frozen = true;
}

let last = performance.now();
let time = 0;

function describe(state) {
  if (state.screen === SCREEN_TITLE) return 'Tide Lantern. Press Enter to begin.';
  if (state.screen === SCREEN_OVER) {
    return `Game over. Final score ${state.score}. ${state.deathCause} Press Enter to play again.`;
  }
  return `Score ${state.score}. Tide ${state.tide} of 12. ${state.lives} lives. Chain ${state.chain}.`;
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;
  const state = world.state;

  if (!frozen) {
    if (input.takeConfirm()) {
      if (state.screen === SCREEN_TITLE) {
        audio.ensure();
        audio.startMusic();
        world.start();
      } else if (state.screen === SCREEN_OVER) {
        world.reset();
        audio.startMusic();
        world.start();
      }
    }
    if (state.screen === SCREEN_PLAY) {
      const move = input.moveDirection(state.keeperX + 46);
      world.step(dt, move, input.takePulse());
      for (const event of world.events) {
        if (event === 'catch') audio.catchPluck(state.chain);
        else if (event === 'wispHit') audio.wispHit();
        else if (event === 'pulse') audio.pulseShimmer();
        else if (event === 'tide') audio.tideClear();
        else if (event === 'over' || event === 'win') audio.gameOver(state.won);
      }
      world.events.length = 0;
    } else {
      input.takePulse();
    }
  }

  drawGame(ctx, state, time);
  const text = describe(state);
  if (status.textContent !== text) status.textContent = text;
  requestAnimationFrame(frame);
}

window.addEventListener('resize', fitCanvas);
fitCanvas();
requestAnimationFrame(frame);
