// fighters.js — the two night-market cooks: their look, stats and move set.
// Sari fights with a wok and ladle; Bimo with a grill pan and spatula.
// Each move: range in px, damage, startup/active/recovery frames (at 60fps),
// knockback, and how long the hit freezes the action (hit-stop).

export const MOVE_DEFS = {
  jab:    { name: 'Jab',       range: 78,  damage: 5,  startup: 4,  active: 4,  recovery: 8,  knock: 90,  hitStop: 70,  cooldown: 0 },
  swing:  { name: 'Wok Swing', range: 118, damage: 10, startup: 9,  active: 5,  recovery: 16, knock: 170, hitStop: 110, cooldown: 0 },
  fire:   { name: 'Fire Toss', range: 999, damage: 12, startup: 12, active: 3,  recovery: 22, knock: 260, hitStop: 130, cooldown: 240 },
};

export function makeFighterDefs() {
  return [
    {
      id: 'sari', name: 'SARI', title: 'Wok Master of Jalan Malam',
      color: '#e63b2e', dark: '#8f1d12', accent: '#ffb347', skin: '#f2c184',
      hat: 'tall', weapon: 'wok', speed: 340, jump: 780, hp: 100,
      height: 178, width: 64,
    },
    {
      id: 'bimo', name: 'BIMO', title: 'Satay Grill King',
      color: '#12b5a5', dark: '#075e55', accent: '#ffe066', skin: '#d99a5b',
      hat: 'band', weapon: 'pan', speed: 315, jump: 740, hp: 100,
      height: 188, width: 72,
    },
  ];
}

// A fresh fighter state object for a round. `def` comes from makeFighterDefs().
export function spawnFighter(def, x, facing) {
  return {
    def, x, y: 0, vx: 0, vy: 0, facing,
    hp: def.hp, state: 'idle', stateT: 0, attack: null, attackHit: false,
    blocking: false, onGround: true, fireCooldown: 0, roundsWon: 0,
    walkPhase: 0, flash: 0, ko: false,
  };
}
