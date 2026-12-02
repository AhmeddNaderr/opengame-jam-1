# Handoff: where Pigeon Post stands

Last updated: 2 December 2026.

## The game (decided)

**Pigeon Post.** You play a small courier pigeon delivering letters and parcels across a
storybook town with four districts: park, harbor, night town, snowy park.

- **Camera and look:** a 3D world seen from a high three-quarter camera (about 50 degrees),
  like the Sumi Washi clip: a lit stage framed by dark foreground leaves, sun shafts,
  dappled light, drifting particles, effects on every action.
- **Core loop:** pick up letters and parcels, plan a route, deliver them before time runs
  out. Stars per delivery, leaderboards via the OpenGame SDK.
- **Movement:** hop on the ground, flap to fly over obstacles (stamina bar), glide to land.
- **Obstacles:**
  - Cat: hides, pounces when the pigeon lands nearby.
  - Hawk: patrols with a visible line of sight, dives.
  - Crow: steals letters; the pigeon chases it to get them back.
  - Hazards: thorn bush, falling flower pot (with a warning shadow), mousetrap, puddle
    (slippery), thistle.
- **Power-ups:** feather (speed), shield, magnet (pulls letters in), spring (super jump),
  nest (checkpoint), seeds (collectible), star.
- **Jam track (suggested):** Action & adventure. Confirm with the creator before deploy.
- **Characters:** 2D painted cut-outs standing in the 3D world (billboards), animated with
  bones and squash-and-stretch, so the crayon fur stays as painted. Front, back, side and
  three-quarter views give 4 facing directions.
- **Whole-screen paper-grain and crayon effect** in the engine, so generated pieces and the
  concept art share one texture.

## Art status

- **Style source:** `art/reference/`, the creator's concept art, made on beancat.ai on
  1 Dec 2026.

  | File | What it is |
  | --- | --- |
  | `original.jpg` | pigeon expressions |
  | `original (1).jpg` | pigeon turnaround |
  | `original (2).jpg` | pigeon poses |
  | `original (4).jpg` | sunny park scene |
  | `original (5).jpg` | crow sheet |
  | `original (6).jpg` | cat sheet |
  | `original (7).jpg` | hawk sheet |
  | `original (8).jpg` | night town scene |
  | `original (9).jpg` | items sheet |
  | `original (10).jpg` | snowy park scene |
  | `wv.jpg` | harbor scene |
  | `wvr.jpg` | rooftop key art (pigeon and chickadee) |
  | `wvwvwr.jpg` | UI kit |

- **Key frame:** `art/incoming/kf-park-a.jpg` is the chosen key frame (strongest framing;
  front door with mailbox at top). `kf-park-b.jpg` is the runner-up, more open and better
  for gameplay readability.
- **Pigeon beak is grey.** Hazards look dangerous; pickups stay cute.
- **Generation:** the creator runs prompts on beancat.ai and saves results in
  `art/incoming/` with the file names from `docs/BEANCAT_PROMPTS.md`.
  - Batches 1-4 were given to the creator as full prompts.
  - Batches 5 (harbor, night town, snow) and 6 (effects, UI extras, logo) exist in the doc
    in short form. Expand them to full prompts in the same format as Batch 2 when asked:
    the STYLE line, then the prompt, then the cut-out or ground-texture frame.
- **Correction already made:** the rooftop key art is `wvr.jpg`, not `wvwvwr.jpg` (that is
  the UI kit). Batches 2-3 were generated with the UI kit attached by mistake; regenerate
  any that look off.

## Next steps, in order

1. **Collect the art.** If finished batch images are on this machine but not in
   `art/incoming/`, ask the creator where they are. Check each image against
   `kf-park-a.jpg` and the character sheets (markings, accessories, grey beak, white
   background, nothing cropped). List rejects with a reason and a tightened prompt.
2. **Process the art:** remove white backgrounds to transparent PNGs, make ground textures
   tile, split the pigeon parts sheet for rigging, keep `assets/manifest.json` (file,
   source prompt, model, date, hash).
3. **Build the playable rough version (days 1-3):** Vite + Three.js bundled locally,
   three-quarter camera, park district, billboard pigeon with hop/flap/glide, one
   delivery loop, cat and one hazard, in-game developer console (time scale, spawn, light
   and palette sliders, free camera, capture mode). Placeholder art is fine.
4. **Lighting and framing pass:** foreground leaf frame, sun shafts, dappled light, paper
   grain, particles. Compare captures against `kf-park-a.jpg` using the 10-point bar in
   `docs/ART_DIRECTION.md`.
5. **All four districts, obstacles, effects (days 8-12).**
6. **Menus, sound, leaderboards, performance (days 13-15).**
7. **Ask the creator, then deploy a private preview** (`opengame init`, `opengame check .
   --build`, then `opengame deploy`). Never deploy or publish without a clear yes.
8. **Fixes and buffer** before 18 Dec, 11:59 pm PT.

## Open questions for the creator

- Which image model beancat uses (needed for the jam's "models used"), and whether
  beancat's terms allow shipping the images in a game.
- Sound: an ElevenLabs key, or effects made in code plus a CC0 music track.
- Whether the repo should stay public (art and code are visible to other jam entrants).

## Accounts and tools (already set up on the first machine)

- OpenGame CLI 0.13.13, signed in as `@Mado`. 2 of 2 jam entries and 5 of 5 daily deploys
  were free as of 1 Dec.
- GitHub: `AhmeddNaderr/opengame-jam-1` (public).
- OpenGame skills installed for Claude Code by `opengame setup`.
