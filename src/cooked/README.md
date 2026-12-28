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
  was not seen longest goes back to its small levels. Levels come by byte range out of `rest-<hash>.bin` and stay in the browser's CacheStorage.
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

## Known gaps
- The large file of the shrine is 97 MB and one file in the repo may have 100: split it (or keep fewer plain levels) before a scene needs more.
- Sheets finished later than they are made (words that load, a second wash) are cooked finished but never drawn again near by; `tools/cook.mjs` finds them by itself.
