# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-31 00:18: no standstill at the first dusk, the picture the same
- **Why:** a table of the first minute of all scenes (30 Dec 2026) found one whose first change to night stood still: this one, 2.7 s in one run and 1.3 in the next on a phone emulated four times slower, 1.4 and 1.3 s in a row on a computer. The lamps and the sun's shadow were switched off when not needed, and each light more or less has every shader made anew.
- **Changed:** `akbarieh-garden.js`: on phones the four lamps stay in the shaders, dark by day, and the sun keeps its shadow map with strength 0 by night. On computers they come and go as before, since the dark lamps would cost about 3 ms a picture there (measured in turn on a busy machine; 0.2 ms on the phone's size), and the shaders of dusk and night are asked for ahead, one surface a picture, six seconds after the opening: new file `akbarieh-garden/dusk-shaders.js`.
- **Tried and dropped:** the lamps always there on computers too (the 3 ms); asking ahead for the lit surfaces alone (the clouds' shader, which counts the lamps as well, still took a second).
- **Sources:** none new, not searched: nothing that is seen changed.
- **Checked:** longest stop at the first dusk: phone 1283 to 50 ms, computer 1400 to 117 ms in one run and 430 in another. Four views by day and night on a computer and by night at phone size (by day there before the last change) against the live version: only the flock of birds differs. No error.
- **Reviewed by:** none, a change of light switching only.
- **Left:** a real phone; one stop of 0.3 s in the first seconds on foot on a computer.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 3.0 to 0.26 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-24: the shadows go with the sun
- The light that throws the shadows stands where the real sun stands at the clock's hour, by night the moon (`src/lib/sun-light.js`); between the last sun and the night the sky's own light opens a little. Before, it stood still at bearing 58, 54 up, where the sun never stands.
- The scene opens on 22 June at 08:40, the hour nearest to that light (21 degrees off): the front looks north and has sun only on summer mornings and evenings; in winter it stands in shade all day, as the real one.
- The sky's compass is the garden's own now (186 degrees).
- Checked: eight hours of a day from sunrise to 22:00 beside the live version, on foot, phone, the clock dragged through the day; no console errors.

## 2026-12-22 (15:35): the newest version put back
- At 11:47 an automatic publish from a stale copy (530c0e1) had put the 08:08 version back over the live one: the garden to the north
  gate, the west side, the rear court, the true-size mansion, the basin and white rooms and the site map were gone from the site. All of
  fc45746 is back, seen by day and night. `publish-part.sh` now refuses old copies of a scene's own files.

## 2026-12-22: the basin room
- **Added:** the basin room (hoz-khaneh) on the ground floor, walkable from the rear court through the white room behind
  it: the star-shaped basin in its sunk square, the grey dado, niches under gypsum cartouches, the wide window-door of
  small panes with blue and yellow lozenges, floor lamps and easels (`basin-room.js`). Both rooms are on the site map.
- **Changed:** `mansion.js` split into `facade-kit.js` and `wings.js`; the opening view is the same.
- **Reviewed by:** own check against `lastsecond-14.jpg` and `lastsecond-20.jpg`; walked in from the court.
- **Left:** the vault, the north wall and the way in are estimated (no photo or plan); the rooms in the wings; the museum
  rooms; the old east quarter and the stables; the lantern's place against the plan.

## 2026-12-22: the mansion at its true size and plan; the low east range
- **Changed:** the mansion was about 1.29 times too large and its wings nearly flat. It now has the plan's size (front
  12.9 m, 8.3 m high), deep turning bays, wings that come forward at about 40 degrees and square end blocks, inside and
  outside, with its stairs, rooms, colliders and the site map; the west side moved back onto the plan.
- **Opening view:** the whole hollow front in frame; finer and yellower brick, a large zigzag in the panels, paler
  cobbles, ribbed pointed niches at the gallery's outer doors, pines with needles at the right size.
- **Added:** the low east range with its pierced parapet (`east-range.js`).
- **Reviewed by:** Codex (gpt-6.3-astra) before the change, this was its first point; own check against the photos; both
  stairs, the upper rooms, the walls and the ways round walked.
- **Left:** the lantern stands about 3.7 m too far north against the plan; the basin room; the rooms in the wings; the
  museum rooms; the old east quarter and the stables.

## 2026-12-22: the rear court with its horseshoe pool; gallery plaster, railings and night light
- **Added:** the court behind the mansion, walkable: the blue-rimmed horseshoe pool that mirrors its trees, the island of
  old mulberries, the pollarded trunk at the corner, two pine beds, blind-arched white walls, the two low blocks behind
  the mansion and the front of the south range, and the way round the east end that leads there. Files: `rear-court.js`,
  `pond.js` (the water of both garden pools).
- **Opening view:** upper gallery with a three-tier plaster band, cartouches and flowers; balcony railings of paired iron
  scrolls; paler brick with softer relief; turquoise pool; a round shrub in each near side bed; at night white vaults, a
  cool entrance and amber glass only in the middle, red and amber panes below.
- **Reviewed by:** Codex (gpt-6.3-astra: realism 6, accuracy 7); own check against the photos.
- **Left:** the review's first point (end bays too wide, wings too flat) is confirmed and is the next step; pine foliage;
  the south range and the two low blocks have no photo (plan only).

## 2026-12-22: the west side: terrace, long range, entrance court, west gate
- **Added:** the terrace over its arcade of white niches with the stair that turns on a landing (you can walk up and along
  it), the two brick blocks on it, the long two-storey range (outside only), the gateway with its cone-topped piers, the
  entrance court with its flagged walk, wallflower beds, arborvitae and urns, the west gate with its plaster net vault,
  the rooms beside it. Files: `west-range.js`, `entrance-court.js`, `portal.js` (also the north gate now).
- **Opening view:** the two side arches under the lattices are open passages, not glazed doors; the wings' lower niches
  are nearly flat-headed, one with a plain door and one bare; a pale line traces the basin in the paving.
- **Reviewed by:** Codex (5.5 realism, 7 accuracy), but its frames were an older build served by another session on the
  same port, so only the points the photos confirm were used; own check against the photos.
- **Left:** the museum rooms; the back of the range; the rooms by the gate have no photo (plan only); from the review:
  sculpted plaster and more depth in the upper gallery, quieter cobbles, cooler light in the gallery at night.

## 2026-12-22: the site map; the garden beyond the court
- **Changed:** the site map (`sitemap.js`, `layout.js`): the walled garden with its plots, the mansion on two floors, the
  buildings beside and behind it, the rear court with its horseshoe pool, the stables and the entrance court, from the
  nomination file's plan and the field-survey plan; unbuilt parts are hatched.
- **Added:** the garden down to the north gate, walkable at true scale: the avenue with two close rows of old pines a
  side, clipped hedges and globe lamps; the brick steps, the small square and the middle basin (it mirrors the pines);
  the cross walks, two water channels, nine plots (pistachio, apricot, plum, jujube, barberry), the mud-brick walls, the
  north-east corner tower and the white north gate; pines in the rear court. Files: `garden.js`, `garden-ground.js`,
  `trees.js`, `hedge.js`, `north-gate.js`. Walls, trunks, hedges, basin and gate stop a visitor.
- **Opening view:** brick from pink to honey-buff with softer relief, smooth lime-washed vaults, fuller and brighter
  beds, finer needles on the pines over the roof, whole hedges; on the phone the avenue frames the front.
- **Reviewed by:** Codex: unavailable (usage limit); own check against the photos.
- **Left:** every hatched area of the site map (the rear court with its horseshoe pool, the east range, the basin room, the wings' rooms, the stables); the gate and the corner tower have no photo (plan and
  text only); the plots' crops follow the plan but the trees' spacing is a guess; pine bark is too blocky up close; a
  clean frame-time measurement (the machine was busy).

## 2026-12-22: the ceremonial building inside: stairs, gallery, Mirror Hall, domed room
- **Changed:** the doorway and "ground-floor hall" of the pass before were invented and are gone. In their place, after
  the photos and the nomination file's description: two windows with a framed notice at the back of the entrance vault,
  a brick arch and a roofed stair on each side of its landing, half landings lit through the blue lattice, two
  vestibules with muqarnas domes, the gallery's herringbone board ceiling and raised ends, the Mirror Hall, and the
  room under the roof lantern (muqarnas, net-vaulted dome, octagonal opening). The lantern moved south over that room.
  Explore mode has a second floor (`upper`); the hall's door opens as you come near. New files, one per part, with
  `meta`; the rooms are lit in the shader (no real lights) and drawn only when a visitor is near.
  The pass of earlier the same day (open pines, dense beds, mirroring pool, pointed wing niches, visitors, explore mode)
  had no entry here.
- **Reviewed by:** Codex: unavailable (usage limit); own check against the photos.
- **Left:** the site map (`sitemap.js`); the garden beyond the court (217 x 90 m: avenue, middle basin, plots, walls,
  north gate); the ground-floor basin room, the wings' rooms, the back court and stables; from the opening view: brick
  too pink and contrasty, dark flat pines over the roof, thin bloom in the beds, low hedges, cut bough ends at the edges.

## 2026-12-22: place folder
- **Changed:** places/akbarieh-garden/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the page URLs of the 99 reference photos and of the nomination file were never recorded (`SOURCES.md` says
  `unknown`); the refine round below.

## 2026-12-16: second outside review and refine brief (no code change)
- **Changed:** nothing in the scene. An outside review scored realism 5/10, accuracy 7/10; the orchestrator's check
  (`briefs/2026-12-16-later.md`) confirmed points 1 (centre front too shallow), 2 (phone view loses the pine avenue) and
  4 (amber night hotspot) on `gardesh-00.jpg`, `gardesh-03.jpg` and `img-09.jpg`, and noted floating flowers. A refine
  brief was added (`briefs/2026-12-16-task.md`, "REFINE ROUND"): check each point on the photos, fix the confirmed ones,
  frame cost no higher than before and at most 10 ms at 2560 × 1600.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex.md`); orchestrator (`briefs/2026-12-16-later.md`)
- **Left:** the refine round has not run (no build log); review points 3, 5, 6 and 7 are not checked yet.

## 2026-12-16: pass 3, true wing rhythm, worn patterned brick, river cobbles, deeper pool (`baf004f`)
- **Changed:** 14 reference photos added (`itto-*`, `beytoote-00`, `realjourney-00`). Wings rebuilt with two pointed
  upper niches and two lower recesses each, plus projecting end bays (measured on `itto-13.jpg`); one continuous upper
  gallery on round brick columns; mullioned centre window; rounded brick corners (r 0.5 m). Camera z 4.2 → 2.8, field of
  view 51° → 59°; phone steps back 11.5 m. Per-brick kiln colours and recessed mortar; cobbles in bowed rows. Finer
  needles, taller back pines, real hedge texture, loose mixed beds; black pots of geraniums instead of ball shrubs.
  Darker basin with a floor ring and tide mark. Night after `ifilm-05.jpg` (with `img-04.jpg`'s separate vault and glazing
  light): up-wash on brick and cobbles, cool wing niches, blue-hour sky. Plants moved to layer 1 so the mirror skips them;
  the two side gallery point lights dropped for cost. Frame time: desktop day 6.2–8.1 ms, night 7.3–9.6 ms, phone
  4.1–4.3 ms (log `briefs/2026-12-15-progress-before-refine.md`; brief `briefs/2026-12-16-task.md`, first part).
- **Reviewed by:** Codex before the pass (`reviews/2026-12-16-codex.md`, realism 5/10, accuracy 6/10; its points became
  item 8 of the brief)
- **Left:** end bays just outside the desktop frame; the basin reflects only the lower storey; leaf-card foliage soft up
  close; procedural brick and cobbles tile at 2–3 m; too much sun in the gallery; frame time above the ~6 ms budget.

## 2026-12-15: passes 1 and 2, the Qajar mansion across the cobbled court and blue basin, lit arches at night (`99ef63d`)
- **Changed:** first publication; `built: true`, the loader and the README row were set in the same commit. Pass 1
  (brief `briefs/2026-12-15-task-new.md`, log `briefs/2026-12-15-progress-pass1.md`): 84 candidate photos reviewed and 55
  kept; site plan from the nomination file and the field-survey plan; the roof shown as one low octagonal lantern, not the
  stepped domes the brief named; front, arches, basin and walk measured from `other-01.jpg`, `tripyar-11.jpg` and the
  plan before modelling; ten worst differences fixed (camera, pine crowns, basin size, night balance, ridge, trunks).
  Pass 2 (log `briefs/2026-12-15-progress-pass2.md`; brief not kept): camera lowered so trunks clear the wings, needles
  on branch tips, separated brick courses and woven wing brick, damp base, basin shader rebuilt (depth map, caustics,
  ripples, planar mirror), lit warm and cool reveals, rounded cobbles. Frame time at the end of pass 2: desktop 2560 ×
  1600 day median 6.25 ms, night 7.42 ms; phone 4.15 / 4.40 ms.
- **Reviewed by:** none before the commit
- **Left:** the night photos were taken farther into the court and lower; brick, cobble and bark wear procedural; bed
  density and distant pine silhouettes approximate.
