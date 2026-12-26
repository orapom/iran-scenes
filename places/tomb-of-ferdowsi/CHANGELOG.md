# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 3.4 to 0.46 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-25: rooms keep their own light
- The hall under the terrace, the gallery and the shaft; most of the hall lights itself, so it shows on the visitors and their clothes. The rooms and their openings: `rooms.js` in the scene's folder, used by the shared sky (`src/lib/sky/rooms.js`).
- Reviewed by: two blind Opus 5.6 judges, live beside new (light and colour only); the new one better in every pair, a court unchanged.
- Checked: noon, sun 3 degrees up, blue hour, night, inside, from the court and from the air; phone size; no console errors.

## 2026-12-24: the shadows go with the sun
- The light that throws the shadows stands where the real sun stands at the clock's hour, by night the moon (`src/lib/sun-light.js`); between the last sun and the night the sky's own light opens a little. Before, it stood still at bearing 292, 38 up, where the sun never stands that high.
- The scene opens on 22 June at 16:00, the hour nearest to that light (14 degrees off). Leaves no longer turn white against a low sun.
- Left as it was: from the set view the sky hangs as for a view to the south-south-west (README), so the drawn sun and the light agree only on foot. Baked: the light and dark sides of the trees' crowns.
- Checked: eight hours of a day from sunrise to 22:00 beside the live version, on foot, phone, the clock dragged through the day; no console errors.

## 2026-12-22: the statue modelled in Blender
- **Changed:** the statue is now a Blender model shaped from photos (face, turban, shawl, folds, book, pitched base) with
  baked normal and occlusion maps; it replaces the carving done in the browser (`carve.js`, removed).
- **Reviewed by:** the orchestrator, beside a front photo, day and night. Codex: not run for this change.
- **Left:** the right hand's fingers, the lips, the robe's lower hem; frame time on a quiet machine.

## 2026-12-22: the true plan, walkable, and the hall under the terrace
- **Changed:** the whole site rebuilt to its real plan (OpenStreetMap and a satellite view, checked on three aerials): the
  long pool 13.7 m wide instead of 28, the terrace 29 m square with stairs on all four sides instead of 38 m with one,
  the tomb 10.8 m over its cornice and 18.5 m high instead of 12.7 and 22.8, both lily ponds, the statue in the eastern
  one facing the long pool, the ring of scalloped flower beds, the patterned paving, three clusters of fountain heads,
  small basins, green pools, 522 trees where their crowns really stand.
- **Added:** explore mode (walk, climb, fly) with two floors; the hall under the terrace with its twenty columns, the
  grave, screens, reliefs, chandelier; the gallery and the tiled shaft, entered by the west door; the two sunken
  stairs; the site map; visitors from the shared library; the tomb's breaking entablature, stepped skirt and door.
- **View:** the same picture (statue and tomb, r050), now from its real spot; the phone shows both whole.
- **Reviewed by:** Codex: unavailable (usage limit); own comparison with r050, r034, r074, r080, r139, r213, r066, r070, r008.
- **Left:** see README, Known gaps: museum and other buildings, the statue's likeness, a clean frame-time measurement.

## 2026-12-22: place folder
- **Changed:** places/tomb-of-ferdowsi/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** SOURCES.md has no page or image URL for the r-numbered photos (not recorded when they were saved); the
  known Commons and text sources are listed under "Other sources".

## 2026-12-20: round 7, emblems, tomb proportions and the statue again (`1dd75db`)
- **Changed:** every relief on the cube checked on photos: the winged figure on the pool face redrawn from front.jpg
  (the crude version had read as a lion-and-sun badge), two invented blank corner panels removed, attic openings
  corrected to 11 small X crosses per face; tomb re-measured on r048 and d3 (cube 12.7 → 11.8 m, plinth, tiers and
  ledge narrowed with it, upper attic 1.55 → 1.85 m, corner columns run to the entablature); one pale grey-white
  veined marble instead of a multicolour checkerboard; statue body, shawl bands, face, beard, turban and book rebuilt
  over four comparison rounds, statue turned 20° toward the camera, carving split into 11 workers with an early coarse
  carving; new desktop and phone cameras; terrace vents, more trees behind the pond, a short bubbler. Commit shared
  with another scene's change. Task: `briefs/2026-12-20-task.md` (last section); log: `briefs/2026-12-20-progress.md`.
- **Reviewed by:** the round took in the Codex review `reviews/2026-12-20-codex-codex.md` (points checked on photos,
  two rejected); no review since.
- **Left:** face harsher and blockier than the marble; turban wraps too regular; lower robe folds and book pages
  simpler; verses a painted texture, not carved geometry; no flower borders by the pond; frame cost over budget
  (2560×1600 best day 7.5 ms, night 8.4 ms, under load).

## 2026-12-20: round 6, a carved statue and the real verses (`51c9795`)
- **Changed:** statue rebuilt in `carve.js` (signed-distance carving meshed in workers), two crop comparisons with the
  photos, 20 close statue photos listed; the four panels' 48 couplets identified from photos and the Shahnameh text and
  written in nastaliq (`texts.js`, `font.js`); the plinth band left plain (prose naming people); cameras reframed so
  the whole statue is in view; night floodlight on the statue raised; verse panels painted after the first frames.
  Log: `briefs/2026-12-20-progress-pass6.md`.
- **Reviewed by:** Codex `reviews/2026-12-20-codex-3.md` (empty pedestal in the 1 s capture, terrace stair and
  openings, phone framing, garden, stone, pond, lamp).
- **Left:** statue seen near profile; marble surface too smooth; statue pops in after the scene; start-up ~1.6 s under
  load; several floods with hard shadows at night not reproduced.

## 2026-12-20: pass 5, the statue in the frame (published in `bd486b7`)
- **Changed:** camera moved from the classic pool axis to the pond's south coping, as photos r050 and r082 (statue
  ~30% of the frame height, tomb on the left), phone camera further back; turban to an onion profile, face, beard,
  books, deeper folds; low hedge and bench from r082/r094; slimmer fountain posts; visitors with bent arms.
  Log: `briefs/2026-12-20-progress-pass5.md`.
- **Reviewed by:** orchestrator `reviews/2026-12-20-orchestrator-review-4-20-dec-11-45-orchestrator-the-t.md` (asked
  for this round); Codex `reviews/2026-12-20-codex-2.md` (after it).
- **Left:** phone frame needs a wide lens; face soft up close; seat block too large; simple visitors.

## 2026-12-20: pass 4, classic camera, pond at its real place (published in `bd486b7`)
- **Changed:** camera back on the pool axis; the statue's pond moved to where the aerial r149 puts it (level with the
  pool's tomb end, ~42 m off the axis), which left the statue out of frame; statue head and turban rebuilt; lily pads
  remade with notch, rim and painted veins; visitors rebuilt in five kinds; stone tones from r048 (later rejected in
  round 7); night fountain posts lit from below. Log: `briefs/2026-12-20-progress-pass4.md`.
- **Reviewed by:** orchestrator `reviews/2026-12-19-orchestrator-review-3-19-dec-14-50-orchestrator-place.md` (asked
  for this round); Codex `reviews/2026-12-20-codex.md` (after it).
- **Left:** statue out of the classic frame; turban too cylindrical; terrace side openings and pond lamps not modelled.

## 2026-12-19: pass 3, the statue's lily pond and a sculpted statue (published in `bd486b7`)
- **Changed:** placement settled on several photos and the aerial: a separate lily pond right of the long pool (photos
  of it in the main pool show an older, temporary spot); pond built with lilies, jet, hedge, bench and lanterns; statue
  measured on c1 and rebuilt as a signed-distance sculpture (`sdf.js`, `figure.js`, later replaced); camera moved to the
  pond; paving UVs scaled twice fixed. Log: `briefs/2026-12-19-progress-pass3.md`.
- **Reviewed by:** orchestrator `reviews/2026-12-19-orchestrator-review-2-19-dec-orchestrator-codex-md-13.md` (asked
  for this round); Codex `reviews/2026-12-19-codex-3.md` and orchestrator review 3 (after it).
- **Left:** face less finely modelled; pages a block; seat smoother than in r050.

## 2026-12-19: pass 2, the statue and the first review points (published in `bd486b7`)
- **Changed:** the statue added, seated as in every photo (the brief had said standing), first in the main pool;
  review points checked on photos and fixed: paved forecourt, slim fountain drums with lobed caps, open garden with knot
  beds, compact bull capitals, cross openings in the attic, veined stone, clearer water, even night flood, 22 varied
  visitors, lamp halo scale bug. Log: `briefs/2026-12-19-progress-pass2.md`.
- **Reviewed by:** Codex `reviews/2026-12-16-codex.md` and `reviews/2026-12-19-codex.md`, orchestrator
  `reviews/2026-12-19-orchestrator-review-orchestrator-19-dec-after-the-sta.md` and `briefs/2026-12-16-later.md`
  (all asked for this round); Codex `reviews/2026-12-19-codex-2.md` (after it).
- **Left:** statue a simplified carving; paving pattern; card-clump trees; inscriptions still abstract at this point.

## 2026-12-15: pass 1, new place (`bdec70a`)
- **Changed:** 160 reference photos gathered (about 70% not from Commons); proportions measured on r086; built the
  terrace and tiers, cube with 12 bull-capital columns, attic, stairs, garden, mirror pool, trees; fixed the steps, the
  patchwork stone, terrace/attic proportions, tree tints, fountain posts, visitors and night floodlight after comparing
  with r086 and r333. Day 5.1–5.5 ms, night 6.4–6.6 ms at 2560×1600, ~320k triangles. Same commit: the shared sky
  change (sun, moon and glare keep a natural size in long-lens views). Log:
  `briefs/2026-12-15-progress-before-refine.md`.
- **Reviewed by:** Codex `reviews/2026-12-16-codex.md` (realism 5.5/10, accuracy 6.5/10); orchestrator check in
  `briefs/2026-12-16-later.md`.
- **Left:** card-clump trees; painted inscriptions and emblem; plain terrace wings; full-dark night where r333 is dusk;
  the statue not in the view.
