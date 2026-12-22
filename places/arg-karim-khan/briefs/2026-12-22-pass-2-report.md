# Arg-e Karim Khan, pass 2: report

Worktree `wt2` (detached at 1ba50ed, origin/main). Nothing committed or pushed. Each fix is in its own patch, taken
against the state after the previous fix (previous fixes staged with `git add -A` first). Applied in order 1→6 they
give the full working tree. Shots are 2560×1600 (phone 750×1624). The URLs use `date=2026-12-22&clouds=clear` so the
sky stays the same between shots.

## Fix 1: plaza paving
- **Change**: `src/scenes/arg-karim-khan/surfaces.js`: new `slabs()` (line ~110) builds a 1024 px colour and normal tile
  covering 9.6 m: 8 slabs × 16 courses of 1.2 × 0.6 m. It has thin dark joints (~8 mm), its own tone for each slab, dust
  and cloud noise, and each course is offset by either 0 or a half slab. It is grey-beige, about rgb(196,184,162).
  There is a new material `M.plaza` (line ~327). In `src/scenes/arg-karim-khan.js` (lines 40–42) only the outside
  plaza mesh (`Square`) uses `M.plaza`, with its UV divided by 9.6. `M.paving` and every material copied from it
  (courtyard floor, roofs, footbed, sand, limestone, the far surround) are unchanged.
- **Measurement**: ref 017 at full size. A litter-bin plinth (~0.5 m) sits beside the slabs. The slabs measure about
  1.2–1.3 m long and 0.55–0.6 m deep, which agrees with refs 020 and 071. Details are in `NOTES-draft.md`.
- **Unsure**: the task describes "square" slabs, but the photo shows mostly 2:1 rectangles, so I followed the photo.
  Changing to squares means changing `cols`/`rows` in `slabs()`.
- Shots: `fix-1/{street,gate,footing}-day-{before,after}.jpg`. Patch: `fix-1.patch`.

## Fix 2: lamp posts and people
- **Change**: new `src/scenes/arg-karim-khan/street.js`, wired in `arg-karim-khan.js` (import, line 44, `update` line
  78, `applyColors` line 82).
  - **Lamps**: 16 dark iron posts, 4.0 m tall, each with two lanterns hanging from a short crossbar. There are 8 along
    the front lawn edges (z = 80.05, x = ±8.5 … ±44.5, every 12 m) and 8 along the south face (x = −51.25, z = −37 … 47).
    They add 2 merged meshes. At night only: the lanterns glow (emissive), one `Points` draw gives a soft additive halo
    and one merged additive plane gives a faint pool on the paving. There are no real lights. The posts are
    collision posts for walking mode.
  - **People**: `makePeople` with 15 people on the `city` palette. The mix is manteau and headscarf, chador, shirt,
    jacket, a few children and women's coats; poses are walk, stand and phone. They stay in the walk between the wall
    and the lawns, clear of the tower footing, the forecourt islands and the gate camera. About 13 are visible in the
    street view and 5–6 near the gate.
- **Note:** `src/lib/people.js` and `src/lib/people/` do **not exist on origin/main**. They exist only as untracked
  files in the main clone (`~/p/iran-scenes`). I copied them unchanged into the worktree so the scene can use them,
  which means `fix-2.patch` includes them (~1700 lines). They must be committed together with the scene, or first on
  their own.
- **Sources**: refs 021 and 018 (posts), 020 and 071 (people, layout). Height and spacing are in `NOTES-draft.md`.
- **Unsure**: the 12 m spacing is an estimate (±3 m). The phone street view shows no people because its narrow view
  covers only the tower. People walk in real time, so their positions differ between any two shots.
- Shots: `fix-2/street-{day,night}-*`, `gate-day-*`, `street-phone-*`. Patch: `fix-2.patch`.

## Fix 3: orange-tree trunks
- **Change**: `src/scenes/arg-karim-khan/garden.js` lines 25, 31–36 and 52–60, plus line 180. Only citrus trees
  change:
  - The trunk radius goes from 0.025×h to 0.014×h.
  - The branches fork at 0.24×h instead of 0.31×h.
  - The crown is lowered by 0.08×h (about 0.3–0.45 m). Its shape and colour are unchanged.
  - The trunks use a new `bark` material: a grey-brown canvas texture with fissures and paler patches
    (`surfaces.js` `barkTexture()` line ~150, material line ~333).

  The random sequence is untouched, so tree count, positions, sizes and crowns are the same. Plane trees and cypresses
  keep `M.wood`.
- **Sources**: refs 111 and 105, sheet3.
- Shots: `fix-3/garden-{day,night}-*`, `aerial-day-*`. Patch: `fix-3.patch`.

## Fix 4: SE tower lean
- The lean is kept: −5.1° about the sculta y axis, toward scene −x. Only the camera moved: `street` is now
  `[[-50.5,1.7,87],[-37,8.2,61.5],52]` (line 12). The phone look-at moved to (−45.9, 7.6, 60.8) (line 76).
- **Candidates** (`fix-4/candidates.jpg`, numbered; full size `fix-4/cand1-4.jpg`):
  1. Straight across the lean from x = −45.2. The lean reads clearly, but the panel is out of frame.
  2. 20° off the lean. The panel is out of frame and a lamp post sits right against the tower.
  3. From further east. The tower is smaller, so this fails the size rule.
  4. **Chosen.** Eye height 1.7 m, ~28° off the lean direction.
- **Why 4**: the tower fills ~71% of the frame height, against ~66% before. The left (outer) edge stands near-vertical
  against open sky while the right edge slopes, so the lean reads as an asymmetry instead of looking like taper. The
  long wall, the gate and the tile panel stay in frame. In the phone shot the lean now reads clearly.
- Shots: `fix-4/street-day-*`, `street-phone-*`. Patch: `fix-4.patch`.

## Fix 5: frame time
- **Finding**: wall-clock frame times on this machine are dominated by contention (load average 60–400 during the
  run). The same view varied from 4 to 15 ms between loads. So I measured GPU time with the
  `EXT_disjoint_timer_query_webgl2` timer query: the minimum over 40 frames, 2 loads per state, with before and after
  alternated twice. On GPU every view takes **3.2–4.0 ms at 2560×1600** (2 renders per state × 2 rounds), under the
  6 ms budget both before and after.
  - Draw calls are already low (40–54) at ~400k triangles. The shadow map is static (rendered once), with only the
    3 default lights; night lighting is already in the shader.
  - Toggling each object (`fix-5`, method in the scripts below) found no single big cost. The largest items are the
    brick batch (~0.45 ms), the leaf cards (~0.3 ms) and the crowd (~0.3 ms, even where it is hidden).
  - The reported 11–18 ms "garden night" is CPU and GPU contention, not scene cost.
- **Changes**:
  - In `street.js` `update`, inside the walls below 11.5 m (and not facing the gate passage), the crowd and lamps are
    hidden and the crowd's walking update is skipped. The garden view drops 3–5 draws and ~4k triangles, and the
    crowd's CPU work.
  - In `arg-karim-khan.js` lines 49–53, the big occluders (brick, tower, ashlar, limestone, lime, chalk, the plaza)
    draw first and the leaf cards last, so hidden leaves fail the depth test early. All of these are opaque, so the
    picture is unchanged. An interleaved in-page A/B (8 rounds, GPU minimum) gave: street night 3.59 → 3.49 ms,
    gate night 3.66 → 3.52, garden night unchanged.
- **Table** (`fix-5/table.md`; JSON in `fix-5/gpu-{before,after}{1,2}.json`). The GPU minimum is the reliable number;
  the medians show the contention.

| view | GPU min before (ms) | GPU min after (ms) | GPU median before | GPU median after | calls | triangles |
|---|---|---|---|---|---|---|
| street-day | 3.23 | 3.21 | 6.65 | 7.78 | 52 → 52 | 400365 → 400365 |
| street-night | 3.22 | 3.85 | 4.96 | 9.95 | 54 → 54 | 405451 → 405451 |
| gate-day | 3.43 | 4.13 | 4.86 | 11.13 | 51 → 51 | 402507 → 402507 |
| gate-night | 3.46 | 3.43 | 5.24 | 9.14 | 53 → 53 | 407593 → 407593 |
| garden-day | 3.43 | 3.76 | 8.10 | 7.94 | 43 → 40 | 380406 → 376472 |
| garden-night | 3.40 | 3.41 | 6.51 | 6.60 | 45 → 40 | 385492 → 381526 |
| footing-day | 3.54 | 3.42 | 5.88 | 5.89 | 52 → 52 | 397610 → 397610 |
| footing-night | 3.58 | 3.44 | 8.43 | 5.82 | 54 → 54 | 402696 → 402696 |
| aerial-day | 3.88 | 3.86 | 7.69 | 7.46 | 49 → 49 | 398596 → 398596 |
| aerial-night | 3.98 | 3.85 | 8.82 | 5.49 | 52 → 52 | 398628 → 398628 |

  The whole-scene differences (e.g. gate day 3.43 → 4.13) are within the run-to-run noise. The in-page A/B above is
  the clean comparison.
- **No visible change**: `fix-5/<view>-<theme>-{before,after}.jpg` (also in `before/` and `after/`) cover all 10
  view/theme pairs. Mean absolute pixel difference before/after is 0.0–1.4 grey levels. Gate day is 4.2 because its
  walkers move with real time; see `fix-5/diff-gate-day.png`, where only the people differ. Two shots of the *same*
  build differ just as much: garden day 0.62, gate night 2.39. Footing day is identical to the pixel.
- **Not done, and why**:
  - I did not add LOD for far trees or merge more geometry, because calls and triangles are already low.
  - I did not make cheaper shadows: the map is static, and turning it off saved ~0.1 ms.
  - Real lights at night were already none.
- Scripts used: `fix-5/scripts/` (gpu.mjs: per-view GPU timer table; ab.mjs: in-page interleaved A/B; exp.mjs: per-object toggles; sh.sh: shot wrapper).
- Patch: `fix-5.patch`.

## Fix 6: favicon 404
- `<link rel="icon" href="data:,">` is added to `site/scene.html` and `site/index.html`, since the map page also logged
  the 404. The console is now empty on the map page and on every Arg shot taken after the change.
- Shots: `fix-6/street-day-{before,after}.jpg` (no visual change). Patch: `fix-6.patch`.

## Also
- `NOTES-draft.md`: slab size, lamp height and spacing, people, trunk proportions, each with its photo.
- `SOURCES-draft.md`: 7 reference photos used (017, 018, 020, 021, 071, 105, 111), with page and image URL,
  author/licence and what each shows. The author column carries names, as the standard's SOURCES.md format asks. It is
  a draft outside the repo; check it against the "no names" rule before copying it in.
- **Not updated**: `places/arg-karim-khan/` (CHANGELOG etc.) and the scene README. The brief limited changes to the
  scene files.
- Full-size reference images 017, 020 and 071 were fetched once into the scratchpad (not shipped, not in `$P`).
