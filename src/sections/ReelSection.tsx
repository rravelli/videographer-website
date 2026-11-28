import { motion, useInView, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useReel } from "../components/ReelPlayer";
import { REEL, timecode } from "../data/site";

/** The reel opens up from a small frame to the full screen as you scroll. */
export function ReelSection() {
  const ref = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const { open } = useReel();
  const inView = useInView(ref, { margin: "-20% 0px" });
  const [time, setTime] = useState(0);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // Phones: wide frame with the words above and below it. Larger screens: words either side.
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 767px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setMobile(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const insetY = useTransform(scrollYProgress, [0.1, 0.6], [mobile ? 31 : 26, 0]);
  const insetX = useTransform(scrollYProgress, [0.1, 0.6], [mobile ? 8 : 32, 0]);
  const round = useTransform(scrollYProgress, [0.1, 0.6], [24, 0]);
  const clipPath = useTransform(
    [insetY, insetX, round],
    ([y, x, r]) => `inset(${y}% ${x}% ${y}% ${x}% round ${r}px)`,
  );
  const leftX = useTransform(scrollYProgress, [0.1, 0.6], ["0vw", mobile ? "0vw" : "-34vw"]);
  const rightX = useTransform(scrollYProgress, [0.1, 0.6], ["0vw", mobile ? "0vw" : "34vw"]);
  const upY = useTransform(scrollYProgress, [0.1, 0.6], ["0vh", mobile ? "-30vh" : "0vh"]);
  const downY = useTransform(scrollYProgress, [0.1, 0.6], ["0vh", mobile ? "30vh" : "0vh"]);
  const wordsOpacity = useTransform(scrollYProgress, [0.45, 0.62], [1, 0]);
  const hudOpacity = useTransform(scrollYProgress, [0.55, 0.7], [0, 1]);
  const videoScale = useTransform(scrollYProgress, [0.1, 0.6], [1.25, 1]);
  const [hudOn, setHudOn] = useState(false);
  useMotionValueEvent(hudOpacity, "change", (v) => setHudOn(v > 0.5));

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView]);


  return (
    <section id="reel" ref={ref} className="relative h-[280vh] bg-ink">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Background words */}
        <motion.div
          style={{ opacity: wordsOpacity }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <motion.span
            style={{ x: leftX, y: upY }}
            className="font-condensed absolute bottom-[69svh] mb-3 text-[24vw] font-black uppercase leading-none text-bone md:bottom-auto md:right-1/2 md:mb-0 md:mr-[19.5vw] md:text-[11.5vw]"
          >
            Show
          </motion.span>
          <motion.span
            style={{ x: rightX, y: downY }}
            className="absolute top-[69svh] font-serif text-[24vw] italic leading-none text-bone md:left-1/2 md:top-auto md:ml-[19.5vw] md:text-[12.5vw]"
          >
            reel
          </motion.span>
        </motion.div>

        <motion.div
          style={{ clipPath }}
          className="absolute inset-0 cursor-pointer"
          data-cursor="Avec le son"
          onClick={(e) => open({ t: video.current?.currentTime ?? 0, x: e.clientX, y: e.clientY })}
        >
          <motion.video
            ref={video}
            style={{ scale: videoScale }}
            className="h-full w-full object-cover"
            src={REEL.src}
            poster={REEL.poster}
            muted
            loop
            playsInline
            preload="metadata"
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          />
          <div className="vignette absolute inset-0" />
        </motion.div>

        {/* Tiny label under the small frame */}
        <motion.div
          style={{ opacity: wordsOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-[11vh] text-center md:bottom-[16vh] font-mono text-[11px] uppercase tracking-[0.3em] text-bone/60"
        >
          <span className="block sm:inline">Captations · Clips</span>
          <span className="hidden sm:inline"> · </span>
          <span className="block sm:inline">Courts-métrages · Reportages</span>
        </motion.div>

        {/* HUD once full screen */}
        <motion.div style={{ opacity: hudOpacity }} className="pointer-events-none absolute inset-0 text-bone">
          <div className="absolute left-5 top-20 font-mono text-[11px] uppercase tracking-[0.25em] md:left-10">
            <span className="text-live">●</span> Showreel<span className="hidden sm:inline"> · aperçu muet</span>
          </div>
          <div className="absolute right-5 top-20 font-mono text-[11px] tabular-nums tracking-[0.2em] md:right-10">
            {timecode(time)}
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-5">
            <motion.span
              animate={hudOn ? { scale: [1, 1.12, 1] } : { scale: 0.6 }}
              transition={hudOn ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
              className="grid h-20 w-20 place-items-center rounded-full bg-rec text-ink shadow-[0_0_60px_rgba(31,198,182,0.5)] md:h-24 md:w-24"
            >
              <svg viewBox="0 0 24 24" className="ml-1 h-8 w-8 fill-current">
                <path d="M6 4l14 8-14 8z" />
              </svg>
            </motion.span>
            <span className="rounded-full bg-ink/50 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.25em] backdrop-blur">
              Regarder avec le son
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
