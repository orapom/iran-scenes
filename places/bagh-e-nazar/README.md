# «باغ نظر کازرون» — Nazar Garden, Kazerun

- **Persian / English:** «باغ نظر کازرون» / Nazar Garden, Kazerun
- **Province:** Fars, Kazerun. Not the garden of the same name in Shiraz.
- **Scene:** `src/scenes/bagh-e-nazar.js`, parts in `src/scenes/bagh-e-nazar/`
- **Live:** https://orapom.github.io/iran-scenes/bagh-e-nazar/
- **State:** sixth round of work (23 December 2026): the trees built anew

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
| trees | `orange.js`, `bakraei.js`, `cypress.js`, `pine.js`, `eucalyptus.js`, `broadleaf.js`, `palm.js`, `bough.js`, `pomegranate.js` | each species' own shape: where its boughs stand, how its twigs point, its stems, its tones; 2-3 forms a species, 4 levels of detail; drawn by `forest.js` (nearest first; where two levels meet each gives a share of its twigs), placed by `planting.js`; plot crowns widened until they nearly touch, as in the aerial |
| leaves and wood of the trees | `foliage/` | `twigs.js`, `blade.js`: sixteen twigs and small boughs modelled leaf by leaf; `atlas.js`: these drawn by the graphics card at the opening, from the side and from the tip, into two pictures of 2048 x 1024 (colour and outline; facing, openness, light let through), no photo; `card.js`: twigs as cards that turn about their axis to the eye and give way to an end-on card, soft-edged by coverage; `crown.js`: twigs set over the boughs' masses, sky between them; `near.js`: within about 3.5 m the real twigs in the cards' place; `limbs.js`: branches grown from the stems to the boughs, with relief near by; `shade.js`: sun, light from behind, sky's shine, moon, lamps, wind |
| season | `forest.js` | from the sky's date: orange fruit November to mid-March, green August to October, blossom from 18 March to the end of April |
| ground, grass, litter | `ground.js`, `grass.js` | shader from noise and a map of the crowns' shade, worn earth in patches; tufts (thick within 8 m, only on the side you look to) and fallen leaves round the visitor |
| paving | `paving.js` | the three slab patterns, each slab 0.5 m, pink slabs and edge rows, a wet patch by the pool |
| star pool, statue pool | `pool.js`, `statue-pool.js`, `water.js` | true mirror over murky water (off from the air) |
| statue of Shapur | `statue.js`, `statue-form.js` | soft-joined round forms meshed by surface nets (the head on a finer net), measured on shapur-2: waved locks ending in rolled curls, lidded eyes, curled beard, ribbed globe; made in short steps after the opening; the concrete frame and blocks measured on shapur-1 to -3 |
| painted wall | `mural.js` | two drawn textures, simplified: hills, bridge, ruin, stone king, cobbles, columns; the black panel's relief traced figure by figure from the enlarged photo |
| beds, lamps, benches, bins | `beds.js`, `rose.js`, `lamps.js`, `lamps-plan.js`, `furniture.js` | lantana with small leaves and flat round heads (three levels of detail), zinnia-like heads, roses on tall canes and dark shrubs; globes, lanterns, the mast |
| service building, playground, walls | `building.js`, `playground.js`, `walls.js` | |
| town, mountains | `town.js`, `mountains.js`, `dem.js` | low houses along the real streets; SRTM land, 240 m cells |
| 1891 | `old-garden.js`, `mansion.js`, `old-land.js`, `lantern.js` | see Eras |
| people, birds | `life.js` | the shared libraries |
| site map | `sitemap.js` | |
| shared | `context.js`, `tex.js`, `geom.js`, `states.js` | |

## Day and night
By day the sun is where the sky puts it and casts leaf shadows over the paving. At night the globes and lanterns light warm patches (some lamps are out),
the mast lights the pool round, windows of the town glow. No night photo of the garden was found: the night is inferred from the lamps that stand there.
In 1891 there is only the moon, two oil lamps at the mansion's door and two small lanterns (invented, see Eras); by moonlight alone colours are paler.

## Eras
**Today**, from photos of 3 September 2024 and the aerial view. Inferred or simplified:
- which species each plot tree is (a guess from how dark its crown looks); trees near the pool follow the photos;
- the secondary paths, joined up from pale spots in the aerial; the exact places of lamps, benches and bins;
- the roses: that they stand in the beds by the pool is seen (commons-14); their sorts, number and exact places are guesses; the playground set is a plain one (only its place and colours are known);
- the service building's inside is unknown, so its doors are shut;
- the painted wall is simplified: the stone king at its left, the bridge, the ruin and the columns are
  there because the photos show them, but only in the rough. On the black panel the grouping can be read in the photo and is followed (NOTES.md); only faces, small things of dress and what a tree hides at its right edge are guesses;
- the houses outside are invented simple ones along the true streets; the gate on the street is a plain one without its writing.

**Complete**, about 1891, from two prints published that year (kitlv-81838, -81839) and the travellers' words in NOTES.md. Seen in the prints: the
thick old oranges, the cobbled walk, the platform with white stones, the white doorway at the avenue's end, date palms, pomegranates, the
mansion's front. Invented: the two oil lanterns on the ground, by the man at the crossing and by those sitting before the mansion (the prints show daylight only). Inferred: that the prints show this garden (likely, not certain); the mansion's place (its direction from the ridge behind it, see NOTES.md; grade C), its sides and back; bakraei set in rows in the
plots; the water channel; the height of the earthen wall; the second doorway; the land outside and the old town far off. The inside of the
mansion is unknown, so its doors are shut. The cistern (1892-93) came later and is left out. The mules of the print are left out: the library has none.

## Known gaps
- From the air the wood is dark and closed, a little lighter and more even than the aerial view; the drawn figures of the panel are smoother than real carving.
- The end-on picture of an orange twig can read as one large star-shaped leaf at 5 to 10 m where the light is flat; at the farthest level leaves are drawn about twice their size.
- Cards turn towards the eye: walking close past a crown, twigs about 4 m away can be seen to swing a little. The cypresses are still more even than the old pair in commons-30 (no long bare side tops); eucalyptus strands are stiff.
- Beds, roses, palms' crowns, pomegranates and grass are still made the older way (`leaf.js`).
- Plot trees are widened by 1.2 to 1.4 to close the crowns: their true widths are not known one by one.
- The mansion's ninth upper window is a guess by symmetry, and the mat in the second is inferred. The sixteen palms before it stand where the print's trunks fall; their distances come from the trunks' widths (about 15 % either way), their stubs are laid by rule, and the tops of most lie outside the print, so their heights are guesses within 9-15 m.
- The statue's hands and belts are softer than the real ones; the statue pool's size is an estimate (D).
- The site map is drawn once when the page opens: it does not change when the state is switched in the page, and in 1891 it still shows today's paths and buildings.
- The pool jets are off, as in the photos. Bulbuls and doves are not in the bird library: its city set is used.
- No night photo; no measured plan.

## Frame time
2560×1600, 23 December 2026, GPU ms, the least of some hundred frames, measured turn about with the version before this round (before → now), on a machine very busy with other work
(load 20 to 80), which lifts every reading and scatters it by a millisecond or more; where a view was measured more than once, the calmest run is given:

| View | Before | Now |
|---|---|---|
| Set view, day | 5.08 | 4.71 |
| Set view, night | 6.04 | 5.65 |
| Set view, 1891, day | 5.34 | 5.51 |
| Set view, 1891, night | 5.79 | 5.23 |
| Crossing of 1891 (before the last trim) | 5.01 | 4.46 |
| Inside the street gate | 5.85 | 5.65 |
| On the lawn among the tall trees | 6.11 | 5.09 |
| From the air, 70 m (heavy load) | 11.76 | 8.14 |
| Phone, set view, day | 2.66 | 1.88 |

Medians under the load were 6.7 to 14. The leaves cost little because the outer twigs of a crown and the nearest trees are drawn first, most twigs on a crown's far side are left out, far trees seen from the ground
are drawn with a part of their cards, and cards hold only what is near their leaves. Making leaf edges soft by blending instead of coverage doubled the time: not to be tried again.
Leaf pictures: two of 2048 x 1024 with their smaller copies, 22 MB, drawn once for each opening in a few hundredths of a second from models kept for both states. Page start-up (turn about, first and second opening): today 3.4 and 1.2 s
against 2.4 and 1.6 before; 1891 2.5 and 1.0 against 2.7 and 0.8; the scene's own work 0.4 to 1.3 s.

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
