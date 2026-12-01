// Sounds: tiny synthesised blips through WebAudio — no audio files, so the
// game still loads nothing. Everything here is optional: the game plays
// silently when audio is unavailable or muted.

let audio = null;

function context(state) {
  if (state.muted) return null;
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') void audio.resume();
    return audio;
  } catch {
    return null;
  }
}

function blip(state, freq, dur, type, gain) {
  const ctx = context(state);
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {
    // Sound never blocks play.
  }
}

export const sounds = {
  plant(state) { blip(state, 520, 0.12, 'triangle', 0.12); },
  water(state) {
    blip(state, 880, 0.09, 'sine', 0.08);
    setTimeout(() => blip(state, 660, 0.12, 'sine', 0.08), 70);
  },
  harvest(state) {
    blip(state, 660, 0.1, 'triangle', 0.12);
    setTimeout(() => blip(state, 990, 0.16, 'triangle', 0.12), 80);
  },
  coin(state) {
    blip(state, 1180, 0.1, 'sine', 0.1);
    setTimeout(() => blip(state, 1560, 0.18, 'sine', 0.1), 90);
  },
  error(state) { blip(state, 180, 0.15, 'square', 0.05); },
  day(state) {
    blip(state, 440, 0.12, 'triangle', 0.1);
    setTimeout(() => blip(state, 554, 0.12, 'triangle', 0.1), 110);
    setTimeout(() => blip(state, 659, 0.2, 'triangle', 0.1), 220);
  },
};
