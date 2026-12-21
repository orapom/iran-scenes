# Build log: PROGRESS-before-refine.log (last written 2026-12-15)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
01:31 pass5 start: read TASK review, brief, pass4 log
01:34 cause of pale speckled trees at DPR 1 found: alpha-to-coverage leaves leave partial alpha in the drawing buffer and the page compositor blends it with the page (toDataURL hid it; reproduced with page.screenshot, shots5/live-local-1x.png). Fix: masuleh/opaque.js, one last full-screen triangle that writes alpha 1 only (blend keeps colour). shots5/fix1-1x.png: solid dark crowns, no grain at bottom
01:35 walls: measured wall pixels flickr062 vs ours (median 165,135,99 b/r .60 vs 148,114,73 b/r .49): ochre palette pulled 12% to grey, +8 khaki-grey tones, cream fronts 7->11%; col1 (32% grey) too pink-grey, col2 still pinkish, col3 khaki greys: matches mustard-to-grey range of the photo (shots5/c-col3.jpg)
01:36 clutter (in the roofs draw, no new draw calls): yellow gas pipes / black cables along fronts under the eave running on to neighbours with drops, dishes on poles, water tanks (black/blue/white), tin patches on earth roofs, flower pots on roof edges and window sills; shots5/c-clut.jpg. day 9.95 ms, start-up 1.40 s, tris 1.48 M
01:39 perf: profile showed near 3D trees ~2.5 ms. Clumps per near tree x1.6 -> x1.15 (larger clumps x1.2), village trees x0.9 -> x0.8 (x1.38 size), near-tree density 0.7/0.32 -> 0.6/0.27. Leaves 19.9k -> 13.6k. Clutter given its own random stream and cream threshold kept for logic (tint only 11%) so the houses stay exactly as in pass 4 (312 houses).
01:39 final measured (2560x1600, debug, 60 frames, load ~4-7): day 8.50/8.51/8.56 ms, night 8.74/8.75/8.78 ms; start-up 1.075-1.087 s. Console: only the favicon 404.
01:39 final checks with page screenshots (compositor, like the review): DPR 1 1280x800 day/night, DPR 1 1920x1080 day/night, DPR 2 day, phone DPR 1 day and DPR 2 night (shots5/f-*.png, sheet-a.jpg, sheet-phone.jpg): crowns solid and dark, no speckle or grain anywhere; 2x middle crop vs page192 (shots5/c-final-2x.jpg).
REPORT (pass 5). 1 DPR-1 speckle: not mipmaps; the leaves' alpha-to-coverage left partial alpha in the opaque canvas and the compositor blended the page through it. New masuleh/opaque.js draws one last full-screen triangle writing alpha=1 only; fixed at DPR 1 and 2, day and night, desktop and phone. 2 walls: ochre palette 12% greyer, 8 khaki-grey tones, cream fronts 7->11%, measured against flickr062. 3 clutter in the existing roofs draw (no extra draw calls, separate RNG): gas pipes, cables, dishes, water tanks, tin patches, flower pots on roofs and sills. 4 frame 8.5 ms day / 8.75 ms night, start-up 1.08 s (limits 10 ms / 1.5 s).
Files: src/scenes/masuleh.js (opaque pass, near tree density), masuleh/opaque.js (new), masuleh/houses.js (palette, clutter), masuleh/trees3d.js (clump counts/sizes). Nothing committed; server on 8133 stopped.
Still differs: the village trees are a bit thinner than at pass 4 (fewer clumps); pipes and cables only read at 2x; walls still slightly cleaner than the photos' streaked plaster up close; near foliage at the bottom fairly even in tone.
DONE
```
