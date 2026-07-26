# AGENTS.md — game-shelf

## Project

Tommy's Game Shelf — close-up Three.js shelf of NES-style cartridges linking to Thomas's browser games.

## Stack

Vite + TypeScript + Three.js (full scene).

## Key paths

| Path | Purpose |
|------|---------|
| `src/data/games.ts` | Game catalog (single source of truth) |
| `src/scene/ShelfScene.ts` | Scene, raycast, hover/select/drag |
| `src/scene/CartridgeObject.ts` | Cart instance (GLB clone + label overlays) |
| `src/scene/loadCartridgeTemplate.ts` | Loads blank `public/models/nes-cart-blank.glb` |
| `src/scene/cartDimensions.ts` | Cart size, shelf Y levels, wall Z, lean |
| `src/scene/textures.ts` | Front/back canvas label textures |
| `src/scene/createShelf.ts` | White pegboard + thin shelves + lights |
| `src/ui/PlayBar.ts` | Play / Put back HUD under cart |
| `CREDITS.md` | CC-BY attribution for cart GLB |
| `.github/workflows/deploy-pages.yml` | GitHub Pages deploy |

## Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Conventions

- Add games via `games.ts` — labels are generated from title/blurb/accent.
- White pegboard + two thin shelves; carts lean back against the wall (`CART_LEAN` / `WALL_Z`).
- Catalog splits across shelves (3 lower / rest upper). Blank GLB + overlay labels (55/120 × 90/133).
- Keep `CREDITS.md` attribution when changing the cartridge model.
- `base: './'` in Vite — required for GitHub Pages.
- Only commit when Thomas explicitly asks.
- Live URLs: set `status: 'live'` and `url`; use `soon` + `url: null` for placeholders.
- Set `inDevelopment: false` to remove the semi-transparent "In development" banner when a game ships.
- Front labels are WebP in `public/art/<game>/label.webp`. Re-encode from PNG with `npm run compress-labels`.

## Verification

- `npm run build` must pass before claiming done.
- Smoke: hover lift, click inspect, drag to see back blurb, Play navigates, Esc shelves.
