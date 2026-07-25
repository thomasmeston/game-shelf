# Tommy's Game Shelf

A close-up **low-poly 3D** collector shelf of vintage NES-style cartridges. Hover lifts a cart, click to inspect, drag to flip and read the back blurb, then hit **Play** below to open the game.

**Live:** https://thomasmeston.github.io/game-shelf/

## Stack

- Vite + TypeScript
- Three.js (full-scene shelf)
- Blank scale NES cart mesh (Printables) + canvas labels fitted to real sticker ratios

See [CREDITS.md](CREDITS.md) for the cartridge model attribution.

## Commands

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # tsc + vite build → dist/
npm run preview   # serve dist locally
```

## Interaction

| Action | Behavior |
|--------|----------|
| Hover cartridge | Lifts off the shelf |
| Click cartridge | Pulls forward into inspect pose |
| Drag (while inspecting) | Rotate to read the back |
| Play | Opens the game URL |
| Put back / Esc / click empty shelf | Returns cart to the shelf |

## Adding a game

Edit [`src/data/games.ts`](src/data/games.ts):

1. Add a `GameEntry` with `title`, `tagline`, `blurb`, `url`, `status`, and `accent`.
2. Set `status: 'live'` and a `url` when playable; use `soon` + `url: null` for placeholders.

Front/back label textures are generated from catalog fields at runtime.

## Deploy (GitHub Pages)

1. Push to `main` — the Actions workflow builds and deploys automatically.
2. In repo **Settings → Pages**, set source to **GitHub Actions**.
3. Site publishes to `https://thomasmeston.github.io/game-shelf/`.

Production build uses `base: './'` for relative asset paths on Pages.

## v1 catalog

| Game | Status |
|------|--------|
| The Little Dust Devil | Live |
| Project Stillpoint | Live |
| Desert Drifter | Live |
| Toy Boat Toy Boat | Live |
| Echoes Of the Basin | Live |
