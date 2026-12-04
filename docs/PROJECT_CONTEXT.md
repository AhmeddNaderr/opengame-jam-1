# Pigeon Post: full project context

The single source of truth for continuing this project in a new session or account.
Read this whole file, then `CLAUDE.md`, `docs/ART_DIRECTION.md` and `docs/BEANCAT_PROMPTS.md`.

Written 4 December 2026.

---

## 1. The essentials

| Item | Value |
| --- | --- |
| Game | **Pigeon Post**, an original cozy action-adventure browser game |
| Event | OpenGame Game Jam #1 (slug `global-ai-game-jam-2026`) |
| Deadline | **18 December 2026, 11:59 pm PT** (19 Dec 08:00 UTC). After that, the live version is frozen |
| Suggested jam track | Action & adventure (`action-adventure`). Confirm with the creator |
| OpenGame account | `@Mado` (OG #7090). 2 jam entries per account; this game uses one |
| Repo | https://github.com/AhmeddNaderr/opengame-jam-1 (public, branch `main`) |
| Art tool | beancat.ai, run by the creator; Claude writes the prompts |
| Code | Built by Claude. Vite + Three.js, rough playable park as of 4 Dec |

### Rules the creator set (never break these)
1. **Ask before every `opengame deploy` and `opengame publish`**, and wait for a clear yes.
   Show the game, its title, the track and the models used.
2. **Sign in to OpenGame or GitHub only with the creator's approval** (they approve a
   device code in the browser).
3. **Commit and push only when the creator asks.**
4. **No API keys or tokens** in the repo, the bundle, commands, logs or chat.
5. **Match the quality of the Sumi Washi reference, never its look** (it's a competing jam
   entry: ink-and-paper theme, cat heroes, Japanese shrine glades, torii gates).
6. The repo is public: everything committed is visible.

### Platform rules (OpenGame)
- Static browser build with `index.html` at the root of the output folder.
- **First frame must draw offline** (review runs with no internet). Bundle everything; no CDN.
- No ads, payments, crypto, accounts, email capture, tracking or session recording.
- Runs in a desktop browser and must handle window resizing.
- Bundle limits: 4 GiB zipped, 5 GiB unzipped, 25,000 files.
- Made during the jam (it started 18 Nov; everything here was made from 1 Dec).
- Optional SDK `@opengamehq/sdk` for player name, leaderboards, achievements, pause/mute.
  Use the `opengame-sdk` skill.

### OpenGame CLI flow
```bash
npm i -g @opengamehq/cli        # if EACCES: npm i -g --prefix "$HOME/.npm-global" @opengamehq/cli
opengame setup                  # installs the OpenGame skills
opengame whoami --json          # check sign-in (needs creator approval to log in)
opengame init . --title "Pigeon Post" --json
opengame check . --build --json
# ASK THE CREATOR, then:
opengame deploy . --json        # private preview; give the creator data.deploymentUrl
opengame status --watch --timeout 60 --json
# review runs automatically; when data.review.state is awaiting_details, either give the
# creator data.review.url, or (only if they asked) publish:
opengame publish --track action-adventure --models <models> --json
```
Read https://opengame.io/for-agents.md and the CLI's `AGENTS.md` before deploying.

### Jam "models used" (answer for the entry form)
- Claude (code, design, prompts). This project used Claude Opus 5.5.
- Images: **Grok Imagine** (xAI), run through beancat.ai (creator confirmed 4 Dec).
  Still to confirm: that beancat's terms allow shipping the images in a game.
- No sponsor tracks (no fal, Meshy or ElevenLabs used).

---

## 2. The game design

### Pitch
You are a small, round courier pigeon in a storybook town. Fly letters and parcels to the
townsfolk across four districts while a grumpy cat, a strict hawk and a sneaky crow thief
get in your way. Cozy, funny, a little frantic. Sessions of 5-15 minutes.

### Core loop
1. Start at the **post office** (hub). Pick up a satchel of 3-5 deliveries.
2. Each delivery shows its recipient and an arrow or marker toward their **mailbox or
   door**.
3. Plan a route, hop and fly across the district, avoid obstacles, grab power-ups.
4. Drop each letter at the right mailbox: delivery burst, happy recipient, stars.
5. Return to the post office for the next round. Rounds get harder: more letters, tighter
   time, more obstacles.
6. Each district ends with the **crow** stealing your satchel: a chase to get it back.
7. Final district: the chase ends at the **crow's nest** hideout on a rooftop, where you
   recover all the stolen mail.

### Controls (keyboard first, gamepad nice to have)
| Input | Action |
| --- | --- |
| WASD / arrow keys | Walk or hop on the ground; steer in the air |
| Space (tap) | Hop. Tap again in the air to flap (gain height) |
| Space (hold) | Keep flapping (uses stamina) |
| Shift (hold, in air) | Glide (slow fall, no stamina, faster forward speed) |
| E or Enter | Deliver or interact when near a mailbox or NPC |
| Esc / P | Pause |
| ` (backtick) | Developer console (dev builds only) |

### Movement and stamina
- **Ground:** quick little hops, snappy and bouncy (squash and stretch on every landing).
- **Flying:** each flap costs stamina; holding Space flaps continuously. Stamina refills
  on the ground and refills fast in a nest.
- **Glide:** costs nothing. Use it to cross gaps and land precisely.
- **Height matters:** flying high passes over benches, hedges and hazards, but the hawk
  only dives at flying pigeons. Staying on the ground keeps you safe from the hawk, but the
  cat and the ground hazards are there.
- Starting values to tune in the console: walk 3.5 m/s, flap impulse 4 m/s, max flight
  height 4 m, stamina 100, flap cost 12, glide fall speed 0.8 m/s, ground refill 35/s.

### Obstacles and enemies
| Thing | Behavior | What happens on hit | Counter |
| --- | --- | --- | --- |
| **Cat** (orange tabby) | Lazes or sits; when the pigeon lands within ~3 m it crouches (0.6 s tell), then pounces in a straight line | Pigeon stunned 1.5 s, drops one letter that bounces away | Stay airborne near it, or bait the pounce and hop aside |
| **Hawk** (brown, badge) | Patrols a loop high up with a visible sight cone on the ground; if a flying pigeon enters the cone, it screeches (0.8 s tell) and dives | Pigeon stunned, knocked to the ground | Land or hide under trees, awnings or benches; ground travel is safe |
| **Crow** (purple thief) | Swoops in at round end or on a timer, grabs the satchel or one letter, flies off along a path | Lose the letter(s) until you catch it | Chase and touch it 3 times (it drops a letter each time), or use the magnet |
| **Thorn bush** | Static | Bounce back, lose a little stamina | Fly over |
| **Thistle** | Static, smaller | Same as thorn bush | Fly over |
| **Mousetrap** | Static, snaps when stepped on | Stunned 1 s | Fly or hop over; watch the ground |
| **Falling flower pot** | Drops from window ledges. A warning shadow grows on the ground for 1 s first | Stunned 1.5 s | Move out of the shadow |
| **Puddle** | Static | Slippery: the pigeon slides with low control for a moment | Fly over or go around |

All hits: hit flash, feathers puff out (`fx-feathers`), camera shake (small), a "bonk"
sound, the pigeon's stunned pose. **Never a game over from hits**; failure costs time and
letters, which keeps it cozy.

### Power-ups
| Pickup | Effect | Duration |
| --- | --- | --- |
| Feather | +50% move and flight speed, sparkle trail | 6 s |
| Shield bubble | Blocks the next hit | Until hit or 15 s |
| Magnet | Pulls nearby letters, seeds and stars to you; dropped letters fly back | 8 s |
| Spring | Launch pad: big jump straight up to max height | Instant |
| Nest | Checkpoint and safe zone: refills stamina fast, enemies ignore you inside it | Permanent spot |
| Seeds | Collectible currency for score or a cosmetic | - |
| Star | Bonus points | - |

### Scoring
- Each delivery: base points plus a time bonus. 1-3 stars per round from time and hits.
- Combo: consecutive deliveries without being hit multiply points.
- Leaderboard per district and overall (OpenGame SDK).
- Achievements ideas: "First Post", "Untouchable" (round with no hits), "Cat Nap" (dodge 10
  pounces), "Crow Catcher", "Night Owl" (finish night town), "Snowbird".

### Districts (in order)
| # | District | Color mood | Layout idea | New obstacle |
| --- | --- | --- | --- | --- |
| 1 | **Park** | Warm green and gold, sun shafts | Round fountain plaza (as in the key frame), paths out to houses, flower beds, benches | Cat, thorn bush, puddle (tutorial) |
| 2 | **Harbor** | Turquoise water and bright sun | Plank piers over water (water = fall back to the last pier), boats, crates, nets | Hawk patrol, seagull flocks (ambient) |
| 3 | **Night town** | Almost monochrome deep blue and violet; the only warm color is lamp light | Lamp-lit square with houses, shop awnings, wet cobbles and puddles | Falling flower pots from windows, darkness (stay near lamps to see hazards) |
| 4 | **Snowy park** | Pale pink and gold, long blue shadows | Frozen pond (ice = slippery), snow-covered trees and benches | Ice sliding, final crow chase to the crow's nest |

### The townsfolk (mail recipients)
Each has a door or mailbox, a portrait for a speech bubble, and a one-line reaction.
- **Grandma Hedgehog**: round glasses, lilac shawl, basket. Park. Waiting on letters from her grandkids.
- **Rabbit the Baker**: cream rabbit, apron, flour smudge. Park and night town bakery.
- **Pip the Mouse**: tiny grey mouse, yellow raincoat, red boots. Harbor and anywhere.
- **Captain Duck**: white duck sailor, navy cap, striped shirt. Harbor.
- **Old Badger**: sleepy shopkeeper, green cardigan, lantern. Night town.
- **Chickadee**: the pigeon's friend and sidekick (yellow scarf). Gives tips in the tutorial and cheers at the post office.

### Screens
1. Title screen: `ui-title-bg` art + logo, Play, Settings.
2. Town map: `ui-town-map`, pick a district (later ones unlock in order).
3. Gameplay HUD: hearts or letter count, stamina bar (`ui-stamina`), timer, stars,
   delivery list with recipient portraits, a direction arrow to the next mailbox.
4. Pause and settings: volume, reduced motion, remap keys.
5. Round results: stars, time, combo, leaderboard rank.
6. Ending: the crow's nest recovered, all townsfolk cheering.

### Sound plan (not decided)
Either ElevenLabs (needs the creator's key) or effects made in code plus a CC0 music
track. Needed: hop, flap, glide whoosh, land, bonk, letter pickup, delivery chime, cat hiss
and pounce, hawk screech, crow caw and cackle, pot crash, splash, mousetrap snap, UI
clicks, a cozy main theme and one loop per district.

---

## 3. How it looks and how it's built

### Look (see `docs/ART_DIRECTION.md` for the full bar)
- 3D world seen from a **high three-quarter camera** (about 50 degrees down), gentle follow,
  like the Sumi Washi clip: the play area is a **lit stage**, framed by **dark,
  out-of-focus foreground leaves** at the bottom corners, with **sun shafts**, **dappled
  light pools**, and constant small motion (leaves, butterflies, water, idle loops).
- **One color mood per district**, the same camera and framing everywhere.
- Characters are fairly small on screen (about 1/10 of the screen height) and read
  through silhouette and contrast (blue pigeon, red scarf).
- **Whole-screen paper-grain and soft crayon post effect**, so all generated pieces share
  one texture with the concept art.
- Effects glow and are briefly the brightest thing on screen.

### Tech plan
- **Vite + Three.js**, bundled locally. Output folder `dist/` with `index.html`.
- **World:** ground planes with the tileable textures; props as **upright painted cards
  (billboards)** or simple 3D shapes textured with the painted art, placed on a
  hand-made layout per district (do not trust image models for layout).
- **Characters:** 2D painted cut-outs as billboards in the 3D world, animated in code with
  bones (the pigeon parts sheet: head, body, wings, legs, tail), squash and stretch,
  bobbing and tilting. Use front, back, side and three-quarter images for 4 facing
  directions (mirror for the other side).
- **Lighting:** one warm key light per district, fake light pools as additive ground
  decals, god-ray shafts as soft additive planes, bloom only on light sources, vignette.
- **Particles:** one system for ambient life and hit or delivery effects.
- **Developer console from day one:** time scale, spawn any enemy or pickup, teleport,
  light and palette sliders, free camera, capture mode, show colliders.
- **Performance:** 60 fps on an ordinary laptop at 1080p. Texture sizes: 2048 for
  key art, 1024 for characters and big props, 512 for small props and effects. Compress
  to WebP or KTX2, deduplicate, and use a texture atlas for small sprites.
- **World scale:** 1 unit = 1 metre. Pigeon about 0.45 m tall, bench about 0.9 m tall,
  lamppost about 3 m. The art exaggerates the pigeon, so tune by eye against the key frame.

### Asset processing (to do first)
1. Sort the creator's raw downloads into `art/incoming/` with the file names below.
2. Remove the white backgrounds to transparent PNGs. The off-white backgrounds have
   paper grain, so use a careful matte and check the edges.
3. Make the ground textures tile seamlessly (offset and blend the seams).
4. Cut the pigeon parts sheet into separate PNGs with pivot points.
5. Fix colors: tone down `ground-grass-a` (too saturated); grade every asset to the
   district's mood.
6. Keep `assets/manifest.json` with each file's source, prompt, model, date and hash, and
   a licence table.
7. `.gitattributes` already marks images, audio, models and fonts as binary.

---

## 4. Where the art is

- **`art/reference/`** (in the repo): the creator's 13 original concept images, the style
  source (made on beancat.ai on 1 Dec 2026).
- **`art/incoming/`**: every raw image sorted with the names below (87 files, 4 Dec).
  Review results, rejects and missing items: [`docs/ART_REVIEW.md`](ART_REVIEW.md).
- **`art/raw/`** (in the repo) and `/Users/mac/Desktop/OpenGame Rescources/` on the first Mac: all raw
  downloads with random names (`download (12).jpeg`, `e.jpeg` and so on). On another
  computer, ask the creator to upload them. Sort them by looking at each image; see the
  catalog below.
- **Prompts:** `docs/BEANCAT_PROMPTS.md` holds Batches 1-6. Batch 7 was given in chat
  only; its items are listed below.

---

## 5. Asset catalog (every object)

Status key: ✓ have it and it passed review · ? generated, not reviewed yet · ✗ missing.
"Raw name" is the file in the Resources folder, where known.

### 5.1 Concept art (`art/reference/`)
| File | What it is | Use |
| --- | --- | --- |
| `original.jpg` | Pigeon: 6 expressions (happy, surprised, sad, angry, sleepy, determined) | Portraits, emotes |
| `original (1).jpg` | Pigeon turnaround: close-up, front, back, side | Main pigeon reference |
| `original (2).jpg` | Pigeon: 6 poses (stand, walk, hop, 3 flight poses) | Animation reference |
| `original (4).jpg` | Sunny park with fountain, eye level | Mood reference |
| `original (5).jpg` | Crow thief: front, back, side + 6 expressions | Crow reference |
| `original (6).jpg` | Orange cat: front, back, side + 6 expressions | Cat reference |
| `original (7).jpg` | Brown hawk guard with badge: front, back, side + 6 expressions | Hawk reference |
| `original (8).jpg` | Moonlit town street with lamps and puddles, eye level | Night town mood |
| `original (9).jpg` | 12 cute items (thorn bush, pot, mousetrap, puddle, thistle, acorn, feather, shield, magnet, spring, nest, star) | Item style reference |
| `original (10).jpg` | Snowy park with frozen pond, eye level | Snow mood |
| `wv.jpg` | Harbor pier with boats, gulls, lighthouse, eye level | Harbor mood |
| `wvr.jpg` | Rooftop key art: pigeon and chickadee at sunset | Mood, chickadee reference |
| `wvwvwr.jpg` | UI kit: hearts, round buttons (play, pause, settings, home), stars, speech bubble, health bar, arrows | UI style |

**Character notes.** These are fixed:
- **Pigeon:** blue-violet head, shimmering green, teal and purple neck, pale grey round
  body, dark grey wing bars, black tail tip, big black eyes with orange rings, **grey beak**
  (never orange), pink-orange feet, red scarf knotted at the front, brown leather satchel
  on a cross-body strap.
- **Crow:** plump, dark navy-purple, sly yellow eyes, grumpy brows, worn grey headband
  knotted at the side, beige burlap loot sack on a rope.
- **Cat:** fat, orange tabby with darker stripes, cream belly and muzzle, half-lidded
  green eyes, pink nose, torn notch in one ear, small cheek scar, fluffy striped tail.
- **Hawk:** round, brown, cream speckled chest, stern yellow eyes under bushy cream brows,
  yellow hooked beak and feet, bronze leaf-shaped badge on a shoulder strap. It looks a bit
  owl-like, matching the concept sheet. Keep it that way.

### 5.2 Batch 1: key frames
| File | Status | Notes |
| --- | --- | --- |
| `kf-park-a.jpg` | ✓ **The key frame** | Round cobblestone plaza, fountain, 4 benches, lamps, flower beds, trees, house door with mailbox at the top, dark leaves framing the edges, sun shafts. Every other asset is checked against it |
| `kf-park-b.jpg` | ✓ Runner-up | More open and top-down; fountain ringed with flowers. Good for gameplay readability |

### 5.3 Batch 2: park kit
| File | Status | Object and in-game role |
| --- | --- | --- |
| `ground-cobble-a` | ✓ | Cream-beige cobblestone tile. Plaza and paths |
| `ground-grass-a` | ✓ (tone down) | Grass tile. Lawns |
| `ground-dirtpath-a` | ✓ | Dirt path tile. Side paths |
| `prop-fountain-a` | ✓ | Two-tier stone fountain. Plaza centrepiece, solid obstacle, animated water particles |
| `prop-bench-a` | ✓ | Wooden bench. Solid low obstacle; the pigeon can perch on it; shelter from the hawk |
| `prop-lamppost-a` | ✓ | Iron lamp, off. Tall thin obstacle; turns on in night town |
| `prop-tree-big-a` | ✓ | Big round tree. Canopy hides the pigeon from the hawk; fades when the pigeon is behind it |
| `prop-tree-small-a` | ✓ | Small tree. Decoration, small obstacle |
| `prop-bush-a` | ✓ | Round bush. Low obstacle; the cat can hide behind it |
| `prop-flowerbed-a` | ✓ | Curved flower bed with stone border. Low border, decoration |
| `prop-mailbox-a` | ✓ | Red mailbox on a post. **The delivery target**: glows and bobs when it's the active delivery |
| `prop-house-door-a` | ✓ | Cottage entrance with door, steps, lantern, plant. A recipient's front door |
| `fx-framing-leaves-a` | ✓ | Blurred dark leaves along the bottom. Foreground frame layer in front of the camera |

### 5.4 Batch 3: characters
| File | Status | Use |
| --- | --- | --- |
| `char-pigeon-front-a` | ✓ | Facing down (toward the camera) |
| `char-pigeon-back-a` | ✓ | Facing up (away) |
| `char-pigeon-34-a` | ✓ | Diagonal facing; mirror for the other side |
| `char-pigeon-side` | ? | Side facing (may be in the raw folder) |
| `char-pigeon-fly-top-a` | ✓ | Flying, seen from above and behind |
| `char-pigeon-fly-side-a` | ✓ | Flying sideways, wings up |
| `char-pigeon-parts-a` | ✓ | **Rig sheet:** head, body with scarf and satchel, folded wing, spread wing, second wing, 2 legs, tail |
| `char-crow-front-a` | ✓ | Crow standing with sack |
| `char-crow-back`, `-side`, `-34` | ? | Check the raw folder |
| `char-crow-run-a` | ✓ | Running away with the sack (ground escape) |
| `char-crow-fly-top-a`, `-b` | ✓ | Flying with the sack (chase) |
| `char-cat-front-a` | ✓ | Sitting or standing, facing down |
| `char-cat-back-a` | ✓ | Facing away |
| `char-cat-side-a` | ✓ | Walking sideways |
| `char-cat-34-a` | ✓ | Sitting, three-quarter, smirking (idle) |
| `char-cat-crouch-a` | ✓ | **Pounce tell** (crouched low) |
| `char-cat-pounce-a` | ✓ | Mid-pounce leap |
| `char-hawk-front-a`, `-b` | ✓ | Perched, facing down |
| `char-hawk-back-a` | ✓ | Facing away |
| `char-hawk-side-a` | ✓ | Side |
| `char-hawk-34-a` | ✓ | Three-quarter, suspicious |
| `char-hawk-fly-top-a` | ✓ | **Patrol glide**, seen from above (shadow and sight cone under it) |
| `char-hawk-dive-a` | ✓ | **Dive attack** |

### 5.5 Batch 4: hazards and pickups
| File | Status | Role |
| --- | --- | --- |
| `hz-flowerpot-a` | ✓ | Falling pot, mean face |
| `hz-flowerpot-shadow-a`, `-b` | ✓ | Warning shadow (can also be drawn in code) |
| `hz-thornbush` | ? | Spiky bush, grumpy face |
| `hz-mousetrap` | ? | Armed mousetrap, no face |
| `hz-puddle` | ? | Slippery puddle, no face |
| `hz-thistle` | ? | Prickly thistle, cross face |
| `pk-letter` | ? | Envelope with a red heart seal: the main delivery item |
| `pk-parcel` | ? | Brown parcel with twine: heavier delivery (slower flight while carried) |
| `pk-feather` | ? | Speed boost |
| `pk-shield` | ? | Bubble shield |
| `pk-magnet` | ? | Magnet |
| `pk-spring` | ? | Launch pad |
| `pk-nest` | ? | Checkpoint nest with a yellow flag |
| `pk-seed` | ? | Seed pile collectible |
| star | ✓ | Use the star from `original (9).jpg` |

### 5.6 Batch 5: other districts (all ?, generated, not reviewed)
- **Harbor:** `kf-harbor`, `ground-planks`, `ground-water`, `prop-crate`, `prop-ropepost`,
  `prop-boat-small`, `prop-net`, `prop-barrel`, `prop-lighthouse`.
- **Night town:** `kf-nighttown` (updated version: deep blue monochrome with warm lamp
  light only), `ground-cobble-wet`, `prop-house-a`, `prop-house-b`, `prop-shop-awning`,
  `prop-lamppost-lit`, `prop-planter`, `prop-puddle-reflect`.
- **Snowy park:** `kf-snowpark`, `ground-snow`, `ground-ice`, `prop-tree-snow`,
  `prop-bench-snow`, `prop-snowdrift`, `prop-snowman`.

### 5.7 Batch 6: effects, UI, logo (all ?)
`fx-feathers` (8 loose feathers, for hits), `fx-dust` (6 puffs, for landings and hops),
`fx-sparkles` (8 twinkles, for pickups and feather speed), `fx-delivery-burst` (hearts,
stars, envelopes, confetti), `ui-stamina` (feather-shaped stamina bar frame),
`ui-letter-icon` (HUD envelope), `ui-panel` (cream menu panel with a blue border),
`logo` ("Pigeon Post" with the pigeon on the P; if the text is misspelled, set the text in
code with a matching rounded font).

### 5.8 Batch 7: extras (all ?, prompts were given in chat)
- **A. Recipients:** `npc-hedgehog`, `npc-rabbit`, `npc-mouse`, `npc-duck`, `npc-badger`,
  `npc-chickadee` (front, side and back turnaround), `npc-portraits` (6 dialogue portraits).
- **B. Pigeon poses:** `char-pigeon-deliver` (holding out an envelope),
  `char-pigeon-stunned` (dizzy, swirly eyes), `char-pigeon-celebrate` (jumping, wings up),
  `char-pigeon-glide` (wings flat, from above), `char-pigeon-land` (braking), `char-pigeon-sad`
  (empty satchel).
- **C. Hub and screens:** `prop-postoffice` (cream stone post office, clock, pigeon
  weathervane, parcels), `ui-town-map` (storybook map of the 4 districts around the post
  office), `ui-title-bg` (pigeon flying over rooftops at sunrise, space for the logo),
  `ui-cover-art` (16:9 cover: pigeon, crow, cat, hawk, town; for the OpenGame page).
- **D. Ambient life:** `fx-butterflies` (6, flap frames), `fx-leaves` (10 leaves and
  petals), `fx-fireflies` (night, on a navy background: use additive blending),
  `fx-snowflakes` (on a grey background), `npc-ducklings` (mother duck and 3 ducklings for
  ponds), `npc-seagulls` (4 poses, harbor).
- **E. Variety props:** `prop-fence`, `prop-hedge`, `prop-market-stall`,
  `prop-cafe-table`, `prop-birdbath`, `prop-statue-pigeon` (town monument),
  `prop-clothesline`, `prop-crow-nest` (the crow's rooftop hideout full of stolen mail,
  the final chase goal).

### 5.9 Known gaps to fill later if time allows
- Crow back, side and three-quarter views (if not generated).
- Pigeon walk frames (bones in code may be enough).
- Roof tiles or rooftop pieces for the night town and the crow's nest finale.
- A water edge or shoreline piece for the harbor and pond.
- A recipient door per NPC (reuse `prop-house-door` with recoloring at first).

---

## 6. What's done and what's next

### Done
- OpenGame CLI installed and signed in (first Mac), skills installed.
- GitHub repo created and pushed: `CLAUDE.md`, docs, concept art, key frames.
- Game concept, art direction, prompt packs for Batches 1-7.
- The creator generated Batches 1-7 on beancat.
- **4 Dec:** step 1 (art sorted and reviewed, see `docs/ART_REVIEW.md`; missing-art prompts
  in `docs/PROMPTS_ROUND2.md`), step 3 for the park and shared art (`tools/process_art.py`
  writes `public/assets/` and `assets/manifest.json`), and a first rough playable park
  (step 4): `npm install`, `npm run dev`. See "Rough park build" below.

### Rough park build (4 Dec)
- `src/`: `main.js` (loop, delivery round, HUD), `world.js` (ground shader, hand-placed
  park layout, colliders), `sprite.js` (painted billboards and blob shadows), `pigeon.js`
  (hop, flap, glide, stamina, stun), `hazards.js` (cat, falling pots, thistles), `fx.js`
  (particles, butterflies, leaves, fountain spray), `overlays.js` (framing leaves, sun
  shafts, paper grain), `dev.js` (console on the backtick key), `audio.js` (placeholder
  sounds made in code).
- A round is 5 letters: fetch each from the post office, deliver it to one of the 5
  townsfolk, 1-3 stars by time left. The cat pounces if you land near its bush; pots start
  falling after the first delivery; thistles stun on contact.
- Gaps against the design: Shift glide (glide is "hold Space" for now), E to deliver
  (delivery is automatic on arrival), letters dropping on a hit, the hawk, crow, power-ups
  and the pigeon bone rig are not built yet. Frame rate not yet measured on a real GPU.
- Never name a property `pivot` on a Three.js object: r187 uses `Object3D.pivot` and
  NaNs every matrix.

### Next steps, in order
1. **Collect and sort all art** into `art/incoming/` with the names in section 5. Review
   every "?" item against `kf-park-a.jpg` and the character notes. List rejects, with a
   tightened prompt for each.
2. **Ask the creator** which beancat model was used, and to check beancat's terms.
3. **Process the art** (section 3, "Asset processing").
4. **Rough playable version (park only):** Vite + Three.js, camera, ground, props placed by
   hand like the key frame, billboard pigeon with hop, flap and glide, one delivery loop to
   the mailbox, the cat, one hazard, the developer console. Show the creator.
5. **Lighting and framing pass:** foreground leaves, sun shafts, light pools, paper grain,
   ambient particles. Compare captures with `kf-park-a.jpg` using the 10-point bar in
   `docs/ART_DIRECTION.md`.
6. **Full gameplay:** all obstacles, power-ups, crow chase, scoring, recipients and speech
   bubbles, the post office hub.
7. **Harbor, night town, snowy park**, then the crow's nest finale.
8. **Front end:** title, town map, HUD, pause and settings, results, ending.
9. **Sound** (decision needed), SDK leaderboards and achievements, performance pass.
10. **Ask the creator, then `opengame deploy`** to a private preview; play it with them.
11. Fix, then publish only if the creator asks (track `action-adventure`, models used).
    Keep a day of buffer before 18 Dec, 11:59 pm PT.

### Suggested schedule
- 4-6 Dec: sort and process art, rough playable park.
- 7-9 Dec: lighting and framing, full park gameplay.
- 10-13 Dec: harbor, night town, snow, crow finale.
- 14-15 Dec: menus, sound, SDK, performance.
- 16 Dec: ask, deploy a private preview, review together.
- 17-18 Dec: fixes, publish, buffer.

### Open questions for the creator
- beancat's terms for shipping the images (model confirmed: Grok Imagine).
- Sound: ElevenLabs key or code effects plus CC0 music.
- Keep the repo public or make it private.
- Confirm the track (Action & adventure) and the title "Pigeon Post".
