# «باغ شازده» — Shazdeh Garden

- **Persian / English:** «باغ شازده» / Shazdeh Garden (as in `src/places.js`); province «کرمان» / Kerman, city «ماهان» / Mahan
- **Province / country:** Kerman, Iran
- **Scene:** `src/scenes/shazdeh-garden.js`, parts in `src/scenes/shazdeh-garden/`
- **Live:** https://orapom.github.io/iran-scenes/shazdeh-garden/
- **State:** second pass (2026-12-22): the garden rebuilt on its true plan; walkable and flyable. See CHANGELOG.md.

## What it is
Shazdeh Garden, near Mahan in Kerman province, is a Qajar-period terraced garden on a slope at the foot of the Jupar
mountains: a walled rectangle with the gatehouse at the lower end, a two-storey pavilion at the upper end and a chain of
pools, cascades and fountains between them. It is one of the Persian Gardens on the UNESCO World Heritage list.

باغ شازده در نزدیکی ماهان در استان کرمان باغی پلکانی از دورهٔ قاجار بر دامنهٔ کوه‌های جوپار است: مستطیلی با دیوار
گرداگرد، سردر در پایین، عمارت دو اشکوبه در بالا و رشته‌ای از آب‌نماها، آبشارها و فواره‌ها در میان آن دو. این باغ یکی
از باغ‌های ایرانی در فهرست میراث جهانی یونسکو است.

## The viewpoint and why
The classic photo (r01, r02, r09): from the gate at the lower NE end, 4 m over the forecourt (solved from r01, NOTES.md),
looking up the central axis (bearing ~215°) over the big pool with its five jets, the chain of cascades and basins
between rubble-stone terrace walls, the flower beds and the rows of tall planes and elms, to the cream two-storey
pavilion at the top with the bare Jupar range behind. Most photos of the garden are taken from here; it shows all of
its parts at once.

از ایوان بالای سردر در پایین باغ، رو به بالای محور میانی: استخر بزرگ با پنج فواره، رشتهٔ آبشارها میان دیوارهای
قلوه‌سنگی، باغچه‌ها و ردیف درختان چنار و نارون، و عمارت دو اشکوبه در بالا با کوه‌های جوپار در پشت.

## How it is built
| Part | File(s) | How |
|---|---|---|
| plan | `layout.js` | the measured plan (NOTES.md, "Plan"): 11 walls, bays of 23–33 m, channel, pools, steps, ramps, court, camera |
| shared light and stone | `context.js`, `geo.js`, `tex.js` | the light of the moment, the stonework's materials with their night lamps, geometry helpers, all textures drawn in code |
| terraces | `terraces.js` | field-stone walls, brick steps, ramps, side walls, hedges, paving, beds' edging, pools' rims, the court |
| water | `water.js` | channel, big pool with its shallow sheet, upper pool (reflections traced to the tree walls), cascades in separate streams over dark brick |
| fountains | `jets.js` | five uneven jets in each pool, low ones in the channel: stem, falling drops, splash |
| flowers, pots | `beds.js`, `pots.js` | a different planting on each terrace; ~150 pots |
| lamps | `lamps.js` | lights on the side walls, lantern posts |
| trees | `trees.js`, `planting.js` | leafy cores with a shell of leaf sprays; planes, cypresses, elms, poplars, fruit trees, the dead tree; ~700 trees and shrubs, floodlights baked per spray |
| outer wall and desert | `boundary.js` | mud-plastered wall with bastions, the curved back wall, the gravel outside |
| pavilion | `pavilion.js`; `walls.js`, `joinery.js`, `indoors.js`, `furniture.js` | the whole building from the survey's plans: façades, rooms on two floors, stairs; walls with arched openings, orsi and doors, room materials, furnishings |
| gatehouse | `gatehouse.js`, `gate-tiles.js`, `gate-plan.js` | both fronts, passage and vestibule dome, rooms on two floors, stair, verandas; tilework drawn in code from the photos |
| front | `front.js` | the long front buildings, corner towers, lane, court with the oval pool, entrance walk, car park |
| mountains | `mountains.js`, `dem.js` | the Jupar range from SRTM: 150 m grid, 50 m over the axis |
| site map | `sitemap.js` | areas from `layout.js`, roads and footways from OpenStreetMap; `built` flags kept current |
| people | `src/lib/people.js` | visitors on the walks and the court, city wardrobe |
| scene | `src/scenes/shazdeh-garden.js` | assembles the parts; camera, sun light and shadows, explore mode |

## Day and night
Day: the shared real sky; the sun light comes from the real sun's direction (shadows redrawn when it moves). The strip of
sky over the axis is only ~12° wide, so the drawn sun and moon are kept within it (their height stays real). Night
(r25–r28, r42): warm lamps along the side walls, cascades lit from their feet, a few trees floodlit green or amber,
visitors as silhouettes, the pavilion lit.

## Eras
`today` only.

## Known gaps
- Not built (greyed on the site map): the rooms inside the front buildings, the pavilion's basement, the bath and
  service buildings at the upper corners.
- The inner stairs of the pavilion and of the gatehouse are placed by estimate; its rooms' furniture follows photos of some rooms, not of each.
- Up close leaves and flowers are cards; shrubs in pots are simple.
- One inscription is shown, the name over the gate's door (NOTES.md); its smallest line is left out as illegible.
- `src/places.js` puts the garden ~2.5 km south of its true position (see NOTES.md); not changed here.

## Frame time
2560×1600 on the preview machine while many other builds ran (load 25–50), best of 25 frames, the version before and
this one measured in turn: 8.8–11.7 ms now, 6.9–14.4 ms before. So it is over the ~6 ms target as measured there, and
probably 1–2 ms dearer than before; the trees are ~3 ms of it. To be measured again on a quiet machine, and the foliage
thinned further if it stays over. Walking and flying at 1280×800: 3–8 ms. Start-up ~1.2–1.6 s.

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
- `SOURCES.md`: every reference image (86, all non-Commons) and the elevation data. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs shazdeh-garden`).
- `NOTES.md`: facts with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/` (empty), `briefs/`: the task brief.
