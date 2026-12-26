/**
 * Detects whether the viewport is currently within the Events Itinerary chapters
 * (Chapter I / day-1 through Chapter V / day-5, before Blessings),
 * with hysteresis so small scroll jitters near section boundaries never flip-flop tracks.
 */
export function isViewportInItinerary(wasInItinerary = false) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  const day1 = document.getElementById('day-1');
  const lastDay =
    document.getElementById('day-5') ||
    document.getElementById('day-4') ||
    document.getElementById('day-3');
  const nextSection = document.getElementById('blessings');
  if (!day1 || !lastDay) return false;

  const vh = window.innerHeight || 800;
  const day1Top = day1.getBoundingClientRect().top;
  const lastDayBottom = lastDay.getBoundingClientRect().bottom;
  const nextTop = nextSection ? nextSection.getBoundingClientRect().top : Infinity;

  if (wasInItinerary) {
    // Wider exit band so tiny scroll nudges stay steadily on event-music
    return day1Top <= vh * 0.78 && lastDayBottom >= vh * 0.14 && nextTop > vh * 0.36;
  }

  // Tighter enter band so event-music starts cleanly once clearly inside the itinerary
  return day1Top <= vh * 0.52 && lastDayBottom >= vh * 0.28 && nextTop > vh * 0.56;
}

/**
 * Subscribes to itinerary zone changes with rAF throttling, hysteresis, and a short
 * debounce so rapid scrolling past edges never stutters or restarts tracks repeatedly.
 */
export function subscribeItineraryZone(enabled, onChange) {
  if (!enabled || typeof window === 'undefined') {
    onChange(false);
    return () => {};
  }

  let rafId = 0;
  let debounceTimer = 0;
  let lastState = null;

  const checkZone = () => {
    rafId = 0;
    const nextState = isViewportInItinerary(Boolean(lastState));
    if (lastState === null) {
      lastState = nextState;
      onChange(nextState);
      return;
    }
    if (nextState !== lastState) {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const confirmed = isViewportInItinerary(Boolean(lastState));
        if (confirmed !== lastState) {
          lastState = confirmed;
          onChange(confirmed);
        }
      }, 180);
    } else {
      clearTimeout(debounceTimer);
    }
  };

  const scheduleCheck = () => {
    if (!rafId) rafId = requestAnimationFrame(checkZone);
  };

  checkZone();
  window.addEventListener('scroll', scheduleCheck, { passive: true });
  window.addEventListener('resize', scheduleCheck, { passive: true });

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    clearTimeout(debounceTimer);
    window.removeEventListener('scroll', scheduleCheck);
    window.removeEventListener('resize', scheduleCheck);
  };
}
