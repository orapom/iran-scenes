# FRONT, round 5 (started 16:07)
SHOTS: front-day5, front-night5, front-abbas5, front-abbas-night5.jpg. Photos opened: ab79, ab86, ab70, p01, p03, p04, p02, ho135, ho49. NOT opened: p06, p12, ho161-163, ab10.
WORKS
1 Al-Abbas (facade.js, abbas-tiles.js): Bab al-Hasan as a wide open arch before a lit hall, 3 bays, Bab al-Husayn, 5 bays, Bab Sahib al-Zaman with three lattice windows and latticed piers, 7 bays,
  Bab Musa al-Kazim; panels and spandrels change colour in turn as on ab79. Rooms, doors and halls instead of black holes. Dome recut (15.4 m across, curve measured on p03), patterned drum, band;
  minarets of the same detailed form as the Husayn ones, dark diamonds under a scroll band.
2 Night: gold bright at the foot of each part, darker at the edges and under the balconies; green galleries, tip lamps, a lamp string between the minarets; white hoods, green windows (p04);
  al-Abbas washed green (p03); roof units grey.
3 Solids: `userData.solids` (light boxes) and `userData.halls` of both fronts, wired in by PEOPLE. Tested on the walking grid: the middle of all 216 bays is blocked, all seven plaza gate halls free
  from the plaza to their middle. Only the grid was tested; nobody walked it by hand.
4 All sides: wall-line.js + shrine-wall.js run bays, band and cornice round both outlines, a gate at each of the map's 18 gate places, clock towers on both Qibla gates; roof-top.js: cooling units, ducts, skylights.
5 Gate vaults: src/lib/shrine/muqarnas.js, unchanged.
Codex 2 (main entrance): green letters on three signs only, their text read on several photos each (gate-sign.js; al-Hasan added to NOTES.md). VIEW z moved to 1 as PEOPLE asked.
ASSUMED: everything on the sides away from the plaza except gate places and the clock towers; the 5 bays between al-Husayn and Sahib al-Zaman; hall depth and back walls; which bays are rooms or
  doors; number and places of roof units and skylights; clock numerals as strokes; minaret radii of al-Abbas; Bab Musa al-Kazim's details.
LEFT OUT: signs of al-Husayn, Sahib al-Zaman and Musa al-Kazim (hidden or uncertain: empty frames); all bands (ornament); the minaret's square lettering.
STILL DIFFERENT
- Tiles repeat visibly close up, and the violet field and blue strips are darker and more even than ab79. The night bands are bluer than p04, the sky behind lighter.
- The letters use the visitor's system font, not the signs' calligraphy; the look varies by machine.
- The Abbas halls show doors where the real ones open into the court. No interiors behind the walls.
- Flying down through the front's thin roof lands in rooms: not tested.
FRAME: 7-61 ms at 2560x1600, machine load 40-210: the 6 ms budget is NOT confirmed. Triangles with shadows: 0.9-1.0 M in the opening view, up to 1.5 M when the shadows are redrawn. Measure when idle.
NOT CHECKED: phone by day (night seen, good); the four outer gates of the Abbas shrine at eye level; Bab al-Qibla of al-Abbas only from the air.
Two test points inside the thick piers of al-Hasan and Sahib al-Zaman count as free: they lie inside a closed hollow box, its faces are blocked.
Late fix (16:38): the bay counts of the Abbas front sat one stretch too far south; now 3, 5 and 7 as in NOTES.md, checked by numbers and in a shot. front-day5 and front-night5 are from just before it (they show the Husayn side only).
For CHANGELOG: "al-Abbas front, both outlines all round with every gate, clock towers, night lighting of both shrines, muqarnas vaults, solids, three confirmed signs".
building stopped 16:39, server on 8262 stopped, last build passes. Not committed, not published.
DONE
