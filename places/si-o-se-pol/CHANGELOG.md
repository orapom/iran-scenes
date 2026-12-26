# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 1.9 to 0.37 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-24: the shadows go with the sun
- The light that throws the shadows stands where the real sun stands at the clock's hour, by night the moon (`src/lib/sun-light.js`); between the last sun and the night the sky's own light opens a little. Before, it stood still in the north-north-west (332), where the sun never stands.
- The scene opens on 22 June at 17:00: the sun in the west on the side one looks at. In the morning that side stands in shade. Leaves no longer turn white against a low sun.
- Baked and left: the light and dark sides of the trees' crowns.
- Checked: eight hours of a day from sunrise to 22:00 beside the live version, on foot, phone, the clock dragged through the day; no console errors.

## 2026-12-22: glitter under the sun
- **Corrected:** the glitter on the river and the bright clouds now follow the drawn sun and moon.
- **Reviewed by:** own check, day and night. Codex: unavailable (usage limit).
- **Left:** as below.

## 2026-12-22: the whole bridge, walkable
- **Added:** the pavilion at mid-bridge; square panels, full rounded stone bases and tall brick cones on the upstream piers; the
  corridor under the deck through all 32 piers with its stepping stones; two stairs; galleries and deck at the depths of the
  published plan, the deck's walled niches, sills, doors and raised walks; windows on the downstream face; the weir, the stone apron and
  the stepped landings; quays, promenades and approaches; people from the shared library; hills at their true bearings
  from elevation data. Explore mode on two floors joined by the stairs. Site map with 319 areas.
- **Corrected:** the opening view stands at the south end, not the north; Kuh-e Soffeh is behind it, no longer in the frame.
- **Reviewed by:** own review against r03, r07, r22, r24, r36, r44, r45, r47, r50, r52. Codex: unavailable (usage limit).
- **Checked:** day and night, desktop and phone, console clean; every place on foot reached by a flood test, and the map's jumps (every fifth gallery bay sampled).
- **Left:** the pavilion's rooms inside; the real banks, parks and squares; the drinking-water niche; frame time on a quiet machine.

## 2026-12-22: place folder
- **Changed:** places/si-o-se-pol/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the open items under "Known gaps" in README.md.

## 2026-12-20: round 4, an accurate pass (`75300e3`)
- **Changed:** brick tone texture with one texel per brick (512 × 256, mipmapped) so brick reads to the far end and
  in the vaults; upper back arches widened (0.82 of the cell) and raised (12.0 m); wide north pier fronts rounded
  (r 1.25 m); pale limestone tower with a pointed-headed window instead of the slit; new phone view 15.5 m off the
  face; 16 taller city blocks in the haze and irregular shrubs; each vault and cell its own lamp strength at night;
  reflection ripple offset cut, reflection darkened 10 %. Two compare-and-fix loops. Frames: day 6.4 / 5.8 / 7.1 ms,
  night 6.6 / 6.8 / 7.0 ms, phone 4.0 ms at 2560×1600 (busy machine). Commit `75300e3`, shared with other scenes.
  Log: `briefs/2026-12-20-progress.md`.
- **Reviewed by:** Codex (`reviews/2026-12-20-codex-2.md`, and later reviews `reviews/2026-12-20-codex-3.md`,
  `reviews/2026-12-20-codex-codex.md`); points 1, 3, 4, 5, 7 and the owner's see-through point confirmed, 2 in part,
  olive water rejected by the owner's order.
- **Left:** no sky through the upper bays from this stand-off; simple people; clear sun rather than r07's overcast;
  cutwater tops in shade a little blocky.

## 2026-12-20: water round, clean blue river (`957a1a0`)
- **Changed:** `water.js` only: body olive `#5f5d3c` → blue-green `#2f6a86`, reflection tint faint blue, silt, foam
  and debris removed, clearer water only in a 2.5 m band at the pier feet. The owner first asked for clear transparent
  water, then a minute later for clean BLUE water. Logs: `briefs/2026-12-20-progress-pass3b.md`,
  `briefs/2026-12-20-progress-pass3c.md`.
- **Reviewed by:** orchestrator (owner's correction in `briefs/2026-12-20-task.md`)
- **Left:** frame cost measured only under heavy load (single runs 6–16 ms, noise); phone night 4.7 ms.

## 2026-12-20: heavy round, open bays and olive water (`e4cef68`)
- **Changed:** upper gallery rebuilt as open bays (pishtaq panels, 0.95 m arches, vaulted cells, back arches); two-order
  lower arches, rounded stone feet and cutwaters; tower in ashlar with a slit; arched grille heads, blind bay by the
  tower; brick moved to per-brick procedural shader (build 390 → ~140 ms); olive water; varied trees, poplars, shrubs,
  landing buildings; new people; cloud layer and sun disc 0.62×; night amber on the soffits; own phone camera on the
  water; reflection target 0.4 → 0.3. Frames: day 6.1 ms, night 6.6 ms. Commit `e4cef68`, shared with Hormuz Island.
  Log: `briefs/2026-12-20-progress-pass3.md`.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex.md`, all 8 points confirmed) and orchestrator
  (`briefs/2026-12-16-later.md`, owner's 10 points in `briefs/2026-12-20-task.md`); also `reviews/2026-12-20-codex.md`.
- **Left:** clear sun not overcast; brick flat beyond ~3.5 cm/px; no doors visible between cells; simple people; sun
  glow sprite large; no weir cascade.

## 2026-12-16: refine round asked
- **Changed:** no code; the orchestrator confirmed on r03, r07 and r04: wider upper arches, rounded stone pier feet,
  arched grilles, the tower slit, sun and moon inside the phone frame. Folded into the 20 Dec heavy round.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex.md`) and orchestrator (`briefs/2026-12-16-later.md`)
- **Left:** all of it, done on 20 Dec.

## 2026-12-15: first build (`f56b3c6`)
- **Changed:** new scene: 27 refs from the Commons category; bridge with 33 vaults through 13.75 m, footings, gabled
  buttresses, two niches per bay, two round towers; triplanar brick and stone, Reflector river, banks, plane trees,
  city, lamps, people; camera moved back 14 m; phone framing by a 13° pan; reflection 0.4× MSAA 2, stars skipped in
  the mirror; barred windows, weathering, olive river. Frames: day 5.3 ms, night 6.3 ms (median, 2560×1600); scene
  build 0.39 s. Log: `briefs/2026-12-15-progress-before-refine.md`.
- **Reviewed by:** none at the time (Codex review followed on 16 Dec)
- **Left:** no pier passages or weir cascade; vault interiors dark by day; flat far bank; mountains barely visible;
  identical upper niches; no end pavilion.
