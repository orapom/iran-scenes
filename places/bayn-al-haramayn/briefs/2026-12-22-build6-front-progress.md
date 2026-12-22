# FRONT, round 6 (16:57 to 17:09)
Files changed: front-tiles.js, plates.js, shrine-wall.js, dome.js (one export), roof.js (one function added), new roof-solids.js. gate-sign.js and the vine band's drawing not touched.
Copy of the scene's files as they were at the start: .work/bayn-al-haramayn/backup-build6-front (delete when published).
1 NIGHT, Husayn front (beside p04, and ho135 as seen last round): whiter and stronger wash on hoods, niches, stone, band and cornice, brightest under the cornice and at the foot; gold darker at the edges, lighter highlights.
  Mean brightness 0-255 in the opening view (95th percentile), first shot -> after:
    front wall 116 (179) -> 147 (225) | tile band 125 (205) -> 177 (225) | niche row 121 (176) -> 155 (229) | gold, with the sky round it 65 (162) -> 67 (172)
    for comparison: ribs at the right 62 (140) -> 52 (99), PLAZA's work | floor 114 -> 114. The front is now the brightest of the areas measured; the mast lamps were not measured.
  These materials light the Husayn shrine's other sides too. Day view looked at: no change seen.
2 EXPLORE, this scene's solids only:
  - the hollow strip behind both plaza fronts is shut on the walking grid (level sheets at 1.3 m), the gate halls stay open;
  - domes, minarets, and the domes and tents on the Abbas roof can no longer be stood on or walked through. Before, one landed on top of a dome.
  Test with keys, headless (F to land, F to take off): 32 places over both shrines: strips, halls, roofs, domes, minarets, one tent. All 32 land on free ground with 100 m2 or more to walk, and all take off again.
  Flying DOWN with Q through the roof, then F: 31 of the same places run before the stop, all good. Walking grid again: 7 of 7 halls open, 216 of 216 bays closed.
  No full "before" run: the first test was too slow and was stopped, so how often the old version trapped a visitor is not measured.
GPU at 2560x1600: night 5.66 ms median (min 5.37), day 5.32 (5.15), with PLAZA's changes in, machine load 370-390. Inside 6 ms.
LEFT
- A visitor on a roof cannot walk down, only fly off (F). The engine has no way to step off an edge; that is shared code.
- While still flying, one can sink through the thin roof and see the hollow inside; only landing is put right. A real cure needs the engine to know a roof over a hall.
NOT CHECKED: phone; the Husayn shrine's other sides at night; landing by touch; the rest of the Q test.
Shots: front-night6.jpg, front-day6.jpg. No console errors. Last build passes. Server on 8262 stopped. Not committed, not published.
DONE
