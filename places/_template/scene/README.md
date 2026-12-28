# The starting scene

`node tools/new-scene.mjs <id>` copies it. A small court with a hall behind it, which can be walked and stands for the real place until you put that in, unit by unit. Copied, it is light without your knowing the list (docs/PERFORMANCE.md):

| What | Where |
|---|---|
| built in steps, the opening view first, the page never stands | `scene.js` (`*build`, `yield`) |
| the inside made when somebody comes near, in slices, let go after a minute away | `scene.js` (`nearPart(..., { rest: 60 })`) |
| sheets worked out by workers and kept on the device, one channel | `parts/plaster.js`, `plaster.job.js`, `surfaces.js` |
| two materials for everything; what differs is a colour or a number, never shader text | `parts/surfaces.js` |
| what repeats is one draw; what covers the plain stands in cells | `parts/box.js`, `parts/shrubs.js` |
| lighter shapes from afar on phones | `far: true` in `scene.js` |
| the shadow drawn only when the sun has moved; no lamp switched | `parts/light.js` |

Keep it so while it grows: `node tools/guard.mjs <id>` after each unit (a minute); publishing runs it anyway.
