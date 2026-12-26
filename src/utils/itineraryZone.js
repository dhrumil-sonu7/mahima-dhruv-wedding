/**
 * Detects whether the viewport is currently within the Events Itinerary chapters
 * (Chapter I / day-1 through Chapter V / day-5, before Blessings).
 * Uses a tiny hysteresis band with zero debounce so track switches happen
 * immediately right as you cross the upper or lower boundary.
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
    // Small hysteresis margin to prevent sub-pixel flicker without adding noticeable lag
    return day1Top <= vh * 0.64 && lastDayBottom >= vh * 0.24 && nextTop > vh * 0.44;
  }

  // Trigger immediately upon crossing into itinerary from either top (Hero) or bottom (Blessings)
  return day1Top <= vh * 0.58 && lastDayBottom >= vh * 0.28 && nextTop > vh * 0.50;
}

/**
 * Subscribes to itinerary zone changes driven by scroll/resize at 60fps rAF throttling.
 */
export function subscribeItineraryZone(enabled, onChange) {
  if (!enabled || typeof window === 'undefined') {
    onChange(false);
    return () => {};
  }

  let rafId = 0;
  let lastState = null;

  const checkZone = () => {
    rafId = 0;
    const nextState = isViewportInItinerary(Boolean(lastState));
    if (nextState !== lastState) {
      lastState = nextState;
      onChange(nextState);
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
    window.removeEventListener('scroll', scheduleCheck);
    window.removeEventListener('resize', scheduleCheck);
  };
}
