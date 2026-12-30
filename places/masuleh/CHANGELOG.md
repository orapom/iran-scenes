# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-31 01:02: the outer forest is planted behind the loading page, the picture the same
- **Why:** the table of the first minute of all scenes (30 Dec 2026): on a phone emulated four times slower the first step away from the set view stopped for 0.58 s, in every run; there the trees seen only from elsewhere were planted in one go.
- **Changed:** `masuleh/forest.js`: `plant()` makes them, `explore()` shows them; `masuleh.js` plants them while the loading page still stands. On phones the walking floor and the shaders of the first steps are made there too (`FIRST` in `src/view.js`). Same trees, same places.
- **Tried and dropped:** planting in steps while one walks: not needed.
- **Sources:** none new, not searched: nothing that is seen changed.
- **Checked:** two runs each way in turn: longest stop 583 to 50 ms, first step 0.3 to 0.1 s, loading 7.9 to 9.5 s. Four views by day and night, computer and phone size, against the live version: no patch differs. Its ready-made walking floors still fit. No error.
- **Reviewed by:** none, only the moment of building changed.
- **Left:** on a computer the forest is still planted at the first step away; a real phone.

## 2026-12-27: far things in fewer triangles: tried on phones and taken back, the picture as before
- **Tried** (`src/lib/far.js`, live for an hour): 1.6 to 1.2 million triangles at the opening, but 1.8 instead of 0.8 while one turns: the scene's trees stand in cells already, and gathered anew more of them were drawn outside the picture. Off again; `?far=1` shows it.
- **Checked:** two blind judges saw no difference in eight pairs. Nothing new was built, so no review.
- **Left:** from above some 1.0 to 1.2 million triangles (limit 0.9), single pictures of 2 to 4 million when its own shadow picture is drawn anew.

## 2026-12-26: what stands outside the picture is not drawn
Forest, crowns, land, far ranges, walls and roofs stand in cells. On a phone view (412 x 915), triangles at the most while walking: 3.4 to under 0.9 million. The picture is the same (old build against new, phone by day and computer by night, opening and five spots each: only birds differ). Shared: `src/lib/cells.js`. No look was changed, no review needed.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build stops between the sheets, the ground, the houses, the forest and the people (it was one piece); nothing is built differently.
- **Measured** (emulated phone, processor slowed four times): longest stop 4.9 to 0.39 s; the first picture comes as before (5.6 s).
- **Checked:** every shape and sheet equal by checksum; views by day on a computer and by night on a phone equal but for birds, clouds and mist. Nothing new was built, so no review.

## 2026-12-22: truer fronts
- **Changed:** rows of tall timber windows on most storeys, more loggias and balconies, some bare stone and white fronts,
  timber galleries over the bazaar's shops; less yellow walls and sunlight; softer edges between grass and forest on the slope;
  more lamps on the house corners along the lanes.
- **Reviewed by:** Codex: unavailable (usage limit); own list of ten differences against `page192`, `flickr042`, `flickr062`.
- **Left:** stone terrace walls between the houses, far crowns still round, the tall herbs of the foreground, the river
  hardly seen; and the list of the entry below.

## 2026-12-22: the whole town on its true plan, walkable, with its site map
- **Added:** the town rebuilt from a traced plan (263 houses, the bazaar's three tiers, shrine, hotel, yards) on SRTM
  elevation, with OpenStreetMap's lanes, stairs, roads, river and bridges; roofs level with the lane behind; the classic
  view kept, its camera now solved from two photos; the lower west cluster, the river bend and the slopes on every side.
  The shrine rebuilt as the photos show it (dome on the roof of a long building, plastered minarets with glass lanterns,
  balcony over the arched door, yard of grave slabs) and its hall. A talar house built inside on two floors (nine spaces)
  after a survey of the town's houses. The teahouse on the roof. Forest and gardens after the real land cover, crowns with
  ragged edges, garden walnuts between the houses. People from the shared library. The site map (294 areas, relief).
  Explore mode over the whole town; the near plane while walking fixed (walls a step away were cut).
- **Reviewed by:** Codex: unavailable (usage limit), the next pass must try again; own review against `flickr042`,
  `page192`, `flickr062`, `flickr040`, `r15`, `flickr029`, `page283`.
- **Left:** shops, hotel, museum and the shrine's west rooms inside; more houses one can enter; paving and terrace walls
  between the houses; the river as seen from above; the frame time (10 ms on a busy machine, the same as before).

## 2026-12-22: real sky, forest, first walk (`a493601`)
- **Changed:** sun and moon in frame with the real sky; ridged far range; leafier forest; low lantern caps on the minarets;
  lamps along routes; first explore mode and first shrine interior (both replaced by the entry above).
- **Reviewed by:** the outside review of 16 Dec and own review.
- **Left:** the true plan (done above).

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
