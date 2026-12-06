import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { playUnlockImpact } from '../utils/cyberVoice';

interface UnlockLaunchOverlayProps {
  visible: boolean;
  gameTitle: string;
  subtitle?: string;
  onComplete: () => void;
}

export function UnlockLaunchOverlay({
  visible,
  gameTitle,
  subtitle = '0.50x ZERO-LAG · REAL FPS · HYBRID DRAG ARMED',
  onComplete,
}: UnlockLaunchOverlayProps) {
  useEffect(() => {
    if (!visible) return;
    playUnlockImpact();
    const timer = window.setTimeout(() => {
      onComplete();
    }, 1750);
    return () => window.clearTimeout(timer);
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="UNLOCK Cinematic Game Launch"
          onClick={onComplete}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[60] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#040407]"
        >
          {/* Letterbox theater vignette + radial crimson plasma */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(255,46,76,0.22) 0%, rgba(16,185,129,0.08) 32%, rgba(4,4,7,0.98) 72%)',
            }}
          />

          {/* Top & Bottom Cinema Letterbox Bars */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleY: 1 }}
            animate={{ scaleY: 1 }}
            className="pointer-events-none absolute inset-x-0 top-0 h-12 border-b border-white/10 bg-black sm:h-16"
          />
          <motion.div
            aria-hidden="true"
            initial={{ scaleY: 1 }}
            animate={{ scaleY: 1 }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 border-t border-white/10 bg-black sm:h-16"
          />

          {/* Expanding Shockwave Halo */}
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.25, opacity: 0.95 }}
            animate={{ scale: 2.8, opacity: 0 }}
            transition={{ duration: 1.35, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute h-52 w-52 rounded-full border-2 border-[#FF2E4C] shadow-[0_0_60px_rgba(255,46,76,0.9)]"
          />

          {/* Horizontal Laser Light Sweep */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: [0, 1.1, 0.9], opacity: [0, 1, 0.65] }}
            transition={{ duration: 0.85, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute h-[2px] w-[78%] max-w-2xl bg-gradient-to-r from-transparent via-[#FF2E4C] to-transparent shadow-[0_0_24px_#FF2E4C]"
          />

          {/* Main Studio-Grade UNLOCK Crest */}
          <motion.div
            initial={{ opacity: 0, scale: 1.9, letterSpacing: '0.7em' }}
            animate={{ opacity: 1, scale: 1, letterSpacing: '0.32em' }}
            transition={{ duration: 0.65, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 text-center px-4"
          >
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12 }}
              className="mb-3 font-mono text-[11px] font-bold tracking-[0.42em] text-zinc-400 uppercase"
            >
              JULIUS X ENGINE · STUDIO LAUNCH
            </motion.div>

            <h1
              className="font-display text-5xl font-black uppercase text-white sm:text-7xl"
              style={{
                textShadow:
                  '0 0 38px rgba(255, 46, 76, 0.85), 0 0 80px rgba(255, 255, 255, 0.25)',
              }}
            >
              UNLOCK
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.72 }}
              className="mt-4 font-mono text-xs font-semibold tracking-[0.22em] text-emerald-400 uppercase sm:text-sm"
            >
              {gameTitle} · {subtitle}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
