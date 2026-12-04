# OpenGame Game Jam #1 entry

An original browser game being built for [OpenGame](https://opengame.io) Game Jam #1
(entries close 18 December 2026, 11:59 pm PT).

Status: rough playable park (4 Dec 2026).

```bash
npm install
npm run dev      # play at the printed localhost URL
npm run build    # static build in dist/
python3 tools/process_art.py   # rebuild public/assets from art/incoming (Pillow, numpy, scipy)
```

Controls: WASD or arrows to hop, Space to flap, hold Space to glide, ` for the dev console.

## Rules this repo follows
- Made during the jam (started after the 18 November 2026 kickoff).
- Static browser build with `index.html` at the root of the output, playable offline on first load.
- No ads, payments, crypto, accounts or tracking.
- API keys stay out of the repo and out of the game bundle.
