// render.js — draws the night-market stage, both cooks, HUD and banners
// on a 1280x720 canvas. All art is vector shapes drawn in code; no images.

import { GROUND_Y } from './combat.js';

const W = 1280, H = 720;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawStage(ctx, t) {
  // dusk sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#2b1055'); sky.addColorStop(0.55, '#7b2d5e'); sky.addColorStop(1, '#ff7a3d');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // moon + stars (moon sits below the health bars, clear of the HUD)
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.arc(1080, 190, 38, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % 1200 + 40, y = (i * 97) % 220 + 20;
    ctx.fillRect(x, y, 2, 2);
  }
  // shophouse silhouettes
  ctx.fillStyle = '#1d0b33';
  const roofs = [60, 210, 900, 1060];
  for (const x of roofs) {
    ctx.fillRect(x, 300, 170, 300);
    ctx.beginPath(); ctx.moveTo(x - 12, 300); ctx.lineTo(x + 85, 240); ctx.lineTo(x + 182, 300); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd23e';
    for (let wy = 330; wy < 560; wy += 55) { ctx.fillRect(x + 24, wy, 34, 28); ctx.fillRect(x + 112, wy, 34, 28); }
    ctx.fillStyle = '#1d0b33';
  }
  // paper lanterns strung across
  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 140;
    const sway = Math.sin(t * 1.2 + i) * 6;
    const y = 150 + Math.sin(i * 0.9) * 26;
    ctx.strokeStyle = '#3a1c5c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 70, y - 40); ctx.lineTo(x + sway, y); ctx.stroke();
    const glow = ctx.createRadialGradient(x + sway, y + 22, 4, x + sway, y + 22, 46);
    glow.addColorStop(0, 'rgba(255,90,60,.55)'); glow.addColorStop(1, 'rgba(255,90,60,0)');
    ctx.fillStyle = glow; ctx.fillRect(x + sway - 46, y - 24, 92, 92);
    ctx.fillStyle = i % 2 ? '#ff5a3c' : '#ffb347';
    ctx.beginPath(); ctx.ellipse(x + sway, y + 22, 20, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe066'; ctx.fillRect(x + sway - 6, y - 6, 12, 6); ctx.fillRect(x + sway - 6, y + 42, 12, 6);
  }
  // stalls at the back
  drawStall(ctx, 120, '#c22e2e', 'SATE');
  drawStall(ctx, 1010, '#2e7dc2', 'BAKSO');
  // ground: wet cobbles
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, H);
  g.addColorStop(0, '#4a2b52'); g.addColorStop(1, '#241335');
  ctx.fillStyle = g; ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = 'rgba(255,210,62,.14)';
  for (let i = 0; i < 26; i++) ctx.fillRect((i * 97) % 1240 + 20, GROUND_Y + 14 + (i % 5) * 18, 60, 5);
  ctx.fillStyle = '#ff7a3d'; ctx.fillRect(0, GROUND_Y, W, 4);
}

function drawStall(ctx, x, color, label) {
  ctx.fillStyle = '#2a1540'; ctx.fillRect(x, 470, 150, 130);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x - 10, 470); ctx.lineTo(x + 75, 420); ctx.lineTo(x + 160, 470); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 26px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + 75, 462);
  ctx.fillStyle = 'rgba(255,210,62,.5)';
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 14 + i * 28, 520, 18, 18);
}

function drawFighter(ctx, f, t) {
  const d = f.def;
  const ground = GROUND_Y + f.y;
  const h = d.height;
  const w = d.width;
  const dir = f.facing;
  // KO: draw the cook flat on the cobbles, wok beside them — no standing body.
  if (f.ko) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath(); ctx.ellipse(f.x, GROUND_Y + 8, 52, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(f.x, GROUND_Y - 12);
    ctx.rotate(dir * 0.06);
    ctx.fillStyle = d.color;
    roundRect(ctx, -58, -16, 116, 30, 13); ctx.fill();
    ctx.fillStyle = d.skin;
    ctx.beginPath(); ctx.arc(-68, -6, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8ec';
    ctx.beginPath(); ctx.arc(-92, -2, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a3a44';
    ctx.beginPath(); ctx.arc(72, 2, 16, 0, Math.PI); ctx.fill();
    ctx.restore();
    return;
  }
  const bob = f.state === 'walk' ? Math.abs(Math.sin(f.walkPhase)) * 5 : Math.sin(t * 2 + f.x) * 2;
  const top = ground - h - bob;
  const cx = f.x;
  ctx.save();
  if (f.flash > 0) ctx.globalAlpha = 0.55;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(cx, GROUND_Y + 8, 44, 8, 0, 0, Math.PI * 2); ctx.fill();
  // legs
  ctx.fillStyle = '#2b2b3a';
  const step = f.state === 'walk' ? Math.sin(f.walkPhase) * 12 : 0;
  ctx.fillRect(cx - 16 + step, ground - 52, 14, 52);
  ctx.fillRect(cx + 2 - step, ground - 52, 14, 52);
  // apron body
  ctx.fillStyle = d.color;
  roundRect(ctx, cx - w / 2, top + 62, w, h - 108, 14); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(d.id === 'sari' ? 'WOK' : 'GRILL', cx, top + 96);
  // arms + weapon
  const armY = top + 78;
  const reach = f.state === 'attack' ? (f.attack === 'jab' ? 46 : f.attack === 'swing' ? 62 : 40) : 18;
  ctx.strokeStyle = d.skin; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, armY); ctx.lineTo(cx + dir * (30 + reach), armY + 6); ctx.stroke();
  drawWeapon(ctx, d.weapon, cx + dir * (44 + reach), armY + 4, dir, f);
  ctx.strokeStyle = d.skin;
  ctx.beginPath(); ctx.moveTo(cx - dir * 8, armY + 4); ctx.lineTo(cx - dir * 30, armY + 26); ctx.stroke();
  // head
  ctx.fillStyle = d.skin;
  ctx.beginPath(); ctx.arc(cx, top + 34, 26, 0, Math.PI * 2); ctx.fill();
  // eyes (look toward foe)
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(cx + dir * 9, top + 30, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + dir * 9, top + 44, 2.5, 0, Math.PI * 2); ctx.fill();
  // hat
  if (d.hat === 'tall') {
    ctx.fillStyle = '#fff8ec';
    ctx.beginPath(); ctx.moveTo(cx - 24, top + 16); ctx.lineTo(cx - 18, top - 26); ctx.lineTo(cx + 18, top - 26); ctx.lineTo(cx + 24, top + 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = d.color; ctx.fillRect(cx - 24, top + 10, 48, 8);
  } else {
    ctx.fillStyle = d.accent;
    ctx.fillRect(cx - 26, top + 8, 52, 12);
    ctx.beginPath(); ctx.moveTo(cx + dir * 26, top + 10); ctx.lineTo(cx + dir * 44, top + 26); ctx.lineTo(cx + dir * 26, top + 18); ctx.closePath(); ctx.fill();
  }
  // block shield
  if (f.blocking || f.state === 'block') {
    ctx.strokeStyle = '#9fd8ff'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx + dir * 40, top + 80, 44, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = 'rgba(159,216,255,.25)';
    ctx.beginPath(); ctx.arc(cx + dir * 40, top + 80, 44, -1.2, 1.2); ctx.fill();
  }
  ctx.restore();
}

function drawWeapon(ctx, kind, x, y, dir, f) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'wok') {
    ctx.fillStyle = '#3a3a44';
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#ff8c1a';
    ctx.beginPath(); ctx.arc(-6, -4, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -2, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-44, -8 * dir * 0 + -6); ctx.stroke();
  } else {
    ctx.fillStyle = '#2f2f38';
    ctx.fillRect(-26, -14, 52, 30);
    ctx.fillStyle = '#c9c9d4';
    for (let i = -18; i <= 18; i += 12) ctx.fillRect(i, -10, 4, 22);
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(46, 4); ctx.stroke();
  }
  ctx.restore();
}

function drawHealthBar(ctx, x, y, w, hp, color, flip) {
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  roundRect(ctx, x - 3, y - 3, w + 6, 26, 6); ctx.fill();
  ctx.fillStyle = '#3a0d0d'; ctx.fillRect(x, y, w, 20);
  const fillW = (w * hp) / 100;
  ctx.fillStyle = hp > 30 ? color : '#ff2222';
  if (flip) ctx.fillRect(x + w - fillW, y, fillW, 20);
  else ctx.fillRect(x, y, fillW, 20);
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.fillRect(x, y, w, 6);
}

export function drawHUD(ctx, match) {
  const [f1, f2] = match.fighters;
  ctx.textAlign = 'left';
  // names
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillStyle = f1.def.accent; ctx.fillText(f1.def.name, 40, 48);
  ctx.fillStyle = f2.def.accent; ctx.textAlign = 'right'; ctx.fillText(f2.def.name, 1240, 48);
  ctx.textAlign = 'left';
  drawHealthBar(ctx, 40, 58, 480, f1.hp, '#ff5340', false);
  drawHealthBar(ctx, 760, 58, 480, f2.hp, '#19d3c0', true);
  // round pips
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < f1.roundsWon ? '#ffd23e' : 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.arc(60 + i * 26, 102, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < f2.roundsWon ? '#ffd23e' : 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.arc(1220 - i * 26, 102, 9, 0, Math.PI * 2); ctx.fill();
  }
  // timer
  ctx.fillStyle = '#1d0b33';
  ctx.beginPath(); ctx.arc(640, 66, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 32px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, match.timer)), 640, 78);
  ctx.textAlign = 'left';
  // move hints under the bars
  ctx.font = '15px "Trebuchet MS", sans-serif'; ctx.fillStyle = 'rgba(255,233,176,.85)';
  ctx.fillText('F jab · G swing · H fire', 40, 128);
  ctx.textAlign = 'right';
  ctx.fillText('J jab · K swing · L fire', 1240, 128);
  ctx.textAlign = 'left';
}

export function drawProjectiles(ctx, match) {
  for (const p of match.projectiles) {
    const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 26);
    g.addColorStop(0, '#fff3b0'); g.addColorStop(0.5, '#ff8c1a'); g.addColorStop(1, 'rgba(255,60,10,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(p.x, p.y, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a3a44';
    ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawParticles(ctx, match) {
  for (const p of match.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

export function drawBanner(ctx, text, sub, big) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `bold ${big ? 110 : 84}px "Trebuchet MS", sans-serif`;
  ctx.lineWidth = 10; ctx.strokeStyle = '#1d0b33';
  ctx.strokeText(text, 640, 330);
  ctx.fillStyle = '#ffd23e'; ctx.fillText(text, 640, 330);
  if (sub) {
    ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
    ctx.lineWidth = 6; ctx.strokeStyle = '#1d0b33';
    ctx.strokeText(sub, 640, 380);
    ctx.fillStyle = '#fff'; ctx.fillText(sub, 640, 380);
  }
  ctx.restore();
}

export function drawTitle(ctx, t) {
  drawStage(ctx, t);
  ctx.fillStyle = 'rgba(10,4,24,.55)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 96px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 12; ctx.strokeStyle = '#1d0b33';
  ctx.strokeText('WOK WARS', 640, 250);
  const grad = ctx.createLinearGradient(300, 180, 980, 250);
  grad.addColorStop(0, '#ff5340'); grad.addColorStop(1, '#ffb347');
  ctx.fillStyle = grad; ctx.fillText('WOK WARS', 640, 250);
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Night Market Duel — two cooks, one wok, no mercy', 640, 300);
  ctx.font = '22px "Trebuchet MS", sans-serif'; ctx.fillStyle = '#fff';
  ctx.fillText('SARI  vs  BIMO — first to 2 rounds', 640, 350);
  const pulse = 0.6 + Math.sin(t * 4) * 0.4;
  ctx.globalAlpha = pulse;
  ctx.font = 'bold 28px "Trebuchet MS", sans-serif'; ctx.fillStyle = '#ffd23e';
  ctx.fillText('Press ENTER or click to start', 640, 430);
  ctx.globalAlpha = 1;
  ctx.font = '18px "Trebuchet MS", sans-serif'; ctx.fillStyle = '#ffd9a0';
  ctx.fillText('P1: A/D move · W jump · S block · F/G/H attacks      P2: Arrows · J/K/L attacks', 640, 480);
  ctx.textAlign = 'left';
}

export function drawMatchEnd(ctx, match) {
  const w = match.winner;
  ctx.fillStyle = 'rgba(10,4,24,.6)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 96px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 12; ctx.strokeStyle = '#1d0b33';
  ctx.strokeText(`${w.def.name} WINS!`, 640, 300);
  ctx.fillStyle = w.def.accent; ctx.fillText(`${w.def.name} WINS!`, 640, 300);
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif'; ctx.fillStyle = '#fff';
  ctx.fillText(`${w.def.title} — champion of the night market`, 640, 360);
  ctx.font = '24px "Trebuchet MS", sans-serif'; ctx.fillStyle = '#ffd9a0';
  ctx.fillText(`Rounds ${match.fighters[0].roundsWon} – ${match.fighters[1].roundsWon}   ·   Press ENTER for a rematch`, 640, 462);
  ctx.textAlign = 'left';
}

export function render(ctx, match, t) {
  ctx.save();
  if (match.shake > 0) ctx.translate((Math.random() - 0.5) * match.shake, (Math.random() - 0.5) * match.shake);
  drawStage(ctx, t);
  if (match.phase === 'title') { drawTitle(ctx, t); ctx.restore(); return; }
  for (const f of match.fighters) drawFighter(ctx, f, t);
  drawProjectiles(ctx, match);
  drawParticles(ctx, match);
  drawHUD(ctx, match);
  if (match.phase === 'intro') drawBanner(ctx, match.banner, match.phaseT > 0.9 ? 'FIGHT!' : 'First to 2 rounds', false);
  if (match.phase === 'roundEnd') drawBanner(ctx, 'K.O.!', `${match.roundWinner.def.name} takes round ${match.round}`, true);
  if (match.phase === 'matchEnd') drawMatchEnd(ctx, match);
  ctx.restore();
}
