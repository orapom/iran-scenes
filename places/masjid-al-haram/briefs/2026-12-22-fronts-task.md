# Masjid al-Haram, refinement 4: the gallery fronts, their night light, the hotels (22 Dec 2026)

Read first: places/masjid-al-haram/briefs/2026-12-22-sections-common.md (rules, frame, building, looking, publishing: all of it
applies, except that every section is now BUILT and live: you refine existing part files), then
places/masjid-al-haram/reviews/2026-12-22-codex-2.md (the review you answer; realism 5.5/10, accuracy 7.5/10), README.md and
CHANGELOG.md of the place. The goal: your part reads as a photo. Compare before/after pairs beside the reference photos
(places/masjid-al-haram/refs, and find more; record each in SOURCES.md) and go on until the comparison holds.
Set view (1280x800, 2560x1600, phone 375x812, day and night) first, then the walking eye.
Your files, and only these: src/scenes/masjid-al-haram/ring.js, gallery.js, floodlights.js, ottoman.js, ottoman-parts.js, arcade-*.js, sacred-name.js, city.js, city/ (not rail-people.js)
New files for new things are welcome beside them (one thing per file, `meta` + `build`, at most ~400 lines). Keep every export
other files use. Other workers edit other parts in this same worktree at the same time: never touch their files, never run
git checkout/stash/reset/add. The session itself is changing the daylight (src/scenes/masjid-al-haram.js, plan.js, mats.js):
do not compensate for the present flat day light in your part.
Your port: 8322. Build folder: dist-mah-fronts. Notes: places/masjid-al-haram/notes/fronts.md. Log: places/masjid-al-haram/briefs/2026-12-22-fronts-progress.md.

## Do
1. Codex point 3: the expansion ring's openings look shallow and dark, with thin rows of people. In arcades-23-expansion-front
   they are deep: carved balcony fronts with a projecting fascia, recessed piers, two occupied tiers, a lit, deep circulation
   space behind. Build that relief and depth; the lower balcony must be visible as a tier.
2. Codex point 7: at night the bays are too alike. f01-327266: brighter gallery interiors, stronger green lantern light on the
   minarets' balconies (minarets.js is not yours: log NEEDS if it must change), light varying from bay to bay, floodlit
   marble reflected on the fronts, hotels lit unevenly.
3. Codex point 8: the hotel fronts are repeating window grids. city-08-west-hotels: projecting timber screens, recessed glazing,
   articulated corners. Real depth where the set view sees it; soften the contrast with distance (haze).
4. Check the roundels on the Ottoman arcade in the walking view: Codex saw flowers where arcades-03 shows the name of God
   (sacred-name.js draws it, white on red stone). Find out where the wrong ones are and fix them. No other text.
Cost: the set view may not get slower than now; report ms, triangles and calls before and after (city houses use 225k triangles,
the Ottoman arcade 360k: make room there).
