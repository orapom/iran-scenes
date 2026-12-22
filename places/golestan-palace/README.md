# «کاخ گلستان» — Golestan Palace

- **Persian / English:** «کاخ گلستان» / Golestan Palace (as in `src/places.js`); city «تهران» / Tehran
- **Province / country:** «تهران» / Tehran, Iran
- **Scene:** `src/scenes/golestan-palace.js`, parts in `src/scenes/golestan-palace/`
- **Live:** https://orapom.github.io/iran-scenes/golestan-palace/
- **State:** built; the opening view refined and the whole grounds made walkable on 2026-12-22 (see CHANGELOG.md).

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

The opening view is `golestan-palace.js` with the files beside `site/`. The files in `site/` are the rest of the palace
at its true plan (`site/plan.js`), built on the first step into explore mode and never drawn in the opening view. The
upper floor of the main palace is an explore level of its own (`u`), joined to the ground by the stair.

| Part | File (in `src/scenes/`) | What |
|---|---|---|
| shared code | `golestan-palace.js` | Golestan Palace, Tehran |
| shared code | `golestan-palace/alone.js` | What the palace's parts share from the scene (lamp and night uniforms, stone textures), made afresh for a part shown on its own: `alone(make)` calls make(U, stone) and hangs day/night on the object |
| Oval basin before the Marble Throne | `golestan-palace/basin.js` | The shallow oval basin before the Takht-e Marmar |
| Twisted columns of the iwan | `golestan-palace/columns.js` | The twin twisted columns of the iwan |
| Tile front of the Marble Throne building | `golestan-palace/facade.js` | The tile front of the Marble Throne building, one half of it (the other is its mirror image) |
| Walks, pots and setting of the long pool | `golestan-palace/garden.js` | The garden in front of the Takht-e Marmar |
| shared code | `golestan-palace/geo.js` | Small geometry helpers shared by the palace's parts |
| Mirror hall of the Marble Throne | `golestan-palace/hall.js` | The mirror hall of the Marble Throne, open to the garden |
| Green cast-iron garden lamps | `golestan-palace/lamps.js` | The garden's cast-iron lamp standards, painted bright green (refs/m15, m09, refs3/flickr_f29) |
| Long pool and its fountains | `golestan-palace/long-pool.js` | The long pool's stonework, from the photos of it empty and full (refs/m08, m15, refs3/flickr_f79, f29) |
| Tile and mirror-mosaic materials | `golestan-palace/materials.js` | The materials of the palace |
| shared code | `golestan-palace/paint.js` | Painting helpers for the Qajar facade, drawn in metres onto canvases |
| Marble Throne building | `golestan-palace/palace.js` | The Takht-e Marmar (Marble Throne) building on the north side of the garden, facing south down the long pool |
| shared code | `golestan-palace/sitemap.js` | The site map of Golestan Palace (src/lib/sitemap/README.md) |
| shared code | `golestan-palace/tex.js` | Canvas-made textures, copied from the Si-o-se-pol scene |
| Marble Throne | `golestan-palace/throne.js` | The Marble Throne (Takht-e Marmar) inside the iwan |
| Garden trees | `golestan-palace/trees.js` | Copied from the Masuleh scene's trees3d.js and adapted |
| Water of the long pool | `golestan-palace/water.js` | The long pool |
| Arcade wall | `golestan-palace/site/arcade.js` | The arcade wall between the north lodging and Shams-ol-Emareh: 22 deep round niches with tiled backs, and over each two tall pointed panels of flower vases in glazed tile (refs/x/f67; Map 2-29) |
| Tile atlas of the garden buildings | `golestan-palace/site/atlas.js` | One painted atlas (64 x 36 m at 64 px/m) for the fronts of the other buildings of the grounds, each front cell drawn from close photos |
| City round the palace | `golestan-palace/site/city.js` | The city round the walls |
| Gardens and walks of the palace | `golestan-palace/site/grounds.js` | The grounds round the buildings at their true plan (OpenStreetMap outlines, Map 2-29) |
| Stucco and mirror work of the halls | `golestan-palace/site/interior.js` | The interiors' own painted atlas (44 x 24 m at 93 px/m) and light |
| Court of the Karim Khani nook | `golestan-palace/site/khalvat-court.js` | The paved court before the Karim Khani nook |
| Karim Khani nook | `golestan-palace/site/khalvat.js` | Khalvat-e Karim Khani, the "nook" |
| shared code | `golestan-palace/site/kit.js` | What the buildings of the grounds share |
| Main palace | `golestan-palace/site/main-palace.js` | Kakh-e Asli, the main palace: 130 m of two-storey front facing the garden, bays of single arched windows in floral panels by turns with windows set in wide arches of glazed nets, tiled piers and a deep bracketed cornice; in the mi |
| Stair hall of the main palace | `golestan-palace/site/main-stair.js` | The entrance hall of the main palace: 22 marble steps between walls of mirror work to a landing, from which two flights turn back up to the gallery on the upper floor; the dado of many-coloured tiles |
| Plain volumes of buildings not built yet | `golestan-palace/site/masses.js` | The buildings of the grounds that are not built yet |
| Mirror Hall | `golestan-palace/site/mirror-hall.js` | Talar-e Ayineh, the Mirror Hall, over the portico |
| shared code | `golestan-palace/site/plan.js` | The true plan of the palace, in the scene's metres |
| shared code | `golestan-palace/site/rooms.js` | What the halls of the main palace share |
| Salam Hall | `golestan-palace/site/salam-hall.js` | Talar-e Salam, the Salam (Reception) Hall, on the upper floor of the main palace: 43 x 20.7 m, a nave of four groined vaults 10.44 m wide on pointed arches with an aisle on each side, all in white and pale blue stucco set with sma |
| Shams-ol-Emareh | `golestan-palace/site/shams.js` | Shams-ol-Emareh, "the sun of buildings" |
| shared code | `golestan-palace/site/site.js` | The whole palace round the front garden, put together on the first step into explore mode (../../golestan-palace.js) |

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

## Explore mode
Walk the front garden, the walks and lawns of the east garden, the court and loggia of the Karim Khani nook, the
portico, the stair hall, and on the upper floor the gallery, the Mirror Hall and the Salam Hall; fly anywhere up to 70 m.
The site map (`sitemap.js`) shows the whole place, floor by floor; what is not built yet is grey.

## Known gaps
1. Plain volumes only: the White Palace, the Wind-catchers building, the Diamond Hall, the tent house, Bab-e Ali, the
   north lodging; the gate is not built.
2. Inside the main palace only the stair hall, the Mirror Hall and the Salam Hall are built: the Ivory Hall, the hall of
   vessels, the Hall of Brilliance, the picture gallery, the special museum and the pool room are not. The turn of the
   upper stair and the wall between gallery and Mirror Hall are read from a small plan, not measured.
3. Shams-ol-Emareh has its front, iwan and towers, but no rooms and no stair; its iwan is reached by flying.
4. The scene's front garden and Marble Throne building were composed before the plan was found: the pool is 60 m, not
   69 m, and the front runs to 28 m east of the axis where the real one ends at 18 m (NOTES.md, "Site map").
5. Tiles, stucco and exhibits are drawn after the photos' patterns, not copied panel by panel; the written bands of the
   portico and the nook, and the carved text of the grave slab, are left plain until a sourced reading is found.
6. Trees, lamps and visitors of the east garden stand where the photos suggest, not surveyed.

## Frame time
Measured headless at 2560×1600 on 2026-12-22 with the machine under heavy load (23 to 73): day 10.5 to 13.4 ms,
night 12.7 to 14.6 ms, so the ~6 ms budget is not confirmed for this version; run by turns against the version before, equal within the noise. The last quiet measurement is of 2026-12-15:
day 6.1 to 6.9 ms, night 6.5 to 8.1 ms. Start-up 0.8 to 1.4 s. The first step into explore mode takes about 1.5 s
more (the site is built then); explore views at 1280×800 took 3 to 25 ms under the same load.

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
