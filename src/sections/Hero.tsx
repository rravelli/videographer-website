import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef } from "react";
import { Magnetic, RiseText } from "../components/fx";
import { useReel } from "../components/ReelPlayer";
import { scrollToTarget, useLenis } from "../components/SmoothScroll";
import { media, timecode } from "../data/site";

export function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { open } = useReel();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.82]);
  const radius = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "60%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section id="top" ref={ref} className="relative h-[100svh] min-h-[560px] overflow-hidden bg-ink">
      <motion.div style={{ scale, borderRadius: radius }} className="absolute inset-0 overflow-hidden">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={media("hero-loop.mp4")}
          poster={media("poster.jpg")}
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="absolute inset-0 bg-ink/45" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/80 to-transparent" />
        <div className="vignette absolute inset-0" />
      </motion.div>

      <Viewfinder ready={ready} />
      <ScrollCue ready={ready} fade={fade} />

      {/* Title */}
      <motion.div
        style={{ y: titleY, opacity: fade }}
        className="pointer-events-none absolute inset-x-0 bottom-[24vh] z-10 px-5 md:bottom-[17vh] md:px-10"
      >
        {ready && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.8 }}
              className="mb-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-bone/80"
            >
              <span className="h-px w-10 bg-bone/70" />
              Réalisatrice & cadreuse multicam — Vidéaste
            </motion.div>
            <h1 className="leading-[0.8] text-bone">
              <RiseText
                text="JULIE"
                className="font-condensed text-[19vw] font-black tracking-[-0.02em] md:text-[11vw]"
                stagger={0.06}
              />
              <span className="block -mt-[2vw] pl-[6vw] md:-mt-[1.4vw] md:pl-[13vw]">
                <RiseText
                  text="Ravelli"
                  className="font-serif text-[15vw] italic tracking-tight md:text-[8.5vw]"
                  delay={0.25}
                  stagger={0.05}
                />
              </span>
            </h1>
          </>
        )}
      </motion.div>

      {/* Play */}
      {ready && (
        <motion.div
          style={{ opacity: fade }}
          className="absolute right-5 top-[22vh] z-20 md:right-12 md:top-auto md:bottom-[17vh]"
        >
          <Magnetic strength={0.4}>
            <motion.button
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.7, type: "spring", stiffness: 120, damping: 14 }}
              onClick={(e) => open({ x: e.clientX, y: e.clientY })}
              data-cursor="Play"
              aria-label="Lire le showreel"
              className="group flex flex-col items-center gap-3"
            >
              <span className="relative grid h-28 w-28 place-items-center md:h-36 md:w-36">
                <motion.span
                  className="absolute inset-0 rounded-full border border-rec"
                  animate={{ scale: [0.7, 1.15], opacity: [0.9, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
                />
                <span className="absolute inset-0 rounded-full border border-bone/30 transition-colors duration-500 group-hover:border-bone/70" />
                <span className="grid h-16 w-16 place-items-center rounded-full bg-rec text-ink transition-transform duration-500 group-hover:scale-125 md:h-20 md:w-20">
                  <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6 fill-current">
                    <path d="M6 4l14 8-14 8z" />
                  </svg>
                </span>
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-bone transition-colors group-hover:text-rec md:text-xs">
                Voir le showreel
              </span>
            </motion.button>
          </Magnetic>
        </motion.div>
      )}
    </section>
  );
}

function Viewfinder({ ready }: { ready: boolean }) {
  const tc = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = () => {
      if (tc.current) tc.current.textContent = `TC ${timecode((performance.now() - start) / 1000)}`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.06 }}
      animate={ready ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-none absolute inset-x-4 bottom-4 top-[5.5rem] z-10 font-mono text-[10px] uppercase tracking-[0.2em] text-bone/85 md:inset-x-8 md:bottom-8 md:top-28 md:text-[11px]"
    >
      <span className="corner tl" />
      <span className="corner tr" />
      <span className="corner bl" />
      <span className="corner br" />

      <div className="absolute left-5 top-5 flex items-center gap-2">
        <span className="rec-dot h-2 w-2 rounded-full bg-live" />
        <span>Rec</span>
      </div>
      <div ref={tc} className="absolute right-5 top-5 tabular-nums" />

      {/* center crosshair */}
      <div className="absolute left-1/2 top-1/2 h-6 w-px -translate-x-1/2 -translate-y-1/2 bg-bone/50" />
      <div className="absolute left-1/2 top-1/2 h-px w-6 -translate-x-1/2 -translate-y-1/2 bg-bone/50" />

      <div className="absolute bottom-4 left-5 hidden gap-6 md:flex">
        <span>Cam A</span>
        <span>Multicam</span>
        <span>16:9</span>
      </div>
    </motion.div>
  );
}

function ScrollCue({ ready, fade }: { ready: boolean; fade: MotionValue<number> }) {
  const lenis = useLenis();
  return (
    <motion.div style={{ opacity: fade }} className="absolute inset-x-0 bottom-6 z-20 flex justify-center md:bottom-10">
      <motion.button
        initial={{ opacity: 0, y: 30 }}
        animate={ready ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 1.4, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        onClick={() => scrollToTarget(lenis, "#reel")}
        aria-label="Défiler vers le showreel"
        data-cursor="Défiler"
        className="group flex flex-col items-center gap-3 text-bone"
      >
        {/* mouse with a scrolling wheel */}
        <span className="relative flex h-12 w-7 justify-center rounded-full border-2 border-bone/90 transition-colors group-hover:border-rec md:h-14 md:w-8">
          <motion.span
            className="mt-2 h-2.5 w-1 rounded-full bg-bone group-hover:bg-rec"
            animate={{ y: [0, 14, 14], opacity: [1, 0, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, times: [0, 0.7, 1], ease: "easeIn" }}
          />
        </span>
        <span className="font-mono text-xs uppercase tracking-[0.35em] md:text-[13px]">Défiler</span>
        <motion.span
          className="flex flex-col items-center -space-y-2"
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          {[0, 1].map((i) => (
            <motion.svg
              key={i}
              viewBox="0 0 24 24"
              className="h-5 w-5 fill-none stroke-current stroke-2"
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.25 }}
            >
              <path d="M6 9l6 6 6-6" />
            </motion.svg>
          ))}
        </motion.span>
      </motion.button>
    </motion.div>
  );
}
