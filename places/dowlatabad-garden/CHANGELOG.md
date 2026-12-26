# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 1.8 to 0.34 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-24: the shadows go with the sun
- The light that throws the shadows stands where the real sun stands at the clock's hour, by night the moon (`src/lib/sun-light.js`); between the last sun and the night the sky's own light opens a little. Before, it stood still at bearing 248, 37 up.
- The scene opens on 30 March at 15:10, when the real sun stands just there, so the opening picture is the one it was; the glint on the pool follows the drawn sun.
- Baked and left: the light and dark sides of the trees' crowns (made for the afternoon).
- Checked: eight hours of a day from sunrise to 22:00 beside the live version, on foot, phone, the clock dragged through the day; no console errors.

## 2026-12-22: the Sardar, and the Codex review
- **Changed:** built the outside of the Sardar at the far end of the pool, the wall between the inner and outer garden and
  the date palm; the walk now goes to the end of the garden. From the review: phone view steps back so the pines frame it;
  pines with flatter, darker, more irregular crowns and redder trunks; round-capped fountain posts instead of eggs; the
  cornice in thin toothed courses; clipped round bushes in the strips; the basin before the orsi lower, with its channel
  to the pool; softer night glass and lit lower sashes. Leaves no longer turn white against the light.
- **Reviewed by:** Codex gpt-6.3-astra (`reviews/2026-12-22-codex.md`: realism 6, accuracy 7.5), each point checked against
  the photos. Not taken: the dark openings of the front (w01, c36 and c37 show them near black) and the tower's blue to
  pink light (w47 shows it).
- **Frame:** the machine was heavily loaded (load 65 to 120), so no clean figure: run in turn with the version before, 2560×1600,
  average 11.4 to 17.4 ms against 13.7 to 23.0 at night and about level by day (20 to 49 against 20 to 48). The mirror is
  now drawn every third frame while the view stands still. To be measured again on a quiet machine: the 6 ms aim and
  the 10 ms limit are not shown to be met. Console clean.
- **Left:** more light and panelling in the chamfer bays (c02), the Sardar's inside, back rooms, outer garden, entrance
  court and side rooms, lit niches of the chamber.

## 2026-12-22: rebuilt on the true plan, inside and out, with a site map
- **Changed:** the pavilion's proportions were wrong and are now those of the plan and photos (front 12.6 m, not 17;
  roof 8.5 m, not 10.6; tower 21.5 m behind the front, not 7); long pool 205 × 5.8 m; view bearing 131.5°. New orsi with
  timber lattice, windcatcher vents with crosspieces, roof lantern, lime edge lines, alabaster dado, arcaded wings,
  garden walls and the round watchtower, new pines, cypresses and hedges, night light after w47. Inside: hall with
  karbandi dome, three shahneshins, corridors, corner rooms, two stairs, the upper floor, the chamber under the
  windcatcher. Site map of the whole place from OpenStreetMap. Walked with the keyboard: pool walk to hall, both stairs
  to the upper loggias; every built area's standing point on the map tested.
- **Frame:** 2560×1600 on a heavily loaded machine: 9.8 ms day and 10.4 ms night at best, level with the version it replaces when
  the two were run in turn; phone 7.7 / 5.7 ms; start-up about 0.65 s. Still over the 6 ms aim.
- **Reviewed by:** self-review against w01, c36, c37, c34, w22, w47, w20, w05. Codex: unavailable (usage limit) before this
  step; it reviewed the result, see the entry above.
- **Left:** back rooms, outer garden, entrance court and side rooms, lit niches of the chamber.

## 2026-12-22: place folder
- **Changed:** places/dowlatabad-garden/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** page and image URLs for the 81 reference photos in SOURCES.md (not recorded when they were saved); the
  refine round below.

## 2026-12-16: outside review; refine round briefed, not done
- **Changed:** nothing in the scene. An outside review scored it realism 5/10, accuracy 6/10 (orsi, pavilion width,
  windcatcher channels, trees and hedges, night edges, fountains, the missing basin under the orsi). The orchestrator
  confirmed points 1–3 on c34, c37 and w04. A refine round was briefed (`briefs/2026-12-16-task.md`,
  `briefs/2026-12-16-later.md`); no log of it exists and nothing was committed after faad25e.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex.md`) and orchestrator (check in `briefs/2026-12-16-later.md`)
- **Left:** the refine round: check points 4–6 and the basin against the photos, fix 1–3 first (orsi arch and timber,
  wider wings and vaulted bays, deep windcatcher channels), bring the night frame toward the budget.

## 2026-12-15: first build (faad25e)
- **Changed:** new scene: pavilion and windcatcher with kahgel, paving and orsi textures, mirror pool with fountains,
  Eldar pines and cypresses, hedges, benches and lamps; then ten differences against w01, c37 (day) and w47 (night)
  logged and fixed in order: camera back 10 m and fov 52 → 46, 2.6 m dark loggias, orsi redrawn as a fan, small fountain
  heads with drops and foam, darker hedges, blue-violet night tower, lower side walls behind cypresses, floodlight
  confined to the pavilion. Frame 2560×1600: day 5.5–6.2 ms, night 7.0–8.3 ms
  (`briefs/2026-12-15-progress-before-refine.md`). Commit faad25e "Dowlatabad Garden: the tall windcatcher and coloured
  sash window mirrored in the pool".
- **Reviewed by:** none
- **Left:** pale Yazd sky, finer orsi lattice and mouldings, less saturated night glass, card-like pine pads, simplified
  wings and side buildings, no visitors or sign board.
