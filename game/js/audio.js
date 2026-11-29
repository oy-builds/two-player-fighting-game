// audio.js — tiny WebAudio synth for hits, blocks, whooshes and the round bell.
// No audio files: every sound is an oscillator/noise burst built at runtime.

export function createAudio() {
  let ctx = null;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, lowpass) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lowpass;
    const g = c.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(c.destination);
    src.start(t);
  }
  return {
    unlock() { ensure(); },
    hit() { tone(180, 0.09, 'square', 0.22, 60); noise(0.08, 0.25, 900); },
    block() { tone(520, 0.06, 'triangle', 0.18, 380); },
    whoosh() { noise(0.12, 0.14, 2400); },
    fire() { noise(0.25, 0.2, 1200); tone(90, 0.25, 'sawtooth', 0.12, 220); },
    jump() { tone(300, 0.1, 'sine', 0.1, 520); },
    bell() { tone(880, 0.5, 'sine', 0.25); tone(1320, 0.4, 'sine', 0.12); },
    ko() { tone(140, 0.5, 'sawtooth', 0.25, 40); noise(0.4, 0.3, 500); },
  };
}
