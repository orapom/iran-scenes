# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 1.9 to 0.49 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-22: pass 5, part B6-B8, dry light earth, the land round the field, a readable night, 6 ms
- **Changed:** soil: dry, light and matt, the clods the same warm brown as the ground with paler tops, rounder and crumbly instead of faceted. Clothes: the bright specks along
  the outlines gone, the flower prints much smaller and quieter. Middle distance: earth banks of uneven width and height with heaps thrown up on them, plot edges no longer ruled, rows thick and thin
  in the far plots, deeper violet there; dry grass, low scrub and weeds on banks and verges, stubble and short green in rows on the neighbouring plots (`scrub.js`); eleven more pickers
  far off; the track beside the field with real ruts, a crown and verges. The walk now reaches the stubble field beside the track, `built` on the map with a `goto`. Night: neutral
  moonlight, pale rims on petals, lighter earth, rows readable far out, the leaf strip no longer black. Speed: earth, land and far plants use the plain matt light model, and fewer triangles.
- **Reviewed by:** by eye against refs 01, 08-10, 12, 14, 19; it follows the check of B1-B5 (C1 to C4 in the brief) and points 7 and 8 of `reviews/2026-12-22-opus.md`. No outside review of this version yet.
- **Frame:** GPU 6.02, 5.99 and 5.95 ms least; the live version, in short bursts in turn with it, 7.14, 7.18 and 7.21. Median 7.1-9.9 against 8.7-11.9 (busy machine). 1.8 M triangles (was 2.2).
- **Left:** orchard without trees, green plot and pond not right on foot (still "not built"); a small step in tone where the fine soil ends, 28 m off, outside the field; the picking hand pinches nothing.

## 2026-12-22: pass 5, part B1-B5, broken tilth, closed rows with leaves, deeper violet, one bag, real work clothes
- **Changed:** soil: real clods of 2 to 10 cm, angular, half sunk, packed between the rows with crumbs in the gaps (`tilth.js`), on a rougher ground
  whose dune-like swells are flattened; crust with cracks only here and there; more straw. Rows: nearly closed ribbons of clumps with a few breaks, little sideways scatter;
  upright dark green leaves, 20 to 60 blades, in and round about half of the clumps. Flowers: deeper blue-violet, each clump its own hue, dark inside the clump, about a third buds and
  half open. The sack made again as one slumped bag with a sagging, rolled mouth, crumpled cloth and its empty bottom behind. Pickers' clothes (`clothes.js`): looser cloth
  with folds, a checked shirt with flowered trousers, a striped jumper, a flowered tunic, a quilted coat, earth on knees, cuffs, seat and shoes; knees closer together. By night
  the petals are greyer. The scene is drawn front to back, so hidden soil costs nothing.
- **Reviewed by:** by eye against refs 04, 08-10, 12-14, 19; it follows points 1 to 6 of `reviews/2026-12-22-opus.md` (5 only for the middle ground). No outside review of this version yet.
- **Frame:** GPU 7.25 and 7.31 ms least; the live version, in short bursts in turn with it, 7.33 and 7.50; at the median new is 0.3 ms higher (11.2 and 12.2 against 10.8 and 11.9, very busy machine). 2.2 M triangles (was 2.0).
- **Left:** B6 to B8: middle distance and tracks on foot, night (the leaf strip is still a dark band, the field murky), 6 ms.

## 2026-12-22: pass 5, part A, real picking poses, a working group near the eye, living clumps and softer petals
- **Changed:** pickers: six instead of five, squatting deep, squatting with a hand on the bucket's rim, kneeling or bent over soft knees
  (`pick-poses.js`), each with one hand in a clump of flowers at the edge of what is picked, facing along the row; a printed headscarf and the back of
  the tunic cut on the bent body (`headscarf.js`, `tunic-tail.js`), a wound head cloth. A woman with her bucket and the sack now stand 5-7 m from the eye, inside
  the phone's frame too, right of the view down the rows. The sack made again: white woven cloth standing slumped, its mouth turned back in a cuff. Planting: clumps of 5-15
  flowers from one foot at uneven distances, each of its own age, shape and lean, with buds and spent flowers among them, thinning out at the ends of a run. Petals:
  every tepal its own wavy rim, fine threads and veins, darker throat, pale edge lit through, no gloss. By night the shade of the absent pickers is gone too.
- **Reviewed by:** by eye against refs 04, 08-12, 14, 16, 19; it follows findings 1, 3, 4 and 7 of `reviews/2026-12-22-codex-3.md`. Codex has not seen this version.
- **Frame:** GPU 7.23 ms least, 8.05 median; the live version, in short bursts in turn with it, 7.35 and 8.26 (very busy machine). 2.0 M triangles.
- **Left:** part B of `briefs/2026-12-22-pass-5.md`: middle distance, on foot round the field, night, 6 ms; checked and striped clothes; the picking hand pinches nothing yet.

## 2026-12-22: pass 4, crumbly earth, shade at the foot of things, a real jacket
- **Changed:** soil: fewer loose stones, angular, more than half buried, in the soil's own colour; grains and crumbs in the ground itself; fine cracks only where a
  crust has dried. A soft contact shade under clumps, pickers, buckets, sack and jacket, drawn out away from the sun or moon (`contact.js`), out to 24 m. The
  jacket made again: faded blue quilted cloth with sleeves, collar and folds, in place of the dark heap.
- **Reviewed by:** by eye against refs 04, 14, 19; it follows findings 2, 5 and 7 of `reviews/2026-12-22-codex-3.md`. Codex has not seen this version.
- **Frame:** GPU 7.4-7.5 ms least; the live version in turn with it 7.4 (very busy machine). 2.0 M triangles (was 2.1).
- **Left:** the other findings of that review: petals, picking poses, planting pattern, middle distance, a working group nearer on the phone, depth at night.

## 2026-12-22: pass 3, part B, living petals, a sack, the neighbours' land
- **Changed:** petals: obovate, widest past the middle, round-ended, curved with the cup instead of folded down the middle, uneven veins, pinker violet against the
  sun. Soil near the eye lighter and warmer; clods fewer, uneven in size and number, two shapes. A white sack half full of flowers and a dark jacket by
  the pickers (`sack.js`, `jacket.js`, `heap.js`). The site map's plots, tracks, railway and pond painted on the land at their places (`around.js`) in place of the invented
  strips, low banks round the nearest. While walking, only the plants round the visitor are laid out again at each step, the far ones every 2.4 m.
- **Reviewed by:** by eye against refs 14, 16, 04, 08, 09; then Codex, `reviews/2026-12-22-codex-3.md` (realism 5, accuracy 6).
- **Frame:** GPU 7.3-7.6 ms least; the live version in turn with it 7.2-7.6 (very busy machine). 2.1 M triangles (was 2.2). Laying out the plants: 6 ms median, was 17-19.
- **Left:** GPU 6 ms not reached; neighbours not right on foot, still "not built" on the map; the jacket up close; squatting pickers (waiting for the shared pose).

## 2026-12-22: pass 3, part A, a half-picked field and real clods
- **Changed:** part of the field is already picked: along each row the pickers have come from the far end, behind them stand only leaf tufts
  (`leaves.js`) with a few missed flowers; some other plots are picked too, near and in the far paint (`plan.js`, `rows.js`, `hills.js`). Rows in flower are dense
  runs with bare gaps, with uneven leaves between. The pickers and buckets moved to that border, the nearest from 10 to 8 m. Soil: no cracks, ripples or
  sheen; rounded-angular porous clods of all sizes, half buried, thickest between the rows; the earth banks near the eye are the same earth and clods.
  The work that follows the eye is back in `update()`, which now gets the visitor's camera; `scene.onBeforeRender` is no longer used.
- **Reviewed by:** by eye against refs 01, 03, 09, 13, 14, 16, 19; it follows `reviews/2026-12-22-codex-2.md`. Codex has not seen this version.
  Day and night on desktop, walking, flying and back to the set view; phone by day and night; no console errors.
- **Frame:** GPU 6.8-7.0 ms least, 7.7-9.1 median; the live version in turn with it 6.7-7.0 and 7.7-8.8 (busy machine). 2.2 M triangles.
- **Left:** part B of `briefs/2026-12-22-pass-3.md`: petals, sack and jacket, surroundings, speed; squatting pickers (waiting for the shared pose).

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
