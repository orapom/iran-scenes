# «گنجنامه» — Ganjnameh

- **Persian / English:** «گنجنامه» / Ganjnameh  (as in `src/places.js`; city «همدان» / Hamadan)
- **Province / country:** «همدان» / Hamadan, Iran
- **Scene:** `src/scenes/ganjnameh.js`, parts in `src/scenes/ganjnameh/`
- **Live:** not live yet (will be https://orapom.github.io/iran-scenes/ganjnameh/ once built)
- **State:** in progress. Not built: `src/places.js` has no `built: true`; the scene files are in the working tree but
  have never been committed. One build pass (15 Dec 2026) stopped at the usage limit before its night pass and final
  comparison.

## What it is
Two Achaemenid royal inscriptions cut side by side into the dressed face of a great granite boulder in a valley of
Mount Alvand, south-west of Hamadan (ancient Ecbatana). The left, higher panel is Darius I's, the right, lower one his
son Xerxes's; each has three columns of cuneiform (Old Persian, Elamite, Babylonian). Below them is a paved terrace
with steps, and up the valley a waterfall; it is one of Hamadan's best-known sights.

دو سنگ‌نبشتهٔ شاهی هخامنشی که کنار هم در رویهٔ تراشیدهٔ تخته‌سنگی بزرگ از گرانیت، در دره‌ای از کوه الوند در
جنوب‌باختری همدان (هگمتانهٔ کهن) کنده شده‌اند. لوحهٔ چپ و بالاتر از داریوش یکم و لوحهٔ راست و پایین‌تر از پسرش
خشایارشاست؛ هر کدام سه ستون خط میخی دارد (پارسی باستان، ایلامی، بابلی). زیر آن‌ها سکویی سنگ‌فرش با پله است و بالاتر
در دره، آبشار گنجنامه.

## The viewpoint and why
The camera stands on the lower paved terrace at the foot of the steps, a little left of the panels, at eye height,
looking up at the boulder: `pos (-0.6, 1.65, 17)`, `look (0.4, 5.1, 0)`, fov 42 (`CAM` in `src/scenes/ganjnameh.js`).
This is the view most photos take: refs `r58.jpg` (the comparison photo, Wikimedia Commons), `r59.jpg`, `r56.jpg`,
`r16.jpg` and `r2/x07.jpg`. In frame: the boulder and panels, the paved terrace, three broad steps and the platform,
the rubble retaining wall on the left with two blue information boards, the green railing, a stone stair and lamp
posts on the right, the slope of granite "woolsack" boulders with dry grass above, poplars along the stream, the far
slopes of Alvand. The waterfall is about 60 m up-valley behind and to the left and cannot be seen from this spot
(build log, photo `r03.jpg`), so it is left out rather than moved into view.

## How it is built
| Part | File(s) | How |
|---|---|---|
| scene, camera, sun, shadows, day/night colours | `src/scenes/ganjnameh.js` | Camera and sun, a static 4096² shadow map fitted round the boulder and terrace, fog and light per theme; debug views `?debug=1&cam=side` / `cam=top`, `?bare=1`. |
| boulder and inscribed panels | `src/scenes/ganjnameh/rock.js` | A dense height grid in the face's own frame: outline polygon read off the terrace photos, a planar dressed field, two recessed panels whose edges fall on grid lines (no gaps), lumps, flakes, vertex-colour weathering and rain streaks; face tilted back 18°. |
| hillside, slope boulders, far hills | `src/scenes/ganjnameh/rock.js` | Height function `hillY`, its ground mesh, rounded woolsack boulders with split joint faces (5 instanced shapes), far Alvand slopes. |
| textures | `src/scenes/ganjnameh/tex.js` | Drawn in code: tileable granite albedo + normal, the two panels (three columns of ~20 lines of abstract wedge signs as a height field, cracks, a quartz vein, drill holes), rubble wall, paving, a grass card. |
| terrace, wall, boards, railings, lamps, grass | `src/scenes/ganjnameh/site.js` | Paving, platform and steps, the leaning rubble wall, two blue boards with unreadable marks, railing, stone stair, lamp posts and glows, a bin, swaying grass cards, the plant list (poplars, a walnut, an elm, shrubs). |
| trees | `src/scenes/ganjnameh/trees.js` | 3D trees copied from the Taq-e Bostan scene: trunks and limbs, crowns of crossed leaf cards, wind sway. |
| night lights | `src/scenes/ganjnameh/light.js` | Copied from the Taq-e Bostan scene: up to 12 spot/point lights, each limited to its own box, added in a material patch at night. |

The trees and night lights are copies of another scene's code rather than `src/lib/` modules.

## Day and night
Day: afternoon sun high over the rock pile right of the crest, a soft fill from the open valley behind the camera.
Night: two warm floods at the boulder's foot aimed up over the panels, a dimmer gold wash on the rest of the face, a
faint cool wash on the rocks above, the lamp heads glowing; the moon where the sun is. No night photo was found, so the
night is tuned by eye and unchecked; the night pass in the brief was never done.

## Eras
`today` only. A second state, `complete` (about 500 BC: the inscriptions freshly cut, covers suggested by the holes
beside them, the royal road with travellers, no modern paving or buildings), was briefed on 15 Dec 2026
(`briefs/2026-12-15-ganjnameh-eras-task.md`) but no work on it was logged and no code for it exists.

## Known gaps
From the build log of 15 Dec 2026 and `docs/scenes/ganjnameh.md`:
- The full day frame was not re-checked after the last change to the boulder's crest.
- A smooth hill "tower" left of the boulder is missing; the poplars are too dark and too near.
- The paving grid and steps, the wall's tone and the flat grey far hills still differ from the photos.
- Night pass not done; no night photo to check against.
- Phone view (375×812) not re-checked after the boulder's shape change; sun and moon in frame on phone not confirmed.
- The cuneiform is abstract wedges, not the real signs; the boards' text is unreadable marks.
- No people or birds yet (the standard asks for `src/lib/people.js` and `src/lib/birds.js` for historic sites).
- No site plan was recorded; positions and sizes are estimated from photos (see NOTES.md).
- The `rock.js` header says the face leans back ~25°; the code uses 18°.

## Frame time
Not measured on the reference machine (M3 Pro, 2560×1600). Last logged (15 Dec 2026, headless, resolution not
recorded): day 5.5 ms, night ~6.2 ms; build ~320 ms; start-up 0.8–1.6 s. First build: day 5.05 ms, start-up 838 ms.

## History of the place
The two inscriptions were cut for the Achaemenid kings Darius I (r. 522–486 BC) and his son Xerxes I (r. 486–465 BC);
apart from the king's name the texts are the same: praise of Ahuramazda, the king's lineage and his titles, each in
three columns of twenty lines in Old Persian, Elamite and Babylonian
([Wikipedia](https://en.wikipedia.org/wiki/Ganjnameh);
[Livius, Darius' inscription](https://www.livius.org/articles/place/gandj-nameh/gandj-nameh-darius-inscription/)).
Xerxes's text alone adds that Ahuramazda is "the greatest god"
([Livius, Xerxes' inscription](https://www.livius.org/articles/place/gandj-nameh/gandj-nameh-xerxes-inscription/)).
The site lies near the ancient road between Ecbatana, the Achaemenid summer capital, and Behistun; the valley seems to
have been the main east–west pass across Alvand before the Hellenistic period, at about 2,000 m
([Livius](https://www.livius.org/articles/place/gandj-nameh/); [Encyclopaedia Iranica, "Ganj-nāma"](https://iranicaonline.org/articles/ganj-nama-)).
The medieval geographer Ebn al-Faqih of Hamadan is the first writer known to mention it
([Encyclopaedia Iranica, "Hamadan vii"](https://iranicaonline.org/articles/hamadan-vii)). Its name, "treasure book", comes from the local belief that the strange signs held the key to
a hidden treasure ([Wikipedia](https://en.wikipedia.org/wiki/Ganjnameh)). In the early 1840s (1220 SH) two French
travellers copied the inscriptions, and their copies were later used in deciphering cuneiform
([Persian Wikipedia](https://fa.wikipedia.org/wiki/گنجنامه)). The site was entered on Iran's national heritage list
in 1310 SH (1932) ([Persian Wikipedia](https://fa.wikipedia.org/wiki/گنجنامه); [Wikipedia](https://en.wikipedia.org/wiki/Ganjnameh)).
Photos on Commons: [Category:Ganjnameh](https://commons.wikimedia.org/wiki/Category:Ganjnameh).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs ganjnameh`).
- `NOTES.md`: measured facts and proportions with their sources, and the inscriptions' published text.
- `CHANGELOG.md`: one entry per round of work. `reviews/` (none yet), `briefs/`: the task briefs and the build log.
