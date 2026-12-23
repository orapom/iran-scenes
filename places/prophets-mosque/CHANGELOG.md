# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-23: the old hall inside, close to (stage M4, A)
- **Changed:** the Ottoman hall is built anew from the photos (`p2-raw01`-`08`, `p2-ott02`-`04`, `p2-muw01`-`06`; NOTES "The old hall inside"). Columns with gilded reeds and leafed capitals, panelled marble casings in the Rawdah and
  before the chamber; painted vaults with bouquets and cartouches; brass tie beams with strip lights, chandeliers, lanterns, fans; the qibla wall's courses, windows and book cases; the mihrabs, the minbar and the two platforms; the Rawdah's
  gates and rails; carpets by rows. The chamber's screen from outside only: nothing within is shown or guessed.
- **Put right:** bare outside stone in the aisles and at the feet of two minarets; the qibla tiles, hidden behind the south front's stone since stage M3b; the flat ceiling of the eastern aisle; the bare rooms north and west of the chamber.
- **New:** 78 worshippers, 23 of them walking on ways tried out beforehand. No text is drawn: every band, board, plate and roundel that carries one is a plain ground in its true place and size (NOTES "Texts in the old hall" lists them for the lettering to come).
- **Done differently:** every tile, dome, carpet and brass sheet is painted in code in small steps once a visitor is within 28 m of the hall: about 70 MB of textures with mipmaps, nothing before that.
- **Speed:** the first version was 2-5 ms slower than the one before. Mended: pierced work has a material of its own (one `discard` had kept the graphics card from skipping hidden surfaces everywhere); from 5 m inside, the courts' marble draws no mirror
  picture and the domes on the roof are left out. Seen through a gate from there the marble is plainer.
- **Measured** (GPU least at 2560x1600, frames of both versions by turns, on a busy machine, so only the comparison counts; before -> now, two runs): down the qibla aisle 6.97 -> 7.20 and 8.02 -> 8.35 ms, across the hall 8.32 -> 7.79 and 7.05 -> 7.45, in the
  Rawdah 7.01 -> 7.03 and 8.32 -> 7.75, from the air 5.09 -> 4.95 and 6.47 -> 7.22, opening view 8.61 -> 8.19 and 7.58 -> 10.42 (its calls and triangles are the same). The slowest tenth of frames in the hall is up to 1.7 ms worse. Superseded by the entry below. First picture, nine in turn: least 0.86 s (0.78), median 1.00 (1.23).
- **Put right before publishing** (looked at by the pass's coordinator): from the hall's northern edge and from the inner court it was 2.5 ms slower than the version before. Now the nearest copies are drawn first, columns, capitals, arches, vaults and chandeliers have a third, light form from
  22-26 m on, and the courts' mirror picture is left out as soon as a visitor in the hall has the court behind them. By turns with the live version, least: across the hall 5.88 ms (live 6.53), Rawdah 5.41 (5.89), aisle before the chamber 6.58 (6.67); from the inner court towards the hall 8.69 (7.30), still slower.
  The gilded scrolls on the green and red grounds of the court's white arches, Bab as-Salam and the Saudi gates looked like writing: plain now (`surface.js`).
- **After the measurements** the texts first drawn in a computer hand were taken out again (owner's rule of the same day); only painted sheets changed, no geometry or shader.
- **Checked:** pictures day, night and phone beside the version before and the photos, console clean; both opening views and the state about 1910 look as before (same calls and triangles). Every free place in the hall can be reached on foot, except the closed insides
  of the minarets' feet; the worshippers moved for 40 minutes without touching anything solid. All ground places on the map were tried: court gate 324 and the red front do not stand quite free (explore mode moves the visitor); the four small mosques have a floor of their own.
- **Reviewed by:** the builder's own look only; an independent review and scores are due.
- **Left:** the guesses in NOTES (side walls, north-eastern columns, the exact bay of each lamp); the vault under the White Dome is flattened; one drawing for three mihrabs; green medallions on the screen left out; all texts (brief 7). Stage B (the two open courts).
- **The shared library lacks:** for people, a light for indoors (the sun lights them under a roof; helped here with a fill light by night) and a list of things to avoid for walkers (done in `medina/strollers.js`).

## 2026-12-23: domes, walls and red buildings measured again
- The lean of the satellite picture is 0.60 m a metre, not 0.49, so what had been placed with it was checked on three sources (satellite picture, drone photo `air04`, OpenStreetMap). NOTES "The Saudi walls, domes and lamps".
- **East wall of the Saudi mosque**: straight now, up to 4.4 m further west; its gate houses in one line. Before it bent by 3.4 m from north to south.
- **Sliding domes**: 1.2-1.4 m further south, the northern three evenly spaced; the columns between them follow. **Umbrellas** 1.4 m west, onto the lamp columns' lines. **Red buildings** 0.9 m west. The deep recesses in the west 0.8 m. The building site east of the courts with the same lean.
- Found: the satellite picture is itself bent by 1-2 m.
- Checked: visitors walked an hour without touching anything; 229 of 232 places on the map reached at once, the other three within 0.5 m; day, night, desktop, phone, no errors; GPU least 5.86 ms (live 5.75), Al-Baqi 5.58 (5.61). Looked at by the builder of this pass only; an independent score is due.
- Left: the two open courts of the first enlargement may be 48 x 36 m where air04 shows about 52 x 36.5; the inside of the old hall (brief 6).

## 2026-12-23: the old mosque and the minarets in their true places, real gate houses, speed (stage M3b, points 3, 4, 6, 7)
- **Changed, places:** the old mosque with its domes, two minarets, inside, doors, map and the state about 1910 stands 2.9 m further west and 1.4 m further north; the eight Saudi minarets 3-6 m further west (NOTES, "The old block").
  Its south front has its 21 arches (it had 25 bays and was 8 m too long), the door in the middle one, a portico 7.8 m deep; the east wall runs at its real slant; doors 2 and 3 at their places in the west wall.
- **Changed, buildings:** the gate house of Bab as-Salam and the high west wall with its great arches (`bab-salam.js`, `west-side.js`); the 19 big Saudi gates as porches of three arches on white columns under a green tiled hood (`saudi-gate.js`).
- **Changed, visitors of the courts:** every walk is tried out beforehand and keeps clear of lamps, masts, pavilions, barriers (`medina/strollers.js`).
- **Found on the way:** the satellite picture leans 0.60 m a metre, not the 0.49 used since stage M1b, which had trusted OpenStreetMap's minaret feet. What was measured with 0.49 (sliding domes, outer walls, gate houses, red buildings)
  may stand up to about 1.7 m too far east. Not moved in this stage: see the entry above.
- **Done differently:** three photographs' cameras were solved as a check. The dusk photo of 2007 fits the moved minarets with 1.9 px where the old places gave 3.3.
- **Measured:** GPU least at 2560x1600 in one run with 2422f13: opening view day 5.87 ms (5.80), night 5.71 (5.75); from the air 6.63 (6.79) and 7.27 (7.46). First picture, least and median of nine in turn: 0.60 and 0.66 s (0.49, 0.53); Al-Baqi 0.74 and 0.79 (0.69, 0.74): still about 0.1 s behind. Light forms from 40 m up; pavilions and fence by distance.
- **Checked:** 230 visitors over 53 minutes, none in anything the explore grid holds solid; walked through Bab as-Salam, doors 2, 3, 39-41 and four Saudi gates, from the hall to the inner court, from the court to the Imams' graves; every map target can be stood on or is moved less than 0.5 m.
- **Reviewed by:** the worker's own look beside the photos; no independent review yet.
- **Left:** guesses: the number of arches in a Saudi gate, one drawing for all 19, the west wall's bays hidden in the photo, the depth of Bab as-Salam's house. The four northern tall minarets rest on one photo (+/-3 m). Bands with texts stay plain.

## 2026-12-23: things through walls (stage M3b, point 2)
- **Changed:** 75 ceiling squares and four chandeliers cut through the outer walls (gold panels and half a lamp seen from (-150, -42)): squares are now cut back inside, their chandeliers gone. All hotels' cornices have an underside, so no
  sky shows between wall and cornice; 80 undersides that faced the wrong way are turned. At (-5, 140) stood the old block with its loose beam; the red-roofed house there now cannot be entered, one is set down before it.
- **Checked:** no ceiling square, arch or chandelier reaches through the wall. Of the 35 doors the nearest hall column in line behind one stands 5.4 m in; in the south-west gate 12 m and in the middle north gate 11.4 m.
- **Left:** M3b points 3 to 5. The courts' own visitors were not tested against the new pavilions: three of their areas in the north, west and east courts reach over a pavilion.

## 2026-12-23: stair pavilions, doors, red-roofed buildings, small mosques, streets (stage M3)
- **Changed:** the 36 white boxes in the courts are the open marble houses of `day03`, `day09` and `p2-aer08`, with grilles, tiled hoods and stairs one can walk down. The Saudi walls have their gate houses where the satellite picture
  shows them, with deep recesses between, and doors 4 to 38 each at its own place; Bab an-Nisa and Bab Abu Bakr open in the old hall. Six moving stairs lead from the halls to the roof and can be walked. The endless block
  south of the court is gone (with its floating cornice and the loose beam of the last review): in its place the six red-roofed buildings with their bridges and glass houses. West and south the mosques Ghamamah, Abu Bakr,
  Ali and Dhu al-Nurayn; the real streets in place of an invented grid, the patterned way in the south, trees; no made-up block stands on a real street. The marble's veins no longer close like lines on a map. No column stands in a doorway.
- **Corrected on the way:** the "escalator towers" of the plan are not towers: they are inside the halls. The west side was flat and the southern gates stood 5 to 18 m off.
- **Measured:** GPU least at 2560x1600 in turn with live, on a busy machine (runs differ by up to 0.7 ms): opening view day 6.2 ms (live 6.0), night 6.3 (6.05); **from the air 8.2-9.5 (6.8-7.4), over the 8 ms aimed at**;
  beside a pavilion 6.6 (5.5). Pavilions beyond 55 m are drawn lightly and most are left out of the mirror; the red buildings and trees are split by place.
- **Checked:** walked with real keys down two pavilions, up four moving stairs and out on the deck, through six doors, under a bridge and to the plaza; every place on the map jumped to (232 of 259 areas are built).
- **Reviewed by:** the worker's own look at frames from the same spots before and after; no independent review or scores yet.
- **Left:** guesses: stairs and escalators themselves, the look of the 16 single doorways, the heights of the red buildings, everything but plan and domes of three of the small mosques. Bab ar-Rahma may stand 10-15 m too far
  north; the Umar mosque (no photograph found), all insides of the new buildings, what lies below the stairs, As-Salam street's planted middle; the gates' looks (stage M3b).

## 2026-12-23: the honeycomb paving, softer
- **Changed:** the great panels of round stones no longer look drawn: each stone has its own grey or white, a few a breath of peach, its slab joints and a vein; small pale stones lie where three meet; the joints are thin and
  grey. From a standing eye the pattern fades into plain polished marble with its reflections, as in `day02` and `night09`; from the air it reads as in `p2-aer02`.
- **Measured:** GPU least of 14 rounds in turn with the version before: day 5.76 ms (before 5.69), night 5.75 (5.75); from the air 7.08 (7.64).
- **Reviewed by:** the worker's own look beside the three photos.
- **Left:** seen from the air our stones are still a little fainter and more even than in `p2-aer02`; stage M3.

## 2026-12-23: measured again and mended (stage M1b)
- **Changed:** the Saudi east side and southern fronts 6.6 m further west; all 27 sliding domes within about a metre of both sources (three northern ones within 2.6 m), the halls' columns, arches and ceilings on new
  lines that fit them; 25 lamp columns at their real feet (15 at wrong ones before); the paving at its true size, up to a quarter larger, with the great hexagons before the hall, no red outside the south court, and the plain
  white marble round the mosque; the six umbrellas that stood folded: 250 in all; three eastern pavilions 10 m to their true place; twenty tall masts in the western court; a few far visitors in the new courts.
  **The opening view stands 13 m further east** (19, 1.6, 82): where `day02` was taken from, so the lamps stand between the domes and under the minaret as in that photo; at the old spot a true lamp would have hidden the minaret.
- **Not added:** lamp columns in the northern, western and eastern courts. Where the ground there is open in the picture none is seen: the umbrellas carry the lanterns.
- **Measured:** GPU least at 2560x1600 in turn with live: opening view day 5.86-5.90 ms (live 5.93), night 5.75-5.95 (5.82-5.85), from the air 6.95, 6.89, 7.88 (7.84, 7.26, 8.55): the mirror is off above 25 m.
- **Reviewed by:** the worker's own look at frames from the same spots before and after; no independent review or scores yet.
- **Left:** stage M3 (red-roofed buildings, stair pavilions, doors, mosques near by, streets).

## 2026-12-23: the courts as they are (what was missing, stage 1)
- **Changed:** all 244 umbrellas the satellite picture of 26 Sept 2025 shows, on every side of the mosque, in their real pattern and at two heights (there were 86, all in the south, 40 of them over
  open marble); the courts end at their fence, with its 50 numbered gates, granite piers and gate houses; the marble stops there. Outside: grey paving, the white western court (ground only), bare
  ground in the east. The eastern enlargement as the unfinished frame of that picture, heights estimated. 36 invented blocks and one wrong low box that stood on open ground are gone. The northern stair
  pavilions stand between the masts. Carpets only under the umbrellas. At night the umbrellas' lanterns light the marble. The map: 244 areas, 147 built; plain boxes are no longer called built,
  what is missing is on it, and names say what is only partly there.
- **Done differently:** the umbrellas' places come from matching one pattern over the picture, with the picture's lean measured from the ten minarets and taken out. Without that everything 14 m high would
  stand 7 m too far east; the list of missing parts had made that mistake.
- **Measured:** GPU least at 2560x1600 in turn with live: opening view day 5.89 ms (live 5.93), night 5.96 (6.02); from the air 10.7 (12.0). First frames as before, compared on one server.
- **Reviewed by:** the worker's own look at frames from the same 15 spots before and after; no independent review or scores yet.
- **Left:** lamp columns in the other courts (their shadows are in the picture; our three southern rows stand at z 10, 50, 64, the picture's at about 14, 61, 85); our Saudi walls seem to stand about 7 m
  too far east on the east side, and the western sliding domes about 8 m too far east, the northernmost row 5 m too far south; visitors in the new courts; stages M2 and M3 of the brief.

## 2026-12-22: the evidence for about 1910
- **Changed:** the mosque as it stood about 1910, measured from the whole of `p2-pln01`, with heights from photographs of 1880-1908 (`src/scenes/medina/PLAN-1910.md`). Two pictures and two texts
  added to SOURCES. No code.
- **Reviewed by:** none yet.
- **Left:** two library pictures to open by hand, the other open points in the plan's section 6; then the building.

## 2026-12-22: the south front, the lamps, the paving, the dome
- **Changed:** arches in three stepped orders with deeper screens, framed recessed leaves, the double window set deep; lamps with louvred glass in a pierced gilded border, a shield
  with its boss and stars in relief; the paving's panels corrected from the air (no red in the hexagons, the dark ring turned and twice as large); marble by night
  with long soft highlights instead of broken ones; the Green Dome fuller at the shoulder, in lead sheets of varied tone; minarets by night with lit fluting,
  a separate green ring, dark under the balconies; visitors in a second mix of clothes, poses and families; shadows for those who stand.
- **Reviewed by:** the worker's own look at frames beside the photos. Codex findings of 19:01 (`reviews/2026-12-22-codex-3.md`): done 1, 2, 4, 5, 6, 7;
  3 in part (the figures themselves are the shared library's); 8 answered in the entry on the hotels.
- **Left:** no inscriptions (none verified); the pavilions in the court are plain white boxes; README, known gaps.

## 2026-12-22: the hotels and the mountains
- **Changed:** the hotels round the courts and Al-Baqi have real fronts in five types after `today-commons-2008`, at 65 OpenStreetMap footprints: arcades, wooden bays, a deep
  glass grid, tall arches, portals, cornices, set-back top floors, tanks and plant on the roofs; no signs. The mountains round Medina come from elevation data in place of
  drawn hills; the hotels to the north are 52-57 m high, solved from `day02`.
- **Reviewed by:** the worker's own look at frames beside the photos. Codex findings of 19:01 on the skyline: finding 8 is right for `day02`, taken 38 m further back;
  from our view the parapet hides those roofs (NOTES.md, the hotels to the north), so none were raised to show.
- **Left:** see `places/baqi/briefs/PROGRESS.md`, part E2; part E3 is not begun.

## 2026-12-22: opens sooner
- **Changed:** the first picture's shaders, its shadows' and mirror's too, are asked for together before anything is drawn, so the graphics driver makes them
  side by side (they were waited for one by one); the mosque's rooms are made after the first picture. On a first visit,
  medians of 5 in turn with the live version: 1.31 to 1.05 s. The picture is the same.
- **Reviewed by:** the worker's comparison with the live version, pixel by pixel on still frames. The Codex reviews of 19:01 are not worked in yet (parts E2 and E3).
- **Left:** see `places/baqi/briefs/PROGRESS.md`, part E1: what remains is mostly shared code.

## 2026-12-22: a lighter opening
- **Changed:** opening at the mosque, Al-Baqi's ground and paths, which the view does not show, are made after the first frame in slices of at most
  20 ms (`src/scenes/medina/slices.js`). Building the scene took 293-307 ms in place of 442-577 (255-277 before the merge), on a loaded machine.
  Entering explore mode or clicking the map sooner finishes what is left at once.
- **Reviewed by:** the worker's own measurements in turn with the version before the merge and the live one; Codex: not run again.
- **Left:** loading the far half as its own file; the time to the first picture on a quiet machine (the machine was too loaded to judge it).

## 2026-12-22: the Codex findings at the mosque
- **Changed:** shadows by day: they were there but washed out by reflections and sky fill; a shadow now takes part of those too
  (near noon the lamp columns' shadows still fall mostly behind them, as the true sun has it). Night: the Green Dome fresher green; visitors
  lit by the marble. Marble: slabs differ more in tone and polish, reflections break from slab to slab, stronger maroon inlay.
- **Reviewed by:** Codex (`reviews/2026-12-22-codex.md`), on the version before the merge; the worker's own look at frames beside the photos.
- **Codex findings:** done: 5 marble; in part: 1 shadows (visitors still have only a soft patch at their feet), 4 night (the main minaret is
  unchanged), 6 the dome (night colour only). Left: 2 the nearest lamp, 3 deeper relief on the south front, 7 more varied visitors, 8 hotel roofs behind the parapet.
- **Left:** as above, and README, known gaps.

## 2026-12-22: one world with Al-Baqi
- **Changed:** `src/scenes/medina/` builds the mosque, the courts, the city and Al-Baqi once, for both addresses. The real mosque and
  umbrellas stand beyond Al-Baqi in place of stand-ins; one light; one city list without overlaps (the pavilion at (54, 40) is no longer
  an 18 m block); the marble stops at Al-Baqi's wall; paving in the bare yard south-west of it; the west gate closed on both sides, with a
  sill; umbrella fabric near-white from above and below (it was brown from above); a walk through the gate to the Imams' graves;
  one map. Al-Baqi's night a little lighter. Far graves, umbrellas and roof domes in light versions.
- **Reviewed by:** the worker's own look at frames beside the live ones. Codex reviewed both live scenes before the merge
  (`reviews/2026-12-22-codex.md`); its findings are not worked in yet.
- **Left:** the Codex findings; loading the halves separately (all is one bundle); the rest under README, known gaps.

## 2026-12-22: the better version put back
- **Changed:** a publish at 08:49 (`9c184e3`) had replaced the scene by its first version by mistake; the version of 08:45
  (`7ced4e4`: both halls inside, the Saudi walls and roof, the courts, the site map) is live again. Al-Baqi's view of the
  minarets uses the newer drawings too.
- **Reviewed by:** the orchestrating session, both versions side by side, day and night, desktop and phone.
- **Left:** the merge with Al-Baqi into one scene (`places/baqi/briefs/PROGRESS.md`).

## 2026-12-22: the second review worked in
- **Changed:** the Green Dome's white corner cones replaced by a smooth sloping skirt, its seams finer, its green fresher; the
  mosque's night light brighter and ivory; clear lantern glass in thinner frames; deeper cornice and window recess on the
  south wall; darker galleries and less haze on the far minarets; calmer reflections; visitors across the plaza, none
  nearer than 35 m to the opening view; a lighter floor shader.
- **Reviewed by:** Codex (`reviews/2026-12-22-codex-2.md`: realism 6, accuracy 7, before these changes). Its "missing second
  exhaust cylinder" is built, but stands behind a lamp column from the opening view.
- **Left:** finer carving on the nearest lamp's capital, more varied marble slabs, the 6 ms frame budget; README, known gaps.

## 2026-12-22: the red court front and the carpets
- **Changed:** the old hall's red front to the southern inner court (arcade on red columns, bosses, cornice, finials, crest,
  two white bays), with the court brought up to it; the inner courts' own slim white umbrella columns; red carpets in the
  inner courts, brown-olive ones in rows under the umbrellas either side of the old hall. All on the site map.
- **Reviewed by:** worker's comparison with p2-sah01 to p2-sah06.
- **Left:** see README, known gaps; the panels over the white bays carry texts in truth and are plain here.

## 2026-12-22: the night closer to the photos
- **Changed:** the folded umbrellas cream with fine gilt lines, lit from their lanterns (they were dark); the south wall paler
  and brighter; the minarets' upper tiers brighter and whiter.
- **Reviewed by:** worker's comparison with nine night photos.
- **Left:** see README, known gaps.

## 2026-12-22: closer to the photos inside, lighter outside
- **Changed:** the old hall's marble column casings with their pointed gilt panels, red insets and dark ovals, gilt fluting
  on the shafts, calmer pink stone, deeper tile and carpet colours, piers over the two mihrabs under the vaults; the city
  with ground, streets and buildings each in its own tone, lit at night; the gap at the old hall's east corner closed;
  the sliding domes' walls no longer flicker; the map lands on the roof before the Green Dome. What the south front hides
  is no longer drawn from the south court: 985,000 to 607,000 triangles.
- **Reviewed by:** worker's comparison with the photos; Codex: unavailable (usage limit).
- **Left:** see README, known gaps.

## 2026-12-22: the site map
- **Changed:** `sitemap.js`: 121 areas on three floors (basement, ground, roof), with every gate, hall, court, dome, minaret
  and pavilion; what is not built is marked so. Clicks land on foot in each built part.
- **Reviewed by:** the library's own check (no faults); looked at by day and night, desktop and phone.
- **Left:** see README, known gaps.

## 2026-12-22: the whole mosque, inside and out
- **Changed:** the Saudi enlargements built: outer walls in ablaq-windowed bays, 13 open gates, the prayer deck with 27
  sliding domes, two inner courts with 12 umbrellas; inside, some 2300 columns with striped arches, coffered ceilings, the
  carved dome undersides, carpets and marble aisles. The old hall inside from its measured plan: columns, painted domes,
  qibla wall, three mihrabs, minbar, the chamber's screen (from outside only), muezzins' platforms, Bab as-Salam passage and
  the old gates. All walkable; the roof is a second floor.
- **Reviewed by:** worker's own comparison with the photos; Codex: unavailable (usage limit).
- **Left:** see README, known gaps; the site map.

## 2026-12-22: the classic view rebuilt from measured photos
- **Changed:** every exterior part of the opening view drawn again and split one thing per file: the Green Dome (its
  measured pointed profile, seamed lead, paired windows, 56-arch frieze, white cube with wedges), the White Dome on its
  octagon with ochre windows, the main minaret (recessed panel, small balcony, muqarnas, pierced parapets, chevrons,
  green ring), the Bab as-Salam minaret (green band under the dark spire), the Saudi minarets, the portico with
  archivolts, lattice, leaves, door and windows, the two-plane upper wall, the old hall's roof with its small domes, the
  octagonal lamps with four lanterns, the pleated umbrellas, the lattice and plastic barriers, the paving in its panels;
  golden uplighting by tier at night, lantern glow, softer marble reflections; the phone view moved so no lamp crosses a
  dome. 60 more reference pictures, among them a measured plan of the old hall.
- **Reviewed by:** Codex on the version before (`reviews/2026-12-22-codex-1.md`; its eight findings are worked in);
  Codex: unavailable for a new review at the start of this pass (usage limit).
- **Left:** the Saudi fronts and roof, interiors, a site map, inscriptions (none verified, so none drawn).

## 2026-12-22: first build
- **Changed:** the scene built from nothing: 70 reference photos (none from Commons) and the OSM plan; the classic
  south-courtyard view; the Ottoman south front with its 25-bay portico, the Green Dome, the White Dome and the small
  white dome, ten minarets of three kinds, the Saudi enlargements on their outline, the city and courtyard pavilions,
  the reflecting marble, lamp columns, umbrellas that open by day and fold at night, barriers, visitors and pigeons;
  day and night; phone framing; explore mode. NOTES.md (measured tables), SOURCES.md, README.md filled.
- **Reviewed by:** none yet (worker's own photo comparison, logged in the work folder's PROGRESS.log)
- **Left:** interiors, survey heights for the old minarets, modelled Saudi bays and gates, searchlights, roof domes.

## 2026-12-22: place folder
- **Changed:** places/prophets-mosque/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the whole scene.

## 2026-12-16: on the map
- **Changed:** the place entry (pin, names, country `SA`, the age note) added to `src/places.js` in `0d53188` ("The map: the region around Iran, filters, seas and the ages of every place"); not `built`.
- **Reviewed by:** none
- **Left:** everything.

## 2026-12-16: placeholder (work in progress, not committed yet)
- **Changed:** the shared placeholder `src/scenes/prophets-mosque.js` (a flat plane under the sky; file date 2026-12-16) and its loader in `src/view.js`; both untracked or uncommitted. The same day the owner set one scene a week in a fixed order; this one is second among the paused new scenes.
- **Reviewed by:** none
- **Left:** everything.

## 2026-12-15: brief
- **Changed:** the task brief written (`briefs/2026-12-15-task.md`): the classic viewpoint; Green Dome, minarets, courtyard umbrellas (closed at night only if photos show it), marble floor; holy-place rules. Never run: no build log, no reference photos, no shots.
- **Reviewed by:** none
- **Left:** everything.
