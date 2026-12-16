// Auto-discover user audio file if added to assets/audio/
const audioFiles = import.meta.glob('../../assets/audio/*.{mp3,wav,ogg,m4a}', {
  eager: true,
  import: 'default',
});
const customAudioUrl = Object.values(audioFiles)[0] || null;

// Gentle Raag Bhupali (pentatonic Sa Re Ga Pa Dha) fallback synth if no MP3 is uploaded yet
const BHUPALI_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 293.66];

export function createWeddingAudioController() {
  let audioEl = null;
  let audioCtx = null;
  let droneGain = null;
  let noteTimer = null;
  let step = 0;

  if (customAudioUrl && typeof Audio !== 'undefined') {
    audioEl = new Audio(customAudioUrl);
    audioEl.loop = true;
    audioEl.preload = 'auto';
    audioEl.volume = 0.45;
  }

  const startSynth = async () => {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      try {
        await audioCtx.resume();
      } catch {
        return false;
      }
    }
    if (audioCtx.state !== 'running') {
      return false;
    }

    if (!droneGain) {
      droneGain = audioCtx.createGain();
      droneGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
      droneGain.gain.exponentialRampToValueAtTime(0.055, audioCtx.currentTime + 1.2);
      droneGain.connect(audioCtx.destination);

      // Soft warm Sa-Pa tanpura drone
      [130.81, 196.0, 261.63].forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const filter = audioCtx.createBiquadFilter();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.value = freq;
        filter.type = 'lowpass';
        filter.frequency.value = 520;
        const g = audioCtx.createGain();
        g.gain.value = i === 0 ? 0.5 : 0.25;
        osc.connect(filter);
        filter.connect(g);
        g.connect(droneGain);
        osc.start();
      });
    } else {
      droneGain.gain.cancelScheduledValues(audioCtx.currentTime);
      droneGain.gain.setTargetAtTime(0.055, audioCtx.currentTime, 0.3);
    }

      if (!noteTimer) {
      noteTimer = setInterval(() => {
        if (!audioCtx || audioCtx.state !== 'running') return;
        const freq = BHUPALI_NOTES[step % BHUPALI_NOTES.length];
        step += 1;

        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const env = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.035, now + 0.35);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
        osc.connect(env);
        env.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 2.3);
      }, 2100);
    }
    return true;
  };

  const stopSynth = () => {
    if (noteTimer) {
      clearInterval(noteTimer);
      noteTimer = null;
    }
    if (audioCtx && droneGain) {
      droneGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.2);
    }
  };

  return {
    prime() {
      if (audioEl) {
        if (audioEl.paused) {
          const prevMuted = audioEl.muted;
          audioEl.muted = true;
          const p = audioEl.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              audioEl.pause();
              audioEl.currentTime = 0;
              audioEl.muted = prevMuted;
            }).catch(() => {
              audioEl.muted = prevMuted;
            });
          } else {
            audioEl.muted = prevMuted;
          }
        }
        return;
      }
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) {
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
    },
    async play() {
      if (audioEl) {
        try {
          await audioEl.play();
          return true;
        } catch {
          return false;
        }
      }
      return await startSynth();
    },
    pause() {
      if (audioEl) {
        audioEl.pause();
      }
      stopSynth();
    },
    destroy() {
      if (audioEl) {
        audioEl.pause();
        audioEl = null;
      }
      stopSynth();
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
        droneGain = null;
      }
    },
  };
}
