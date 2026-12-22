# «مسجد نصیرالملک» — Nasir al-Mulk Mosque

- **Persian / English:** «مسجد نصیرالملک» / Nasir al-Mulk Mosque  (as in `src/places.js`)
- **Province / country:** فارس / Fars, Iran; city of Shiraz (شیراز)
- **Scene:** `src/scenes/nasir-al-mulk.js`, parts in `src/scenes/nasir-al-mulk/`
- **Live:** https://orapom.github.io/iran-scenes/nasir-al-mulk/ 
- **State:** in progress (run 0, passes 1–5; the ground floor on its measured plan, walkable; upper floor, stairs and side rooms missing)

## What it is
The Nasir al-Mulk Mosque is a Qajar mosque in the old Gowd-e Arabān quarter of Shiraz, built from 1876 to 1888. It is
known as the "Pink Mosque" for the rose-pink of its tiles, and above all for its west prayer hall (shabestan): two rows
of spiral-fluted stone columns under tiled vaults, and on the courtyard side seven bays of wooden orosi windows filled
with coloured glass. On clear mornings the low sun comes through the glass and lays streaks of red, blue, yellow and
green across the rugs and up the columns. It is still a working mosque.

مسجد نصیرالملک مسجدی از دورهٔ قاجار در محلهٔ گود عربان شیراز است که ساخت آن از سال ۱۸۷۶ تا ۱۸۸۸ میلادی طول کشید. این
مسجد را به‌سبب رنگ صورتی کاشی‌هایش «مسجد صورتی» هم می‌نامند و بیش از همه به شبستان غربی‌اش شناخته می‌شود: دو ردیف ستون
سنگی با شیارهای مارپیچ زیر طاق‌های کاشی‌کاری‌شده، و در سوی حیاط هفت دهانه ارسی چوبی با شیشه‌های رنگی. در بامدادهای
صاف، آفتاب کم‌ارتفاع از میان شیشه‌ها می‌گذرد و نوارهایی سرخ، آبی، زرد و سبز بر فرش‌ها و ستون‌ها می‌اندازد. این مسجد
هنوز محل نماز است.

## The viewpoint and why
Inside the west prayer hall, in the west aisle near its north end, eye at 1.55 m, looking across both rows of columns to the
window wall and on to the tiled qibla wall (`CAM` in `nasir-al-mulk.js`). It is the classic morning view of the place (r04,
r07, r10, r11): columns, vaults, glowing windows and coloured pools in one frame. On a phone the camera stands in the middle
aisle and faces one whole window, a column beside it and the pools on the rugs in front (r10).

## How it is built
Every part is its own file in `src/scenes/nasir-al-mulk/` with `meta` and a standalone `build(ctx)`; the scene file places
them, sets the light and returns `explore`. The plan's numbers are in `layout.js` (+x the qibla, -z the court).

| Part | File(s) | How |
|---|---|---|
| column | `columns.js`; `sculta/gen-column.mjs` → `column.sculta` → `column-mesh.js` | sculta: twisted flutes, upright flutes, foot, teeth, palmettes as lofts, carved impost; instanced, every other shaft mirrored; the finest relief only near the eye |
| hall shell | `hall.js`; `sculta/gen-hall.mjs` | sculta: walls with recesses and niches; vault mass cut by four-centred tunnels and a sail dome per bay |
| hall surfaces | `mat/vault.js` + `tex/vaults.js`; `mat/hall-wall.js` + `tex/tile-wall.js` | each tiling laid by where a point is in its bay |
| windows | `windows.js`, `tex/window.js` | the glass drawn pane by pane; four designs in one atlas, which also colours the sun |
| light, beams | `light.js`, `beams.js` | sun through the glass, bounce map, lamps, outdoor light |
| rugs, lamps, floor | `rugs.js` + `tex/rugs.js`, `lamps.js`, `floor.js` | seven rugs, a runner; copper dishes; blue tiles |
| courtyard fronts | `front.js` (shared), `hall-facade.js`, `niche.js`, `mat/spandrel.js`, `mat/strip.js`, `mat/frieze.js`, `mat/haft-rangi.js`, `mat/pink-tile.js` | arches, spandrels, pier strips, band, dado, coping |
| south iwan, lanterns | `south-iwan.js`, `turret.js` | pishtaq, five-sided recess, side niches |
| north front and iwan | `north-iwan.js` | two storeys, the cross-shaped chamber, star vault (`tex/facade.js`) |
| muqarnas | `muqarnas.js`; `sculta/gen-muqarnas.mjs` (arm, south, niche, portal); `mat/muqarnas.js` | sculta tiers of cells |
| east wing, brick vaults | `east-wing.js`, `bay-vault.js` | portico, hall with 7 columns |
| entrance | `entrance.js` | portal, vestibule, bay |
| upper rooms (outside only) | `upper-rooms.js`, `mat/lattice.js` | |
| courtyard, pool, plants | `courtyard.js`, `pool.js`, `plants/*.js` | |
| roofs, surroundings | `roof-cupolas.js`, `surroundings.js`, `quarter-data.js` | the quarter's true outlines (OpenStreetMap), heights assumed |
| site map | `sitemap.js` | |

## Parts (REVIEW-3 part B checklist)
| Part | File | Inside | Outside | Walkable | Status |
|---|---|---|---|---|---|
| Street front, entrance portal | `entrance.js`, `surroundings.js` | – | yes | yes, from the alley | built on the plan; tile panels generic, no inscription |
| Vestibule (hashti), entrance bay | `entrance.js` | yes | roof | yes | built; plain brick detail, no furnishing |
| Courtyard, pool, plants | `courtyard.js`, `pool.js`, `plants/` | – | yes | yes (not into the water) | built; plants simple |
| North iwan: arch, cross-shaped chamber, muqarnas, mihrab niche | `north-iwan.js`, `muqarnas.js` | yes | yes | yes | built; muqarnas cells still too regular, star vault simplified |
| North front, two open ground-floor rooms | `north-iwan.js` | yes (bare) | yes | yes | built |
| North front, upper rooms and galleries | `north-iwan.js`, `upper-rooms.js` | **no** | yes | no | missing inside |
| South iwan, its niches | `south-iwan.js`, `niche.js` | yes | yes | yes | built; doors shut |
| Lanterns (on the south iwan) | `turret.js` | open lantern | yes | no | built; stair missing |
| Winter (west) prayer hall | `hall.js` and its parts | yes | yes | yes (middle door) | built; mihrab muqarnas, the shelves and other furnishings missing |
| East portico | `east-wing.js` | yes | yes | yes | built |
| East prayer hall | `east-wing.js` | yes | yes | yes (two doors) | built plainly; windows, side recesses, exhibits missing |
| South door's vestibule (portico's south bay) | `east-wing.js` | bay only | no | no | missing: its door, the way out |
| Stairs (by the entrance, north-east, to the lanterns) | – | no | – | no | missing (on the site map) |
| Rooms north-east of the iwan, well chamber | – | no | massed | no | missing (on the site map) |
| Roofs | `hall-facade.js`, `east-wing.js`, `roof-cupolas.js` | – | yes | no | seen flying only |
| Site map | `sitemap.js` | – | – | – | current |

## Day and night
Day: a winter morning soon after sunrise (`?time=08:30`); the hall dim, the windows the brightest thing, the coloured
sun the only strong light inside; outside, the courtyard in low sun, the pool mirroring the iwans. Night: inside the
glass nearly black and the lamps lit (steeper falloff, a pierced glowing band); outside the facades floodlit from below,
the turret lamps lit, the water darker.

## Eras
`today` only.

## Known gaps
- The upper floor, the three stairs, the well chamber, the rooms north-east of the iwan: not built (greyed on the site map).
- Muqarnas: real relief, but one kind of cell in even tiers; the real hoods (r34, r35) mix stars, kites and hanging points.
- No inscriptions: the bands carry scrollwork, the banna'i lozenges are plain (NOTES.md#inscriptions).
- The mihrab has a plain tiled niche, not its muqarnas (r13). The upright flutes meet the spiral with a visible change of
  shade. No people. No furnishings except rugs and lamps.
- The star vault, the outdoor tile panels and the floral vault tiles are in the right places and colours but are generic
  drawings, not the real panels. Only three colourings for the six side windows.
- The plan was read from a small published picture (±0.15 m); domes' crowns, the upper storeys' insides and the
  neighbours' heights are estimates.

## Frame time
Not confirmed within the ~6 ms budget. Measured on 22 Dec 2026 at 2560x1600 on a machine loaded by other jobs (load
18–60), so only the comparison means anything: this version's opening view at best 10–14 ms, the version live before it
11–14 ms in the same minutes; with the scene hidden 2–3 ms. 958 k triangles before the relief's level of detail. Phone view
4–5 ms. Re-measure on a quiet machine.

## History of the place
The mosque was built in Shiraz between 1876 and 1888, in the Qajar period, by order of a local notable of the city,
and is still held by its family endowment (waqf). It stands in the Gowd-e Arabān quarter of the old city. Its builders used much rose-pink tilework, unusual for the time, which gave it its popular name, and set
coloured glass in the orosi windows of the west prayer hall; the hall's twelve spiral stone columns are often said to
stand for the twelve Imams. The east prayer hall with its portico, the courtyard with its long pool, the tall north iwan with its rose-pink muqarnas, the lower south iwan with its two turrets and the entrance from the street on the north complete the plan. Sources:
[Wikipedia (en)](https://en.wikipedia.org/wiki/Nasir_al-Mulk_Mosque),
[Wikipedia (fa)](https://fa.wikipedia.org/wiki/مسجد_نصیرالملک), Wikishia and Beytoote (SOURCES.md), the plan in an IUST journal paper (p01).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs nasir-al-mulk`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
