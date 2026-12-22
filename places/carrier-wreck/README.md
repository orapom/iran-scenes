# «ناو هواپیمابر در حال غرق شدن (خیالی)» — Sinking Aircraft Carrier (imaginary)

- **Persian / English:** «ناو هواپیمابر در حال غرق شدن (خیالی)» / Sinking Aircraft Carrier (imaginary) (as in `src/places.js`)
- **Province / country:** none; at sea in the Sea of Oman «دریای عمان», map point 23.45 N, 59.85 E
- **Scene:** `src/scenes/carrier-wreck.js`, parts in `src/scenes/carrier-wreck/`
- **Live:** https://orapom.github.io/iran-scenes/carrier-wreck/
- **State:** built (first published 16 Dec 2026; two heavy rounds published 20 Dec 2026)

## What it is
**This scene is imaginary. It never happened.** It shows a modern aircraft carrier of the largest type (about 337 m
long), on fire and going down by the stern in the open Sea of Oman, about 500 km from the Strait of Hormuz, with no
coast or island in sight. It shows no real ship: no name, hull number, flag, emblem or unit marking on the ship or her
aircraft; no people, no attacker, no weapons being fired. The ship's type is taken from public photos and figures; the
identity of any real ship is not. The map entry carries `imaginary: true` (dashed pin, no age), the label says
"(imaginary)" and the header comment of the scene file opens with "IMAGINARY". The owner asked for it as a one-time
exception.

**این صحنه خیالی است و هرگز رخ نداده است.** ناو هواپیمابری از بزرگ‌ترین گونه امروزی (حدود ۳۳۷ متر) را نشان می‌دهد که
در آب‌های باز دریای عمان، حدود ۵۰۰ کیلومتر دورتر از تنگه هرمز، آتش گرفته و از سمت پاشنه در حال غرق شدن است. هیچ کشتی
واقعی نشان داده نمی‌شود: نه نام، نه شماره بدنه، نه پرچم، نه نشان؛ نه آدمی، نه مهاجمی و نه شلیکی.

## The viewpoint and why
A helicopter's view on a long lens. Desktop: the camera at (455, 100, −185) in the ship's level frame looking at
(222, 32, 4), fov 32: about 310 m off her port bow quarter and 100 m up, the bow nearest and the deck running away to the
island and the flooded stern; the horizon about an eighth of the way down. Phone: from (550, 150, −110) looking at
(172, 14, 17), fov 37, higher and further round towards the bow so the whole ship fits the tall frame.

Why: passes 1–2 looked from sea level in a split above/below-water view, and the ship could not be recognised ("it's
not obvious what ship it is"). A carrier is known by its deck seen from above, so from pass 3 on the camera follows the
owner's photo of a carrier from a high bow quarter (`refs/owner/owner-1.png`), mirrored so that the list, the hole, the
burning oil and the low side face the camera while the island still stands clear. The camera was lowered in pass 5 so
the bow clears the page's name label, and raised and turned in pass 6 so the flooded deck shows openly. Other references
compared: `sink-1` (a large carrier going down by the stern in an exercise, water sheeting over the deck), `twz-2` and
`twz-9` (decks from above), `twz-10` (island), `air-1`, `night-4`, `night-5`, `night-7`.

## How it is built
| Part | File(s) | How |
|---|---|---|
| scene, pose, camera, light | `src/scenes/carrier-wreck.js` | poses the ship (trim 6.4° bow-up, list 9° to port, the sea crossing the deck's centre line 128 m from the transom), slow swell motion on a 240 s loop, the top-down foam map, desktop/phone cameras, sky colours, smaller sun disc, engine clouds hidden, day/night light |
| hull | `src/scenes/carrier-wreck/hull.js` | lofted from a half-breadth function (337 m overall, 41 m beam at the waterline, deck 31.5 m above the keel); angled deck 9°, blunt square bow, round-down, transom, bulb, lifts, sponsons, catwalks with rails and nets, anchor, four propellers, two rudders; steel shader with dished, dented plates, rust, boot-top, red anti-fouling, wet band, soot |
| flight deck | `src/scenes/carrier-wreck/deck.js` | canvas-drawn paint (4096 × 1024): worn non-skid, rubber streaks, landing area lines, arresting wires, four catapult tracks, taxi lines; no numbers, names or emblems |
| island | `src/scenes/carrier-wreck/island.js` | a 20 × 10 m block far aft on the starboard edge in set-back steps, bridge tiers, radar faces, mast with platforms and dome; amber floodlights at night, some failing |
| the hole | `src/scenes/carrier-wreck/hole.js` | torn hole in the port side just above the water: 14 bent-out plate petals, broken decks and frames, lit from inside with flicker |
| aircraft | `src/scenes/carrier-wreck/aircraft.js` | lofted geometry with vertex colours: a twin-engined fighter, a radar plane, a helicopter, tractor, crates, raft canisters; burnt-hulk variant |
| cargo and falling things | `src/scenes/carrier-wreck/cargo.js` | 76 parked items, contact shadows; 24 events that break loose, slide, fall, splash, float and sink, all a pure function of time so the loop has no seam |
| fire and smoke | `src/scenes/carrier-wreck/fire.js` | five fires: shader flame sheets with glowing beds; smoke billows lit by sun and fire; embers; the fire light computed in the material patch instead of point lights |
| sea | `src/scenes/carrier-wreck/water.js` | swell and wind sea, ripples, whitecaps in wave groups, glitter, haze; foam, shallows over the sunk deck, oil sheen and burning oil from the foam map; a cheaper far-sea mesh; `underwater()` material patch (the old split-view code is still there, switched off) |
| pouring water | `src/scenes/carrier-wreck/pours.js` | sheets pouring off the low deck edge, water spilling into the hole, bubble columns |
| lenj | `src/scenes/carrier-wreck/lenj.js` | a wooden trading dhow ~22 m long, ~2 km off for scale; one masthead light at night; no one aboard |
| noise | `src/scenes/carrier-wreck/noise.js` | small tileable noise texture |

## Day and night
Day: a clear dry-season sky, deeper blue than the engine's default (top `#2f68b4`, horizon `#b9cde0`), the sun high on
the left with its disc shrunk to about half a degree, a broken glitter path. Night: the moon in the same place; the
fires light hull, deck and smoke with fast falloff and flicker; smoke lit orange from below; cool moonlight on the deck,
the bow edge and wave tops; about 70 deck-edge lamps, 30% dead and some flickering, going out where the deck is under;
amber floodlights on the island. Night references: `night-4`, `night-5` (flight decks under amber floodlights), `night-7`.

## Eras
`today` only (one imaginary moment). With reduced motion the scene renders one still frame (time fixed at 4.2 s).

## Known gaps
After heavy round 2 (20 Dec):
- Smoke billows still separate high in the column and break into similar dark puffs; at night the orange tint reaches
  too far up.
- The island reads as a freestanding tower (foam hides its foot); its windows read as black strips.
- The drowned deck's shallows end in a straight, bright edge.
- The bow reads as a rounded slab; thin parallel deck lines dominate; the ladder-marked landing lane is missing.
- Jets along the edge repeat; burnt hulks are hard to tell from parked jets; the half-sunk jet reads flat.
- Deck fires partly read as upright sheets from this height; no heat shimmer (the engine has no screen pass).
- The day sea looks speckled; a faint tone step at the night horizon; on the night phone frame the bow blends into the sea.
- The red bottom shows only as a thin wedge at the forefoot (by the owner's choice to keep the bulb under water).
- Stale comments in `water.js` and `cargo.js` headers. No reference photo URLs recorded.

## Frame time
Heavy round 2, 20 Dec 2026, GPU timer queries at 2560×1600 on the build machine, quiet run: day 6.2 ms median / 5.0 ms
min, night 8.0 ms median / 6.8 ms min. Phone (wall clock) 5–8 ms. Start-up 0.6–0.9 s. Wall-clock readings on the shared
machine swung from 6 to 41 ms with other work loading the GPU, so the GPU timer is the figure to trust. Before heavy
round 1 the live page measured 20 ms at night.

## History of the place
There is no history: the event is imaginary and never happened, and the ship is no real ship. Only the setting is
real: the open water of the [Sea of Oman](https://en.wikipedia.org/wiki/Gulf_of_Oman) at 23.45 N, 59.85 E, about 500 km
from the [Strait of Hormuz](https://en.wikipedia.org/wiki/Strait_of_Hormuz), with no coast in sight. The lenj in the
distance is the traditional wooden trading boat of the Persian Gulf and the Sea of Oman.

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs carrier-wreck`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
- Long write-up of the scene: `docs/scenes/carrier-wreck.md`.
