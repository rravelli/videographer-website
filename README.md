# Julie Ravelli — Portfolio

Portfolio of **Julie Ravelli**, a multicam director, camera operator and editor. It is a cinematic one-page site, in French, built around her showreel.

**Live:** https://rravelli.github.io/videographer-website/

## Features

- **Intro.** A film-leader countdown (3‑2‑1), after which the screen opens like a shutter.
- **Hero.** A muted loop of reel footage seen through a camera viewfinder (REC light, running timecode), with a play button that opens the showreel.
- **Showreel.** As you scroll, the reel grows from a small frame to full screen. Clicking opens a full-screen player with sound, custom controls and a chapter mark for each project in the reel.
- **Mantra.** A short text that lights up word by word. It is pinned on desktop so it is fully revealed before it scrolls away. Above it, a "vision mixer" row (Cam 01–04) cycles through her crafts.
- **Filmographie.** Her YouTube films, filterable by type, with a preview that follows the mouse and a pop-up player. Titles are fetched from YouTube.
- **Photographies.** Julie's photographs slide sideways as you scroll, ending with a link to her Instagram. Clicking a photo opens a full-screen viewer (arrow keys or swipe to browse).
- **Contact.** Email, Instagram and LinkedIn.
- Throughout: a custom cursor, film grain, smooth scrolling (Lenis), and support for the reduced-motion setting.

## Stack

React 18 · TypeScript · Vite 7 · Tailwind CSS 4 · [Motion](https://motion.dev) · [Lenis](https://lenis.darkroom.engineering) · React Router 7

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173/videographer-website/
npm run build    # type-check + production build into build/
npm run preview  # serve the production build
```

## Project structure

```
src/
  data/site.ts         # content: contact, showreel, credits, films
  data/photos.ts       # loads the photographs in assets/photos and their descriptions
  assets/videos.json   # YouTube films shown in Filmographie
  assets/photos/       # photographs shown in Photographies (01.webp, 02.webp…)
  sections/            # one file per page section (Hero, ReelSection, Manifesto, Works, Photos, Contact)
  components/          # Nav, Cursor, Preloader, ReelPlayer, SmoothScroll, fx (shared animations)
  routes/              # Home and 404
  main.css             # theme (colors, fonts) and global effects
public/media/          # web-encoded showreel, hero loop and poster
```

## Editing content

| What | Where |
| --- | --- |
| Email, Instagram, LinkedIn | `CONTACT` in `src/data/site.ts` |
| Films in Filmographie | `src/assets/videos.json`: a YouTube `url` and a `type`, used for the filters |
| Photographs | Drop images in `src/assets/photos/` (ordered by file name, 10 max recommended) and add a description in `ALT` in `src/data/photos.ts` |
| Showreel credits and chapter marks | `CREDITS` in `src/data/site.ts`: `t` is the second at which the credit appears in the reel |
| Mantra text | `TEXT` in `src/sections/Manifesto.tsx` (wrap words in `*…*` to highlight them) |
| Accent color | `--color-rec` in `src/main.css` (`--color-live` is the red used only for REC/live dots) |

### Updating the showreel

The site plays web-encoded copies, not the master file. After putting a new master in place, regenerate the media with [ffmpeg](https://ffmpeg.org):

```bash
IN="masters/Showreel 2025 - Julie Ravelli.mp4"

# Main reel (~20 MB for 80 s at 1080p)
ffmpeg -i "$IN" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p \
  -c:a aac -b:a 128k -movflags +faststart public/media/showreel-2025.mp4

# Poster frame
ffmpeg -ss 4.5 -i "$IN" -frames:v 1 -vf scale=1600:-2 -q:v 4 public/media/poster.jpg
```

The hero loop (`hero-loop.mp4`) is a montage of short extracts, cropped to remove the credits burned into the bottom of the reel. Update `CREDITS` too if the projects in the reel change.

> **Keep large masters out of git.** GitHub rejects files over 100 MB, and anything in `public/` is copied into the deployed site. Put masters in `masters/` at the project root: that folder is git-ignored and not deployed.

## Deployment

Each push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy-main.yml`). The build copies `index.html` to `404.html` so that client-side routes also work on GitHub Pages. The site is served under `/videographer-website/` (see `base` in `vite.config.ts` and `basename` in `src/router.tsx`).

## License

[MIT](LICENSE)
