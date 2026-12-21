# «باغ شازده» — Shazdeh Garden

- **Persian / English:** «باغ شازده» / Shazdeh Garden (as in `src/places.js`); province «کرمان» / Kerman, city «ماهان» / Mahan
- **Province / country:** Kerman, Iran
- **Scene:** `src/scenes/shazdeh-garden.js`, parts in `src/scenes/shazdeh-garden/`
- **Live:** not yet published (waiting for review)
- **State:** first full build (2026-12-22): day and night, desktop and phone; Codex and orchestrator reviews to come.

## What it is
Shazdeh Garden, near Mahan in Kerman province, is a Qajar-period terraced garden on a slope at the foot of the Jupar
mountains: a walled rectangle with the gatehouse at the lower end, a two-storey pavilion at the upper end and a chain of
pools, cascades and fountains between them. It is one of the Persian Gardens on the UNESCO World Heritage list.

باغ شازده در نزدیکی ماهان در استان کرمان باغی پلکانی از دورهٔ قاجار بر دامنهٔ کوه‌های جوپار است: مستطیلی با دیوار
گرداگرد، سردر در پایین، عمارت دو اشکوبه در بالا و رشته‌ای از آب‌نماها، آبشارها و فواره‌ها در میان آن دو. این باغ یکی
از باغ‌های ایرانی در فهرست میراث جهانی یونسکو است.

## The viewpoint and why
The classic photo (r01, r02): from the gate's raised garden porch at the lower NE end, ~3.5 m over the forecourt,
looking up the central axis (bearing ~214°) over the big pool with its five jets, the chain of cascades and basins
between rubble-stone terrace walls, the flower beds and the rows of tall planes and elms, to the cream two-storey
pavilion at the top with the bare Jupar range behind. Most photos of the garden are taken from here; it shows all of
its parts at once.

از ایوان بالای سردر در پایین باغ، رو به بالای محور میانی: استخر بزرگ با پنج فواره، رشتهٔ آبشارها میان دیوارهای
قلوه‌سنگی، باغچه‌ها و ردیف درختان چنار و نارون، و عمارت دو اشکوبه در بالا با کوه‌های جوپار در پشت.

## How it is built
| Part | File(s) | How |
|---|---|---|
| plan | `src/scenes/shazdeh-garden/layout.js` | the measured plan: 12 terrace walls ~25.5 m apart, 1.3 m each (15.6 m rise), channel, pools, walks, camera |
| site map | `sitemap.js` | The map for the page's «نقشه» panel (`src/lib/sitemap/`): built: the forecourt, the big pool's bay, terraces 1–10, the channel and cascades, the tree rows and side gardens, the upper pool's terrace, the pavilion (outside); not built yet: the pavilion's rooms and upper hall, its roofs and kiosks, the gatehouse, the pool before the gate, the parking. Explore mode comes with it (walk the terraces, posts keep you out of the water and the tree trunks; fly). |
| terraces | `terraces.js` | ground strips per bay (paving, beds, soil), cobble walls with copings, steps both sides, channel rims, basins, hedges, flower cards, terracotta pots; night glow from lamps |
| water | `water.js` | one shader for channel, basins and pools: ripples, jet rings, reflections traced to the tree walls and the pavilion, sun glint, foam; cascade sheets; jets |
| pavilion | `pavilion.js` | central block (10.7 × 9.6 m) with the orsi, balconies and door, moulded arches, brick copings, crest; wings to 53 m with alcoves, kiosks, balustrades; lit glass and floodlit plaster at night |
| mountains | `mountains.js`, `dem.js` | the Jupar range from SRTM (150 m grid, 30 × 33 km), rock/fan/snow by height and slope, fine relief in the normal, own distance haze |
| trees | `trees.js`, `planting.js` | instanced card crowns (planes, elms, pines, cypresses, the dead tree behind the pavilion), wind, crown normals; a gap opens in the leaves on the line to the drawn sun or moon so it is always seen |
| textures | `tex.js` | all generated in code: plaster, cobbles, paving, stone, soil, flowers, noise |
| people | `src/lib/people.js` | 34 visitors on the walks and stairs, city wardrobe |
| scene | `src/scenes/shazdeh-garden.js` | camera, sun light with a shadow map from the real sun, sky heading 214°, day/night colours |

## Day and night
Day: the shared real sky; the sun light comes from the real sun's direction (shadows redrawn when it moves), the drawn
sun is eased into the frame by `src/lib/sky.js`. Night (r25, r26): floodlit pavilion with its coloured orsi glass lit
from inside, lamps at each cascade and basin, glowing jets, lower crowns uplit near the axis, tops dark, visitors as
silhouettes.

## Eras
`today` only.

## Known gaps
- Site map (22 Dec 2026): the gatehouse (its outline on the map is approximate) and the pavilion's inside are not built; the scene's terrace walls are evenly spaced where OSM's steps are not (NOTES.md, "Site map").
- The trees are card crowns; up close they read flatter than real planes, and the leaf colour is even.
- The pool jets are thin smooth columns; real ones break into spray at the top.
- The forecourt in front of the camera (gate porch, its own small pool) is simplified.
- The pavilion's decoration (tile panels, painted ceilings, window joinery) is generalised; no inscriptions are shown
  (none confirmed).
- `src/places.js` puts the garden ~2.5 km south of its true position (see NOTES.md); not changed here.

## Frame time
2560×1600 on the preview machine: ~7.4 ms when quiet, ~10.5 ms day and night with other builds running (load ~23).
Phone (375×812 @2×): ~4.8 ms day, ~4.5 ms night. Start-up 0.8–1.2 s.

## History of the place
The garden was first built on the orders of Mohammad Hasan Khan Sardar Iravani, then governor of Kerman; its buildings
were later raised by Abdolhamid Mirza Naser al-Dowleh, governor of Kerman, between AH 1298 and 1309 (about 1880–1892),
and the work was left half-finished at his death ([fa Wikipedia](https://fa.wikipedia.org/wiki/باغ_شازده)). It is
about 407 m long and 122 m wide, with the gate on two levels at the lower end and a two-storey pavilion at the upper
end ([fa Wikipedia](https://fa.wikipedia.org/wiki/باغ_شازده),
[en Wikipedia](https://en.wikipedia.org/wiki/Shazdeh_Garden)). Its water comes from the small Tigran river
([fa Wikipedia](https://fa.wikipedia.org/wiki/باغ_شازده)). It was registered on Iran's national monuments list on
14 Aban 1353 (1974) ([fa Wikipedia](https://fa.wikipedia.org/wiki/باغ_شازده)), and in June 2011, at the 35th session
of the World Heritage Committee, it was inscribed as part of "The Persian Garden"
([en Wikipedia](https://en.wikipedia.org/wiki/Shazdeh_Garden), [UNESCO 1372](https://whc.unesco.org/en/list/1372)).
Sources disagree on its area (3.5 or 5.5 ha) and its distance from Mahan (2 or 6 km).

## Files here
- `SOURCES.md`: every reference image (56, all non-Commons) and the elevation data. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs shazdeh-garden`).
- `NOTES.md`: facts with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/` (empty), `briefs/`: the task brief.
