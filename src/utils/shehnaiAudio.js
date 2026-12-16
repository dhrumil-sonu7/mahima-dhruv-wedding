// Auto-discover user audio files added to assets/audio/
// - Main background track: wedding-music.mp3 (or any default track)
// - Events itinerary track: event-music.mp3 / itinerary-music.mp3 (filename containing itinerary/event/events/schedule)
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
const CROSSFADE_SEC = 0.75;

// Gentle Raag Bhupali (pentatonic Sa Re Ga Pa Dha) fallback synth if no MP3 is uploaded yet
const BHUPALI_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 293.66];

export function createWeddingAudioController() {
  let audioCtx = null;
  let masterGain = null;
  let mainGain = null;
  let itineraryGain = null;

  let mainBuffer = null;
  let itineraryBuffer = null;
  let mainSource = null;
  let itinerarySource = null;
  let rawBytesCache = { main: null, itinerary: null };
  let decodeStarted = false;
  let preloadStarted = false;

  // Fallback HTMLAudioElement if Web Audio decoding fails
  let fallbackEl = null;
  let useHtmlFallback = false;

  // Fallback synth state if no audio file is uploaded
  let droneGain = null;
  let noteTimer = null;
  let step = 0;

  let activeZone = 'main'; // 'main' | 'itinerary'
  let isPlaying = false;
  let destroyed = false;
  let suspendTimer = 0;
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
      mainGain.gain.setValueAtTime(activeZone === 'main' ? TARGET_VOLUME : 0, audioCtx.currentTime);
      mainGain.connect(masterGain);

      itineraryGain = audioCtx.createGain();
      itineraryGain.gain.setValueAtTime(
        activeZone === 'itinerary' ? TARGET_VOLUME : 0,
        audioCtx.currentTime,
      );
      itineraryGain.connect(masterGain);
    }
    return audioCtx;
  };

  const fetchRawAudio = () => {
    if (preloadStarted || typeof fetch !== 'function') return;
    preloadStarted = true;

    if (customAudioUrl) {
      fetch(customAudioUrl)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => {
          if (destroyed || !buf) return;
          rawBytesCache.main = buf;
          if (audioCtx && !mainBuffer) decodePendingBuffers();
        })
        .catch(() => {});
    }

    if (itineraryAudioUrl) {
      fetch(itineraryAudioUrl)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => {
          if (destroyed || !buf) return;
          rawBytesCache.itinerary = buf;
          if (audioCtx && !itineraryBuffer) decodePendingBuffers();
        })
        .catch(() => {});
    }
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

  const startBufferLoop = (kind, { restart = false } = {}) => {
    if (!audioCtx || destroyed) return;
    if (kind === 'main' && mainBuffer && !mainSource && mainGain) {
      const src = audioCtx.createBufferSource();
      src.buffer = mainBuffer;
      src.loop = true;
      src.connect(mainGain);
      src.start(0);
      mainSource = src;
    }
    if (kind === 'itinerary' && itineraryBuffer && itineraryGain) {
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
        src.start(0, 0);
        itinerarySource = src;
      }
    }
  };

  const syncGainLevels = (immediate = false) => {
    if (!audioCtx || !mainGain || !itineraryGain) return;
    const now = audioCtx.currentTime;
    const wantsItinerary = activeZone === 'itinerary' && (Boolean(itineraryBuffer) || Boolean(itineraryAudioUrl));
    const targetMain = wantsItinerary ? 0 : TARGET_VOLUME;
    const targetItin = wantsItinerary ? TARGET_VOLUME : 0;

    mainGain.gain.cancelScheduledValues(now);
    itineraryGain.gain.cancelScheduledValues(now);

    if (immediate) {
      mainGain.gain.setValueAtTime(targetMain, now);
      itineraryGain.gain.setValueAtTime(targetItin, now);
      return;
    }

    mainGain.gain.setValueAtTime(mainGain.gain.value, now);
    mainGain.gain.linearRampToValueAtTime(targetMain, now + CROSSFADE_SEC);

    itineraryGain.gain.setValueAtTime(itineraryGain.gain.value, now);
    itineraryGain.gain.linearRampToValueAtTime(targetItin, now + CROSSFADE_SEC);
  };

  function decodePendingBuffers() {
    if (!audioCtx || destroyed) return;

    if (customAudioUrl && rawBytesCache.main && !mainBuffer) {
      const copy = rawBytesCache.main.slice(0);
      rawBytesCache.main = null;
      audioCtx
        .decodeAudioData(copy)
        .then((decoded) => {
          if (destroyed) return;
          mainBuffer = decoded;
          if (isPlaying) {
            if (fallbackEl && !fallbackEl.paused) {
              fallbackEl.pause();
            }
            useHtmlFallback = false;
            startBufferLoop('main');
            syncGainLevels(true);
          }
        })
        .catch(() => {});
    }

    if (itineraryAudioUrl && rawBytesCache.itinerary && !itineraryBuffer) {
      const copy = rawBytesCache.itinerary.slice(0);
      rawBytesCache.itinerary = null;
      audioCtx
        .decodeAudioData(copy)
        .then((decoded) => {
          if (destroyed) return;
          itineraryBuffer = decoded;
          if (isPlaying && activeZone === 'itinerary') {
            startBufferLoop('itinerary', { restart: true });
            syncGainLevels(false);
          }
        })
        .catch(() => {});
    }
  }

  const initAudioBuffers = () => {
    fetchRawAudio();
    if (!ensureContext()) return;
    if (!decodeStarted) {
      decodeStarted = true;
      decodePendingBuffers();
    }
  };

  const startSynth = async () => {
    const ctx = ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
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

  // Start prefetching raw MP3 bytes immediately in background
  fetchRawAudio();

  return {
    prime() {
      initAudioBuffers();
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
    },
    async play() {
      clearTimeout(suspendTimer);
      if (customAudioUrl || itineraryAudioUrl) {
        initAudioBuffers();
        const ctx = ensureContext();
        if (ctx) {
          if (ctx.state === 'suspended') {
            try {
              await ctx.resume();
            } catch {
              return false;
            }
          }
          if (ctx.state !== 'running') return false;

          isPlaying = true;
          if (masterGain) {
            const now = ctx.currentTime;
            masterGain.gain.cancelScheduledValues(now);
            masterGain.gain.setValueAtTime(masterGain.gain.value, now);
            masterGain.gain.linearRampToValueAtTime(1, now + 0.15);
          }

          if (mainBuffer || itineraryBuffer) {
            startBufferLoop('main');
            if (activeZone === 'itinerary') {
              startBufferLoop('itinerary');
            }
            syncGainLevels(true);
            return true;
          }

          // While MP3 bytes finish initial decode (~100ms), start HTMLAudio fallback seamlessly
          decodePendingBuffers();
          if (customAudioUrl && typeof Audio !== 'undefined') {
            if (!fallbackEl) {
              fallbackEl = new Audio(customAudioUrl);
              fallbackEl.loop = true;
              fallbackEl.volume = TARGET_VOLUME;
            }
            try {
              useHtmlFallback = true;
              await fallbackEl.play();
              if (!isPlaying || !useHtmlFallback) {
                fallbackEl.pause();
              }
              return true;
            } catch {
              return true; // AudioContext IS running; decodePendingBuffers() will start loop immediately once decoded
            }
          }
          return true;
        }
        return false;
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
          startBufferLoop('main');
          // Always restart event-music cleanly from 0:00 on both top-down and bottom-up entry
          startBufferLoop('itinerary', { restart: true });
          syncGainLevels(false);
        } else {
          decodePendingBuffers();
        }
      } else {
        syncGainLevels(false);
        clearTimeout(itineraryStopTimer);
        itineraryStopTimer = setTimeout(() => {
          if (activeZone === 'main') {
            stopItinerarySource();
          }
        }, Math.ceil(CROSSFADE_SEC * 1000) + 80);
      }
    },
    pause() {
      isPlaying = false;
      clearTimeout(suspendTimer);
      if (fallbackEl && useHtmlFallback) {
        fallbackEl.pause();
      }
      if (audioCtx && masterGain && audioCtx.state === 'running') {
        const now = audioCtx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(masterGain.gain.value, now);
        masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.12);
        suspendTimer = setTimeout(() => {
          if (!isPlaying && audioCtx && audioCtx.state === 'running') {
            audioCtx.suspend().catch(() => {});
          }
        }, 150);
      }
      stopSynth();
    },
    destroy() {
      destroyed = true;
      isPlaying = false;
      clearTimeout(suspendTimer);
      if (fallbackEl) {
        fallbackEl.pause();
        fallbackEl = null;
      }
      if (mainSource) {
        try {
          mainSource.stop();
        } catch {
          // ignore
        }
        mainSource = null;
      }
      stopItinerarySource();
      stopSynth();
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
        masterGain = null;
        mainGain = null;
        itineraryGain = null;
      }
      rawBytesCache = { main: null, itinerary: null };
    },
  };
}
