/**
 * Julie's photographs. Every image dropped in `src/assets/photos/` is picked up automatically,
 * ordered by file name (01.webp, 02.webp…). Add a description below for screen readers.
 */
const files = import.meta.glob<string>("../assets/photos/*.{webp,jpg,jpeg,png,avif}", {
  eager: true,
  import: "default",
});

const ALT: Record<string, string> = {
  "01": "Portrait de rue : jeune femme aux cheveux noirs, chemise blanche et robe noire, au milieu d'un défilé costumé",
  "02": "Silhouette d'une femme en contre-jour, cheveux au vent, sur un ciel de coucher de soleil",
  "03": "Personnage encapuchonné en costume de cuir caressant deux loups lors d'un spectacle",
  "04": "Noir et blanc : silhouette assise en tailleur sur un rocher, sous un ciel nuageux",
  "05": "Lac de montagne où se reflète une vallée enneigée sous un ciel bleu",
  "06": "Randonneur appuyé sur son bâton devant des montagnes enneigées au crépuscule",
};

export interface Photo {
  src: string;
  alt: string;
}

export const PHOTOS: Photo[] = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, src]) => {
    const name = path.split("/").pop()!.replace(/\.[^.]+$/, "");
    return { src, alt: ALT[name] ?? "Photographie de Julie Ravelli" };
  });
