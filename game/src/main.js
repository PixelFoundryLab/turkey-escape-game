// Giblet's Great Escape: game loop, screens and input wiring.
// Screens: title -> play -> over (caught / escaped). A ?shot= query
// stages one deterministic scene for screenshots instead of playing.
import { FIELD, STEP } from './config.js';
import { makeWorld, stepWorld, resetWorld, worldSnapshot } from './world.js';
import { renderWorld } from './render.js';
import { drawHUD, drawTitleScreen, drawEndScreen, drawPaused, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './hud.js';
import { attachInput, moveAxis, consumeJump, jumpBuffered, clearJumpBuffer, INPUT } from './input.js';
import { resetFeedback } from './feedback.js';
import { ensureAudio, toggleMute, sfxGobble, sfxJump } from './audioSynth.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '7');

const world = makeWorld(seed);
let screen = SCREEN_TITLE;
let best = 0;
try {
  best = Number(window.localStorage.getItem('giblet-best') || '0');
} catch (e) {
  best = 0;
}
let lastTime = performance.now();
let acc = 0;
let paused = false;
let jumpWasDown = false;

function startGame() {
  ensureAudio();
  resetWorld(world, seed);
  resetFeedback();
  screen = SCREEN_PLAY;
  sfxGobble();
}

function backToTitle() {
  resetWorld(world, seed);
  resetFeedback();
  screen = SCREEN_TITLE;
}

function onAction(code) {
  ensureAudio();
  if (code === 'Enter') {
    if (screen === SCREEN_TITLE) startGame();
    else if (screen === SCREEN_OVER) startGame();
    return;
  }
  if (code === 'KeyR') {
    if (screen === SCREEN_OVER) startGame();
    else if (screen === SCREEN_PLAY) startGame();
    return;
  }
  if (code === 'KeyP' && screen === SCREEN_PLAY) {
    paused = !paused;
    world.paused = paused;
    return;
  }
  if (code === 'KeyM') {
    toggleMute();
    return;
  }
  if (code === 'Escape' && screen === SCREEN_PLAY) {
    backToTitle();
  }
}

attachInput(window, onAction);
canvas.addEventListener('click', () => {
  ensureAudio();
  if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
});

function frame(now) {
  const realDt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  const input = {
    axis: screen === SCREEN_PLAY && !paused ? moveAxis() : 0,
    jump: false,
    hide: INPUT.down,
    dash: INPUT.dash,
  };
  if (screen === SCREEN_PLAY && !paused) {
    if (consumeJump(now / 1000)) input.jump = true;
    if (jumpBuffered(now / 1000) && world.turkey.onGround) {
      input.jump = true;
      clearJumpBuffer();
      sfxJump();
    }
  }
  acc += realDt;
  let guard = 0;
  while (acc >= STEP && guard < 8) {
    stepWorld(world, input, STEP);
    acc -= STEP;
    guard += 1;
    input.jump = false;
    input.dash = false;
  }
  if (world.over && screen === SCREEN_PLAY) {
    screen = SCREEN_OVER;
    const snap = worldSnapshot(world);
    if (snap.score > best) {
      best = snap.score;
      try { window.localStorage.setItem('giblet-best', String(best)); } catch (e) { /* private mode */ }
    }
  }
  renderWorld(ctx, world, world.time, realDt);
  if (screen === SCREEN_PLAY) drawHUD(ctx, world, world.time);
  else if (screen === SCREEN_TITLE) drawTitleScreen(ctx, world, world.time, best);
  else if (screen === SCREEN_OVER) drawEndScreen(ctx, world, world.time);
  if (paused && screen === SCREEN_PLAY) drawPaused(ctx);
  requestAnimationFrame(frame);
}

if (shotName) {
  // Screenshot mode: stage the scene, draw it once, signal readiness.
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  renderWorld(ctx, world, world.time, 0);
  if (screen === SCREEN_PLAY) drawHUD(ctx, world, world.time);
  else if (screen === SCREEN_TITLE) drawTitleScreen(ctx, world, world.time, best);
  else if (screen === SCREEN_OVER) drawEndScreen(ctx, world, world.time);
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}
