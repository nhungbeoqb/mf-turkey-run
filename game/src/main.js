// main.js — Gobble Dash: the game loop, the state machine, scoring and stages.
// Pip the turkey escapes Farmer Huck across Farmyard → Barn → Kitchen.
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { STAGES, BOUNDS } from './stages.js';
import { drawBackground, drawWalls, drawCorn, drawExit, drawParticles } from './render.js';
import {
  drawHud, drawTitle, drawHowTo, drawStageSelect, drawPaused,
  drawStageClear, drawCaught, drawWin, drawToast, inRect,
} from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input(canvas);
const sound = new SoundBank();

const BEST_KEY = 'gobbleDashBest';
const UNLOCKED_KEY = 'gobbleDashUnlocked';

function loadBest() { try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; } }
function loadUnlocked() { try { return Math.max(1, Math.min(3, Number(localStorage.getItem(UNLOCKED_KEY)) || 1)); } catch { return 1; } }
function saveBest(v) { try { localStorage.setItem(BEST_KEY, String(v)); } catch { /* ignore */ } }
function saveUnlocked(v) { try { localStorage.setItem(UNLOCKED_KEY, String(v)); } catch { /* ignore */ } }

const game = {
  state: 'title', // title | howto | select | playing | paused | stageclear | caught | win
  stageIndex: 0,
  stage: STAGES[0],
  turkey: new Turkey(90, 500),
  farmer: new Farmer(860, 130, 165),
  corn: [],
  hazards: null,
  score: 0,
  best: loadBest(),
  unlocked: loadUnlocked(),
  cornEaten: 0,
  totalDistance: 0,
  stageBonus: 0,
  combo: 0, // corn chained quickly multiplies the points
  comboTimer: 0,
  particles: [], // dash dust puffs
  toast: '',
  toastTime: 0,
  time: 0,
  stageTime: 0,
};

function spawnDust(x, y, n, color) {
  for (let i = 0; i < n; i++) {
    game.particles.push({
      x: x + (Math.random() - 0.5) * 24,
      y: y + (Math.random() - 0.5) * 16,
      vx: (Math.random() - 0.5) * 40,
      vy: -10 - Math.random() * 25,
      size: 4 + Math.random() * 5,
      life: 0.5, maxLife: 0.5,
      color,
    });
  }
}

function startStage(index) {
  game.stageIndex = index;
  game.stage = STAGES[index];
  const s = game.stage;
  game.turkey.reset(s.spawn.x, s.spawn.y);
  game.farmer.reset(s.farmerSpawn.x, s.farmerSpawn.y, s.farmerSpeed);
  game.corn = s.corn.map((c) => ({ ...c, eaten: false }));
  game.hazards = s.makeHazards();
  game.stageTime = 0;
  game.toast = `${s.name} — ${s.subtitle}`;
  game.toastTime = 2.6;
  game.state = 'playing';
  sound.ensure();
  sound.startMusic();
}

function startRun(stageIndex) {
  game.score = 0;
  game.cornEaten = 0;
  game.totalDistance = 0;
  game.combo = 0;
  game.comboTimer = 0;
  game.particles = [];
  game.turkey.lives = 3;
  game.turkey.distance = 0;
  startStage(stageIndex);
}

function endRun(win) {
  if (game.score > game.best) {
    game.best = game.score;
    saveBest(game.best);
  }
  if (win) {
    game.state = 'win';
    sound.stopMusic();
    sound.escapeFanfare();
  } else {
    game.state = 'caught';
    sound.stopMusic();
    sound.caughtSting();
  }
}

function showToast(text, seconds = 1.6) {
  game.toast = text;
  game.toastTime = seconds;
}

function hurtTurkey(reason) {
  if (game.turkey.invuln > 0) return;
  if (game.turkey.hurt()) {
    sound.hurt();
    showToast(reason, 1.4);
    if (game.turkey.lives <= 0) {
      game.totalDistance += game.turkey.distance;
      endRun(false);
    } else {
      // Stumble back to the stage entrance, Huck loses the trail.
      game.turkey.reset(game.stage.spawn.x, game.stage.spawn.y);
      game.farmer.reset(game.stage.farmerSpawn.x, game.stage.farmerSpawn.y, game.stage.farmerSpeed);
    }
  }
}

function updatePlaying(dt) {
  const s = game.stage;
  game.time += dt;
  game.stageTime += dt;
  if (game.toastTime > 0) game.toastTime -= dt;

  // Movement + dash (keyboard or mouse click = dash toward the click)
  const move = input.moveVector();
  for (const c of input.takeClicks()) {
    const dir = { x: c.x - game.turkey.x, y: c.y - game.turkey.y };
    if (game.turkey.tryDash(dir)) { sound.dash(); spawnDust(game.turkey.x, game.turkey.y + 14, 8, '#d9c9a8'); }
  }
  if (input.wasPressed(' ') || input.wasPressed('spacebar')) {
    if (game.turkey.tryDash(move)) { sound.dash(); spawnDust(game.turkey.x, game.turkey.y + 14, 8, '#d9c9a8'); }
  }
  game.turkey.update(dt, move, BOUNDS, s.walls);

  // Farmer AI
  const prevFarmerState = game.farmer.state;
  game.farmer.update(dt, game.turkey, s.walls, BOUNDS, s.exit, s.sight);
  if (game.farmer.state === 'chase' && prevFarmerState !== 'chase') sound.spotted();

  // Hazards
  const h = game.hazards;
  for (const p of h.pumpkins) p.update(dt);
  for (const o of h.ovens) o.update(dt);
  for (const k of h.knives) k.update(dt);
  for (const p of h.pumpkins) if (p.hits(game.turkey)) hurtTurkey('Squashed by a pumpkin!');
  for (const pf of h.pitchforks) if (pf.hits(game.turkey)) hurtTurkey('Ouch — a pitchfork!');
  for (const o of h.ovens) if (o.hits(game.turkey)) hurtTurkey('The oven floor is HOT!');
  for (const k of h.knives) if (k.hits(game.turkey)) hurtTurkey('The carving knife got you!');

  // Caught by the farmer
  if (game.farmer.catches(game.turkey)) hurtTurkey('Farmer Huck caught you!');
  if (game.state !== 'playing') return;

  // Corn — chained quickly, the points multiply (x2, then x3)
  if (game.comboTimer > 0) game.comboTimer -= dt;
  else game.combo = 0;
  for (const c of game.corn) {
    if (!c.eaten && Math.hypot(c.x - game.turkey.x, c.y - game.turkey.y) < 34) {
      c.eaten = true;
      game.cornEaten++;
      game.combo = game.comboTimer > 0 ? game.combo + 1 : 1;
      game.comboTimer = 4;
      const mult = Math.min(game.combo, 3);
      game.score += 50 * mult;
      if (mult >= 2) showToast(`COMBO x${mult}!  +${50 * mult}`, 1.1);
      spawnDust(c.x, c.y, 6, '#f1c40f');
      sound.pickup();
    }
  }
  // Dust puffs drift and fade
  for (const p of game.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
  }
  game.particles = game.particles.filter((p) => p.life > 0);

  // Exit gate
  if (Math.hypot(s.exit.x - game.turkey.x, s.exit.y - game.turkey.y) < 44) {
    game.totalDistance += game.turkey.distance;
    game.stageBonus = 200 + game.turkey.lives * 100 + Math.max(0, 300 - Math.floor(game.stageTime) * 2);
    game.score += game.stageBonus;
    if (game.score > game.best) { game.best = game.score; saveBest(game.best); }
    const nextUnlocked = Math.min(3, game.stageIndex + 2);
    if (nextUnlocked > game.unlocked) { game.unlocked = nextUnlocked; saveUnlocked(game.unlocked); }
    sound.stageClear();
    if (game.stageIndex >= 2) {
      endRun(true);
    } else {
      game.state = 'stageclear';
    }
  }

  if (input.wasPressed('p') || input.wasPressed('escape')) game.state = 'paused';
  if (input.wasPressed('m')) sound.toggleMute();
}

function drawPlaying() {
  const s = game.stage;
  drawBackground(ctx, s, BOUNDS);
  drawWalls(ctx, s.walls, s);
  drawExit(ctx, s.exit, s.exitLabel, game.time, true);
  for (const c of game.corn) if (!c.eaten) drawCorn(ctx, c, game.time);
  const h = game.hazards;
  for (const p of h.pumpkins) p.draw(ctx);
  for (const pf of h.pitchforks) pf.draw(ctx);
  for (const o of h.ovens) o.draw(ctx);
  for (const k of h.knives) k.draw(ctx);
  game.farmer.draw(ctx);
  game.turkey.draw(ctx);
  drawParticles(ctx, game.particles);
  drawHud(ctx, game);
  if (game.toastTime > 0) drawToast(ctx, game.toast, Math.min(1, game.toastTime));
}

function handleClicks(screen) {
  for (const c of input.takeClicks()) {
    sound.ensure();
    sound.click();
    for (const [name, rect] of Object.entries(screen)) {
      if (rect && inRect(c, rect.x, rect.y, rect.w, rect.h)) return name;
    }
  }
  return null;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const mouse = input.mouse;

  if (game.state === 'title') {
    const screen = drawTitle(ctx, mouse, game.best);
    const hit = handleClicks(screen);
    if (hit === 'play') { game.state = 'select'; }
    else if (hit === 'how') game.state = 'howto';
    if (input.wasPressed('enter') || input.wasPressed(' ')) game.state = 'select';
  } else if (game.state === 'howto') {
    const screen = drawHowTo(ctx, mouse);
    if (handleClicks(screen) === 'back' || input.wasPressed('escape')) game.state = 'title';
  } else if (game.state === 'select') {
    const screen = drawStageSelect(ctx, mouse, game.unlocked);
    const hit = handleClicks(screen);
    if (hit === 'back' || input.wasPressed('escape')) game.state = 'title';
    else if (hit && hit.startsWith('stage')) {
      const idx = Number(hit.slice(5));
      if (idx < game.unlocked) startRun(idx);
    }
  } else if (game.state === 'playing') {
    if (!game.frozen) updatePlaying(dt);
    if (game.state === 'playing') drawPlaying();
    else if (game.state === 'stageclear') drawPlaying();
  } else if (game.state === 'paused') {
    drawPlaying();
    const screen = drawPaused(ctx, mouse);
    if (handleClicks(screen) === 'resume' || input.wasPressed('p') || input.wasPressed('escape')) game.state = 'playing';
  } else if (game.state === 'stageclear') {
    drawPlaying();
    const screen = drawStageClear(ctx, mouse, game);
    if (handleClicks(screen) === 'next' || input.wasPressed('enter') || input.wasPressed(' ')) {
      startStage(game.stageIndex + 1);
    }
  } else if (game.state === 'caught') {
    const screen = drawCaught(ctx, mouse, game);
    if (handleClicks(screen) === 'again' || input.wasPressed('enter') || input.wasPressed(' ')) startRun(0);
  } else if (game.state === 'win') {
    const screen = drawWin(ctx, mouse, game);
    const hit = handleClicks(screen);
    if (hit === 'again' || input.wasPressed('enter')) startRun(0);
    else if (hit === 'menu') game.state = 'title';
  }

  input.endFrame();
  requestAnimationFrame(frame);
}

// --- Screenshot hooks: ?shot=title|play|kitchen|end -----------------------
// These render real states of the real game for the maker's screenshots.
function applyShotHook() {
  const q = new URLSearchParams(location.search);
  const shot = q.get('shot');
  if (!shot) return;
  if (shot === 'play') {
    startRun(0);
    // A lively mid-run scene: some corn eaten, farmer closing in.
    game.corn[0].eaten = true; game.corn[1].eaten = true;
    game.score = 250;
    game.turkey.x = 470; game.turkey.y = 330;
    game.farmer.x = 620; game.farmer.y = 300;
    game.farmer.state = 'chase';
    game.farmer.spottedFlash = 10;
    game.cornEaten = 2;
    game.turkey.distance = 87;
    game.frozen = true; // hold the scene still for the screenshot
  } else if (shot === 'kitchen') {
    startRun(2);
    game.score = 1450;
    game.cornEaten = 14;
    game.turkey.x = 430; game.turkey.y = 400;
    game.farmer.x = 560; game.farmer.y = 220;
    game.farmer.state = 'chase';
    game.farmer.spottedFlash = 10;
    game.turkey.distance = 312;
    game.turkey.lives = 2;
    // Knives mid-patrol so they read clearly
    game.hazards.knives[0].t = 0.55;
    game.hazards.knives[0].x = 480; game.hazards.knives[0].y = 140 + (540 - 140) * 0.55;
    game.hazards.knives[1].t = 0.4;
    game.hazards.knives[1].x = 160 + (860 - 160) * 0.4; game.hazards.knives[1].y = 300;
    game.frozen = true; // hold the scene still for the screenshot
  } else if (shot === 'end') {
    game.score = 2140;
    game.cornEaten = 24;
    game.totalDistance = 486;
    game.best = 2140;
    game.state = 'win';
    sound.ensure();
  }
  // Freeze the toast so screenshots are clean.
  game.toastTime = 0;
}

// Exposed for automated play-testing (and curious players): the live game object.
window.__gobbleDash = game;

applyShotHook();
requestAnimationFrame(frame);
