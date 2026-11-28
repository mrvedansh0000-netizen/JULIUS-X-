import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface SplashOverlayProps {
  visible: boolean;
  onDismiss: () => void;
}

export function SplashOverlay({ visible, onDismiss }: SplashOverlayProps) {
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [visible, onDismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="JULIUS X Launch Screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.015 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#060608] px-6 text-center"
        >
          {/* Subtle obsidian vignette & tactical crosshair calibration frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,46,76,0.08)_0%,rgba(6,6,8,0)_52%)]"
          />

          {/* Animated Calibration Rings */}
          <div className="relative flex items-center justify-center">
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 180 180"
              initial={{ opacity: 0, scale: 0.78, rotate: -35 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="h-44 w-44 text-white/15"
            >
              <circle
                cx="90"
                cy="90"
                r="82"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="10 6"
              />
              <circle
                cx="90"
                cy="90"
                r="66"
                fill="none"
                stroke="#FF2E4C"
                strokeOpacity="0.45"
                strokeWidth="1.25"
                strokeDasharray="42 18"
              />
            </motion.svg>

            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="absolute flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#111217] shadow-2xl"
            >
              <img
                src="/src/assets/images/julius_x_emblem_1795858285427.jpg"
                alt="JULIUS X Emblem"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </motion.div>
          </div>

          {/* Staggered Wordmark & Cyber-Engine Calibration Line */}
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative mt-4 font-display text-3xl font-bold tracking-[0.22em] text-zinc-100 sm:text-4xl"
          >
            JULIUS X
          </motion.h1>

          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 h-px w-52 origin-center bg-gradient-to-r from-transparent via-[#FF2E4C] to-transparent"
          />

          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="relative mt-3 font-mono text-[11px] tracking-[0.24em] text-zinc-400"
          >
            CYBER-ENGINE · ZERO-LAG GAME SPACE
          </motion.p>

          <motion.button
            type="button"
            onClick={onDismiss}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25, delay: 0.5 }}
            className="relative mt-10 min-h-[44px] rounded-lg border border-white/10 bg-[#111217]/90 px-5 py-2 text-xs font-medium text-zinc-400 transition-colors hover:border-white/25 hover:text-zinc-100"
          >
            Enter Console
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
