<!-- Brief from the work folder (astra-head/TASK.md), file date 2026-12-21; as it was, machine paths shortened to work/ -->

# Test: model the Persian guard's head in low relief (for the owner, 21 Dec 2026)

You are another model, asked by the owner to try modelling one thing, as a test beside the the agent workers: the head of
a Persian guard from the Apadana stair reliefs at Persepolis, in profile facing right, from the fluted crown down to
the beard tip and the shoulder line (about 0.17 of a ~1.0 m figure: the head is ~0.16 m from crown band to beard tip).

Attached images (LOOK ONLY): a 3D scan of a real guard's head seen in its viewer (head-default.png, imm-front.png): this
is the target look; our current attempt (apa-p5-cmp-scan.jpg, right half: flat face, engraved spirals, too sharp).
The scan is under a licence that does not allow copying it: do not try to obtain its mesh; model from your own shapes.

Measurements already taken from the scans (H = figure height, hh = head height):
01:35 measured (H = figure height, sole to hat top; hh = head height, hat band to beard tip = 0.157 H): relief depth over the field: face 0.020-0.022 H (panel) / 0.11 hh = 0.017 H (guard head); shoulder 0.021-0.023 H (the highest point); robe a FLAT plane at 0.021 H (+-0.001 over its width); hair bunch 0.016 H; beard 0.012-0.016 H (slopes back to its tip); arm reaching forward and its hand 0.011-0.013 H (LOWER than the body, ~0.55 of it); hand on the spear ~0.5 of the body; spear shaft ~0.6 of the body (lies on the field, between the figures). Edge profile: cut straight down ~50% of the depth, then rounding over a band 0.03 H wide (2.8 cm at 0.92 m) into the flat top; the back edges of robes slope over 0.06 H. => at our 0.92 m figure the body stands 2.0 cm proud (pass 4: 8.5-12 cm, 4-5x too deep)
01:35 measured (head, guard fragment frontal, 380 px = hh): eye 0.20 hh long x 0.08 hh (almond, seen frontally, upper lid overhangs, open toward the nose), eye centre 0.36 hh below the band; brow a sharp ridge from the band to the nose root; nose straight, 0.43 hh from brow to tip, nostril a curl; lips 0.08 hh below the nose, full, the moustache ending in a curl over the beard; beard square-cut, front edge raking forward, 5 rows of snail curls (row spacing 0.092 hh, curl diameter 0.074 hh, 6-8 a row); hair a rounded bunch at the nape 0.68 x 0.66 hh, 8 rows x 7-8 curls of 0.08 hh, standing ~0.02 H proud, ear hidden under it; the curls are raised spirals round a boss (curl head b517d6a9: spiral 1.5 turns, diameter 0.4 x the eye's length), a fringe of fine upright strands under the band; fluted hat 0.68 hh tall, flaring 1.38x to the top, 9 flutes (spacing 0.155 hh), each flute rounded over at the top (scalloped crown), band a raised ridge rising toward the brow
01:35 measured (panel and lion-bull, look): robe folds: sleeve falls in 6-8 stepped folds fanning ~35-50 deg from the wrist, the skirt front a zigzag cascade, the back of the skirt 6-9 near-vertical pleats spaced ~0.025 H; hand closed round the shaft: 4 finger bands across the shaft, the thumb over them, the fist 0.06 H tall; shoes: a low boot with 3 straps (Persian) / a laced ankle boot (Mede), the sole a raised edge; animals: muscle masses as separate raised planes with crisp borders (shoulder, haunch, foreleg), joints knobbed, rows of tight curls along the dewlap, belly line and mane (flame tufts in rows), eye a ring with a lid, the hooves and paws carved in planes

Make, in this folder only (work/astra-head/), with plain Node (no installs; `zlib` for PNG is fine):
1. head.mjs: builds a height field of the relief, depth in metres above the ground plane, on a 0.5 mm grid over a
   0.22 x 0.26 m window, from analytic shapes (signed distance / smooth blends): the rounded face with cheek, brow,
   almond eye with lids, straight nose, lips, the ear with its ring; the hair bunch at the nape and the beard as rows
   of RAISED domed snail curls (each a hemisphere with a spiral groove, as in the scan, ~0.012 hh apart per the
   numbers); the fluted crown with rounded flutes and its band; the shoulder and the strap of the quiver. Depth from
   the numbers (face ~0.02 H), outline falling to the ground with a near-vertical cut, polished smooth planes.
   Export the field as head.f32 (Float32, row-major) + head.json (width, height, cell).
2. render.mjs: renders it lit from the upper left at a raking angle, grey stone, to head.png (about 1000 px tall),
   framed like head-default.png, and head-cmp.png: the field beside nothing else (I will put it beside the scan).
Keep it economical: the owner's Codex window is nearly used, so plan first, write the code in few steps, render,
look at head.png once or twice, fix the worst difference, stop. Write a short NOTES.md: what you built, what still
differs from the scan. Never touch anything outside this folder; never commit.
