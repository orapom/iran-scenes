# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 6.0 to 0.54 s. Still open: what is left over half a second.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-24: the shadows go with the sun
- The light that throws the shadows stands where the real sun stands at the clock's hour, by night the moon (`src/lib/sun-light.js`); between the last sun and the night the sky's own light opens a little. Before, it followed the drawn sun, which is turned into the picture, and the shadows were drawn anew every three seconds.
- Opens at the visitor's own hour, as before. Baked and left: the light and dark sides of the trees' crowns.
- Checked: eight hours of a day from sunrise to 22:00 beside the live version, on foot, phone, the clock dragged through the day; no console errors.

## 2026-12-22: second pass: the park rebuilt from its plan, walkable
- **Changed:** the viewpoint solved again from the skyline and three landmarks: the classic photos are taken ~90 m from where the
  first round stood, on the upper garden's top wall; the opening view is there now. The whole upper park built from a traced plan
  on ground levelled as it is (1.2 m): the memorial with its four broad arches, netted white shell and sixteen-gore dome, on its true
  irregular terrace with walls, hedges and railing; the pavilion with its room; the climber's square with the bronze statue, rock garden
  and cars; the promenade with three fountains; the water garden with its pool and four basins, booths and canopy; the upper garden and
  the blue pool; all the roads; eleven buildings lower down. 3,078 trees at their true places. The city lower, paler, hazier, with
  fuel tanks, apartment slabs and towers; the ranges from fine elevation data. Night: orange terrace, violet-white arches, lamp pools.
  Visitors. Explore mode (walk, climb, fly) and a site map. One file per thing with `meta`.
- **Fixed:** the plain's ground texture was laid upside down (north for south) in the first round.
- **Reviewed by:** Codex: unavailable (usage limit), the next pass must try again; own review against the photos.
- **Left:** inside the lower halls and the restaurant; the west pool garden, the long pool, the eastern orchards; the boards' texts; the
  Se-Qolleh summit path; the towers' exact places; more night photos; see README "Known gaps".

## 2026-12-22: first build
- **Changed:** the scene built from the lookout on the upper park road (35.26983 N, 59.18516 E, 1482.5 m): SRTM terrain at
  8/60/600 m, the memorial knoll with its kiosk, terrace and walls, the pavilion, roads, lamps, water stair and rocks
  placed from satellite measurements, ~1,100 planted pines, cypresses, junipers and broadleaves, the city as ~45,500
  buildings from an own classification of satellite imagery, the plain and far ridges; night with dim moonlight, the
  city's orange and white lights, park lamps and the floodlit memorial. 59 reference images (SOURCES.md); NOTES.md
  with the measurements; the true park position logged (the map pin is ~5 km off).
- **Reviewed by:** none yet (Codex and orchestrator reviews next)
- **Left:** the city's individual landmarks and street-tree corridors, trees and houses on the slope behind the knoll,
  rugged far ridges, more night photos; see README "Known gaps".

## 2026-12-22: place folder
- **Changed:** places/pishkuh/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the whole scene.

## 2026-12-20: queued
- **Changed:** `docs/next-batch-prompt.md` puts it in the queue after falak-ol-aflak, alamut-castle and persepolis-eras (`5e8af45`, "Kandovan: lumpy tuff cones full of homes, a fuller village, the night floodlights").
- **Reviewed by:** none
- **Left:** everything.

## 2026-12-19: on the map; brief; placeholder (work in progress, not committed yet)
- **Changed:** added to `src/places.js` at the owner's wish, with Persian and English names and county, in `da0d6ec` ("The Imam Reza Shrine: the Enghelab courtyard with the gold iwan, dome and minaret, by day and night"); not `built`. The task brief written (`briefs/2026-12-19-task.md`): the owner's view from the slope over the park to the city, real terrain and city layout, night lights; after the build an outside review, an orchestrator review, one fix round. The shared placeholder `src/scenes/pishkuh.js` (file date 2026-12-19) and its loader in `src/view.js`, untracked or uncommitted. Never run: no build log, no reference photos, no shots.
- **Reviewed by:** none
- **Left:** everything.
