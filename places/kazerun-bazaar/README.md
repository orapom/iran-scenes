# «بازار قدیم کازرون» — Old Bazaar of Kazerun

- **Persian / English:** «بازار قدیم کازرون» / Old Bazaar of Kazerun
- **Province / country:** Fars, Iran
- **Scene:** `src/scenes/kazerun-bazaar.js`, parts in `src/scenes/kazerun-bazaar/`
- **Live:** https://orapom.github.io/iran-scenes/kazerun-bazaar/
- **State:** built, thirty-seventh pass

## What it is
Several roofed lanes in the middle of Kazerun, lined with small shops: groceries, spices, clothes, shoes, cloth, gold, pots and burners.
A few stretches of pointed vaults in stone and gypsum still stand; sheet metal on trusses roofs the rest. Abu Ishaq Street cut the
bazaar in two, probably in the 20th century (no date found).

چند راستهٔ سرپوشیده در دل کازرون با مغازه‌های کوچک: بقالی، ادویه، پوشاک، کفش، پارچه، طلا، دیگ و اجاق. چند تکه از طاق‌های جناغی سنگ و گچ
هنوز ایستاده و باقی راسته‌ها سقف فلزی دارد. خیابان ابواسحاق، گویا در سدهٔ بیستم، بازار را دو پاره کرد.

## The viewpoint and why
From the coppersmiths' square into the vaulted mouth of the main lane, looking north-west at eye height: the view of `koj-3` and `ava-6`,
a step further back so that the wall's top and a strip of sky show. The same camera serves both eras.

## How it is built
| Part | File(s) | How |
|---|---|---|
| plan of lanes, squares, streets | `layout.js` | traced on the satellite image |
| mesh building, materials, reflections | `geo.js`, `mats.js`, `env.js` | drawn in code; baked shares of daylight and lamp light |
| vaults with light holes | `vault.js` | ribs, piers, webs from the section in NOTES.md |
| vaulted crossing | `crossing.js` | after `negah-5`, `negah-6`; its place in the bazaar is inferred |
| light shafts and steam (1920s bath) | `beams.js` | inferred |
| metal, board and mat roofs | `shed.js` | code |
| evaporative coolers, three kinds | `cooler.js` | code |
| pipes, meters, cables, bulbs, posts on the walls of the metal-roofed lanes | `wear.js` | after `negah-4`, `ava-7`; where each one hangs is not from a survey |
| printed cloth | `fabrics.js` | drawn |
| shops and lane floors | `shops.js` | one per bay, about 620 (bays laid out along the lanes, not a survey) |
| goods of the trades | `goods/*.js` | instanced round the visitor |
| cartons, bins and sacks on the shop floors | `goods/clutter.js` | by eye after `ava-1` |
| coppersmiths' square, motorcycle | `square.js`, `motorbike.js` | after `koj-3` |
| wear, cables and fittings of its walls | `square-walls.js` | after `koj-3`, `ava-6` |
| cartons and packets | `packs.js` | drawn, no lettering |
| streets, Shohada Square, cars | `streets.js`, `car.js` | today only |
| garden of the square, green island, lantern | `garden.js` | today only, after `com-shohada-square-of-kazerun-10` and the satellite image; benches and trees placed after the photo |
| shelters, power poles, bus | `square-street.js` | today only, after `com-shohada-square-of-kazerun-1`, `-2`; their places inferred |
| broad evergreen of the square | `broad-tree.js` | after the same photos; species not known |
| prayer hall of the Shohada mosque | `mosque-hall.js` | today only, inferred: roof and place from the satellite image, inside after such halls in general |
| Shohada mosque: minarets; roofs and the portal's back | `mosque-minaret.js`; `mosque-roof.js` | `com-view-of-kazerun-19` |
| Shohada mosque of the bazaar, its tiles | `mosque.js`, `mosque-tiles.js` | today only, after `com-shohada-bazaar-mosque-of-kazerun-1..3`; court and rear partly inferred |
| Sang-farsh fruit and vegetable market | `market.js` | today only, after `com-sang-farsh-fruit-and-vegetable-market`, `com-view-of-kazerun-18`; stalls inferred |
| shrine of Sayyed Mir Abdollah | `mir-abdollah.js` | today only, outside only, after `com-view-of-kazerun-18` |
| Shrine of Yahya, known as Abolfath, with its yard | `abolfath.js` | today only; place, outline and cupola from the satellite image, the rest inferred |
| Bazaar Mosque, outside and inside | `bazaar-mosque.js` | today only; place, outline and dome from the satellite image, the rest inferred |
| hosseiniyeh with its yard | `hosseiniyeh.js` | today only; outline from the satellite image, the rest inferred |
| hosseiniyeh square | `hosseiniyeh-square.js` | today only; outline, trees and cars after the satellite image |
| Abuzar car park | `car-park.js` | today only; rows traced on the satellite image |
| parked cars | `fleet.js`, `car.js` | today only; three bodies (square saloon, short one, longer rounder one), instances in three grades of detail |
| traffic of the square, motorcycle riders | `traffic.js`, `rider.js` | today only; three ways round and through the square, inferred in number and speed; they stop for one another and for the visitor |
| prayer carpets, pulpit, fans, shelves | `prayer-kit.js` | shared by the two halls |
| large hall beside the Bazaar Mosque | `bazaar-hall.js` | today only, outside only, elevations inferred |
| seminary | `seminary.js` | today only; plan, court, pool and dome from the satellite image, elevations inferred |
| hall under the seminary's dome | `seminary-hall.js` | today only; the inside is inferred |
| patterns of the felts | `felts.js` | code, drawn after `ava-4` and `koj-4` |
| dome from the inside, soft shade in corners | `cupola.js`, `soft.js` | shared by the rooms of this scene |
| muqarnas of the Shohada mosque | `muqarnas.js` | code, after `com-shohada-bazaar-mosque-of-kazerun-2, -3` |
| stalls, pictures of the roof boards | `street-stall.js`, `posters.js` | after `negah-2`, `com-shohada-square-of-kazerun-1, -2` |
| goods put out in the lanes | `goods/spill.js` | after `ava-1` |
| monument of Shohada Square | `tower.js` | after `com-shohada-square-of-kazerun-10` |
| Berlian shopping complex, two skylit halls | `berlian.js` | today only; plan and roof from the satellite image, inside INFERRED |
| stalls, rails of clothes, counters and benches in its halls, their visitors | `berlian-life.js` | today only; INFERRED from arcades of its kind |
| Zeytoun, north-eastern part of Berlian, free-standing block | `mall.js` (corridors in `layout.js`, roof `flat`) | outlines from the satellite image, all the rest INFERRED |
| start of North Shohada Street, corner building, glass block, planted triangles | `north-street.js` | today only, after three photos of 2023 and the image |
| corner building, glass block | `corner-building.js`, `glass-block.js` (with `north-kit.js`) | after `com-north-shohada-street-of-kazerun, -1` and the satellite outline; outside only |
| west corner of Shohada Square, radio mast | `west-corner.js`, `radio-mast.js` | after `com-shohada-square-of-kazerun-10`; places from bearings in the photo, outside only |
| skyline: wooded hill, mast, two brick minarets | `skyline.js` (ground in `land.js`, `dem.js`) | bearings from `com-view-of-kazerun-18`, the hill from elevation data; today only |
| doors and windows of the houses | `house-wall.js` | kinds from the town's photos, which wall has which is free |
| house with a balustrade | `balustrade-house.js` | after `com-sang-farsh-fruit-and-vegetable-market`; outside only, ground floor INFERRED |
| bazaar's front on the square, gates before the lanes | `bazaar-front.js` | after `com-shohada-square-of-kazerun-1`, `-2` |
| houses and alleys round the bazaar | `blocks.js` | real blocks, houses in them filled in (not surveyed) |
| caravanserai with its coffee-shop | `serai.js` | 1920s only; stone building, coffee-shop and columns from a written account, the rest inferred |
| telegraph station (1920s) | `telegraph.js` | two storeys, near the caravanserai: that much is in the account; plan, galleries, rooms, instruments and exact place INFERRED; both storeys and the stair can be walked |
| mosque of the 1920s | `town-mosque.js` | 1920s only, inferred, turned to the qibla |
| where the three stand | `old-town.js` | inferred |
| bath, inside and out | `bath.js` | 1920s only; the rows of domes from a written account, the rest inferred |
| the white vault in use: yellow board, hung dresses, clocks, suitcases | `vault-life.js` | after `com-kazerunhistoricalbazaar`; that it shows this lane is inferred |
| rough timber roof of one lane | `timber.js` | after `negah-4`; the lane is inferred |
| pack donkeys and camels, 1920s | `pack-animals.js` | the Bishapur scene's animals; number and places inferred |
| plastered wall with pointed openings | `arcade.js` | used by the three |
| plain, mountains, outer town | `land.js`, `dem.js` | SRTM heights |
| palms and bitter oranges | `trees.js` | code |
| people | `folk.js` | `src/lib/people.js`, steered along the lanes |
| visitor's unseen obstacles, site map | `colliders.js`, `sitemap.js` | |

## Day and night
By day the lanes live on light from the gaps, the vaults' round holes and the shops' own lamps. At night bulbs hang in the vaults, tubes under
the trusses, street lamps outside; oil-lamp light in the 1920s. No night photo of the lanes was found, so the night is inferred.

## Eras
- `today`: from photos and the satellite image.
- `complete`: the bazaar about 1927, after one traveller's account (a book of 1928, NOTES.md). Documented: a market square with a caravanserai whose
  coffee-shop roof stands on stone columns, a twisting bazaar street of open shops, little domes on the bath's roof, minarets, no wide streets.
  Inferred: where these buildings stood and their plans, the mats over the lanes, which lanes were vaulted, the goods in each shop.

## Known gaps
- Level streets (the real town falls about 2 % to the south-west). No measured plan was found.
- The main lane between (2, 6) and (5, -22), the felt makers' lane, the dyers' square and the vaulted crossing on the north-eastern lane: places inferred.
- Of the shop fronts, 376 of 657 can be entered today and 357 of 587 in the 1920s; the others are shuttered or their goods leave no way in.
- The old Shah Hamzeh shrine (1920s): front, dome and minarets after one photo of the 1950s; where on its plot it stood, which way it looked, its court and its whole inside are inferred. That the two minarets stood in 1927 is not proved (a drawing of 1817 shows none).
- The prayer hall of today: the inside after news photos, the street front and the outer walls partly inferred. The tomb's own inside (the grave behind its door) is not built: no photo.
- The Shah Hamzeh lane: its line is read off the satellite image and three photos; what each shop sells is inferred from lists of trades. The dyers' square may lie further south-west than here (a local series of 2008 has the Shah Hamzeh bazaar end in it).
- The Abolfath (Abafath) shrine: place, outline, yard and the raised cupola from the satellite image; its fronts, heights and whole inside are inferred, no photo was found.
- The seminary: no photo of its walls was found, so arcades, windows and heights are inferred. The hall under its dome is built inside, by inference; the students' rooms are not.
- The garden of Shohada Square: outline, walks and plots from the satellite image; benches, trees, shelters, poles and bus are placed after the photos, not surveyed; the trees' species is not known.
- The shrine of Sayyed Mir Abdollah: its inside, and the foot of its front, were not seen; only the outside is built.
- The Shohada mosque: its sizes are estimated from three photos; the lettering of its bands is not confirmed, so scrolls stand there; the court is
  known only from the satellite image and what shows through its lattices, the inside of its prayer hall is inferred, and the door stands open for the visitor. When the photos
  were taken it was unfinished; whether the minarets have been finished since is not known. Its muqarnas is simpler than the real one.
- The Haj Taj mosque's front is inferred and its inside is not built.
- The hosseiniyeh: outline and yard from the satellite image; front, heights and whole inside are inferred.
- The Bazaar Mosque: place, outline and dome from the satellite image; its front, heights and whole inside are inferred. The large hall beside it is built from outside only, its use unknown.
- Zeytoun, the north-eastern part of Berlian and the free-standing block are INFERRED but for their outlines.
- The 1920s caravanserai, bath and mosque: their places, plans and insides are inferred (`serai.js`, `bath.js`, `town-mosque.js`), and they are not on the site map, which shows today.
- The goldsmiths' windows are inferred. Goods stand sparser than in `ava-1`, and the metal-roofed lanes repeat one kind of bay; the rough timber roof of `negah-4` stands over the lane by the Abafath shrine, though the photo does not say which lane it shows.
- Shop signs and the monument's ribbon are blank and the roof boards carry wordless pictures: the real ones carry names of people and firms. Which stall stands where before the gates is invented.

## Frame time
GPU at 2560×1600 (M3 Pro, `?debug=1`, 23 Dec 2026, day), best / median, on a heavily loaded machine: set view 3.8 / 8.2 ms, Shohada Square 3.5 / 3.8, the shoe shops' lane 5.1 / 7.8; the 1920s, measured one pass earlier: square 6.4 / 14.1, inside the bath 6.9 / 18.8, over the budget. To be measured again when the machine is quiet. Start-up about 2 s, of which the scene about 1 s.

## History of the place
Travellers of the 19th century found a half-ruined town (1816); another (1850) mentions a poor bazaar; in the 1920s a writer walked
a winding bazaar street with givehs, saddles and butchers' stalls. We found no building date. Sources and pages: NOTES.md and SOURCES.md.

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs kazerun-bazaar`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
