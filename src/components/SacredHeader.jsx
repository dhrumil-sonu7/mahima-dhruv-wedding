import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import ganeshaIdolImg from '../../assets/icons/ganesha-idol.jpg';
import sathiyaIcon from '../../assets/icons/sathiya.svg';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';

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

export default function SacredHeader() {
  const { t } = useLanguage();
  const { scrollYProgress } = useScroll();
  const smoothScaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  return (
    <header
      style={{ willChange: 'transform', transform: 'translateZ(0)' }}
      className="sticky top-0 z-30 w-full border-b border-[#C89B3C]/50 bg-[#FAF2E2]/94 backdrop-blur-md shadow-[0_6px_26px_rgba(58,8,18,0.1)]"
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

      {/* Live Scroll Progress Gold Ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothScaleX, transformOrigin: '0% 50%' }}
        className="h-[3px] w-full bg-gradient-to-r from-[#7A162A] via-[#F4D88A] to-[#C89B3C]"
      />
    </header>
  );
}
