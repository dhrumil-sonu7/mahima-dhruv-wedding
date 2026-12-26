// Auto-discover user audio files added to assets/audio/
// - Main background track: wedding-music.mp3 (streamed via HTMLAudio -> GainNode for instant 0:00 start)
// - Events itinerary track: event-music.mp3 / itinerary-music.mp3 (decoded AudioBuffer -> GainNode for clean scroll transition)
const audioFiles = import.meta.glob('../../assets/audio/*.{mp3,wav,ogg,m4a}', {
  eager: true,
  import: 'default',
});
const audioEntries = Object.entries(audioFiles).sort(([a], [b]) => a.localeCompare(b));
const itineraryEntry = audioEntries.find(([path]) =>
  /itinerary|events?|schedule/i.test(path.split('/').pop() || ''),
);
const mainEntry = audioEntries.find(([path]) => path !== itineraryEntry?.[0]);
const customAudioUrl = mainEntry?.[1] || null;
const itineraryAudioUrl = itineraryEntry?.[1] || null;

const TARGET_VOLUME = 0.45;
// Micro click-free ramp (~50ms) gives an instantaneous handoff with zero speaker pop
const SWITCH_RAMP_SEC = 0.05;

// Gentle Raag Bhupali (pentatonic Sa Re Ga Pa Dha) fallback synth if no MP3 is uploaded yet
const BHUPALI_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 293.66];

export function createWeddingAudioController() {
  let audioCtx = null;
  let masterGain = null;
  let mainGain = null;
  let itineraryGain = null;

  // Main track uses progressive <audio> + MediaElementAudioSourceNode for instant 0:00 playback with zero decode lag
  let mainEl = null;
  let mainMediaNode = null;
  let mainStartedOnce = false;

  if (customAudioUrl && typeof Audio !== 'undefined') {
    mainEl = new Audio(customAudioUrl);
    mainEl.loop = true;
    mainEl.preload = 'auto';
    mainEl.muted = false;
    mainEl.volume = 1;
  }

  // Itinerary track uses decoded AudioBuffer so scroll transitions work reliably on iOS/Android
  let itineraryBuffer = null;
  let itinerarySource = null;
  let rawItineraryBytes = null;
  let itineraryFetchStarted = false;
  let itineraryDecodeInFlight = false;

  // Fallback synth state if no audio file is uploaded
  let droneGain = null;
  let noteTimer = null;
  let step = 0;

  let activeZone = 'main'; // 'main' | 'itinerary'
  let isPlaying = false;
  let destroyed = false;
  let suspendTimer = 0;
  let mainPauseTimer = 0;
  let itineraryStopTimer = 0;

  const ensureContext = () => {
    if (destroyed || typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;

    if (!audioCtx) {
      audioCtx = new Ctx();
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(1, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);

      mainGain = audioCtx.createGain();
      mainGain.gain.setValueAtTime(
        activeZone === 'itinerary' && itineraryBuffer ? 0 : TARGET_VOLUME,
        audioCtx.currentTime,
      );
      mainGain.connect(masterGain);

      itineraryGain = audioCtx.createGain();
      itineraryGain.gain.setValueAtTime(
        activeZone === 'itinerary' && itineraryBuffer ? TARGET_VOLUME : 0,
        audioCtx.currentTime,
      );
      itineraryGain.connect(masterGain);

      if (mainEl && !mainMediaNode) {
        try {
          mainMediaNode = audioCtx.createMediaElementSource(mainEl);
          mainMediaNode.connect(mainGain);
        } catch {
          mainMediaNode = null;
        }
      }
    }
    return audioCtx;
  };

  const fetchItineraryAudio = () => {
    if (!itineraryAudioUrl || itineraryFetchStarted || typeof fetch !== 'function') return;
    itineraryFetchStarted = true;
    fetch(itineraryAudioUrl)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => {
        if (destroyed || !buf) return;
        rawItineraryBytes = buf;
        if (audioCtx && !itineraryBuffer) decodeItineraryBuffer();
      })
      .catch(() => {
        itineraryFetchStarted = false;
      });
  };

  const stopItinerarySource = () => {
    clearTimeout(itineraryStopTimer);
    itineraryStopTimer = 0;
    if (itinerarySource) {
      try {
        itinerarySource.stop();
        itinerarySource.disconnect();
      } catch {
        // ignore
      }
      itinerarySource = null;
    }
  };

  const startItineraryLoop = ({ restart = false, delaySec = 0 } = {}) => {
    if (!audioCtx || destroyed || !itineraryBuffer || !itineraryGain) return;
    clearTimeout(itineraryStopTimer);
    itineraryStopTimer = 0;
    if (restart) {
      stopItinerarySource();
    }
    if (!itinerarySource) {
      const src = audioCtx.createBufferSource();
      src.buffer = itineraryBuffer;
      src.loop = true;
      src.connect(itineraryGain);
      src.start(delaySec > 0 ? audioCtx.currentTime + delaySec : 0, 0);
      itinerarySource = src;
    }
  };

  const ensureMainPlaying = () => {
    clearTimeout(mainPauseTimer);
    mainPauseTimer = 0;
    if (!mainEl) return Promise.resolve(true);
    mainEl.muted = false;
    mainEl.volume = mainMediaNode ? 1 : TARGET_VOLUME;
    if (!mainStartedOnce && mainEl.readyState >= 1) {
      try {
        mainEl.currentTime = 0;
      } catch {
        // ignore
      }
    }
    if (!mainEl.paused) {
      return Promise.resolve(true);
    }
    try {
      const p = mainEl.play();
      if (p && typeof p.then === 'function') {
        return p
          .then(() => {
            mainStartedOnce = true;
            return true;
          })
          .catch(() => false);
      }
      mainStartedOnce = true;
      return Promise.resolve(true);
    } catch {
      return Promise.resolve(false);
    }
  };

  const scheduleMainPause = (delayMs) => {
    clearTimeout(mainPauseTimer);
    mainPauseTimer = setTimeout(() => {
      if (activeZone === 'itinerary' && itineraryBuffer && mainEl && !mainEl.paused) {
        mainEl.pause();
      }
    }, delayMs);
  };

  const transitionToZone = (immediate = false) => {
    if (!audioCtx || !masterGain || !mainGain || !itineraryGain) return;
    const now = audioCtx.currentTime;
    const wantsItinerary = activeZone === 'itinerary' && Boolean(itineraryBuffer);

    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(1, now);

    mainGain.gain.cancelScheduledValues(now);
    itineraryGain.gain.cancelScheduledValues(now);

    if (immediate) {
      if (wantsItinerary) {
        mainGain.gain.setValueAtTime(0, now);
        itineraryGain.gain.setValueAtTime(TARGET_VOLUME, now);
        clearTimeout(mainPauseTimer);
        if (mainEl && !mainEl.paused) mainEl.pause();
      } else {
        itineraryGain.gain.setValueAtTime(0, now);
        mainGain.gain.setValueAtTime(TARGET_VOLUME, now);
        stopItinerarySource();
      }
      return;
    }

    if (wantsItinerary) {
      // Immediately stop instrumental & play event-music from 0:00 at the exact same moment
      mainGain.gain.setValueAtTime(Math.max(0.0001, mainGain.gain.value), now);
      mainGain.gain.linearRampToValueAtTime(0, now + SWITCH_RAMP_SEC);
      scheduleMainPause(Math.ceil(SWITCH_RAMP_SEC * 1000) + 15);

      itineraryGain.gain.setValueAtTime(0.0001, now);
      itineraryGain.gain.linearRampToValueAtTime(TARGET_VOLUME, now + SWITCH_RAMP_SEC);
    } else {
      // Immediately stop event-music & resume instrumental right where it left off
      itineraryGain.gain.setValueAtTime(Math.max(0.0001, itineraryGain.gain.value), now);
      itineraryGain.gain.linearRampToValueAtTime(0, now + SWITCH_RAMP_SEC);
      clearTimeout(itineraryStopTimer);
      itineraryStopTimer = setTimeout(() => {
        if (activeZone === 'main') {
          stopItinerarySource();
        }
      }, Math.ceil(SWITCH_RAMP_SEC * 1000) + 15);

      if (isPlaying) {
        ensureMainPlaying();
      }
      mainGain.gain.setValueAtTime(0.0001, now);
      mainGain.gain.linearRampToValueAtTime(TARGET_VOLUME, now + SWITCH_RAMP_SEC);
    }
  };

  function decodeItineraryBuffer() {
    if (
      !audioCtx ||
      destroyed ||
      !itineraryAudioUrl ||
      itineraryBuffer ||
      itineraryDecodeInFlight ||
      !rawItineraryBytes
    ) {
      return;
    }
    itineraryDecodeInFlight = true;
    const copy = rawItineraryBytes.slice(0);
    audioCtx
      .decodeAudioData(copy)
      .then((decoded) => {
        if (destroyed) return;
        itineraryBuffer = decoded;
        rawItineraryBytes = null;
        if (isPlaying && activeZone === 'itinerary') {
          startItineraryLoop({ restart: true });
          transitionToZone(false);
        }
      })
      .catch(() => {
        // Keep rawItineraryBytes so a subsequent retry can decode once context is running
      })
      .finally(() => {
        itineraryDecodeInFlight = false;
      });
  }

  const initAudioPipeline = () => {
    fetchItineraryAudio();
    if (!ensureContext()) return;
    decodeItineraryBuffer();
  };

  const startSynth = async () => {
    const ctx = ensureContext();
    if (!ctx) return false;
    if (ctx.state !== 'running') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    if (ctx.state !== 'running') return false;

    if (!droneGain) {
      droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.001, ctx.currentTime);
      droneGain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 1.2);
      droneGain.connect(ctx.destination);

      [130.81, 196.0, 261.63].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.value = freq;
        filter.type = 'lowpass';
        filter.frequency.value = 520;
        const g = ctx.createGain();
        g.gain.value = i === 0 ? 0.5 : 0.25;
        osc.connect(filter);
        filter.connect(g);
        g.connect(droneGain);
        osc.start();
      });
    } else {
      droneGain.gain.cancelScheduledValues(ctx.currentTime);
      droneGain.gain.setTargetAtTime(0.055, ctx.currentTime, 0.3);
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

  // Pre-buffer itinerary bytes silently in background while guest reads the gate
  fetchItineraryAudio();

  return {
    prime() {
      initAudioPipeline();
      if (audioCtx && audioCtx.state !== 'running') {
        audioCtx.resume().catch(() => {});
      }
      if (mainEl && mainEl.readyState === 0) {
        try {
          mainEl.load();
        } catch {
          // ignore
        }
      }
    },
    isRunning() {
      if (!isPlaying || destroyed) return false;
      if (audioCtx && audioCtx.state !== 'running') return false;
      if (activeZone === 'main' && mainEl && mainEl.paused) return false;
      if (activeZone === 'itinerary' && itineraryBuffer && !itinerarySource) return false;
      return true;
    },
    async resumeIfInterrupted() {
      if (!isPlaying || destroyed) return false;
      clearTimeout(suspendTimer);
      if (audioCtx && audioCtx.state !== 'running') {
        try {
          await audioCtx.resume();
        } catch {
          return false;
        }
      }
      if (audioCtx && audioCtx.state !== 'running') return false;

      if (activeZone === 'itinerary' && itineraryBuffer) {
        startItineraryLoop();
        transitionToZone(true);
        return true;
      }

      const ok = await ensureMainPlaying();
      if (!ok) return false;
      transitionToZone(true);
      return true;
    },
    async play() {
      clearTimeout(suspendTimer);
      if (mainEl || itineraryAudioUrl) {
        initAudioPipeline();
        const ctx = ensureContext();

        const wantsItinerary = activeZone === 'itinerary' && Boolean(itineraryBuffer);

        // Trigger resume() and mainEl.play() synchronously inside the gesture stack (critical on iOS Safari)
        let resumePromise = null;
        if (ctx && ctx.state !== 'running') {
          try {
            resumePromise = ctx.resume();
          } catch {
            return false;
          }
        }

        const mainPlayPromise = wantsItinerary ? Promise.resolve(true) : ensureMainPlaying();

        if (resumePromise) {
          try {
            await resumePromise;
          } catch {
            return false;
          }
        }
        if (ctx && ctx.state !== 'running') {
          return false;
        }

        const mainOk = await mainPlayPromise;
        if (!wantsItinerary && !mainOk) {
          return false;
        }

        isPlaying = true;
        if (wantsItinerary) {
          startItineraryLoop();
        }
        transitionToZone(true);
        decodeItineraryBuffer();
        return true;
      }

      const ok = await startSynth();
      isPlaying = ok;
      return ok;
    },
    setZone(zone) {
      const normalized = zone === 'itinerary' ? 'itinerary' : 'main';
      if (normalized === activeZone) return;
      activeZone = normalized;

      if (!itineraryAudioUrl || !isPlaying || !audioCtx) return;

      if (normalized === 'itinerary') {
        if (itineraryBuffer) {
          // Immediately start event-music from 0:00 at the exact moment instrumental stops
          startItineraryLoop({ restart: true });
          transitionToZone(false);
        } else {
          decodeItineraryBuffer();
        }
      } else {
        transitionToZone(false);
      }
    },
    pause() {
      isPlaying = false;
      clearTimeout(suspendTimer);
      clearTimeout(mainPauseTimer);
      clearTimeout(itineraryStopTimer);
      if (mainEl && !mainEl.paused) {
        mainEl.pause();
      }
      if (audioCtx && masterGain && audioCtx.state === 'running') {
        const now = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(masterGain.gain.value, now);
        masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.1);
        suspendTimer = setTimeout(() => {
          if (!isPlaying && audioCtx && audioCtx.state === 'running') {
            audioCtx.suspend().catch(() => {});
          }
        }, 120);
      }
      stopSynth();
    },
    destroy() {
      destroyed = true;
      isPlaying = false;
      clearTimeout(suspendTimer);
      clearTimeout(mainPauseTimer);
      clearTimeout(itineraryStopTimer);
      if (mainEl) {
        mainEl.pause();
        mainEl = null;
      }
      mainMediaNode = null;
      stopItinerarySource();
      stopSynth();
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
        masterGain = null;
        mainGain = null;
        itineraryGain = null;
      }
      rawItineraryBytes = null;
    },
  };
}
