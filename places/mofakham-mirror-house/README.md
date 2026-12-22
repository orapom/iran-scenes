# «آینه‌خانه مفخم» — Mofakham Mirror House

- **Persian / English:** «آینه‌خانه مفخم» / Mofakham Mirror House (as in `src/places.js`); city «بجنورد» / Bojnord
- **Province / country:** «خراسان شمالی» / North Khorasan, Iran
- **Scene:** `src/scenes/mofakham-mirror-house.js`, parts in `src/scenes/mofakham-mirror-house/`
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/mofakham-mirror-house/ once built)
- **State:** in progress, not built. The part files are written but have never been built or run; the scene file is
  still the shared placeholder. None of it is committed yet.

## What it is
The Mirror House (Ayeneh Khaneh) of Bojnord is a small two-storey Qajar pavilion built for Sardar Mofakham, the
governor of the region, around 1871–72. Its north front is a tall screen faced with painted glazed tiles (soldiers, a
lion and sun, birds and vines) between four tiled minarets; the mirror work that gives it its name is inside, in the
upper hall. It is a registered national monument and a museum.

آینه‌خانه بجنورد عمارتی کوچک و دوطبقه از دورهٔ قاجار است که در حدود دههٔ ۱۲۵۰ خورشیدی به دستور یارمحمدخان شادلو،
سردار مفخم، ساخته شد. نمای شمالی آن پرده‌ای بلند از کاشی‌های نقش‌دار (سربازان، شیر و خورشید، پرندگان و گل و بوته)
میان چهار مناره کاشی‌کاری است و آینه‌کاری که نام بنا از آن است در تالار طبقهٔ بالا قرار دارد. این بنا در فهرست آثار
ملی ثبت شده و امروز موزه است.

## The viewpoint and why
Planned, not yet run. The camera stands on the cobbled garden path, 24.5 m out from the front, eye 1.65 m up, looking
straight at the tiled screen (look point 5.45 m up), vertical fov 44°, the horizon about 38 % below the frame's centre.
This is the view most photos take: the best day photo `toi_10…` (a travel blog) and the frontal close-up `bl_9` (a map
service's user photo); the night reference is `s4_73e0cc` (a tourism site). Sun planned at NDC [−0.55, 0.8].

## How it is built
Nothing has run yet. What exists in the tree (all untracked):

| Part | File(s) | How |
|---|---|---|
| scene | `src/scenes/mofakham-mirror-house.js` | still the shared placeholder (flat ground, camera (0, 2, 10), empty label) |
| building | `src/scenes/mofakham-mirror-house/house.js` | measurements `W, DEPTH, EAVE, PITCH, ZS, SX0, SW, SH`; one painted 9.6 × 10.6 m sheet over the tiled screen and its recesses; four lathed minarets with muqarnas collars (inner pair thin finials, outer pair small onion domes); brick block, upper corner loggias, gable roof and soffits; `nightPatch` for floodlights and glowing windows |
| tile painting | `src/scenes/mofakham-mirror-house/paint.js` | Qajar tile painter in metres on paired canvases (colour + data: glow, roughness, relief): pointed arches, haft-rangi panels on a 20 cm grid, lion-and-sun and bird roundels, sashes; copied from an earlier Qajar scene |
| textures | `src/scenes/mofakham-mirror-house/tex.js` | canvas/data textures: buff brick, grey-white stone, minaret mosaic, glaze, cobbles, rose-bed soil, lawn, boards, metal roof |
| garden | `src/scenes/mofakham-mirror-house/garden.js` | paving strip (1.9 m), cobbled path 3.4 m wide with kerbs, rose beds, lawn, log seats, five lantern standards, floodlights, compound wall, the newer office block, a pole with wires |
| trees | `src/scenes/mofakham-mirror-house/trees.js` | 3D trees adapted from the Golestan scene; the `thuja` and `willow` kinds the garden needs are not added yet |

The loader is in `src/view.js` (uncommitted); `src/places.js` has no `built: true`.

## Day and night
Planned: by day the glazed screen under a sun from the upper left. At night the tiles are floodlit from the beds in
cool white, in fans up the minarets; the loggias and windows glow warm; the lamp globes are white (from one night
photo, `s4_73e0cc`).

## Eras
`today` only.

## Known gaps
- The scene has never been built or run; the scene file is the placeholder (camera, sun, sky environment for the
  glaze, one-off shadow map, `applyColors`, label still to write).
- `house.js`: the porch and iwan recess walls cap their holes (need a side-only tube along the arch outline); the side
  walls need simplifying; no board ceiling over the loggias; the roof material needs `DoubleSide`.
- `trees.js` lacks `thuja` and `willow`.
- The brief's pool and white columned iwan are not built: no front-view photo shows them.
- No reference photo has a recorded URL (see SOURCES.md).
- No day/night, desktop/phone or console checks yet.

## Frame time
Not measured yet.

## History of the place
The building was put up in the reign of Naser al-Din Shah Qajar on the order of Yar-Mohammad Khan Shadlu, known as
Sardar Mofakham, who governed Bojnord; Persian Wikipedia dates it to the 1250s of the solar calendar (the 1870s), and
`src/places.js` gives about 1871–72
([Persian Wikipedia](https://fa.wikipedia.org/wiki/آینه‌خانه_مفخم),
[English Wikipedia](https://en.wikipedia.org/wiki/Mofakham%27s_House_of_Mirrors)). Persian Wikipedia names its
architect as Mirza Mehdi Khan Shaghaghi, Momtahen al-Dowleh, and says it served as an official building for the
governor's meetings, military ceremonies and councils with tribal leaders. The front is faced with haft-rangi tiles in
which yellow dominates; two armed Qajar soldiers guard the entrance, and the two central half-columns carry the name
Muhammad in Kufic script, twelve times on each (Persian Wikipedia). The hall inside is decorated with ayeneh-kari, cut
mirror set in geometric patterns, which gives the house its name (English Wikipedia). It was entered in Iran's national
heritage list as no. 1167 on 18 Azar 1354 (9 December 1975) (Persian Wikipedia). It is now a museum: English Wikipedia
says the heritage authority made it a museum of anthropology and archaeology in 1991, Persian Wikipedia that it has
housed a museum of documents and manuscripts since 1379 (2000). Photos:
[Commons category Sardar Mofakham Mirror House](https://commons.wikimedia.org/wiki/Category:Sardar_Mofakham_Mirror_House).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs <id>`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
