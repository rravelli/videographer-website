import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ScrubWords, useMediaQuery } from "../components/fx";
import { BASE } from "../data/site";

const TEXT =
  "Je filme le *vivant.* La scène, la musique, le sport, la parole, la fiction. Plusieurs caméras, *un seul regard* — du direct jusqu'à la table de montage, pour garder ce qui ne se joue *qu'une fois.*";

const SKILLS = ["Réalisation", "Cadrage", "Montage", "Multicam"];

export function Manifesto() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["12%", "-12%"]);
  const photoRotate = useTransform(scrollYProgress, [0, 1], [-6, 4]);

  // Desktop: the text block is pinned and the words light up while it holds still,
  // so the whole mantra is revealed before any of it scrolls away.
  const desktop = useMediaQuery("(min-width: 768px)");
  const pin = useRef<HTMLDivElement>(null);
  const { scrollYProgress: pinProgress } = useScroll({ target: pin, offset: ["start start", "end end"] });
  const reveal = useTransform(pinProgress, [0.05, 0.75], [0, 1]);

  return (
    <section ref={ref} className="relative overflow-x-clip bg-ink pb-16 pt-28 md:pb-0 md:pt-40">
      <Switcher />

      <div ref={pin} className="md:h-[230vh]">
        <div className="mx-auto grid max-w-[1500px] gap-16 px-5 md:sticky md:top-0 md:h-[100svh] md:grid-cols-12 md:content-center md:items-center md:px-10">
          <div className="md:col-span-4">
            <div>
              <div className="mb-6 font-mono text-[11px] uppercase tracking-[0.3em] text-dim">(01) — Derrière la caméra</div>
              <motion.figure
                style={{ y: photoY, rotate: photoRotate }}
                className="relative mx-auto w-[70%] max-w-[340px] md:w-full"
              >
                <div className="relative overflow-hidden bg-bone p-2.5 pb-12 shadow-2xl shadow-black/60">
                  <motion.img
                    src={`${BASE}profile.png`}
                    alt="Julie Ravelli derrière une caméra cinéma"
                    className="aspect-square w-full object-cover grayscale transition duration-700 hover:grayscale-0"
                    initial={{ clipPath: "inset(100% 0 0 0)" }}
                    whileInView={{ clipPath: "inset(0% 0 0 0)" }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
                  />
                  <figcaption className="absolute bottom-3 left-3 right-3 flex justify-between font-mono text-[10px] uppercase tracking-widest text-ink">
                    <span>Julie R.</span>
                    <span>Cam A — Op.</span>
                  </figcaption>
                </div>
              </motion.figure>
            </div>
          </div>

          <div className="md:col-span-8">
            <ScrubWords
              key={desktop ? "pinned" : "flow"}
              text={TEXT}
              progress={desktop ? reveal : undefined}
              className="text-[9vw] font-medium leading-[1.02] tracking-tight md:text-[4.2vw] lg:text-[3.8vw]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * The four crafts as the inputs of a vision mixer: one at a time goes "live" (solid, red tally light),
 * cutting to the next every 1.6 s. Hovering a word takes manual control, like punching up a camera.
 */
function Switcher() {
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  const reduce = useReducedMotion();
  const [live, setLive] = useState(0);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (!inView || manual || reduce) return;
    const id = setInterval(() => setLive((v) => (v + 1) % SKILLS.length), 1600);
    return () => clearInterval(id);
  }, [inView, manual, reduce]);

  return (
    <motion.ul
      ref={ref}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ staggerChildren: 0.12 }}
      onPointerLeave={() => setManual(false)}
      className="font-condensed mx-auto mb-24 grid max-w-[1500px] grid-cols-2 gap-x-4 gap-y-6 border-y border-bone/15 px-5 py-6 text-[7vw] font-black uppercase leading-none md:mb-36 md:flex md:flex-wrap md:items-end md:justify-center md:gap-x-[min(3vw,44px)] md:px-10 md:text-[min(3.6vw,54px)]"
    >
      {SKILLS.flatMap((skill, i) => {
        const on = reduce || live === i;
        return [
          i > 0 && (
            <motion.li
              key={`sep-${i}`}
              aria-hidden
              variants={{
                hidden: { opacity: 0, y: "-40%", rotate: -25 },
                show: { opacity: 1, y: "0%", rotate: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
              }}
              className="hidden font-light text-bone/35 md:block"
            >
              /
            </motion.li>
          ),
          <motion.li
            key={skill}
            variants={{ hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } } }}
            onPointerEnter={(e) => {
              if (e.pointerType !== "mouse") return;
              setManual(true);
              setLive(i);
            }}
            data-cursor="hide"
          >
            <span
              className={`mb-2 flex items-center gap-1.5 font-mono text-[10px] font-normal tracking-[0.25em] transition-colors duration-150 md:text-[11px] ${
                on ? "text-live" : "text-dim"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full transition-colors duration-150 ${on ? "bg-live" : "bg-bone/20"}`} />
              Cam {String(i + 1).padStart(2, "0")}
              {on && !reduce && <span className="text-bone/80">· Live</span>}
            </span>
            {/* key on `on` remounts the word so each cut gets a short flash */}
            <motion.span
              key={on ? "on" : "off"}
              initial={on ? { opacity: 0.35 } : false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.18 }}
              className={`block ${on ? "text-bone" : "text-outline"}`}
            >
              {skill}
            </motion.span>
          </motion.li>,
        ];
      })}
    </motion.ul>
  );
}
