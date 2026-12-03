// Vowel Thief — tiny sounds, synthesized in the browser, no audio files.
// A correct word climbs two notes, a wrong guess buzzes low, the clock's last
// seconds tick, and a hint or a tap clicks. Nothing loads over the network.
export function createSound() {
  let ctx = null;
  let muted = false;

  function audio() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        return null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, at, dur, type = 'sine', gain = 0.08) {
    const ac = audio();
    if (!ac || muted) return;
    try {
      const osc = ac.createOscillator();
      const amp = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(gain, ac.currentTime + at);
      amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
      osc.connect(amp);
      amp.connect(ac.destination);
      osc.start(ac.currentTime + at);
      osc.stop(ac.currentTime + at + dur + 0.02);
    } catch {
      // Sound is garnish: a failure here must never break the game.
    }
  }

  const sounds = {
    correct() {
      tone(523.25, 0, 0.12);
      tone(783.99, 0.1, 0.18);
    },
    wrong() {
      tone(160, 0, 0.25, 'sawtooth', 0.05);
    },
    type() {
      tone(660, 0, 0.05, 'triangle', 0.04);
    },
    hint() {
      tone(880, 0, 0.08, 'triangle', 0.05);
    },
    timeout() {
      tone(392, 0, 0.15, 'sine', 0.07);
      tone(311, 0.14, 0.25, 'sine', 0.07);
    },
    win() {
      tone(523.25, 0, 0.12);
      tone(659.25, 0.12, 0.12);
      tone(783.99, 0.24, 0.2);
    },
    over() {
      tone(330, 0, 0.2, 'triangle', 0.06);
      tone(247, 0.18, 0.3, 'triangle', 0.06);
    },
  };

  function play(name) {
    if (muted) return;
    const fn = sounds[name];
    if (fn) fn();
  }

  return {
    play,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted: () => muted,
  };
}
