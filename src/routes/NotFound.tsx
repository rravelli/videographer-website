import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <main className="relative flex h-[100svh] flex-col items-center justify-center overflow-hidden bg-ink text-center text-bone">
      <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-live">● Signal perdu</div>
      <h1 className="font-condensed mt-4 text-[38vw] font-black leading-none md:text-[24vw]">404</h1>
      <p className="font-serif text-3xl italic">Cette scène a été coupée au montage.</p>
      <Link to="/" className="mt-10 rounded-full border border-bone/60 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.25em] hover:bg-bone hover:text-ink">
        Retour au début
      </Link>
      <div aria-hidden className="grain" />
    </main>
  );
}
