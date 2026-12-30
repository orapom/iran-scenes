# Speed, cost, and working beside others

**The short list to build by: [PERFORMANCE.md](../PERFORMANCE.md).** Budget and tools: [GUIDE.md](../GUIDE.md), chapter 10. How this book works: [METHODS.md](../METHODS.md).

## The best way we know now

**1. Measure so that the number means something.** The machine is never quiet; single readings differ up to four times.
- The graphics card's own time: `node tools/work/shot.mjs <url> <out.jpg> --gpu`. Old and new build on two ports, by turns, both orders, least of 30 to 40 frames.
  Two builds against each other: `node tools/gpu-pair.mjs <ids> <old url> <new url> [--night] [--at x,y,z]` (25 Dec 2026) does the turns itself; its `gain` holds on a busy machine, to about 0.1 ms at best.
  In a script of your own with two pages in one browser: `__view.sleep(true, true)` in both first, or the front one goes on drawing.
- Find the cost by hiding one thing at a time, in turn, in one picture. It is seldom what one thinks: 22 draws of a far gate cost more than its pixels; 159,000 fewer triangles gave nothing measurable.
- One material: twelve sheets of it over each other, by turns with twelve plain ones, `gl.finish()` and a pause after each, least of 40 (`__view.cost()` in `src/lib/ground/demo.js`). Repeats to about
  0.1 ms at a load of 10 to 25. Without the pause the plain one came out dearer.
- Two pages in one browser suit the graphics timer (bursts of 8 frames by turns); for whole-frame time one page at a time in ABBA order showed a difference the pair had hidden (Sabalan).
- A test machine that has seen the page keeps its shaders and hides the longest stops: make shader texts unique for a cold run.

**2. What has paid, largest first.**
- Do not draw what cannot be seen. Triangles of merged meshes sorted into 15 m cells: street of the Arg 5.7 to 3.4 ms (`src/scenes/arg-karim-khan/view-cull.js`). Lists of hidden meshes a room or
  court, found with occlusion queries (`src/scenes/alaeddin-hossein-shrine/cull.js`, `make-unseen.mjs`,
  4 minutes): 1,008,000 to 572,000 triangles. Look straight up too; make the lists last.
- **The same for any scene, by shared code** (30 Dec 2026, `src/lib/cull.js`; figures and dangers below, "Culling for every scene"). Try it before writing lists or cells of your own.
- Light that adds nothing still costs. Dark or far lamps: every scene leaves them out since 25 Dec 2026 (`src/dark-lights.js`: 0.07 to 0.4 ms less by night in six scenes, nothing by day, same picture).
  Faces turned away as well: one `if` round RE_Direct in the scene (`light-skip.js`, alaeddin): -0.7 to -1.4 ms; not where leaves let light through.
- Many lamps: bake a wash at the start (night 7.2-8.3 to 5.7-6.1 ms), or the nearest ten from a pool ([light.md](light.md)).
- Far copies of every mesh over 2,500 triangles, made in a worker, swapped only while drawing: 4.63 to 2.24 million, 0.18 % of pixels differ (`src/scenes/persepolis-site/far.js`).
- Seen through a door only what the door shows: Najaf's chamber 754,000 to 359,000 triangles, Mecca's plazas 21 to 13 ms (`src/scenes/masjid-al-haram/halls/outlines.js`). From the air leave out what
  is too small to see (`src/scenes/imam-reza-shrine/kit/far-cull.js`: about 17 to 10 ms).
- Count texture reads of a ground shader: 24 a pixel at Hormuz, two planes at three scales instead: about 6 to 3 ms. Matt things (earth, scrub, far leaves) with the plain Lambert light: Lut 14.8 to about 7.2 ms with sand and silt only where they lie.
- Closed rooms: leave the sun out of their materials (`src/scenes/imam-ali-shrine/riwaq.js`, about 1 ms). One `discard` in a shared shader slows everything that uses it: pierced work gets a material of its own.
- A mirror picture (pool, polished floor) is a second drawing: keep it while the eye stands still, off above 25 m.
- Put what belongs only to an edge behind an `if`: half the cost of the ground shader was arithmetic, not pictures.
- Draw walls first, leaves last; indoors the house before the trees: a great room 6.6 to 4.0 ms (Nazar Garden).
- Plain colours of one part in one draw (colour and roughness on the points): 273 to 190 calls.
- People close to the eye cost most ([people.md](people.md)). Since 30 Dec 2026 the library sends only those in the picture, and whoever is under 380 points high with half the triangles: Imam Reza's court on a phone 4.3 to 2.7 ms of the card, the same picture to blind readers (`tools/check-people.mjs`).
  Two things it taught: count what goes to the card, not what is in the picture (a set with `frustumCulled = false` is sent also from behind the eye), and choose a level by its size on the screen, with what it lets go under one point. Tubes for twigs cost more than leaves ([plants.md](plants.md)).

**3. No stop at the door.** Build the inside a part at a time a few frames after the opening view (longest frame 0.7 to 0.2-0.3 s); rooms as generators that yield, the room one stands in first
(`src/scenes/saadabad-palace/slices.js`: 577-2557 to 378-591 ms before the door). Ask for shaders
right after the first picture, three or four at once, not twelve; draw a plain stand-in until ready; drawing of sheets in workers; textures 2.5 MB a frame (`src/scenes/persepolis-site/ahead.js`, `stand-in.js`). Check: `tools/check-freeze.mjs`.
What comes late must not stand black meanwhile: stone colour from the first frame, nearest first, `src/lib/ready.js`.

The engine helps: `src/first-shaders.js` asks for the opening view's shaders together (40 scenes 58.8 to 15.6 s of standing page), `ctx.warm(part).then(show)` for later parts. Never toggle a light's
`visible` or `castShadow` while running: use its intensity. Reading back from the graphics card
waits for all that is queued: ask between two pictures, in strips (`idle()` in `src/explore-near.js`).

**4. Prove "nothing changed" in node, not by pictures:** compare shader text and geometry of every caller, old and new; a second shows it. Pictures cannot: people and leaves move.

**5. Walk it by program:** `node tools/check-walk.mjs <id> [--reach]` (214 doorways, 200 jumps in seconds; scenes whose ground is a function), `tools/walk-explore.mjs` on grids. After new glass or
panels too: a strip 1 mm wide left beside a cut-out shuts a way and shows in no picture.

   Land from the air too, where no floor reaches: an eye height that is not a number passes every sight test, so the picture is blank and everything is drawn in full
   (Bishapur 13 million triangles for the rest of the visit, taken for a fault of the far levels at first). `Number.isFinite` on the eye after each step of a test finds it at once.
   And test a thing after minutes of walking, not only from a fresh page: rain measured every shape in the scene anew, 6 to 8 s at four times slowed after ten places, nothing to see when tried alone.

**6. Give speed a pass of its own, early.** Bishapur logged "over, as before" in every pass and stands at 13 to 20 ms against 6.

### Working beside others
- Is the port showing YOUR build? `node tools/serve.mjs --check <port> <folder>`. One session tested another's build for two hours, two publishings were lost to an own old server: write its process id
  down and end it at DONE. Never build into the folder being served.
- Never `pkill -f <words>` or `killall`, however harmless the pattern: it stopped other sessions' workers three times (once nine shared jobs and three scenes, since on macOS an option after the
  pattern counts as one more pattern). `cmd & P=$!` ... `kill $P`. Block it where a worker
  is started: `env PATH="<repo>/tools/work/bin:$PATH" claude -p "..." --disallowedTools "Bash(pkill:*)" "Bash(killall:*)"`. Its full path is still open.
- Start a worker with "Read <task file> and carry it out". Give it one written brief with the last pass's lessons, the disk rule (no frame folder over 100 MB left behind) and "write the state every
  few minutes": workers cut by a limit then lose little. Times from the clock, never by guess.
- Before publishing a shared file compare it with the live one; `publish-part.sh` merges or refuses. A shared material's change goes out first and alone, then the parts.
- A test script that goes on after a failed build shows the LAST pictures: delete the old sheet first, stop on error.
- A trial that changes the opening view: behind an address switch, off, until the owner has chosen.

- Let test scripts close their browser on a timeout too; six were found still running after hours. Read the publish script's `DRY=1` list first.
- Cost of a worker is mostly re-reading its own talk: hand over at a safe step near 200,000 to 250,000 tokens, log with "next", measures and failures. Do not save on judges (all small helpers together were 8 %).

### Traps in three.js and shaders
- `shader.replace(...)` that finds nothing says nothing (`swap()` of `src/lib/shader.js` throws): a paving's whole wear step was dead from the day it was written while each review said "clean". Test that the text differs. Likewise `//` in one-line shader text swallows the rest.
- A state flag read inside `onBeforeCompile` breaks when the other state is built meanwhile: read it when the material is made.
- `aoMapIntensity` over 1 makes hollows negative: blue slivers. Slopes from dFdx/dFdy of a height show as 2 x 2 blocks in grazing light: keep slopes in the texture.
- `addUpdateRange` on a DataTexture (r187) wrote only the first row of each range.
- Faces turned the wrong way are invisible, not black: undersides of vault ribs were missing for 25 passes. Look at each new building from outside, above and below.
- A patch without its own `customProgramCacheKey` shares another material's program. A power of a value just below zero gives black specks.
- Two faces in one plane flicker (found in many scenes; `node tools/check-planes.mjs <id> <url>` lists them, 25 Dec 2026): 2 to 3 cm of cover. Repeated things (chandeliers, ceiling squares) laid on a grid cut through walls: cut them back by the wall's own outline and test by numbers.
- Lines finer than a pixel break into dashes: widen them to the pixel (`fwidth`) and pale them by the same share.
- Thin brass merged into one mesh (lamp chains) smears dark blotches in the shadow map: `castShadow = false`. A strip of sun under every ceiling is the shadow's bias.
- Seeded chance numbers: put new things last, or everything after them moves.
- Explore mode reads solids when it starts: hidden parts are not there, until they are shown near the visitor (25 Dec 2026). Walls thicker than a cell pair are hollow for the walk: hang level unseen plates through the mass
- A stand-in used only while something loads is what slow phones really see: test it by making the real thing late (Bishapur's walk squares read in a worker: over 20 s on a phone, and the stand-in height lay 9 m too low, under the palace; `places/bishapur/check-switch.mjs --late 90`, 25 Dec 2026).
  (`src/scenes/persepolis-site/walk-mass.js`). A map jump or a landing no longer ends in such a hollow (`src/explore-mass.js`, 25 Dec 2026), so a scene needs the plates only for eyes put there by hand. Instanced sets swapped by hand want an unseen solid of their own.

**Going in without a standstill (Shrine of Sayyid Ala al-Din Husayn, 25 Dec 2026).** On a slowed phone view the longest stop on the way in fell from 13 to 16 s to 2 to 3 s, the first step from 60 to 69 s to 48 s, programs from 390 to 250; no pixel changed.
- Build later parts in steps of some milliseconds a frame, sheet by sheet and then part by part (`warm.js` of that scene), and let explore's `arriving` wait for them with the view going on.
- Many patched materials differ only in numbers baked into the shader text. Lift the numbers into uniforms and give materials with the same text one program key (`lean.js`, its table made by `make-lean.mjs`).
- **Compare pictures of the old and the new build at a dozen spots after every such step.** Leaving out instanced meshes with count 0 took the trees' shadows away: their shadow sets stand at 0 and fill in `onBeforeShadow`. Nothing else had noticed.

**Occlusion lists that know the way one looks (same scene, 25 Dec 2026).** Lists per cell of what can never be seen from it save more when each mesh carries one bit for each eighth of the round: 12 to 32 % fewer draws on a phone's view, walking script about 10 % less, none while standing.
- Make them from eight upright pictures and one up, one down per eye, then a second round of eyes in between; test with the camera of the very picture drawn (`scene.onBeforeRender`), not with last frame's.
- Check with random eyes. Gratings and slatted cloths show through gaps a hand wide, now here, now there: leave them out of the lists.
**Culling for every scene (30 Dec 2026; `src/lib/cull.js`, `src/lib/cull/README.md`, `tools/check-cull.mjs`).** Made from the shrine of Alaeddin's three files. A merged wall is asked about by the few boxes it really fills; what stands behind others is left out while one stands and looks round.
Phone view (412 × 915 at 2.625, headless browser on an M3 Pro, processor slowed four times), mean of seven places on the ground at noon; desktop 1280 × 800, four places, measured just before the last change to the drawing order. By turns in one page, one run each: a difference under about half a millisecond is noise. Not on a real phone.

| Scene | phone, standing: draws | triangles (thousands) | ms | turning, ms | walking, ms | desktop, standing: ms |
|---|---|---|---|---|---|---|
| Masuleh | 121 → 65 | 1081 → 516 | 9.8 → 7.7 | 11.8 → 12.0 | 10.2 → 9.1 | 7.9 → 5.4 |
| Nasir al-Mulk | 211 → 135 | 581 → 423 | 11.5 → 9.4 | 12.1 → 11.0 | 15.1 → 13.3 | 9.1 → 8.0 |
| Kazerun bazaar | 285 → 184 | 1081 → 927 | 22.1 → 20.2 | 26.4 → 25.7 | 23.6 → 23.4 | 11.2 → 10.1 |
| Masjid al-Haram | 200 → 141 | 1191 → 896 | 13.6 → 11.9 | 15.8 → 15.8 | 15.6 → 14.6 | 12.3 → 10.5 |
| Imam Ali shrine | 145 → 92 | 534 → 417 | 15.7 → 14.1 | 19.9 → 18.7 | 16.0 → 15.4 | 6.3 → 5.9 |
| Imam Reza shrine | 132 → 91 | 655 → 485 | 12.6 → 11.2 | 11.3 → 11.0 | 13.7 → 13.4 | 8.1 → 7.5 |
| Bayn al-Haramayn | 222 → 147 | 648 → 453 | 12.6 → 11.4 | 10.2 → 10.1 | 12.7 → 12.8 | 11.1 → 10.3 |
| Arg of Karim Khan | 113 → 72 | 305 → 167 | 7.2 → 6.1 | 8.2 → 8.0 | 7.3 → 7.3 | 6.4 → 5.7 |
| Tomb of Ferdowsi | 140 → 97 | 498 → 371 | 8.3 → 7.3 | 6.7 → 6.4 | 8.3 → 8.0 | 6.3 → 6.1 |
| Dowlatabad | 126 → 85 | 387 → 228 | 6.3 → 5.5 | 7.5 → 6.3 | 8.2 → 8.4 | 7.1 → 6.6 |
| Prophet's Mosque | 106 → 82 | 1354 → 941 | 14.8 → 14.2 | 14.0 → 13.3 | 13.5 → 12.9 | 10.7 → 9.3 |
| Akbarieh | 118 → 92 | 510 → 419 | 9.7 → 9.3 | 9.9 → 9.6 | 11.0 → 10.4 | 10.6 → 6.4 |

- **When to put things back:** three.js makes the list of a picture, then draws the shadow map, then the picture (with the mirrors in between). Things left out by their layers in `scene.onBeforeRender` and put back as `renderer.shadowMap.render` begins are missing from that one list and nowhere else: shadows, mirrors, rays and the map see all, and the
  pictures that draw the shadow map are light too.
- **Prove it on one moment, not on two builds:** draw the same picture twice in one frame, with and without, and compare point by point; no people or leaves to excuse a difference. Let every mirror be drawn anew in both, draw twice before comparing, and when something differs run it with nothing left out in either (`--control`): the 4800
  points missing for one picture after a jump in Masjid al-Haram were the scene's own (its arcades choose their level a picture late).
- **A thing with an `onBeforeRender` of its own may be doing work there** (choosing its level by the eye, laying its copies): left out it stops doing it, and is a picture late when it is seen again. Masjid al-Haram's arcades showed it. The shared code leaves such things alone.
- `renderer.info` starts again with every mirror: triangles counted after a picture were only those drawn since. `info.autoReset = false` and a `reset()` of your own.
- What it cannot do: while one walks only what is outside the picture goes (hidden things need an answer for the very spot); a scene that is slow by its shaders or by its own `update` gains nothing.

**A whole landscape by cells (Bishapur, 25 Dec 2026; `src/scenes/bishapur/far/`).** 49 phone views: 5.56 to 1.67 million triangles on average; the gorge 13.2 to 4.2 ms on the graphics card, the opening view only 14.3 to 13.5.
- A mesh as one index in cells, each with levels made in a worker; the geometry's groups name the cells of this frame. Swap in `scene.onBeforeRender`, back in `onAfterRender`: walk, rays and parts see the mesh whole.
- Let the first buffers go (`geometry.dispose()`) once the cells have corners of their own: 214 to 136 MB.
- Grass thinned to every k-th blade, k times as wide, shows as soon as a blade is wider than about 2 pixels; at 6.6 all blind judges saw it. Mending it cost 0.2 M triangles.
- **Leave out only what is under ONE pixel, on a phone too:** a limit of 2.2 took the battlements off a far fortress. A far copy that is light already stays whole. One judge of three saw it, the numbers did not: look at every single vote.
- Walking floor in squares round the visitor, read by a worker: first step 5.1 to 0.1 s. Where two sheets of floor meet, a cell's middle can fall into the hairline between them: fill slits one cell wide.

**Still parts keep their places (same scene, 25 Dec 2026).** three goes over the matrices of every object for every picture, hidden ones too, and the scene forces all its children each time, so `matrixAutoUpdate = false` on the parts alone does not end it.
- Look first which objects ever move (`position`, `quaternion`, `scale` before and after a walk): here none of 2350. Then give each part's root an `updateMatrixWorld` that returns at once; wake it on `childadded` anywhere below (texts that are fetched), and go over one part a picture in turn as a safety net (`stiller()` in that scene's `idle.js`).
- Script walking 18.4 to 10.7 ms, standing 28.6 to 22.2 (slowed four times). Prove it by comparing every `matrixWorld` with one worked out afresh, at several spots, after texts have come.
- Sorting the opaque draws by program gave nothing measurable and made coincident faces change places.

### Phone (25 Dec 2026)
A phone's processor is about four to six times slower than the desk's and its page dies when it holds too much; its picture is small. So the same scene is fitted to it by shared code, by itself; a scene needs nothing for it.
- **What the engine does** (`src/fit.js`, phones and tablets only, except depthOnly): large pictures (over 256 x 256) kept at a quarter of the memory on the graphics card, each one only if its own error is small
  (44 dB while the scene's pictures are light, 36 and 32 only in heavy ones; pictures of numbers such as normals and masks never); the page's own copies of canvases and large shapes let go once the card has them, and read back if somebody asks; a thing whose shader is not ready waits for it
  instead of stopping the page; fewer points while one moves, only where the card is too slow, all of them again when one stands. `?fit=0`, `?fit=1`, `?scale=0.72` set it by hand.
- **Opening** (`src/first-shaders.js`, all devices): shaders are asked for before the first picture and waited for without a stop, pictures sent in slices. A scene whose `build` is a generator (`*build(ctx)`, `yield* partSteps(...)`) is
  built in slices too: longest stop at a slowed processor on Persepolis 30 to 36 s before, 4.3 to 4.7 s after. **A plain `build(ctx)` stays one stop as long as it takes: making it a generator is the cheapest large gain a scene has.**
- **A shadow picture nobody reads the colour of:** `target.userData = { depthOnly: true }` on a scene's own render target takes the colour off (a third to two thirds of its memory).
- **Parts made when one comes near:** `nearPart(build, (camera) => near?)` of `src/parts.js` puts them in one queue, 10 ms a picture; `build` may be a generator. At Tang-e Tikab a jump into the park stood still for 12 s at a slowed
  processor (one part of 10.3 s, made in the first picture there), now 1.3 s, and the park grows while one looks (over the two jumps of `phone-weight.mjs`: 13.9 to 3.6 s). Mind: shadows are drawn anew when a part comes, and a still view (reduced motion) gets all at once.
- **Test as a Mali phone:** many phones have no `KHR_parallel_shader_compile`, and what depends on it did nothing there, unseen on any computer. `phone-weight.mjs` hides it now (and the timer) at a processor slowed 6 times
  (`--parallel`, `--cpu 4` for the old way: figures of before 26 Dec 2026 do not compare); `same-view.mjs --no-parallel`. `src/shader-wait.js` stands in for it by fences. In Chrome `useProgram()` waits for the link: never "to make sure".
- **The way in:** a floor wider than 130 m is read first in a patch of 84 m round the visitor, the whole while they walk (`src/explore.js`, by itself). While somebody waits, the card is asked when its own job is done, not when the card is idle.
  First step, same emulation, old/new: Persepolis 24-37 / 6.5 s. `arriving(pos)` holds the visitor as long as the scene says: give null where the floor and walls near by are there (the shrine waited 34 s for rooms nobody was in).
- **Far levels for any scene** (`src/lib/far.js`, 27 Dec 2026): Bishapur's, made to take only sets set up many times; four scenes on phones, a line in `src/view.js` each. Triangles to about half, from above to a third. Look first at `?far=1`, then two blind judges; and count while one TURNS too: in Masuleh, whose trees stand in cells already, they were twice as many.
- **Far levels for any scene** (`src/lib/far.js`, 27 Dec 2026): Bishapur's, made to take only sets set up many times; five scenes on phones, a line in `src/view.js` each. Triangles to about half, from above to a third. Look first at `?far=1`, then two blind judges.
- **From high above** (Persepolis, 27 Dec 2026, `roofs.js` there): a frame that draws the shadow map anew must not make every "far shape" helper stand back, or the picture itself is drawn in full too (3 to 9 million triangles in single frames): put the whole
  place back between three.js's list and its shadow pass (`light.shadow.updateMatrices`). Columns under a closed roof: 0.8 of 1.8 million triangles that nobody can see. Two savings that looked harmless were not, and only pictures live beside new showed it: a curtain
  over a slit between two land grids stood on the skyline as a wall (sew the coarse grid to the fine one's edge instead), and half-size sun pictures left as they were while high up put dark patches on low walls (give the nearest their full size once the eye stands still).
- **A second renderer on the page** (a map, a picture in a corner) needs the same care as the first: `debug.checkShaderErrors = false`, `shaderWait(canvas)` before it is made, `holdBack(renderer, scene)`. Without them the site map held a phone for 1 to 3 s.
- **Drawn sheets ready made** (27 Dec 2026, `src/cooked/README.md`): what a phone draws on canvases for seconds can be drawn once here, kept as ASTC on the branch `cooked` and fetched level by level. The build hands it out only while the drawing code is the one it was checked
  against. Compare drawings by the mean of squares of 32 x 32, not by a hash: the edges of paths differ from run to run (9 sheets of the shrine), the means by 0.02 of 255 at most.
- **What filled a stop:** the text of `/phone/` names the five longest stops by kind (shader, upload, read, scene update, floor...). Work names itself with `globalThis.__took?.('name', ms)`.
  26 Dec: the one long stop while opening is **the scene's own `build`** (cpu/6: Kazerun 12.6 s in one step, Nazar 6.2 s, Chogha Zanbil 3.1 s), not shaders: make it a generator and `yield` between and inside parts; no shared code can cut it.
- **Reading from the card waits for the shaders** (Chrome, measured 26 Dec 2026): `getBufferSubData`, `readPixels` into memory, `getExtension` the first time and `getProgramParameter` wait for every shader linked before them, although their own fence has passed
  (370 ms against 0.5 ms with only drawing queued); no `requestAnimationFrame` comes meanwhile either. A Mac links lazily and hides it: `phone-weight.mjs` lays 80 ms of the card's queue behind each link (`--link 0`: not), and `--blocks` names the calls that held the page.
  So: read when `gl.__waits?.calm() ?? true`; nothing hidden is linked before the first picture (`warm.js` did: 46 shaders, 5 s, in Nazar); between two shaders nobody waits for, the card gets as long for the pictures. Every program before the first picture costs 75 to 150 ms there.
- **Under the loading bar only the first picture's own work** (26 Dec 2026). Every helper has its own clock (1 s, 3 s, the first `update()`), and on a slow phone all of them run out before the first picture. That made Bishapur's first picture later with each
  version (12.2, 17.5, 20.0, 25.2 s on the owner's phone); in turn on the emulation: 17.2 s before 25 Dec, 23.1 live, 18.8 s now. The engine calls no `update()` while the picture is made ready, and `ctx.shown` is a promise of the moment it is there (`ctx.opened(ms)`: yes or no):
  what a scene starts by a timer or a promise of its own says `await ctx.shown` first, above all what draws, reads back or opens a second WebGL context (Bishapur's shrubs were photographed on one, twice, in front of the opening).
- **A mirror with the screen's shaders** (26 Dec 2026, `src/mirror-programs.js`): three.js writes tone mapping and the screen's colours into each shader's text, so all that a `Reflector` shows was made twice (Nazar: 80 of 165). A switch in the shader leaves
  both out while the mirror's picture is drawn: the same numbers to the bit, first picture 25.4 to 16.3 s (emulated, in turn, two runs each). Every scene with water or a polished floor gains by itself; `tools/check-mirrors.mjs` counts what is made twice.
- **While somebody walks, shaders nobody waits for come one in 1.2 s** (26 Dec 2026, `src/shader-wait.js`, `src/warm.js`, only cards without `KHR_parallel_shader_compile`): the way in waited two seconds for all hidden shaders, gave up, and yet they went on in a hurry: 90 in Bayn al-Haramayn, each
  75 ms of the card, all through the first walk. Now it says that it gave up (`ctx.warm(...).drop()`), what the picture lacks goes first, the rest when one stands: walking 34-42 to 48-52 pictures a second (emulated, two runs each in turn); turning and jumps right after get a part of what is put off (60 to 52, 58 to 54). Not everywhere: Imam Ali walking 44 and 44, turning and jumps 60 to 55; Masjid al-Haram walking 37 to 48, jumps 57 to 46 (one run each). It spreads the shaders, it does not save any: fewer of them does.
- **Shadow maps 16 bits deep on phones** (26 Dec 2026, `src/fit.js`): 34 MB less for one of 4096, 8 for 2048, in 35 scenes; only where the scene's bias is at least six of its steps. The picture: hairlines at shadow edges (at most 0.2 % of the points by more than 8 of 255, mostly under 0.05 %).
- **Equal corners by index, tried for all and left** (26 Dec 2026): what halved Persepolis (641 to 357 MB) gave Kazerun 5 % and Saadabad 13 MB for 0.2 s of building: it pays only where shapes are made face by face without an index.
- **The phone emulation counts a shader as 75 ms** (`tools/phone-weight.mjs`, measured on the computer before each scene) and slows the processor twice; earlier figures (250 ms, six times) do not compare. The first picture still swings by half on a busy computer: compare two builds in turn, several times.
- **What brakes the finished scene** (26 Dec 2026, `src/numbers/without.js`): `/phone/` ends by waiting until nothing new is made, then stands 3 s each as it is, in a quarter of the width and height, in one flat material, with nothing drawn, and as it is again. Only `small` faster: points and shaders; `plain` faster: long shaders or their pictures; only `script` faster: triangles; none: the page's own work. Tools: `--query without=1`. On a computer all stand at 60: it needs the phone.
- **`/phone/`** also has each scene without the light layer (`&fit=0`; `phone-weight.mjs --query fit=0`), a fixed speed test at the start and end of a run (a hot phone shows itself), and the switch of state as last step.
- **Budget:** `src/numbers/budget.js`; every publish prints what is over it as a warning (`tools/check-phone.mjs`, from `docs/phone-weight.csv`). After a change of weight: `node tools/phone-weight.mjs <base url> <id> --csv docs/phone-weight.csv`.
- **First what the opening view sees** (Persepolis, 26 Dec 2026): eight parts, then the picture, the rest a slice a picture. First picture 37.5 to 11.8 s at a quarter of the processor. The price: a far jump asked for early waits until the rest is there, and slices take from the walk:
  10 to 12 fps while making, 48 once each slice while moving was 8 ms and followed by twice its own time of rest.
- **Large pictures by nearness:** a relief sheet needs its finest level only where a point of the picture is no larger than one of the sheet. With that and sun pictures of depth only in 16 bits: 779 to 151 MB.
- **Something raw on the card must tell three.js.** `gl.disable(DEPTH_TEST)` without `renderer.resetState()` left whole pictures, shadows and the walk's height grids drawn unsorted for seconds; the visitor sank 4 m and nobody saw why. Check: `gl.isEnabled(gl.DEPTH_TEST)` after `renderBufferDirect`.
- **Test the way people use it:** the tool for the change of state runs with reduced motion, where the early build is off, and so passed what was broken. And look at when a result file was written before quoting it.
- **Same picture?** `node tools/same-view.mjs <id> <old url> <new url> <folder> [--phone] [--night]` compares two builds point by point at spots of the site map. Always run old against old as well: that is the noise. Look at the largest patch, not
  only at the share: a strip of writing lying on a floor was 0.2 % of the points, lost among grain, and two blind reviewers saw it.
- **Test the opening at 6 pictures a second** (Bishapur, 26 Dec 2026): hold the page's `requestAnimationFrame` to 160 ms. Work counted in pictures ("a look every 40, wait 80") takes ten times as long on a phone as here: the owner's
  phone drew 4.1 million triangles where the Mac said 2.2. Count by the clock, and make the levels of the opening view while the scene is being built (`bishapur/far/ahead.js`): 5.1 -> 2.3 million in the first picture.
- **Do not wait for workers or timers inside `build()`:** the engine rests with `scheduler.yield()`, and that lets no timer and no worker's answer through (a timer of 0 ms came after 3 s). Wait in `opening()`.
- **Never fetch anything back from the card on a phone.** `getBufferSubData` and `readPixels` stand behind all that the card still has to do, shaders too: 10 s in one run on the owner's phone, single stops of 2.3 s, but 91 of them only 0.15 s on
  this Mac, so it does not show here: count the calls (wrap `getBufferSubData`, note `new Error().stack`). Shapes a scene will still read are kept by touching `attribute.array` and setting `attribute.__back = 2`; a small floor is read by a worker
  (`bishapur/world/walk-tiles.js`, `cell`) instead of explore mode's drawn grid.
- **Compare the processors first** (the speed test of `/phone/`): the owner's phone counts as fast as this Mac unslowed (38 against 42 ms). Its long stops are waits for the card; slowing the processor 4 times shows other ones.
- **A level for each copy, not for each cell**, and small shapes (stones, blocks) made lighter by collapsing edges, not by grouping points (strays 6 % of the size against 11 to 25 %): opening 2.6 -> 1.9 million triangles, the same picture.
- **Who stands still needs less** (Bishapur, 26 Dec 2026; `bishapur/far/rest.js`): half a second after the eye stops, only the copies (stones, tufts, trees) that really stand in the picture are laid down, in buffers of their own, and a moment
  later cells hidden behind walls, columns and hills go too: the large still meshes are drawn once into a depth picture of half the size, then the card is asked for every cell's box (`ANY_SAMPLES_PASSED_CONSERVATIVE`, answers some pictures later).
  At phone size, opening 1,820,000 -> 791,000 triangles; at 28 map spots 0.5-2.8 -> 0.05-1.5 million, the picture the same within the noise. What one moves with stays ready beside it, so starting costs one picture at most. An upright picture is
  narrow: single copies outside it were the larger share. This is not the "hiding behind low walls" below: it is asked of the card for this very eye. Mind: the engine lets the eye breathe 0.08 m up and down (widen the boxes by that, seen past the nearest thing);
  people, beasts, leaves and pierced things must not count as standing in front; when one of the things in front goes or changes, all comes back at once; nothing is asked while shaders are linked (`gl.__waits`).
- **Lighter land and walls: draw edges together, do not group points** (Bishapur, 26 Dec 2026; `bishapur/far/lighter.js`): meshoptimizer's simplifier comes with three (`three/examples/jsm/libs/meshopt_simplifier.module.js`) and runs in a worker. Colour, light and normals
  go in as attributes, each weighted so that its allowed error (colour 0.02, light 0.06) costs as much as the level's own allowed distance; numbers that count metres (uv) are weighted by metres per unit. City land at 0.1 m: 33 % of its triangles; worn floors 9 to 25 %.
  Mind: thin plates with two sides fall into each other (niche backs lost 67 % of their surface while the reported error stayed small): compare the surface of each level with the full one and refuse what loses over 2 %.
- **Walking, single copies outside the picture go too** (`bishapur/far/cone.js`): a cone round the picture, widened by 1.2 m and some degrees, laid anew when one has moved or turned out of it. Prove it by asking, in the very picture drawn, for every copy whether it should have been there.
- **Many cells, few draws:** lay the lists level by level, not cell by cell, so that neighbours of one level lie side by side and go in one draw (526 -> 200 to 300).
- **Shapes on the card:** colours, light and shares in 16 bits, side by side (only numbers up to 8; larger ones stay as they are), corners no list uses left out, lists of land that is being replaced taken off.
- **A question that itself holds up others:** a scene that asks "is it calm?" every picture while one stands can put off the shaders waiting for just that calm. Ask the cheap things first, the shared one last and rarely.
  After such a mend the fixed windows of `phone-weight.mjs` can look worse (standing 24 -> 15 pictures a second) because the work is done sooner: compare the list of shaders (`renderer.info.programs`, cacheKey) after the same walk in both versions before you call it a loss.
- **After a jump, hurry only the shaders of what is in the picture** (Bishapur, 27 Dec 2026; `bishapur/world/world.js`, `inView()`): a part that arrives asked for all its shaders at once, seen or not: 88 in 30 s, 4 to 16 pictures a second. Eight of the cave's 58 materials are in the
  picture as one arrives. Those alone are waited for; the rest is left out of the making ahead for 12 s (`userData.noWarm`), then comes one in 1.2 s (`gl.__waits.walk(true)`, also while one stands). What is turned to sooner is made at once.
  Drop a hurry when nobody waits any longer (`w.drop()`). And measure the time until the place is shown beside the pictures a second: a version that idles under its veil has the better rate and the later picture (place shown after 27-31 s against 14-23 s).
- **`renderer.compileAsync()` is no way to wait for a part** (Bishapur, 29 Dec 2026): on a card that cannot say when a shader is ready (`noAsking` in `tools/as-phone.mjs`) the gorge was built after 21 s and still not shown after 64. Wait with `ctx.warm(part, soon)` and a limit of some seconds, then add it: what lacks a shader is left out until it has one (`shaders()` in `bishapur/share.js`).
- **Opening a second canvas waits for the first one's shaders** (the same day): `new WebGLRenderer` for the bushes' pictures stood 3.1 s while 27 shaders were in the queue. `await ctx.shown` first. And when a tool jumps, then measures something else, look where the visitor stands in each version: two versions were compared at two places.
- **What a walking floor needs may be far less than all** (the same day): to read the squares under one's feet all rooms of all houses of the town were built, 4 s of an opening on a processor slowed four times. Give the reader of squares the outlines of what is not built yet, and build only what reaches into a wanted square (`blocks` in `world/walk-tiles.js`).
- **What left the card for lighter levels comes back with every look from straight above** (the same day): explore mode reads floors with each shape whole and with `onBeforeRender` off, so a scene that calls `geometry.dispose()` on the full shapes has them on the card again afterwards, for good: 80 to 170 MB in Bishapur. Dispose of them again in `scene.onAfterRender` when the camera is an `OrthographicCamera` (`off()` in `bishapur/far/index.js`), batch by batch: later, all at once, the most on the way stays high. And look at such a figure with the same things shown in both builds before explaining it away.
- **Do not idle for workers before the next step** (the same day): the opening waited up to 2 s for far levels although the scene could be mounted meanwhile; and a build that asks "ready?" without a rest keeps the page from hearing the answer: `yield` a promise of a few ms. Together with a memory of the last values of the noise: today -> 270 in the valley 10.6 to 7.0 s, in the great hall 21.0 to 8.4 s (slowed four times).
- **Share work between workers by size, not by number of jobs,** and let the first picture wait 2 s at most for its levels: heavier levels had put it off by 2 s (Bishapur).
- **Count a jump from the click**, the time under the veil too: `node tools/jump-seconds.mjs <id> <old url>,<new url>` (27 Dec 2026), second by second, builds by turns. `goto()` waited 4 s for the shaders of the WHOLE scene, then left them all in a hurry.
  Dropping that hurry alone showed what it had hidden: a room of 16 surfaces was still missing seconds after the wait, once 22 s. `ctx.warm(part)` waited for every shader of any material the part shared, those of parts made later too, and each new part went in front of it.
  Now (`src/warm.js`) a part waits for its own ways of drawing only, the one somebody waits for goes first, then the one that lacks least; one goes there under the veil, which stays until the picture THERE is whole (10 s at most). (Since 28 Dec 2026 there is no veil: one flies there, hovers and comes down when it is whole, `src/explore-way.js`; `node tools/check-jump-flow.mjs`.)
  Alaeddin's observatory room, from the click, a phone emulated, old and new by turns: by day 11.3 to 6.3 s and 14 to 29 pictures a second, by night 14 to 5 s; missing after the wait before (3 runs of 5), whole now. Its portico: no gain (47 to 43 pictures a second, longest stop the same).
- **The first picture asks only for the shaders of what is seen** (27 Dec 2026, `src/who-is-seen.js`, phones, every scene by itself). A third of the shaders asked for before the first picture belonged to things hidden behind others altogether, and each holds a phone's card 75 ms.
  The scene is drawn once in depth alone with one plain shader, then the card is asked, surface by surface, whether one point of it would pass (occlusion queries); what does not is left out of the first pictures and has its shader a moment later. Cost 0.2 to 0.4 s, so only from 24 kinds of surface on.
  A phone emulated, by turns, two runs each, after a warm-up: Arg 15.0 to 12.9 s (66 to 45 shaders), Alaeddin 15.9 to 12.8, Masjid al-Haram 12.9 to 10.6, Bayn al-Haramayn 10.1 to 7.8, Soltaniyeh 8.6 to 6.4 (48 to 31). Imam Ali, 81 to 75 shaders: under a second (three rounds under two conditions: 13.9 to 12.8 and 11.9 to 11.3). First pictures of 43 scenes by day, 16 by night and 8 in the complete state, old against new: the same but for people, birds and flags in motion.
  No gain where a mirror is in the picture (Nasir al-Mulk, Imam Reza, Nazar...: it may show what is hidden from the eye, so nothing is left out). `?seen=0` turns it off, to compare.
  Two traps: a scene's `onBeforeRender` may swap shapes for the drawing alone, so whoever calls it by hand calls `onAfterRender` too; and the scene's own leaving out must have been applied before one looks.
- **Showing everything for the floors draws everything once** (Imam Reza, 27 Dec 2026): a scene whose `ground()`/`solids()` shows all its parts, to hide them again in the next `update()`, is asked in the middle of a picture, on entering and every 2 s; that picture draws the whole place behind the walls.
  In the shrine that sent every court's sheets to the card at the first step (286 MB there now, 509 before). `explore: { showsAll: true }` puts back what was shown for that picture. Only for scenes that hide in `update()`; one that hides as the picture is drawn and keeps a list of it (Alaeddin's `cull.js`) must not have it: things would stay shown, or hidden.
- **`dispose()` did not free every sheet on a phone** (27 Dec 2026, `src/fit/pictures.js`): a sheet whose canvas had been emptied, but which stayed plain (blocks did not carry it well), was never deleted from the card. It is now, once the canvas is gone; for that nothing may hold it: three.js's list of the last picture still knows the mesh, so set `texture.image = null` after `dispose()`.
  And what is drawn only to be photographed (a room for the mirrors' glass) goes when the photograph is taken: 60 MB in Alaeddin.
- **No reading while a shader is being made** (27 Dec 2026, shared: `src/shader-wait.js`, `src/fit/arrays.js`, `src/fit/pictures.js`). On the owner's phone single stops of 10 to 12 s, always inside a reading from the card: it waits for EVERY shader handed over, and their texts (`compileShader`) went
  to the card all at once, 40 to 56 after a jump, though only one was linked at a time. Now a text goes with its own link, whoever reads asks `gl.__waits.calm()` first, and the numbers of a shape that live on the card alone are copied there and fetched when they are ready (`attribute.__away()`). Shadow maps leave
  a thing out until its shader is there, as the picture does. A computer hides all this: `node tools/check-card-waits.mjs <id> <url> --compile` lists each call that would wait, with who made it. Readings may hold the shaders back for a quarter of a second at most: without that limit they came a third slower
  (Alaeddin, 4 jumps each, by turns: shaders in 30 s 106 / 68 without it, 121 / 121 with it; seconds from the click and pictures a second equal to before). Not yet measured on a real phone.
- **What was made for a moment must be taken off again** (rain, 27 Dec 2026, `src/lib/weather/README.md`, last chapter): shaders asked for ahead go on being made after nobody wants them, and changed materials stay dear. After each passing state (weather, map, another era) measure the opening view once more.
- **A jump on the map flies over places:** above 90 m a second nothing is begun there (gorge and river bank were built while one stood in the valley 3 km on).
- **Tried and taken out:** working out the places of still things only now and then. In groups inside groups the turns never met, and new things stayed at the origin; it had saved 0.02 to 0.5 ms a picture.
- **Work beside the page** (26 Dec 2026, `src/beside.js`, its head says how): two or three workers do pure arithmetic (points of drawn sheets, numbers of shapes); the same to the last bit; without workers the page does it itself. What is much dearer to make than to read
  is kept on the device (`src/keep.js`, at most 150 MB, by the built file's own hashed name, so a new publish never meets an old thing). Kazerun's 31 sheets took 1.5 s off the page's own work at a quarter of the speed.
  Workers reach arithmetic only: not shaders, uploads or drawing.
- **Pictures drawn on a canvas go to workers too** (Nasir al-Mulk, 26 Dec 2026: 94 of them, first picture 20 to 6 s, second visit 4.3 s, the phone emulated). The pattern to copy is `src/scenes/nasir-al-mulk/tex/`: `sheet.js` (canvas without three.js), `list.js` (which drawings), `drawn.job.js`, and `drawn.js`, whose
  functions have the names of the drawings, so that the parts only change where they import from. A sheet kept as PNG is where keeping pays: 50 ms to read, half a second to several seconds to draw. The worker's edges differ from the page's by a few of 255 in some points; arithmetic stays equal to the bit.
  Mind: the page loads the job file as well (for its address), so it may do nothing on loading.
- **The trap in giving way:** `scheduler.yield()` comes back before the workers' answers and other messages are heard, so everything handed out arrived only when the scene stood. The engine now gives way over a `MessageChannel`.
- **Work done again hides under small names:** in Kazerun `[...poly, poly[0]]` stood in the question "is this point near the street?", so a cache kept by the outline never hit: 2 of 4.8 s. `tools/check-shapes.mjs` proves afterwards that every shape and picture is the same (checksums, both versions), `tools/check-visits.mjs` times first and second visits and the longest stop.
- **People in steps:** `yield* peopleSteps({ ... })` instead of `makePeople({ ... })` in a scene built in steps: a crowd of many kinds was one stop of up to 0.25 s at the desk, 1.3 s on a phone.
- **The short recipe for an old scene** (Chogha Zanbil 9.4 to 5.7 s, Shahr-e Sukhteh 13 to 8 s, no stop over half a second, 26 Dec 2026): (1) profile the build; (2) move arithmetic that knows no three.js into files of its own (`../../noise.js` instead of `tex.js`), list it in
  `made-list.js`, ask for it first thing in build() over `maker()` of `src/beside.js`; textures stand at once with one point and are filled when the answer comes, so nothing else in the scene changes; (3) give what remains long a `make.steps = function* ...` with `yield`
  between its pieces; (4) `check-shapes` for both eras, `check-visits --cpu 4`, `same-view`. A canvas with `willReadFrequently` whose points are read gave the same bits in a worker as on the page.
- **A build in steps, in an hour for 24 scenes** (26 Dec 2026; longest stop on an emulated phone 1.5-13.5 s before, 0.2-0.65 s after in 21 of them): `build` becomes `*build` with a `yield` between its parts; `node tools/long-steps.mjs` names what still holds the page;
  that builder becomes `xSteps` (a `yield` after each statement and each row of its outer loop) and is asked for with `yield* xSteps(...)`; who wants it at once gets `through(xSteps(...))` (`src/through.js`). A sheet asked for deep inside cached code is made ahead: `readyAhead`, same file.
  People and birds come the same way (`yield* peopleSteps`, `yield* birdShapes`). Never a `yield` for each single point (a million steps cost more than the work): `if (!(i & 4095)) yield`. A loop that ends its round with `continue` jumps over a `yield` at its end.
- **The noise is 2.5 times quicker** (`noise2` in `src/noise.js`, 26 Dec 2026): it asked for 16 remainders a point, now for 2; four million points gave the same bits. It was the dearest function of nearly every build, so look at what all scenes share before mending one.
- **Ask small questions:** a "reader" of the ground for the whole site went through every track and dig for each sherd; one for the 24 m round the heap gives the same answers at a fiftieth of the time. Distance to an outline: one root at the end, and none where the outline's box is out of reach.

- **Measure after a long walk, not only from a fresh page** (Bishapur, 27 Dec 2026): on a real phone the valley drew 5 to 9 million triangles, here 0.5 million by the short test. The levels of detail gave up a set after its eighth change, and nobody who had just come had walked that far. The phone's own tour, the same places in the same order in one visit,
  showed it here at once, without slowing the processor. Any rule of the kind "after n times leave it alone" needs a test that goes past n, and should say so on the console when it applies.
- **Script in every picture can come from things that are not drawn:** `updateMatrixWorld` walks invisible objects as well. In Bishapur's temple corridor (processor slowed 4 times) that and parts building all at once were 48 ms a picture, then 29.

**The rest of a large place while one is already there** (Persepolis, second round, 26 Dec 2026; processor slowed 4 times, live and new by turns):
- **In units, the nearest first, each finished by itself** (`src/scenes/persepolis-site/units.js`): a jump asked for at once waited for the whole site, 44 s; now for what stands within 45 m of its goal, 17 to 20 s. What the others are cut and laid to comes first.
- **A builder that stops at its own seams** (`yield` between rooms, walls, materials) costs one line a seam, and a list of the slices over 40 ms by name shows where the next belongs: from 0.95 s in one piece to 0.35 s at most, the shapes the same bit for bit (a hash of every shape, before and after).
- **What is only sums goes to a worker** made from the functions' own source text; three.js's own sums over a shape are five times quicker written out over plain arrays, to the last bit the same (`swift.js`).
- **The loading page tells the share of the time** (28 Dec 2026, `site/loading-bar.js`; the owner had seen the bar near its end beside "50 %"). The bar was moved by the browser's compositor while the build held the page, the number by the page itself: two clocks. Now one plan (which share at which coming moment)
  is given to the compositor for bar, both numbers and the seconds alike: the numbers are strips of rows moved behind a window, so nothing of it needs the page. What is expected: this device's own times for the scene, else `site/load-times.json` (`tools/load-times.mjs`) times this device's pace; corrected by bytes, steps, shaders ready, pictures sent.
  In a scene: nothing to do; a build in steps gives the bar its steps, `beside.js` its answers. Most phones say nothing between asking for the shaders and having them all, so that stage goes by its expected time alone. How near it comes: worked out from 18 openings on a real phone, 1 to 5 points off on average (20 at most; the table is partly made from the same openings); in a browser on a very busy computer 8 to 10 on average, 47 at most, beyond the wanted 7 and 15: there the shaders' stage takes 1 to 3 times as long from one run to the next.
  The seconds left were wrong by more than a third in half the cases there and in 39 of 124 by the real phone's earlier runs, so they are shown only with `?seconds=1`, until proved. Check: `tools/check-loading.mjs` (also by calculation from a real phone's runs, `--real`).
- **Nothing else is begun while somebody waits or lands,** and under a loading page the pieces are long (150 ms): change of state far from the opening view 48 to 51 s -> 22 to 25 s.
- **What waits in a line keeps hold of what it waits with.** Two helpers, each right by itself (one pours big pictures in turn, one lets go what nobody looks at), froze the page together in one jump of six to nine, and no single run of any check showed it: a check that failed once is run 20 times with the error's stack before it is called chance.
- **Pictures of two builds only once the light has settled** (45 s in halls and doorways): at 15 s the same doorway differed by 32 of 255.

## What did not work, and why
- **One clock for all late work** (26 Dec 2026): shaders ahead, parts near by, walking floors, skyline, making pictures small and what a scene adds in `update()` shared 5 ms a picture while walking, 14 standing, and what a step took too much was owed by the next pictures. Six scenes, phone emulated, in turn, two runs each
  (Imam Reza, Bayn al-Haramayn, Masjid al-Haram, Nasir al-Mulk, Hormuz, Tang-e Tikab): walking 46.4 before, 43.4 with it, turning 54.9 and 52.3, jumps 45.7 and 40.6 pictures a second: nothing gained, the difference is noise. Why: only 5 pictures in 100 carried more than 6 ms of late work, 1.5 in 100 more than 16 ms, and those were single
  steps that no clock can cut (`yield` inside them does). What stops a walk is elsewhere: shaders and pictures handed to the card. Left out.
- **Keeping light things on the device:** a sheet drawn in 20 ms reads back no faster, and the second visit gained nothing (Kazerun). Only what takes many times its reading time is kept.
- **Building the inside when the visitor enters:** 3.8 to 10.1 s of standstill.
- **Taking night lamps out by `visible`:** the first change to night recompiles everything, 11.7 s under load. The `if` does the same without it.
- **Hiding what stands behind low or open walls** (lanes at Kazerun): 10 % fewer triangles and visible things missing.
- **A resolution that adapts while moving:** each change stops the picture 0.13 to 0.2 s. **Nearest-first drawing or a depth pass for people:** no gain.
- **Single numbers from a wrong unit:** head maps fifteen times too fine cost 48 s, a blur that was not needed 0.5 s. Print cells per kind before making anything faster.
- **One shader for materials that differ in a few numbers** (Persepolis, 224 -> 186 shaders, the numbers as uniforms, texts equal): 3 s fewer links once, but each picture 40 to 60 % dearer (harem 14.6 -> 21.4 ms), because the numbers are sent anew at each change of material; with a shader each they stay where they are. Share a shader
  only where the numbers are the same too.

## Open: not good enough yet
- Few scenes were measured on a quiet machine; the shrine in Shiraz stood there at 8.1 ms a frame (5.4 on the graphics card), Bishapur at 13 to 20. An empty page takes 2.3 to 2.8.
- `light-skip.js`, two kinds of far levels (`persepolis-site/far.js`, `bishapur/far/`), `view-cull.js`, `walk-mass.js` and `bishapur/world/walk-tiles.js` each live in one scene, `slices.js` in two versions.

**Things that stand still cost too (27 Dec 2026, `src/still.js`, on by itself on phones).** three.js goes to every thing for every picture to work out where it stands; a thousand things were 3 to 10 ms on a slowed processor. Not the sums cost that (left out, with the same numbers coming out: no gain), but the going there. Now groups in which nothing moved for 40 pictures are gone to in every eighth: Kazerun's bazaar 10.6 to 2.8 ms, Imam Ali 6.5 to 1.7, Imam Reza 4.4 to 2.1; every thing in its right place in 200 pictures of 17 scenes. `?still=0` compares. Helps most where what moves hangs in a small group of its own, not deep among still things. Looking up shader programs again (another suspect) happens 0 to 14 times a picture here: nothing to gain.

**Empty sets (27 Dec 2026, `src/empty.js`, on everywhere).** An instanced set with `count` 0 draws nothing, yet three.js gets its program, numbers and lists ready: 430 of them cost 6.3 of 28 ms a picture on a real phone (Kazerun's bazaar). The engine now leaves them out at the last moment, for shadows and mirrors too; `?empty=1` compares. A scene still does well to set `visible = count > 0`: then such a set is not listed and sorted either.

**Lamps that give no light (28 Dec 2026, `src/dark-lamps.js`).** The engine's two fill lights stood in every lit shader of 29 scenes that hold one or both at 0: Imam Ali's first picture 19.7 to 16.9 s on a real phone without them, the picture the same. A new scene that lights itself with its own sun puts its id there; `node tools/check-lamps.mjs <base> <id>` goes through the day and says whether they really never shine. `?fill=1` compares. A see-through material with two sides is drawn twice and has two shaders more: `forceSinglePass: true` where the far side need not be seen through the near one (the site map: 11 shaders instead of 17).

### A page that opens again where the visitor stood (28 Dec 2026)
On phones a change of state opens the page anew. The new view stayed awake while the visitor's floors were being made, so the engine drew its first picture before its shaders had been asked for together, and waited for them one by one.
It now sleeps until the place is ready (`mountEra()` in `src/pages/scene.js`). Emulated phone, slowed 3 times: Bishapur 23.0 to 16.5 s (longest stop 4.2 to 0.9 s), Persepolis 11.5 to 5.8 (6.1 to 0.4), Baqi 6.5 to 5.2 (1.5 to 0.75), Shapur's cave 7.3 to 6.3; same place, same picture. `?back=0`: the old way, to compare.

### Figures made beside the page (28 Dec 2026)
The stops of 200 to 540 ms marked "scene update" in the courts of Imam Ali's and Imam Reza's shrines on a real phone were near figures made in the middle of a picture. A worker makes them now (`src/lib/people/shapes.js`).
Emulated phone, slowed 4 times, ten jumps from group to group in Imam Ali's shrine: stops over 150 ms 30-35 to 0-1; the longest 354-505 to 118-206 ms. The billows of clouds are made in small steps after the opening (`puffStep()`).
A test for the same elsewhere: `__took` with "scene update" over 60 ms while jumping about; what shows up there and is only arithmetic belongs to `beside()`.

### Whoever hovers waits for what is built between two pictures (Bishapur, 30 Dec 2026)
With the dark waiting screen gone, a jump into Tang-e Chogan flew there at once and then hung in the air for 55 to 63 s on a slowed phone. Four causes, in the order in which they gave time:
- **The arithmetic was all on the page.** Textures, ground and cliffs went to `beside()` (`bishapur/gorge/jobs.js`; `pack.js` sends a group of meshes and back, materials by name). A buffer the job needs goes along as an `ArrayBuffer`, not
  a `Float32Array`: `keep.js` makes a text of the arguments, and a buffer's is `{}`. The emulation slows only the page, not its workers: a real phone gains less than it shows.
- **`x % 1` in an inner loop** is a slow call in V8. `x - Math.floor(x)` gives the same bits for x >= 0: `chunk()` (27 cells of noise) four times faster, 0 of 2 000 000 results different. A test of boxes before the nearest point of a line of 13 to 34 pieces was slower.
- **10 ms of building a picture** while there is nothing to do but wait: 24 ms now, only for the part somebody hovers before.
- **A wish that the next picture took back:** the part was marked as wanted by the click, and unmarked by its own distance test while the visitor was still far. A mark set by one hand and cleared by another needs two names.
And a floor the map names (`level`) must exist on every page that has that map: `where()` finds nothing, and explore mode asks again for three minutes.

