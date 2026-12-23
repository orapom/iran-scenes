# «کاخ آپادانای شوش» — Apadana (Palace of Darius), Susa

- **Persian / English:** «کاخ آپادانای شوش» / Apadana (Palace of Darius), Susa
- **Province / country:** Khuzestan, Iran
- **Scene:** `src/scenes/apadana-of-susa.js`, parts in `src/scenes/apadana-of-susa/`
- **Live:** https://orapom.github.io/iran-scenes/apadana-of-susa/
- **State:** built, ninth pass (both eras, walkable)

## What it is
Susa was lived in from about 4200 BC and was a capital of Elam; Darius I made it a royal seat of the Persian empire and
built a palace here from about 520 BC: a residence round paved courts, north of it the Apadana, a square hall of 36 stone
columns about 21 m high with three porticoes, and to the east a gate with the king's statue. Today low modern walls mark
the plan, column bases and pieces of capitals lie in the hall, and the brick castle of the excavators stands on the Acropolis.

شوش از حدود ۴۲۰۰ پ.م. مسکون بوده و از پایتخت‌های ایلام است. داریوش یکم از حدود ۵۲۰ پ.م. در آن کاخی ساخت: خانهٔ شاه
گرد حیاط‌های آجرفرش، در شمال آن آپادانا با ۳۶ ستون سنگی نزدیک به ۲۱ متری و سه ایوان، و در خاور دروازه‌ای با پیکرهٔ شاه.
امروز نقشهٔ کاخ با دیوارهای کوتاه نشان داده شده، پایه‌ستون‌ها و تکه‌های سرستون در تالار مانده و قلعهٔ آجری کاوشگران
بر تپهٔ ارگ ایستاده است.

## The viewpoint and why
From the palace's north-east corner, 7 m up, looking south-west over the eastern portico into the hall. It is the same in
both eras: today the bases, the shelters and the castle on the skyline are in one frame, and in 500 BC the same frame holds
the portico, the corner tower and the way to the residence. The scene opens at 09:10, when the sun is on this side.

## How it is built
| Part | File(s) | How |
|---|---|---|
| plan of every wall, door, roof | `plan.js` | traced from the excavated plan laid over a satellite view |
| land, river, roads | `land.js`, `land-data.js`, `osm-data.js` | elevation data and OpenStreetMap; the ancient ground is modelled |
| surfaces, glazed friezes | `materials.js`, `tex.js`, `frieze.js` | painted in code; lions, guards, winged bulls, rosette band |
| columns, bull capitals, statue | `column.js`, `sculpt.js`, `sculpt/` | sculpted as distance fields by `sculpt/*.py` |
| walls, roofs, floors, friezes | `palace.js`, `indoor.js` | from the plan; daylight and lamplight walked through the doors |
| platform and causeway | `terrace.js` | from the outline in `plan.js` |
| carved base of the statue | `statuebase.js` | kneeling peoples on town ovals, the Nile gods binding the plants; simplified |
| gate and statue | `gate.js` | hall 21 × 21 m, four columns, niches |
| throne and canopy | `throne.js` | after the audience reliefs of Persepolis |
| goods of the stores | `stores.js` | code, inferred |
| niches, stands, vessels and stools of the king's halls and rooms | `chambers.js` | code, inferred |
| painted wall panels | `wallpaint.js` | code; motifs of the glazed bricks, their use here inferred |
| benches, jars, awnings, ovens and carts in the lanes | `street.js` | code, inferred |
| broken column bases | `plinth.js` | code, after c030 and c032 |
| lamp posts, benches, arrow signs, the town's mast | `props.js` | code; places judged from photos |
| bull's head lying on the site | `sculpt/bullhead.py`, `remains.js` | sculpted; its place judged by eye |
| niches, bands and hangings of the hall | `hallwall.js` | code, inferred |
| carpets, couches, braziers | `furniture.js`, `lamps.js` | code |
| citadel, Royal City, hamlets, palms | `city.js`, `houses.js`, `trees.js` | code; each house its own plan; the citadel in rows of houses between lanes |
| layout of the Royal City; its east gate and keep | `cityplan.js`, `citygate.js` | code; places from the general plan, forms inferred |
| Royal City excavation, small remains | `dig.js`, `digwalls.js`, `land.js` | plan traced from the satellite view; heights and rubble inferred |
| tall growth in the sunk courts | `thistles.js` | code, refs c014, c052; which plant stands where is inferred |
| cuts of the pit in the east court | `pitface.js` | code; outline from the satellite view, depth judged from the shadows |
| garden plots of the platform, 500 BC | `gardens.js` | code; inferred, plants and places alike |
| the castle's two courts | `courtyard.js` | code, after c113 |
| today's stumps, bases, shelters, boardwalk | `stumps.js`, `remains.js`, `stone.js` | code, from photos |
| castle, museum, shrine of Daniel, town | `castle.js`, `town.js` | footprints from OpenStreetMap |
| scarps, heaps, furrows, earth colours | `relief.js` | traced from the satellite view; heights judged from shadows |
| scrub, weeds, beds of thistle | `scrub.js`, `beds.js`, `trees.js` | thicket outlines read off the satellite view; weeds only near the eye |
| door leaves | `doors.js` | cedar boards with bronze bands |
| people | `crowd.js`, `dress.js` | `src/lib/people.js`, with Persian dress after the glazed friezes |
| site map | `sitemap.js` | one floor on the real land; each area belongs to an era |

## Day and night
By night today's site is dark, with the town's windows and street lamps beyond; in the complete palace braziers light the
halls, courts, gate and causeway.

## Eras
**today**: as visitors see it. **complete**: about 500 BC, the palace of Darius finished. The Shavur palace across the river
is about 130 years later, so it is not shown.

### What is inferred in the complete era
Found by excavation: the plan of the palace, hall, gate and outer gate; the bases, shafts and capitals; red floors; brick
paving; the glazed bricks; the statue's body and base. **Not proven, and inferred here:**
- the height of every wall and roof, the flat roofs, the parapets and stepped merlons, the pilasters;
- the platform's exact outline, its buttresses and parapet, and the look of the causeway;
- where each frieze hung (only the lions were found at the foot of a wall, on the north side of the east court);
- the second statue of Darius, and the head and crown of both (the one found has no head);
- the statue's inscriptions exist, but are left out: robe, ovals and labels are blank here, and the peoples on the base are simplified,
  without their own dress;
- where the throne stood, all furniture, carpets, hangings and braziers (shapes after reliefs and finds);
- daylight in the great hall, which is a little stronger than the doors alone would give;
- the houses of the Royal City, the hamlets and planting; the height of the citadel's wall;
- the people's dress is taken from the glazed guards; that courtiers wore the same cloth is assumed;
- the niches, rosette bands and hangings in the hall, and the goods in the stores;
- the garden plots, runnels and trees on the palace platform; the lanes among the houses of the Acropolis;
- the artisans' town east of the Royal City is left out: its date is uncertain;
- the forms of the Royal City's east gate and southern keep (only their places are on the plan), the ways, gardens and open ground;
- the plans of the houses, each made up in the manner of mud-brick courtyard houses;
- the door leaves, the painted bands and panels, the niches and vessels of the rooms;
- the things in the city's lanes and courts (ovens, brushwood, jars), the plain wool dress of its people, and who stood where.

## Known gaps
- No royal inscription is shown yet; none will be until its published text is in NOTES.md.
- The plots and paths between the platform and the towns, the roofs' mats and bundles (500 BC), and the depth of the sunk courts
  today (1.7 to 2.5 m, hollows to about 4.5 m, judged from c014, c052 and the satellite view) are inferred.
- The older city is only a worn mound for the high terrace of the Acropolis (its place, size and state inferred); its temples and
  the Elamite quarters are not built.
- On foot the scarp south of the palace is climbed by the worn way near its eastern end (its place is inferred).
- The towers' stairs and upper floors, the museum's and castle's interiors and the Shavur palace are not built.
- Missing parts are grey on the map and listed in NOTES.md, "What is really there"; the depth of the Royal City's pits is
  estimated from shadows.
- Today's small brick hut by the visitors' way (c106) is left out: its place was not found on the satellite view.
- The court people stand, wait hand over wrist or speak; carriers hold a jar or a basket; no one walks yet.

## Frame time
See the newest entry of `CHANGELOG.md`.

## History of the place
Settled from about 4200 BC, Susa was an Elamite capital, was sacked by Assyria in the 640s BC, and under Darius I
(522-486 BC) became a royal residence. The Apadana burned under Artaxerxes I and was restored by Artaxerxes II, as his
inscription on the column bases says. The city lived on until the 13th century AD. Excavation began in the 1850s; the
castle dates from the 1890s; the gate and the statue were found in the 1970s. World Heritage since 2015.
Sources: [nomination file](https://whc.unesco.org/uploads/nominations/1455.pdf),
[achaemenica.org](https://achaemenica.org/articles/susa), [Livius](https://www.livius.org/articles/place/susa/).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs apadana-of-susa`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
