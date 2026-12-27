# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-27: the first picture sooner on a phone, the picture the same
- **Changed** (shared code, `src/who-is-seen.js`; no file of the scene): the shaders of things hidden behind others altogether come after the first picture. First picture 12.9 to 10.6 s (phone emulated, two runs each by turns), 89 to 79 shaders.
- **Checked:** the first pictures old against new, day and night: the same but for what moves. Nothing new was built, so no review.
- **Left:** the number of shaders in all.

## 2026-12-26: same shaders asked for once
Twelve shaders had the text of another and only a name of their own (the gates' stones, the arcades', the marbles): one key for one text now, 92 to 80 at the opening on a phone view, first picture 25.9, 13.7 and 11.9 s before, 13.5, 11.6 and 11.6 s now (emulated, in turn, on a busy computer: a gain of 0.3 to 2 s, no more can be said). Every surface's shader text is the same as before (all 493 compared); in the pictures only people walk elsewhere. No look was changed, no review needed.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 7.7 to 0.65 s. Still open: what is left over half a second.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-22: sixth pass, part 3: the east plaza
- **New:** the plaza east of the Mas'a and the strip south of Safa: paving to its edge, pilgrims, carpets in rows with their barriers,
  light masts; both can be walked from the west plaza to the Marwa side, and are on the site map.
- **Fixed:** the washrooms on its far side and the wheelchair office stood as apartment blocks of ten storeys; they are low marble
  blocks now. The plazas' paving is less glossy: a warm streak of light lay on it by day.
- **Reviewed by:** the orchestrator against masa-25, masa-26, gates-28, city-09 and the map. Codex: unavailable (usage limit).
- **Checked:** 118 of 118 map jumps; all sections and the new plaza reachable on foot; day and night, desktop and phone; no page errors.
- **Left:** frame time toward 6 ms; the third expansion's mezzanines; the footbridges over the east plaza.

## 2026-12-22: sixth pass, part 2: the third expansion's upper hall
- **New:** the upper block over the first floor can be entered: columns, arches, coffered ceiling, lamps, carpets and people as on the
  floors below, latticed windows, balustrades round the wells, the domes and skylights seen from within, five doors to the
  terrace, two escalators up from the first floor; on the site map with its stairs. What is surveyed and what is estimated:
  `notes/halls.md`, "Upper block".
- **Better:** the railings round the halls' escalators are bars and posts, no longer solid boards.
- **Reviewed by:** the orchestrator against halls-06, -58, -59, -66, -67, -70 and h02-362518. Codex: unavailable (usage limit), 22 Dec 2026 19:29.
- **Checked:** both escalators up, one down, and the door out and in with real key presses; 115 of 115 map jumps; every section
  reachable on foot; day and night, desktop and phone; no page errors.
- **Left:** frame time toward 6 ms (the upper hall costs as much as the floors below); mezzanines; the plaza east of the Mas'a.

## 2026-12-22: sixth pass, part 1: the halls no longer drawn behind the outer walls
- **Faster outside:** from the plazas only what the open gates show of the halls is drawn (`through()` in `halls/outlines.js`), and
  nothing of them where no gate is near. Least frame at 1600x1000, busy machine: south-west plaza 21 to 13 ms, south 13 to 9 ms;
  before the King Fahd gate it stays about 13 ms. Pictures from nine places outside: the same but for the people walking.
- **Measured at 2560x1600 before this:** set view 8.4 ms by day, 8.7 by night; halls 7.7, Mas'a 11.6, mataf 13.0.
- **Left:** the target is 6 ms; the third expansion's upper block inside.

## 2026-12-22: fifth pass, part 3: the minarets, the roof edge's shade, a denser tawaf
- **Reviewed by:** the orchestrator against g02-129226, arcades-02 and f07-489253, on points 2, 5 and 6 of `reviews/2026-12-22-codex-3.md`.
- **Fixed (point 5):** the grey marble of minarets and outer walls is a neutral grey with finer contrast, no longer blue; the corbels
  have twice as many, narrower pierced triangles, the lower galleries' parapets have sunk panels, the roofs a quieter green.
- **Fixed (point 6, in part):** the roof edge throws a deeper, softer shade on the arched wall, and its face stands bright before it.
- **Fixed (point 2, in part):** the tawaf is denser near the Kaaba (about 5 people on a square metre) and thins outward sooner.
- **Checked:** set view, minarets, galleries, tawaf, day and night, desktop and phone; no page errors.
- **Left:** more varied figures close by (point 1, with the shared people library); frame time on a quiet machine; the viewpoint
  (point 3) is the owner's choice.

## 2026-12-22: fifth pass, part 2: an even kiswa, a brighter night, the hotel's clock
- **Reviewed by:** Codex (`reviews/2026-12-22-codex-3.md`: realism 6, accuracy 7) and the orchestrator.
- **Fixed (point 7):** no more grid on the black cloth: the woven figure and the seams fade as they get too small to see, the folds
  between seams are flatter, and long soft pulls run down the silk; close by, the woven words are as before.
- **Fixed (point 4, in part):** at night the expansion's marble and the galleries behind it are whiter and brighter (arcades-06).
- **Fixed (point 8, in part):** the white hotels' middle block has its curved crown and clock (fronts-01; `city/hotel-crown.js`).
- **Checked:** set view, door face, galleries, hotel, day and night, desktop and phone; no page errors.
- **Left:** points 1 and 2 (more varied figures, denser rings near the Kaaba), 5 (minaret stone and balconies), 6 (roof edge);
  point 3 (another viewpoint) is the owner's choice.

## 2026-12-22: fifth pass, part 1: the lower balcony on foot
- **Added:** the mataf expansion's lower balcony (6.5 m) is a floor of its own in explore mode and on the site map: a marble walk
  all round behind the glass rail, a second rail toward the halls, and from it the halls' real vaults; the people on it are drawn
  with the library's middle figures near the visitor, no longer angular.
- **Checked:** day and night, walking and stopping at the rails, set view unchanged, map jumps, all sections still reachable,
  no page errors.
- **Reviewed by:** orchestrator. Codex: unavailable (usage limit until 13:36); the next part must try again.
- **Left:** how people reach this balcony in reality (no stairs built); its rail toward the halls is assumed.

## 2026-12-22: fourth pass, parts 3 to 5: gallery fronts and hotels, halls, the hand of the kiswa
- **Gallery fronts and hotels (review points 3, 7, 8):** the expansion's arches stand in front of deep galleries, pointed, with
  carved panels, frieze, coffers and chandeliers; rows of people at both rails, real figures near the eye; a deep roof edge; each bay
  its own light at night, the masts uneven; near hotels with hanging wooden bays, stone strips and parapets, haze and uneven windows.
- **Halls (point 6):** polished shafts and floors that mirror the lamps and columns, real relief in capitals, arches and ceilings,
  pools of lamplight, three halls each with its own stone; clocks, fans, wall lanterns, Quran cases, carpets; plates without words.
- **Kiswa (point 5):** the same words, order and division, now in thuluth stacked on two levels with round twisted thread.
- **Checked:** the whole scene together: set view day, night, phone; the court, galleries, halls, roof, door face and belt, day and
  night; all 111 map jumps, every section reachable on foot; 73 Quran strings against the Tanzil text, 0 wrong; no page errors.
- **Fixed right after:** walkers on the first floor stay behind the people at the glass rail.
- **Reviewed by:** orchestrator. Codex: not run after these parts; the next pass starts with it.
- **Left:** frame time over 6 ms; the lower balcony not walkable; strokes on the kiswa never cross as on the cloth; hotel bays and window lights are patterns, not surveyed.

## 2026-12-22: fourth pass, part 2: the pilgrims, close and far
- **Changed (review points 1 and 4):** planted steps whose length follows the slow pace of the tawaf, true feet in sandals or
  bare, sloping shoulders, folded and overlapping ihram cloths, caps and wound head cloths, gestures and turned heads (from the
  shared people library, published on its own); a middle level, so nobody within 7.5 m of a visitor looks angular; the Hijr
  almost empty, with some twenty people at prayer and the walkers outside its wall; people at the gallery rails lean on them.
- **Checked:** set view day, night and phone; walking on the mataf and in the Hijr; no page errors; the scenes that use the
  people library, day and night, before and after.
- **Reviewed by:** orchestrator, against f07-162692, f07-489253 and f01-213078.
- **Left:** faces and hair at arm's length; bags, children, wheelchairs; a frame time on a quiet machine.

## 2026-12-22: fourth pass, part 1: sunlight in the court
- **Reviewed by:** Codex (`reviews/2026-12-22-codex-2.md`: realism 5.5, accuracy 7.5) and the orchestrator.
- **Fixed (point 2):** the court lay in one flat shade. The sky draws the sun low, 13 degrees up at noon, to keep it in the
  picture, and from there the ring shaded the whole mataf. The light now comes from the drawn sun's side but from the
  height the sun really has at that hour (45 degrees at a December noon): white marble in the sun, shade under the
  galleries and beside every pilgrim. Sun stronger and a little warm, sky fill weaker.
- **Checked:** 07:30, 12:00, 17:00 and night; desktop and phone; no page errors.
- **Left:** the review's other points, with four workers: pilgrims and the Hijr, gallery fronts and hotels, the halls'
  polished stone, the kiswa's hand.

## 2026-12-22: third pass, part 4: the words on the kiswa
- **Added:** the real writing, in padded gold and silver thread: 16 belt pieces, six panels, pendants, corner squares, the
  "Allahu akbar" lamps, the door curtain field by field, the phrases woven black on black (`kaaba-inside/writing/`).
- **Rule:** nothing is written without both a published source and a photo; what failed that, and the dedications, stay
  ornament (`notes/kiswa.md`).
- **Checked:** 73 Quran strings against a fresh copy of the Tanzil text: 0 wrong; read again in the scene, day and night, and
  laid beside a photo of the door face. No more triangles; no measurable frame cost.
- **Reviewed by:** orchestrator. Codex: unavailable until 08:36.
- **Left:** a stacked thuluth hand; the gold door's texts.

## 2026-12-22: third pass, part 3: lighter opening view
- **Changed:** `unseen.js`: 55 meshes that the opening picture cannot show (the Mas'a behind the camera, far facades, the
  arcade's vaults) are left out until a visitor turns or steps: 2.35 -> 1.91 M triangles, 328 -> 292 draw calls.
- **Checked:** the picture is the same to the pixel (day, night, phone); everything is back after a turn; 111 map jumps.
- **Reviewed by:** orchestrator. Codex: unavailable until 08:36.
- **Left:** frame time on a quiet machine (most of it is spent on vertices: the pilgrims first).

## 2026-12-22: third pass, part 2: the name of God on the arches, a darker night
- **Changed:** the roundels between the arches carry «الله» as the photo arcades-05 shows (`sacred-name.js`), gold on white
  marble on the expansion, white on red stone on the Ottoman arcade; the night sky nearly black over the floodlit court, as
  in the night photos.
- **Checked:** read the right way round, day and night; set view day and night; no page errors.
- **Reviewed by:** orchestrator, beside the photos. Codex: unavailable (its usage limit, until 08:36); to be tried again.
- **Left:** as below.

## 2026-12-22: third pass: pilgrims, arcades, city
- **Changed:** the pilgrims (`crowd/`): real figures at every distance, irregular flow, shadows, prayer at the Hijr and in the
  court. The mataf expansion with 40 broad arches and lit galleries in depth, the Ottoman arcade in brick and marble with
  pointed white domes, the Hijr's wall and lanterns, the mataf's slabs, the Maqam. The city: clock-tower complex from mapped
  parts with clocks that follow the time bar, near hotels, houses, hills from SRTM. `gates/edge-buildings.js` removed
  (replaced by `city/`).
- **Checked:** set view day and night, desktop and phone; inside the galleries, the mataf, the west plaza; the ground floor
  is still one connected walk (all 12 places); no page errors.
- **Reviewed by:** answers reviews/2026-12-22-codex.md, points 1, 3, 4, 5, 7 and 8; orchestrator.
- **Left:** frame time on a quiet machine; a second Codex review; README "Known gaps".

## 2026-12-22: second pass, part 4: the site map
- **Changed:** `sitemap.js`: ground floor, first floor and roof, gates, plazas, minarets, stairs, near buildings and streets,
  north up, from the outlines the scene is built from (OpenStreetMap).
- **Checked:** the map library's own check; all 111 jumps land within 2.5 m of their place and on the right floor; seen on
  desktop and phone.
- **Left:** some labels overlap when the whole site is in view.

## 2026-12-22: second pass, part 3: the whole mosque, inside and out
- **Changed:** four sections built and joined: the halls (older halls, King Fahd and third expansions, first floor, roof,
  domes, escalators), the gates and plazas (outer walls, five gates, 13 minarets at their surveyed places, bridges, west
  and north plazas), the Mas'a (three floors, Safa and Marwa, the green stretch), the Kaaba (granite, kiswa, curtain,
  gold door, and the room inside). The mataf's outline corrected to the survey (140 x 142 m), the set camera moved to
  the new roof edge. Explore mode covers the whole site on several floors; the arcade's back wall opens at the
  passages; the city and hills keep off the site; the sun's shadows follow a visitor out to the plazas.
- **Checked:** set view day and night, phone by day; 14 inside and outside views; walked mataf to plaza, Safa, the roof
  and the escalators; a flood fill of the ground floor reaches all 12 places tried; no page errors.
- **Reviewed by:** Codex (reviews/2026-12-22-codex.md, 3/10 realism, 5/10 accuracy) on the build before this one: its points on
  the door curtain, belt and minarets are answered here. Orchestrator.
- **Left:** the rest of the Codex list (crowd, arcades by day and night, Hijr lanterns, Ottoman stone, skyline), the site
  map, the frame budget, and README "Known gaps".

## 2026-12-22: second pass, part 2: the true bearing
- **Changed:** the site turned to its surveyed bearing: the Kaaba's door face looks to 56° (was 50°, estimated from
  photos), from OpenStreetMap way 103914569; the mosque's outer walls line up with the same axes. The ihram worn as in
  tawaf (right shoulder bare) and the arms and shins drawn (people library, a6d08e8).
- **Checked:** set view day and night, desktop and phone: the sun and the moon stay in the frame, no page errors.
- **Reviewed by:** Codex: started after this change; see reviews/.
- **Left:** the mataf's outline is too narrow across the door axis and the minarets are off their surveyed places
  (OpenStreetMap); the sections' builders correct both. The four sections, the site map, the frame budget.

## 2026-12-22: second pass, part 1: a lighter crowd, room for the rest of the mosque
- **Changed:** the 20,000 pilgrims drawn at two levels of detail (full figures only within 40 m of the eye, gathered
  again as it moves; simple ones beyond): 4.98 M → 1.53 M triangles in the set view. `sections.js`: the contract by which
  the expansion halls, gates and plazas, Mas'a and the Kaaba's interior join the scene (all four still empty here), with
  their upper floors for explore mode's new `levels`.
- **Checked:** set view day and night, phone by day, no page errors. Frame time ~7 ms at 2560×1600 (shared machine).
- **Reviewed by:** Codex: unavailable (usage limit until 03:34; to be tried again this pass).
- **Left:** the four sections, the site map, the frame budget (6 ms).

## 2026-12-22: first pass: the mataf and its ring, walkable, with pilgrims (first live version)
- **Changed:** the scene built (first by a worker from the 2026-12-15 brief, 01:50–02:39; taken over and finished in
  the scene's own session): the Kaaba with its kiswa (ornament, no text), Hijr Ismail, Maqam Ibrahim, the polished
  mataf floor and lamp posts, the Ottoman arcade, the mataf expansion, the gate minarets, the city with the clock tower
  and the mountains; 20,000 pilgrims circling anticlockwise; explore mode on the mataf floor. In this session: the near
  pilgrims (`tawaf-near.js`: 520 people from the shared library round a walking visitor, the cheap figures hidden
  there), the shared people library extended for it (ihram, thobe, the `haram` palette, `orbit`; published on its
  own as 0c0f18f), the phone view raised so the mataf fills the frame with the sun and moon in it. 56 reference
  photos with their URLs in SOURCES.md; NOTES.md filled with the measured plan; README rewritten.
- **Checked:** day and night, desktop and phone (shots in `.work/masjid-al-haram/shots/`), walking among the
  pilgrims, console clean (a 404 for favicon.ico only). Frame time over budget and unreliable today (machine load ~77).
- **Reviewed by:** Codex: unavailable (usage limit until 03:34; a retry is queued, its review goes to reviews/).
  Orchestrator: the first builder's 10 biggest differences are in briefs/2026-12-22-progress-worker.md.
- **Left:** the whole mosque beyond the mataf (King Fahd and third expansions, halls and interiors, Mas'a, gates,
  plazas), walkable floors and roof, a site map, the Kaaba's interior and verified kiswa text, minarets checked against
  a plan, the frame budget. See README "Known gaps".

## 2026-12-22: place folder
- **Changed:** places/masjid-al-haram/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the whole scene.

## 2026-12-16: on the map
- **Changed:** the place entry (pin, names, country `SA`, the age note) added to `src/places.js` in `0d53188` ("The map: the region around Iran, filters, seas and the ages of every place"); not `built`.
- **Reviewed by:** none
- **Left:** everything.

## 2026-12-16: placeholder (work in progress, not committed yet)
- **Changed:** the shared placeholder `src/scenes/masjid-al-haram.js` (a flat plane under the sky; file date 2026-12-16) and its loader in `src/view.js`; both untracked or uncommitted. The same day the owner set one scene a week in a fixed order; this one is first among the paused new scenes.
- **Reviewed by:** none
- **Left:** everything.

## 2026-12-15: brief
- **Changed:** the task brief written (`briefs/2026-12-15-task.md`): the classic viewpoint; Kaaba with kiswa, Hijr Ismail, Maqam Ibrahim, white marble mataf, present arcades and minarets; pilgrims as tiny instanced figures circling anticlockwise; holy-place rules. Never run: no build log, no reference photos, no shots.
- **Reviewed by:** none
- **Left:** everything.
