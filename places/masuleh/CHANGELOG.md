# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-22: place folder
- **Changed:** places/masuleh/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** run the refine round; fill in the "unknown" page URLs and descriptions in SOURCES.md where they can be found.

## 2026-12-16: refine round (written, not run)
- **Changed:** nothing yet. The brief (`briefs/2026-12-16-task.md`, "Refine round") asks to check each point of the
  outside review against the named photos, log CONFIRMED or REJECTED, and fix the confirmed ones worst first without
  raising the frame cost. `briefs/2026-12-16-later.md` notes the review was redone after passes 4 and 5. No log, no
  commit, no uncommitted changes to the scene files.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex.md`: realism 5/10, accuracy 6/10)
- **Left:** town layout (left spur, lower buildings downhill on the right), ragged forest crowns, shrine caps and dome
  and its downhill façade, thinner tracks with rock faces, a continuous bazaar terrace, deeper façades, lamps at stairs
  and turns, phone framing.

## 2026-12-16: pass 5, solid trees, weathered walls, clutter (`1f7414e`)
- **Changed:** found the cause of pale, speckled crowns at device pixel ratio 1 (partial alpha from alpha-to-coverage
  leaves) and added `masuleh/opaque.js`; walls 12% greyer with 8 khaki-grey tones and more cream fronts (7% → 11%),
  measured against `refs3/flickr062.jpg`; gas pipes, cables, dishes, water tanks, tin patches and flower pots in the
  roofs' draw; near-tree clumps cut (leaves 19.9k → 13.6k). Day 8.50–8.56 ms, night 8.74–8.78 ms, start-up ~1.08 s.
  Log: `briefs/2026-12-15-progress-before-refine.md`.
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-review-after-pass-4-a-short-pass-5-the-h.md`, the
  brief for this pass)
- **Left:** village trees a little thinner; pipes and cables only read at 2×; walls a little clean up close; near
  foliage even in tone.

## 2026-12-16: pass 4, houses rebuilt one by one, cast shadows (`ad204bf`)
- **Changed:** new house kit `masuleh/houses.js` (turned boxes, L wings, terraces, jutting storeys, 13 façade types,
  openings with reveals, earth roofs on timber eaves, wall weathering shader) and `masuleh/shadow.js` (one static
  shadow map instead of the renderer's shadows); shrine rebuilt after `refs3/flickr068.jpg`; crest clusters, 15
  outlying houses to the left, branching tracks, wider road cut, gullies, scarps, the lone pale building; phone framing
  moved left and up; night with tight amber pools, half the windows cool, many houses dark. About 9.3 ms and 1.15 s
  estimated for a quiet machine. Log: `briefs/2026-12-15-progress-pass4.md`.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex.md`, realism 4/10, accuracy 5/10; its points were part of the
  brief, `briefs/2026-12-16-task.md`)
- **Left:** houses a little blocky and clean, plaster too yellow (pass 5); green roofs too many, bazaar tarpaulins
  small, gullies faint, night shopfront pools too white, far crowns round.

## 2026-12-15: pass 3, the real stepped cluster seen across the valley (`4557211`)
- **Changed:** 158 new reference photos (`refs/refs3/`, none from Commons); the camera moved back across the valley;
  the village rebuilt as a rounded cluster of 17 tiers of smaller turned houses; one big slope above with grass, woods
  and a road cut; foliage foreground; small shrine among the houses; lamps rewritten as baked per-vertex light (night
  17.2 → 8.7 ms). Day 8.5–8.9 ms, night 8.7–9.2 ms. Brief `briefs/2026-12-15-task-pass3.md`, log
  `briefs/2026-12-15-progress-pass3.md`.
- **Reviewed by:** none (orchestrator brief only)
- **Left:** no cast shadows; forest lacks height and species mix; little mist; phone crops the village; stream hidden.

## 2026-12-15: pass 2, varied jutting houses, roof walkways, 3D far canopy (`4336d15`)
- **Changed:** each storey its own volume (jutting on joists, stepped back behind a terrace, narrower), out of plumb,
  varied window rhythm, timber frames and balconies; grey packed-earth roofs; new `masuleh/canopy.js` (3D far forest
  instead of billboards); minarets with tile band, corbelled balcony, open lantern and cap; sun moved to the top left.
  Day ~7 ms, night ~10 ms (heavily loaded machine). Brief `briefs/2026-12-15-task-pass2.md`, log
  `briefs/2026-12-15-progress-pass2.md`.
- **Reviewed by:** none (orchestrator brief only)
- **Left:** the whole layout (symmetric bowl, 12 even rows of big houses), rebuilt in pass 3.

## 2026-12-15: pass 1, stairs, balconies, people, 3D near trees, valley mist, lamps (`110f6dc`)
- **Changed:** stone stairs between roof-streets, timber ring beams, balconies, chimneys, walking people, 3D near trees,
  mist bands, the camera raised to show the stream; visible sodium lamps, darker moonlit walls, ochre-olive minarets with
  a pale green dome, more walnut and alder in the village, white water on the stream, a hazy far ridge. New files
  `masuleh/lamps.js`, `masuleh/people.js`, `masuleh/trees3d.js`. Day 4.6–5.4 ms, night 6.6–8.8 ms (loaded machine).
  Brief `briefs/2026-12-15-task-pass1.md`, log `briefs/2026-12-15-progress-pass1.md`.
- **Reviewed by:** none (orchestrator brief only)
- **Left:** houses still regular boxes, far forest billboards, sun cut by the ridge (pass 2).

## 2026-12-14: first build (`4cb3f46`)
- **Changed:** the site's first commit (map, Damavand, Persepolis, Masuleh): stepped rows of houses, the geometry
  writer `masuleh/geo.js`, canvas textures, billboard forest `masuleh/trees.js`, mist.
- **Reviewed by:** none
- **Left:** clean boxes, flat trees, mist like frost, stream out of view (pass 1).
