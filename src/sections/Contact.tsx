import { motion, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { Magnetic, RiseText } from "../components/fx";
import { scrollToTarget, useLenis } from "../components/SmoothScroll";
import { CONTACT } from "../data/site";

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const [copied, setCopied] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const finScale = useTransform(scrollYProgress, [0.5, 1], [0.6, 1]);
  const finOpacity = useTransform(scrollYProgress, [0.5, 0.9], [0, 1]);
  const bars = useTransform(scrollYProgress, [0.6, 1], ["0vh", "9vh"]);

  return (
    <section id="contact" ref={ref} className="relative overflow-hidden bg-rec text-ink">
      <div className="px-5 pt-24 md:px-10 md:pt-32">
        <h2 className="flex flex-col leading-[0.85] md:flex-row md:flex-wrap md:items-baseline md:gap-x-[2.5vw]">
          <RiseText inView text="Tournons" className="font-condensed text-[21vw] font-black uppercase md:text-[12vw]" />
          <RiseText
            inView
            delay={0.2}
            text="ensemble."
            className="self-end pr-[2vw] font-serif text-[21vw] italic md:self-auto md:pr-0 md:text-[10vw]"
          />
        </h2>
      </div>

      <div className="mx-auto grid max-w-[1500px] gap-14 px-5 pb-16 pt-16 md:grid-cols-12 md:px-10 md:pt-24">
        <div className="md:col-span-7">
          <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.3em]">(05) — Écrire</div>
          <a
            href={`mailto:${CONTACT.email}`}
            data-cursor="Écrire"
            className="group relative inline-block break-all text-[7.5vw] font-semibold leading-none tracking-tight md:text-[4.2vw]"
          >
            {CONTACT.email}
            <span className="absolute -bottom-2 left-0 h-[3px] w-full origin-right scale-x-0 bg-ink transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
          </a>
          <div className="mt-6">
            <button
              onClick={() => {
                navigator.clipboard?.writeText(CONTACT.email).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                });
              }}
              className="font-mono text-[11px] uppercase tracking-[0.25em] underline-offset-4 hover:underline"
            >
              {copied ? "Copié ✓" : "Copier l'adresse"}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-4 md:col-span-5 md:justify-end">
          {[
            ["Instagram", CONTACT.instagram.url],
            ["LinkedIn", CONTACT.linkedin.url],
          ].map(([label, url]) => (
            <Magnetic key={label}>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="grid h-32 w-32 place-items-center rounded-full border-2 border-ink font-mono text-[11px] uppercase tracking-[0.2em] transition-colors duration-300 hover:bg-ink hover:text-rec md:h-40 md:w-40"
              >
                {label} ↗
              </a>
            </Magnetic>
          ))}
        </div>
      </div>

      {/* End card */}
      <div className="relative flex h-[90svh] items-center justify-center bg-ink text-bone">
        <motion.div style={{ height: bars }} className="absolute inset-x-0 top-0 bg-black" />
        <motion.div style={{ height: bars }} className="absolute inset-x-0 bottom-0 bg-black" />
        <motion.div style={{ scale: finScale, opacity: finOpacity }} className="text-center">
          <div className="font-serif text-[34vw] italic leading-none md:text-[22vw]">Fin.</div>
          <button
            onClick={() => scrollToTarget(lenis, 0)}
            className="group mt-6 inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-bone/70 hover:text-rec"
          >
            <span className="inline-block transition-transform duration-700 group-hover:-rotate-[360deg]">↺</span>
            Rembobiner
          </button>
        </motion.div>
        <div className="absolute bottom-[10vh] inset-x-5 flex justify-between font-mono text-[10px] uppercase tracking-[0.25em] text-bone/40 md:inset-x-10">
          <span>© {new Date().getFullYear()} Julie Ravelli</span>
          <span>{CONTACT.instagram.handle}</span>
        </div>
      </div>
    </section>
  );
}
