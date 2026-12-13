// Nuomici Fishing — sound, synthesized with Web Audio: no audio files,
// nothing downloaded. Every effect is a short oscillator blip. One job: the
// noises.
export function createSound() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (ctx) return ctx;
    try {
      const AudioCtx = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    } catch {
      return null;
    }
    return ctx;
  }
  function tone(freq, dur, type, vol, delay = 0, slideTo = null) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    try {
      if (ac.state === 'suspended') void ac.resume();
      const t0 = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Sound is garnish: never let it break the game.
    }
  }
  return {
    unlock() {
      ensure();
    },
    setMuted(value) {
      muted = value;
    },
    isMuted() {
      return muted;
    },
    click() {
      tone(700, 0.05, 'sine', 0.06);
    },
    cast() {
      tone(600, 0.28, 'sine', 0.07, 0, 180);
    },
    plop() {
      tone(320, 0.16, 'sine', 0.09, 0, 70);
    },
    bite() {
      tone(880, 0.09, 'sine', 0.1);
      tone(1318, 0.14, 'sine', 0.1, 0.09);
    },
    reelTick() {
      tone(950, 0.03, 'square', 0.02);
    },
    snap() {
      tone(160, 0.3, 'square', 0.09, 0, 45);
    },
    escape() {
      tone(420, 0.25, 'sine', 0.07, 0, 160);
    },
    catchFish() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'triangle', 0.09, i * 0.09));
    },
    coin() {
      tone(1318, 0.1, 'sine', 0.08);
      tone(1760, 0.18, 'sine', 0.07, 0.07);
    },
    buy() {
      tone(784, 0.08, 'triangle', 0.08);
      tone(1046, 0.14, 'triangle', 0.08, 0.07);
    },
    denied() {
      tone(220, 0.12, 'square', 0.05);
    },
  };
}
