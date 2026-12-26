# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: what stands outside the picture is not drawn
Chips, cobbles and rubble of the shore stand in cells (the blocks one can stand on stay whole). On a phone view (412 x 915), triangles at the most while walking: 1.8 to 0.9 million; walking 53 to 56 pictures a second (two runs each in turn, emulated). The picture is the same (old build against new, phone by day and computer by night, opening and five spots each: only birds differ). Shared: `src/lib/cells.js`. No look was changed, no review needed.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 1.8 to 1.1 s. Still open: what is left over half a second.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-22: castle, town, harbour, Majara, plants
- **Changed:** the Portuguese castle from its plan, walls with arched openings, gate, platform, tower, bastions, cannon, and
  inside it the vaulted church under the court and the cistern, both walkable; Hormuz town's houses along its real streets,
  lit windows by night, two minarets, palms; breakwaters, piers, lenjes and boats; the Majara domes; the red yard's shelter,
  stalls and three-wheelers; acacias, salt bushes, mangroves and stones round you wherever you walk; softer shade on the
  soil. The site map gained the castle's church and cistern as floors, and its flags are current.
- **Reviewed by:** Codex: unavailable (usage limit); own comparison with the castle photos (castle/d07–d21), r39, r40, x79.
- **Left:** interiors of houses, mosques and domes; the castle's south-east rooms and the arms rooms in the curtain are not
  entered; the single rocks of the Valley of the Statues, the salt goddess, salt and rainbow caves; Khezr's shrine; the
  mangrove's water and breathing roots; the house and dome positions are fitted, not surveyed; the red yard's ground is too
  cracked close up; the slope soil is rounder than the photos' broken crags; the night was checked against no real night photo.

## 2026-12-22: the whole island on its true ground, walkable
- **Changed:** the scene was mirrored and invented: the red beach lies on the south coast and the photos look east along
  it with the sea on the right (OpenStreetMap, Copernicus elevations; NOTES.md). Rebuilt: the whole island from the
  elevations and OSM's coast and roads, drawn as tiles that refine round you; the geology's colours zone by zone; the true
  view of x62 and n07 (beach, crag with salt, ochre hill, headland with its pinnacle, rock shelves and reefs); explore mode
  over the whole island on foot and flying; the site map; visitors from the shared people library; ships at anchor; the
  light from the real sun. The sea sparkle is torn into patches instead of bands. Shared: `src/explore.js` takes a land
  given as a function (`terrain`).
- **Reviewed by:** Codex: unavailable (usage limit); own comparison with x62, n07, n27, n20. The last Codex review
  (`reviews/2026-12-20-codex-codex.md`) is taken up: craggy shoulders, rock tooth on the ridge, shelves and rocks in the
  shallows, torn night glow, angular rock, feathered plume, more sea on the phone.
- **Left:** taken up in the entry above.

## 2026-12-22: place folder
- **Changed:** places/hormuz-island/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** most rows in SOURCES.md have no page URL, author or licence; the plankton research URLs were not recorded.

## 2026-12-20: heavy round 2, nature from the photos (dff1662)
- **Changed:** light moved to a high sun behind the camera (x62's deep blue sea); near slope lowered so the headland
  reads as a mass; beds moved from vertex colours into the shader (they aliased into streaks); salt crusts with sharp
  bounds; pits with dark grit; fractured blocks; heel-and-toe footprints; rock shelves at the headland foot; deeper sea;
  shingle band 7–10 m. Day 7.4 ms, night 6.8 ms (2560×1600 headless). Commit dff1662 "Hormuz Island: soil, rocks, salt
  and surf closer to the real island". Build log: `briefs/2026-12-20-progress.md`.
- **Reviewed by:** Codex (`reviews/2026-12-20-codex-2.md`, `reviews/2026-12-20-codex-3.md`, written after round 1; each
  point checked on a photo and logged CONFIRMED or REJECTED; the "mirrored view" point was rejected).
- **Left:** the Codex review after this round (`reviews/2026-12-20-codex-codex.md`) is not addressed: craggy headland
  shoulders and rock tooth, rock clusters and shelf in the shallows, night glow at single breaks, gritty rock, finer
  gravel, diffusing plume, phone framing. Also smooth near slope, white bands on the headland, beach cusps.

## 2026-12-20: heavy round 1, frame cost, slope, rocks and headland (e4cef68)
- **Changed:** land shader cut to biplanar at 3 scales and a lighter grid (the committed build's 17–19 ms under load to
  7.5–9.6 ms); rocks rebuilt as displaced smooth meshes seated in the ground; slope rebuilt (soft soil, two gully
  systems, scree fans, broad salt crusts); red plume as a turbid band; headland raised with ochre hill and pinnacle;
  15 people (`people.js` added); deeper sky; viewpoint raised about 8 m onto the slope. Commit e4cef68 (with
  Si-o-se-pol) "… an eroded red slope, seated rocks and the headland pinnacle". Build log:
  `briefs/2026-12-20-progress-r1.md`; brief: `briefs/2026-12-20-task.md`.
- **Reviewed by:** orchestrator (review of the live frames beside x62, written into the brief) and Codex
  (`reviews/2026-12-20-codex.md`).
- **Left:** sun still in front, slope hiding the headland, slabs reading as loaves (taken up in round 2).

## 2026-12-16: refine round
- **Changed:** no code commit found for this round; the outside review's points were folded into the heavy rounds.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex.md`); orchestrator check in `briefs/2026-12-16-later.md` ("not
  checked against the photos yet").
- **Left:** coastline coves and rock shelves, cliff masses, foreground rocks, night and day surf, phone framing.

## 2026-12-15: pass 4, night glow polish (96e9708)
- **Changed:** narrow dim moon path faded 70–22 m offshore; brighter, patchy crest glow with per-wave gaps; camera
  glides to the strand by night; 260 waterline cobbles that spark. Commit 96e9708 (with Mount Sabalan) "…; Hormuz:
  brighter plankton glow, night view by the waterline". Build log: `briefs/2026-12-15-progress-before-refine.md`.
- **Reviewed by:** none
- **Left:** outside review of the whole scene (16 Dec).

## 2026-12-15: pass 3, glowing plankton and the beach (8bbe8ab)
- **Changed:** research into sea sparkle; plankton glow in `sea.js`, `land.js` and `rocks.js`, off by day; camera
  raised onto the rubble apron looking down the beach (x62 mirrored). Day 8.6 ms, night 9.0 ms. Commit 8bbe8ab "Hormuz
  Island: view down the red slope and beach, glowing plankton in the breaking waves at night". Build log:
  `briefs/2026-12-15-progress-pass3.md`.
- **Reviewed by:** none
- **Left:** night glow too even; night view too far from the water.

## 2026-12-15: passes 1 and 2, first build and corrections (f39fe84)
- **Changed:** pass 1: new place; coast, land, sea, textures, noise, rocks and the main file; camera on the strand
  looking north; about 60 Commons photos and 102 from other sources (day 8.0 ms, night 8.9 ms). Pass 2: 136 photos;
  cliffs rewritten (rubble apron, ledges, gullies), angular blocks, shingle band, red surf plumes, own tight glare, new
  night palette and lamp clusters, phone recomposed (day 7.5 ms, night 8.1–8.4 ms). Committed together as f39fe84
  "Hormuz Island: red beach, banded salt and ochre cliffs, red surf, moonlit shore". Build logs:
  `briefs/2026-12-15-progress-pass1.md`, `briefs/2026-12-15-progress-pass2.md`.
- **Reviewed by:** orchestrator, between passes 1 and 2 (REVIEW.md in the old work folder; not copied into `reviews/`).
- **Left:** beach foreground a plain orange sheet; no night glow yet.
