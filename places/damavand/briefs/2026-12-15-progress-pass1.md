# Build log: PROGRESS-pass1.log (last written 2026-12-15)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
17:08 start: read briefs, reviewing partial work
17:11 refs: 8 Commons photos (Lar plain views r1,r2; Rineh r4; Polur r5); foothills -> rounded soft-ridged hills (was blade-sharp); frame 10.6 ms headless
17:14 cone: gully noise stretched radially (was isotropic bumps), whole snow cap near the top, browner andesite; haze 0.00085
17:19 grass more upright/olive, less translucent glow; river ripples fade with distance, softer glint; boulders sharper relief; Alborz warmer. Perf: rock shader branch, flowers 7500, grass 36000, land rings 170 -> ~8 ms headless (committed base 6.5-7 under same load)
17:20 phone: pan toward the cone 6.5 deg on portrait (summit now centred); night river edges no longer glow
REPORT: changed foothills (rounded soft-ridged hills + droplet-erosion gullies, as in the Lar plain photos), cone (gullies/ribs stretched along the fall line instead of round bumps; whole snow cap near the top with long white tongues down the gullies; browner andesite colour), far Alborz (warmer tan rock, less spiky, less haze), near grass (more upright, olive, less glow, no combed-hay look), river (ripples fade with distance, softer sun glint, visible meandering across the meadow; night edges fixed), boulders (stronger fractured relief). Kept from the earlier run: erosion pass, rock strata shader, river path, flowers, sheep. Sun/moon at ndc [0.7,0.8], key light from the same high front-right direction (mid-morning ESE sun), shadows agree.
Frame (headless 2560x1600, shared machine with other workers): day 8-9 ms, night 9-12 ms (committed base measured 6.5-7.5 ms under the same load); phone ~4.5 ms. Start-up 1.4-1.8 s (erosion ~175 ms). Console: only the favicon 404.
Refs matched: Commons "Damavand (5671) from lar 2", "Lar Plain in the Mountain Damavand skirts & Central Alborz mountain", "Damavand Volcano Lar National Park", "Damavand Volcano View from Rineh Road", plus 4 others (Polour, Lar lake).
Still differs: cone summit shows a faint radial convergence of the polar grid; river glitter still a bit speckled at mid-distance; far Alborz could use clearer layered strata; frame cost ~1-1.5 ms above the committed version.
DONE
```
