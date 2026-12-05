import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, Volume2 } from 'lucide-react';
import { playJuliusVoice } from '../utils/cyberVoice';
import { CyberCore3D } from './CyberCore3D';

interface SplashOverlayProps {
  visible: boolean;
  onDismiss: () => void;
}

export function SplashOverlay({ visible, onDismiss }: SplashOverlayProps) {
  useEffect(() => {
    if (!visible) return;
    playJuliusVoice();
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 2700);
    return () => window.clearTimeout(timer);
  }, [visible, onDismiss]);

  const handleEnter = () => {
    playJuliusVoice();
    onDismiss();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="JULIUS X Launch Screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#050508] px-6 text-center [perspective:1200px]"
        >
          {/* Ambient crimson depth glow */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0.25, scale: 0.8 }}
            animate={{ opacity: [0.35, 0.85, 0.45], scale: [0.9, 1.15, 0.95] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,46,76,0.24)_0%,rgba(5,5,8,0)_58%)]"
          />

          {/* Floating 3D Orbiting Satellite Nodes */}
          <motion.div
            aria-hidden="true"
            animate={{ y: [-8, 10, -8], rotate: [0, 360] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute h-72 w-72 rounded-full border border-white/[0.06]"
          >
            <div className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-sm bg-[#FF2E4C] shadow-[0_0_12px_#FF2E4C]" />
            <div className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-sm bg-zinc-200" />
          </motion.div>

          {/* Levitating 3D Core */}
          <motion.div
            initial={{ opacity: 0, scale: 0.45, y: 40, rotateX: 35, rotateY: -40 }}
            animate={{ opacity: 1, scale: 1, y: [0, -14, 0], rotateX: 0, rotateY: 0 }}
            transition={{
              opacity: { duration: 0.65 },
              scale: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
              rotateX: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
              rotateY: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
              y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="relative flex items-center justify-center"
          >
            <CyberCore3D size={220} active speedMultiplier={1.4} />
          </motion.div>

          {/* Floating Title Card */}
          <motion.div
            initial={{ opacity: 0, y: 24, rotateX: 24 }}
            animate={{ opacity: 1, y: [0, -4, 0], rotateX: 0 }}
            transition={{
              opacity: { duration: 0.55, delay: 0.18 },
              rotateX: { duration: 0.55, delay: 0.18 },
              y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 0.2 },
            }}
            className="relative mt-2 flex flex-col items-center"
          >
            <h1 className="font-display text-4xl font-bold tracking-[0.22em] text-zinc-100 drop-shadow-[0_0_24px_rgba(255,46,76,0.45)] sm:text-5xl">
              JULIUS X
            </h1>

            <div className="mt-3 h-0.5 w-52 bg-gradient-to-r from-transparent via-[#FF2E4C] to-transparent" />

            <p className="mt-3 font-mono text-xs tracking-[0.2em] text-zinc-300">
              120 FPS · Thermal Guard · AX Plugins
            </p>
          </motion.div>

          <motion.button
            type="button"
            onClick={handleEnter}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.3, delay: 0.45 }}
            className="relative mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#FF2E4C]/50 bg-[#111217]/90 px-5 py-2 text-xs font-semibold text-zinc-100 transition-colors hover:border-[#FF2E4C] hover:bg-[#FF2E4C]/20"
          >
            <Sparkles className="h-4 w-4 text-[#FF2E4C]" aria-hidden="true" />
            <Volume2 className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
            <span>Enter Console</span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
