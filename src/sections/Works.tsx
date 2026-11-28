import { AnimatePresence, LayoutGroup, motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { RiseText } from "../components/fx";
import { useLenis } from "../components/SmoothScroll";
import { WORKS, WORK_TYPES, type Work } from "../data/site";

type Meta = { title: string; author: string };

function useYoutubeMeta() {
  const [meta, setMeta] = useState<Record<string, Meta>>({});
  useEffect(() => {
    let alive = true;
    WORKS.forEach((w) => {
      fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${w.id}`)}`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d: { title: string; author_name: string }) => {
          if (alive) setMeta((m) => ({ ...m, [w.id]: { title: d.title, author: d.author_name } }));
        })
        .catch(() => {});
    });
    return () => {
      alive = false;
    };
  }, []);
  return meta;
}

export function Works() {
  const meta = useYoutubeMeta();
  const [filter, setFilter] = useState<string>("Tout");
  const [hovered, setHovered] = useState<Work | null>(null);
  const [playing, setPlaying] = useState<Work | null>(null);
  const lenis = useLenis();

  const list = useMemo(() => (filter === "Tout" ? WORKS : WORKS.filter((w) => w.type === filter)), [filter]);

  // Floating preview follows the pointer.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 180, damping: 22, mass: 0.6 });
  const py = useSpring(my, { stiffness: 180, damping: 22, mass: 0.6 });
  const rot = useSpring(0, { stiffness: 150, damping: 15 });

  useEffect(() => {
    if (playing) lenis?.stop();
    else lenis?.start();
    document.documentElement.classList.toggle("native-cursor", !!playing);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPlaying(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing, lenis]);

  return (
    <section id="films" className="relative bg-ink pb-28 pt-16 md:pb-40 md:pt-20">
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-8">
          <h2 className="leading-[0.85]">
            <RiseText inView text="Filmo" className="font-condensed text-[19vw] font-black uppercase md:text-[11vw]" />
            <RiseText inView delay={0.2} text="graphie" className="font-serif text-[19vw] italic md:text-[11vw]" />
          </h2>
          <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-dim">
            (02) — {String(list.length).padStart(2, "0")} / {String(WORKS.length).padStart(2, "0")} films
          </div>
        </div>

        <LayoutGroup>
          <div className="mb-10 flex flex-wrap gap-2">
            {["Tout", ...WORK_TYPES].map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`relative rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${
                  filter === t ? "border-rec text-ink" : "border-bone/25 text-bone/80 hover:border-bone"
                }`}
              >
                {filter === t && (
                  <motion.span layoutId="chip" className="absolute inset-0 rounded-full bg-rec" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                )}
                <span className="relative">{t}</span>
              </button>
            ))}
          </div>

          <ul
            className="border-t border-bone/15"
            onPointerMove={(e) => {
              const dx = e.clientX - mx.get();
              mx.set(e.clientX);
              my.set(e.clientY);
              rot.set(Math.max(-12, Math.min(12, dx * 0.6)));
            }}
            onPointerLeave={() => setHovered(null)}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {list.map((w, i) => (
                <motion.li
                  layout
                  key={w.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -40 }}
                  transition={{ duration: 0.5, delay: i * 0.03, ease: [0.16, 1, 0.3, 1] }}
                  className="border-b border-bone/15"
                >
                  <button
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setHovered(w);
                    }}
                    onClick={() => setPlaying(w)}
                    data-cursor="none"
                    className={`group grid w-full grid-cols-[2.5rem_1fr] items-center gap-x-4 py-5 text-left transition-colors duration-300 md:grid-cols-[4rem_1fr_12rem_3rem] md:py-7 ${
                      hovered && hovered.id !== w.id ? "text-bone/30" : ""
                    }`}
                  >
                    <span className="font-mono text-[11px] tabular-nums text-dim">{String(WORKS.indexOf(w) + 1).padStart(2, "0")}</span>
                    <span className="relative overflow-hidden">
                      <span className="block truncate text-2xl font-medium tracking-tight transition-transform duration-500 group-hover:translate-x-3 md:text-4xl">
                        {meta[w.id]?.title ?? <span className="inline-block h-[0.8em] w-2/3 animate-pulse rounded bg-bone/10 align-middle" />}
                      </span>
                    </span>
                    {/* mobile thumbnail */}
                    <img
                      src={w.thumb.replace("maxresdefault", "hqdefault")}
                      alt=""
                      loading="lazy"
                      className="col-span-2 mt-4 aspect-video w-full rounded-md object-cover md:hidden"
                    />
                    <span className="col-start-2 mt-2 font-serif text-lg italic text-bone/70 md:col-start-auto md:mt-0">{w.type}</span>
                    <span className="hidden justify-self-end text-2xl transition-transform duration-500 group-hover:-rotate-45 group-hover:text-rec md:block">
                      →
                    </span>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </LayoutGroup>
      </div>

      {/* Floating preview */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[60] hidden md:block"
        style={{ x: px, y: py, rotate: rot }}
      >
        <AnimatePresence>
          {hovered && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="-translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg shadow-2xl shadow-black"
            >
              <div className="relative h-[220px] w-[390px]">
                <AnimatePresence initial={false}>
                  <motion.img
                    key={hovered.id}
                    src={hovered.thumb}
                    onError={(e) => (e.currentTarget.src = hovered.thumb.replace("maxresdefault", "hqdefault"))}
                    initial={{ clipPath: "inset(0 0 100% 0)", scale: 1.2 }}
                    animate={{ clipPath: "inset(0 0 0% 0)", scale: 1 }}
                    transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </AnimatePresence>
                {/* The preview stands in for the cursor: its centre is the pointer, so the badge sits there. */}
                <div className="absolute inset-0 bg-ink/15" />
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 20 }}
                  className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-rec px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-ink shadow-lg shadow-black/40"
                >
                  <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current">
                    <path d="M6 4l14 8-14 8z" />
                  </svg>
                  Lire
                </motion.span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* YouTube modal */}
      <AnimatePresence>
        {playing && (
          <motion.div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-ink/90 p-4 backdrop-blur-md md:p-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPlaying(null)}
            role="dialog"
            aria-modal="true"
            data-cursor="Fermer"
          >
            <motion.div
              initial={{ scale: 0.85, y: 60, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 40, opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-6xl"
              onClick={(e) => e.stopPropagation()}
              data-cursor="hide"
            >
              <div className="mb-3 flex items-end justify-between gap-4">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-rec">{playing.type}</div>
                  <div className="font-serif text-2xl italic md:text-4xl">{meta[playing.id]?.title}</div>
                </div>
                <button
                  onClick={() => setPlaying(null)}
                  className="shrink-0 font-mono text-[11px] uppercase tracking-[0.25em] hover:text-rec"
                >
                  Fermer ✕
                </button>
              </div>
              <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
                <iframe
                  className="h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${playing.id}?autoplay=1&rel=0&modestbranding=1`}
                  title={meta[playing.id]?.title ?? playing.type}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
