# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-22: pass 2, softer flowers and crumbly earth
- **Changed:** flowers: broad round-ended tepals that wave and roll, some leaning right out, forking veins, paler where the sun comes
  through, pale tubes, plain yellow anthers, thin curling stigmas, more leaves with a white line. Soil: grit, crumbs and angular clods in place of
  the leathery clay, cracks only in patches, two scales mixed so no tile shows; straws and fallen tepals (`litter.js`). Planting: bunches
  of 4-15 flowers leaning out from one foot, with gaps. Earth banks between the plots to the far end (`banks.js`), a dirt track beside
  the field, drawn flowers thinning out into the painted violet. Night: pale petal edges, lighter shadows.
- **Reviewed by:** by eye against refs 14, 16, 19, 04, 05, 13, 03, 09, 01; it follows `reviews/2026-12-22-codex.md` (the version before). Codex (gpt-6.3-astra) reviewed this version after it went live,
  `reviews/2026-12-22-codex-2.md`: realism 5 (was 4), accuracy 6.
- **Frame:** GPU 7.0-7.4 ms least, 8.7-8.9 median; the version before, in the same run, 6.7-6.8 and 8.6-9.4 (busy machine). 2.1 M triangles.
- **Left:** squatting pickers (finding 4, waiting for the shared pose); GPU still 0.2-0.7 ms over by the least value; see `briefs/PROGRESS.md`.

## 2026-12-22: soil and stigmas
- **Changed:** the soil crumblier with fewer, finer cracks; the stigmas thinner; the violet of the far field broken into rows. After the review: blunter petal
  tips, tighter clumps in less regular rows, larger anthers, softer shadows at night.
- **Reviewed by:** Codex (gpt-6.3-astra), `reviews/2026-12-22-codex.md`, of the version published just before: realism 4,
  accuracy 6; then by eye.
- **Left:** see `briefs/PROGRESS.md`.

## 2026-12-22: first pass, the field
- **Changed:** the placeholder replaced by the scene: saffron crocuses at true size (four levels of detail, six stages),
  rows on cracked clay with banks and clods, the plain and hills from SRTM, five pickers with buckets by day, sun, moon
  and shadows, explore mode (walk and fly), site map.
- **Reviewed by:** by eye against the photos in `refs/`, day and night, desktop and phone, walking and the map. Codex: not run
  before publishing for lack of time; the next pass must start with it.
- **Frame:** 6.7 ms GPU at 2560x1600 on a loaded machine (a live flower scene in the same run: 7.4), 2.3 M triangles.
- **Left:** see `briefs/PROGRESS.md`.

## 2026-12-22: place folder
- **Changed:** places/saffron-fields/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the whole scene.

## 2026-12-16: on the map
- **Changed:** the place entry (pin, names, county) added to `src/places.js` in `6561234` ("Map: seas, islands, ages and zoom into each province; see-through text and buttons; the today/complete switch"); not `built`.
- **Reviewed by:** none
- **Left:** everything.

## 2026-12-15: placeholder (work in progress, not committed yet)
- **Changed:** the shared placeholder `src/scenes/saffron-fields.js` (a flat plane under the sky; file date 2026-12-15) and its loader in `src/view.js`; both untracked or uncommitted.
- **Reviewed by:** none
- **Left:** everything.

## 2026-12-15: brief
- **Changed:** the task brief written (`briefs/2026-12-15-task.md`): a saffron field at harvest near the city, mid-autumn soon after dawn; Crocus sativus at true size; low camera among the flowers; pickers far off; choose and log a real field; one state only. Never run: no build log, no reference photos, no shots.
- **Reviewed by:** none
- **Left:** everything.
