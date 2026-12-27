# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-27: the first picture sooner on a phone, the picture the same
- **Changed** (shared code, `src/who-is-seen.js`; no file of the scene): the shaders of things hidden behind others altogether come after the first picture. First picture 10.1 to 7.8 s (phone emulated, two runs each by turns), 82 to 68 shaders.
- **Checked:** the first pictures old against new, day and night: the same but for what moves. Nothing new was built, so no review.
- **Left:** textures and the number of shaders in all.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 2.9 to 0.30 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-24: the shadows go with the sun
- The light that throws the shadows stands where the real sun stands at the clock's hour, by night the moon (`src/lib/sun-light.js`); between the last sun and the night the sky's own light opens a little. It followed the real sun already; now the shadows are drawn anew only when it has turned half a degree, and nothing jumps as the moon takes over.
- Opens at 08:30, as before.
- Checked: eight hours of a day from sunrise to 22:00 beside the live version, on foot, phone, the clock dragged through the day; no console errors.

## 2026-12-22: the outside, second pass
- **Added:** the face of Bab al-Shuhada (piers of medallion strips with hollow niches, field set back, deep stalactite half-vault, glass, ochre band, name band «باب الشهداء», light canopy before it, a view through the hall when the passage is not drawn); recesses of the front with stone surrounds, slanting tiled cheeks, rosette panels and stalactite heads; pierced doors, a stair, blank boards and blue lockers that make the bays differ; «يا حسين» on the red flag, both faces; mast numbers where a photo shows them.
- **Changed:** gold domes laid in level courses of plates, each its own tone, the Husayn dome's top darker; palms with upright young and hanging straw-coloured old fronds, uneven crowns and heights; ribs as rows of light points, green light on leaves and marble; the parapet's flower band finer; eight masts a side, not nine; phone view closer and lower.
- **Reviewed by:** orchestrator: day and night, desktop and phone, the gate close up, walking out through all three open gates, two landings, console clean. GPU at 2560x1600 against the live version in turn, three rounds each on a busy machine: least 5.1-5.7 ms by day (live 4.9-5.0), 5.6-5.9 at night (live 5.3-6.1); medians 6.9-10.2 (live 5.0-11.7), to be measured on an idle machine. Codex: not run on the result yet.
- **Left:** the parapet's verses (89:11-30 read on p04, the beginning hidden: NOTES.md, front); four mast numbers; long shadows, reflections and drape of people (people library); night GPU time close to its limit, to be measured on an idle machine.

## 2026-12-22: inside the Husayn shrine, part two: the sanctuary
- **Added:** the gold door stands open; passage, south, west, east and north riwaqs, the hall north of the chamber, the tomb chamber with its four onyx piers and the mirror dome, the zarih of Imam Husayn with twenty windows, the zarihs of Habib and Ibrahim al-Mujab, the martyrs' grille, screens, chandeliers, visitors; four confirmed verses; al-Madhbah's window on the tarma; every room on the site map.
- **Changed:** the tarma is 7 m deep and the minarets' feet are half-round piers, as on photo hi09; its map jump looks along the columns; the tile sheets are painted in small steps (longest 31 ms, 150-300 before).
- **Reviewed by:** orchestrator: eye-level pictures of eight rooms by day and three by night beside photos hi01, hi82 and hi12, the opening view day and night, console clean; the four verses compared with a second Quran source, all as they should be. The builder walked the whole route with keys (log in `briefs/`). Codex: the inside not reviewed yet.
- **Left:** see the log: al-Madhbah's room, the north and east sides from photos, folds of black cloth in lamp light (people library).

## 2026-12-22: inside the Husayn shrine, part one: the court
- **Added:** passages of Bab al-Shuhada, Bab al-Karama and Qadi al-Hajat with ten steps down; the roofed court with two storeys of iwans, painted ceiling, 14 domed lanterns under the roof's white domes, chandeliers, marble floor; the sanctuary block outside, the tarma, the gold iwan with its closed door; visitors, rows at prayer, carpets; the sunken roof seen from above; site map floor "Inside the Husayn shrine".
- **Reviewed by:** orchestrator: eye-level pictures at six stops by day, two at night, the opening view day, night and phone, console clean; the builder walked it with keys (`briefs/2026-12-22-build7-court-progress.md`). Codex: the review at the start of this round (`reviews/2026-12-22-codex-2.md`) covers the outside; the inside has not been reviewed.
- **Left:** riwaqs, tomb chamber, zarih; the seven other gates; band texts; see the log.

## 2026-12-22: night light, night cost and landing after a flight
- **Changed:** white wash on the Husayn front and gold with highlights, so the shrine is the brightest part of the night view; green ribs calmer; palms lighter by day; cheaper floor and mast glow at night; the hollow strip behind the fronts, domes and minarets closed to walkers.
- **Reviewed by:** orchestrator: day and night, desktop and phone, the far side, walking. The builder tested 32 landings on both shrines, all good. Codex: not run again since the first version; due at the start of the next pass.
- **Left:** GPU median at 2560x1600: day 5.2 ms; night 5.7-5.8 ms in the builders' runs, 7.8 ms in the last check under very heavy load (least 5.5): measure on an idle machine. From a roof one leaves only by flying; while flying one can sink through the thin roof (both in the shared explore engine). The rest as below; next: the insides.

## 2026-12-22: first published version
- **Changed:** al-Abbas west front with four gates, both outlines all round with every gate, clock towers, muqarnas gate vaults, night light of both shrines; plaza: slim stalls, fuller palms, white marble, the big screen (blank); pilgrims and pigeons from the shared libraries; the invented town replaced by blocks between the real streets; walking and flying with solids; site map. Three gate signs, spelled as on photos ho135, ho115 and p01. The letter-like tile band replaced by a flower vine.
- **Reviewed by:** Codex (gpt-6.3-astra, at the start of the round: realism 5/10, accuracy 7/10, `reviews/2026-12-22-codex.md`; its points were worked on, not yet scored again); orchestrator: day and night, desktop and phone, walking, flying, site map, console clean.
- **Left:** both insides; real Qur'an bands; the other gate signs; people's shadows and reflections; ribs still outshine the front at night; palms dark against the light; tile repeats close up; flying down through the front's thin roof and getting off a shrine roof not checked; night GPU time a little over 6 ms.

## 2026-12-22: the front of the Husayn shrine and the plaza rebuilt (not published)
- **Changed:** heights of both shrines settled (`plans/abbas-heights.md`, NOTES.md); the Husayn east front with three gates, bays, generated tiles, dome and minarets; the plaza from the satellite measurements: four palm rows, seven lozenges, vaulted halls, marble, night light; plain town fronts (the town behind is invented fill). Opening view chosen by the owner: eye level towards the Husayn shrine.
- **Reviewed by:** orchestrator, from the last shots beside photo p02. Codex: not run.
- **Left:** the five differences at the end of each log in `briefs/2026-12-22-build4-*-progress.md`; the al-Abbas front is still the older form; solids of the new front, explore mode, phone at night and frame time (best GPU 4.3-5.1 ms, medians to 16.6 ms on a busy machine) to be checked; the insides; `sitemap.js`.

## 2026-12-22: research rounds 2 and 3, the base refined (not published)
- **Changed:** 451 reference images, notes of five areas, the coordinate plan and three sketch drawings (`plans/`). The base now has both fronts with bays and gates, gold domes and minarets, palms, lamps, canopies, paving and the al-Abbas courtyard roof (worktree `.work/bayn-al-haramayn/wt`, uncommitted; log `briefs/2026-12-22-base-progress.md`).
- **Reviewed by:** orchestrator, from the last shots. Codex: not run.
- **Left:** settle the al-Abbas heights first: satellite and the plaza photo give a dome of 28-29 m and minarets of 35-37 m, four photos solved together give 35 m and 45 m, published 39 m and 44 m. The Husayn heights agree (dome about 22-25 m, minarets about 30 m to the cap, wall 10.3 m); the scene still has 24 m and 33 m, the 33 m probably including the finial. The satellite picture shows four palm rows (55-60 palms) and seven floor lozenges 28.9 m apart; the scene has two rows and 14 lozenges. Then: no measured plan of either shrine, insides from sketches only, Husayn courtyard roof and gate forms, the old town, sitemap, phone and walking checks, frame time on an idle machine. Research gaps: "Where to go on" in NOTES.md.

## 2026-12-22: first research and the base (not published)
- **Changed:** place folder; 64 reference images and the notes of five research areas; an unpublished base scene (outlines from OpenStreetMap, plain masses, simple domes and minarets) in the local worktree `.work/bayn-al-haramayn/wt`, uncommitted; its log and shots in `.work/bayn-al-haramayn/build/`.
- **Reviewed by:** orchestrator, from two shots (day, above). Codex: not run.
- **Left:** most of the research (48 images of the Husayn shrine unopened, no images of the al-Abbas shrine, no measured plan, no room plans), then the build plan for the owner. The base's sizes are to be checked against NOTES.md first.
