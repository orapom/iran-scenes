# «برج قابوس» — Gonbad-e Qabus Tower

- **Persian / English:** «برج قابوس» / Gonbad-e Qabus Tower  (as in `src/places.js`; city «گنبد کاووس» / Gonbad-e Kavus)
- **Province / country:** «گلستان» / Golestan, Iran
- **Scene:** `src/scenes/gonbad-e-qabus.js`, parts in `src/scenes/gonbad-e-qabus/`
- **Live:** not live yet (will be https://orapom.github.io/iran-scenes/gonbad-e-qabus/ once built)
- **State:** in progress. Not built: `src/places.js` has no `built: true`; the scene files are in the working tree but
  have never been committed. Pass 2 (after the review) stopped at the usage limit before its comparison, night and
  phone checks.

## What it is
The tomb tower of the Ziyarid ruler Qabus ibn Voshmgir, built of fired brick in 1006–07 on an artificial mound at the
north of the town that took its name. A ten-pointed star in plan under a conical brick roof, about 53 m high, it is one
of the masterpieces of early Islamic Iranian brick architecture and a UNESCO World Heritage Site. Today it stands in a
park with a ramp climbing the mound.

برج آرامگاهی قابوس بن وشمگیر، فرمانروای زیاری، که در سال‌های ۱۰۰۶–۱۰۰۷ میلادی با آجر پخته بر تپه‌ای ساختگی در شمال
شهری ساخته شد که نامش را از آن گرفته است. پلانی ستاره‌ای با ده پره و بامی مخروطی از آجر دارد، نزدیک به ۵۳ متر بلند
است و از شاهکارهای معماری آجری آغاز دوران اسلامی ایران و از میراث جهانی یونسکو به شمار می‌رود. امروز در میان
بوستانی ایستاده و راهی پلکانی از تپه بالا می‌رود.

## The viewpoint and why
The camera stands on the paved park walk about 118 m south of the tower, at eye height, looking up past the benches:
`pos (-3, 1.7, 118)`, `look (1.5, 29.5, 0)`, fov 50 (`CAM` in `src/scenes/gonbad-e-qabus.js`). It matches
`refs/asr_617263_443.jpg`, which the orchestrator review set as the target view: the paved walk with brick kerbs, beds
and white benches in front, the mound with its curved ramp wall behind, the tower standing clear with sky above its
tip, its south door bay facing the camera. Pass 1 used a closer view from 79 m (`refs/it_02.jpg`), where the mound's
crest hides the tower's foot; the review replaced it.

## How it is built
| Part | File(s) | How |
|---|---|---|
| scene, ground, mound, ramp wall, plaza, park, town, night lamps | `src/scenes/gonbad-e-qabus.js` | Ground height function (mound, the ramp cut into it, plaza and platform levelled), a terrain grid fine near the camera and tower, vertex-coloured lawn and brick paths; the ramp wall with coping, steps and display windows; promenade paving and kerbs; fence, lamp posts, benches; plant placement; low town blocks far off in haze; night lamp light baked per vertex; weathering on the tower brick; a static 4096² soft shadow map. |
| tower | `src/scenes/gonbad-e-qabus/tower.js` | Ten right-angled triangular flanges round a tapering cylinder, the cove at the top, corbelled cornice, conical roof, the inscription panels, the door niche, platform trim. |
| textures | `src/scenes/gonbad-e-qabus/textures.js` | Drawn in code: tower brick in running bond with lime joints, repairs and streaks; cone brick in rings with moss; paving; lawn with clover and leaves; inscription panels (abstract raised Kufic); the door niche; pavers. |
| plants | `src/scenes/gonbad-e-qabus/veg.js` | Copied from the Falak-ol-Aflak scene and extended: all plants as textured cards in one mesh (fan and date palms, a weeping tree, pines, cypresses, junipers, shrubs, bedding, grass), wind sway, baked night light. |
| people | `src/scenes/gonbad-e-qabus/people.js` | Copied from the Masuleh scene: small instanced figures standing and walking. |
| geometry helper | `src/scenes/gonbad-e-qabus/geo.js` | Copied from the Falak-ol-Aflak scene: quads, boxes and grids merged per material. |

The plants, people and helper are copies of other scenes' code rather than `src/lib/` modules.

## Day and night
Day: sun high on the left (kept clear of the palm crowns), raking light so one side of each flange is lit and the
other in hard shade; pale hazy sky. Night (from the night photo `refs/itto_18271110034492mbku2osb.jpg`): the shaft
floodlit amber from uplights at the foot of each bay, brightest low, the flange sides darker, the cone dark; 14 small
cold blue-white lights on the platform; warm park lamps with pools of light on the paving; scattered town windows.
The night after pass 2 was not re-checked.

## Eras
`today` only. A second state, `complete` (AD 1006: the tower new, brick crisp, on its mound in the plain with the
medieval town of Jorjan beyond, no park), was briefed on 15 Dec 2026
(`briefs/2026-12-15-gonbad-e-qabus-eras-task.md`) but no work on it was logged and no code for it exists.

## Known gaps
From the build logs of 15 Dec 2026 and `docs/scenes/gonbad-e-qabus.md`:
- Pass 2 was not compared with the photos: the near benches render grey/dark in shade, the juniper by the near bed
  reads as torn cards, the weeping tree's limbs look like an umbrella frame, the mound is taller in frame than in the
  photo.
- Night, phone (375×812), and sun and moon against the palm crowns on the phone not checked after pass 2.
- From pass 1, perhaps fixed by pass 2 but not re-checked: stiff palm fronds, an even amber floodlight.
- The Kufic bands are abstract, not the real text (the text is in NOTES.md).
- People are copied code, not `src/lib/people.js`; no birds from `src/lib/birds.js`.
- The town blocks are filler, not the real town; the published plans the flanges follow are not identified.
- No reference photo has a recorded URL (see SOURCES.md).

## Frame time
Not measured on the reference machine (M3 Pro). Last logged (pass 2, 15 Dec 2026, headless 2560×1600): day 5.73 ms,
night 5.45 ms; start-up ~1.45 s; console clean apart from the favicon 404. Pass 1's final: desktop day 4.5 / night
4.55 ms (headless 2560×1600), phone 3.8 / 3.45 ms (750×1624), ~379 k triangles.

## History of the place
Qabus ibn Voshmgir, Ziyarid emir (r. 978–1012) and a man of letters, had the tower built in his
lifetime near Jorjan, the Ziyarid capital; its Kufic bands date it 397 AH and 375 of the Iranian solar (Yazdegerdi)
era, i.e. 1006–07 ([UNESCO](https://whc.unesco.org/en/list/1398/);
[Wikipedia](https://en.wikipedia.org/wiki/Gonbad-e_Qabus_(tower));
[Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس)). The inscriptions, in rhymed Arabic prose, run in
two identical bands, one near the foot and one under the roof, each divided into ten panels between the flanges
([Wikipedia](https://en.wikipedia.org/wiki/Gonbad-e_Qabus_(tower))). By legend Qabus was laid in a glass coffin hung
from the roof by chains; no body has been found
([Wikipedia](https://en.wikipedia.org/wiki/Gonbad-e_Qabus_(tower))). The tower stands on an artificial mound about
15 m high; it is about 52 m from its base to the tip, of which some 37 m is the brick shaft and about 18 m the conical
roof, and part of the foundation lies within the mound
([Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس)); UNESCO gives 53 m. Jorjan was destroyed in the
Mongol invasion, leaving the tower as its chief survivor; its ruins lie about 3 km away
([Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس)). The modern town of Gonbad-e Kavus is named after
the tower. It was inscribed on the UNESCO World Heritage List in 2012
([UNESCO](https://whc.unesco.org/en/list/1398/)); a restoration project began in 1398 SH (2019), and in 1402 SH about
1,500 of the cone's roughly 5,000 bricks were said to need major repair ([Persian Wikipedia](https://fa.wikipedia.org/wiki/برج_گنبد_قابوس)).
Photos on Commons: [Category:Gonbad-e Qabus](https://commons.wikimedia.org/wiki/Category:Gonbad-e_Qabus).
Further reading: [Encyclopaedia Iranica, "Gonbad-e Qābus iii. Monument"](https://www.iranicaonline.org/articles/gonbad-e-qabus/gonbad-e-qabus-iii-monument/).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs gonbad-e-qabus`).
- `NOTES.md`: measured facts and proportions with their sources, and the inscription's published text.
- `CHANGELOG.md`: one entry per round of work. `reviews/`: the orchestrator review of pass 1. `briefs/`: the task
  briefs and build logs.
