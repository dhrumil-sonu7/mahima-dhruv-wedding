import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { Feather, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CornerOrnament, GoldDivider } from './MandalaDecor';

export default function DearDaughterSection() {
  const { lang, t } = useLanguage();
  const td = t.dearDaughter;
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 96%', 'end 10%'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 22 });
  const cardScale = useTransform(smoothProgress, [0, 0.22, 0.82, 1], [0.84, 1, 1, 0.92]);
  const cardY = useTransform(smoothProgress, [0, 0.22, 0.82, 1], [65, 0, 0, -24]);
  const cardOpacity = useTransform(smoothProgress, [0, 0.16, 0.88, 1], [0.25, 1, 1, 0.72]);

  return (
    <section
      id="dear-daughter"
      ref={sectionRef}
      className="relative z-10 py-4 sm:py-6 px-4 perspective-stage scroll-mt-24"
    >
      <div className="mx-auto max-w-3xl">
        <motion.article
          style={{
            scale: cardScale,
            y: cardY,
            opacity: cardOpacity,
            willChange: 'transform, opacity',
          }}
          className="relative rounded-[30px] bg-gradient-to-b from-[#FFFDF8] via-[#FAF2E2] to-[#F5E7CE] royal-card-shadow border border-[#C89B3C]/70 overflow-hidden px-6 py-9 sm:px-12 sm:py-12 text-center"
        >
          <div className="pointer-events-none absolute inset-2.5 rounded-[22px] border border-[#C89B3C]/40" />
          <CornerOrnament className="pointer-events-none absolute top-4 left-4 w-8 h-8 text-[#C89B3C]" />
          <CornerOrnament className="pointer-events-none absolute top-4 right-4 w-8 h-8 text-[#C89B3C]" flipX />
          <CornerOrnament className="pointer-events-none absolute bottom-4 left-4 w-8 h-8 text-[#C89B3C]" flipY />
          <CornerOrnament className="pointer-events-none absolute bottom-4 right-4 w-8 h-8 text-[#C89B3C]" flipX flipY />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7A162A]/8 border border-[#C89B3C]/50 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A162A]">
              <Feather className="w-3.5 h-3.5 text-[#9E7322]" aria-hidden="true" />
              <span>{td.eyebrow}</span>
            </span>

            <h2
              className={`mt-4 gold-shimmer-text ${
                lang === 'en'
                  ? 'font-script text-5xl sm:text-6xl leading-[1.3] px-3 pt-1 pb-1'
                  : 'font-serif-royal text-3xl sm:text-5xl font-bold leading-snug'
              }`}
            >
              {td.heading}
            </h2>

            <GoldDivider className="my-5" />

            <div className="mx-auto max-w-xl space-y-4 font-serif-royal text-lg sm:text-[21px] font-medium text-[#3B141A] leading-relaxed">
              {td.paragraphs.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </div>

            <div className="mt-7 flex items-center justify-center gap-2 text-[#C89B3C]" aria-hidden="true">
              <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C89B3C]" />
              <Sparkles className="w-4 h-4" />
              <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C89B3C]" />
            </div>

            <p className="mt-5 font-serif-royal italic text-base sm:text-lg text-[#5C3A3F]">
              {td.closing}
            </p>
            <p className="mt-1 font-serif-royal text-2xl sm:text-3xl font-bold text-[#4A0D18]">
              {td.signature}
            </p>
          </div>
        </motion.article>
      </div>
    </section>
  );
}
