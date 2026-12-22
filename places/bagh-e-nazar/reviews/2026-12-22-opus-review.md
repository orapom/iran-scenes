# Independent review, 22 December 2026 (Opus)

First version, both states. Judged on 17 pictures of my own beside the photos and prints, the code, and two short walks. No scene code was changed.
Day pictures were taken at 10:30 on 22 December; the photos are from 3 September, so fruit and light differ for good reasons and are not counted.

## Scores
| View | Beside | /10 | In a word |
|---|---|---|---|
| Opening view | commons-28, -30 | 7 | right composition, pool, pair of cypresses, ridge in the gap; slabs twice too big, crowns too loose |
| Star pool | commons-03 | 7.5 | shape, coping, tiles, basin and murky water are right |
| Avenue | commons-02, -45 | 7 | rows and pink edge right; oranges too even, trunks too bare; the tall pine wood of -45 is thin |
| Path by the building | commons-04 | 6.5 | fan pattern right, scale wrong |
| Statue and its pool | shapur-1, -2 | 6.5 | frame, plinth, water, rocks good; hair, face and painted wall weak |
| Lawn | commons-20 | 6 | layout right; flat green ground, few tufts, huge leaves at the eye |
| 1891 avenue | kitlv-81839 | 7.5 | platform, stones, white door, meeting crowns: the print is recognisable |
| 1891 mansion | kitlv-81838 | 5 | the front is well measured, but from the print's distance it cannot be seen |
| Night | no photo | 7 | believable; beds and bark too evenly lit |
| Phone | commons-28 | 7 | reads well; much empty paving below |
| From the air | osm/rot.jpg | 4.5 | plan right, trees far too small and open |
| Site map | NOTES, plan | 8.5 | agrees with the plan table; north, streets and cistern right |

## Findings, worst first
1. **The mansion is hidden from the print's own spot** (kitlv-81838). The skyline fit below puts the camera about 49 m from the front. From x 41.5, z 65 in the scene
   a bakraei tree and pomegranates cover nearly all of the house; in the print a path runs straight to the door and the whole middle of the front is seen between palm trunks.
   Fix: `layout.js` HOUSE_PATH: end with a straight run, `[[4.6, 62], [30, 60], [44, 63], [45, 112]]`. `planting.js` oldTrees(): `front()` reaches only 34 m; make it 52 m
   and |x - 45| < 17, and keep pomegranates 4 m off the path (now 2.4) from z 62 to 112. Move one orange branch to the camera spot as the print's upper frame. Add a site-map goto there: `[44, 65]`.
2. **All slabs are twice too big** (commons-30, -04, -02; NOTES: 0.5 m). In the pictures the joints stand about 0.9-1 m apart, and each pink tint covers only a
   quarter of a drawn slab. Cause: `paving.js` slabs() colours by `floor(vUv2 * 2.0)` (0.5 m) but the picture `t` is drawn once per metre: its repeat is never set.
   Fix: in slabs(), after `slab(pat)`, `t.repeat.set(2, 2)`. Then look again at joint darkness: the photo's joints are paler than the scene's near-black lines (alpha .75 → about .45 in `tex.js`).
3. **From the air the garden is a lawn with bushes, not a closed wood** (rot.jpg). The aerial shows crowns touching nearly everywhere; the scene shows grass over more than half the plots.
   Fix: `planting.js` today: scale plot trees (not the avenue rows) by about 1.35, broadleaf and pine by 1.25; `orange.js` levels 2 and 3: raise the leaf counts (1050 → 1500, 210 → 320) and
   the filling from 0.57 w to 0.72 w. Compare green cover with rot.jpg: aim for 80 % or more outside the known clearings. Measure the frame time again.
4. **Orange crowns: a black ball inside a cloud of loose leaves** (commons-28, right-hand tree). The photo's crown is dense to a clear edge with leaves in tufts. In the opening view the dark filling
   shows as a smooth shape, and single leaves float outside it. Fix: `orange.js` near level: `open` 0.42 → 0.25, filling colour about twice as light with noise, 12600 → about 16000 leaves for the two
   framing trees only; `leaf.js` puffs(): limit `deep` to 0.9-1.02.
5. **Leaves as big as a hand at the eye** (commons-20). Standing on the lawn or by a tree, six-cornered blades fill a third of the picture. Fix: `context.js` leaf material: fade out (discard) leaves nearer
   than 0.7 m to the camera; keep plot crowns' lowest leaves above 1.7 m within 1.5 m of a path.
6. **The bays of the mansion's right side** (kitlv-81838). The arched bay there has its point at about px 880, not 867, and is cut by a palm: it is about 1.6 m wide, not 0.94. The blinds of
   five of the upper windows are pale grey-brown mats; the scene's windows are all nearly black. Counted: eight upper windows certain; the ninth (px 918-952) is behind palms and
   is a guess by symmetry. The great arch's point is at about 3.8 m, the scene's at 3.55. Fix: `mansion.js`: arch `[-6.5, 1.62, 2.2, 3.55, dk]` with its hole; window backs `#4a3a29` → about `#85796a` for the five on the left and
   middle; great arch top 3.55 → 3.8 (keep it under the band at 4.12); say in NOTES that the ninth is inferred.
7. **Statue: hair and face** (shapur-2). The photo has two round masses of tight curls beside a clear bearded face; the scene has smooth drooping lobes like a jester's cap, and hardly any eyes or mouth. The globe on the crown
   is ribbed in the photo. Fix: `statue-form.js`: each side a ball about 0.30 m across at ear height, covered by 25-30 small balls of 0.05 m; deeper eye sockets, brow and moustache; 16 shallow ribs on the globe.
8. **Painted wall** (shapur-1). The photo has a big seated stone figure at the left, a wide cobble hill, thick columns and a pale relief of horse and riders on black. The scene has thin columns, no figure, an
   empty dark panel. README admits it, but the panel looks broken. Fix: `mural.js`: columns three times as thick; a rough pale rider-and-horse silhouette in the panel; a simple figure at the left.
9. **Cypresses too wide and feathery** (commons-28, -30). Photo: width about a third of the height, ragged but solid. Scene: nearly half, with long side plumes and a dark pole in the middle.
   Fix: `cypress.js` kinds 501 and 517: `w` 2.35 → 1.8 and 2.1 → 1.6, `rag` about 0.65; filling 0.46 → 0.6 and lighter.
10. **Lawn flat** (commons-20). The photo's grass is thick, bright and uneven with worn earth; the scene's is smooth dark olive with a few blades. Fix: `grass.js`: three times the tufts within 8 m, patches of
    dry earth of 1-3 m, more yellow in the sun.
11. **Texts slightly stronger than their sources.** README's opening gives founder and year as plain fact, while NOTES lists a deed of 1207 AH and a traveller's hearsay of about 1800 against them. Add "by most accounts" / «بنا بر
    بیشتر روایت‌ها»; the same in `places.js` (`iran.fa`, `iran.en`). README says two crossing avenues, `places.js` "four avenues" / «چهارخیابانی»: say «با دو خیابان چلیپایی». «برچیده» of a building sounds like a shop
    closed down: «ویران‌شده» in `sitemap.js` (mansion, cistern) and NOTES' "front street Hafez" should be Bagh-e Nazar Street.
12. **The map shows the 1891 mansion as a solid house in today's state**, though it is labelled as pulled down. Fix: `sitemap.js`: draw it as an outline or show it only when the state is `complete`, if the shared map allows; otherwise ask the coordinator.

Small: visitors may stand right in front of the lens after a jump on the avenue (both states); oranges cut into by neighbours look bitten; in the night view the beds glow evenly.

## Checked and in order
No living person's name in the garden's texts (street names are OpenStreetMap's). Nothing is mixed up with the Shiraz garden; every text keeps them apart. The Persian is otherwise natural and correct. The cistern
is rightly left out of 1891. Console clean in every run. Walks: the avenue to the pool, the street gate and the building path, and in 1891 the way to the mansion and the far avenue; no trap found. The statue pool's rim stops you, as it should.
GPU least / median in my runs: opening 5.6 / 7.2 ms, 1891 5.2 / 5.4, night 6.0 / 6.6, phone 1.9 / 2.2 (busy machine): there is little room for findings 3 and 4, so measure.

## What must not change
The set camera and its composition; the star pool's shape, coping and water; the plan (`layout.js` paths and pool); the ridge from elevation data; the 1891 crossing with its white stones and white door; the mansion's
width, height, hut, eave and window rhythm; the statue's frame and plinth; the honest notes on what is inferred.

## The ridge behind the mansion
Method: Terrarium tiles, zoom 11, skyline from the garden every 0.25 degrees with earth curvature; the print's skyline read at 21 points; then a search over every bearing (0-360) and lens length for the best fit.
The scene's own coarser DEM gives the same shape (peak 7.99 degrees at 228, against 8.12).

| Toward | Skyline, 40 degrees wide | Best fit to the print |
|---|---|---|
| 232 (south-west) | long even ridge 7.0-7.8 degrees, 7.6-8 km off, one low peak of 8.1 at bearing 228, falling to 5.7 at 252 | camera toward 228.5, average error **4.4 px** of 1280, horizon at y 776 |
| 52 (north-east) | highest (7.3) at the left, 34, then sinking to about 6.3 and level; no single peak near the middle; 10.6-11.4 km off | 10.8 px at best (bearing 38), 10.2 px (73), both only with a much longer lens |

**South-west fits, clearly.** It is the best of all bearings, not only of the two; the low peak right of the picture's middle, the small steps left of it and the long fall to the right all agree, and lens, distance (about 49 m) and eye height come out
sensible. The brief's "a few degrees high" is too low: the print's ridge stands about 8 degrees up. So the photographer looked south-west and the front faces north-east, as built: the house at the bottom of the garden.
How sure: about 95 % for the direction. The place along that line is less sure (about 85 %): a house at the entrance photographed from the street side would show the same ridge, but the palms, pomegranates and path before the front
speak for a garden side. The match also supports that the print was taken at Kazerun, in or very near this garden; it cannot by itself prove which garden. NOTES may raise the mansion's place from D to C, with this reason.

VERDICT: fix first (findings 1 and 2; both are small); the rest can follow after publishing.
