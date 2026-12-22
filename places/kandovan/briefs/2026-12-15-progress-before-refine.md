# Build log: PROGRESS-before-refine.log (last written 2026-12-15)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
17:53 pass 2 start: read task, brief, pass-1 log
17:54 baseline: day 5.85 ms, night 8.2 ms (headless), startup 1.2 s
- refs pass 2 (refs2/, outside repo): 11 travel-site photo set (classic view, cone close-ups, stairs, cave mouths), 26 news-agency set (summer evening classic view, dusk street lamps, cone windows/doors), 18 news photo set (houses: rubble/brick/mud, laundry, wires, balconies), 6 travel-blog photos, 19 small travel-gallery winter photos. Plus pass-1: ~31 travel-mag, ~48 Commons. Non-Commons now ~110 of ~160.
- seen: cones brownish grey-tan, knife-edge flutes, pointed/broken tips, fused fins, clustered dark cavities; hill = dry khaki steppe with dark shrub dots, pale ash scars, rock and paths, cones scattered higher; houses rubble+mud+dull brick, wood frames, balconies, clutter; night = mostly dark rock, sodium pools at the bases, a few white/coloured floods on parts
19:22 resumed: wired kandovan.js to new cones API (camPos, owner)
- cones: 50% slim straight-flanked spires (blunt ~1, slimmer, taller) + sugarloaves; 30% snapped jagged tips; axis wanders (hooked tips); uneven knife-edge flutes; rough ledges/hollows; darker greyer foot, rain streaks; greyer tuff palette; fewer, irregular cavities; more lean. Cheap axis in inside() keeps the shadow bake fast (cone build 1.4 s -> 0.6 s)
- door stairs: rough stone steps and a timber lintel at each cone door; house rows climb to s=100 and lean against cone feet
- hill: khaki steppe (tan, greener hollows) with shader-drawn dark shrub dots, pale ash scars streaked down-slope, 6 zigzag footpaths, rock outcrop clusters + loose stones, ~40 lone/paired cones scattered up the slope; denser hill grid (2.6 m)
- houses: stone 40% / mud 32% / brick 28%, stone ground storey under many; uneven floor heights and windows; joist ends, parapets, set-back roof rooms, wooden balconies (posts, sheet roofs), outside stone stairs; roof clutter (tanks, dishes, stove pipes, hay/firewood, tarps, washing); earthier roofs
- night: floods on ~26% of tall cones, tight reach on one face (sodium/white/green/violet/blue); cone night tone 0.3; fewer and dimmer house lamps; fewer lit windows (houses 30%, cones 30%)
- trees: crowns of 3-6 lobes with limbs to each (gaps show), poplars tall tapered columns of small clumps with pale bark, willows drooping pale grey-green, walnuts dark; finer leaf cards. 24k leaf clumps
- frame (headless, machine at load avg 15-19, so inflated): day 7.4-7.7 ms, night 7.9-8.1 (one 12 ms outlier each); committed damavand measured 11-14.6 ms in the same runs. Phone 3.8/4.5 ms. Build 1.25-1.45 s, start-up 1.9-2.1 s under load (~1.1-1.3 s before load). No console errors (favicon 404 only)
- matched refs: ra-Kandov10/11 (spire shapes, fused fins, khaki hill), mn-2831650/2831649 (village against cone feet, stone/mud houses), uv-Homes-Dug-by-Hand / ra-Kandova3 (doors, stairs), mn-2831654/55/57 (dusk: sodium pools, dark rock), Kandova8 (poplars)
- still differs: flutes read slightly regular on the big sugarloaves; no people, cars or animals; houses still box-built (no sagging, no plaster loss); washing lines are simple cloth quads
DONE
```
