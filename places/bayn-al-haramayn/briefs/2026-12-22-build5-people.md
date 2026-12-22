# PEOPLE, round 5
Read `2026-12-22-build5-common.md` first, then `src/lib/people/README.md`, `src/lib/birds/README.md`, and how `src/scenes/imam-ali-shrine/visitors.js` and `pigeons.js` do it. In this order:
1. `people.js`: pilgrims on the plaza from the library (never copied), palette shrine: many black abayas/chadors, white prayer chadors, robes, jackets and jeans, thobes, families; walking both ways along
   the axis, groups standing, some seated at the sides on carpets. Density of an ordinary morning (p02) and more at night (p12); none closer than about 6 m to the opening camera, faces not in close-up.
   Never on top of stalls, fences, garden beds or inside walls. No depiction of any holy person. Keep to the library's cost advice (near ring small).
2. `birds.js`: pigeons on cornices and the paving, a small flock over the domes, from the library's shrine preset.
3. The scene file: take in the others' handovers. Explore mode true to `src/explore.js` of the newest main (update() now gets the visitor's camera while exploring: use it for people's and trees' level of
   detail): solids, ground height, bounds, start point. TEST walking headless (press keys through a small playwright script as other `.work` probes or shot.mjs do): forward along the axis, into a wall, up to both shrines,
   flying, and back to the opening view. No console errors.
4. The phone view 375x812, day and night: the dome and both minarets framed well. Sun: true position, decided by the owner; do not change it.
5. If a wheelchair, carpets or other small props of the plaza are missing in the library, leave them out.
