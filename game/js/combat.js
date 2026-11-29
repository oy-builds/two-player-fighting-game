// combat.js — the fight simulation: movement, attacks, hit resolution,
// projectiles, hit-stop, particles and round flow. Pure game logic, no drawing.

import { MOVE_DEFS } from './fighters.js';

export const GROUND_Y = 600;
export const ARENA = { left: 90, right: 1190 };
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;

export function createMatch(defs) {
  return {
    phase: 'title', // title | intro | fight | roundEnd | matchEnd
    phaseT: 0,
    round: 1,
    timer: ROUND_TIME,
    timerAcc: 0,
    hitStop: 0,
    shake: 0,
    banner: '',
    winner: null,
    roundWinner: null,
    projectiles: [],
    particles: [],
    sfx: [], // sound names queued this frame ('hit', 'block', 'whoosh'); main.js plays them
    fighters: [],
    defs,
  };
}

export function startMatch(match) {
  match.round = 1;
  match.fighters[0].roundsWon = 0;
  match.fighters[1].roundsWon = 0;
  startRound(match);
}

export function startRound(match) {
  const [d1, d2] = match.defs;
  match.fighters = [
    { ...freshFighter(d1, 380, 1) },
    { ...freshFighter(d2, 900, -1) },
  ];
  match.fighters[0].roundsWon = match._w1 || 0;
  match.fighters[1].roundsWon = match._w2 || 0;
  match.timer = ROUND_TIME;
  match.timerAcc = 0;
  match.projectiles = [];
  match.particles = [];
  match.phase = 'intro';
  match.phaseT = 0;
  match.banner = `ROUND ${match.round}`;
  match.roundWinner = null;
  match.winner = null;
}

function freshFighter(def, x, facing) {
  return {
    def, x, y: 0, vx: 0, vy: 0, facing,
    hp: def.hp, state: 'idle', stateT: 0, attack: null, attackHit: false,
    blocking: false, onGround: true, fireCooldown: 0, roundsWon: 0,
    walkPhase: 0, flash: 0, ko: false,
  };
}

export function beginAttack(f, kind) {
  const def = MOVE_DEFS[kind];
  if (kind === 'fire' && f.fireCooldown > 0) return false;
  f.attack = kind;
  f.state = 'attack';
  f.stateT = 0;
  f.attackHit = false;
  if (kind === 'fire') f.fireCooldown = def.cooldown;
  return true;
}

function attackFrameCount(kind) {
  const d = MOVE_DEFS[kind];
  return d.startup + d.active + d.recovery;
}

function applyHit(match, attacker, defender, def) {
  const blocked = defender.blocking && defender.onGround && defender.facing === -attacker.facing;
  match.sfx.push(blocked ? 'block' : 'hit');
  const dmg = blocked ? 1 : def.damage;
  defender.hp = Math.max(0, defender.hp - dmg);
  defender.flash = 6;
  defender.vx = attacker.facing * def.knock;
  if (!blocked) {
    defender.state = 'hit';
    defender.stateT = 0;
  }
  match.hitStop = def.hitStop / 1000;
  match.shake = blocked ? 3 : 7;
  spawnSparks(match, defender.x + defender.facing * -20, GROUND_Y - defender.def.height * 0.6, blocked ? '#9fd8ff' : '#ffd23e', blocked ? 6 : 14);
  if (defender.hp <= 0) {
    defender.ko = true;
    defender.state = 'ko';
    endRound(match, attacker);
  }
  return blocked;
}

export function spawnSparks(match, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 120 + Math.random() * 320;
    match.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 120, life: 0.35 + Math.random() * 0.25, max: 0.6, color, size: 3 + Math.random() * 5 });
  }
}

function resolveAttack(match, attacker, defender) {
  const kind = attacker.attack;
  const def = MOVE_DEFS[kind];
  const elapsed = attacker.stateT * 60;
  if (elapsed < def.startup || elapsed > def.startup + def.active) return;
  if (attacker.attackHit) return;
  if (kind === 'fire') {
    if (!attacker.attackHit) {
      attacker.attackHit = true;
      match.projectiles.push({ x: attacker.x + attacker.facing * 60, y: GROUND_Y - 110, vx: attacker.facing * 620, owner: attacker, life: 1.1, r: 16 });
    }
    return;
  }
  const reach = attacker.x + attacker.facing * (attacker.def.width / 2 + def.range);
  const front = defender.x - defender.facing * (defender.def.width / 2);
  const inRange = attacker.facing === 1 ? reach >= front : reach <= front;
  const close = Math.abs(defender.x - attacker.x) < attacker.def.width / 2 + defender.def.width / 2 + def.range;
  const vertical = Math.abs(defender.y - attacker.y) < 120;
  if ((inRange || close) && vertical) {
    attacker.attackHit = true;
    applyHit(match, attacker, defender, def);
  }
}

function stepFighter(match, f, foe, intent, dt) {
  f.stateT += dt;
  if (f.flash > 0) f.flash--;
  if (f.fireCooldown > 0) f.fireCooldown -= dt * 60;
  if (f.ko) { f.vx *= 0.9; f.x += f.vx * dt; return; }
  if (f.state === 'hit') {
    if (f.stateT > 0.28) { f.state = 'idle'; f.stateT = 0; }
  } else if (f.state === 'attack') {
    const total = attackFrameCount(f.attack) / 60;
    resolveAttack(match, f, foe);
    if (f.stateT >= total) { f.state = 'idle'; f.stateT = 0; f.attack = null; }
  } else {
    // free to act
    const speed = f.def.speed;
    let move = 0;
    if (intent.left) move -= 1;
    if (intent.right) move += 1;
    if (move !== 0) {
      f.facing = move;
      f.vx = move * speed;
      f.state = 'walk';
      f.walkPhase += dt * 12;
    } else {
      f.vx = 0;
      f.state = 'idle';
    }
    f.blocking = intent.block && f.onGround;
    if (f.blocking) f.state = 'block';
    if (intent.jump && f.onGround) { f.vy = -f.def.jump; f.onGround = false; f.state = 'jump'; }
    if (intent.jab && beginAttack(f, 'jab')) match.sfx.push('whoosh');
    else if (intent.swing && beginAttack(f, 'swing')) match.sfx.push('whoosh');
    else if (intent.fire && beginAttack(f, 'fire')) match.sfx.push('fire');
  }
  // gravity + integrate
  if (!f.onGround) f.vy += 2100 * dt;
  f.x += f.vx * dt;
  f.y += f.vy * dt;
  if (f.y >= 0) { f.y = 0; f.vy = 0; f.onGround = true; if (f.state === 'jump') { f.state = 'idle'; f.stateT = 0; } }
  f.x = Math.max(ARENA.left, Math.min(ARENA.right, f.x));
  // face the opponent when idle/walking
  if (f.state === 'idle' || f.state === 'walk') f.facing = foe.x >= f.x ? 1 : -1;
  // body push-apart
  const minGap = (f.def.width + foe.def.width) / 2 + 6;
  const dx = foe.x - f.x;
  if (Math.abs(dx) < minGap && Math.abs(f.y - foe.y) < 100) {
    const push = (minGap - Math.abs(dx)) / 2 * Math.sign(dx || 1);
    f.x -= push; foe.x += push;
  }
}

function stepProjectiles(match, dt) {
  for (const p of match.projectiles) {
    p.x += p.vx * dt;
    p.life -= dt;
    const foe = match.fighters.find((f) => f !== p.owner);
    if (foe && !foe.ko && Math.abs(p.x - foe.x) < foe.def.width / 2 + p.r && Math.abs((GROUND_Y - 110) - (GROUND_Y + foe.y - foe.def.height * 0.6)) < 90) {
      p.life = 0;
      applyHit(match, p.owner, foe, MOVE_DEFS.fire);
    }
  }
  match.projectiles = match.projectiles.filter((p) => p.life > 0 && p.x > 40 && p.x < 1240);
}

function stepParticles(match, dt) {
  for (const p of match.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; p.life -= dt;
  }
  match.particles = match.particles.filter((p) => p.life > 0);
}

export function endRound(match, winner) {
  if (match.phase !== 'fight') return;
  match.roundWinner = winner;
  match.phase = 'roundEnd';
  match.phaseT = 0;
  match.banner = 'K.O.!';
  winner.roundsWon += 1;
  match._w1 = match.fighters[0].roundsWon;
  match._w2 = match.fighters[1].roundsWon;
  match.shake = 10;
}

export function updateMatch(match, intents, dt, audio) {
  match.phaseT += dt;
  if (match.hitStop > 0) { match.hitStop -= dt; stepParticles(match, dt); return; }
  if (match.shake > 0) match.shake = Math.max(0, match.shake - dt * 30);
  stepParticles(match, dt);
  if (match.phase === 'intro') {
    if (match.phaseT > 0.9) { match.banner = 'FIGHT!'; }
    if (match.phaseT > 1.5) { match.phase = 'fight'; match.phaseT = 0; audio?.bell(); }
    return;
  }
  if (match.phase === 'roundEnd') {
    if (match.phaseT > 1.8) {
      if (match.roundWinner.roundsWon >= ROUNDS_TO_WIN) {
        match.winner = match.roundWinner;
        match.phase = 'matchEnd';
        match.phaseT = 0;
        audio?.ko();
      } else {
        match.round += 1;
        startRound(match);
      }
    }
    return;
  }
  if (match.phase !== 'fight') return;
  // timer
  match.timerAcc += dt;
  if (match.timerAcc >= 1) {
    match.timerAcc -= 1;
    match.timer -= 1;
    if (match.timer <= 0) {
      const [a, b] = match.fighters;
      const w = a.hp === b.hp ? (a.x < b.x ? a : b) : (a.hp > b.hp ? a : b);
      const loser = w === a ? b : a;
      loser.hp = 0; loser.ko = true; loser.state = 'ko';
      endRound(match, w);
      return;
    }
  }
  const [f1, f2] = match.fighters;
  stepFighter(match, f1, f2, intents[0], dt);
  stepFighter(match, f2, f1, intents[1], dt);
  stepProjectiles(match, dt);
}
