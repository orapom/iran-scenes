# «نقش رستم» — Naqsh-e Rostam

- **Persian / English:** «نقش رستم» / Naqsh-e Rostam (as in `src/places.js`; city «مرودشت» / Marvdasht)
- **Province / country:** «فارس» / Fars, Iran
- **Scene:** `src/scenes/naqsh-e-rostam.js`, parts in `src/scenes/naqsh-e-rostam/`
- **Live:** https://orapom.github.io/iran-scenes/naqsh-e-rostam/ (add `?era=complete` for 400 BC, `?theme=night` for night)
- **State:** built, with open issues. Committed three times on 2026-12-20; commit 4a62684 set `built: true` in
  `src/places.js`, and the last commit (HEAD) still has it. The working copy of `src/places.js` (uncommitted edits by
  other work) has lost `built: true` on this line: check that before the next commit. The scene has no row in the table
  in the top-level `README.md` yet. Over the frame budget (see Frame time).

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
The camera stands on the entrance terrace by the ticket office, south of the cliff, and looks north-west across the
slope and plaza at the face: eye at (18, 11.5, 182) in scene metres, looking at (12, 25, 0), vertical fov 46°
(`src/scenes/naqsh-e-rostam/site.js` → `CAM`; x along the cliff, y up, z out from the cliff). Left to right the frame
shows the Ka'ba in its pit, the tombs of Darius II, Artaxerxes I and Darius I on the main face, Xerxes I on the face that
turns back past the east corner, and the Sasanian panels below. This is the classic wide view of the photos (the Commons
panorama `cm_pan5`, the photo-site frontal view `fl_11190528693` with the Ka'ba at left, the distant view
`fl_24727080492`, and rows 3 and 6 of the contact sheet `sheet_web`). It was chosen in pass 3 so that all four tombs and
the Ka'ba show; an earlier view from a mound in the plaza was dropped. On a phone (aspect < 1) the camera steps 28 m
right and 20 m in and frames Artaxerxes I and Darius I with Shapur I's triumph and the jousts below; the heading stays
the same so the sun stays in frame (`src/scenes/naqsh-e-rostam.js` → `update`).

## How it is built
| Part | File(s) | How |
|---|---|---|
| entry, materials, sun, fog | `src/scenes/naqsh-e-rostam.js` | Rock material: triplanar limestone detail at two scales on vertex colours, triplanar normals; ground with gravel sampled at two scales; one shadow-casting sun (4096² map, drawn once); far ranges; `bakeNight()`; phone reframing; day↔night colours. `?debug=1` exposes `window.__nr`. |
| layout | `src/scenes/naqsh-e-rostam/site.js` | Tomb registers, the four tombs (x, height, depth, turn, wear), cliff foot line with corners at x −92 and 94, Ka'ba and pit, the seven Sasanian panels, camera. |
| cliff, ground, far ranges | `src/scenes/naqsh-e-rostam/cliff.js` | One heightfield wall built from rock masses read off the panoramas: wandering joints, the deep cleft right of Darius II, the diagonal fracture left of the Shapur panel, bedding lips every 2.5–7 m, piecewise-planar skin, a broken crest, the lower darker spur past Xerxes. Honey-ochre to orange-brown vertex colours with desert-varnish streaks. Ground: orange-brown earth, paler plaza, gravel walks, far plain; hazy ridges with a mesa to the north-west. |
| royal tombs | `src/scenes/naqsh-e-rostam/tomb.js` | One carved height field after the elevation drawing of Darius I's tomb (excavation report fig. 32) turned into a displaced grid plus normal map: blank lower register; palace front with four engaged columns, bull capitals, entablature, doorway; top register with throne-bearers, king before the fire altar, winged figure, moon. Each tomb has its own cut depth, rim of raw rock and wear; paint traces in the complete era. |
| Sasanian reliefs | `src/scenes/naqsh-e-rostam/reliefs.js` | Seven panels as carved height fields → displaced grids: Ardashir I's investiture, Bahram II and his court, jousts under Artaxerxes I and under Darius I, Shapur I's triumph (inscription shown only as plain lines), Narseh's investiture, the large blank panel. Today era only. |
| Ka'ba-ye Zartosht and pit | `src/scenes/naqsh-e-rostam/kaba.js` | 7.3 m square tower, 12.5 m on a 1.62 m three-step base; coursed blocks with sunk slots, three rows of dark blind windows with stepped reveals and stone backs, dentil cornice, four-slab roof, north door and 30-step stair (broken at the top today). `pit()`: plastered retaining walls, coping, modern stair, rope fence, railing. |
| night lights | `src/scenes/naqsh-e-rostam/light.js` | Up to 16 boxed spot lights with soft edges added to the diffuse term by `patchNight()`: plaza floods on the face, one on Xerxes, two on the Ka'ba; torches and a camp fire in the complete era. |
| plants, rubble, people, fittings, precinct wall | `src/scenes/naqsh-e-rostam/life.js` | Instanced dry grass and thistle cards, grey-green shrubs, fallen blocks and strewn stones, far trees, people (merged shapes); sign boards, wire fence, two shade awnings, scaffold on Xerxes; `precinct()` for the 400 BC mud-brick wall, towers, gates, fire, smoke, torches. |
| textures | `src/scenes/naqsh-e-rostam/tex.js` | All drawn in code: limestone detail, dressed stone, gravel, noise; the carving kit and cavity occlusion. No photo pixels. |

About 1.0–1.2M triangles (1.19M after the pass-3 rebuild).

## Day and night
Day: the sun stands high on the left over the cliff's lower west end and rakes across the face, so the crosses, columns
and carving cast shadows. Night, today: warm amber floods out in the plaza wash the face and leave the foot in shadow,
after the night photo `web_3001119`; two floods light the Ka'ba and one lights Xerxes; the moon is in frame. The floods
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
- **Ka'ba outline.** From 135 m away the whole Ka'ba is 1.11:1 in outline (main face 1.5:1), since the pit hides its
  base; its blind windows read as small square holes; the stair is on the north face, out of sight.
- **Frame cost.** Over the 6 ms budget in every state (see below).
- **Cliff skin.** A heightfield, so no true overhangs; large pillars read a little soft next to the photos' sharp
  fractures. The reviews keep asking for more angular masses, the saddle before Xerxes and paler fractured stone.
- **Night.** The floods leave hard dark bands under the bedding lips, stronger than in the night photo.
- **Foreground.** Tufts are cards and read as dots in rows near the fence; the terrace walk near the camera barely shows.
- **Phone view.** It shifts right and leaves the Ka'ba out.
- **Figures.** People and the Sasanian figures are simplified at close zoom.
- **Reliefs.** The review of 2026-12-20 20:20 (`reviews/2026-12-20-codex-4.md`) says the second joust register under
  Artaxerxes I is invented (the surviving traces there are of an unfinished scene); still in the code. The Elamite
  relief under Bahram II is not modelled in either era. The inscriptions of Darius I (DNa, DNb) and Shapur I are not
  carved as text.
- **Complete-era wall.** Its height, tower form and spacing are invented; the reviews question square towers.
- **Bookkeeping.** No row in the top-level README table; `completeYear` not set in `src/places.js`; `built: true`
  missing from the working copy of `src/places.js` (see State).
- **Console.** Only the site-wide favicon 404.

## Frame time
Not yet measured on an idle machine. Last numbers, pass 5 (2026-12-20), single runs at 2560×1600 on the build machine
(model not recorded) while other workers loaded it: today day 9.1 ms, today night 7.7 ms, complete day 9.1 ms, complete
night 12.1 ms; phone 5.1–9.1 ms. Start-up 1.64–1.73 s today, 1.36–1.40 s complete. Pass 3 (8-frame mean, 2560×1600,
lighter load): 8.5 / 9.4 / 8.8 / 9.3 ms (today day, today night, complete day, complete night). All over the 6 ms
budget.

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
- The longer write-up of the scene (decisions, work history, open issues): `docs/scenes/naqsh-e-rostam.md`.
