# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-22: pass 1 of 4, shape and whole
- **Changed:** every part gone over; the full list, part by part, is in `PARTS.md`. The opening view stands at photo a08's own height, so the drum and the blue band show. Tile repainted at its true scale; gold front, hood, minaret galleries, clock tower, riwaqs, tomb chamber and zarih reworked against their photos. New: the upper rooms, al-Ra's mosque inside, the northern halls, every gate from the street with its passage, the outer wall, the roofs, the tents over the streets, Sahn Fatimah from outside. The insides are built just after the first frames. Shared library: `ornament.js`, girih mirror work, lamp spots on gold, sharper arches (`src/lib/shrine/README.md`).
- **Not followed:** the request to widen the iwan's arch to 0.39 of the minaret spacing on a block that stands forward. What a08, a07 and n13 (October 2023) show there is a printed cover on a scaffold during the re-gilding; its frame and legs can be seen. The CAD section p01, the shrine's own figure (8.20 m) and a13 (November 2026, cover gone) give 0.35, all in one plane, as built. Two review points were also set aside after checking: the "ring of lamps" on the dome in a08 is the string between the minarets passing in front of it, and the umbrellas are eight (b07: four a side).
- **Reviewed by:** Fable (`reviews/2026-12-22-pass1-fable.md`). Codex: unavailable, still owed; the next pass must try again.
- **Left:** inscriptions (still scrolls), each panel's own design, raised mirror muqarnas, the insides known only from the plan (finish grade D), Sahn Fatimah's rooms. The frame is over budget (set view 9.3 ms, tomb chamber 18.3 ms under heavy load) and the start-up too; the scene grew from 0.43 to 0.60 M triangles in the set view. The main parts were compared with their photos side by side; the smaller ones by eye against the photo, not from its solved standpoint.

## 2026-12-22: stage 1, the first walkable build
- **Changed:** 103 references gathered; the plan (33 graded measurements) in `PLAN.md`; the whole courtyard with its 45 rooms, gates and clock tower; the shrine block, gold iwan with a nine-tier hood, minarets and dome; inside, the four riwaqs, the tomb chamber and the zarih; side halls, umbrellas, floodlights, pilgrims, pigeons and a city backdrop; explore mode; the site map's data. New shared library `src/lib/shrine/`.
- **Heights:** the published 17 m wall, 35–38 m minarets and 42 m dome do not fit the CAD section, the shrine's own iwan figure or the photos; 12.3, 29.7 and 32.65 m are used instead (PLAN.md, "How the heights were settled").
- **Reviewed by:** Codex: nothing to review (first build). Own comparison with a08, a07, a02, a13, n13, d09, d11, d13.
- **Left:** see "Known gaps" in README.md; first of all the upper rooms, al-Ra's mosque inside, confirmed inscriptions, the panels' own designs, and a frame-time run on a quiet machine.

## 2026-12-22: place folder
- **Changed:** places/imam-ali-shrine/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs); history written from Wikipedia and other published sources, listed under "Other sources" in SOURCES.md.
- **Reviewed by:** none
- **Left:** the whole scene.

## 2026-12-16: on the map; placeholder (work in progress, not committed yet)
- **Changed:** The place entry (pin, names, country `IQ`, age) was added to `src/places.js` in `0d53188` ("The map: the region around Iran, filters, seas and the ages of every place"); not `built`. The shared placeholder `src/scenes/imam-ali-shrine.js` (a flat plane under the sky; file date 2026-12-16) and its loader in `src/view.js` were written; both are untracked or uncommitted (`git log -- src/scenes/imam-ali-shrine.js` gives nothing).
- **Reviewed by:** none
- **Left:** everything.

## 2026-12-15: brief
- **Changed:** The task brief was written (`briefs/2026-12-15-task.md`): at least 40 photos, most not from Commons, and the real site plan; the classic viewpoint; compare frames with photos and fix the ten biggest differences. Never run: no build log, no reference photos, no shots.
- **Reviewed by:** none
- **Left:** everything.
