# Handover, pass 24, first run (25 Dec 2026, 01:05 to 02:50)
Read TASK.md, this, then open the pictures named here yourself. The texts only. What was done, by row of the texts' list: CHANGELOG (two steps), INVENTORY.csv (39 rows set anew; LIST.md is older than that).

## Live
07a2db5a: rows 83, 71, 72, 68, 61 to 63, 28, 21, 23, 30, 10, 43, 7, 19, 26, 154, 80, 81, 84, 131, 132, 151, 52, 53, 96, 97, 90, 171, 196, 95, 156 and in part 143, 160, 100, 150. Second step (39:9): hash in PROGRESS.md.
Judged by two blind judges before and after: `reviews/2026-12-25-pass24-judges.md`. Blind readings: `reviews/2026-12-25-pass24-read-back.md`.

## Drawn, not shown: finish these first
1. **West face, long band (64)**: `letters/jumua-west-half.draw` (62:6 to 62:9 «آمنوا», units 0 to 12060, 8.592 x 0.7124 m); placed by `westBand()` in side-band.js, which sides.js must call again (`longBand(ctx), westBand(ctx), panels(ctx)`). Last blind reading found, in units (x = piece's left edge + px / 0.54; pieces w1 9600, w2 7200, w3 4800, w4 2400, w5 0; y = px / 0.54 - 20): «بما» 62:7 (w2 290,460) still not readable; a surplus tooth and dal across the lam-alif (w2 490,320); mim of «الموت» (w2 1072,385) and of «أنكم» (w1 463,445) not joined; nun of «بالظالمين» (w3 935,150); «منه» without heh (w4 1165,385); qaf of «قل» without dots, two surplus dots by the zah (w3 775,450; 922,383). Then a new reader, then show it. The right 39 % (`jumua-west`) is not fit to show: another method or a sharper picture.
2. **61:8** (`letters/saff8.js`, x 9.115 in PLATES of hall-bays.js, field 3.0969 x 0.465): one surplus tall stroke on the waw of «يريدون»; part of the Persian line not readable.
3. **58:11** (`letters/mujadila11.js`, x 13.425): the drawer sees «والله وبما» on os1740 and 36 film frames; the edition has one waw. Look at os1740 yourself before anything; «خبير» broken in the middle, one dot missing on «أوتوا», a stray waw between «درجات» and «والله». Not shown until settled.
4. **«إذا» in sura 82** (`infitar`): the last reader takes the dhal, joined to the alif, for a nun (three times). On hanging-hall-mehr-006-34 look how the original has it. Mim of «عليهم» heh torn in zarih north (`insan-n2`, read-6 460,445 and 1319,298 of 02:00).
5. After mending, not read again: `zalzala-w2`, `-e2`, `sharh2`, `insan-n2`, `insan-west`, `infitar` (last two letters). One fresh reader for all.

## Not begun
Rows 185, 73, 175, 136, 192, 195, 54, 119, 42 (nearer «قاهر» than «قهار»: C), 176, 177, 155, 138, 186, 79, 77, 146, 135, 174, 88, 103, 110, 111, 128, then visible 3. Also 67 (halls, south face, east wing: still set type beside the drawn band): the most visible one left.
Judges' standing complaints: strokes flat and even, no glaze (a look of the shared inscription(): `deep`, `worn`); the iwan band's strokes thinner than the original's; the chamber's names faint from the floor; the zarih's enamel dark.
To look at in the scene, not yet done: the star signs in the outermost lower arches (row 171: size and depth are estimates), the standing screens' stars near by, 156; the lamp before the men's sign (97).

## Decisions and why
- Ground of the minarets' bands #1e1a5a: only os1801 is neutral in colour.
- No entrance sign on the right outer pier: 3624-2 (March 2026) shows none.
- East end wall of the great hall keeps sura 87 (NOTES, 699). Under «الله» in its left lobe one or two words are not read: nothing drawn.
- 62:9: «آمنوا» stands at the end of the west face, not on the wing; until the west band hangs there one word is missing at the corner.
- `lines()` of light/paint.js loses parts of letters: use `nameLines()` of medallions.js.

## What failed
Following a coloured edge on a video still (kalima): lumpy; strokes read off with their breadths were better. Setting 39 % of the west band by order: crowded, not in the original's arrangement.

## Tools (.work/p24)
`build.sh`; `pick.mjs out.json rows...` (the list's cameras), `walk2.mjs shots.json outdir [night]` with BASE=http://localhost:8233/ (without BASE: the live page); `q/show.py file.draw x0 x1 out.png scale`; `judge2.py`; `DRAWER.md` (brief for drawers). Server: `node tools/serve.mjs 8233 dist-alaeddin`. There is no `timeout` command here. After a run with load over 60 the browser may give black pictures: take them again.
Checks (`.work/checks.sh`, 40 minutes under load) ran on the state before chamber names, canopy, shields and screens: rooms 0 px as before, 85 jumps, every room reached but the known step of the observatory. Run them once more before the pass is closed; frame times not measured in this pass.

## Pictures to look at again
dig/else/full/west-face-flat-rep05.jpg; places/…/refs west-face-commons-2026; dig/hand/stills/crop-hall-*; os1740, os1741, os2129 (plates); refs/flat/halls-insan-c2017-4.png (67); dig/else/full/hanging-hall-mehr-006-34.jpg; dig/eitaa/full/2381-5.jpg.

## For the end of the pass
TASK.md, "Finishing a pass"; work-p24.csv; treasury (the bands of make.js still show the old `buruj.js` and `jumua.js`: change them to `buruj2`, 17.48 x 0.758 m, and `jumua9`, 10.669 x 0.66 m, take new pictures, then delete the old packs and foot.js, foot.far.js, insan-north.js, which only the treasury or nobody uses); one line in the experiment's results.csv: before this run 3.9 (pass 23, whole), this run 7.7 for the main worker, drawers and readers on top; the largest context 700,000: the handover came far too late, because nine drawers' reports arrive in the main conversation. Next time: at most four drawers a run.
