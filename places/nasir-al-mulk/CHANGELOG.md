# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-22: pass 3 — review-3 fixes, and the whole mosque roughed in and walkable
- **Fixed (review 3, part A):** (1) vaults cooled: the glaze greyed and cooled, the bounce weakened and cooled above
  3.4–6 m, a cool fill high up, so the banna'i reads buff and blue-black; (2) the sail domes regenerated in sculta
  with the side-aisle domes stopping at the middle row (no overlapping shells or slivers); (3) night: lamp falloff
  steeper, less orange, a pierced glowing band on each lamp, lower ambient; (4) lamps rebuilt as deep brass bowls on
  rods with a moulding, a ring and an opal disc (r11); (5) the middle domes get a ring of 16 pointed cells and 8 star
  ribs (painted in the vault material); (6) rugs: a pile shader, per-rug tint and size.
- **Rejected:** "turrets above the north iwan": the photos (r23, r26, r38) and the sources put the two turrets on the
  south iwan; built there.
- **Added (part B):** the hall's courtyard facade, roof and roof domes; the courtyard paving; the pool with a mirror
  water surface and fountain bowl; pots and small trees; the side ranges; the north iwan with ghorfeh and a muqarnas
  hood; the south iwan with its two turrets; the east portico (8 arches) and east hall (16 domes, 7 columns, rugs); the
  street portal with its muqarnas, the octagonal vestibule and the passage; the street and the quarter as plain
  blocks; explore mode (walk, collide, fly; the middle orosi door is open, the others shut); the rest of the mosque is
  not drawn from the hall's set view. Every part in its own file with `meta` and `build`; `tex.js` split into `tex/`.
  Fixes found while walking: the land under the courtyard showed in the pool mirror (now cut out); the muqarnas
  backing vault was open to the sky at the back (now closed); roofs z-fought with the fill under them (raised).
- **Reviewed by:** orchestrator review 3 (`reviews/`); Codex gpt-6.3-astra not run in this pass.
- **Frame time:** the machine was heavily loaded (load average 70–90): opening view 9–25 ms day, ~11 ms night;
  inside the iwans and halls 4–10 ms. Re-measure on a quiet machine.
- **Left:** upper storeys, stairs and rooms behind the ranges; walkable roofs; muqarnas as sculta relief and less
  regular; real inscriptions; the east-hall domes seated on their arches; stronger lamp pools at night; plant species;
  the quarter's houses.

## 2026-12-22: pass 2 — light balance, beams, vaults, recesses (after orchestrator review 2)
- **Changed:** a dim hall: ambient cut by ~2/3, window fill nearly off, bounce kept only near the pools, the glass
  HDR (cores burn to white, saturated edges) with a soft glare round each window; the sun lowered to 14° and turned
  nearer east, so the pools run as long parallel streaks across the rugs and up the columns; beams in the air (thin
  additive sheets along the sun, 12 per window, faded near the camera and on the phone view); vaults by a triplanar
  projection (no box stretching or seams), a darker banna'i net in the side-aisle vaults, the pink floral medallion
  only in the middle domes, the glaze dulled and darker; the bay vaults rebuilt in sculta as sail domes (an ellipsoid
  cut to each bay) instead of crossing barrels, which removes the thin fins where they met the arch tunnels; window
  recesses deepened to ~0.9 m (wall 1.25 m), walls now cast sun shadows; the six side windows' leaves made of plain
  coloured panes with a lozenge each (r05), the rosette heads kept; columns cream-grey, the shaft's ridge contrast
  lowered, the impost block 22% lower; rugs nearly wall to wall with smaller medallions and denser fields; the dado
  a plain grey band flush with the wall, round the piers and into the recesses. Place folder made (README, SOURCES
  with Commons URLs and licences, NOTES, reviews, briefs).
- **Reviewed by:** orchestrator (review 2, `reviews/2026-12-22-orchestrator-pass1.md`; Codex gpt-6.3-astra was at
  its usage limit). Not yet reviewed after this pass.
- **Frame time:** not measurable cleanly in this pass: other jobs held the GPU (an empty frame took ~10 ms); the
  scene added ~3–4 ms over that, day 13–18 ms in total at 2560×1600. Re-measure on a quiet machine.
- **Left:** muqarnas/ring of cells in the middle domes; banna'i panel-by-panel variety; beams not cut by the columns;
  rug pile; niches and mihrab; frame time to confirm.

## 2026-12-21: run 0 and pass 1 — references, sculta column and hall, coloured light (after Codex review 1)
- **Changed:** run 0: 16 Commons reference photos studied; plan (`src/scenes/nasir-al-mulk/PLAN.md`); the twisted
  column (12 ridges, twist, foot tongues, necking teeth, palmette capital, impost) and the hall block-out modelled in
  sculta and instanced; coloured morning pools projected from the real window pattern through a shared shader patch;
  places.js entry and LOADERS line. Pass 1 (all 8 Codex findings): two orosi designs from r10/r12/r14; softer pools
  and a bounce map; per-surface vault decoration; a new capital and carved impost in sculta; pale stone; five rug
  designs and runners; seven east-aisle lamps by night; the phone camera down the east aisle (r11); thresholds and
  sills under the windows.
- **Reviewed by:** Codex gpt-6.3-astra (`reviews/2026-12-21-codex-pass0.md`, realism 4/10, accuracy 5/10).
- **Left:** even, flat light; vault tiles too busy and box-projected; windows flat on the wall; pink columns; carpets
  with tile lanes (all taken up in pass 2).
