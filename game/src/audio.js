// All of Gobble Dash's sound, synthesized live with WebAudio — no audio files.
// A gobble is a fast wobble of a low square wave; a jump is a rising chirp; the
// farmer's alarm is a two-tone warning; the win is a little major fanfare.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      if (!AC) return null;
      context = new AC();
    } catch {
      return null;
    }
    return context;
  }

  function tone({ freq = 440, freqEnd = null, type = 'sine', seconds = 0.12, volume = 0.16, delay = 0 }) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx || ctx.state === 'suspended') return;
    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + seconds);
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + seconds + 0.02);
    } catch {
      // Sound is garnish: never let it break the game.
    }
  }

  function gobble() {
    // Three quick low wobbles: guh-guh-guh.
    tone({ freq: 180, freqEnd: 120, type: 'square', seconds: 0.09, volume: 0.1 });
    tone({ freq: 200, freqEnd: 130, type: 'square', seconds: 0.09, volume: 0.1, delay: 0.09 });
    tone({ freq: 160, freqEnd: 90, type: 'square', seconds: 0.12, volume: 0.1, delay: 0.18 });
  }

  return {
    unlock() {
      const ctx = ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      tone({ freq: 300, freqEnd: 640, type: 'triangle', seconds: 0.14, volume: 0.12 });
    },
    slide() {
      tone({ freq: 500, freqEnd: 180, type: 'sine', seconds: 0.12, volume: 0.07 });
    },
    pickup() {
      gobble();
    },
    pie() {
      tone({ freq: 523, freqEnd: 784, type: 'triangle', seconds: 0.16, volume: 0.12 });
      tone({ freq: 784, freqEnd: 1046, type: 'triangle', seconds: 0.18, volume: 0.1, delay: 0.1 });
    },
    stumble() {
      tone({ freq: 220, freqEnd: 70, type: 'sawtooth', seconds: 0.3, volume: 0.16 });
    },
    alarm() {
      tone({ freq: 660, type: 'square', seconds: 0.09, volume: 0.07 });
      tone({ freq: 520, type: 'square', seconds: 0.09, volume: 0.07, delay: 0.11 });
    },
    hide() {
      tone({ freq: 400, freqEnd: 900, type: 'sine', seconds: 0.18, volume: 0.08 });
    },
    caught() {
      [392, 370, 349, 311].forEach((f, i) => tone({ freq: f, type: 'triangle', seconds: 0.28, volume: 0.14, delay: i * 0.22 }));
    },
    escaped() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone({ freq: f, type: 'triangle', seconds: 0.22, volume: 0.13, delay: i * 0.11 }));
      gobble();
    },
    stage() {
      tone({ freq: 440, freqEnd: 660, type: 'triangle', seconds: 0.14, volume: 0.1 });
      tone({ freq: 660, freqEnd: 880, type: 'triangle', seconds: 0.16, volume: 0.1, delay: 0.12 });
    },
  };
}
