// All sound is synthesised with WebAudio: no audio files, no network. A gobble is
// three quick low blips, a pickup is a bright chirp, a hit is a low thud, the
// escape is a little fanfare. Audio starts only after a user gesture; muted by M.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') void context.resume();
      return context;
    }
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    jump() {
      tone(320, 0.12, 'square', 0.08, 0, 620);
    },
    gobble() {
      // Gobble-gobble: three short low blips, the turkey's own voice.
      tone(180, 0.09, 'sawtooth', 0.1, 0, 120);
      tone(160, 0.09, 'sawtooth', 0.1, 0.1, 110);
      tone(200, 0.12, 'sawtooth', 0.1, 0.2, 130);
    },
    pickup() {
      tone(880, 0.09, 'sine', 0.12, 0, 1320);
      tone(1320, 0.12, 'sine', 0.09, 0.07, 1760);
    },
    heart() {
      tone(523, 0.14, 'sine', 0.12, 0, 784);
      tone(784, 0.2, 'sine', 0.1, 0.12, 1046);
    },
    hit() {
      tone(140, 0.25, 'sawtooth', 0.16, 0, 60);
      tone(90, 0.3, 'square', 0.12, 0.02, 45);
    },
    escape() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((freq, i) => tone(freq, 0.22, 'triangle', 0.14, i * 0.13));
      tone(1318, 0.4, 'triangle', 0.12, 0.55);
    },
    caught() {
      const notes = [392, 330, 262, 196];
      notes.forEach((freq, i) => tone(freq, 0.3, 'sawtooth', 0.1, i * 0.16));
    },
  };
}
