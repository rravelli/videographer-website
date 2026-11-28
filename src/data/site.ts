import VIDEOS from "../assets/videos.json";

export const BASE = import.meta.env.BASE_URL;
export const media = (p: string) => `${BASE}media/${p}`;

export const CONTACT = {
  email: "julie_ravelli@orange.fr",
  instagram: { handle: "@julie.rlli", url: "https://www.instagram.com/julie.rlli/" },
  linkedin: { url: "https://www.linkedin.com/in/julie-ravelli-3155a72a4/" },
};

export const REEL = {
  src: media("showreel-2025.mp4"),
  poster: media("poster.jpg"),
};

/** Credits burned into the showreel, with the second at which each one appears. */
export interface Credit {
  t: number;
  role: string;
  kind: string;
  title: string;
  by?: string;
}

export const CREDITS: Credit[] = [
  { t: 0, role: "Réalisatrice multicam", kind: "Captation musique", title: "Twin Roosters" },
  { t: 4, role: "Réalisatrice multicam", kind: "Captation cirque", title: "Troupe Imhotep" },
  { t: 11, role: "Réalisatrice multicam", kind: "Captation musique", title: "Conservatoire de Bordeaux" },
  { t: 16, role: "Réalisatrice multicam", kind: "Captation danse / cirque", title: "Roméo Kiffe Juliette" },
  { t: 19.5, role: "Cadreuse multicam", kind: "Captation danse", title: "Conservatoire de Bordeaux" },
  { t: 22, role: "Réalisatrice multicam", kind: "Émission", title: "Magazine culinaire" },
  { t: 27, role: "Réalisatrice multicam", kind: "TEDx Talks", title: "Le labyrinthe des pensées" },
  { t: 32, role: "Cadreuse", kind: "Live session", title: "FABL" },
  { t: 35.5, role: "Monteuse vidéo", kind: "Interview", title: "Laurence Peyrault" },
  { t: 37, role: "Cadreuse & monteuse", kind: "Reportage", title: "Le tour de France en santé" },
  { t: 41, role: "Réalisatrice", kind: "Publicité", title: "Mentalis" },
  { t: 42, role: "Cadreuse", kind: "Film institutionnel", title: "CAPC" },
  { t: 46, role: "Cadreuse", kind: "Court-métrage", title: "Road of Mind", by: "Charles Guillaumes" },
  { t: 50, role: "Réalisatrice & cadreuse", kind: "Clip", title: "Vent'anni" },
  { t: 58, role: "Cadreuse & monteuse", kind: "Sport", title: "Triathlon XXL — Arcamendi" },
  { t: 62, role: "Cadreuse", kind: "Clip", title: "La symphonie de l'espoir" },
  { t: 69, role: "Cadreuse", kind: "Festival", title: "Festival international des Arts de Bordeaux" },
  { t: 73, role: "Cadreuse", kind: "Court-métrage", title: "En attendant le saint-honoré", by: "Anthony Gouvrat" },
  { t: 75, role: "Cadreuse & monteuse", kind: "Making of", title: "Olive sur la lune — ép. 1" },
  { t: 78, role: "Cadreuse", kind: "Court-métrage", title: "Injection", by: "Simon Massé" },
];

export function creditAt(time: number): Credit | undefined {
  let current: Credit | undefined;
  for (const c of CREDITS) if (c.t <= time + 0.05) current = c;
  return current;
}

/** Frames pulled from the reel (see public/media/stills). */
export const STILLS = [0.5, 5.5, 9, 19.5, 27, 34.5, 42.5, 46, 50.5, 53, 58.5, 60, 64, 70, 72.5, 78].map((t, i) => ({
  t,
  src: media(`stills/f${String(i + 1).padStart(2, "0")}.jpg`),
}));

export function youtubeId(url: string) {
  const u = new URL(url);
  return u.searchParams.get("v") ?? u.pathname.replace("/", "");
}

export interface Work {
  id: string;
  url: string;
  type: string;
  thumb: string;
}

export const WORKS: Work[] = VIDEOS.map((v) => {
  const id = youtubeId(v.url);
  return { id, url: v.url, type: v.type, thumb: `https://img.youtube.com/vi/${id}/maxresdefault.jpg` };
});

export const WORK_TYPES = Array.from(new Set(WORKS.map((w) => w.type)));

export function timecode(seconds: number, fps = 25) {
  const s = Math.max(0, seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  const f = Math.floor((s % 1) * fps);
  return [h, m, sec, f].map((n) => String(n).padStart(2, "0")).join(":");
}
