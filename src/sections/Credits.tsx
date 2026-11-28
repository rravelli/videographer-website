import { motion } from "motion/react";
import { useReel } from "../components/ReelPlayer";
import { CREDITS, timecode } from "../data/site";

/** End-credits roll built from the captions in the showreel. Each line jumps into the reel. */
export function Credits() {
  const { open } = useReel();
  return (
    <section className="relative overflow-hidden bg-ink py-28 md:py-40">
      <div className="mx-auto max-w-5xl px-5 text-center">
        <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-dim">(04) — Générique</div>
        <h2 className="mt-6 font-serif text-5xl italic md:text-7xl">Avec, au générique…</h2>
      </div>

      <ul className="mx-auto mt-16 max-w-5xl px-5 md:mt-24">
        {CREDITS.map((c, i) => (
          <motion.li
            key={c.t}
            initial={{ opacity: 0, y: 40, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-8% 0px" }}
            transition={{ duration: 0.9, delay: (i % 4) * 0.05, ease: [0.16, 1, 0.3, 1] }}
          >
            <button
              onClick={(e) => open({ t: c.t, x: e.clientX, y: e.clientY })}
              data-cursor={timecode(c.t).slice(3, 8)}
              className="group grid w-full grid-cols-1 gap-1 py-4 text-center md:grid-cols-[1fr_2.5rem_1fr] md:items-baseline md:gap-0 md:py-3"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-dim transition-colors group-hover:text-rec md:text-right">
                {c.role}
              </span>
              <span className="hidden text-center text-bone/20 transition-colors group-hover:text-rec md:block">·</span>
              <span className="md:text-left">
                <span className="font-serif text-2xl italic transition-[letter-spacing] duration-500 group-hover:tracking-wide md:text-3xl">
                  {c.title}
                </span>
                <span className="ml-2 font-mono text-[10px] uppercase tracking-widest text-bone/40">
                  {c.kind}
                  {c.by ? ` — réal. ${c.by}` : ""}
                </span>
              </span>
            </button>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
