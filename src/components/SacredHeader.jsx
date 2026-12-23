import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import ganeshaIdolImg from '../../assets/icons/ganesha-idol.jpg';
import sathiyaIcon from '../../assets/icons/sathiya.svg';
import { useLanguage } from '../context/LanguageContext';
import { scrollToSection } from '../utils/scrollToSection';
import LanguageSwitcher from './LanguageSwitcher';

const JOURNEY_STEPS = [
  { id: 'hero' },
  { id: 'day-1' },
  { id: 'day-2' },
  { id: 'day-3' },
  { id: 'day-4' },
  { id: 'day-5' },
  { id: 'blessings' },
  { id: 'rsvp' },
];

const BLESSING_PARTICLES = [
  { bx: '-14px', delay: '0s', dur: '2.2s', color: '#F59E0B' },
  { bx: '0px', delay: '0.55s', dur: '2.5s', color: '#FBBF24' },
  { bx: '14px', delay: '1.1s', dur: '2.1s', color: '#E11D48' },
  { bx: '-8px', delay: '1.65s', dur: '2.4s', color: '#FDE047' },
  { bx: '10px', delay: '0.3s', dur: '2.6s', color: '#FB923C' },
];

function BlessingShower({ children, label }) {
  return (
    <div className="relative inline-flex items-center justify-center">
      <motion.span
        aria-hidden="true"
        animate={{ scale: [0.96, 1.12, 0.96], opacity: [0.45, 0.85, 0.45] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -inset-1.5 rounded-full bg-[radial-gradient(circle,rgba(232,201,122,0.72)_0%,transparent_72%)]"
      />

      <div
        className="pointer-events-none absolute -top-2 inset-x-0 flex justify-center overflow-visible"
        aria-hidden="true"
      >
        {BLESSING_PARTICLES.map((p, i) => (
          <span
            key={i}
            className="blessing-mote absolute w-1.5 h-1.5 rounded-full shadow-[0_0_6px_rgba(251,191,36,0.9)]"
            style={{
              backgroundColor: p.color,
              '--bx': p.bx,
              '--delay': p.delay,
              '--dur': p.dur,
            }}
          />
        ))}
      </div>

      <div
        className="relative z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full p-0.5 bg-gradient-to-br from-[#F4D88A] via-[#C89B3C] to-[#8C6219] shadow-[0_4px_14px_rgba(92,16,32,0.28)]"
        title={label}
      >
        {children}
      </div>
    </div>
  );
}

export default function SacredHeader({ navReady = true }) {
  const { t } = useLanguage();
  const { scrollYProgress } = useScroll();
  const smoothScaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });
  const [activeStep, setActiveStep] = useState('hero');
  const headerRef = useRef(null);
  const navScrollRef = useRef(null);
  const pillRefs = useRef({});

  useEffect(() => {
    let rafId = 0;

    const updateActiveSection = () => {
      rafId = 0;
      const headerHeight = headerRef.current?.getBoundingClientRect().height || 140;
      const anchorY = headerHeight + Math.min(160, (window.innerHeight || 700) * 0.22);

      // Bottom-of-page safeguard so RSVP always highlights at the footer
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (atBottom && document.getElementById('rsvp')) {
        setActiveStep('rsvp');
        return;
      }

      let current = 'hero';
      for (const step of JOURNEY_STEPS) {
        const el = document.getElementById(step.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= anchorY) {
          current = step.id;
        }
      }
      setActiveStep(current);
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [navReady]);

  // Smoothly keep the active chapter pill centered inside the mobile horizontal toolbar
  useEffect(() => {
    const container = navScrollRef.current;
    const activeBtn = pillRefs.current[activeStep];
    if (!container || !activeBtn) return;
    const targetLeft =
      activeBtn.offsetLeft - (container.clientWidth - activeBtn.clientWidth) / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [activeStep]);

  return (
    <header
      ref={headerRef}
      style={{ willChange: 'transform', transform: 'translateZ(0)' }}
      className="sticky top-0 z-30 w-full border-b border-[#C89B3C]/50 bg-[#FAF2E2]/95 backdrop-blur-md shadow-[0_6px_26px_rgba(58,8,18,0.1)]"
    >
      <div className="mx-auto max-w-5xl px-2 sm:px-6 pt-2 pb-1.5 sm:pt-2.5 sm:pb-2">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:gap-4">
          {/* Left: Family Invocations (Gurudev Dutt & Shantinathaya) */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="min-w-0 flex flex-col items-center sm:items-start text-center sm:text-left"
          >
            {t.header.leftInvocations.map((line, i) => (
              <span
                key={i}
                className="font-serif-royal text-[clamp(7.5px,2.15vw,13px)] sm:text-[13px] font-semibold tracking-normal sm:tracking-wide text-[#4A0D18] leading-tight whitespace-nowrap"
              >
                {line}
              </span>
            ))}
          </motion.div>

          {/* Center: Ganesha Idol + Jay Shree Ganeshay Namah */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="relative flex flex-col items-center justify-center text-center shrink-0"
          >
            <div className="flex items-center gap-2">
              <img
                src={sathiyaIcon}
                alt=""
                aria-hidden="true"
                className="hidden sm:block w-5 h-5 object-contain opacity-80"
              />
              <BlessingShower label="Lord Ganesha Blessing">
                <img
                  src={ganeshaIdolImg}
                  alt="Lord Ganesha Idol"
                  className="w-full h-full rounded-full object-cover"
                />
              </BlessingShower>
              <img
                src={sathiyaIcon}
                alt=""
                aria-hidden="true"
                className="hidden sm:block w-5 h-5 object-contain opacity-80"
              />
            </div>
            <span className="mt-1 whitespace-nowrap font-serif-royal text-[clamp(8px,2.2vw,13px)] sm:text-xs font-bold tracking-normal sm:tracking-wider text-[#5C1020] leading-tight">
              {t.header.ganesha}
            </span>
          </motion.div>

          {/* Right: Family Invocations (Mahalaxmiji & Shankaraya) */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="min-w-0 flex flex-col items-center sm:items-end text-center sm:text-right"
          >
            {t.header.rightInvocations.map((line, i) => (
              <span
                key={i}
                className="font-serif-royal text-[clamp(7.5px,2.15vw,13px)] sm:text-[13px] font-semibold tracking-normal sm:tracking-wide text-[#4A0D18] leading-tight whitespace-nowrap"
              >
                {line}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Always-Accessible Language Switcher Inside Website */}
        <div className="mt-1.5 flex justify-center">
          <LanguageSwitcher variant="light" layoutKey="langPillHeader" />
        </div>
      </div>

      {/* Handy Sticky Top Quick-Jump Chapter Toolbar (Mobile-Friendly Swipe Strip) */}
      <div className="w-full border-t border-[#C89B3C]/45 bg-gradient-to-r from-[#2E050D] via-[#4A0D18] to-[#2E050D]">
        <nav
          ref={navScrollRef}
          aria-label="Wedding celebration chapters"
          className="mx-auto max-w-4xl flex items-center sm:justify-center gap-1 px-2.5 sm:px-4 py-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-proximity"
        >
          {JOURNEY_STEPS.map((step) => {
            const isCurrent = activeStep === step.id;
            return (
              <button
                key={step.id}
                ref={(el) => {
                  pillRefs.current[step.id] = el;
                }}
                type="button"
                onClick={() => {
                  setActiveStep(step.id);
                  scrollToSection(step.id, step.id === 'blessings' ? 14 : 18);
                }}
                className={`relative shrink-0 snap-center cursor-pointer select-none touch-manipulation rounded-full px-3 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold tracking-wide transition-colors ${
                  isCurrent ? 'text-[#2B1116]' : 'text-[#FAF4E8]/85 hover:text-[#F4D88A]'
                }`}
              >
                {isCurrent && (
                  <motion.span
                    layoutId="headerChapterPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-r from-[#C89B3C] via-[#F4D88A] to-[#C89B3C] shadow-xs"
                  />
                )}
                <span className="pointer-events-none relative z-10 whitespace-nowrap">{t.schedule.nav[step.id]}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Live Scroll Progress Gold Ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothScaleX, transformOrigin: '0% 50%' }}
        className="h-[3px] w-full bg-gradient-to-r from-[#7A162A] via-[#F4D88A] to-[#C89B3C]"
      />
    </header>
  );
}
