import { motion, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { useReel } from "../components/ReelPlayer";
import { STILLS, creditAt, timecode } from "../data/site";

/** Pinned section: a strip of frames from the reel slides sideways as you scroll down. */
export function Frames() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  useLayoutEffect(() => {
    const measure = () => {
      if (track.current) setDistance(track.current.scrollWidth - window.innerWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const x = useTransform(smooth, [0, 1], [0, -distance]);
  const skew = useTransform(useSpring(useVelocity(scrollYProgress), { stiffness: 200, damping: 30 }), [-1, 1], [5, -5], { clamp: true });

  return (
    <section id="photogrammes" ref={ref} className="relative bg-ink" style={{ height: `calc(100svh + ${distance}px)` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="mb-8 flex items-end justify-between px-5 md:px-10">
          <h2 className="leading-[0.85]">
            <span className="font-condensed block text-[14vw] font-black uppercase md:text-[7vw]">Photo</span>
            <span className="block pl-[10vw] font-serif text-[14vw] italic md:text-[7vw]">grammes</span>
          </h2>
          <p className="hidden max-w-[260px] text-right font-mono text-[11px] uppercase leading-relaxed tracking-[0.2em] text-dim md:block">
            (03) — {STILLS.length} images extraites du reel. Cliquez sur une image pour la voir en mouvement.
          </p>
        </div>

        <div className="relative bg-[#050505] py-4">
          <div className="sprocket-row mx-2 mb-3" />
          <motion.div ref={track} style={{ x, skewX: skew }} className="flex w-max gap-3 px-5 md:px-10">
            {STILLS.map((s, i) => (
              <Frame key={s.src} still={s} index={i} progress={smooth} count={STILLS.length} />
            ))}
          </motion.div>
          <div className="sprocket-row mx-2 mt-3" />
        </div>

        <div className="mt-6 flex justify-between px-5 font-mono text-[10px] uppercase tracking-[0.3em] text-dim md:px-10">
          <span>Showreel — 25 i/s</span>
          <span>→ Défiler</span>
        </div>
      </div>
    </section>
  );
}

function Frame({
  still,
  index,
  progress,
  count,
}: {
  still: { t: number; src: string };
  index: number;
  progress: MotionValue<number>;
  count: number;
}) {
  const { open } = useReel();
  const center = index / (count - 1);
  const imgX = useTransform(progress, [center - 0.5, center + 0.5], ["-12%", "12%"]);
  const credit = creditAt(still.t);

  return (
    <button
      onClick={(e) => open({ t: still.t, x: e.clientX, y: e.clientY })}
      data-cursor="Play"
      className="group relative h-[46svh] w-[72vw] shrink-0 overflow-hidden bg-black text-left md:h-[52svh] md:w-[44vw]"
    >
      <motion.img
        src={still.src}
        alt={credit ? `${credit.title} — ${credit.kind}` : "Photogramme du showreel"}
        loading="lazy"
        style={{ x: imgX, scale: 1.3 }}
        className="h-full w-full object-cover transition-[filter] duration-700 group-hover:brightness-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="absolute left-3 top-3 font-mono text-[10px] tabular-nums tracking-[0.2em] text-bone/80">
        {String(index + 1).padStart(2, "0")} · {timecode(still.t)}
      </div>
      {credit && (
        <div className="absolute bottom-3 left-3 right-3 translate-y-2 opacity-80 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-rec">{credit.role}</div>
          <div className="font-serif text-xl italic text-bone md:text-2xl">{credit.title}</div>
        </div>
      )}
    </button>
  );
}
