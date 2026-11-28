import { AnimatePresence, motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { RiseText } from "../components/fx";
import { useLenis } from "../components/SmoothScroll";
import { PHOTOS } from "../data/photos";
import { CONTACT } from "../data/site";

/** Pinned section: Julie's photographs slide sideways as you scroll down; click one to view it full screen. */
export function Photos() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [ratios, setRatios] = useState<number[]>(() => PHOTOS.map(() => 0.8));
  const [open, setOpen] = useState<number | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      if (track.current) setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth));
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

  return (
    <section id="photos" ref={ref} className="relative bg-ink" style={{ height: `calc(100svh + ${distance}px)` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="mb-8 flex items-end justify-between gap-6 px-5 md:mb-10 md:px-10">
          <h2 className="leading-[0.85]">
            <RiseText inView text="Photo" className="font-condensed text-[15vw] font-black uppercase md:text-[7vw]" />
            <RiseText inView delay={0.15} text="graphies" className="font-serif text-[15vw] italic md:text-[7vw]" />
          </h2>
        </div>

        <motion.div ref={track} style={{ x }} className="flex w-max items-center gap-4 px-5 md:gap-6 md:px-10">
          {PHOTOS.map((p, i) => (
            <PhotoCard
              key={p.src}
              index={i}
              count={PHOTOS.length}
              src={p.src}
              alt={p.alt}
              ratio={ratios[i]}
              progress={smooth}
              onRatio={(r) => setRatios((prev) => (prev[i] === r ? prev : prev.map((v, j) => (j === i ? r : v))))}
              onOpen={() => setOpen(i)}
            />
          ))}

          <a
            href={CONTACT.instagram.url}
            target="_blank"
            rel="noreferrer"
            data-cursor="Instagram"
            className="group flex h-[min(50svh,100vw)] w-[70vw] shrink-0 flex-col justify-between rounded-[4px] border border-bone/20 p-6 transition-colors duration-500 hover:border-rec hover:bg-rec hover:text-ink md:h-[60svh] md:w-[28vw] md:p-8"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-dim group-hover:text-ink">Et plus encore</span>
            <span>
              <span className="block font-serif text-4xl italic md:text-5xl">Voir plus</span>
              <span className="font-condensed block text-5xl font-black uppercase md:text-6xl">sur Instagram</span>
              <span className="mt-4 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em]">
                {CONTACT.instagram.handle}
                <span className="inline-block transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1">↗</span>
              </span>
            </span>
          </a>
        </motion.div>

        <div className="mt-8 flex justify-between px-5 font-mono text-[10px] uppercase tracking-[0.3em] text-dim md:px-10">
          <span>{String(PHOTOS.length).padStart(2, "0")} photographies</span>
          <span>→ Défiler</span>
        </div>
      </div>

      <Lightbox index={open} onChange={setOpen} />
    </section>
  );
}

function PhotoCard({
  index,
  count,
  src,
  alt,
  ratio,
  progress,
  onRatio,
  onOpen,
}: {
  index: number;
  count: number;
  src: string;
  alt: string;
  ratio: number;
  progress: MotionValue<number>;
  onRatio: (r: number) => void;
  onOpen: () => void;
}) {
  const center = count > 1 ? index / (count - 1) : 0.5;
  const imgX = useTransform(progress, [center - 0.6, center + 0.6], ["-6%", "6%"]);

  return (
    <motion.button
      onClick={onOpen}
      data-cursor="Voir"
      aria-label={`Agrandir : ${alt}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, delay: Math.min(index, 4) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="group relative shrink-0 overflow-hidden rounded-[4px] bg-ink-2"
      // Same height for every photo (capped so wide ones still fit a phone screen); width follows the photo's format.
      style={{ aspectRatio: ratio, height: `min(60svh, ${(88 / ratio).toFixed(2)}vw)` }}
    >
      <motion.img
        src={src}
        alt={alt}
        // Eager on purpose: the strip's scroll length depends on every photo's format.
        loading="eager"
        decoding="async"
        draggable={false}
        onLoad={(e) => onRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
        style={{ x: imgX, scale: 1.14 }}
        className="h-full w-full object-cover transition-[filter] duration-700 group-hover:brightness-110"
      />
      <span className="absolute left-3 top-3 font-mono text-[10px] tabular-nums tracking-[0.2em] text-bone/80 mix-blend-difference">
        {String(index + 1).padStart(2, "0")}
      </span>
    </motion.button>
  );
}

function Lightbox({ index, onChange }: { index: number | null; onChange: (i: number | null) => void }) {
  const lenis = useLenis();
  const [dir, setDir] = useState(0);

  const go = useCallback(
    (step: number) => {
      if (index === null) return;
      setDir(step);
      onChange((index + step + PHOTOS.length) % PHOTOS.length);
    },
    [index, onChange],
  );

  useEffect(() => {
    if (index === null) return;
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChange(null);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis?.start();
    };
  }, [index, go, onChange, lenis]);

  return (
    <AnimatePresence>
      {index !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Photographie"
          className="fixed inset-0 z-[200] flex items-center justify-center bg-ink/95 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => onChange(null)}
          data-cursor="Fermer"
        >
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.img
              key={index}
              src={PHOTOS[index].src}
              alt={PHOTOS[index].alt}
              custom={dir}
              variants={{
                enter: (d: number) => ({ opacity: 0, x: d * 80, scale: 0.96 }),
                center: { opacity: 1, x: 0, scale: 1 },
                exit: (d: number) => ({ opacity: 0, x: d * -80, scale: 0.96 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80) go(1);
                else if (info.offset.x > 80) go(-1);
              }}
              onClick={(e) => e.stopPropagation()}
              data-cursor="hide"
              className="max-h-[84svh] max-w-[92vw] touch-pan-y select-none object-contain shadow-2xl shadow-black"
            />
          </AnimatePresence>

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-5 font-mono text-[11px] uppercase tracking-[0.25em] md:p-8">
            <span className="tabular-nums">
              {String(index + 1).padStart(2, "0")} / {String(PHOTOS.length).padStart(2, "0")}
            </span>
            <button onClick={() => onChange(null)} className="pointer-events-auto hover:text-rec">
              Fermer · Esc ✕
            </button>
          </div>

          {[
            { step: -1, label: "Précédente", cls: "left-3 md:left-8", arrow: "←" },
            { step: 1, label: "Suivante", cls: "right-3 md:right-8", arrow: "→" },
          ].map(({ step, label, cls, arrow }) => (
            <button
              key={step}
              aria-label={label}
              onClick={(e) => {
                e.stopPropagation();
                go(step);
              }}
              className={`absolute top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-bone/30 bg-ink/40 text-lg backdrop-blur transition-colors hover:border-rec hover:text-rec ${cls}`}
            >
              {arrow}
            </button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
