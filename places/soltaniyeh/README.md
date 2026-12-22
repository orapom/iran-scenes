# «گنبد سلطانیه» — Dome of Soltaniyeh

- **Persian / English:** «گنبد سلطانیه» / Dome of Soltaniyeh (as in `src/places.js`; province «زنجان» / Zanjan, city
  «سلطانیه» / Soltaniyeh)
- **Province / country:** Zanjan, Iran
- **Scene:** `src/scenes/soltaniyeh.js`, parts in `src/scenes/soltaniyeh/`
- **Live:** https://orapom.github.io/iran-scenes/soltaniyeh/
- **State:** built (`built: true` in `src/places.js`); one commit, `172ea2d` (2026-12-15). A refine round from the
  16 Dec review and a second era (`complete`) were asked for but not done.

## What it is
The Ilkhanid mausoleum of Oljeitu (Sultan Mohammad Khodabandeh) at Soltaniyeh, his capital on the high plain of
Zanjan, built in the early 14th century. It is an octagonal brick building with a two-storey arched gallery, the stumps
of eight minarets round its roof, and a great pointed brick dome sheathed in turquoise glazed tile, one of the largest
brick domes in the world. It is a World Heritage site (2005) and a key monument of Persian architecture of the Ilkhanid
period. Today it stands in its excavated site, usually with restoration scaffolding.

گنبد سلطانیه آرامگاه اولجایتو (سلطان محمد خدابنده)، فرمانروای ایلخانی، در شهر سلطانیه در استان زنجان است که در
آغاز سدهٔ چهاردهم میلادی ساخته شد. بنایی هشت‌ضلعی از آجر با ایوان‌های دو طبقه، پایهٔ هشت مناره بر گرد بام و گنبدی
بزرگ و تیزه‌دار با پوشش کاشی فیروزه‌ای است و از بزرگ‌ترین گنبدهای آجری جهان به شمار می‌رود. این بنا در سال ۲۰۰۵
میلادی در فهرست میراث جهانی یونسکو ثبت شد و از برجسته‌ترین نمونه‌های معماری ایرانی دورهٔ ایلخانی است.

## The viewpoint and why
The camera stands on the plain about 140 m from the building, eye 1.6 m above the ground: `pos (0, 1.6, 140)`,
`look (0, 16.2, 0)`, fov 23° (a long lens). It looks over a low wall of dressed stone and a bank of tall dry grass at
the building almost square on, turned −6° so the front face looks back a little to the left. The building's foot is
hidden in the grass because it stands 7 m down in its excavated site. This is the classic view most photos use; the
main day reference is `refs/r17.jpg` (the building fills about 50 % of its width; about 45 % in the scene), the night
reference `refs/r16.jpg`. The long lens lets the building fill the frame as in those photos.
On a phone (aspect below 0.8) the fov widens to `max(1.3 × 23°, 2·atan(0.17 / aspect))` so the whole octagon stays in
frame.

## How it is built
| Part | File(s) | How |
|---|---|---|
| camera, sun, materials, shadows | `src/scenes/soltaniyeh.js` | Camera and phone fov; sun from the front-left (`LIGHT_DIR` −0.62, 0.64, 0.46) so two faces are lit; static 4096² soft shadow map over ±42 m round the building; day and night colours. `masonry()`: brick with shader weathering (rain streaks, repair patches, erosion crust, putlog holes, damp and salt, glaze patches on the minarets); `inner` variant for the gallery corridor; `tiles()` for glazed panels with losses; `domeMaterial()`: procedural tile courses, worn bands, lost tile, 16 cusped medallions, lattice band. Debug hook `window.__solt`. |
| building | `src/scenes/soltaniyeh/building.js` | Geometry in metres: octagon with blind arches in the lower storey, gallery of three pointed arches a face over a 3.4 m deep vaulted corridor, two-tier eroded muqarnas cornice, 16-sided drum, lathed pointed dome, finial, south annex, eight minaret stumps of measured heights, instanced scaffolding (ring, ladder, tower, railing). |
| land, grass, wall, village, mountains | `src/scenes/soltaniyeh/land.js` | `heightAt()` (verge, bank, site sunk 7 m, plain rising to the hills); `ground()`; instanced dry grass with seed heads (7500 near, 12 000 far, 1500 verge weeds) swaying in the wind; 5000 yellow flowers; `stoneWall()` of dressed blocks with rough field stones; `village()` with lit windows at night; `treeList()`; `mountains()` on a 2600 m arc. |
| textures | `src/scenes/soltaniyeh/tex.js` | Canvas and data textures only: brick (22 cm bricks, 6.25 cm courses, putlog holes, repairs, salt), star-and-cross tile panels, four-channel noise. Nothing is loaded. |
| trees | `src/scenes/soltaniyeh/trees.js` | Instanced poplar, elm, willow and mulberry groups; copied from the Masuleh scene's tree code (its header comment is stale). |

## Day and night
- **Day:** high sun on the left, a little behind the camera, so the front and left faces are lit.
- **Night** (modelled on `refs/r16.jpg`): the gallery arches glow warm yellow from inside; three lamps at the foot of
  each face throw pools of light up the lower storey; the piers and cornice stay dark; the dome is a dim, cold,
  unevenly lit blue; a few town windows are lit; the wall and grass are moonlit.

## Eras
`today` only. A brief (file date 2026-12-15, in `briefs/`) asks for a second era, `complete` (about AD 1313: the eight
minarets at full height, the dome and tiles complete, the citadel walls and the Ilkhanid complex). No log or code for it
exists; it has not been done. Evidence for it would go in SOURCES.md.

## Known gaps
From the last build log:
- The brick reads a little pinker than r17's hazy buff.
- The lower storey's central portal is mostly hidden by the grass.
- The wall top has fewer stones than in r17.
- The night dome is a brighter cyan than r16's pale blue-white.

From the 16 Dec review (`reviews/2026-12-16-codex-codex.md`; points 1, 3 and 7 confirmed by the orchestrator in
`briefs/2026-12-16-later.md`), not worked on yet:
1. The large pointed blind arch under the middle gallery bay, with narrow slots beside it, does not read.
2. The gallery reveals are too shallow and the pale sill panels are missing (r15, r10).
3. Two shafts on the right are too wide and banded; r17 shows slimmer, vertically ribbed shafts with plain tops.
4. Night: arches too uniformly amber, broad blue wash on the dome; r16 shows varied bays, local highlights, scaffold
   shadows.
5. The dome's medallion band is too large and blue (r3); the cornice reads as repeating beige teeth (r13, r14).
6. The foreground's smooth blocks and even grass dominate the lower third on phones.
7. The stepped finial is too prominent; r17 and r15 show a thin mast.

Older: no pollarded trees or walkway round the site; `trees.js` has a stale header comment; frame time is over the
project budget.

## Frame time
Measured 15 Dec 2026 (last pass), headless with the project screenshot tool, not on the reference laptop:

| View | Day | Night |
|---|---|---|
| Desktop 2560×1600 | 7.5 ms | 8.4 ms |
| Phone | 4.1 ms | 4.8 ms |

Start-up about 1.0–1.2 s. Over the ~6 ms project budget; not measured yet on the M3 Pro reference machine.

## History of the place
Soltaniyeh («سلطانیه») was built as the capital of the Mongol Ilkhanid rulers of Iran in the early
14th century, on a high plain in what is now Zanjan province ([Wikipedia: Soltaniyeh](https://en.wikipedia.org/wiki/Soltaniyeh)).
The earlier Ilkhan Arghun had used the site as a summer capital; his son Oljeitu (Muhammad Khodabandeh) made it his
capital and built his own mausoleum there ([Wikipedia: Dome of Soltaniyeh](https://en.wikipedia.org/wiki/Dome_of_Soltaniyeh)).
Persian Wikipedia gives the building years as 1302–1312 (703–713 AH); English Wikipedia gives 1307–1313
([fa](https://fa.wikipedia.org/wiki/گنبد_سلطانیه), [en](https://en.wikipedia.org/wiki/Dome_of_Soltaniyeh)).
The dome is double-shelled, about 50 m high and almost 25 m across; Persian Wikipedia gives a height of 48.5 m and an
inner span of 25.5 m, with eight minarets round the dome. The decoration was done in two phases: first brick and tile,
then, by the sultan's order, the tilework was covered with a plaster coat
([fa](https://fa.wikipedia.org/wiki/گنبد_سلطانیه)). After Oljeitu's death the city declined steadily and is now
largely ruins round the mausoleum ([en](https://en.wikipedia.org/wiki/Soltaniyeh)). The building has been under long
restoration, which is why scaffolding is part of its familiar look. In 2005 Soltaniyeh was inscribed on the UNESCO
World Heritage List ([UNESCO 1188](https://whc.unesco.org/en/list/1188/)). Photos:
[Commons category](https://commons.wikimedia.org/wiki/Category:Soltaniyeh_Dome).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs soltaniyeh`).
  The photo URLs were not recorded when the images were saved; the source pages of `refs/web/` are under "Other
  sources".
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
