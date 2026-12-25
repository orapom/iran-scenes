# Pass 25, handed over a third time (25 Dec 2026, about 11:10): go on here
**Published:** d76da7bb, 00161c20, and the third step eacf6dd4 "side iwans' back walls and gilt doors, sura 62 on the west face, sura 112 round its star" (looked at live, day and night). Facts NOTES.md P25-1 to P25-20; judges and readers `reviews/2026-12-25-pass25-*.md`; inventory rows 64, 193, 194 brought up to date (row 70 below).
**Wired and passed now:** west-jumua (two pieces, 5.3 m of plain navy between), iwan-ikhlas, iwan-muminun. The table of the second handover below is out of date for these.

**Drawings that wait (only in this worktree, held back by `.work/p25/stage.sh`):**
| drawing | state | next |
|---|---|---|
| south-112 (70) | read three times (read12, read13, read14). Left: «له» reads as «لم» (its he is a knot on the photos, eye is ours); the two dots of «يكن» lie in the bowl of the nun on three photos (os2282, 2381-4, 2022-1): the original's way | needs a nearer photo of that panel; then a new reader, then wire: 1.42 x 0.56 m, hall-wing.js, narrow bay, lower row (x 0.25 to 2.9, y 4.5 to 5.26, `wgWordN`), not mirrored, '#f0eee8' on '#2b2670' |
| south-109, -114 | the drawer found letters and dots missing: 109 the waw of verse 3's «ولا», dots of «تعبدون» and «أنتم»; 114 «من» in verses 4 and 6, dots of «في», «الجنة», «الخناس» | nearer photo; 109's true width about 1.96 m, not 2.24 |
| south-113, name-rahim | as before | owner's photo |

**Next construction:** gold of the iwan doors too even and yellow (judges); west face too dark at night against dh-west-dusk; tile without gloss or wear; west iwan's greeting (row 74) is flowers without words. Then the older list: glass (dark ground, few sharp points), green lamps' light at night, pier flowers too large, porch's stone veined grey-green, porch galleries' tile scale, wooden body in the west portico.
**To know:** never build while `.work/checks.sh` runs (it reads the same server: its first step then times out and the culling numbers are worthless). `arch()` ignores `pow` when the rise is more than 1.12 half breadths. Judging: `.work/p25/spots3.json`. Server and build were removed: `OUT=dist-alaeddin BUILD_EXTRA=alaeddin-hossein-shrine node tools/build.mjs alaeddin-hossein-shrine`, then `node tools/serve.mjs 8233 dist-alaeddin`.
**Before P25 complete:** as listed at the end of the second handover; PARTS.md rows of the two faces are done.

---
# Pass 25, handed over a second time (25 Dec 2026, about 09:50): go on here
**Published:** first step d76da7bb (mosque's doors, porch, porticos, tower); second step 00161c20 "calmer mirror vaults ..." (looked at live, console clean): mirror tuning, carpets' tone, plate-salam, pier-shafi, plate-doorway. Facts NOTES.md P25-1 to P25-17; judges `reviews/2026-12-25-pass25-*.md`; inventory rows 47, 64, 70, 138, 152, 176, 190, 193, 194 brought up to date.

**Drawings that wait (not in the public repo, only in this worktree; none is wired):**
| drawing | state | next |
|---|---|---|
| west-jumua (64) | reader read7 (`.work/p25/w/read7.log`) on `.work/p25/r5/W-*.png`: dhal of كذبوا melts into the alif (W-2 1150-1220), mim of السموات (W-4 990), mim of the second القوم (W-1 1290), tooth of الظالمين, last ya of يهدي (W-2 325-440) | look each up on the photo, mend in the .draw (edit script `.work/p25/west-jumua/m/edit.py`; NEVER run west-jumua-draw.py again), new pictures, new reader. Then side-band.js: west-jumua-left, width 10.679, in place of jumua-west-half (same position formula); west-jumua-right, width 1.828, middle at z = 8.906; plain ground between; the scalloped end is not built |
| iwan-ikhlas (193) | read8 on `.work/p25/r7/A*.png`: kaf of يكن reads as lam (A-4), dal of يلد stuck to لم and to the waw (A-3) | mend, new reader; hangs in the WEST iwan |
| iwan-muminun (194) | read8: no letter missing, no wrong dot; first mim a filled lump as on the film | decide with the photo; then EAST iwan, right medallion |
| south-109, -112, -114 (70) | drawn; log d70.log says where (hall-wing.js, wingFace: wgWordW, wgWordN; field widths 2.24 and 1.55 m); some strokes have no letter's name yet (gate 1) | name them or leave them out by the photo, check-texts, blind reader (`.work/p25/south-*/read-*.png`; 114 has none yet) |
| south-113 | only its left end is sure | plain ground stays; a near day photo is needed |
| name-rahim (47) | second reader could not read it | not shown; owner's photo or a new way |
`iwan-roundels.js` (discs for 193 and 194) is ready and not imported. To hang them: `put(ikhlas(...))`, `put(prayer(x + 1.32, 3.86, ...))` in side-iwan.js, build().

**Next construction, side iwans' back wall** (P25-13, P25-14): frame of the permission to the WEST iwan, left strip; ikhlas disc behind the frame's top edge, y about 2.4; basmala clouds on both strips of both iwans; a navy crosslet over the door's side in the west one where the east one has lobed medallions; bright turquoise tile, beaten gold door with blue enamels, gilt tympanum (sheets exist in door-wall.js, porticos.js `doorway`, portico-sheets.js). Files: `iwanBack` in tile-fields-inside.js, side-iwan.js.
**Then:** glass still too light and even (small gain only; more tuning of the same kind is not worth it: dark ground, few sharp points); green lamps' light at night lies on the ribs like paint; pier flowers too large and flat; porch's stone (veined grey-green, not cream); porch galleries' tile scale; wooden body in the west portico. Review's points 4 and 9 stand already; points 1 and 5 are the scores' own spots, not ours to change.

**Workers:** `zsh .work/p25/w.sh <name> <prompt> [tools]`, tmux p25-*, log `.work/p25/w/<name>.log`, ends with DONE. Drawer's brief `.work/p25/DRAWER.md`; reader's prompt pattern w/read7.txt; judge's w/jm3.txt. None is running. What a reader names is looked up on the photo first.
**Publishing while unread letters lie here:** `zsh .work/p25/stage.sh` makes `.work/p25/stage` without them; then `SRC=$PWD/.work/p25/stage zsh tools/work/publish-part.sh alaeddin-hossein-shrine "..."`. Take a drawing's name out of the list in stage.sh once it has passed.
**To know:** `unseen.js` is never edited by hand: `zsh .work/checks.sh` makes it anew, builds, tests culling, jumps, walk: takes about 13 minutes, run it in the background. Server `node tools/serve.mjs 8233 dist-alaeddin` (stopped). Shots `WAIT=4 node .work/v.mjs name "query" [h|m]`. Live against new: `.work/judge25.mjs` with `.work/p25/spots2.json` (skips pictures that exist: empty `.work/p25/j` first), `.work/p25/sheets.py`. Frame times `.work/pairlive.mjs`. No `timeout` on this Mac.
**Before P25 complete:** PARTS.md; sitemap.js and about if something new; `briefs/work-p25.csv` (begun); cost (`~/p/iran-scenes-work/experiment/cost.py`, one line in results.csv); clean-up; closing CHANGELOG entry. For the owner's list: one photo facing the three right bays of the amber niche (47:33, 5:55, 3:129), the front's outer right field («يا راحم»), the halls' south face, west wing, by day (113); and the earlier wishes below.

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
