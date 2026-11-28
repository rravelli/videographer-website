import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Pulls its child toward the pointer. */
export function Magnetic({ children, strength = 0.35, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(0, { stiffness: 200, damping: 15, mass: 0.3 });
  const y = useSpring(0, { stiffness: 200, damping: 15, mass: 0.3 });
  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Letters rise from below a mask, one after the other. */
export function RiseText({
  text,
  className,
  delay = 0,
  stagger = 0.035,
  inView = false,
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  inView?: boolean;
}) {
  const trigger = inView
    ? { initial: "hidden", whileInView: "show", viewport: { once: true, margin: "-10% 0px" } }
    : { initial: "hidden", animate: "show" };
  return (
    <motion.span
      aria-label={text}
      className={`inline-flex overflow-hidden ${className ?? ""}`}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
      {...trigger}
    >
      {text.split("").map((c, i) => (
        <motion.span
          aria-hidden
          key={i}
          className="inline-block whitespace-pre"
          variants={{
            hidden: { y: "110%", rotate: 8 },
            show: { y: "0%", rotate: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
          }}
        >
          {c}
        </motion.span>
      ))}
    </motion.span>
  );
}

export function useMediaQuery(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

/**
 * Words light up one by one as you scroll. By default the paragraph drives the progress and the reveal
 * completes while its first line is still in view; pass `progress` to drive it from elsewhere (e.g. a pinned section).
 */
export function ScrubWords({
  text,
  className,
  progress,
}: {
  text: string;
  className?: string;
  progress?: MotionValue<number>;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress: own } = useScroll({ target: ref, offset: ["start 0.9", "end 0.7"] });
  const scrollYProgress = progress ?? own;
  // `*several words*` marks an accented (italic, red) passage.
  let on = false;
  const words = text.split(" ").map((raw) => {
    if (raw.startsWith("*")) on = true;
    const italic = on;
    if (raw.includes("*", raw.startsWith("*") ? 1 : 0)) on = false;
    return { word: raw.replace(/\*/g, ""), italic };
  });
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={i} italic={w.italic} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w.word}
        </Word>
      ))}
    </p>
  );
}

function Word({
  children,
  italic,
  progress,
  range,
}: {
  children: string;
  italic: boolean;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const blur = useTransform(progress, range, ["blur(6px)", "blur(0px)"]);
  const word = children;
  return (
    <motion.span style={{ opacity, filter: blur }} className={`mr-[0.25em] inline-block ${italic ? "font-serif italic text-rec" : ""}`}>
      {word}
    </motion.span>
  );
}
