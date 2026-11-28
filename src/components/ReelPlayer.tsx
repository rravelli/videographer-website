import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CREDITS, REEL, creditAt, timecode } from "../data/site";
import { useLenis } from "./SmoothScroll";

interface ReelCtx {
  open: (opts?: { t?: number; x?: number; y?: number }) => void;
}

const Ctx = createContext<ReelCtx>({ open: () => {} });
export const useReel = () => useContext(Ctx);

export function ReelProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ t: number; x: number; y: number } | null>(null);
  const lenis = useLenis();

  const open = useCallback<ReelCtx["open"]>((opts = {}) => {
    setState({
      t: opts.t ?? 0,
      x: opts.x ?? window.innerWidth / 2,
      y: opts.y ?? window.innerHeight / 2,
    });
  }, []);

  useEffect(() => {
    if (state) lenis?.stop();
    else lenis?.start();
  }, [state, lenis]);

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <AnimatePresence>{state && <Player key="player" {...state} onClose={() => setState(null)} />}</AnimatePresence>
    </Ctx.Provider>
  );
}

function Player({ t, x, y, onClose }: { t: number; x: number; y: number; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const shell = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(t);
  const [duration, setDuration] = useState(82);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [idle, setIdle] = useState(false);
  const idleTimer = useRef<number>();

  const credit = creditAt(time);

  const wake = useCallback(() => {
    setIdle(false);
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIdle(true), 2600);
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.currentTime = t;
    v.play().catch(() => {
      // Autoplay with sound refused: start muted instead.
      v.muted = true;
      setMuted(true);
      v.play().catch(() => {});
    });
    wake();
    return () => window.clearTimeout(idleTimer.current);
  }, [t, wake]);

  const toggle = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play();
    else v.pause();
  }, []);

  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    const on = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", on);
    return () => {
      document.removeEventListener("fullscreenchange", on);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, []);
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else shell.current?.requestFullscreen?.()?.catch(() => {});
  }, []);

  const seek = useCallback((s: number) => {
    const v = video.current;
    if (v) v.currentTime = Math.min(Math.max(0, s), v.duration || s);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      wake();
      if (e.key === "Escape") onClose();
      else if (e.key === " " || e.key === "k") {
        e.preventDefault();
        toggle();
      } else if (e.key === "ArrowRight") seek((video.current?.currentTime ?? 0) + 5);
      else if (e.key === "ArrowLeft") seek((video.current?.currentTime ?? 0) - 5);
      else if (e.key === "m") setMuted((m) => !m);
      else if (e.key === "f") toggleFullscreen();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, toggle, seek, wake, toggleFullscreen]);

  useEffect(() => {
    if (video.current) video.current.muted = muted;
  }, [muted]);

  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  return (
    <motion.div
      ref={shell}
      role="dialog"
      aria-modal="true"
      aria-label="Showreel"
      className="fixed inset-0 z-[200] bg-black text-bone"
      initial={{ clipPath: `circle(0px at ${x}px ${y}px)` }}
      animate={{ clipPath: `circle(${r}px at ${x}px ${y}px)` }}
      exit={{ clipPath: `circle(0px at ${x}px ${y}px)` }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
      onMouseMove={wake}
      data-cursor="hide"
    >
      <video
        ref={video}
        src={REEL.src}
        poster={REEL.poster}
        playsInline
        className="absolute inset-0 h-full w-full object-contain"
        onClick={toggle}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={onClose}
      />

      {/* Top bar */}
      <motion.div
        animate={{ opacity: idle && playing ? 0 : 1 }}
        className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between bg-gradient-to-b from-black/70 to-transparent p-5 font-mono text-xs uppercase tracking-widest md:p-8"
      >
        <div className="flex items-center gap-3">
          <span className={`h-2.5 w-2.5 rounded-full bg-live ${playing ? "rec-dot" : ""}`} />
          <span>Showreel — Julie Ravelli</span>
          {credit && (
            <span key={credit.t} className="hidden text-bone/50 md:inline">
              / {credit.role} · <span className="font-serif text-sm normal-case italic tracking-normal text-bone">{credit.title}</span>
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="pointer-events-auto -m-2 flex items-center gap-3 p-2 hover:text-rec"
          aria-label="Fermer le lecteur"
        >
          <span className="hidden sm:inline">Fermer · Esc</span>
          <span className="relative block h-5 w-5">
            <span className="absolute left-0 top-1/2 h-px w-5 rotate-45 bg-current" />
            <span className="absolute left-0 top-1/2 h-px w-5 -rotate-45 bg-current" />
          </span>
        </button>
      </motion.div>

      {/* Controls */}
      <motion.div
        animate={{ opacity: idle && playing ? 0 : 1, y: idle && playing ? 20 : 0 }}
        className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-5 pb-6 pt-16 md:px-8"
      >
        <div className="relative mb-4 h-6">
          <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-bone/25" />
          <div
            className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 bg-rec"
            style={{ width: `${(time / duration) * 100}%` }}
          />
          {CREDITS.map((c) => (
            <button
              key={c.t}
              aria-label={`Aller à ${c.title}`}
              title={`${c.title} — ${c.role}`}
              onClick={() => seek(c.t)}
              className="absolute top-1/2 h-3 w-[3px] -translate-x-1/2 -translate-y-1/2 bg-bone/60 hover:h-5 hover:bg-bone"
              style={{ left: `${(c.t / duration) * 100}%` }}
            />
          ))}
          <input
            type="range"
            min={0}
            max={duration}
            step={0.04}
            value={time}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Position"
            className="scrub absolute inset-0 w-full opacity-0 hover:opacity-100"
          />
        </div>
        <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest">
          <div className="flex items-center gap-6">
            <button onClick={toggle} className="hover:text-rec" aria-label={playing ? "Pause" : "Lecture"}>
              {playing ? "❚❚ Pause" : "▶ Lecture"}
            </button>
            <button
              onClick={() => setMuted((m) => !m)}
              className="-m-2 p-2 hover:text-rec"
              aria-label={muted ? "Activer le son" : "Couper le son"}
              title={muted ? "Activer le son (M)" : "Couper le son (M)"}
            >
              <Icon d={muted ? ICON.muted : ICON.sound} />
            </button>
          </div>
          <div className="tabular-nums">
            <span className="text-bone">{timecode(time)}</span>
            <span className="text-bone/40"> / {timecode(duration)}</span>
          </div>
          <button
            onClick={toggleFullscreen}
            className="-m-2 hidden p-2 hover:text-rec sm:block"
            aria-label={fullscreen ? "Quitter le plein écran" : "Plein écran"}
            title={fullscreen ? "Quitter le plein écran (F)" : "Plein écran (F)"}
          >
            <Icon d={fullscreen ? ICON.exitFullscreen : ICON.fullscreen} />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

const ICON = {
  sound: ["M11 5 6 9H3v6h3l5 4V5z", "M15.5 8.5a5 5 0 0 1 0 7", "M18.5 5.5a9 9 0 0 1 0 13"],
  muted: ["M11 5 6 9H3v6h3l5 4V5z", "m22 9-6 6", "m16 9 6 6"],
  fullscreen: ["M4 9V4h5", "M20 9V4h-5", "M4 15v5h5", "M20 15v5h-5"],
  exitFullscreen: ["M9 4v5H4", "M15 4v5h5", "M9 20v-5H4", "M15 20v-5h5"],
};

function Icon({ d }: { d: string[] }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {d.map((p) => (
        <path key={p} d={p} />
      ))}
    </svg>
  );
}
