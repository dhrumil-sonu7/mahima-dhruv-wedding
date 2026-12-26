import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { lookupGuest, normalizeCode } from './data/guests';
import GuestGate from './components/GuestGate';
import CurtainWelcomeOverlay from './components/CurtainWelcomeOverlay';
import SacredHeader from './components/SacredHeader';
import HeroSection from './components/HeroSection';
import ScheduleSection from './components/ScheduleSection';
import BlessingsSection from './components/BlessingsSection';
import FooterRsvp from './components/FooterRsvp';
import HostBlessingsVault from './components/HostBlessingsVault';
import { RoyalAtmosphere, ScrollJourneyConnector } from './components/MandalaDecor';
import Petals from './components/Petals';
import MusicToggle from './components/MusicToggle';
import { createWeddingAudioController } from './utils/shehnaiAudio';
import { subscribeItineraryZone } from './utils/itineraryZone';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import couplePhotoDefault from '../assets/images/couple.jpeg';
import mandalaGoldClean from '../assets/images/mandala-gold-clean.png';
import coupleNamasteVideo from '../assets/videos/bride&groom_namaste.mp4';
import ganeshaIdolImg from '../assets/icons/ganesha-idol.jpg';

function isPageReload() {
  if (typeof window === 'undefined') return false;
  try {
    const navEntries = window.performance?.getEntriesByType?.('navigation');
    if (navEntries && navEntries.length > 0) {
      return navEntries[0].type === 'reload';
    }
    return window.performance?.navigation?.type === 1;
  } catch {
    return false;
  }
}

function resolveInitialState() {
  if (typeof window === 'undefined') {
    return { guest: null, phase: 'gate', initialCode: '', initialError: '', isHostVault: false };
  }
  const params = new URLSearchParams(window.location.search);
  if (params.get('host') === 'blessings') {
    return { guest: null, phase: 'host', initialCode: '', initialError: '', isHostVault: true };
  }

  // Any browser refresh always returns the visitor to the Guest Gate entry page
  if (isPageReload()) {
    if (params.has('code') || window.location.hash) {
      const url = new URL(window.location.href);
      url.searchParams.delete('code');
      url.hash = '';
      window.history.replaceState({}, '', url.toString());
    }
    return { guest: null, phase: 'gate', initialCode: '', initialError: '', isHostVault: false };
  }

  const rawCode = params.get('code');
  if (!rawCode) {
    return { guest: null, phase: 'gate', initialCode: '', initialError: '', isHostVault: false };
  }

  const normalized = normalizeCode(rawCode);
  const matched = lookupGuest(normalized);
  if (matched) {
    return {
      guest: matched,
      phase: 'welcome',
      initialCode: normalized,
      initialError: '',
      isHostVault: false,
    };
  }

  return {
    guest: null,
    phase: 'gate',
    initialCode: normalized,
    initialError: `Invite code "${normalized}" was not recognized. Please enter a valid lowercase code.`,
    isHostVault: false,
  };
}

function AppContent() {
  const { t } = useLanguage();
  const [initial] = useState(resolveInitialState);
  const [guest, setGuest] = useState(initial.guest);
  const [phase, setPhase] = useState(initial.phase); // 'gate' | 'welcome' | 'main' | 'host'
  const [mainSectionsReady, setMainSectionsReady] = useState(initial.phase === 'main');
  const [welcomeKey, setWelcomeKey] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const wasPlayingBeforeRecordRef = useRef(false);
  const userMutedRef = useRef(false);
  const actualPlayingRef = useRef(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const controller = createWeddingAudioController();
    audioRef.current = controller;
    if (initial.isHostVault) {
      return () => {
        controller.destroy();
      };
    }

    let cancelled = false;
    let listenersAttached = false;
    // Tracks whether music was playing before the browser tab was backgrounded
    let resumeOnVisible = false;

    const removeGestureListeners = () => {
      if (!listenersAttached) return;
      listenersAttached = false;
      window.removeEventListener('pointerup', handleFirstInteraction, true);
      window.removeEventListener('touchend', handleFirstInteraction, true);
      window.removeEventListener('click', handleFirstInteraction, true);
      window.removeEventListener('keydown', handleFirstInteraction, true);
      window.removeEventListener('input', handleFirstInteraction, true);
    };

    const attachGestureListeners = () => {
      if (listenersAttached || cancelled) return;
      listenersAttached = true;
      // Use official user-activation events only so touchstart/pointerdown never swallow touchend/click/input
      window.addEventListener('pointerup', handleFirstInteraction, { capture: true, passive: true });
      window.addEventListener('touchend', handleFirstInteraction, { capture: true, passive: true });
      window.addEventListener('click', handleFirstInteraction, { capture: true, passive: true });
      window.addEventListener('keydown', handleFirstInteraction, { capture: true, passive: true });
      window.addEventListener('input', handleFirstInteraction, { capture: true, passive: true });
    };

    const tryStartAudio = async () => {
      if (cancelled || userMutedRef.current) return false;
      if (actualPlayingRef.current && controller.isRunning()) return true;
      const ok = await controller.play();
      if (!cancelled) {
        actualPlayingRef.current = ok;
        setMusicPlaying(ok);
        if (ok) removeGestureListeners();
      }
      return ok;
    };

    function handleFirstInteraction(e) {
      if (userMutedRef.current) {
        removeGestureListeners();
        return;
      }
      if (actualPlayingRef.current && controller.isRunning()) {
        removeGestureListeners();
        return;
      }
      if (e?.target?.closest?.('[data-testid="shehnai-audio-toggle"]')) {
        return;
      }
      tryStartAudio();
    }

    const handlePageHide = () => {
      // Stop immediately when the browser tab/app is closed
      resumeOnVisible = actualPlayingRef.current && !userMutedRef.current;
      controller.pause();
      actualPlayingRef.current = false;
      setMusicPlaying(false);
    };

    const handleVisibilityChange = () => {
      if (cancelled) return;
      if (document.visibilityState === 'hidden') {
        resumeOnVisible = actualPlayingRef.current && !userMutedRef.current;
        if (actualPlayingRef.current) {
          controller.pause();
          actualPlayingRef.current = false;
          setMusicPlaying(false);
        }
        return;
      }
      if (document.visibilityState === 'visible' && resumeOnVisible && !userMutedRef.current) {
        resumeOnVisible = false;
        controller.play().then((ok) => {
          if (!cancelled) {
            actualPlayingRef.current = ok;
            setMusicPlaying(ok);
            if (!ok) attachGestureListeners();
          }
        });
      }
    };

    const handlePageShow = () => {
      if (cancelled || userMutedRef.current) return;
      if (resumeOnVisible) {
        resumeOnVisible = false;
        tryStartAudio().then((ok) => {
          if (!ok) attachGestureListeners();
        });
      }
    };

    attachGestureListeners();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handlePageHide);
    window.addEventListener('pageshow', handlePageShow);

    // Attempt immediate autoplay for browsers that permit it; otherwise first tap/type unlocks seamlessly
    tryStartAudio();

    return () => {
      cancelled = true;
      removeGestureListeners();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handlePageHide);
      window.removeEventListener('pageshow', handlePageShow);
      controller.destroy();
    };
  }, [initial.isHostVault]);

  // Pre-decode invitation images while guest is on the gate so curtain reveal opens smoothly
  useEffect(() => {
    if (phase !== 'gate' || typeof window === 'undefined') return;
    let cancelled = false;
    const warmTimer = setTimeout(() => {
      if (cancelled) return;
      const urls = [
        mandalaGoldClean,
        ganeshaIdolImg,
        couplePhotoDefault,
      ];
      urls.forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => { });
        }
      });

      const preloadVideo = document.createElement('video');
      preloadVideo.preload = 'auto';
      preloadVideo.muted = true;
      preloadVideo.playsInline = true;
      preloadVideo.src = coupleNamasteVideo;
      preloadVideo.load();
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(warmTimer);
    };
  }, [phase]);

  const toggleMusic = useCallback(async () => {
    if (!audioRef.current) return;
    if (musicPlaying && audioRef.current.isRunning()) {
      userMutedRef.current = true;
      actualPlayingRef.current = false;
      audioRef.current.pause();
      setMusicPlaying(false);
    } else {
      userMutedRef.current = false;
      const ok = await audioRef.current.play();
      actualPlayingRef.current = ok;
      setMusicPlaying(ok);
    }
  }, [musicPlaying]);

  useEffect(() => {
    if (phase !== 'main') {
      audioRef.current?.setZone('main');
      return undefined;
    }
    return subscribeItineraryZone(true, (inItinerary) => {
      audioRef.current?.setZone(inItinerary ? 'itinerary' : 'main');
    });
  }, [phase]);

  useEffect(() => {
    if (phase === 'welcome') {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [phase]);

  const prepareAudio = useCallback(() => {
    if (!userMutedRef.current && !actualPlayingRef.current) {
      audioRef.current?.prime();
    }
  }, []);

  const handleUnlock = useCallback(async (unlockedGuest) => {
    setGuest(unlockedGuest);
    setWelcomeKey((k) => k + 1);
    setPhase('welcome');
    if (audioRef.current && !userMutedRef.current && (!actualPlayingRef.current || !audioRef.current.isRunning())) {
      const ok = await audioRef.current.play();
      actualPlayingRef.current = ok;
      setMusicPlaying(ok);
    }
  }, []);

  const handleWelcomeComplete = useCallback(() => {
    setMainSectionsReady(true);
    setPhase('main');
  }, []);

  const handleReplayWelcome = useCallback(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setWelcomeKey((k) => k + 1);
    setPhase('welcome');
  }, []);

  const handleBeforeMediaRecord = useCallback(() => {
    wasPlayingBeforeRecordRef.current = musicPlaying && actualPlayingRef.current;
    if (actualPlayingRef.current && audioRef.current) {
      actualPlayingRef.current = false;
      audioRef.current.pause();
      setMusicPlaying(false);
    }
  }, [musicPlaying]);

  const handleAfterMediaRecord = useCallback(async () => {
    if (wasPlayingBeforeRecordRef.current && audioRef.current && !userMutedRef.current) {
      const ok = await audioRef.current.play();
      actualPlayingRef.current = ok;
      setMusicPlaying(ok);
    }
  }, []);

  if (initial.isHostVault) {
    return (
      <MotionConfig reducedMotion="user">
        <HostBlessingsVault />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <Petals active={phase !== 'welcome'} trackItinerary={phase === 'main'} />
      {phase === 'gate' || !guest ? (
        <GuestGate
          initialCode={initial.initialCode}
          initialError={initial.initialError}
          onPrepareAudio={prepareAudio}
          onUnlock={handleUnlock}
        />
      ) : (
        <>
          <div className="relative min-h-dvh bg-royal-palace overflow-x-clip">
            {/* Main Wedding Invitation Content (full viewport blur handled on GPU by CurtainWelcomeOverlay) */}
            <div
              className="transition-transform duration-700 ease-out"
              style={
                phase === 'welcome'
                  ? { transform: 'scale(0.99)', willChange: 'transform' }
                  : undefined
              }
              aria-hidden={phase === 'welcome'}
            >
              <RoyalAtmosphere />
              <SacredHeader navReady={mainSectionsReady} />
              <main>
                <HeroSection
                  guest={guest}
                  onReplayWelcome={handleReplayWelcome}
                />
                {mainSectionsReady && (
                  <>
                    <ScheduleSection />
                    <BlessingsSection
                      guest={guest}
                      onBeforeMediaRecord={handleBeforeMediaRecord}
                      onAfterMediaRecord={handleAfterMediaRecord}
                    />
                    <ScrollJourneyConnector label={t.schedule.connectors.toRsvp} />
                  </>
                )}
              </main>
              {mainSectionsReady && <FooterRsvp guest={guest} />}
            </div>
          </div>

          {/* Theatrical Curtain Reveal + Namaste Video Welcome Overlay (root viewport-pinned) */}
          <AnimatePresence>
            {phase === 'welcome' && (
              <CurtainWelcomeOverlay
                key={welcomeKey}
                guest={guest}
                onComplete={handleWelcomeComplete}
              />
            )}
          </AnimatePresence>
        </>
      )}
      <MusicToggle playing={musicPlaying} onToggle={toggleMusic} />
    </MotionConfig>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
