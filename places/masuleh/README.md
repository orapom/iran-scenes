# «ماسوله» — Masuleh

- **Persian / English:** «ماسوله» / Masuleh; city and county «فومن» / Fuman (as in `src/places.js`)
- **Province / country:** «گیلان» / Gilan, Iran
- **Scene:** `src/scenes/masuleh.js`, parts in `src/scenes/masuleh/`
- **Live:** https://orapom.github.io/iran-scenes/masuleh/
- **State:** built (`built: true` in `src/places.js`, loader `masuleh` in `src/view.js`)

## What it is
Masuleh is a stepped mountain town in the forested Talesh hills of Fuman county, Gilan, at about 1,050 m above sea
level. Its houses climb the slope in tiers, and the flat earthen roof of one row is the yard and lane of the row above.
Clay-plastered ochre walls, timber windows and balconies, the bazaar in the middle rows and the green-domed Imamzadeh
make it one of the best-known historic villages of Iran; it is on the national heritage list and on Iran's UNESCO
tentative list.

ماسوله شهری کوهستانی و پلکانی در دامنه‌های جنگلی شهرستان فومن در گیلان است، در ارتفاع حدود ۱۰۵۰ متری از سطح دریا.
خانه‌ها ردیف به ردیف از دامنه بالا می‌روند و بام کاه‌گلی هر ردیف، حیاط و گذرِ ردیف بالاتر است. دیوارهای کاه‌گلی
زرد اُخرایی، پنجره‌ها و ایوان‌های چوبی، بازار در ردیف‌های میانی و گنبد سبز امامزاده، ماسوله را از نامدارترین
روستاهای تاریخی ایران کرده است؛ ماسوله در فهرست آثار ملی ایران و در فهرست موقت میراث جهانی یونسکو ثبت شده است.

## The viewpoint and why
The camera stands on the slope across the valley, about level with the village's middle rows, above the tree tops of
the near side, and looks across the ravine at the whole village: 17 tiers of plastered houses in a rounded cluster,
the Imamzadeh's ribbed green dome and two brick minarets left of the middle, the bazaar's tarpaulins over the middle
rows, walnuts and alders in the green pockets, the Hyrcanian forest on both flanks, and above the village one big slope
of grass and woods with branching tracks, gullies, rock scarps and the long road cut. Sky shows only in the top-right
corner, with a far blue ridge.

- Camera (`CAM` in `src/scenes/masuleh.js`): position (10, 60, 250), looking at (4, 68.6, -80), vertical field of view
  44°. On a portrait (phone) screen it moves 6 m left and looks 38 m further left and 8 m up, so the shrine and bazaar
  sit inside the frame with less foliage at the bottom.
- Main references for this view: `refs/refs3/page192.jpg` (a travel blog photo from the opposite slope, the same view
  as ours; main day reference since pass 3), `refs3/flickr062.jpg` (the houses closer, same side), `refs3/flickr042.jpg`
  and `refs3/bingn052.jpg` (dusk from the same side), `refs3/flickr040.jpg` (night), `refs3/flickr041.jpg` and
  `refs3/yandex156.jpg` (portrait framing). URLs are in `SOURCES.md`.
- Why: the first view looked up into a symmetric bowl with 12 even rows of big houses. The many photos taken from the
  opposite slope show a compact rounded cluster with one big slope above and sky only in a corner, so in pass 3 the
  camera moved back across the valley to that spot.
- The compass direction of the view is not recorded in the briefs or logs.

## How it is built
Everything is procedural (no image files); textures are drawn on canvases at start-up. About 2,000 lines.

| Part | File(s) | How |
|---|---|---|
| Layout, terrain, slope, road cut | `src/scenes/masuleh.js` | The shape of the place (rows, slope, tracks, gullies, scarps, road cut, ridge), one irregular terrain grid (1.5 m cells in the village, coarser outside) with vertex colours and baked lamp light; far mountains; phone framing; day/night colours. |
| Houses | `src/scenes/masuleh/houses.js`, `src/scenes/masuleh/geo.js` | House kit: boxes turned -35°..+35° to the contour, L wings, set-back terraces, storeys jutting on joists, rooms on roofs; walls cut round openings with reveals; 13 façade types plus cream fronts; earth roofs on a thin timber eave with beam ends; chimneys, washing, rails; clutter (gas pipes, cables, dishes, water tanks, tin patches, flower pots) on its own random stream; stone retaining walls; wall weathering shader. `geo.js` merges quads and boxes into one geometry per material. |
| Stairs, bazaar, shrine, outliers | `src/scenes/masuleh.js` | Stone stairs between houses, bazaar tarpaulin awnings, crest clusters, 15 outlying houses along a lane to the left, the lone pale building above, the shrine (hall, 16-sided drum, ribbed dome, two minarets), the stream and its boulders. |
| Textures | `src/scenes/masuleh/textures.js` | Canvas textures: ochre clay plaster, packed-earth roofs, a 4×4 window atlas with a glass mask for lit windows, tileable mist noise, glow sprite. |
| Shadows | `src/scenes/masuleh/shadow.js` | One static 4096² shadow map drawn once from the sun at build time; walls, roofs, windows and ground read it with four taps. |
| Night lamps | `src/scenes/masuleh/lamps.js` | Lamp light baked per vertex (`aLamp`) at build time: orange sodium, white tube (bazaar), green flood (shrine); reach 12 m. |
| Mist and haze | `src/scenes/masuleh/mist.js` | Distance haze and drifting banks patched into every material (2 steps on walls/roofs/windows), large soft sheets far out. |
| Far forest | `src/scenes/masuleh/canopy.js` | Instanced 3D crowns of 1–4 noise-pushed lumps with a leaf-cluster texture laid facing the eye, baked occlusion, wind; LOD beyond 300 m and 410 m. |
| Near and village trees | `src/scenes/masuleh/trees3d.js` | Trunks and limbs with crowns of leaf clumps (three crossed cards each), swaying; two instanced draws; a "far" option for village trees. |
| Alpha fix | `src/scenes/masuleh/opaque.js` | A last full-screen triangle that writes alpha = 1 only (fixes pale, speckled crowns at device pixel ratio 1). |
| People | `src/scenes/masuleh/people.js` | Tiny people on roofs and stairs, standing or walking; one instanced draw. Not yet moved to the shared `src/lib/people.js`. |
| (unused) | `src/scenes/masuleh/trees.js` | Billboard forest from the first build; no longer imported since pass 2. |

Debug: with `?debug=1`, `window.__masuleh` gives build time, counts of houses, trees, lamps and people, triangles, and
`hide('t3' | 'canopy' | 'village' | 'terrain')`.

## Day and night
- Day: overcast mountain light with mist banks and haze; the sun stands at `sky.ndc = [0.8, 0.84]`, in the sky corner
  over the lower ridge on the right, and the key light comes from that side (brought round a little so the fronts are
  lit as in the photos). The static shadow map gives shadows under eaves, beside neighbours and on the lanes.
- Night (after `refs3/flickr040.jpg`, `flickr042.jpg`, `bingn052.jpg`): moonlit blue ambient; sodium-orange lamps pool
  light on walls, lanes and stairs; the bazaar strip is white with tube light; the shrine is floodlit green; about half
  of the lit windows are cool white and many houses stay dark. Chimney smoke day and night.

## Eras
`today` only. No reconstruction.

## Known gaps
From the pass 5 log:
- Village trees a little thinner than in pass 4 (clumps cut for frame time); near foliage at the bottom fairly even in tone.
- Pipes and cables only read at 2× zoom; walls still a little cleaner than the photos' streaked plaster up close.

Left from earlier passes: green roofs slightly too many and too flat a green; bazaar tarpaulins smaller and fewer than
in `refs3/page188.jpg`; gullies and scarps faint from this distance; the outliers' clearing is plainer grass than the
real scrub; night shopfront pools a bit whiter and wider than `flickr040.jpg`; far forest crowns still rounded balls;
little mist (the real place is often misty); the stream is built but hidden under trees.

The outside review of 16 Dec 2026 (`reviews/2026-12-16-codex.md`, realism 5/10, accuracy 6/10) is not yet checked
against the photos: town layout (a separate left spur and lower buildings spilling downhill on the right), ragged
overlapping forest crowns, the shrine's caps and fuller dome and its downhill façade, thinner tracks with rock faces,
a continuous bazaar roof terrace, deeper galleries and lattices on the façades, lamps clustered at stairs and turns,
and the phone framing. The refine round that would do this (`briefs/2026-12-16-task.md`) has not been run.

Standards not met yet: the layout is fitted to photos, not to a plan or aerial view; the terrain is shaped by hand, not
from elevation data; tree species (walnut, alder) are named in the code but not sourced; people do not come from
`src/lib/people.js`. Frame time is above the site's ~6 ms budget.

## Frame time
Last measured in pass 5 (16 Dec 2026), headless at 2560×1600 with `?debug=1`, 60 frames, machine load 4–7: day
8.50–8.56 ms, night 8.74–8.78 ms; start-up 1.075–1.087 s; about 1.48 M triangles; 312 houses. The brief allowed up to
10 ms for this scene. Not measured on an idle M3 Pro; above the site's ~6 ms target.

## History of the place
The first settlement, Old Masuleh («کهنه ماسوله»), lies about 6 km north-west of the present town and is dated to about
1006 ([Wikipedia](https://en.wikipedia.org/wiki/Masuleh); `src/places.js`). The hills around it were a centre of iron
smelting: multi-stage furnaces are traced to the late Parthian period and expanded in the Islamic periods, and the
Persian article notes Masuleh's four-stage sponge-iron furnaces as unknown elsewhere
([Wikipedia](https://en.wikipedia.org/wiki/Masuleh); [ویکی‌پدیا](https://fa.wikipedia.org/wiki/ماسوله)). The present
town on the slope grew after the Ilkhanid period; the Persian article places the move from Old Masuleh around the 8th
century AH (14th century), though its sources disagree on the reason
([ویکی‌پدیا](https://fa.wikipedia.org/wiki/ماسوله)). The town stands at about 1,050 m, with some 100 m between its
lowest and highest houses, and the roof of each lower house serves as the yard of the house above
([Wikipedia](https://en.wikipedia.org/wiki/Masuleh)). Masuleh was entered on Iran's national heritage list in 1354 SH
(1975) as no. 1090 ([ویکی‌پدیا](https://fa.wikipedia.org/wiki/ماسوله)), and "The Historical City of Masouleh" was
placed on Iran's UNESCO tentative list in 2007 ([UNESCO](https://whc.unesco.org/en/tentativelists/5204)). A World
Heritage nomination was reviewed at the 45th session of the committee in 2023, which asked for further research; Iran
has been revising the dossier ([Tehran Times](https://www.tehrantimes.com/news/523146/)). The census counted 554 people
in 2006 and 393 in 2016 ([Wikipedia](https://en.wikipedia.org/wiki/Masuleh)). Photos:
[Commons category Masuleh](https://commons.wikimedia.org/wiki/Category:Masuleh).

## Files here
- `SOURCES.md`: every reference image (393 rows; 334 with a recorded URL). `refs/`: the local copies (git-ignored;
  `node tools/fetch-refs.mjs masuleh`). `refs/` holds the 40 Commons photos of passes 1–2 (`r1`–`r40`), `refs/refs3/`
  the photos gathered in pass 3 (none from Commons).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
- The longer write-up of the scene is `docs/scenes/masuleh.md`.
