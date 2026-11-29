// main.js — boots Wok Wars: game loop, round flow, and the debug hooks
// the screenshot script uses (window.WOKWARS). No network, no libraries.

import { makeFighterDefs } from './fighters.js';
import { createInput, readPlayerIntent, KEYS_P1, KEYS_P2 } from './input.js';
import { createAudio } from './audio.js';
import { createMatch, startMatch, updateMatch, GROUND_Y } from './combat.js';
import { render } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput();
input.attach(canvas);
const audio = createAudio();
const defs = makeFighterDefs();
const match = createMatch(defs);
match.fighters = [
  { def: defs[0], x: 380, y: 0, vx: 0, vy: 0, facing: 1, hp: 100, state: 'idle', stateT: 0, attack: null, attackHit: false, blocking: false, onGround: true, fireCooldown: 0, roundsWon: 0, walkPhase: 0, flash: 0, ko: false },
  { def: defs[1], x: 900, y: 0, vx: 0, vy: 0, facing: -1, hp: 100, state: 'idle', stateT: 0, attack: null, attackHit: false, blocking: false, onGround: true, fireCooldown: 0, roundsWon: 0, walkPhase: 0, flash: 0, ko: false },
];

let last = performance.now();
let elapsed = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  elapsed += dt;
  if (match.phase === 'title' && (input.anyPressed() || input.mouseJab)) {
    audio.unlock();
    startMatch(match);
  } else if (match.phase === 'matchEnd' && (input.wasPressed('Enter') || input.mouseJab)) {
    audio.unlock();
    startMatch(match);
  }
  if (match.phase === 'fight' || match.phase === 'intro' || match.phase === 'roundEnd') {
    const i1 = readPlayerIntent(input, KEYS_P1, 'p1');
    const i2 = readPlayerIntent(input, KEYS_P2, 'p2');
    updateMatch(match, [i1, i2], dt, audio);
    // play the sounds combat queued this frame, then clear the queue
    for (const name of match.sfx) {
      if (name === 'hit') audio.hit();
      else if (name === 'block') audio.block();
      else if (name === 'whoosh') audio.whoosh();
      else if (name === 'fire') audio.fire();
    }
    match.sfx.length = 0;
  } else {
    // drain edge presses so stale keys do not fire on start
    readPlayerIntent(input, KEYS_P1, 'p1');
    readPlayerIntent(input, KEYS_P2, 'p2');
  }
  render(ctx, match, elapsed);
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- debug / screenshot hooks (real game state, no fake frames) ----
window.WOKWARS = {
  match,
  start() { startMatch(match); },
  // Put both fighters mid-screen, mid-fight, healthy, for the cover shot.
  poseFight() {
    if (match.phase === 'title') startMatch(match);
    match.phase = 'fight'; match.phaseT = 0; match.banner = '';
    match.fighters[0].x = 520; match.fighters[0].hp = 82; match.fighters[0].state = 'walk';
    match.fighters[1].x = 760; match.fighters[1].hp = 74; match.fighters[1].state = 'walk';
  },
  // Stage a landed swing: P1 mid-swing, P2 flashing with sparks.
  poseHit() {
    this.poseFight();
    const m = match;
    m.fighters[0].x = 560; m.fighters[0].state = 'attack'; m.fighters[0].attack = 'swing'; m.fighters[0].stateT = 0.22;
    m.fighters[1].x = 700; m.fighters[1].hp = 58; m.fighters[1].flash = 12; m.fighters[1].state = 'hit'; m.fighters[1].stateT = 0.1;
    m.hitStop = 0;
    // sparks drawn via the particles list directly
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2, s = 150 + Math.random() * 320;
      m.particles.push({ x: 690, y: GROUND_Y - 110, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, life: 0.6, max: 0.6, color: i % 3 ? '#ffd23e' : '#ff8c1a', size: 5 + Math.random() * 5 });
    }
  },
  // End the round with P1 as winner for the KO / winner screen shot.
  poseKO() {
    this.poseFight();
    const m = match;
    m.fighters[1].hp = 0; m.fighters[1].ko = true; m.fighters[1].state = 'ko';
    m.fighters[0].roundsWon = 1;
    m.roundWinner = m.fighters[0];
    m.phase = 'roundEnd'; m.phaseT = 0.4; m.banner = 'K.O.!';
  },
  poseWinner() {
    this.poseKO();
    const m = match;
    m.fighters[0].roundsWon = 2;
    m.winner = m.fighters[0];
    m.phase = 'matchEnd'; m.phaseT = 0.2;
  },
  state() {
    return {
      phase: match.phase,
      round: match.round,
      timer: match.timer,
      p1: { hp: match.fighters[0].hp, x: Math.round(match.fighters[0].x), state: match.fighters[0].state },
      p2: { hp: match.fighters[1].hp, x: Math.round(match.fighters[1].x), state: match.fighters[1].state },
    };
  },
};
