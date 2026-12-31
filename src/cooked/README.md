# Cooked sheets: a scene's drawn pictures, ready made for phones

A scene draws its tiles, bands and cloths itself (canvas). On a phone that is most of the time before the first picture and of the stops afterwards.
Here the same drawings are made once at home, by the scene's own code, and a phone fetches them as ASTC 4x4: small first, then by the size they have on the screen.

**27 Dec 2026: for everybody on a phone that reads ASTC, in the scenes named in `checked.json`** (first `alaeddin-hossein-shrine`; from 26 Dec on trial with `?cook=1`). `?cook=0` draws, to compare. Computers draw, as ever.
On a real phone, plain and ready made in turn (A B B A): after a jump 5 to 27 pictures a second, longest stop 11.2 to 2.5 s, a jump 14.2 to 10.2 s, sheets in memory 490 to 293 MB, first picture the same.

**Never an old drawing.** `checked.json` holds for each scene a mark over all the code its sheets are drawn by (`tools/cook/code.mjs`) and the name of the cooking. The build hands the cooked sheets out only while the mark is the same; otherwise phones draw for themselves, slower and right.
When the drawing code was touched, `publish-part.sh` draws everything once and compares it with what was cooked, square by square of 32 points (2 minutes; `marks.bin`): all the same, it notes the new mark; not, it says which sheets, and somebody cooks again (steps 4 and 5).

- `../cooked.js`: `sheet(name, draw)`, the one call. It gives what `draw` gives: a texture, or an object of textures. Without a cooked file `draw` runs, as ever.
- `pack.js`: the little pack (`low.bin`: the table and all levels up to 64 points) and the textures made from it. Not there 12 s after the scene's scripts, or broken: the code draws.
- `levels.js`: which levels are on the card. The next one when a point of the picture covers more than one of the screen; middle of the view and nearest first; at most 64 MB, then what
  was not seen longest goes back to its small levels. Levels come by byte range out of `rest-<hash>.bin` and stay in the browser's CacheStorage. Over 20 MB it lies in several files (`rest-<hash>-2.bin`, ...; `PART=<MB>`; 90 MB until 31 Dec 2026), since one file in the repo may have 100 MB and one at Cloudflare 25.
  A server that does not answer byte ranges (Cloudflare) has each level as a file of its own instead, `rest-<hash>/<place>.bin`, cut at the upload by `cloudflare/ready.mjs`, and says so with `low.bin` (`X-Pieces`); the phone fetches the same bytes.
  Blocks tint fine lines on many-coloured tile and give beaten gold green fringes. So a level they carry worse than 36 dB (up to 600,000 points) is in the pack plain too, and is taken
  as long as all that is seen fits in 70 % of the budget; beyond that, blocks again where plain costs most.
- `near.js`, `../pages/cooked-worker.js`: within 1.5 m (3.5 m where the full-size level is below 36 dB), standing, the code's own drawing takes the blocks' place. Drawn in a worker by the scene's own module.
- The light layer (`../fit/pictures.js`) leaves these sheets alone: they have a budget of their own, and it would make blocks of them again.
- Sheets with numbers in the fourth channel (the marble paving's roughness) are always plain: a canvas or the encoder spoils the colours under a low fourth channel (blotches on dark stone).
- `dump.js`, `tools/cook.mjs`, `tools/cook/astc.swift`: the cooking (macOS: its own encoder, nothing to install; the smaller levels are the graphics card's own, read back, since its rule for odd sizes is not two by two). `tools/cook/push.sh`: onto the branch.

## Which sheets
One rule for all scenes, no trial (docs/PERFORMANCE.md, "Ready made or drawn"): `node tools/sheets.mjs <id>` estimates whether a scene is worth cooking; `tools/cook.mjs ... --rule` picks the sheets by their own times. Without `--rule` all are cooked, until the rule was checked on a phone.

## Bringing a scene over
1. `import { sheet } from '../../cooked.js'` and put the slow drawings in it: `map: sheet('front', () => frontSheet(k))`. A name for each picture, the same every time; all changes to the picture inside
   `draw`. Not for sheets whose canvas or `userData` other code reads (it would find blocks): leave those as they are.
2. Beside `build` in the scene: `sheets: (ctx, name) => ...`, which touches whatever asks for that sheet; add the scene in `../pages/cooked-worker.js`.
3. A shader that asks `textureSize(map, 0)` takes `map.userData.full` ([width, height]) instead when it is there: the texture may hold small levels only.
4. `OUT=dist-x node tools/build.mjs <id>`, `node tools/cook.mjs <id> dist-x cooked`, look at it with `cooked/` copied into `dist-x/`, then `zsh tools/cook/push.sh <id> cooked/<id>`.
5. Publish `src/cooked/checked.json` with the scene (cook.mjs has noted the mark there), after the push. Only its own file name is accepted by the page, so the order cannot show a wrong picture, only a drawn one.

## Where the files are
On the branch `cooked`, one commit that is replaced each time, so no old pictures pile up; never on `main`. The site's build copies the branch to `/cooked/`. Only our own drawings, nothing from photos.

## Walking floors
Explore mode reads what one may walk on and what stands in the way out of the scene itself (`../explore.js`): the same numbers on every phone, and on a phone the longest work after the shaders (the shrine of Sayyid Ala al-Din Husayn, a real phone, 30 Dec 2026: 17.7 s of the way in).
So they are made once at home. `node tools/cook/floors.mjs <id> dist-x` opens the scene as a phone does, waits until everything is there, reads every floor in every state of the place, packs it (`../explore-ready.js`: heights in whole centimetres, each told by its neighbours; what is blocked as runs) and compares:
the same cells blocked, the same places to stand, the same ground reached on foot from where one begins, over stairs and through doors. The files are small (the shrine's three floors: 72 KB) and lie on the branch `cooked` under `floors/` (`tools/cook/push-floors.sh`); the mark is `floors.json`, over all files the scene reaches but people, sky, birds, fish, letters.
- **When a phone takes them:** the build's mark holds; the floor has the same bounds and cells; everything it was read from is listed by the scene now (each mesh by its name, its corners and its place). What is listed and was not there at home is laid over it. Otherwise explore mode reads the floor itself, as ever. `?floors=0`: always so; `?floors=1`: taken on a computer too, and with an old mark.
- **A scene that builds while one walks** gets the finished floor at once if it shuts what is still to come: a mesh named `not-yet` among its solids, level plates over that ground (`alaeddin-hossein-shrine/arrive.js`, `plates()`). Without it the ready floor is taken when all is there.
- `publish-part.sh` looks at the floors of the scene it publishes, and of up to three (`FLOORS_MAX`) others a shared file has touched, and makes them again when they changed (a minute or two each). What has run out all the same `tools/cook/stale.mjs` says in a line each; for those: `node tools/cook/floors.mjs <id> <dist> cooked/floors --fresh`, `zsh tools/cook/push-floors.sh cooked/floors/<id>-*.bin`, publish `floors.json`.
- Not for lands that are a function (`terrain`): they have no grid. Floors that come and go (`ready`) are made if they are there once all is built.

## Shaders asked for ahead
The first picture's shaders are known beforehand: their texts are the same at noon and in the evening, in winter and summer (31 Dec 2026: 103 of 103 in Nasir al-Mulk, 141 of 141 in the shrine of Imam Reza). A scene asks for them only when it is built; the card has nothing to do until then.
So `tools/cook/shaders.mjs` opens each built scene as phone and computer, in every state, at 12:00 and 21:00, and writes down what both hours share (40 to 140 KB a scene, `shaders/` on the branch `cooked`, noted in `shaders.json`); `site/ahead.js`, inline at the head of the scene's page, gives them to the card at once.
- **On the scene's own canvas**, made there and taken by the engine: a second hidden one would need the browser's cache to find anything, finds only what is finished, and costs memory. three.js gets the finished shader when it hands over the same text; any other text goes the usual way.
- **When it is used:** the mark in `shaders.json` holds (`shaderCodeOf`: three.js's version and every line that can bear on such a text, in all files scene and engine reach). A wrong list does no harm but wasted work. Not with `?weather`, `?clouds`, saving data. `?ahead=0`: without. `__ahead.stat`: asked, taken, met by nothing (`other`), thrown away (`left`).
- `publish-part.sh` writes the published scene's list anew when its mark changed. After a change in shared shader code the build names the others: `node tools/cook/shaders.mjs <dist> cooked/shaders <ids|all>` (40 s each), `zsh tools/cook/push-floors.sh --shaders cooked/shaders/<id>-*.bin`, publish `shaders.json`.

## Sheets painted from orders
Dear tiles drawn by one function of the scene (`painter()` in `imam-reza-shrine/paint.js`) can be painted by workers instead of the page: `../painted.js`. The orders to the canvas are written down at home (30 to 100 KB a sheet), the Rust painter of `/rust/` (`site/rust/sheets.wasm`) carries them out.
- **Bringing a scene over:** one line, `export const painter = given('painter', draw), normalCanvas = given('normals', slopes);` (`draw` gives `{ ca, cd, a, d, ... }`: two canvases, their contexts, its tools). Then `node tools/cook/painted.mjs <id> <dist> cooked/painted`, `zsh tools/cook/push-floors.sh --painted <file>`, publish `painted.json`.
- **The tool decides:** left out are sheets drawn onto another canvas, read back or sent to the card while the scene is built, those under 50 ms on a phone, those more than 3 of 255 off in the mean; of the rest the dearest for each KB, 700 KB in all. The same drawing asked for twice is fetched once.
- **Not worth it** where the drawing has very many small shapes: the glass of Nasir al-Mulk is 822 KB of orders for some 0.4 s of a phone's drawing.
- **Not for** sheets made of sums over points (marble, slopes of a relief): those are work for `../beside.js`.
- Phones only; `?painted=0` draws, `?painted=1` on any device. The scene is not shown before every sheet is there. A painter that fails: the page opens again and draws, for that visit.

## Known gaps
- Sheets finished later than they are made (words that load, a second wash) are cooked finished but never drawn again near by; `tools/cook.mjs` finds them by itself.
