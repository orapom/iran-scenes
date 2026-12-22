# «قلعه الموت» — Alamut Castle

- **Persian / English:** «قلعه الموت» / Alamut Castle (as in `src/places.js`; label: قزوین / الموت / قلعه الموت)
- **Province / country:** Qazvin (قزوین), Iran; Alamut district, above the village of Gazor Khan
- **Scene:** `src/scenes/alamut-castle.js`, parts in `src/scenes/alamut-castle/`
- **Live:** https://orapom.github.io/iran-scenes/alamut-castle/ (opens in `complete`); the ruin:
  https://orapom.github.io/iran-scenes/alamut-castle/?era=today
- **State:** built and live, two switchable eras; not accepted yet (a refine round is written into the brief, not run)

## What it is
Alamut Castle stands on the crest of a long tilted slab of red-brown and grey conglomerate and sandstone over the
Alamut valley in the Alborz, north-east of Qazvin. Built in the 9th century by the Justanid rulers of Daylam, it was
the seat of the Nizari Ismaili state from 1090 until the Mongols took and slighted it in 1256. Today it is a ruin
under scaffolding and shelters; in 2026 it was inscribed on the UNESCO World Heritage List with six related castles.

دژ الموت بر ستیغ تخته‌سنگی دراز و کج از کنگلومرا و ماسه‌سنگ سرخ‌قهوه‌ای و خاکستری، بالای درهٔ الموت در البرز و در
شمال‌خاوری قزوین، ایستاده است. جستانیان دیلم آن را در سدهٔ سوم هجری (نهم میلادی) ساختند؛ از سال ۱۰۹۰ میلادی پایگاه
حسن صباح و دولت اسماعیلیان نزاری بود تا آنکه مغولان در ۱۲۵۶ آن را گرفتند و ویران کردند. امروز ویرانه‌ای است زیر
داربست و سایبان، و در سال ۲۰۲۶ همراه شش دژ وابسته در فهرست میراث جهانی یونسکو ثبت شد.

## The viewpoint and why
Not the classic view from the village. The camera hangs in the air off the rock's south-east shoulder, a little below
the foot of the walls, and looks north-west along the crest (vertical fov 32°): the stepped path climbs the green spur
on the right to the gate, the south face falls away on the left, the orchards and houses of Gazor Khan lie far below,
bare badland hills and a ring of snowy Alborz ranges behind. `complete` desktop: from (139.4, 172, −507.2), about
268 m from the castle; `today` stands about 75 m closer and turned ~16° further south so the smaller ruin fills the
frame as much. Phone views stand further back on the same lines. The sun or moon sits upper left, clear of the towers.

Why: passes 1-2 used the village car-park view most photos take (refs `com/c09`, `c11`, `c23`, `img/stan_image014`),
but there the castle is only a thin line on the crest ("the Alamut castle is not in it"). An air view off the south
face hid the approach, a camera on the spur hid the castle; the south-east shoulder shows rock, castle, approach and
valley together. Main guide photos for `complete`: two owner-supplied guide images (`owner/2.webp`, `owner/1.png`);
for `today`: `com/c33`, `img/stan_image016`, `img/stan_image017`; for the plan: `com/c01`, `c27`-`c30`, `c44`.

## How it is built
Everything is procedural; textures are drawn into canvases at start-up. `build(ctx)` builds only the era asked for.

| Part | File(s) | How |
|---|---|---|
| entry, views, light, materials, village, trees, night lights | `src/scenes/alamut-castle.js` | views and lens per era and phone; key light; rock, terrain and mountain materials; orchards, poplars, walnuts, willows; village houses (pitched sheet roofs today, flat earth roofs in 1200); rock ledges under walls; 600 instanced fallen stones; night point lights; re-aimed Milky Way |
| the rock slab | `src/scenes/alamut-castle/rock.js` | 470 × 205 grid, ~20 long beds 11-32 m thick dipping 38° down to the east, each with an overhanging lip and a cleft; crest profile measured from photos; vertex colours; self-shadow ray-marched and baked |
| rock top surface | `src/scenes/alamut-castle/top.js` | 1.5 m height field read from the rock mesh so walls, towers and paths stand on it |
| valley, spur, badlands, mountains | `src/scenes/alamut-castle/land.js` | valley floor, orchard slope, the green spur (the one approach), knife-edged badland gullies with marl bands, terraced hills, and a ring of ridged snowy Alborz ranges 2.6-9.2 km out |
| castle builder | `src/scenes/alamut-castle/kit.js` | battered walls, round towers, flat-roofed blocks, brick domes, pointed arches, stepped paths, hoardings, figures, torches; merged into masonry, plain and window-glow geometries |
| masonry | `src/scenes/alamut-castle/masonry.js` | rubble drawn in the shader as a Voronoi of stones per 3.1 m construction lift (no tiling), deep joints, repairs, rain streaks, damp feet; brick tile; up to 24 warm flickering night lights |
| the castle about 1200 | `src/scenes/alamut-castle/complete.js` | upper castle on the high crest (squat drum tower, hall with arched recess, block with dome), lower castle west and east, gate, walled stepped approach, detached tower on the spur |
| today's ruin | `src/scenes/alamut-castle/today.js` | ragged rubble mass (parametric surface with bulges, spalling, cavities, shrubs), low and restored walls, leaning scaffold poles in ~2 m bays with decks and a walkway, corrugated shelters on posts, a hut, the zigzag visitors' path with railing, 32 visitors, path lamps |
| valley mist | `src/scenes/alamut-castle/mist.js` | four stacked drifting noise sheets, faint |
| shadows | `src/scenes/alamut-castle/shadow.js` | a static 4096² shadow map drawn once from the key light (pattern from Masuleh) |
| textures | `src/scenes/alamut-castle/textures.js` | rock, ground, house-wall and glow canvases |
| trees | `src/scenes/alamut-castle/trees3d.js` | instanced trunk and leaf-clump cards with wind sway (from Kandovan; cherry crowns added) |
| merged geometry helper | `src/scenes/alamut-castle/geo.js` | small geometry writer (from Kandovan / Masuleh), used for houses |
| (unused) | `src/scenes/alamut-castle/fore.js` | the pass-2 village foreground; not imported since pass 3 |

## Day and night
Day: summer light from the upper left, south walls lit, east faces in half shade, cast shadows from walls and towers,
a few clouds. Night: moonlit cool-grey stone. `complete`: flickering torches along the walls, at the gate and along
the path, oil lamps in a few windows, warm pools of light, a few lamps in the village. `today`: lamps on posts along
the visitors' path, the crest walkway and the hut, street lamps and windows in the village. The engine's Milky Way is
re-aimed to arch over the castle. The night lighting was not taken from a set of night photos beyond `img/twan_night1`
and `twan_night2`.

## Eras
`complete` (opens first, `opens: 'complete'`, `completeYear: 1200`) and `today`, same camera line.
- **today**: the ruin as it stands, with the scaffolding, shelters and visitors' path seen in `com/c33`,
  `img/stan_image016`, `img/stan_image017`.
- **complete**: the castle about 1200, a reconstruction; the page says "details are guesses". Known (logged in pass 3
  from a gazetteer, an encyclopedia, a 1961 field survey and the 2001-07 excavations): upper castle on the high west
  part, lower castle along the ridge, rubble stone in gypsum mortar with brick, rock-cut cisterns and chambers, one
  approach from the east, a gate. Likely, from sister castles (Lambsar, Maymun-Diz, Girdkuh): round towers on a
  battered curtain, brick over stone, flat beam-and-earth roofs, small domes, arrow slits. Invented: tower count and
  spacing, heights, the detached tower, the gate's form and place, the walled stepped approach, hoardings. Sources in
  `SOURCES.md` → Other sources.

## Known gaps
- `complete` is largely invented above the known plan; the survey shows narrow stepped parts with rock between them,
  the scene a nearly continuous fortress (outside review and 19 Dec orchestrator review).
- The slope below is a smooth green lawn; the real one is dry, stony, ledged and brown in summer (`img/stan_image020`,
  `com/c10`).
- The approach reads as a long straight stair; it should be short irregular flights with landings and a gatehouse
  where the survey puts the entrance (east wall).
- Rock ledges under walls read as separate blocks pasted on the cliff top.
- Background ranges soft and compressed (`com/c18`); Milky Way faint.
- Night: walls glow orange in patches; phone frame shows the castle small.
- `today`: the ruin is larger and rounder than in `com/c33`; scaffold ledgers are thin lines; the outside review of
  `today` was made on the old pass-2 frames and needs redoing.
- Frame time over the ~6 ms budget.

## Frame time
Measured at the end of pass 4 (16 Dec 2026), on the build machine used for previews, headless, 2560 × 1600, machine
load ~4; not measured on the reference laptop.

| Era | Day | Night | Phone day | Phone night |
|---|---|---|---|---|
| complete | 9.2 ms (one 11.3 ms spike) | 6.5 ms | 8.4 ms | 5.3 ms |
| today | 7.0 ms | 7.8 ms | 6.4 ms | 8.1 ms |

Build work 0.95-1.05 s; page start-up 1.35-1.53 s headless; ~0.7 M triangles (pass 3).

## History of the place
The castle was founded in the 9th century by the Justanid ruler of Daylam, Wahsudan ibn Marzuban; sources give dates
from about 840 to 865 ([Wikipedia](https://en.wikipedia.org/wiki/Alamut_Castle)). A local legend says he saw an
eagle perch on the rock, and the name is usually glossed "eagle's teaching" or "eagle's nest"
([Wikipedia](https://en.wikipedia.org/wiki/Alamut_Castle);
[Persian Wikipedia](https://fa.wikipedia.org/wiki/%D9%82%D9%84%D8%B9%D9%87_%D8%A7%D9%84%D9%85%D9%88%D8%AA)).
In 1090 Hasan-i Sabbah took the castle without fighting and made it the centre of the Nizari Ismaili state; he
strengthened it, stocked it to withstand sieges and terraced the valley below, and its library became famous
([Wikipedia](https://en.wikipedia.org/wiki/Alamut_Castle); [The Institute of Ismaili Studies](https://www.iis.ac.uk/scholarly-contributions/alamut/)).
In 1256 the Nizari imam Rukn al-Din Khurshah surrendered to the Mongol Hulegu; the garrison came down, and the Mongols
entered and demolished the castle; the historian Juvayni saved a few works from the library before the rest was burned
([Wikipedia](https://en.wikipedia.org/wiki/Alamut_Castle)). The Nizaris retook it in 1275 and lost it again in 1282,
after which it had only local importance; excavations found evidence of a later destruction in the Safavid period
([Wikipedia](https://en.wikipedia.org/wiki/Alamut_Castle)). Today the castle lies in ruins, its walls held by
scaffolding and shelters. On 26 July 2026 the World Heritage Committee,
at its 48th session, inscribed "Alamūt Castle and Related Fortifications", seven castles in Qazvin province, under
criterion (iii) ([UNESCO decision](https://whc.unesco.org/en/decisions/9172); [UNESCO list entry](https://whc.unesco.org/en/list/1770)).
Photos: [Commons category Alamut_Castle](https://commons.wikimedia.org/wiki/Category:Alamut_Castle).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs alamut-castle`).
  Most image URLs were not recorded at the time; the web pages they came from are listed in `docs/scenes/alamut-castle.md` §7.
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
