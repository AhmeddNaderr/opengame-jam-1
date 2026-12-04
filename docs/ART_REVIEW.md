# Art review: Batches 3-7 (4 December 2026)

Step 1 of `docs/PROJECT_CONTEXT.md`. Every raw file in `art/raw/` is now either sorted into
`art/incoming/` or identified as a duplicate. Every image that was marked "?" was checked
against `art/incoming/kf-park-a.jpg` and the character notes in section 5.1.

## Sorting summary

- `art/raw/` holds 89 files. 39 were already sorted (Batches 1-4).
- 46 newly sorted into `art/incoming/` (names below).
- 4 skipped as duplicates: `download (35)` = `download (30)`, `download (37)` = `download (36)`,
  and `image.jpg` and `image (B1).jpg` are re-saved copies of `kf-park-b` and `kf-park-a`.
- `art/raw/` is left as it is.

| Raw file | Sorted as | Verdict |
| --- | --- | --- |
| download (26) | char-hawk-front-c | Pass (third take on the hawk front; keep `-a` as main) |
| download (27) | kf-harbor-a | Pass: plank pier, boats, crates, lighthouse, dark rope framing |
| download (28) | ground-water-a | Pass (tiling is done in code) |
| download (29) | hz-thistle-a | Pass: cross face, reads as a hazard |
| download (30) | prop-boat-small-a | Pass |
| download (31) | prop-ropepost-a | Pass |
| download (32) | prop-crate-a | Pass |
| download (33) | prop-barrel-a | Pass |
| download (34) | prop-net-a | Pass |
| download (36) | kf-nighttown-a | **Reject**: the older warm-brown version |
| download (39) | kf-nighttown-b | Pass: the updated deep-blue version with warm lamps only. Use this one |
| download (38) | prop-lighthouse-a | Pass |
| download (40) | ground-cobble-wet-a | Pass |
| download (41) | prop-house-a-a | Pass |
| download (42) | prop-house-b-a | Pass |
| download (43) | prop-shop-awning-a | **Redo**: drawn straight from the front, so it looks flat next to the three-quarter houses |
| download (44) | prop-lamppost-lit-a | Pass |
| download (45) | prop-puddle-reflect-a | Pass (night-town puddle with lamp reflections) |
| download (46) | kf-snowpark-a | Pass: pink and gold light, frozen pond, snowy trees |
| download (47) | ground-snow-a | Pass |
| download (48) | prop-tree-snow-a | Pass |
| download (49) | prop-snowdrift-a | Pass with a fix: a small stray ice chunk on top, I remove it in processing |
| download (50) | prop-snowman-a | Pass |
| download (51) | fx-feathers-a | Pass, 8 feathers |
| download (52) | fx-dust-a | Pass, 6 puffs |
| download (53) | fx-sparkles-a | Pass, 8 sparkles |
| download (54) | fx-delivery-burst-a | Pass |
| download (55) | pk-letter-a | Pass |
| download (56) | ui-panel-a | Pass |
| download (57) | logo-a | Pass: "Pigeon Post" is spelled correctly |
| download (58) | npc-hedgehog-a | Pass: glasses, lilac shawl, basket |
| download (59) | npc-rabbit-a | Pass: apron, flour smudge |
| download (60) | npc-mouse-a | Pass: yellow raincoat, red boots |
| download (61) | npc-duck-a | Pass: navy cap, striped shirt |
| download (62) | npc-badger-a | Pass: green cardigan, lantern |
| download (63) | npc-chickadee-a | Pass: front, side, back, yellow scarf |
| download (64) | npc-portraits-a | Pass: all 6 portraits |
| download (65) | char-pigeon-deliver-a | Pass: grey beak, holding the envelope |
| download (66) | char-pigeon-celebrate-a | Pass |
| download (67) | char-pigeon-stunned-a | Pass: swirly eyes, loose feathers |
| download (68) | char-pigeon-glide-a | Pass for a **sideways** glide. It is a side view, not "from above", so the top-down glide uses `char-pigeon-fly-top-a` |
| download (69) | char-pigeon-land-a | Pass: wings up, feet forward reads as braking |
| download (70) | char-pigeon-sad-a | Pass: tears, empty satchel |
| download (71) | prop-postoffice-a | Pass: clock, pigeon weathervane, parcels, mailbox |
| download (72) | fx-butterflies-a | Pass: 6 colours, but no flap frames. The wing flap is done in code |
| download (73) | fx-leaves-a | Pass: 10 pieces. The 2 white petals vanish on the white background, so the game skips them |

All pigeon images keep the grey beak, orange-ringed eyes, green neck, red scarf and satchel.
Style matches `kf-park-a`: soft painted storybook look, warm light, chunky shapes.

## Redo (1)

**prop-shop-awning** (attach `kf-nighttown-b`, `prop-house-a-a` and `prop-house-b-a`):
> [STYLE line] A small cozy town shop front with a pink and cream striped awning, a lit shop
> window and an arched wooden door, **seen from a high three-quarter top-down game camera,
> about 50 degrees above the ground, with the roof and the left side wall visible, the same
> angle as the attached houses**. Single object, centered, full object visible with margin
> around it, on a plain flat pure white background, no ground shadow, no other objects.

## Still missing (not in `art/raw/`)

If you generated these, please upload them. If not, the prompts for Batches 2-6 are in
`docs/BEANCAT_PROMPTS.md`. Batch 7 prompts were only in the old chat, so I'll rewrite any of
those you want.

- **Needed for the park (Batches 3-4):** `char-pigeon-side`, `hz-thornbush`, `hz-mousetrap`,
  `hz-puddle` (the daytime park puddle; only the night one exists), `pk-parcel`, `pk-feather`,
  `pk-shield`, `pk-magnet`, `pk-spring`, `pk-nest`, `pk-seed`.
- **Crow views:** `char-crow-back`, `char-crow-side`, `char-crow-34`.
- **Other districts (Batch 5):** `ground-planks`, `ground-ice`, `prop-planter`, `prop-bench-snow`.
- **UI (Batch 6):** `ui-stamina`, `ui-letter-icon`.
- **Batch 7:** `ui-town-map`, `ui-title-bg`, `ui-cover-art`, `fx-fireflies`, `fx-snowflakes`,
  `npc-ducklings`, `npc-seagulls`, and all eight variety props (`prop-fence`, `prop-hedge`,
  `prop-market-stall`, `prop-cafe-table`, `prop-birdbath`, `prop-statue-pigeon`,
  `prop-clothesline`, `prop-crow-nest`).

None of the missing items block the rough playable park: it can use the letter, mailbox,
thistle and flower pot that already exist, and draw simple stand-ins for the rest.
