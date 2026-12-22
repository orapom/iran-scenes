<!-- Brief from the work folder (astra-bulls/TASK.md), file date 2026-12-21; as it was, machine paths shortened to work/ -->

# Test 2: model the complete heads of the Gate of All Nations' bulls (for the owner, 21 Dec 2026)

You are another model. Your guard's head (../astra-head/) was clearly better than ours, so the owner asked you to
model the heads the gate's colossi had when complete, for the "complete" state of a real-time three.js model of
Persepolis. Today the west bulls' faces and the east man-bulls' faces are lost; in the complete state they are whole.

Read (do not edit) src/scenes/persepolis-site/gate-sculpt.js and gate-figures.js: the figures are
signed distance fields built from primitive lists (bullPrims, bullHead, manBullPrims, the prim types and their frame,
units metres). Your heads must use the SAME prim format and frame so they drop in as a replacement for bullHead()
and as a new manBullHead(); you may add prim types only if you also give their distance functions as plain JS.

Attached, LOOK ONLY: photos of the west bulls and the east winged man-bulls as they stand (cm-nw-colossus.jpg,
fl-bulls.jpg, cm-lamassus.jpg, fl-pairwinged.jpg); an intact Achaemenid bull head for the style
(lv-...-capital.jpg: the double-bull capital, its heads whole); our current placeholder (ours-complete-bulls.jpg:
blocky, cartoonish, pig-like: what to replace).

1. bull-head.mjs: export bullHeadPrims(): the west bull's head, complete: stiff Achaemenid style, a square, heavy
   head, blunt muzzle with nostrils, almond eye with heavy lid under a ridged brow, ears, the horns (one in profile
   per face as the reliefs and capitals show), rows of curls on the forehead, the dewlap and neck locks; sized to sit on
   today's neck block (read bullPrims/bullHead for where the head goes and its size).
2. manbull-head.mjs: export manBullHeadPrims(): the man-bull's human face, complete: the tall cylindrical crown
   with its horns and top band of rosettes/feathers, a long rectangular beard in rows of snail curls, curled hair at
   the nape, a calm profile face (eye, nose, lips), bull's ears, as on intact Achaemenid/Assyrian colossi (style only).
3. render.mjs: plain Node (no installs), raymarch or mesh the SDF and write bull.png and manbull.png, 3/4 view and
   profile, raking light, grey stone, about 900 px.
Be economical (the owner keeps 5% of the Codex window in reserve): plan, write, render, look once or twice, fix
the worst, stop. NOTES.md: what you built and what still differs. Touch nothing outside this folder; never commit.
