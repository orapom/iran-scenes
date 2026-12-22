# Scores, 23 Dec 2026 (independent review, claude-opus-5-6)

Judged from still pictures beside the photos in `refs/`, commit 129b852, pass 9. Not walked live. Earlier reviews, the CHANGELOG and
the git history were not read. The lower score is given when in doubt.

## Spots used
Every picture of the set was looked at. The list of camera positions could not be opened from this review's working folders, so spots are
given by name only; what each one shows is taken from the picture.

- **today**: `set`; lanes V4, M3, LE, AV; shops cloth, clothes, shoes, felt, gold, grocer, pots, spices; Shohada Square G1, G3, F2, IS;
  mosque MO, H1; seminary HC (the wall to the court, through the door), HA (inside the hall).
- **MK** does not show the Shohada mosque: it shows the front of the Sang-farsh market. It is counted here under square-street.
- **night**: `set`, AV, G1, MO.
- **old**: `set`, SO, V4; S1-S4 caravanserai; B1-B6 bath; M1-M3 mosque; cloth, clothes, felt, gold, grocer, pots, shoes, spices.
  `clothes` shows a closed wooden shutter and `gold` a saddler, so neither trade is seen in this era.
- **Not seen in any picture**: the butcher (the only trade with a 1920s plate), the ogee gates close by, the bus shelters, the Mir Abdollah
  shrine, the seminary's dome and pool, the bath's roof domes, the 1920s minarets in full. They did not raise or lower a score.

`built_pct` in the CSV is an estimate of how much of the part stands, from the pictures and the README's known gaps; it is not a count.

## Scores: today
| Part | Realism | Accuracy | Why |
|---|---|---|---|
| whole | 5 | 5.5 | The place is recognisable and the plan is traced, but people, repeated goods and even light give it away at once in nearly every frame. Many sizes are estimates. |
| entrance-front | 6 | 6.5 | The best frame: arch, scalloped tiles, pots, burners, motorcycle and hung tray all match `koj-3`. The plaster patches look printed, the wall is flat, and the lane behind is bright where the photo falls into darkness. |
| vaulted-lanes | 5.5 | 6 | Ribs, webs, light holes and sills are right (LE beside `com-kazerun-bazaar-5`). LE is too clean and regular, its floor is in running bond where the photo has aligned rows, and V4's brown patches read as camouflage. |
| metal-roofed-lanes | 5.5 | 6 | Trusses, coolers and paving are of the right kind (M3 beside `ava-1`). One bay is repeated, the walls are bare between doors, and the clutter that fills the photo is missing. |
| shops-and-goods | 5 | 5.5 | The trades are right and well stocked, but goods stand in perfect rows. Aluminium pots look like white plaster, clothes like cut card, and the felt shop has nothing of `ava-4`. |
| people | 4 | 5 | Smooth mannequins with skull-cap hair, high-necked tops and hanging arms; a saw-toothed white shirt front (M3, night AV). Outfits are plausible, but chadors have no folds. |
| shohada-square-garden | 5 | 5.5 | Kerb, wall, lawn, trees and light strings follow `com-shohada-square-of-kazerun-10`. The monument's ribbon and flame are wrong, and tree crowns show dark balls inside. |
| square-street | 4.5 | 5 | The long front with its blue glass is right, but blank flat boards, one box-like bus and empty roads replace the crowded street of `com-shohada-square-of-kazerun-2`. The pointed awnings of `negah-2` are missing. |
| shohada-mosque-outside | 6 | 6 | Massing, portal, tile colours and unfinished minarets are clearly this mosque. The muqarnas is stacked rows of shells, the bands carry scrolls for lettering, and the lattices look like patterned wall. |
| shohada-mosque-hall | 5 | 4 | A believable modern hall, but empty, evenly lit and with a repeated carpet. Only the roof and place are known; the inside is inferred. |
| seminary | 4 | 4 | Flat brown cloud-textured walls with faceted arches and dark rectangles for windows (HC). Plan and dome come from the satellite image, all elevations are inferred. |
| seminary-hall | 4.5 | 3.5 | Blank arched recesses, block cushions and plain desks (HA). Only the dome above is evidenced. |

## Scores: complete (about 1927)
| Part | Realism | Accuracy | Why |
|---|---|---|---|
| whole | 5 | 4.5 | One consistent idea of the town, carefully labelled as inferred. The same plaster and earth cover everything, and only a few elements rest on the written account. |
| market-square | 5 | 4.5 | Convincing at a glance (`set`, SO), but the ground is one speckled sheet without tracks, dung, straw or stones. The square is nearly empty and the copper is orange. |
| lanes | 5 | 4.5 | Mats, poles and dappled light work well (V4). The walls are dead straight and the lane too tidy for a "twisting" street of open shops. |
| shops-and-goods | 4.5 | 4.5 | White cloth shoes and saddles follow the account. Rows of identical jars and pots, and bright blue trousers on shopkeepers, do not suit 1927. |
| bath | 4.5 | 4 | The vaulted room reads as a bath, but the same cracked plaster covers walls and vaults, nothing is wet and there is no steam. Rows of small domes are the only evidence. |
| caravanserai | 4.5 | 4.5 | Stone, coffee-shop and stone columns are as described (S1). The stonework is a repeated cell pattern, the court is bare and has no animals. |
| mosque | 3.5 | 3 | Blank walls, a plain box niche and a roof that does not meet the wall (M2). Only the existence of minarets is documented. |

## The ten findings that would raise the scores most

1. **People look like mannequins, in every frame.** M3, V4, `shoes`, `cloth`, `pots` (today); V4, B2 (old); AV (night).
   `folk.js`, and the shared `src/lib/people.js`.
   Fix in the scene: `folk.js:32` asks for `variants: 1`; raise it, vary height and build, and give more poses (sitting on a stool, leaning,
   carrying a bag, arranging goods). Fix in the library: an open collar and buttons instead of a high neck, a hairline instead of a cap, folds
   in the chador, and a clean edge on the white shirt front, which is now a saw-tooth. Keep walkers at least 1 m from the camera: an orange
   head fills the corner of M3. The library is shared, so send that half to the coordinator.
   Match: `com-kazerunhistoricalbazaar`, `ava-1`.

2. **Goods are too regular and too sparse.** `pots`, `shoes`, `spices`, `grocer`, M3. `goods/kit.js` (`shelves`), `goods/*.js`, `shops.js`.
   Fix: in `shelves`, jitter position, turn and size, leave gaps and make some piles lean. Let goods spill 0.5-1 m into the lane and climb the
   piers: blue drums of herbs, tall striped sacks, crates, suitcases, clocks, dresses on hangers across the lane.
   Match: `ava-1` (left foreground), `com-kazerunhistoricalbazaar` (both sides).

3. **Metal looks like white plaster in lamp light.** `pots` (today and old), night `set`. `mats.js` (`patch`, `metal`), `goods/pots.js`.
   The lamp term adds an even glow to every surface, so pots lose highlights and dark undersides. Fix: give `metal` its own lamp term, much
   weaker in the diffuse part, and let the environment reflection carry the light; darken contact points between stacked pots. Turn the 1920s
   copper from orange to a browner, duller red with tinned insides.
   Match: `koj-3`, `ava-6`.

4. **Plaster wear reads as a printed pattern.** `set`, V4, `felt` (today); B1-B6, M1-M3, S4 (old). `mats.js` (`patch` with `worn`, `EXTRA.wall`),
   `square-walls.js`.
   Fix: fewer and larger losses, placed where water and knocks cause them (foot, jambs, wall top, under pipes), with a real broken edge and
   stone or brick showing inside. Replace the net of dark cracks by a few long fine ones. Use a separate, smoother lime plaster inside the
   bath and the 1920s mosque, so that they do not share the street's wall.
   Match: `koj-3` (right-hand pier), `negah-6`, `negah-8`.

5. **The muqarnas is the wrong shape.** MO, G3. `mosque.js` (`hood`), `mosque-tiles.js` (`cell`).
   It is seven level rows of scallops. The real one hangs in three deep clusters with dark hollows between them, narrow facets with turquoise
   ribs, and an eight-lobed panel at the crown. Fix: build it from a plan of star and kite cells per tier, with the hanging points 0.5-0.8 m
   proud, and darken the hollows by baked shade. In the same pass open the lattices: thinner, lighter bars, with the shaded gallery and the
   court visible behind; they now look like patterned brick.
   Match: `com-shohada-bazaar-mosque-of-kazerun-2`, `-3`; `-1` for the lattices.

6. **Light is even; interiors have no darkness.** `set`, LE, H1, HA, B3; night MO and G1. `vault.js` (`dim`, `STYLE.lit`), `mosque.js` (`lit`),
   `mosque-hall.js`, `seminary-hall.js`, `bath.js`.
   In `koj-3` the lane is nearly black after two bays; here its far end is brighter than its mouth. Fix: lower `vaultOld` light away from the
   ends, make the round holes cast clear pools and shafts, and darken corners and ceilings. At night light the mosque from visible floodlights
   with fall-off, and the square from its mast; the tile front now glows evenly with no source.
   Match: `koj-3`, `negah-7`, `ava-3`; for the pools `com-kazerunhistoricalbazaar`.

7. **The street before the bazaar is empty and its boards are blank slabs.** F2, G1. `bazaar-front.js` (`upper`), `square-street.js`, `streets.js`, `car.js`.
   Fix: add the pointed awnings over the shops with their rust-red cloth, stalls and parasols on the pavement, and the open steel frame over the
   gate. Set the boards edge to edge at uneven heights and give them invented, wordless pictures, faded and streaked. Queue taxis and white
   saloons two deep, and refine the car: rounded edges, window seals, reflections, and a dark contact shadow, since the one in G1 seems to float.
   Match: `negah-2`, `com-shohada-square-of-kazerun-1`, `-2`.

8. **The monument is not the one in the photo.** G1, IS, G3. `tower.js`.
   In the photo the broad ribbon crosses the front at the round bites and rises well above the slabs into a wide curling flame. Here the ribbon
   thins out from `v > 0.82` and ends as a splinter beside the shaft, and the slabs form a closed bud. Fix: keep the ribbon about 1 m broad to
   v = 0.95, carry its tip some 2 m above the slabs and curl it outwards; trace the slab outline again from the photo, with unequal slab heights
   and visible round openings.
   For the trees, shrink the dark inner bodies in `broad-tree.js` (`broadWood`), which show as balls, and add smaller leaves.
   Match: `com-shohada-square-of-kazerun-10`.

9. **The 1920s mosque has a hole and no detail.** M2, M1, M3 (old). `town-mosque.js`, `arcade.js`.
   In M2 a strip of sky shows between wall and ceiling: the side walls are built 4.2 m high (line 29) and the ceiling lies at 4.5 m (line 17).
   Fix: raise the side walls to 4.7 m along the prayer room. Then add what such a small mosque needs at least: arches from pier to pier, a
   moulded niche, wall recesses, a proper stepped minbar, worn rugs over the mats, a low parapet and a visible minaret from the street.
   Label it all as inferred. Match: no photo of it exists; use the arcaded courts in `com-qajar-town` for scale and openings.

10. **The felt workshop ignores its own photo.** `felt` (today). `goods/felt.js`.
    The photo shows round felts about 1 m across with toothed dark edges and red, orange and brown rosettes all over the walls, a striped sheet
    on the floor with three bright rugs being laid out, and heaps of dyed wool. The scene has plain tunics, rolls and hats. Fix: draw four or
    five rosette felts and the half-laid rug as textures, hang them on the walls, cover the floor with the striped sheet, seat two men at the back.
    Match: `ava-4`, `koj-4`. This is the cheapest gain in accuracy in the whole scene.

## Smaller things seen
- LE: the terrazzo floor should be in aligned rows, not running bond (`mats.js`, `terrazzo`: the half-brick shift per row), with the rusty
  sign brackets and rods of `com-kazerun-bazaar-5` across the vault.
- `clothes`: gaps show between sleeves and body, and the cloth has hard cut edges (`goods/kit.js`, `garment`).
- S1, S2, S4: the stone wall repeats every 2 m and its joints are all alike (`mats.js`, `stone`); `com-qajar-town` shows rougher, plastered rubble.
- S3, SO: the earth's dark flecks repeat as a pattern (`mats.js`, `earth`).
- `cloth` (old): the hanging cloths hide the shopkeeper's head.
- HC: the seminary's arches show their facets; `seminary.js` uses eight segments.
