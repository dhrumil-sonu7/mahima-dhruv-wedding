import React from 'react';
import { motion } from 'motion/react';
import { ChevronRight, MapPin, Sparkles } from 'lucide-react';
import { WEDDING_DAYS } from '../data/events';
import { useLanguage } from '../context/LanguageContext';
import { scrollToSection } from '../utils/scrollToSection';
import { CornerOrnament } from './MandalaDecor';

const ROW_ACCENTS = {
  'day-1': {
    dot: 'bg-[#7A162A] ring-[#C89B3C]/45',
    badge: 'bg-[#7A162A]/10 text-[#5C1020] border-[#7A162A]/25',
    pill: 'bg-[#5C1020] text-[#FAF4E8]',
    hover: 'hover:bg-[#7A162A]/[0.04]',
  },
  'day-2': {
    dot: 'bg-[#164234] ring-[#1E5643]/35',
    badge: 'bg-[#164234]/10 text-[#164234] border-[#1E5643]/25',
    pill: 'bg-[#164234] text-[#FAF4E8]',
    hover: 'hover:bg-[#164234]/[0.045]',
  },
  'day-3': {
    dot: 'bg-[#B45309] ring-[#D97706]/35',
    badge: 'bg-[#B45309]/10 text-[#9A3412] border-[#D97706]/30',
    pill: 'bg-[#9A3412] text-[#FAF4E8]',
    hover: 'hover:bg-[#B45309]/[0.045]',
  },
  'day-4': {
    dot: 'bg-[#1F386E] ring-[#1F386E]/30',
    badge: 'bg-[#162952]/10 text-[#132245] border-[#1F386E]/25',
    pill: 'bg-[#132245] text-[#FAF4E8]',
    hover: 'hover:bg-[#162952]/[0.045]',
  },
  'day-5': {
    dot: 'bg-[#4A0D18] ring-[#C89B3C]/50',
    badge: 'bg-[#4A0D18]/10 text-[#4A0D18] border-[#C89B3C]/45',
    pill: 'bg-gradient-to-r from-[#4A0D18] to-[#7A162A] text-[#FFF3C4]',
    hover: 'hover:bg-[#4A0D18]/[0.045]',
  },
};

export default function ScheduleOverviewTable() {
  const { t } = useLanguage();
  const ov = t.schedule.overview;

  // Group ceremony cards by calendar date so multi-function days (30 Jan) show one unified date cell
  const dayGroups = [];
  for (const day of WEDDING_DAYS) {
    const last = dayGroups[dayGroups.length - 1];
    if (last && last.shortDate === day.shortDate) {
      last.items.push(day);
    } else {
      dayGroups.push({ shortDate: day.shortDate, items: [day] });
    }
  }

  let runningRowIdx = 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative mb-8 sm:mb-10 rounded-[26px] border border-[#C89B3C]/65 bg-[#FFFDF8] bg-card-silk royal-card-shadow overflow-hidden"
    >
      {/* Royal Maroon Band */}
      <div className="relative bg-gradient-to-r from-[#3D0813] via-[#661224] to-[#3D0813] px-4 py-3.5 sm:px-6 sm:py-4 text-center border-b-2 border-[#E8C97A]/80">
        <p className="inline-flex items-center gap-1.5 font-serif-royal text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-[#F4D88A]">
          <Sparkles className="w-3 h-3" aria-hidden="true" />
          <span>{ov.eyebrow}</span>
          <Sparkles className="w-3 h-3" aria-hidden="true" />
        </p>
        <p className="mt-0.5 text-[11px] sm:text-xs font-serif-royal italic text-[#FAF4E8]/85">
          {ov.hint}
        </p>
      </div>

      {/* Corner Filigree */}
      <CornerOrnament className="pointer-events-none hidden sm:block absolute bottom-2.5 left-2.5 w-6 h-6 text-[#C89B3C]/70" />
      <CornerOrnament className="pointer-events-none hidden sm:block absolute bottom-2.5 right-2.5 w-6 h-6 text-[#C89B3C]/70" flipX flipY />

      <div className="relative z-10 overflow-x-auto">
        <table className="w-full border-collapse text-center">
          <thead>
            <tr className="border-b border-[#C89B3C]/50 bg-[#FAF0DC]/85">
              <th
                scope="col"
                className="w-[82px] sm:w-[132px] py-2.5 px-2 sm:px-4 align-middle text-center font-serif-royal text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#5C1020]"
              >
                {ov.columns.date}
              </th>
              <th
                scope="col"
                className="py-2.5 px-2 sm:px-4 align-middle text-center font-serif-royal text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#5C1020]"
              >
                {ov.columns.function}
              </th>
              <th
                scope="col"
                className="py-2.5 px-2 sm:px-4 align-middle text-center font-serif-royal text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#5C1020]"
              >
                {ov.columns.time}
              </th>
            </tr>
          </thead>

          <tbody>
            {dayGroups.map((group, gIdx) => {
              const dateMeta = ov.shortDates[group.shortDate] || {
                weekday: group.items[0].weekday.slice(0, 3),
                dayNum: group.shortDate,
                year: '2027',
              };
              const isLastGroup = gIdx === dayGroups.length - 1;

              return group.items.map((day, itemIdx) => {
                const locDay = t.schedule.days[day.id];
                const accent = ROW_ACCENTS[day.id] || ROW_ACCENTS['day-1'];
                const isFirstInGroup = itemIdx === 0;
                const isLastInGroup = itemIdx === group.items.length - 1;
                const rowBorder =
                  isLastInGroup && !isLastGroup
                    ? 'border-b border-[#C89B3C]/50'
                    : !isLastInGroup
                      ? 'border-b border-dashed border-[#C89B3C]/35'
                      : '';
                const groupTint = gIdx % 2 === 1 ? 'bg-[#FAF2E2]/45' : 'bg-transparent';
                const rowDelay = runningRowIdx++ * 0.04;

                return (
                  <motion.tr
                    key={day.id}
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: rowDelay }}
                    onClick={() => scrollToSection(day.id, 64)}
                    tabIndex={0}
                    role="link"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        scrollToSection(day.id, 64);
                      }
                    }}
                    className={`group cursor-pointer transition-colors ${groupTint} ${accent.hover} focus:outline-none focus-visible:bg-[#C89B3C]/12`}
                  >
                    {/* Unified Date Cell for Multi-Event Days */}
                    {isFirstInGroup && (
                      <td
                        rowSpan={group.items.length}
                        className={`align-middle text-center py-3.5 px-2 sm:px-4 border-r border-[#C89B3C]/28 ${
                          !isLastGroup ? 'border-b border-[#C89B3C]/50' : ''
                        }`}
                      >
                        <div className="mx-auto inline-flex flex-col items-center justify-center rounded-xl border border-[#C89B3C]/45 bg-[#FFFDF8] px-2 py-1.5 sm:px-3.5 sm:py-2 min-w-[60px] sm:min-w-[88px] shadow-[0_2px_8px_rgba(92,16,32,0.06)]">
                          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em] text-[#9E7322] leading-tight">
                            {dateMeta.weekday}
                          </span>
                          <span className="mt-0.5 font-serif-royal text-sm sm:text-lg font-bold text-[#3D0813] leading-tight tabular-nums whitespace-nowrap">
                            {dateMeta.dayNum}
                          </span>
                          <span className="text-[9px] font-semibold tracking-[0.1em] text-[#694348] tabular-nums">
                            {dateMeta.year}
                          </span>
                        </div>
                      </td>
                    )}

                    {/* Function Title + Venue */}
                    <td className={`py-3 px-2 sm:py-3.5 sm:px-4 align-middle text-center ${rowBorder}`}>
                      <div className="flex flex-col items-center justify-center gap-0.5">
                        <div className="inline-flex max-w-full flex-nowrap items-center justify-center gap-1.5 sm:gap-2">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0 rounded-full ring-[3px] sm:ring-4 ${accent.dot}`}
                          />
                          <span className="min-w-0 font-serif-royal text-[14.5px] sm:text-xl font-bold text-[#2B1116] leading-tight text-center group-hover:text-[#5C1020] transition-colors">
                            {locDay?.title || day.title}
                          </span>
                          <ChevronRight
                            className="w-3.5 h-3.5 text-[#C89B3C] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0"
                            aria-hidden="true"
                          />
                        </div>

                        <a
                          href={day.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.stopPropagation()}
                          aria-label={`Get directions to ${locDay?.venueName || day.venueName}`}
                          className="mt-0.5 inline-flex items-center justify-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] sm:text-xs text-[#694348] leading-snug text-center underline decoration-[#C89B3C]/65 underline-offset-2 hover:text-[#5C1020] hover:decoration-[#7A162A] hover:bg-[#C89B3C]/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C]"
                        >
                          <MapPin className="w-3 h-3 shrink-0 text-[#9E7322]" aria-hidden="true" />
                          <span>{locDay?.venueName || day.venueName}</span>
                        </a>
                      </div>
                    </td>

                    {/* Paired Rituals & Timings */}
                    <td className={`py-3 px-2 sm:py-3.5 sm:px-4 align-middle text-center ${rowBorder}`}>
                      <ul className="space-y-1.5">
                        {day.events.map((ev) => {
                          const locEv = locDay?.events?.[ev.id];
                          return (
                            <li
                              key={ev.id}
                              className="flex flex-col items-center justify-center sm:flex-row sm:items-center sm:justify-center gap-0.5 sm:gap-2"
                            >
                              <span className="text-[11px] sm:text-xs font-medium text-[#4A252A] leading-tight text-center">
                                {locEv?.name || ev.name}
                              </span>
                              {ev.badgeType === 'location' ? (
                                ev.badgeMapsUrl ? (
                                  <a
                                    href={ev.badgeMapsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    onKeyDown={(e) => e.stopPropagation()}
                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold leading-tight whitespace-nowrap shadow-xs hover:brightness-110 transition-all ${accent.pill}`}
                                  >
                                    <MapPin className="w-2.5 h-2.5 shrink-0 text-[#F4D88A]" aria-hidden="true" />
                                    <span>{locEv?.time || ev.time}</span>
                                  </a>
                                ) : (
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold leading-tight whitespace-nowrap shadow-xs ${accent.pill}`}
                                  >
                                    <MapPin className="w-2.5 h-2.5 shrink-0 text-[#F4D88A]" aria-hidden="true" />
                                    <span>{locEv?.time || ev.time}</span>
                                  </span>
                                )
                              ) : (
                                <span
                                  className={`inline-block rounded-full px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold leading-tight whitespace-nowrap shadow-xs tabular-nums ${accent.pill}`}
                                >
                                  {locEv?.time || ev.time}
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </td>
                  </motion.tr>
                );
              });
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
