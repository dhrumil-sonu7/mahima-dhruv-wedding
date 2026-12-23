import React from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';

export default function MusicToggle({ playing, onToggle }) {
  return (
    <motion.button
      type="button"
      data-testid="shehnai-audio-toggle"
      onClick={onToggle}
      aria-label={playing ? 'Mute background music' : 'Play background music'}
      title={playing ? 'Mute music' : 'Play music'}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.9, duration: 0.6 }}
      className="cursor-pointer fixed bottom-4 right-4 z-[85] flex h-12 w-12 items-center justify-center rounded-full border border-[#C89B3C]/75 bg-[#3A0812]/92 text-[#F4D88A] shadow-[0_8px_30px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all hover:scale-105 hover:border-[#F4D88A] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4D88A]"
    >
      {playing ? (
        <>
          {/* Subtle pulsing sound halo ring when music is playing */}
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.32, 1], opacity: [0.55, 0, 0.55] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 rounded-full border border-[#F4D88A]/70"
          />
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.12, 1] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            className="relative z-10 inline-flex items-center justify-center"
          >
            <Volume2 className="h-5 w-5" />
          </motion.span>
        </>
      ) : (
        <VolumeX className="h-5 w-5 opacity-85" aria-hidden="true" />
      )}
    </motion.button>
  );
}
