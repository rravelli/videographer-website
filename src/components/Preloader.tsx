import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const STEP = 0.55; // seconds per count

/** Academy-leader style countdown, then the frame opens like a shutter. */
export function Preloader({ onDone }: { onDone: () => void }) {
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [n, setN] = useState(3);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (reduce) {
      onDone();
      return;
    }
    document.documentElement.style.overflow = "hidden";
    const timers = [
      setTimeout(() => setN(2), STEP * 1000),
      setTimeout(() => setN(1), STEP * 2000),
      setTimeout(() => setOpen(true), STEP * 3000),
      setTimeout(() => {
        document.documentElement.style.overflow = "";
        onDone();
      }, STEP * 3000 + 1100),
    ];
    return () => {
      timers.forEach(clearTimeout);
      document.documentElement.style.overflow = "";
    };
  }, [onDone, reduce]);

  if (reduce) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[400]" aria-hidden>
      {/* Shutter halves */}
      <motion.div
        className="absolute inset-x-0 top-0 h-1/2 bg-ink"
        animate={{ y: open ? "-100%" : 0 }}
        transition={{ duration: 1, ease: [0.83, 0, 0.17, 1] }}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-ink"
        animate={{ y: open ? "100%" : 0 }}
        transition={{ duration: 1, ease: [0.83, 0, 0.17, 1] }}
      />

      <AnimatePresence>
        {!open && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            exit={{ opacity: 0, scale: 1.4 }}
            transition={{ duration: 0.35 }}
          >
            {/* crosshair */}
            <div className="absolute left-1/2 top-0 h-full w-px bg-bone/25" />
            <div className="absolute left-0 top-1/2 h-px w-full bg-bone/25" />

            <div className="relative h-[min(62vw,420px)] w-[min(62vw,420px)]">
              <div className="absolute inset-0 rounded-full border border-bone/50" />
              <div className="absolute inset-[9%] rounded-full border border-bone/30" />
              {/* sweep */}
              <motion.div
                key={n}
                className="absolute inset-[9%] rounded-full"
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: STEP, ease: "linear" }}
                style={{
                  background: "conic-gradient(from 0deg, rgba(238,232,220,0.28), rgba(238,232,220,0) 70%, transparent)",
                }}
              />
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={n}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.3 }}
                  transition={{ duration: 0.18 }}
                  className="font-condensed absolute inset-0 flex items-center justify-center text-[min(40vw,280px)] font-black leading-none text-bone"
                >
                  {n}
                </motion.span>
              </AnimatePresence>
            </div>

            <div className="absolute bottom-8 left-8 font-mono text-[11px] uppercase tracking-[0.3em] text-bone/60">
              Julie Ravelli — Bobine 01
            </div>
            <div className="absolute bottom-8 right-8 font-mono text-[11px] uppercase tracking-[0.3em] text-bone/60">
              Picture start
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
