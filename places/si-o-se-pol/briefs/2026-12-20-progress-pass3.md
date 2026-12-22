# Build log: PROGRESS-pass3.log (last written 2026-12-20)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
14:12 heavy round start: read TASK, CODEX, LATER, brief-common, previous log
14:15 codex 1 upper arcade: CONFIRMED (r07, r03: broad pointed open bays, deep vaulted cells, sky seen through; ours thin wall with small niches)
14:15 codex 2 phone framing: CONFIRMED (our phone frames lose the sun/moon to the 13 deg pan; r05 shows sun and the whole crossing)
14:15 codex 3 pier bases: CONFIRMED (r07 rounded stone feet under the wide piers, r13 rounded stepped cutwaters, r03 pointed cutwaters on stone bases; ours square blocks and flat gables)
14:15 codex 4 tower slit, blind bay, arched grille heads: CONFIRMED (r07 tower slit and arched-head grilles, r03 blind bay right of the tower, arched-head window r03/r07)
14:15 codex 5 night: CONFIRMED (r10, r12 amber on the vault soffits, bases dark; ours even glow down to the water)
14:15 codex 6 masonry: CONFIRMED (r07, r03 radial brick round the arches, varied tone; ours uniform sheet)
14:15 codex 7 far landing: CONFIRMED (r10, r14 landing with buildings and layered trees; ours one even row)
14:15 codex 8 water: CONFIRMED (r07 olive shallows, soft broken reflection; ours blue mirror with zigzags)
14:29 owner 1 / codex 1 upper gallery: rebuilt as open bays: recessed pishtaq panels, broad pointed arches 0.95 m deep, vaulted cells 2.6 m deep with arched doors between them, back arches onto an open central deck (sky shows through), mirrored on the downstream side
14:29 owner 2 / codex 3 lower storey: two-order arches (outer recess 0.8 m wider), rounded two-step stone feet and pointed brick cutwaters with sloping tops (upstream), rounded cutwaters with conical caps downstream, rounded stone blocks under the wide north piers
14:29 owner 3 / codex 4 tower: procedural ashlar courses with streaks, wet foot, a slit window; stone foot ring; arched-head grilles; blind bay + two narrow bays next to the tower
14:29 owner 4 / codex 6 brick: procedural per-brick bond in the shader (24x5.5 cm, recessed ragged mortar, own tone per brick, chipped arrises, normal relief), radial voussoirs round every arch, courses following the vaults, patches, streaks under ledges, lime band and wet line; no texture tiling, holds at 4x zoom
14:29 owner 5 / codex 8 water: olive body, reflection tinted, slow swell + fine multi-direction chop with glassy patches, two-tap softened reflection, silt in the shallows along the bridge, floating flecks
14:29 owner 6 / codex 7 far bank: trees of every age with gaps and pairs, shrubs, poplars, low buildings of the landing between the trees
14:29 owner 7 people: new figures (legs, coat, arms, head), dark clothes, groups in the near open bays, people on the wide pier blocks and cutwater feet
14:29 owner 8 sky: broken cloud layer (dome shader, thin round the sun, hazy at horizon), sun disc drawn at 0.62x and its glare dimmed
14:29 owner 9 / codex 5 night: amber concentrated on the vault soffits (pow falloff from the springing), feet dark, panel faces dark, cells lit from below
14:29 owner 10 / codex 2 phone: own camera out on the water turned toward the crossing; sun/moon set per view and fully in frame
14:35 compare pass 1 (day/night 1280x800@2, phone, 4x zoom vs r07 r03 r05 r10 r12 r13), 10 biggest differences: 1 phone camera stood on the embankment -> moved out on the water, fixed; 2 brick too orange -> greyer buff palette, fixed; 3 regular vertical pinstripes under the ledges (streak noise too fine) -> broad streaks, fixed; 4 lower vault interiors black and flat -> water bounce light + lighter AO, fixed; 5 tower too dark brown -> paler grey limestone, fixed; 6 night panel faces glowing as rectangles -> panels dark, light only in arches and cells, fixed; 7 people read as coloured capsules -> legs, coat, arms, head, dark clothes, fixed; 8 floating flecks read as white dots -> smaller and dull, fixed; 9 weathering patches read as decals and showed in the vault soffits -> rarer, softer, faces only, fixed; 10 sun glare blob -> disc 0.62x, glare dimmed (engine glow sprite still shows, smaller)
14:35 compare pass 2: day, night, 4x zoom and 1280x800 at DPR 1 checked: no sparkle or speckle, brick reads as brick at 4x near, fades smoothly far; console clean (favicon 404 only)
14:35 perf: reflection target 0.4 -> 0.3, mirror pass draws the masonry without detail, detail skipped beyond ~3.5 cm/px, unseen tree rows dropped; scene build 390 -> ~140 ms (no brick texture to bake)
14:39 frame (median of 20 at 2560x1600, best of 6 interleaved runs against the previous version on this machine under heavy load from other workers, load avg 6-13): before day 5.4 / night 6.5 ms, now day 6.1 / night 6.6 ms. Night unchanged; day ~0.7 ms over the old figure (cloud layer ~0.4 ms, procedural masonry), well under 10 ms. Start-up 0.65-1.1 s typical (first cold load up to 2.4 s while the machine was busy); scene build ~140 ms
14:39 report: files src/scenes/si-o-se-pol.js + si-o-se-pol/{bridge,water,city,people,clouds}.js (tex.js brick baker no longer used by the bridge). Still differs: light is a clear late-afternoon sun, not r07's overcast; brick detail fades to plain colour beyond ~3.5 cm/px, so the far half of the bridge is smooth; bay interiors show no visible doors between cells from this angle; people are simple figures; the engine's sun glow sprite still reads larger than the real sun; no weir cascade downstream. Server stopped. Not committed.
DONE
```
