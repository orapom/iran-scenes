# «سی‌وسه‌پل» — Si-o-se-pol

- **Persian / English:** «سی‌وسه‌پل» / Si-o-se-pol (as in `src/places.js`); city «اصفهان» / Isfahan
- **Province / country:** «اصفهان» / Isfahan, Iran
- **Scene:** `src/scenes/si-o-se-pol.js`, parts in `src/scenes/si-o-se-pol/`
- **Live:** https://orapom.github.io/iran-scenes/si-o-se-pol/
- **State:** built (`built: true` in `src/places.js`; all scene files committed)

## What it is
Si-o-se-pol ("thirty-three bridges"), officially the Allahverdi Khan Bridge, is the Safavid two-storey arched bridge
over the Zayandeh River in Isfahan, built about 1599–1602 for Shah Abbas I under the supervision of his commander
Allahverdi Khan. About 298 m long, it carries the Chahar Bagh axis across the river and is the largest of Isfahan's
historic bridges; its lit arches reflected in the river are one of the best-known images of Iran.

سی‌وسه‌پل، با نام رسمی پل الله‌وردی‌خان، پل دوطبقهٔ طاق‌دار دورهٔ صفوی بر زاینده‌رود در اصفهان است که در حدود
سال‌های ۱۵۹۹ تا ۱۶۰۲ میلادی به دستور شاه‌عباس یکم و با سرپرستی سردارش الله‌وردی‌خان ساخته شد. این پل نزدیک به
۲۹۸ متر درازا دارد، محور چهارباغ را از روی رودخانه می‌گذراند و بزرگ‌ترین پل تاریخی اصفهان است؛ طاق‌های روشن آن
و بازتابشان در آب از شناخته‌شده‌ترین تصویرهای ایران است.

## The viewpoint and why
- **Desktop ("wide"):** standing on the water at the foot of the upstream (west) face, eye 1.7 m above the water,
  looking along the face (`pos (0, 1.7, 0)`, `look (-3, 3.2, -40)`, fov 44°). The bridge recedes to the left at a
  steep angle; the three south spans and their round stone tower are close on the right, and the 33 arches run
  off toward the north bank. This is the classic view most photos take: r07 (the main reference) and r03.
- **Phone ("tall", aspect < 0.8):** 15.5 m off the face near the south end, looking 50 m down the bridge
  (`bridgeToWorld(2.5, 1.9, 15.5)` → `bridgeToWorld(-50, 6.2, 0)`), fov widened 1.3× by the engine. The tower sits
  about 60 % across the frame and the masonry fills about 30 % of its height (compare the tall frame r09).
- The sun (by day) or moon (by night) is placed where the real light direction falls in each view and clamped into
  the frame.

## How it is built
One part to a file in `src/scenes/si-o-se-pol/`, each with `meta` and a `build(ctx)` that works alone in the part viewer.

| Part | File |
|---|---|
| views, light, shadows, assembly | `../si-o-se-pol.js` |
| sizes, plan and geometry helpers | `kit.js`; shared uniforms, textures, materials: `context.js` |
| lower storey: spans, piers, cones, landings | `arcade.js` |
| upper storey: galleries and the walls toward the deck | `gallery.js` |
| eight stone towers | `towers.js` |
| corridor under the deck, stepping stones | `corridor.js` |
| stairs from the galleries to the corridor | `stairs.js` |
| pavilion at mid-bridge | `pavilion.js` |
| barred and blind windows | `windows.js` |
| deck, walks, approaches, quays, promenades | `ground.js` |
| river (planar mirror) and weir | `water.js`, `weir.js` |
| hills from elevation data | `horizon.js`, `horizon-data.js`, made by `dem-horizon.mjs` |
| brick and stone shaders | `masonry.js`, `tex.js` |
| trees, city, lamps, clouds | `trees.js`, `city.js`, `clouds.js` |
| people (shared library) | `people.js` |
| walking floors and walls | `walk.js` |
| site map | `sitemap.js`, `sitemap-osm.js` |

## Explore and map
Walk the deck, both galleries, the pavilion, the approaches, promenades and quays; go down either stair to the corridor under the
deck and cross on the stepping stones, or come in from the landing by the weir; fly up to 130 m. The map has two floors, every span,
passage, bay, tower and stair, and the squares, parks and buildings around (not built yet, hatched).

## Day and night
- **Day:** a late-afternoon sun from the west (left) rakes the brick under a broken cloud layer; the sun disc is drawn
  at 0.62× the engine's size with its glare dimmed. Water a clean blue-green (`#2f6a86`).
- **Night** (from night photos r10, r11, r12): each lower vault and upper cell glows amber on its soffit from its own
  lamp strength (0.7–1.15), the feet and panel faces stay dark, the light falls off toward the middle of the bridge;
  the lit arches double in dark blue water (`#03070d`), street lamps line both promenades, city windows are lit and
  the moon glitters on the water.

## Eras
`today` only.

## Known gaps
- The pavilion's two rooms are closed: no interior yet.
- The banks are straight; the parks, squares and buildings around are generic trees and blocks, not the real ones on the map.
- Which deck bays have doors is only known roughly (about every sixth).
- The drinking-water niche is missing (place unknown).
- The sunlight on the brick keeps its fixed low angle from the left while the sun's disc follows the clock.
- Water colour follows the owner's order (clean blue), not a photo.

## Frame time
22 Dec 2026, 2560x1600, on a very busy machine (load average 15-55), alternating with the version live before it, three runs each, means of 60
frames: this version 9.0-17.5 ms by day and 7.8-11.9 ms by night; the one before 6.7-12.4 ms by day and 11.3-12.7 ms by night. No
clear difference, and no valid check of the ~6 ms budget: measure again on a quiet machine. Start-up 0.7-1.2 s.

## History of the place
The bridge was built over the Zayandeh River in Isfahan, the Safavid capital, for Shah Abbas I; English Wikipedia
gives 1599–1602, while Persian Wikipedia dates the idea to 1008 AH and the order to finish it to 1011 AH
([en](https://en.wikipedia.org/wiki/Si-o-se-pol), [fa](https://fa.wikipedia.org/wiki/سی‌وسه‌پل)). The work was
supervised by Allahverdi Khan, Shah Abbas's commander-in-chief, of Georgian origin, after whom the bridge is officially
named; Persian Wikipedia names the designer as Ostad Hossein Bana Esfahani
([fa](https://fa.wikipedia.org/wiki/سی‌وسه‌پل)). It was built to serve both as a bridge and as a dam, with two
superimposed rows of arches; English Wikipedia gives a length of 297.76 m and the popular name means "bridge of
thirty-three [spans]" ([en](https://en.wikipedia.org/wiki/Si-o-se-pol)). It carried the Chahar Bagh avenue across the
river and linked the city to the Armenian quarter of New Julfa ([en](https://en.wikipedia.org/wiki/Si-o-se-pol)).
In the Safavid period it hosted the Ab-pashan water festival and the Armenians' Khaj-shooyan ceremony
([fa](https://fa.wikipedia.org/wiki/سی‌وسه‌پل)). Sources differ on its size: Persian Wikipedia gives 295 m long and
14 m (infobox 13.75 m) wide ([fa](https://fa.wikipedia.org/wiki/سی‌وسه‌پل)). It was entered on Iran's national
heritage list as no. 110 on 15 Dey 1310 SH ([fa](https://fa.wikipedia.org/wiki/سی‌وسه‌پل)). In droughts (2000–02
and 2013) the river was dammed upstream to supply water to Yazd province
([en](https://en.wikipedia.org/wiki/Si-o-se-pol)). Photos: [Commons category](https://commons.wikimedia.org/wiki/Category:Si-o-se_Pol).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs si-o-se-pol`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
- Survey notes: `docs/si-o-se-pol.md`.
