import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useState } from "react";
import { useReel } from "./ReelPlayer";
import { scrollToTarget, useLenis } from "./SmoothScroll";

const LINKS = [
  ["Reel", "#reel"],
  ["Films", "#films"],
  ["Photogrammes", "#photogrammes"],
  ["Contact", "#contact"],
] as const;

export function Nav({ ready }: { ready: boolean }) {
  const { open } = useReel();
  const lenis = useLenis();
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 300);
  });

  return (
    <>
      <motion.div className="fixed left-0 right-0 top-0 z-[120] h-[2px] origin-left bg-rec" style={{ scaleX: progress }} />
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: ready && !hidden ? 0 : -80, opacity: ready ? 1 : 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-x-0 top-0 z-[110] flex items-center justify-between px-5 py-5 text-bone mix-blend-difference md:px-10 md:py-6"
      >
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget(lenis, 0);
          }}
          className="font-condensed text-3xl font-black md:text-4xl uppercase leading-none tracking-tight"
        >
          J<span className="font-serif font-normal italic normal-case">R</span>
        </a>

        <nav className="hidden items-center gap-10 font-mono text-[13px] uppercase tracking-[0.2em] lg:flex">
          {LINKS.map(([label, href]) => (
            <a
              key={href}
              href={href}
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget(lenis, href);
              }}
              className="group relative overflow-hidden"
            >
              <span className="block transition-transform duration-500 group-hover:-translate-y-full">{label}</span>
              <span className="absolute inset-0 translate-y-full font-serif text-base normal-case italic tracking-normal transition-transform duration-500 group-hover:translate-y-0">
                {label}
              </span>
            </a>
          ))}
        </nav>

        <button
          onClick={(e) => open({ x: e.clientX, y: e.clientY })}
          className="group flex items-center gap-2.5 rounded-full border border-bone/70 px-5 py-2.5 font-mono text-xs uppercase md:px-6 md:py-3 md:text-[13px] tracking-[0.2em] transition-colors hover:bg-bone hover:text-ink"
        >
          <span className="rec-dot h-2.5 w-2.5 rounded-full bg-live" />
          Showreel
        </button>
      </motion.header>
    </>
  );
}
