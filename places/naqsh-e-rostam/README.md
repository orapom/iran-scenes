# «نقش رستم» — Naqsh-e Rostam

- **Persian / English:** «نقش رستم» / Naqsh-e Rostam (as in `src/places.js`; city «مرودشت» / Marvdasht)
- **Province / country:** «فارس» / Fars, Iran
- **Scene:** `src/scenes/naqsh-e-rostam.js`, parts in `src/scenes/naqsh-e-rostam/`
- **Live:** https://orapom.github.io/iran-scenes/naqsh-e-rostam/ (add `?era=complete` for 400 BC, `?theme=night` for night)
- **State:** built, both eras; growing to the whole place pass by pass (CHANGELOG.md).

## What it is
The royal necropolis of the Achaemenid kings, about 6 km north-west of Persepolis: a tall limestone cliff (Hosein Kuh)
with four cross-shaped rock tombs, those of Darius I (named by his inscriptions) and, by attribution, Xerxes I,
Artaxerxes I and Darius II. Below them Sasanian kings cut rock reliefs of investitures, jousts and Shapur I's triumph
over two Roman emperors, and in front stands the square stone tower Ka'ba-ye Zartosht in its excavated pit. It is one
of the main places where the two great Iranian empires, Achaemenid and Sasanian, left their image side by side.

نقش رستم گورستان شاهی هخامنشیان است، در حدود ۶ کیلومتری شمال‌باختری تخت جمشید: صخره‌ای بلند از سنگ آهک (کوه حسین)
با چهار آرامگاه صلیبی‌شکل کنده‌شده در سنگ؛ آرامگاه داریوش یکم با سنگ‌نبشته‌هایش شناخته می‌شود و سه آرامگاه دیگر را
به خشایارشا، اردشیر یکم و داریوش دوم نسبت می‌دهند. در پای آن، شاهان ساسانی نقش‌برجسته‌هایی از تاج‌ستانی، نبرد
سواران و پیروزی شاپور یکم بر دو امپراتور روم کنده‌اند، و روبه‌روی صخره، برج سنگی چهارگوش کعبهٔ زرتشت در گودال
کاوش‌شده‌اش ایستاده است.

## The viewpoint and why
The camera stands on the bank south of the plaza, 196 m out from the cliff, and looks at the face: `CAM` in
`src/scenes/naqsh-e-rostam/site.js` (x along the cliff, y up, z out from it). Left to right: the Ka'ba in its pit, the
tombs of Darius II, Artaxerxes I and Darius I on the main face, Xerxes I on the spur past the inner corner, the Sasanian
panels below, the west crag at the edge. This is the classic wide view (`cm_pan5`, `fl_11190528693`). On a phone the
camera steps right and in and frames Artaxerxes I and Darius I with the reliefs below them.

## How it is built
| Part | File in `src/scenes/naqsh-e-rostam/` | How |
|---|---|---|
| entry | `../naqsh-e-rostam.js` | materials, sun, haze, day and night, camera |
| layout | `site.js`, `path.js` | tombs, panels, Ka'ba, camera; the foot of the cliff as a curve from bearings and mapped positions |
| cliff | `rock.js`, `cliff.js` | the natural face (masses between joints, two sizes of fracture blocks, crest); the mesh, with a fine collar and straight side walls round every cut |
| ground, hill, ranges | `ground.js`, `dem.js` | plaza, banks, pit floor, cones of earth; elevation data behind the crest and to 15 km |
| royal tombs | `tomb.js` | one carved height field after the report's elevation (fig. 32); wear per tomb, paint traces in 400 BC |
| Sasanian reliefs | `reliefs.js` | eight panels as carved height fields (today only) |
| Ka'ba-ye Zartosht | `kaba.js` | tower, base, stair |
| Its excavated pit | `pit.js` | retaining walls, railing, the stair down from the plaza |
| Inside the tombs | `tomb-interior.js` (tools: `carve.js`) | porch floor, way in, vestibule, vaults, cists and lids of all four; light worked out once from the door |
| Inside the Ka'ba | `kaba-chamber.js` | the one chamber, course by course |
| Building the insides late, explore's floors | `inside.js` | one room per frame after the opening; shown from the first step into explore mode |
| The two fire altars | `fire-altars.js` | both altars on their outcrop at the west foot of the hill |
| Rock, outside and inside | `material.js` | limestone in world space; pick-marked rock for the rooms |
| Site map | `sitemap.js` | the whole place, floor by floor, with what is not built yet |
| night lights | `light.js` | floods out in the plaza, baked per vertex; torches and a fire in 400 BC |
| plants and stones | `plants.js` | dry grass, thorn cushions, fallen blocks, the trees to the west |
| people | `crowd.js` | the shared people library |
| fittings | `fittings.js` | sign boards, fence, shade roofs, benches, scaffold |
| precinct wall | `precinct.js` | 400 BC: mud-brick wall, towers, gates, fire |
| textures | `tex.js` | drawn in code; no photo pixels |

## Walking
Explore mode covers the plaza, the banks, the hill behind the crest and the west crag; the pit is entered by its east
stair. The tombs' porches hang 9 m up with no stair, as in reality: reach them by flying or from the site map. In Darius
I's tomb you can climb into the vaults (an unseen ramp stands in for the metre-high step); the vaults of the other three
are too low to stand in, so you look into them from the vestibule. The Ka'ba's chamber is reached from the site map.

## Day and night
Day: the sun stands high on the left over the cliff's lower west end and rakes across the face, so the crosses, columns
and carving cast shadows. Night, today: warm amber floods out in the plaza wash the face and leave the foot in shadow,
after the night photo `web_3001119`; two floods light the Ka'ba and two light Xerxes' spur; the moon is in frame. The floods
are baked per vertex because lights and rock never move. Night, complete: moonlight, a camp fire and torches on two
gate towers only.

## Eras
`today` / `complete`.
- **today:** the site as it stands: weathered carving, the Sasanian reliefs, the Ka'ba in its excavated pit with
  railing, sign boards, shade awnings, the scaffold on Xerxes' tomb, visitors, a low wire fence.
- **complete:** 400 BC (year −399), Achaemenid, under Artaxerxes II: chosen so that all four tombs exist (Darius II died
  in 404 BC). Freshly cut tombs with doors and traces of paint; the Ka'ba whole with its 30-step stair on the Achaemenid
  ground level; a mud-brick precinct wall with square towers; no Sasanian reliefs. The eye is 0.8 m higher so the wall
  does not cut the tower. Evidence, as graded in the pass-1 log: **known**: the four tombs and facades, the Ka'ba with
  stair and door, the ground about 3 m lower at the tower's foot, no Sasanian reliefs; **likely**: closed doors (the
  door sockets survive), blue on the capitals and colour on the figures, a mud-brick enclosure; **invented**: the wall's
  height and tower spacing, the camp fire and torches, the number of people and the colours of their dress. The wall
  follows the line of the earlier wall the excavation report found (Wall III, p. 58), with square towers, not the
  semicircular towers of the later (Sasanian) circuit. Sources in SOURCES.md, "Other sources".

## Known gaps
- No inscriptions carved as text (Darius I's DNa and DNb, Shapur I's and Kartir's on the Ka'ba); plain bands stand in.
- Reliefs and the tombs' upper scenes are simplified figures; the Elamite relief under Bahram II's is missing.
- The Sasanian enclosure wall and its semicircular towers, the rock-cut cistern, the car park and the ticket
  building are not built (all on the site map).
- Inside: the slight skew of the vestibules of Artaxerxes I and Darius II, the rough unfinished north-east end of Darius
  I's vestibule and the drainage channels are left out or only hinted; how today's lids lie is approximate.
- The cliff is a height field along its foot, so there are no true overhangs.
- 400 BC: the wall's height, tower form and spacing are invented.

## Frame time
Not yet measured on an idle machine. Best of 6 frames at 2560×1600 on 2026-12-22 while other work loaded it heavily: today day
7.9 ms, today night 8.5 ms, complete day 7.2 ms, complete night 7.2 ms; phone about 4.7 ms. About 1.08 M triangles. Budget 6 ms.

After passes 7 and 8 the best of 6 was 7.8 ms (today, day) with other work running; later readings (13 to 27 ms, machine load above
100) say nothing about the scene. Rooms are not drawn from the set view. Building the scene takes about 2.1 s on the loaded
machine, over the 1.5 s aim. Measure both again on an idle machine.

## History of the place
Naqsh-e Rostam lies on the southern face of Hosein Kuh, north of Marvdasht, about 6 km north-west of Persepolis
([Persian Wikipedia](https://fa.wikipedia.org/wiki/%D9%86%D9%82%D8%B4_%D8%B1%D8%B3%D8%AA%D9%85);
[Encyclopaedia Iranica](https://www.iranicaonline.org/?p=1625)). Its oldest carving is an Elamite relief, almost
completely erased when the Sasanians cut Bahram II's relief over it
([Wikipedia](https://en.wikipedia.org/wiki/Naqsh-e_Rostam)). Darius I (r. 522–486 BC) had his tomb cut into the cliff;
it is the only one identified by inscriptions (DNa and DNb), and the other three are attributed, without inscriptions,
to Xerxes I, Artaxerxes I and Darius II ([Livius](https://www.livius.org/articles/place/naqs-e-rustam/);
[Wikipedia](https://en.wikipedia.org/wiki/Naqsh-e_Rostam)). After Alexander overthrew the Achaemenids the doors were
smashed and the tombs looted ([Livius](https://www.livius.org/articles/place/naqs-e-rustam/)). The Ka'ba-ye Zartosht
in front is an Achaemenid stone tower about 12 m high (14.12 m with its stepped base) on a 7.30 m square
([Wikipedia](https://en.wikipedia.org/wiki/Ka%27ba-ye_Zartosht)). The Sasanian kings made the place theirs again:
Ardashir I's investiture by Ohrmazd, Shapur I's triumph over the Roman emperors Valerian and Philip the Arab (after 260
AD), and reliefs of Bahram II, Narseh and Hormizd II
([Wikipedia](https://en.wikipedia.org/wiki/Naqsh-e_Rostam); [Livius](https://www.livius.org/articles/place/naqs-e-rustam/)).
Shapur I's great trilingual inscription (Greek, Parthian and Middle Persian) and, below it, the Middle Persian
inscription of the priest Kartir from the reign of Bahram II were cut on the Ka'ba's walls; they were found on 1 June
1936 in the excavations of the Oriental Institute of the University of Chicago, which worked here between 1936 and 1939
([Wikipedia](https://en.wikipedia.org/wiki/Ka%27ba-ye_Zartosht); excavation report:
[Persepolis III](https://isac.uchicago.edu/publications/persepolis-iii-royal-tombs-and-other-monuments)). The name,
"carvings of Rostam", probably comes from later readers of the Shahnameh who took the horsemen for the hero Rostam
([Livius](https://www.livius.org/articles/place/naqs-e-rustam/)). The site was entered on Iran's National Heritage List
in 1931 ([Wikipedia](https://en.wikipedia.org/wiki/Naqsh-e_Rostam)). Photos: the
[Commons category](https://commons.wikimedia.org/wiki/Category:Naqsh-e_Rostam).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs naqsh-e-rostam`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
