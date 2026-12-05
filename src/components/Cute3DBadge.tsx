import React from 'react';
import { motion } from 'motion/react';

interface Cute3DBadgeProps {
  icon: React.ReactNode;
  active?: boolean;
  tone?: 'crimson' | 'emerald' | 'amber' | 'sky';
  className?: string;
}

const TONE_MAP = {
  crimson: {
    activeBg: 'from-[#FF2E4C]/30 to-[#FF2E4C]/5 border-[#FF2E4C]/55 shadow-[0_10px_24px_rgba(255,46,76,0.22)]',
    idleBg: 'from-white/[0.06] to-transparent border-white/10',
  },
  emerald: {
    activeBg: 'from-emerald-500/30 to-emerald-500/5 border-emerald-500/55 shadow-[0_10px_24px_rgba(16,185,129,0.2)]',
    idleBg: 'from-white/[0.06] to-transparent border-white/10',
  },
  amber: {
    activeBg: 'from-amber-500/30 to-amber-500/5 border-amber-500/55 shadow-[0_10px_24px_rgba(245,158,11,0.2)]',
    idleBg: 'from-white/[0.06] to-transparent border-white/10',
  },
  sky: {
    activeBg: 'from-sky-500/30 to-sky-500/5 border-sky-500/55 shadow-[0_10px_24px_rgba(14,165,233,0.2)]',
    idleBg: 'from-white/[0.06] to-transparent border-white/10',
  },
};

export function Cute3DBadge({
  icon,
  active = true,
  tone = 'crimson',
  className = '',
}: Cute3DBadgeProps) {
  const palette = TONE_MAP[tone];

  return (
    <div className={`[perspective:600px] ${className}`}>
      <motion.div
        animate={
          active
            ? {
                y: [0, -4, 0],
                rotateX: [4, -6, 4],
                rotateY: [-6, 8, -6],
              }
            : { y: 0, rotateX: 0, rotateY: 0 }
        }
        transition={
          active
            ? { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.25 }
        }
        whileHover={{ scale: 1.08, rotateY: 16 }}
        className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br transition-colors ${
          active ? palette.activeBg : palette.idleBg
        }`}
      >
        {/* Subtle 3D specular edge highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1.5 top-1 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
        />
        {icon}
      </motion.div>
    </div>
  );
}
