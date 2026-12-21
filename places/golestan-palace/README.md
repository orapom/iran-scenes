# «کاخ گلستان» — Golestan Palace

- **Persian / English:** «کاخ گلستان» / Golestan Palace (as in `src/places.js`); city «تهران» / Tehran
- **Province / country:** «تهران» / Tehran, Iran
- **Scene:** `src/scenes/golestan-palace.js`, parts in `src/scenes/golestan-palace/`
- **Live:** https://orapom.github.io/iran-scenes/golestan-palace/
- **State:** built (pass 2, commit 49a325a, 2026-12-15). A refine round asked for on 2026-12-16 has not been done yet.

## What it is
The Golestan Palace is the Qajar royal palace in the old citadel (arg) of Tehran: a walled garden with long pools and
plane trees, ringed by halls and pavilions faced with polychrome haft-rangi tiles, mirror work and carved stone. The
scene looks down the garden's long pool to the Takht-e Marmar, the open Marble Throne iwan with its twisted columns,
mirror hall and marble throne. The palace was the seat of the Qajar shahs and is a UNESCO World Heritage Site (2013).

کاخ گلستان کاخ شاهی قاجار در ارگ کهن تهران است: باغی محصور با حوض‌های بلند و درختان چنار که تالارها و عمارت‌هایی با
کاشی هفت‌رنگ، آینه‌کاری و سنگ‌تراشی گرداگرد آن را گرفته‌اند. این صحنه از سر حوض بلند باغ به «ایوان تخت مرمر» می‌نگرد، ایوانی
باز با ستون‌های پیچان، تالار آینه و تخت مرمرین. کاخ گلستان مقر فرمانروایی شاهان قاجار بود و در سال ۲۰۱۳ در فهرست میراث
جهانی یونسکو ثبت شد.

## The viewpoint and why
The camera stands at the south end of the long garden pool, eye 1.75 m above the paving, and looks north down the
water and its row of fountain heads to the Takht-e Marmar iwan, which faces south and stands about 75 m away
(`pos (0, 1.75, 1.2)`, `look (0, 5.2, -74)`, fov 46°). Plane trees, pines and cypresses line both walks, green
cast-iron lantern standards stand along their outer edges, the two-storey tiled wings run left and right of the iwan,
and the pale bulk of a modern office block shows above the roofs, as it does in nearly every photo from this spot.
On a phone the same spot and lens are used, tilted up 0.075 rad so less of the near kerb shows.

This is the classic view: most photos are taken from here (Commons `m05`, `m08`, `m09`; about 15 photo-site shots;
travel-site `x13`, `x15`), and the facade lies doubled in the water. The best day photo from the spot is `refs/x/f79`;
`refs/x/x14` was used to measure the iwan.

## How it is built
Every texture is drawn on a canvas or as data at start-up; no image files are loaded.

| Part | File(s) | How |
|---|---|---|
| camera, sky, light, day/night | `src/scenes/golestan-palace.js` | Camera and sky; the sun's direction from where its disc is drawn on screen; one sun `DirectionalLight` with a 4096² `PCFShadowMap` fitted round garden and palace front, drawn once (`autoUpdate = false`); fog, hemisphere light, sun or moon colour; debug hook `window.__golestan` with `?debug=1`. |
| Takht-e Marmar front (60 × 15 m) | `src/scenes/golestan-palace/palace.js` | Extruded wall slabs with holes for windows, recesses, door niches and the 14 m iwan opening; stone piers, platform, cornice, coping, eave, central steps, downpipes, hipped zinc roofs. One painted 4096 × 1024 sheet with planar UVs covers the front. `facadeMaterial` adds weathering, recess occlusion and the night floodlight fans and window glow. |
| iwan, columns, mirror hall, throne | `src/scenes/golestan-palace/palace.js` | Two twisted "rope" columns (six strands round a shaft, lathe base and capital) under a tile-and-mirror lintel; a 7.1 m deep mirror hall painted as an atlas, with per-facet tilt in `mirrorMaterial`; the throne from boxes and cylinders with seven figure supports; white curtains; a glass screen. |
| tile, brick, windows | `src/scenes/golestan-palace/paint.js` | Painting helpers in metres: pointed arches, generic haft-rangi panels (yellow, cream, blue, pink grounds, vines, rosettes, cobalt borders), lion-and-sun and bird roundels, buff brick, carved dado, sash windows, mirror mosaic. Each call paints colour plus a data sheet (night glow, roughness, relief → normal map). |
| garden, pool edge, lanterns, wings, office block | `src/scenes/golestan-palace/garden.js` | Grey limestone walks, lawn, pool coping and fountain heads, instanced jets, weathered tan pots with agave, two types of instanced lantern standard with night glow sprites, the low green railing, a few visitors, the Qajar side wings, and the modern office block (canvas front of blue-grey bands and window ribbons, roof plant, masts). `plants()` lists every tree and bush. |
| trees | `src/scenes/golestan-palace/trees.js` | Adapted from the Masuleh and Si-o-se-pol trees: tapered trunks with limbs, crowns of leaf-card clumps with lobed plane leaves, lit as one crown, swaying; two instanced draws. |
| pool water | `src/scenes/golestan-palace/water.js` | A three.js `Reflector` at 0.36 screen resolution, adapted from Si-o-se-pol's river: clear shallow water near the camera turning to mirror further off, ripple rings round each fountain, breeze ruffle, capped sun glint. Stars and glow sprites are kept out of the mirror. |
| stone and noise textures | `src/scenes/golestan-palace/tex.js` | Cream limestone (eave, steps, columns, coping) and a tiling noise sheet, from Si-o-se-pol. |

## Day and night
- **Day:** a clear Tehran morning. The sun disc is drawn high in the gap between the tree crowns, a little right of
  the axis, fully in frame on desktop and phone. The light that casts shadows comes from the east, high, raking the
  south-facing tile. The disc's place is a design choice: looking north, a real sun never stands there.
- **Night:** a warm wash from floodlights at the foot of each pier fans up the tile, the windows glow, the mirror hall
  glows gold and the lanterns are lit; lanterns and facade are doubled in the still water; a dim moonlight replaces the
  sun; the office block shows a few soft lit windows. No true night photo from this spot was found (the build log says
  the palace closes at 16:30), so the night is inferred from the dusk photo `f88` and the evening-event photo `f68`.

## Eras
`today` only. The scene has no era switch.

## Known gaps
From the outside review of 2026-12-16 (`reviews/2026-12-16-codex-codex.md`); points 1–4 were confirmed by the
orchestrator on m15, m09 and m02 (`briefs/2026-12-16-later.md`):
1. The pool runs into a broad central staircase; in reality there is a paved crossing, a separate shallow oval basin
   and a continuous carved veranda base with stairs at the sides.
2. The arch behind the columns reads as a flat sheet of repeated gold stars, not a deep mirrored porch with a gridded
   ceiling and a recessed pointed arch.
3. The throne is a pale block without the real backrest, statuette finials, carved human supports and pierced steps.
4. The facade bays are flat cobalt and yellow panels round isolated windows; the real front reads as buff brick piers
   with grouped timber fanlights, recessed doors and dense floral and pictorial tiles ("ours is too cobalt").
5. Tree trunks, shrubs and lanterns look stamped; lantern profiles should follow `f90`, `f91`.
6. The office block's pale crown is oversized; it should be a shallow cap over continuous blue-grey bands (m08).
7. The fountain jets merge into one white line along the axis.
8. On a phone there is too much sky, and night stars are too strong for Tehran's skyglow.

Also, from the pass-2 log: the tile panels are generic, not the real ones; tree leaves read as cards up close; the
column diameter is 0.8 m against about 0.95 m measured; `trees.js` keeps a stale header comment from its source scene.

## Frame time
Measured headless at 2560×1600 (pass-2 build log, 2026-12-15): day 6.1–6.9 ms, night 6.5–8.1 ms (one noisy 10.9 ms
run), phone 3.7–4.2 ms; profiler total 5.5 ms; start-up about 1.1 s. This is above the repo budget of ~6 ms.
Not yet measured on the M3 Pro reference machine.

## History of the place
Tehran's citadel (arg) goes back to the Safavid period: Shah Tahmasp I (r. 1524–1576) walled the town, and the royal
arg is traced to Safavid times ([Wikipedia](https://en.wikipedia.org/wiki/Golestan_Palace);
[ویکی‌پدیا](https://fa.wikipedia.org/wiki/%DA%A9%D8%A7%D8%AE_%DA%AF%D9%84%D8%B3%D8%AA%D8%A7%D9%86)). Karim Khan Zand
(r. 1750–1779) renovated the palace and built the hall that became the Takht-e Marmar; the Persian Wikipedia puts its
building at about 1172–1173 AH, while the English Wikipedia gives 1747–1751, so the date is uncertain. Agha Mohammad
Khan Qajar was enthroned in Tehran in 1200 AH (1786) and from then the town served as the Qajar capital; the arg was
the seat of the Qajars until 1925. Under Fath-Ali Shah the marble throne was set in the iwan, which gave the hall its
name (`src/places.js` dates this to 1806). Naser al-Din Shah rebuilt much of the palace in its present form in the
1860s, including the Shams-ol-Emareh, begun in 1865. Between 1925 and 1945 a large part of the complex was demolished
on the order of Reza Shah; the Salam Hall saw the coronations of 1926 and 1967 (English Wikipedia). The palace was
inscribed on the UNESCO World Heritage List in June 2013 ([UNESCO](https://whc.unesco.org/en/list/1422)). Photos:
[Commons category](https://commons.wikimedia.org/wiki/Category:Golestan_Palace).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs golestan-palace`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
