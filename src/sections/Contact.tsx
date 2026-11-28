import { useState } from "react";
import { Magnetic, RiseText } from "../components/fx";
import { scrollToTarget, useLenis } from "../components/SmoothScroll";
import { CONTACT } from "../data/site";

export function Contact() {
  const lenis = useLenis();
  const [copied, setCopied] = useState(false);

  return (
    <section id="contact" className="relative overflow-hidden bg-rec text-ink">
      <div className="px-5 pt-24 md:px-10 md:pt-32">
        <h2 className="flex flex-col items-center text-center leading-[0.85] md:flex-row md:flex-wrap md:items-baseline md:justify-center md:gap-x-[2.5vw]">
          <RiseText inView text="Me" className="font-condensed text-[21vw] font-black uppercase md:text-[12vw]" />
          <RiseText
            inView
            delay={0.15}
            text="contacter."
            className="font-serif text-[21vw] italic md:text-[10vw]"
          />
        </h2>
      </div>

      <div className="mx-auto grid max-w-[1500px] gap-14 px-5 pb-16 pt-16 md:grid-cols-12 md:px-10 md:pt-24">
        <div className="md:col-span-7">
          <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.3em]">(04) — Écrire</div>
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
            { label: "Instagram", url: CONTACT.instagram.url, icon: INSTAGRAM },
            { label: "LinkedIn", url: CONTACT.linkedin.url, icon: LINKEDIN },
          ].map(({ label, url, icon }) => (
            <Magnetic key={label}>
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                title={label}
                className="grid h-16 w-16 place-items-center rounded-full border-2 border-ink transition-colors duration-300 hover:bg-ink hover:text-rec md:h-20 md:w-20"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current md:h-7 md:w-7" aria-hidden>
                  <path d={icon} />
                </svg>
              </a>
            </Magnetic>
          ))}
        </div>
      </div>

      <footer className="mx-auto flex max-w-[1500px] items-center justify-between border-t border-ink/20 px-5 py-6 font-mono text-[10px] uppercase tracking-[0.25em] md:px-10 md:text-[11px]">
        <span>© {new Date().getFullYear()} Julie Ravelli</span>
        <button onClick={() => scrollToTarget(lenis, 0)} className="group inline-flex items-center gap-2 uppercase tracking-[0.25em] hover:underline">
          Retour en haut
          <span className="inline-block transition-transform duration-300 group-hover:-translate-y-1">↑</span>
        </button>
      </footer>
    </section>
  );
}

// Simple Icons (CC0) brand glyphs.
const INSTAGRAM =
  "M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95C23.73 2.7 21.31.27 16.95.07 15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.41-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z";
const LINKEDIN =
  "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z";
