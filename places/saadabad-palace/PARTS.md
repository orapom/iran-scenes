# Parts of the Saadabad Palace Complex

Every building and element to be built, one row each. File names are under `src/scenes/saadabad-palace/`; the order and
the loading scheme are in its `PLAN.md`; sizes and their grades are in `NOTES.md`.

- **Photos** counts the images in `refs/` that show the part, by the words of their descriptions in `SOURCES.md`; one
  image can count for several parts. 1110 images in all.
- **Drawings**: no measured plan or elevation of the palaces was found; "OSM outline" is only a roof outline.
- **Tool** is provisional; the orchestrator confirms it before pass 2. MaterialCraft rows need the orchestrator.
- **State**: – not started; else what stands, and what is still open. White Palace outside and the boots: pass 2; its vestibule, entrance hall and main stair: pass 3; the great waiting hall, small reception hall, office and small waiting hall: pass 4.
- First plantings in `grounds/`: `spruce.js` (the great spruce of 167), `pine.js` (the pines on the bank north-east of the palace: 082, 167), `wood.js` (planes and conifers, density only), `night-lamps.js` (where the lamps stand and the light they throw), `lamp-post.js` (6 posts by the palace), `visitors.js`.
- Rooms no photo shows stay behind closed doors; nothing is invented.

## 1. White Palace, outside (کاخ سفید، کاخ ملت)

241 photos in `refs/white-palace/`. No measured drawing; plan from OSM, heights and openings from six solved photos.

| Part | What (fa / en) | Size | Photos | Drawings | Tool, and why | State |
|---|---|---|---|---|---|---|
| `white-palace/plan.js` | نقشه / frame, plan, levels | 47.0 × 43.9 m | 56 | OSM outline | code: numbers only | built |
| `white-palace/walls.js` | دیوارها / walls, pilaster strips, plinth, storey bands | eave 13.7-15.4 m above the porch | 56 | none | code: flat faces with openings | built; west side mostly plain (one photo) |
| `white-palace/basement.js` | زیرزمین / ashlar basement, barred windows, doors | ~3.3 m | 8 | none | code: coursed blocks | built; no windows north and west (in the ground) |
| `white-palace/stair.js` | پلکان‌های ورودی و باغ / entrance and garden stairs, cheek walls, end walls | 28 and 24 risers | 54 | none | code: one design, two sizes | built |
| `white-palace/porch.js` | ایوان ورودی / porch: 4 square piers, box above, ribbed band, lanterns | 18.4 × 5.6 m | 16 | none | code; ribbed band sculta | built |
| `white-palace/loggia.js` | ایوان دوطبقهٔ باغ / two-storey loggia, 12 columns | 16.2 m, columns 6.1 m | 19 | none | code | built |
| `white-palace/column.js` | ستون / round column, base and capital | ~0.7 × 6.1 m | 36 | none | sculta: turned mouldings, one mesh repeated | built in code |
| `white-palace/arched-window.js` | پنجرهٔ قوس‌دار / arched window with fan tracery | 4.2 and 3.2 × 4.8 m | 17 | none | sculta: tracery bars | built |
| `white-palace/window.js` | پنجره / wing windows, bars | 1.9 × 2.8-3.2 m | 8 | none | code, instanced | built |
| `white-palace/door.js` | در / entrance and loggia doors with iron grilles | – | 20 | none | code; grille alpha-free bars by instancing | built (outer doors) |
| `white-palace/rail.js` | نردهٔ آهنی / iron balcony rails | – | 7 | none | sculta: scrolls | built; scrolls after the main curves only |
| `white-palace/cornice.js` | قرنیز / eave slab and mouldings | 2 m band | 20 | none | sculta: profiles | built |
| `white-palace/roof.js` | بام و نورگیر / green sheet roof, lantern, chimneys | lantern ~10 m a side | 24 | none | code: seams in the shader | built; pitch estimated |
| `white-palace/stone.js` | سنگ سفید / white stone, grey ashlar, stair stone | – | 63 | none | MaterialCraft: weathered white and grey stone, 2K | built in code; MaterialCraft was not available |
| `white-palace/lanterns.js`, `stone.js` | نور شب / floodlight, lanterns | – | 8 | none | code: wash baked per vertex, read by the stone shader | built |
| `white-palace/annex.js` | بیرون‌زدگی شمالی / north projection: the reception hall's outer end, with the canopy on its roof | 9.2 × 3.95 m | 5 | none | code | built again to the room inside |
| `white-palace/forecourt.js`, `levels.js` | محوطه / forecourt, paving, corner steps, north flight, lawn | 90 × 84 m | 20 | satellite | code | built |
| `white-palace/garden-pool.js` | حوض گرد / round garden pool | ~6.5 m | 4 | satellite | code | built |
| `white-palace/interior.js`, `rooms/plan.js`, `rooms/light.js`, `rooms/relief.js`, `room-shell.js`, `surfaces.js`, `pieces-rooms.js` | درون کاخ: بارگذاری، نقشه، نور / inside: loading, plan, light, relief patterns | – | 34 | solved from photos | code | built |
| – | حیاط و دیوار غربی / west court and its wall | ~13 m deep | 0 | satellite | not built: seen only from above | – |

## 2. White Palace, inside

Every room: walls, ceiling, floor, openings, chimneypiece, lights, furniture, carpet, pictures. Paintings and carpets are made anew in their pattern and colours, never from a photo.

| Part | What (fa / en) | Size | Photos | Drawings | Tool, and why | State |
|---|---|---|---|---|---|---|
| `white-palace/rooms/hall-shell.js`, `hall-ceiling.js`, `joinery.js`, `props/*`, `pieces.js` | سرسرای اول / entrance hall | 16.8 x 16.8 x 6 m; two alcoves 7.9 x 5 m | 23 | none | code: one light shader a room, relief drawn in canvas | built and checked (092, 058, 212, 085); the group of three portrait busts is left out, the bronzes are simplified, ropes and boards left out; the south alcove's side doors set right in pass 7 (two in each wall; the games room's open) |
| `white-palace/rooms/vestibule.js` | پیش‌ورودی / vestibule | 4.9 x 6.2 x 5.3 m | 4 | none | code: one light shader a room, relief drawn in canvas | built and checked (208, 205); width and height ±0.4 m |
| `white-palace/rooms/stair-hall.js` | پلکان اصلی / main stair | 23 + 17 risers of 0.165 m; 9.8 x 8 x 13.4 m | 13 | none | code: one light shader a room, relief drawn in canvas | built and checked (148, 092, 058); window size and ceiling height are estimates; a carpet pattern stands in for the tapestry |
| `white-palace/rooms/great.js` | تالار انتظار بزرگ / great waiting hall | 15.4 x 12.1 x 6.1 m; carpet 98 m² | 13 | solved from photos | code: one light shader a room; patterns and carpets drawn in canvas | built and checked (033, 083, 138); furniture places ±0.6 m; the portrait busts are left out, the tapestry and the pictures are painted anew |
| `white-palace/rooms/recep.js` | تالار پذیرایی کوچک / small reception hall | 8.1 x 10.7 x 6.25 m; carpet 86 m² | 18 | solved from photos | code: one light shader a room; patterns and carpets drawn in canvas | built and checked (095, 145); cloth walls plain, no weave seams; gilt mounts simplified |
| `white-palace/rooms/office.js` | دفتر کار / the Shah's office | 8.2 x 10.35 x 6.25 m; carpet 74 m² | 19 | solved from photos | code: one light shader a room; patterns and carpets drawn in canvas | built and checked (096, 178, 213); its corridor door and the south wall (seen only aslant in 157) are plain |
| `white-palace/rooms/wait.js` | اتاق انتظار کوچک / small waiting hall | 8.4 x 7.35 x 6.25 m; carpet 56 m² | 8 | solved from photos | code: one light shader a room; patterns and carpets drawn in canvas | built and checked (142, 133, 154); depth ±0.4 m; both painted doors closed; spinet, side chairs left out |
| `white-palace/rooms/games.js` (`games-billiards`, `games-things`) | اتاق بازی / games room | 6.2 x 9.64 x 5.9 m | 6 | solved from video frames | code: one light shader a room; everything modelled | built and checked (202, 219, 242, 288-290); ceiling, curtains, east and south walls never shown: plain or panelled like the rest; the second armchair glimpsed at the edge of 219 left out |
| `white-palace/rooms/upper/hall.js` | سرسرای دوم / upper hall and lantern | 16.4 x 16.4 m, 6.86 m under the ceiling, 11.95 m in the lantern; carpet 64 m² | 33 | solved from photos | code: one light shader a room; patterns, carpets and canvases drawn in canvas | built and checked (170, 100, 099, 048); the two eastern corner doors are closed; the busts, two bronze figures, ropes and staff desk left out |
| `white-palace/rooms/upper/resting.js` (`resting-props`, `day-bed`, `tiger-skin`, `gilt-door`, `passage`) | اتاق استراحت نیمروزی و راهرویش / resting room and its passage | 6.2 x 9.64 x 6.15 m; carpet 55 m² | 10 | solved from photos | code: one light shader a room; carpet and damask drawn in canvas | built and checked (087, 097, 156, 164, 173); three doors closed; the bronze group simplified; clothes, papers, telephones and glass barriers left out; the passage's width and ceiling assumed |
| `white-palace/rooms/upper/dining.js` (`dining-shell`, `dining-paintings`, `dining-side`, `dining-stuffs`, `great-lustre`, `klismos`, `round-tables`) | سفره‌خانهٔ رسمی / state dining hall | 24.3 x 12.1 x 7.15 m solved (220 m² published); carpet 145 m² | 21 | solved from photos | code: one light shader a room; landscapes and carpet drawn in canvas; chairs, sconces and chandeliers instanced | built and checked (114, 124, 162, 177, 278-284); the two sage doors closed; the east landscape is a blur in 036, so a plain one of the same hand; signs, glass, ropes and costumes left out |
| `white-palace/rooms/upper/ceremonies.js` | تالار تشریفات / ceremonies hall | 13.7 x 16.4 x 7.05 m; carpet 143 m² | 16 | solved from photos | code: one light shader a room; patterns, carpets and canvases drawn in canvas | built and checked (125, 127, 018, 159); its depth ±0.35 m; north and south doors closed; seats as in 125 and 127 |
| `white-palace/rooms/music.js` | تالار موسیقی / music room | – | 0 | none | none until seen | – (named on the museum's panel, never photographed: the two photos filed as it, white-palace-030 and 057, show the Green Palace's reception room; stays behind closed doors) |
| `white-palace/rooms/upper/family.js` | نشیمن خانواده / family sitting hall | 8.4 x 12.9 x 6.15 m; carpet 48 m² by the panel | 7 | solved from photos | code: one light shader a room; patterns, carpets and canvases drawn in canvas | built and checked (089, 086, 172); north wall not photographed: plain; west door closed |
| `white-palace/rooms/upper/queen.js` (`queen-props`, `embroidered-bed`, `passage-north`) | خوابگاه ملکه و راهرویش / queen's bedroom and its passage | 8.2 x 10.35 x 6.1 m; carpet 65 m² | 11 | solved from photos | code: one light shader a room; vine and carpet drawn in canvas | built and checked (073, 074, 151, 174); arranged as in 151 and 174; portraits, bottles, papers, telephone, television, hair dryer, red lacquer cabinet and fur rug left out; two wall lights and the passage's look assumed; two doors closed |
| `white-palace/rooms/baths.js` | حمام و رختکن / bathrooms, dressing rooms | – | 0 | none | none until seen: closed doors | – |
| `white-palace/rooms/corridor.js` | راهروی خدمات و سرسرای آسانسور / service corridor and lift lobby | 8.2 x 1.65 x 4.3 m; lobby 6.1 x 2.05 x 3.95 m | 13 | solved from video frames | code | built and checked (248, 277, 291-295); the glass door to the office, the lift and the back stair behind its chain closed; lengths ±0.9 m; the stair's upper flights (4:05-4:09), the south-west back stair with its white iron rail (57VgO 30:27-30:40) and the first floor's service corridors not built: their plan is not known |
| `white-palace/rooms/nations-art.js` | موزهٔ هنر ملل / museum in the basement | – | 3 | none | code; exhibits Blender | – |
| `white-palace/chandelier-*.js` | لوسترها / chandeliers: crystal (108 arms), bronze ring, painted metal | – | 50 | none | Blender: organic arms and drops, 3 LODs | the ground floor's: the entrance hall's, the stair's and the small ones built in code (`rooms/props/chandelier.js`); the four rooms' in `props/lustres.js`; the upper hall's bronze ring in `rooms/upper/ring-chandelier.js`, the family hall's basket in `family-props.js`, the ceremonies hall's three in `props/lustres.js`, the state dining hall's three (108 candles each) in `rooms/upper/great-lustre.js` |
| `white-palace/rooms/marble-column.js` | ستون مرمر / marble columns of both halls | 0.86 x 5.66 m | 22 | none | code: one light shader a room, relief drawn in canvas | both halls' built |
| `white-palace/rooms/upper/canvases.js` | نقاشی‌های شاهنامه / four lantern canvases | 7.7 × 3.26 m as solved | 12 | none | code: painted in canvas 2D from looking | built: the same scenes, figures and colours in a plainer hand |

## 3. Forecourt

| Part | What (fa / en) | Size | Photos | Drawings | Tool, and why | State |
|---|---|---|---|---|---|---|
| `boots-statue.js`, `boots-form.js`, `boots-ground.js` | چکمه‌های برنزی / bronze boots | ~2.5 m | 10 | none | code: laid surfaces, creases placed by hand, exact normals, a drawn normal map | cloth folds, cuffs, shafts, shoes with sole and heel, patch of broken ground (pass 9c); the bolts, the cast letters on one shaft and the small cover in the ground are left |
| `grounds/arash-statue.js` | آرش کمانگیر / bronze archer on a rock | – | 22 | none | Blender: figure and rock | – |
| `grounds/great-pool.js` | استخر بزرگ / great pool | ~40 × 26 m | 11 | OSM | code: shared water | – |

## 4. Green Palace (کاخ سبز، کاخ شهوند)

187 photos. No measured drawing; plan and heights solved from eight photos with OSM's outline (NOTES.md). The outside was built in pass 7 (also `plan.js`, `kit.js`, `building.js`, `index.js`); the inside from pass 8 (`interior.js`, `rooms/`).

| Part | What (fa / en) | Size | Photos | Drawings | Tool, and why | State |
|---|---|---|---|---|---|---|
| `green-palace/walls.js` | دیوار سنگی / veined stone walls, green dado | ~9 m to the eave | 72 | none | code | built (012, 118, 162, 165); south-west side, entrance and garden fronts from photos, the north-east side mirrored but for its bay: never photographed |
| `green-palace/stone.js` | سنگ سبز خمسه / Khamseh stone, green marble | – | 14 | none | MaterialCraft: veined ashlar, block by block | built in code (023, 126, 141); MaterialCraft was not available |
| `green-palace/portal.js` | سردر / portal, cusped arch, star mosaic, lattice | – | 18 | none | sculta: cusps and lattice | built (005, 012, 120); the cartouche is plain: its text is not legible; its two leaves stand open on the hall |
| `green-palace/reliefs.js` | نقش‌برجسته‌ها / two marble reliefs | ~1.2 m (D) | 26 | none | Blender: sculpted figures, baked | built in code as height fields (013, 014): the same groups and poses, plain faces |
| `green-palace/lions.js` (`lion-mesh.js`, `blender/`) | شیرهای مرمر / two marble lions | 1.28 × 0.55 × 0.84 m | 10 | none | distance field in node, made light in Blender | built anew in pass 9 (060, 109, 116, 140): 18,000 triangles; normals and shade from the fine mesh; the back of the mane is not in any photo |
| `green-palace/window.js` | پنجره / carved window surrounds, grilles | – | 41 | none | sculta: scrolls and consoles | built (004, 118, 141, 162, 169): four kinds; carving simplified to scrolls and mouldings |
| `green-palace/loggia.js` | ایوان‌های گوشه / corner loggias | 3 arches a face | 27 | none | sculta: cusped arches, clustered columns | built (019, 020, 021, 123, 162): L-shaped round an inner corner; three arches on the side, two with paired columns on the garden |
| `green-palace/eave-roof.js` | بام سبز / timber eave, stepped green roof | – | 22 | none | code | built (007, 012, 086, 122, 142); the ridge's height ±0.8 m |
| `green-palace/rooms/entrance-hall.js`, `stair.js`, `hall-columns.js`, `lights.js`, `clock.js`, `white-door.js` | پلکان ورودی / entrance hall, carved balustrade | 4.16 × 9.15 m, 7.4 m high; 10 risers | 20 | none (solved from photos) | code | built (099, 117, 119, 130, 158, 182): the guards are simplified; plain where no photo looks: the landing's ceiling; the two low doors lead down to `lower/` |
| `green-palace/rooms/mirror-hall.js`, `mirror-drapery.js`, `mirror-furniture.js` | تالار آینه / mirror hall | 7.0 × 11.75 m, vault's crown 6.72 above its floor (solved from five photos; ±0.35 m long, ±0.1 m wide and high) | 21 | none | code: mirror atlas and vault drawing in `materials.js` | built (121, 145, 150, 154, 194; detail 133, 135, 136, 144, 190); patterns simplified; side doors shut but the khatam room's; the carpet's woven text and the bust's likeness left out; the back of the furniture and the fireplaces' inside are plain, not seen |
| `green-palace/rooms/khatam-room.js` (`khatam-inlay`, `khatam-panels`, `khatam-drapery`, `khatam-ceiling`, `khatam-lustre`, `khatam-furniture`) | اتاق خاتم / khatam room | 5.1 × 7.5 × 5.7 m (solved from four photos) | 7 | none | code: the small inlay is drawn at its real size, the panels in canvas | built (051, 096, 100, 160; detail 098, 105, 147), arranged as in 051, the low and the shaped table as in 100; plain because no photo shows it: the mirror hall's wall between the door and the entrance corner; the door beside the fireplace is shut; the draped niche beside it is shallow; panels keep the plan and colours of the real ones, not their single flowers; left out: the photograph on its easel, the picture leaning on the desk, the telephone |
| `green-palace/rooms/reception.js`, `reception-drapery.js` | اتاق پذیرایی / reception room | 12.1 × 7.0 × 6.15 m (solved from six photos; its five windows agree with the outside within 0.1 m) | 15 | none | code | built (101, 104, 106, 137, 138, 146, 159, 197-199, 209, 210; white-palace-030, 057), arranged as in 2018 (197); reliefs simplified; the state portrait's picture left out (dark canvas in its frame), no glass barrier; the two inner doors shut |
| `green-palace/rooms/dining-room.js` | ناهارخوری / dining room of the main floor | 5.1 × 7.5 × 5.4 m | 2 | none | code | built (134, 192) |
| `green-palace/rooms/bedroom.js` (`bedroom-mirror`, `bedroom-drapery`, `bedroom-stuffs`, `bedroom-furniture`) | خوابگاه آینه / mirror bedroom | 7.5 × 6.9 × 6.55 m (solved from a panorama and five photos) | 14 | none | code: its own mirror drawing; prisms modelled | built (031, 047, 053, 065, 166, 167), furnished as in 031; the medallions' figures are flowers only, the cabinet's pictures patches of colour; the white door beside the fireplace shut; the crest of 166 and 201 left out (another year's arrangement) |
| `green-palace/` bay (`plan.js` BAY_NE) | پیش‌آمدگی شمال‌شرقی / bay on the north-east side | 3.6-4.1 × 1.1 m | 0 | – | code | built from the inside's evidence; its look outside is an assumption |
| `green-palace/bathroom.js` | حمام / bathroom | – | 2 | none | code | only what its door shows, in `small-room.js`; the rest never photographed |
| `green-palace/rooms/small-room.js` | اتاق کوچک / dark-papered room | 4.35 × 4.6 × 5.6 m | 5 | none | code: paper drawn in canvas | built (200, 219, 031); the photograph on the cabinet left blank |
| `green-palace/rooms/lower/columned-hall.js` (`columned-hall-things`, `stuffs`, `plan`) | تالار ستون‌دار و پیش‌تالار، زیرزمین / columned reception hall and lobby, lower floor | 5.7 × 7.8 m, with bay and lobby 16 m long, 3.1-3.36 m high | 6 | none (read from the film) | code | built (211, 222, 228-230); the mirrors reflect a flat tone; heads, bronzes and clock simplified; the guest bedrooms' doors shut; plan of the ledges by eye |
| `green-palace/rooms/lower/red-hall.js` (`red-hall-things`) | تالار ناهارخوری قرمز، زیرزمین / red dining hall | 11.5 × 5.1 × 3.13 m (solved from 152, 215 and two stills) | 7 | none | code | built (152, 212, 215, 223), arranged as in 152; the dark glazed case and the floor lamps of the film left out; damask's figure, tapestries and marquetry simplified; near end wall plain, not seen |
| `green-palace/rooms/lower/stairs.js`, `red-stair.js` | پلکان پارچه‌کوب و پلکان قرمز / flame-stitch stair and red stair | 10 risers each | 6 | none | code | built (113, 153, 221, 227, 233, 234); the red stair's ceiling not seen: plain; the corridor's right-hand door shut |
| `green-palace/rooms/lower/` guest bedrooms | خوابگاه‌های مهمان / two guest bedrooms with baths | – | 0 | none | none until seen: shut doors | – |
| `green-palace/terrace.js`, `garden.js` | محوطه، حوض و باغ محور / terrace, round pool, axis garden | terrace 59 x 61 m; pool ~6.6 m | 29 | satellite | code | terrace, pool rim and four lamps built (pass 7); the garden's axis (twin walks, box parterre, spruces, ball pedestal, flags, benches) not yet: `garden.js` |
| `vali-mansion/` | عمارت والی / Vali mansion: brick iwan, veranda, painted rooms | – | 22 | none | code: brickwork; sculta: niches | – |

## 5-6. The other palaces and museums

Each becomes a folder: walls, roof, openings, stairs, then every room its photos show.

| Part | What (fa / en) | Size | Photos | Drawings | Tool, and why | State |
|---|---|---|---|---|---|---|
| `ahmad-shahi/` | کاخ احمدشاهی / Ahmad Shahi palace | 30.5 × 20 m | 3 | OSM outline | code; sculta capitals | – |
| `costume/` | موزهٔ پوشاک سلطنتی (کاخ شمس) / Costume Museum | 32.1 × 27.4 m | 55 | OSM outline | code; sculta: belvedere, loggia, portal | – |
| `attar-iwan/` | ایوان عطار / open-air stage, portico, seats | 27.4 × 8.7 m | 13 | OSM outline | sculta: columns, gable; code: seats | – |
| `royal-dishes/` | موزهٔ ظروف سلطنتی (کاخ اشرف) / Dishes Museum | 23.1 × 23 m | 26 | OSM outline | code: modern forms | – |
| `military/` | موزهٔ نظامی / Military Museum and open-air display | 39.5 × 46.6 m | 49 | OSM outline | code; Blender: guns, tanks, barge | – |
| `fine-arts/` | موزهٔ هنرهای زیبا (کاخ سیاه) / Fine Arts Museum | 60.8 × 37.4 m | 32 | OSM outline | code; MaterialCraft marble | – |
| `negarestan/` | کاخ نگارستان / Negarestan palace | 31.1 × 22.7 m | 1 | OSM outline | not to be built before it is seen | – |
| `omidvar/` | موزهٔ برادران امیدوار / Omidvar Museum, car case | 24.5 × 25.2 m | 33 | OSM outline | code; sculta capitals; Blender car | – |
| `behzad/` | موزهٔ بهزاد / Behzad Museum | 21.7 × 20.4 m | 8 | OSM outline | code | – |
| `farshchian/` | موزهٔ فرشچیان / Farshchian Museum | 21.7 × 9.6 m (OSM) | 19 | plans-005, 006 | code; sculta capitals | – |
| `mir-emad/` | موزهٔ میرعماد / Mir Emad Museum | 15.5 × 17.3 m | 21 | OSM outline | code; sculta iron stair rail | – |
| `water-museum/` | موزهٔ آب / Water Museum, garden models | 21 × 15 m | 18 | OSM outline | code | – |
| `weapons/` | موزهٔ سلاح‌های دربار / Weapons Museum | 21.4 × 10.6 m | 10 | OSM outline | code | – |
| `royal-cars/` | موزهٔ خودروهای سلطنتی / Royal Cars Museum | 38.2 × 14.4 m | 23 | OSM outline | code; Blender cars (no badges) | – |
| `kitchen/` | آشپزخانهٔ سلطنتی / Royal Kitchen | 800 m² on two floors | 29 | OSM outline | code | – |
| `albums-documents/` | موزهٔ آلبوم‌ها و اسناد / Albums and Documents Museum | 16.2 × 10.8 m | 6 | OSM outline | code | – |
| `lasting-faces/` | چهره‌های ماندگار / Enduring Faces (closed) | 24.5 × 6.1 m | 4 | plans-005, 006 | code; Blender busts | – |
| `abkar/` | کاخ لیلا، موزهٔ آبکار / Leila palace, Abkar Museum | place in conflict | 2 | OSM outline | code | – |
| `library/` | کتابخانه / library | 20.1 × 19.7 m | 1 | OSM outline | code | – |
| `service/` | ویلای ورودی شمالی و بناهای دیگر / north-gate villa, cafés, kiosks, service houses, billiard hall, technical bureau | – | 28 | OSM outline | code | – |
| `octagon/` | کاخ هشت‌ضلعی / octagonal palace (not open) | 43.2 × 44.9 m | 0 | OSM, satellite | roof only until seen | – |
| `modern-villa/` | ویلای مدرن ۱۳۱۱ / modernist villa of 1932-33 | place unknown | 2 | plans-003 (plan, 3 elevations) | code | – |

## 7. Grounds

| Part | What (fa / en) | Size | Photos | Drawings | Tool, and why | State |
|---|---|---|---|---|---|---|
| `grounds/gates.js` | دروازه‌ها / main gate, wings, inner and side gates | ~11 m block (D) | 26 | none | code: brick; sculta: tile lattice, fan | – |
| `grounds/walls.js` | دیوارها / street, retaining and river walls | – | 7 | none | code; MaterialCraft rubble | – |
| `grounds/roads.js` | راه‌ها و پله‌ها / roads, slab paths, garden stairs | 70 ways in OSM | 71 | OSM | code | – |
| `grounds/pools.js` | حوض‌ها و فواره‌ها / pools, fountains, runnels | 7 in OSM | 27 | OSM | code: shared water | – |
| `grounds/river.js` | رودخانهٔ دربند و پل‌ها / river, walls, weirs, bridges | ~1.3 km | 22 | OSM | code; Blender boulders | – |
| `grounds/lamps.js` | چراغ، نیمکت، تابلو / lamps, benches, signs | – | 28 | none | sculta: cast-iron posts, instanced | – |
| `grounds/trees.js` | درختان / planes, chestnuts, maples, cedars, spruces, pines, shrubs, ivy, lawns | ~70 ha of wood | 50 | none | shared tree library (to be made) | – |
| `people` | مردم / visitors | – | – | none | `src/lib/people.js`, city wardrobe | – |

## 0. The base (built in pass 1)

| Part | What (fa / en) | Size | Photos | Drawings | Tool, and why | State |
|---|---|---|---|---|---|---|
| `terrain.js` | زمین / ground of the complex and the land round it | 1.65 × 1.92 km near, 15 × 16.5 km far | – | Copernicus GLO-30 | code | built (base) |
| `paths.js` | راه‌ها / roads and paths as flat ribbons | – | – | OSM | code | built (base) |
| `footprints.js` | جای بناها / 60 footprints flat on their pads | – | – | OSM | code | built (base) |
| `water.js` | آب / river and pools | – | – | OSM | code | built (base) |
