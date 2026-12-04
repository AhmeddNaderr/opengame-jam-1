# Art direction and asset pipeline

## 0. Decisions (1 Dec 2026)

- **Game:** Pigeon Post. A courier pigeon delivers letters across a storybook town (park,
  harbor, night town, snowy park), dodging a cat, a hawk, a crow thief and hazards.
  Played in 3D from a high three-quarter camera, like the Sumi Washi clip.
- **Style source:** the creator's own concept art in `art/reference/` (made on beancat.ai,
  1 Dec 2026). Crayon and gouache storybook look. The pigeon's beak is grey.
- **Characters:** 2D painted cut-outs standing in the 3D world, animated with bones and
  squash-and-stretch, so the painted fur survives.
- **Generation route:** beancat.ai, run by the creator from the prompts in
  [BEANCAT_PROMPTS.md](BEANCAT_PROMPTS.md). Results go in `art/incoming/`.
- **To confirm:** which model beancat uses (jam "models used") and that its terms allow
  shipping the images in a game.

Section 3 below was written before these decisions. Where it mentions fal, beancat now
replaces it.

The bar: a stranger watching a 20-second clip of our game should rate the art as high as
the Sumi Washi clip (kurorosage on X, 1 Dec 2026). We match its **quality**, never its
look: no ink-and-paper theme, no cat heroes, no shrine-in-a-glade layout. Sumi Washi is a
competing Game Jam #1 entry.

## 1. What the reference actually does

Studied from the 1 Dec clip, the creator's earlier posts (from 24 Nov), and the
before/after comparison they posted.

| Element | What it does | Why it reads as premium |
| --- | --- | --- |
| Rendering | Real 3D scene with hand-painted textures and rigged, animated 3D enemies | Depth and parallax come free when the camera moves, and the textures make it look like an illustration |
| Camera | High three-quarter view (~45-55 deg), slightly zoomed, so the whole arena reads at once | Frames the play area like a painted diorama |
| Framing | Dark, out-of-focus foreground foliage across the bottom and corners | The play area becomes a lit stage, and the screen edges never look empty |
| Light | Soft sun shafts, dappled light pools, warm lit ground, cool shaded stone | The lighting sets the mood, not the textures |
| Palette | Tight: saturated greens, cream stone, one red accent (shrine) | One accent color tells the eye where to look |
| Life | Drifting leaves, water, idle animation, VFX on every action | The frame is never still |
| Characters | Small, chibi, high-contrast (white and black) | They always read against the busy background |
| UI | Small, clean, kept out of the way | Leaves the art as the focus |

**How they got there** (from their posts): the early builds were flat and generic (hex tiles,
cartoon trees). The premium look came from about a week of iteration on lighting,
foreground framing, painted textures, VFX and rigged models. They built an in-game
**developer console** early to tune and test fast. They say AI level design "screws up a
lot", so they hand-fix layouts.

**Sea town night biome** (their 2 Dec post, 44 s clip):
- The whole palette shifts per biome. Night is almost monochrome deep blue and violet, and
  the only warm color is lantern light: small warm pools on the ground plus glowing lamps.
- Same camera, same round arena shape and same dark framing in every biome, so the game
  feels like one world.
- Characters are tiny (about 1/10 of the screen height) and read through strong
  silhouette and contrast, not size. Enemies get small name tags and health bars.
- Combat effects glow (slashes, impact flashes, sparkles) and are the brightest thing on
  screen for a moment.
- The creator says it was built with Claude and no special skills.

**Lesson for us:** the look is mostly light, framing, palette discipline and motion layered
over decent assets. A great generator alone does not get you there.

## 2. Our pass/fail bar (checked on every capture)

Each line is something a stranger could mark pass or fail on a screenshot or clip.

1. The frame reads as a painted illustration, not as untextured or plastic 3D.
2. Screen edges are never empty: framing elements (foliage, rocks, architecture) cover the
   corners, darker than the play area.
3. The play area holds the brightest values in the frame, and the player is the highest
   contrast element in it.
4. There is a named light source and you can see where the light comes from (shafts, pools,
   or a carried light).
5. The palette has at most 3 main hues plus 1 accent, written down per biome.
6. Something moves in every frame even when the player stands still (particles, foliage,
   water, idle loops).
7. Every player action has visible feedback within one frame.
8. No asset looks like it came from a different game (style check against the reference
   frame, section 4).
9. 60 fps on an ordinary laptop at 1080p, and the first frame draws offline.
10. The first 10 seconds look as good as the best moment in the game.

## 3. Tools: what makes the art

We (Claude) write the engine, shaders, lighting, particles, camera and UI in code. The
painted surfaces, sprites and models come from generators driven by scripts, with keys
from environment variables, run on your machine. **No key ever goes into the game or this
repo.**

| Need | Tool | Notes |
| --- | --- | --- |
| Key frame, concept art, painted textures, sprites, UI art | **Grok Imagine Image 2.0 on fal** (`xai/grok-imagine-image/v2.0/text-to-image` and `/edit`) | Edit takes up to 3 reference images, which is how we keep every asset in one style. 1K or 2K output, about $0.04+ per image. Running it through fal also earns the **Best use of fal** sponsor track |
| Alternative image models | Other fal models (FLUX family and others) | Use these if Grok Imagine struggles with tileable textures or clean sprite cutouts. Compare on one asset before batching |
| 3D models (characters, enemies, props) | Image-to-3D on fal, or Meshy | Make each model from one clean painted image of the object alone. Meshy's track also needs an X post from you |
| Voice, sound effects, music (optional) | ElevenLabs | Opens the ElevenLabs sponsor track |
| Background removal, upscaling | fal utility models | For sprite cutouts and 2K hero textures |

Grok Imagine directly from xAI also works, but then the art does not count toward the
fal track.

## 4. Pipeline rules (from the opengame-assets skill)

1. **One reference frame drives everything.** First we generate one composed key frame of
   the game from the real camera, at the quality bar. Every later prompt is written from
   that frame and the game's own code, and passes the frame as a reference image.
2. **Prove one route end to end before any batch.** One asset gets generated, imported,
   lit in the game and captured beside the key frame. Only after you approve it do we
   generate the rest.
3. **Spend is capped and logged.** You set a cap per provider. Every paid call is written
   to `assets/spend-log.csv` before it runs, and every buying script prints its cost and
   spends nothing unless given a flag.
4. **Every paid job is saved immediately** with its request, job id and file hash in
   `assets/manifest.json`. Nothing is referenced by a provider URL, and nothing is bought
   twice.
5. **Generated images guide composition and style only.** Readable text, exact mechanisms
   and level layout come from code and hand design.
6. **Licences on file.** Every shipped file has its source and terms recorded.
7. **Binary assets are protected in git** with `.gitattributes` before the first asset is
   committed.
8. **Paint over our own captures** once the game runs, rather than starting fresh concepts.

## 5. Build approach that copies the method, not the look

- Three.js, bundled locally (no CDN; review runs offline).
- Fixed three-quarter camera with gentle follow and parallax, so 2.5D painted layers and
  3D models can mix.
- Lighting first: one key light, baked or painted light pools, god-ray shafts, a light
  vignette, bloom on light sources only.
- Foreground framing layer as its own system, built in week one.
- Particle system shared by ambient life (motes, leaves, embers) and combat feedback.
- In-game developer console from day one (time scale, spawn, light and palette sliders,
  free camera, capture mode), as the reference creator did.

## 6. What we need from you

- **Run the beancat batches** in [BEANCAT_PROMPTS.md](BEANCAT_PROMPTS.md), starting with
  the key frame, and save results to `art/incoming/` with the given names.
- **Note the beancat model** used for each batch, and check beancat's terms allow shipping
  the images in a game.
- **Your eyes and ears.** Agents cannot judge motion at full speed or hear sound. You play
  each build before we call it done.
- **Sound decision:** an ElevenLabs key, or effects made in code plus a CC0 music track.
