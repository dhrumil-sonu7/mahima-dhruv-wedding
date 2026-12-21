/**
 * Detects whether the viewport is currently within the Events Itinerary chapters
 * (Chapter I / day-1 through Chapter V / day-5, before Dear Daughter & Blessings).
 */
export function isViewportInItinerary() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  const day1 = document.getElementById('day-1');
  const lastDay = document.getElementById('day-5') || document.getElementById('day-4') || document.getElementById('day-3');
  const nextSection = document.getElementById('dear-daughter') || document.getElementById('blessings');
  if (!day1 || !lastDay) return false;

  const vh = window.innerHeight || 800;
  const enteredDay1 = day1.getBoundingClientRect().top <= vh * 0.62;
  const inLastDayOrAbove = lastDay.getBoundingClientRect().bottom >= vh * 0.22;
  const beforeNextSection = !nextSection || nextSection.getBoundingClientRect().top > vh * 0.48;

  return enteredDay1 && inLastDayOrAbove && beforeNextSection;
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
    const nextState = isViewportInItinerary();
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
