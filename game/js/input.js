// input.js — keyboard state for both players plus mouse jabs.
// P1: A/D move, W jump, S block, F jab, G swing, H fire toss.
// P2: arrows move/jump/block, J jab, K swing, L fire toss.
// Enter starts / rematches. Clicking the left/right half of the canvas jabs.

export const KEYS_P1 = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  jab: 'KeyF', swing: 'KeyG', fire: 'KeyH',
};
export const KEYS_P2 = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  jab: 'KeyJ', swing: 'KeyK', fire: 'KeyL',
};

export function createInput() {
  const held = new Set();
  const pressed = new Set(); // edge-triggered, consumed once per frame
  const input = {
    held, pressed,
    anyKey: false,
    mouseJab: null, // 'p1' | 'p2' set by a canvas click, consumed once
    attach(canvas) {
      window.addEventListener('keydown', (e) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
        if (!e.repeat) pressed.add(e.code);
        held.add(e.code);
        input.anyKey = true;
      });
      window.addEventListener('keyup', (e) => held.delete(e.code));
      window.addEventListener('blur', () => held.clear());
      canvas.addEventListener('pointerdown', (e) => {
        const r = canvas.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        input.mouseJab = x < 0.5 ? 'p1' : 'p2';
        input.anyKey = true;
      });
    },
    // True only on the frame the key went down; call once per frame per key.
    wasPressed(code) {
      if (pressed.has(code)) { pressed.delete(code); return true; }
      return false;
    },
    // True when any key went down this frame (title / rematch on any key).
    anyPressed() { return pressed.size > 0; },
    isHeld(code) { return held.has(code); },
    endFrame() { pressed.clear(); input.mouseJab = null; input.anyKey = false; },
  };
  return input;
}

// Read one player's intent for this frame from the input state.
export function readPlayerIntent(input, keys, who) {
  const jab = input.wasPressed(keys.jab) || input.mouseJab === who;
  return {
    left: input.isHeld(keys.left),
    right: input.isHeld(keys.right),
    jump: input.wasPressed(keys.jump),
    block: input.isHeld(keys.block),
    jab,
    swing: input.wasPressed(keys.swing),
    fire: input.wasPressed(keys.fire),
  };
}
