/**
 * Lightweight procedural Web Audio synthesizer for mechanical & water sound cues.
 */
export function createAudioController() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted || typeof window === "undefined") {
      return null;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = "sine", gainPeak = 0.08, endFreq = null) {
    const audio = ensureContext();
    if (!audio) {
      return;
    }
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    handleEvents(events) {
      if (muted || !events || events.length === 0) {
        return;
      }
      for (const evt of events) {
        if (evt === "delivered") {
          playTone(523.25, 0.16, "triangle", 0.09, 783.99);
        } else if (evt === "barrier_spill" || evt === "warp_snag") {
          playTone(210, 0.24, "sawtooth", 0.07, 95);
        } else if (evt === "level_clear") {
          playTone(440, 0.2, "triangle", 0.09, 659.25);
          setTimeout(() => playTone(659.25, 0.28, "triangle", 0.09, 880), 110);
        } else if (evt === "won") {
          playTone(523.25, 0.18, "triangle", 0.1, 659.25);
          setTimeout(() => playTone(659.25, 0.2, "triangle", 0.1, 783.99), 110);
          setTimeout(() => playTone(783.99, 0.36, "triangle", 0.11, 1046.5), 220);
        } else if (evt === "lost") {
          playTone(185, 0.38, "sawtooth", 0.08, 72);
        } else if (evt === "parcel_spawn") {
          playTone(340, 0.1, "sine", 0.04, 460);
        }
      }
    }
  };
}
