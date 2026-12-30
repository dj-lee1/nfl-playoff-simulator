# PlayoffPath

Free NFL playoff bracket and dynamic re-seeding simulator for the 2026-27 season, on the road to Super Bowl LXI.

The app opens on the playoff picture as of December 30, 2026, after Detroit beat the Giants 17-10. Pick winners, and Divisional matchups re-seed the way the NFL does: the No. 1 seed hosts the lowest remaining seed. Edit seeds by dropdown or drag-and-drop, or open Games & Scenarios to pick Week 17 and Week 18 results. Shared scenario links use query parameters such as `?afc=`, `?nfc=`, `?w=`, `?rec=`, and `?score=`.

This repository is the public source for [dj-lee1/nfl-playoff-simulator](https://github.com/dj-lee1/nfl-playoff-simulator). The production site is a Next.js static export hosted on Cloudflare Workers Static Assets at [https://playoffpath.dj-561.workers.dev](https://playoffpath.dj-561.workers.dev).

## Features

- 14-team AFC and NFC brackets with live Divisional re-seeding
- Seed editing, remaining Week 17/18 scenarios, chalk/chaos/random fills
- Shareable scenario URLs that hydrate entirely in the browser
- Static export: no server runtime required after `next build`

## Format

- Wild Card: No. 1 bye, No. 2 hosts No. 7, No. 3 hosts No. 6, No. 4 hosts No. 5
- Divisional: No. 1 hosts the lowest remaining seed; the other two winners play, higher seed hosting
- Conference Championship: higher remaining seed hosts
- Super Bowl LXI: AFC champion vs NFC champion, neutral site

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tests and lint

```bash
npm test
npm run lint
```

## Production build

```bash
npm run build
```

Next.js writes the static site to `out/`. Canonical URLs default to `https://playoffpath.dj-561.workers.dev`. Override that with `NEXT_PUBLIC_SITE_URL` when you attach a custom domain.

## Cloudflare Workers deployment

`wrangler.jsonc` serves the `out/` directory as Workers Static Assets.

```bash
npm run build && npx wrangler deploy
```

Wrangler uploads `out/` and publishes the Worker named `playoffpath`.
