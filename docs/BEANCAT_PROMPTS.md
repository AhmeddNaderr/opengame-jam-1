# Pigeon Post: beancat prompt pack

Generate in batch order. **Batch 1 decides everything else**, so send me the key frame
results before starting Batch 2.

## How to use this

1. **Attach references whenever beancat allows it.** For every prompt, attach
   `original (1).jpg` (the pigeon turnaround) and `wvr.jpg` (the rooftop key art) from
   `OpenGame Rescources`, plus any extra reference listed with the prompt. Once the key
   frame is approved, attach it to every prompt too.
2. **Paste the STYLE line at the start of every prompt**, then the prompt itself.
3. **Make 2-4 variations** of each prompt and keep the best one.
4. **Save with the file name given** (keep `-a`, `-b` for variations) into
   `OpenGame/art/incoming/`. I check, cut out and import everything from there.
5. **Write down the model beancat used** for each batch (it goes in the jam's
   "models used").

### STYLE line (start of every prompt)

> Soft storybook children's-book illustration, hand-drawn crayon and gouache texture with
> visible paper grain, warm gentle sunlight, soft pastel palette with saturated accents,
> chunky rounded cozy shapes, whimsical and charming, same art style as the reference images.

### Rules that keep images usable in the game

- **World pieces** use the GAME CAMERA: "seen from a high three-quarter top-down game
  camera, about 50 degrees above the ground, like an isometric action game".
- **Cut-out pieces** (characters, props, items) use: "single object, centered, full object
  visible with margin around it, on a plain flat pure white background, no ground shadow,
  no other objects". No shadows: the game adds its own.
- **Ground textures** use: "seamless tileable texture, viewed straight down from above,
  flat even lighting, no shadows, no objects". If edges don't tile perfectly, that's fine.
  I fix tiling in code.
- **The pigeon's beak is grey**, as in the character sheets, never orange.
- **No text** in any image except the logo.

---

## Batch 1: key frame (do first, then send me the results)

**kf-park** *(make 4 variations)*
> A cozy round town park plaza seen from a high three-quarter top-down game camera, about
> 50 degrees above the ground, like an isometric action game. The whole plaza is visible,
> no horizon or sky. Center: warm cobblestone plaza with a stone fountain. Around it: wooden
> benches, flower beds with pink and white flowers, lampposts, leafy trees around the edges.
> A small blue courier pigeon with a red scarf and brown satchel stands on the cobblestones,
> small in the frame like a game character. Soft sun shafts through the trees, dappled
> pools of light on the ground. Dark, slightly blurred leaves frame the bottom corners
> and edges like a stage. Calm, beautiful video game screenshot, no user interface.

---

## Batch 2: park world kit

**ground-cobble** *(attach kf-park)*
> Seamless tileable texture of warm cream and grey cobblestones, viewed straight down from
> above, flat even lighting, no shadows, no objects.

**ground-grass**
> Seamless tileable texture of soft green park grass with tiny clover and specks of
> flowers, viewed straight down from above, flat even lighting, no shadows, no objects.

**ground-dirtpath**
> Seamless tileable texture of a packed light-brown dirt path with small pebbles, viewed
> straight down from above, flat even lighting, no shadows, no objects.

For each prop below, use this frame: *"[OBJECT], seen from a high three-quarter top-down
game camera, about 50 degrees above the ground. Single object, centered, full object
visible with margin around it, on a plain flat pure white background, no ground shadow,
no other objects."*

| File name | OBJECT |
| --- | --- |
| prop-fountain | a round two-tier stone fountain with water |
| prop-bench | a wooden park bench with black iron legs |
| prop-lamppost | an old-fashioned black iron street lamp, lamp unlit |
| prop-tree-big | a big round leafy park tree with a brown trunk |
| prop-tree-small | a small young leafy tree |
| prop-bush | a round green bush |
| prop-flowerbed | a small curved flower bed with pink, white and purple flowers |
| prop-mailbox | a cute red mailbox on a wooden post, the delivery target |
| prop-house-door | a cozy front doorstep with a wooden door, a doormat and a potted plant |

**fx-framing-leaves**
> Dark green out-of-focus leafy branches seen from below, filling the bottom and corners of
> the image, middle completely empty plain white, soft blur, used as a foreground frame.

---

## Batch 3: characters at the game angle

For each view below, use this frame: *"[CHARACTER] [VIEW], seen slightly from above at a
30-degree angle. Single character, centered, full body visible with margin, on a plain
flat pure white background, no ground shadow."*

Characters (attach that character's sheet as a reference):
- **pigeon**: "the small blue courier pigeon with a grey beak, big orange-ringed eyes, red
  scarf and brown leather satchel". Reference: `original (1).jpg`.
- **crow**: "the plump dark-purple crow thief with yellow eyes, grey headband and a cloth
  loot sack". Reference: `original (5).jpg`.
- **cat**: "the fat grumpy orange tabby cat with green eyes and a torn ear".
  Reference: `original (6).jpg`.
- **hawk**: "the round brown hawk guard with yellow eyes and a leaf-shaped badge".
  Reference: `original (7).jpg`.

| File name pattern | VIEW |
| --- | --- |
| char-[name]-front | standing, facing the viewer |
| char-[name]-back | standing, seen from behind |
| char-[name]-side | standing, facing right in side view |
| char-[name]-34 | standing, three-quarter view facing down-right |

Extra poses:

| File name | Prompt |
| --- | --- |
| char-pigeon-fly-top | the pigeon flying, seen from above and slightly behind, wings fully spread |
| char-pigeon-fly-side | the pigeon flying, facing right in side view, wings up |
| char-pigeon-parts | the pigeon's body parts laid out separately with space between them on white: head, body with scarf and satchel, left wing, right wing, two legs, tail. Same style, side view |
| char-crow-run | the crow running away to the right with its sack, side view |
| char-crow-fly-top | the crow flying, seen from above, wings spread, holding the sack |
| char-cat-pounce | the cat mid-pounce leaping right, claws out, side view |
| char-cat-crouch | the cat crouched low, hiding and ready to pounce, side view |
| char-hawk-dive | the hawk diving down with talons forward, seen from above at an angle |
| char-hawk-fly-top | the hawk gliding, seen from above, wings spread |

---

## Batch 4: hazards, pickups, deliveries

Use the cut-out frame (game angle, plain white background, no shadow).

Hazards must look **dangerous**: grumpy or mean faces, or no face at all.

| File name | OBJECT |
| --- | --- |
| hz-thornbush | a spiky thorn bush with sharp brown thorns and a grumpy face |
| hz-mousetrap | an armed wooden mousetrap, no face, metal spring gleaming |
| hz-flowerpot | a terracotta flower pot falling, motion lines, a mean little face |
| hz-puddle | a slippery blue puddle with ripples, no face |
| hz-thistle | a prickly purple thistle with a cross face |

Pickups stay **cute**:

| File name | OBJECT |
| --- | --- |
| pk-letter | a sealed envelope with a red wax heart seal |
| pk-parcel | a small brown paper parcel tied with string |
| pk-feather | a magical blue feather, speed boost |
| pk-shield | a soft glowing bubble shield |
| pk-magnet | a red and blue horseshoe magnet |
| pk-spring | a bouncy metal spring with a wooden top |
| pk-nest | a cozy straw nest with a small yellow flag, checkpoint |
| pk-star | a happy golden star |
| pk-seed | a small pile of sunflower seeds, collectible |

---

## Batch 5: the other three districts

Make a key frame for each district first (same camera as kf-park), then its kit (same
frames as Batch 2).

**kf-harbor**
> Same game camera. A sunny wooden harbor pier with plank walkways, rope posts, stacked
> crates, fishing nets and small colorful boats in turquoise water, seagulls, a lighthouse
> island at the edge. The courier pigeon small on the planks. Framing: dark rope and sail
> shapes in the corners.

Kit: `ground-planks`, `ground-water`, `prop-crate`, `prop-ropepost`, `prop-boat-small`,
`prop-net`, `prop-barrel`, `prop-lighthouse`.

**kf-nighttown**
> Same game camera. A moonlit old town square at night with cobblestones wet from rain,
> puddles reflecting warm lamp light, cozy houses with glowing windows and striped
> awnings, iron street lamps lit. Blue night with warm orange pools of light. The courier
> pigeon small in a pool of lamplight.

Kit: `ground-cobble-wet`, `prop-house-a`, `prop-house-b`, `prop-shop-awning`,
`prop-lamppost-lit`, `prop-planter`, `prop-chimney-roof`.

**kf-snowpark**
> Same game camera. A snowy winter park at golden hour with snow-covered trees, a frozen
> pond, snowy benches and lamps, gentle falling snow, soft pink and gold light. The courier
> pigeon small in the snow, leaving tiny footprints.

Kit: `ground-snow`, `ground-ice`, `prop-tree-snow`, `prop-bench-snow`, `prop-snowdrift`,
`prop-snowman`.

---

## Batch 6: effects, UI extras, logo

| File name | Prompt (plain white background) |
| --- | --- |
| fx-feathers | a sheet of 8 small loose grey and blue pigeon feathers in different angles |
| fx-dust | a sheet of 6 soft crayon dust puff clouds, small to large |
| fx-sparkles | a sheet of 8 soft golden sparkles and twinkles |
| fx-delivery-burst | a joyful burst of hearts, stars and confetti, centered |
| ui-stamina | a soft rounded stamina bar frame shaped like a feather, empty inside |
| ui-letter-icon | a small envelope icon in the same style as the UI kit `wvwvwr.jpg` |
| ui-panel | a large rounded cream paper panel with a soft blue border, empty |
| logo | the game logo text "Pigeon Post" in chunky rounded storybook letters, a small blue pigeon with a red scarf perched on the letter P, an envelope behind the text |

---

## Running total

About 85 prompts, around 170-300 images with variations. Batch 1 is 1 prompt.
