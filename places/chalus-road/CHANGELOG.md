# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-22: place folder
- **Changed:** places/chalus-road/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the whole scene.

## 2026-12-16: pin and age on the map; new scenes paused
- **Changed:** in `src/places.js` (`6561234`, "Map: seas, islands, ages and zoom into each province…") the pin moved
  from 36.10, 51.33 to 36.1525, 51.3114 and the age entry was added (1931–33, Kandovan Tunnel 1938). The same day the
  owner's one-scene-a-week order paused the new scenes; chalus-road waits among them.
- **Reviewed by:** none
- **Left:** everything; the loader line in `src/view.js` is still uncommitted.

## 2026-12-15: brief and placeholder (work in progress, not committed yet)
- **Changed:** the task brief written (`briefs/2026-12-15-task.md`): at least 40 photos, the most recognisable view on
  the Karaj side (reservoir or bends), moving cars with lights at night. The shared placeholder
  `src/scenes/chalus-road.js` (a flat plane under the sky) and its loader in `src/view.js` were added by the site work;
  both are untracked or uncommitted. The brief was never run: no build log, no reference photos, no shots.
- **Reviewed by:** none
- **Left:** everything.

## 2026-12-14: on the map
- **Changed:** the place entry (pin, names, `ref: 'Chalus_Road'`) was among the first places on the map in `4cb3f46`
  ("Iran in 3D: map of the 31 provinces, Damavand, Persepolis and Masuleh by day and night"), pin 36.10, 51.33; not
  built.
- **Reviewed by:** none
- **Left:** the scene.
