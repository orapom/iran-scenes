16:57 round 6 PLAZA started
16:58 ribs calmer, one glow sprite per mast, floor drawn last, ornament cut out of it, palms lighter
17:08 building stopped at 17:04 (last code change); that build works: day, night and above shots without console errors; servers on 8263 and 8273 stopped. Files as they were: build/backup6/.
Shots: plaza-day6.jpg, plaza-night6.jpg; before: p6-day0.jpg, p6-night0.jpg.

CHANGED
1 Ribs at night: light strips 1.5 -> 1.0, paler green, fading with distance to 42 %, their glow dots less than half, gold parts a little darker. In the opening view the shrine front is now the
  brightest (FRONT brightened it in the same hour).
2 Cost: the floor is drawn after everything standing on it; the ornament's solid inside is drawn before the floor, so marble is worked out once there, not three times (ornament.js, inner());
  two glow sprites per mast (30 and 64 m) are now one of 40 m; the faint green air sprites over the palms are gone; night sprites are off by day; fewer pool terms and no ripple noise at night.
3 Palms by day lighter and greener (leaf colours, less shade inside the crown); their night light lowered so that they do not get brighter.

MEASURED, GPU ms at 2560x1600, least / median
  Start of the round:      night 5.69 / 6.09, day 5.26 / 5.83 (machine load 23)
  Last build, single runs: night 5.37 / 5.84, day 4.98 / 5.16 (load 143-156)
  Night, my files old against new, in turn, the rest the same (load 224-391):
    old 5.75/6.08, 5.64/9.70, 5.70/6.06, 5.97/7.63    new 5.37/6.12, 5.40/5.91, 5.61/6.82
  So about 0.3 ms less at night by the least times. The night median is AT the limit of 6, not safely under it: measure once on an idle machine.
  What the night adds: no single big thing. In the test at the start each glow layer cost about 0.2-0.3 ms, ornament 0.7, floor 0.7, palms 0.5, people 0.9 (not mine).

Phone at night looked at (p6-phone.jpg, last build): fine. NOT CHECKED: phone by day, explore mode, dawn and dusk (night sprites switch on at 1 % lamp light), the palms from the outer side at night.
An alpha-tested ornament was tried and dropped: stepped edges. Not committed, not published; places/ docs not updated.
DONE
