# After pass 26, first step: what the next pass finds
**Lightness (owner's first wish, never paid for with quality).** Files: `lean.js` + `lean-table.js`, `warm.js` + `warm-table.js` (both tables made by `make-lean.mjs <served build>`; run it again when materials change, then build), `idle.js`, `cull.js`, `unseen.js` (by `make-unseen.mjs`, about 45 min, no build meanwhile).
- Trap: plants' shadow sets stand at count 0 and fill in `onBeforeShadow`; plants that change their mesh with distance carry `userData.grades` and stay out of the unseen lists.
- Prove every step with `same-view.mjs` (shared, phone-light) at twelve spots, old build against new, day and night: it found what no other check did.
- Still heavy: textures 850 MB and buffers 230 MB (the shared worker's src/fit compresses; ask whether it lets far ones go before doing it here), court 430 draws (visitors 409k, pigeons 216k triangles), front 69 draws, minarets 38.
**Next construction:** tile gloss and wear, blank dado slabs in porch and iwan (the photo's are rose and veined), brick wall by the clock tower without its arches (mh-16), side porticos' frames, zarih's gold and cornice.

---
# After pass 25: what the next pass finds
Pass 25 is finished: d76da7bb, 00161c20, eacf6dd4, eb6e524f and the closing records. Facts NOTES.md P25-1 to P25-23; judges and readers `reviews/2026-12-25-pass25-*.md`.

**Drawings no reader has passed (only in this worktree's `letters/`, held back by `.work/p25/stage.sh`; none is wired):**
| drawing | state | next |
|---|---|---|
| south-112 (inventory 70) | read three times; left: «له» reads as «لم»; the two dots of «يكن» lie in the bowl of the nun on three photos (the original's way) | a nearer photo of that panel, new reader; then 1.42 x 0.56 m, hall-wing.js, narrow bay, lower row (x 0.25 to 2.9, y 4.5 to 5.26, `wgWordN`), not mirrored, '#f0eee8' on '#2b2670' |
| south-109, -114 | letters and dots missing: 109 the waw of verse 3's «ولا», dots of «تعبدون», «أنتم»; 114 «من» in verses 4 and 6, dots of «في», «الجنة», «الخناس» | nearer photo; 109's true width about 1.96 m, not 2.24 |
| south-113 | only its left end is sure | a near day photo |
| name-rahim (47) | the second reader could not read it | owner's photo |

**For the owner, one photo each, straight on and near:** the halls' south face, west wing, by day; the west face's long band toward the minaret; the three right bays of the great hall's amber niche (47:33, 5:55, 3:129); the front's outer right field («يا راحم»); the left end of the turquoise band after «وموسى» (great hall, east wall).

**Next construction, most visible first:** tile without gloss, joints or wear (every judge, day and night); mirror work too light and even (more tuning of the same kind is not worth it: dark ground, few sharp points); muqarnas of minarets and long walls; green lamps' light at night lies on the tomb's ribs like paint; pier flowers too large; porch's stone veined grey-green, not cream; porch galleries' tile scale; wooden body in the west portico; west iwan's greeting (row 74) is flowers without words; flat light in mosque and north hall (no photos).
**To know:** never build while `.work/checks.sh` runs (13 minutes, makes `unseen.js`, needs the server on 8233). `unseen.js` is never edited by hand. `arch()` ignores `pow` when the rise is more than 1.12 half breadths. Ground light by night: `night-pools.js`, one baked picture for court and side strips. Judging: `.work/judge25.mjs` + `.work/p25/sheets.py`, spots `.work/p25/spots4.json`. Workers: `.work/p25/w.sh`.

---
# After pass 24: what the next pass finds
Pass 24 is finished (07a2db5a, 3f06f4ed, bc244469, e89bbce2, d820135a and the closing publish). State of every piece of writing: ../dig/texts/INVENTORY.csv (right, part, wrong, open); facts: NOTES.md P24-40 to P24-64.

Open texts, most visible first:
- West face: right half of the long band (basmala to 62:5); drawn whole in `letters/jumua-west.draw`, but its right half is by order only: not shown. The mended «والله» and «بالظالمين» are in `jumua-west-half.draw` alone.
- Panels under the west band and over the halls' windows (dark blue fields): never read.
- Great hall, south side: 47:33 (one word under glare), 5:55, 57:28; three piers; most medallions; last plate of each side of the glazed wall.
- Mosque, upright panel beside the mihrab (inventory 119): the picture used so far misled; os1579 and os1952 are sharper, notes in `.work/p24/119/`.
- Zarih: four small gold plates of the door, west side, plates of the east and north sides; its half-verses are still in a typeface.
- Four discs (inventory 50, 51, 101, 191): quiet leaves.

Do not run `insan-wing-draw.py` or `pier-near-draw.py`: the .draw files were mended by hand after them. Pack: insan-wing 0:15500, 10.23 x 0.66 m.
`unseen.js`: made again by `make-unseen.mjs` whenever a mesh or a text comes or goes; letters go by their text id.

Judges besides the texts: flat white lamps and grey fan, coarse mirror triangles from afar, the zarih's lock a plain block.

For the owner, one photo each, straight on and near: the left end of the turquoise band after «وموسى» (great hall, east wall); the west face's long band toward the minaret; the plate 47:33 in the great hall.
