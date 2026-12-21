# «مسجد نصیرالملک» — Nasir al-Mulk Mosque

- **Persian / English:** «مسجد نصیرالملک» / Nasir al-Mulk Mosque  (as in `src/places.js`)
- **Province / country:** فارس / Fars, Iran; city of Shiraz (شیراز)
- **Scene:** `src/scenes/nasir-al-mulk.js`, parts in `src/scenes/nasir-al-mulk/`
- **Live:** https://orapom.github.io/iran-scenes/nasir-al-mulk/ (once published)
- **State:** in progress (run 0, passes 1–3 done; the whole mosque roughed in and walkable; not committed yet)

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
Inside the west prayer hall, in the west side aisle two bays from the south end, eye at 1.55 m, looking east-north-east
across both rows of columns to the window wall (`CAM` in `nasir-al-mulk.js`). It is the classic morning view of the
place (r05, r06, r07): the columns, the tiled vaults, the glowing windows and the coloured pools on the rugs in one
frame. On a phone (tall screen) the camera stands at the south end of the east aisle and looks down it, the windows on
the left and the colonnade receding on the right, as in r11.

## How it is built
Every part is its own file in `src/scenes/nasir-al-mulk/` with `meta` and a standalone `build(ctx)`; the scene file
`src/scenes/nasir-al-mulk.js` places them, sets the light and returns `explore`.

| Part | File(s) | How |
|---|---|---|
| plan numbers | `layout.js` | hall bays, aisles, walls, windows; `SITE` (courtyard, pool, iwans, east wing, entrance) |
| column | `columns.js`; `sculta/gen-column.mjs` → `column.sculta` → `column-mesh.js` | sculta: twisted 12-ridge shaft, foot tongues, necking teeth, palmette capital, carved impost; instanced 12 times |
| hall shell | `hall.js`; `sculta/gen-hall.mjs` → `hall.sculta` → `hall-mesh.js` | sculta: walls with window recesses, niches; vault mass cut by the arch tunnels and a sail dome per bay (pass 3: the side-aisle domes no longer overlap the middle row) |
| hall floor, rugs | `floor.js`, `rugs.js` | tiles; rugs with a pile shader (knot noise, sheen) and per-rug size and tint |
| orosi windows | `windows.js` | glass inside and out; the middle bay's lower leaves open (you can walk through), the six others shut |
| light | `light.js` | the coloured sun through the glass (`GLASS_FN`, `glassPatch`), the bounce map, lamp term, outdoor branch (sky, sun, floodlights by night) |
| beams, lamps | `beams.js`, `lamps.js` | sun shafts as additive sheets; deep brass bowl lamps on rods with an opal disc and a pierced glowing band |
| materials | `mat/*.js` (`tri.js` triplanar base; brick, brick-in, haft-rangi, pink-tile, bannai, paving, roof, stone, vault, hall-wall, column-stone) | canvas textures from `tex/*.js` (no photos), triplanar in world space |
| hall facade | `hall-facade.js` | the courtyard face: 7 tiled pointed frames, haft-rangi panels, banna'i bands, dado, frieze, parapet; roof and 21 low domes |
| courtyard | `courtyard.js` | paving with a hole for the pool; terracotta pots round the pool, small trees at the corners (instanced) |
| pool | `pool.js` | coping, basin, fountain bowl; the water a planar mirror (768x256) mixed with deep green by the view angle |
| ranges | `range.js` | the one-storey ranges round the courtyard (cells or portico, tile faces, dado, vaults, roof, walk) |
| iwan (generic) | `iwan.js`, `muqarnas.js` | pishtaq, two storeys of ghorfeh, a chamber with niches and a back door, a muqarnas hood (tiers of pointed niche cells, staggered, shelves, ridge and a closed backing shell) |
| north iwan | `north-iwan.js` | the rose-pink iwan with its muqarnas (8 tiers) |
| south iwan, turrets | `south-iwan.js`, `turret.js` | the lower iwan in haft-rangi with a blue muqarnas and its two turrets (arched faces, cupola, finial, lamp by night) |
| east wing | `east-wing.js` | the portico of 8 arches and the east hall: 16 sail domes, ribs, 7 plain columns, rugs |
| entrance | `entrance.js` | the street portal (an iwan with a blue muqarnas hood and an open door), the octagonal vestibule with its dome, the vaulted passage to the courtyard |
| doors | `door.js` | old wooden doors (canvas texture) |
| surroundings | `surroundings.js` | the mosque's plain outer masses, the street on the north, the land and generic houses of the quarter |

## Parts (REVIEW-3 part B checklist)
| Part | File | Inside | Outside | Walkable | Status |
|---|---|---|---|---|---|
| Street front, entrance portal | `entrance.js`, `surroundings.js` | – | yes (muqarnas hood, tile panels, door) | yes, from the street | roughed in; tile panels generic, no inscription |
| Entrance vestibule (hashti), passage | `entrance.js` | yes (octagon, dome, passage vault, dado) | roof | yes | roughed in; plain detail |
| Courtyard paving, pool, plants | `courtyard.js`, `pool.js` | – | yes (mirror water, fountain bowl, pots, trees) | yes (not into the water) | built; plant species not identified |
| North (summer) iwan, muqarnas, ghorfeh | `north-iwan.js`, `iwan.js`, `muqarnas.js` | chamber yes; ghorfeh faces only | yes | chamber yes; upper ghorfeh no (no stairs) | roughed in; muqarnas is code, not sculta, and still too regular |
| Turrets | `turret.js` (on the south iwan) | – | yes | no | built; review said "above the north iwan": rejected, they are on the south iwan (r23, r26, r38) |
| South iwan, side arcades | `south-iwan.js`, `range.js` | yes | yes | yes | roughed in |
| Winter (west) prayer hall | `hall.js`, `columns.js`, `windows.js`, `rugs.js`, `lamps.js`, `beams.js`, `floor.js` | yes | `hall-facade.js` (facade, roof, domes) | yes (through the open middle door) | built, keep improving |
| East portico and hall | `east-wing.js` | yes | yes | yes | roughed in; columns generic, domes float a little above the arches |
| Two-storey arcades, rooms round the court, stairs | `range.js`, `iwan.js` | cells only | yes | ground floor only | missing: upper storeys, stairs, rooms behind |
| Roofs | all parts | – | yes | no (one height field: roofs over rooms cannot be walked) | flyable only |
| Doors, ceilings, furnishings everywhere | various | partial | partial | – | partial |
| Explore: walk, collide, fly | `nasir-al-mulk.js` (`explore`) | – | – | yes (0.1 m grid) | done; stairs and roofs missing |

## Day and night
Day: a winter morning soon after sunrise (`?time=08:30`); the hall dim, the windows the brightest thing, the coloured
sun the only strong light inside; outside, the courtyard in low sun, the pool mirroring the iwans. Night: inside the
glass nearly black and the lamps lit (steeper falloff, a pierced glowing band); outside the facades floodlit from below,
the turret lamps lit, the water darker.

## Eras
`today` only.

## Known gaps
- The muqarnas hoods are code-built pointed niche cells, regular and too evenly coloured; the real hoods (r19, r34,
  r35) are deeper, with more varied cell shapes. Not yet sculta relief.
- Upper storeys, stairs and the rooms behind the ranges are missing; roofs can only be flown over (the explorer's one
  height field cannot walk a roof over a room).
- The east wing, the south buildings and the east hall cast no sun shadow (the low 14° sun would shade the hall's
  glass); a stated compromise.
- Inscriptions: none modelled; all bands plain (NOTES.md).
- The middle domes of the hall have a ring of painted cells and star ribs, not sculta relief.
- Night inside is still fairly even; lamp pools are weak.
- The surroundings (houses, street) are generic blocks.
- Banna'i is one texture per surface kind; the pots and trees are generic.

## Frame time
Measured with `?debug=1` at 2560x1600, but on a heavily loaded machine (load average 70–90 from other jobs): opening
view day 9–25 ms, night ~11 ms; courtyard 7–34 ms; inside the iwans and halls 4–10 ms. Not a clean number; re-measure on
a quiet machine. From inside the hall at the set view the rest of the mosque is not drawn (layer 0 off).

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
