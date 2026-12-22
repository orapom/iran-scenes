# «باغ نظر کازرون» — Nazar Garden, Kazerun

- **Persian / English:** «باغ نظر کازرون» / Nazar Garden, Kazerun
- **Province:** Fars, Kazerun. Not the garden of the same name in Shiraz.
- **Scene:** `src/scenes/bagh-e-nazar.js`, parts in `src/scenes/bagh-e-nazar/`
- **Live:** https://orapom.github.io/iran-scenes/bagh-e-nazar/
- **State:** third round (22 December 2026)

## What it is
A garden of bitter oranges in the town of Kazerun, by most accounts laid out in 1150 AH (1737-38) by the town's Afsharid governor along two crossing
avenues, 208 and 135 m long (other dates and names are in NOTES.md). Travellers of the Qajar time praised its old oranges, whose crowns met over the walks. The
mansion and the cistern are gone; the avenues of oranges, a star-shaped pool, tall cypresses and pines, and a statue of Shapur I in a pool of
its own make up today's town park.

باغ نظر نارنجستانی است در شهر کازرون که بنا بر بیشتر روایت‌ها حاکم افشاری شهر در سال ۱۱۵۰ قمری ساخت، با دو خیابان ۲۰۸ و ۱۳۵ متری که یکدیگر را می‌برند.
مسافران روزگار قاجار نارنج‌های کهن آن را که سر به هم آورده بودند ستوده‌اند. کوشک و آب‌انبار باغ دیگر نیست؛ خیابان‌های نارنج، حوض
ستاره‌ای، سروها و کاج‌های بلند و تندیس شاپور یکم در استخری جداگانه بوستان امروز شهر را می‌سازند.

## The viewpoint and why
On the long avenue north-east of the star pool (x 0, z -18.5, eye 1.55 m), looking south-west and a little up, as in commons-28 and
commons-30: a big orange tree on each side, the pool, the two old cypresses behind it, the avenue running on between them and the bare ridge low
in the gap. The photo's own camera was held lower (about 0.8 m); from 1.55 m the water shows. Both eras share the view. A phone
steps 6 m back up the avenue so that the oranges stay in the frame.

## How it is built
Frame: metres, origin in the pool, x south-east, z south-west; the plan is `layout.js` (NOTES.md, "Plan").

| Part | File(s) | How |
|---|---|---|
| plan | `layout.js`, `plan-trees.js`, `streets.js` | paths, pools, buildings; 848 trees read from the crowns in the aerial; OpenStreetMap streets |
| trees | `orange.js`, `bakraei.js`, `cypress.js`, `pine.js`, `eucalyptus.js`, `broadleaf.js`, `palm.js`, `pomegranate.js` | leaves of real geometry (`leaf.js`): citrus and broadleaf crowns closed to a clear edge, leaves in tufts over a filling drawn as leaves in shade; 2-3 forms a species, 3-4 levels of detail; plot crowns widened until they nearly touch, as in the aerial, drawn and shaded by `forest.js`, placed by `planting.js` |
| season | `forest.js` | from the sky's date: orange fruit November to mid-March, green August to October, blossom from 18 March to the end of April |
| ground, grass, litter | `ground.js`, `grass.js` | shader from noise and a map of the crowns' shade, worn earth in patches; tufts (thick within 8 m, only on the side you look to) and fallen leaves round the visitor |
| paving | `paving.js` | the three slab patterns, each slab 0.5 m, pink slabs and edge rows, a wet patch by the pool |
| star pool, statue pool | `pool.js`, `statue-pool.js`, `water.js` | true mirror over murky water (off from the air) |
| statue of Shapur | `statue.js`, `statue-form.js` | soft-joined round forms meshed by surface nets (the head on a finer net), measured on shapur-2: waved locks ending in rolled curls, lidded eyes, curled beard, ribbed globe; made in short steps after the opening |
| painted wall | `mural.js` | two drawn textures, simplified: hills, bridge, ruin, stone king, cobbles, columns; the black panel's relief |
| beds, lamps, benches, bins | `beds.js`, `lamps.js`, `lamps-plan.js`, `furniture.js` | lantana, zinnia-like heads and dark shrubs; globes, lanterns, the mast |
| service building, playground, walls | `building.js`, `playground.js`, `walls.js` | |
| town, mountains | `town.js`, `mountains.js`, `dem.js` | low houses along the real streets; SRTM land, 240 m cells |
| 1891 | `old-garden.js`, `mansion.js`, `old-land.js` | see Eras |
| people, birds | `life.js` | the shared libraries |
| site map | `sitemap.js` | |
| shared | `context.js`, `tex.js`, `geom.js`, `states.js` | |

## Day and night
By day the sun is where the sky puts it and casts leaf shadows over the paving. At night the globes and lanterns light warm patches (some lamps are out),
the mast lights the pool round, windows of the town glow. No night photo of the garden was found: the night is inferred from the lamps that stand there.
In 1891 there is only the moon and two oil lamps at the mansion's door.

## Eras
**Today**, from photos of 3 September 2024 and the aerial view. Inferred or simplified:
- which species each plot tree is (a guess from how dark its crown looks); trees near the pool follow the photos;
- the secondary paths, joined up from pale spots in the aerial; the exact places of lamps, benches and bins;
- the roses are not modelled; the playground set is a plain one (only its place and colours are known);
- the service building's inside is unknown, so its doors are shut;
- the painted wall is simplified: the stone king at its left, the bridge, the ruin, the columns and the black panel's rider with standing people are
  there because the photos show them, but only in the rough; their faces and dress, and how many people stand in the panel, cannot be made out and are guesses;
- the houses outside are invented simple ones along the true streets; the gate on the street is a plain one without its writing.

**Complete**, about 1891, from two prints published that year (kitlv-81838, -81839) and the travellers' words in NOTES.md. Seen in the prints: the
thick old oranges, the cobbled walk, the platform with white stones, the white doorway at the avenue's end, date palms, pomegranates, the
mansion's front. Inferred: that the prints show this garden (likely, not certain); the mansion's place (its direction from the ridge behind it, see NOTES.md; grade C), its sides and back; bakraei set in rows in the
plots; the water channel; the height of the earthen wall; the second doorway; the land outside and the old town far off. The inside of the
mansion is unknown, so its doors are shut. The cistern (1892-93) came later and is left out. The mules of the print are left out: the library has none.

## Known gaps
- From the air the wood is closed but lighter in colour than in the aerial view; far crowns have large leaves when you fly low over them.
- Near the eye leaves are six-cornered (those within 0.7 m are taken away); bark is drawn, not modelled; under some crowns the filling shows.
- Plot trees are widened by 1.2 to 1.4 to close the crowns: their true widths are not known one by one.
- The mansion's ninth upper window is a guess by symmetry, and the mat in the second is inferred. Its photo spot shows fewer and shorter palms than the print.
- The statue's hands and belts are softer than the real ones; the statue pool's size is an estimate (D).
- The site map is drawn once when the page opens: it does not change when the state is switched in the page, and in 1891 it still shows today's paths and buildings.
- The pool jets are off, as in the photos. Bulbuls and doves are not in the bird library: its city set is used.
- No night photo; no measured plan.

## Frame time
2560×1600, 22 December 2026, GPU ms, on a machine very busy with other work (load 20 to 55, which lifts every reading): the least of 80 frames, measured turn about with
the version before this round to have a fair comparison (before → now):

| View | Before | Now |
|---|---|---|
| Set view, day | 5.72 | 5.43 |
| Set view, night | 5.73 | 5.53 |
| Set view, 1891, day | 5.74 | 5.45 |
| Avenue | 5.64 | 5.58 |
| Inside the street gate | 6.21, 6.28 | 5.94, 6.25 |
| From the air | 4.90 | 4.90 |

By the street gate it stands at the budget, at times just over. Medians under that load were 6.3 to 9.3. Single runs of `tools/work/shot.mjs --gpu` gave up to 7.2 as the least at the worst
moments. A phone: 2.2 to 2.4 least. Page start-up 1.3-1.9 s today and 0.9-1.1 s in 1891 (so today's is at times over the 1.5 s aim on the busy machine); the scene's own build 0.8-1.0 s and 0.5-0.6 s.
The statue is made in short steps in the first seconds after the opening.

## History of the place
- 1150 AH (1737-38): founded, by most accounts; the word Nazar counts to 1150 (fa.wikipedia; news report of 2018).
- 1306 and 1314 AH: travellers describe citrus everywhere, bakraei in the plots, palms and pomegranates, fine buildings (quoted in fa.wikipedia).
- 1891: two photographs published, very likely of this garden (Leiden University Libraries).
- 1310 AH (1892-93): the cistern built by the entrance; pulled down in 1354 SH (1975).
- 1360s SH (1980s): the mansion pulled down (fa.wikipedia). Today a town park of about 3.5 ha.
Links and doubts: `SOURCES.md`, `NOTES.md`.

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs bagh-e-nazar`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
