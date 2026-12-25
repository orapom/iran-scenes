# Handover, pass 24, second run (25 Dec 2026, 02:48 to the usage limit)
The run was cut by the usage limit, the pass is NOT complete. Live: bc244469 (third step; CHANGELOG has it). INVENTORY.csv is not yet set for this run: rows 175, 54, 192, 195, 73 are published.

## Finish first
1. **Look at the live page** of bc244469, day and night, console: not done.
2. **Mended letters, not live, in `.work/p24/mended/`** (moved out of `letters/`, where the live versions stand again). Copy back, have a fresh reader read them blind, then publish:
   - insan-west, insan-n2, zalzala-w2, zalzala-e2, sharh2 (with zalzala2-draw.py): mending finished; reading pictures `.work/p24/bandsB/read-*.png`. Open: the dots of «الرحيم» in both beginnings of sura 99 are on no photo.
   - infitar (sura 82), saff8 (61:8), mujadila11 (58:11): the mender was stopped in the middle, .draw and .js may not agree: compare before use. Faults: `.work/p24/MEND.md`, Part A. Earlier drawings: `.work/p24/plates2/old/`.
   - jumua-west-half (west face, 62:6 to 62:9): stopped in the middle too. Faults: MEND.md, Part C. Before this run: `.work/p24/jumua-west/bak/`.
3. **insan-wing** (row 67, sura 76 on the halls' east wing): drawer stopped at work; `letters/insan-wing.draw` and its scratch in `.work/p24/` are unfinished and wired nowhere (the .draw went into the repo with bc244469).
4. `.work/checks.sh` was stopped after its second build: run it whole; there is no result of this run for culling, jumps and walking.
5. Wiring: PLATES in hall-bays.js, saff8 at x 9.115, mujadila11 at x 13.425 (with their .far.js). West band: `westBand(ctx)` in sides.js.

## Decisions
- 58:11: the tile bears a waw before «بما» (os1740, 40 averaged frames), the edition none: we keep the edition's words.
- The permission sheet in the great iwan is 0.76 m broad (the photo suggests about 1.1): between pier and arch ours has no more room; the arch may stand wrong.
- The west band's right 39 %: 28 film frames averaged gave nothing new; it needs a near photo.
- Judges on the new paving and tubs: slabs too clean, too few pink worn ones and pale mortar repairs; thujas too neat; tubs without dust.

## Then
Rows not begun: 185, 136, 119, 42, 176, 177, 155, 138, 186, 79, 77, 146, 135, 174, 88, 103, 110, 111, 128. The two small frames by the gold door are blank. about.js does not yet name this run's texts.
End of pass: INVENTORY rows, work-p24.csv, about.js, frame times in README (chip's least, new against live by turns, load 14 to 27: opening 5.5 against 5.8, court 8.3 against 8.3, straight down 6.4 against 5.5, raised bed 9.0 against 9.7), a line in results.csv, scratch cleaned, the server on 8233 stopped (still running).
Tools: DRAWER.md; `.work/p24/pv/` (s.json, t.json, w.json with walk2.mjs; j.py makes blind judge sheets). Take the live `site/treasury/pictures.json` before touching it.
