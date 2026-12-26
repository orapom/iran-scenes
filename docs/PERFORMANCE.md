# Fast and beautiful: how to build a scene so that it need not be made light later

The owner, 26 Dec 2026: build it that way from the first line, check speed now and then on the computer and the phone, and never let quality fall.
This is the list; how and why stands in [methods/speed.md](methods/speed.md). The way is yours to choose: if you find a better one that keeps the numbers and the picture, change the entry here.

Marks: **[phone]** gain seen on a real phone, **[measured]** in our tests (computer, or a phone emulated), **[expected]** sound reasons, not proved here yet.
First version, 26 Dec 2026: single runs mostly; it is tightened as the shared speed work goes on.

## The one thought behind it
A place may grow with every pass; **the time to its first picture must not.** The opening view has a budget of its own, and what is added elsewhere costs it nothing.

## A. From the first line

### Before building
- [ ] Cut the plan into **units**: a hall, a court, a stretch of garden. Each knows its box, from where it is seen, how it is built, and a light stand-in for afar. **[phone]** (Persepolis: first picture 83.5 to 24.2 s, on a faster line; without the scripts 64 to 21 s)
- [ ] Write down what the **opening view** really shows. Only that is built before the first picture.
- [ ] List the **surfaces** (brick, plaster, tile, wood, cloth...) and plan a few materials for all of them, not one for each part.

### Building
- [ ] `*build(ctx)` is a **generator** with `yield` between and inside parts, no step over some 8 ms at the desk. A plain `build` stops the page as long as it takes (12.6 s in one scene). **[measured]**
- [ ] Order: opening view, then the first picture, then the nearest units; far ones when one comes near (`nearPart` in `src/parts.js`). **[measured]** (a jump 13.9 to 3.6 s)
- [ ] What a scene starts by its own clock (a timer, a promise, a second WebGL context) says **`await ctx.shown`** first: before the first picture it stands in its way. **[measured]** (Bishapur 23.1 to 18.8 s, a phone emulated)
- [ ] Late work in **short slices while somebody moves** (8 ms, then twice as long a rest). After a jump on the map only what stands there in a hurry, the rest slowly: slices of 90 ms gave 7 pictures a second. **[phone]**
- [ ] Heavy sums (levels of detail, floors, sheets) in a **worker**; the shared way is `src/beside.js`. `build()` waits for one only with `yield promise` (or `yield* B.all()`) where `ctx.soon` is true, else a view made in one go would hang. **[measured]**
- [ ] **Look for work done again and again before anything else**: profile the build (`PLAIN=1 node tools/build.mjs <id>`), and ask of the dearest function how often it gets the same input. One outline remade for every point was 2 of 4.8 s in Kazerun. Workers gave a tenth of that. **[measured]**
- [ ] Count waiting **by the clock, not in pictures**: a phone draws six a second while opening. **[measured]**

### Materials and shaders
- [ ] Every shader costs a phone 56 to 93 ms. What differs between two like surfaces is a **number (uniform) or a picture, never shader text**. **[measured]** (390 to 250 in one scene)
- [ ] The number of lamps stays **the same all day**: a lamp not needed gets intensity 0. Never toggle `visible` or `castShadow`. **[measured]**
- [ ] Two-sided and transparent only where it must be; matt far things with the plain Lambert light. **[measured]** (Lambert)
- [ ] A mirror (three's `Reflector`) draws the scene again: one where the place has one, kept while the eye rests. It asks for no shaders of its own any more (`src/mirror-programs.js`, nothing to do; a mirror made by hand gets twice the shaders). **[measured]** (a small garden: 165 to 85 shaders, first picture 25.4 to 16.3 s, emulated). Check: `node tools/check-mirrors.mjs <base url> <id>`.

### Textures
- [ ] **As fine as they are seen**: decide points per metre from the nearest a visitor can stand. Full size only near, smaller levels beyond. **[phone]** (Persepolis: 1,114 to at most 121 MB during the run)
- [ ] A small tile that repeats plus a mask for wear and dirt instead of one large sheet for a wall; one sheet shared by all who use that stone. Joints and wear must not show the repeat. **[expected]**
- [ ] Inscriptions, carpets and other single works keep their full detail near by: save on what nobody can see, not on them.
- [ ] Shadow pictures hold depth only (`target.userData = { depthOnly: true }`). **[measured]** (1,177 to 675 MB)

### Shapes
- [ ] Keep the **index**: no `toNonIndexed()` before merging without need. **[measured]** (shapes about halved, with 16-bit normals)
- [ ] What repeats is instanced; what is merged is merged **per unit**, never across the whole site, or nothing can be left out. **[measured]**
- [ ] Far levels for everything heavy, leaving out only what is under ONE pixel. No more triangles than points in the picture (about 1.1 million on a phone). **[phone]** (Bishapur's opening 3.8 to 1.8 million, walking 17.5 to 23 pictures a second)
- [ ] What cannot be seen from a room or court is not drawn. **[measured]** (1,008,000 to 572,000 triangles)
- [ ] What never moves is told so (`calm.js` in Persepolis, `idle.js` in the shrine). **[measured]**

### Floors and numbers
- [ ] Walking floors come in **squares round the visitor**, made by a worker, not read back from the graphics card. **[phone]** (reads 10.2 to 0.5 s, jumps 11 to 26 pictures a second)
- [ ] Give a shape's numbers to all who need them **before** they are let go. Never `getBufferSubData` or `readPixels` during a walk. **[phone]**

## B. Check while building, not at the end

| When | On the computer | On the phone |
|---|---|---|
| After each new unit | frame time at the unit (`shot.mjs --gpu`), nothing else slower | `node tools/phone-weight.mjs <url> <id>`: what is over the budget |
| After each pass | opening, a walk, three jumps, change of state, day and night; `tools/check-freeze.mjs` | the same run with `--csv docs/phone-weight.csv`, compared with the last row |
| After a change for speed | `tools/same-view.mjs` old against new, and old against old for the noise | the same with `--phone`; two blind judges |
| After a big step | | a real phone: `/phone/`, the text kept in the scene's log |

- One run proves nothing: old and new in turn, several times. A scene may be faster in one figure and slower in another: write both down.
- What a new unit adds to the **first picture** must be nothing. If it does, it was built too early.
- Over the budget: mend it **in the same pass**. Later it costs a pass of its own.

### Limits
Shared, in `src/numbers/budget.js` (warnings, not refusals), for an emulated phone:

| | at most |
|---|---|
| Textures, shapes, drawing targets | 256, 160, 64 MB |
| Shaders | 120 (aim: 60 before the first picture) |
| Draws, triangles while walking | 300, 900,000 |
| First picture | 15 s (aim: under 10) |
| Longest stop | 0.7 s |

On the computer: about 6 ms a frame at 2560 x 1600 on an M3 Pro. No scene measured on a real phone holds all of these yet; they are where we are going.

## C. Quality comes first
- Nothing goes live whose picture is worse: near and far, day and night, both states, desktop and phone.
- Save in this order: what nobody sees; what is there twice; what is finer than the eye can tell; when things are made. **Never the subject itself.**
- If only a loss would help, leave it, and write down what is too heavy.

## D. What we tried and would not do again
- Waiting to build an interior until the visitor enters: 4 to 10 s of standstill.
- Leaving out what is smaller than 2 pixels instead of 1: battlements of a far fortress vanished.
- Hiding what stands behind low or open walls: visible things went missing.
- A sharpness that changes in many steps while one moves: each change stops the picture.
- Sending a scene ready-made as large files: 43 s against 9 s to the first picture on a slow line. Small levels first is being tried.
