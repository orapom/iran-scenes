# cull.js: what is not seen is not sent to the graphics card

30 Dec 2026. For a whole scene, without its parts knowing: `../cull.js` (hung in and decided there), `boxes.js` (the boxes a shape really fills), `ask.js` (what stands behind something, asked of the card). First made for the shrine of
Alaeddin (`frame-cull.js`, `sub-boxes.js`, `ask-cull.js` there); here without its names, for any scene. The picture stays the same, but for a single faint point now and then while one turns or walks (see "A hairline gap").

## Switching it on
One entry in `CULL` of `src/view.js`: `'kazerun-bazaar': true`, or the options instead of `true`; a scene may also say `cull: true` or `cull: { ... }` beside its `build`. `?cull=1` turns it on for any scene, `?cull=0` off, `?cull=frame` leaves out only what is outside
the picture. By hand: `const C = culler(scene, renderer, options)` once the scene stands, `C.gone()` at the end.
**Only after `node tools/check-cull.mjs <id> <base url> --phone` has said two things: a gain in ms, and no hole.** Where it gains nothing it stays off: it costs a walk over the scene in every picture (0.17 ms for 1000 to 1700 meshes on the computer).

| Option | For |
|---|---|
| `skip` | never left out |
| `moves` | moved by its shader, or often: never left out, and nothing counts as hidden behind it |
| `leaves` | stirs a little or has holes: may be left out, but nothing counts as hidden behind it (a thing can say so itself: `userData.stirs = true`, as near people do) |
| `wide` | `{ name: metres }` more room round it (a flag, a branch in the wind) |
| `behind: false` | the card is not asked, only what is outside the picture is left out |
| `mirrors: false` | what is drawn into a texture is left to three.js |

The first three take a list of names or `(object) => true`; they hold for all below that object. Most need none. Found out by itself: see-through and pierced materials (`transparent`, `alphaTest`, `alphaHash`) hide nothing; `frustumCulled = false` is never left out, nor what has an `onBeforeRender` of its own (it may note the eye there; a mirror, `isReflector`, may go); what moves
or is filled anew several times in quick succession (within some 30 pictures) hides nothing until it has stood still for 60; what changes again and again is let be for 120 pictures; a ball its maker drew larger than the shape (`boundingSphere.radius += pad`) gives the boxes as much more.
A group with `userData.stands = [[x, z], ...]` and `userData.takes = { w, h, y }` (people, cars whose meshes change with the distance) is one thing: its places are asked.

## What could go wrong, and why it does not
- **Shadows**: what is out of the picture still casts. The list of a picture is short, but everything is put back when three.js begins the shadow map (`renderer.shadowMap.render`), in the pictures that draw it too.
- **Mirrors, second cameras**: they are drawn after that, so they find everything; each has its own list by its own camera, without questions to the card.
- **Things that move or go** (a door, a part put away): when something solid that was in the last picture is not in this one, or has moved, all that was known to be hidden is forgotten in that same picture.
- **A fast turn, a jump**: what comes into the picture is drawn until the card has said that it is hidden. Known is only what stood in the asked picture whole, for eyes within 4 cm.
- **An answer that comes late** only comes to nothing. `--lag 3` of the check holds all answers back.
- **Another lens** (zoom, a finer picture after moving): asked anew.
- **The map, rays, the walk**: things are left out through their layers and only while three.js makes its list; nobody else ever sees it.
- **Two faces in one plane** may change places, as pierced and moving things are drawn after the solid ones: the check counts these points apart ("by the order").
- **A hairline gap** (not solved): in the last runs 8 of 26,288 pictures of the twelve scenes lacked one or two points, by at most 17 of 255, only while turning slowly or taking small steps; the same places with nothing left out (three of the four scenes tried) showed none. Most likely the card found no point through a gap between two walls from where it was asked, and the next picture has one. Two more pictures (Masjid al-Haram, after a jump) differ without the culling just the same.
- **A shape whose numbers a phone has let go** keeps one box; nothing is fetched back.

## Checking
`tools/check-cull.mjs` draws each picture twice at one moment, with and without, and compares them point by point: eight directions at each place, the first pictures after a turn and after a jump, standing, turning slowly, small steps, from above. Its times come from bursts by turns in one page.
`window.__cull` with `?debug=1`: `off = true` as three.js does it, `'all'` nothing left out but in this order; `dropped`, `ask.asked`, `recs`.
