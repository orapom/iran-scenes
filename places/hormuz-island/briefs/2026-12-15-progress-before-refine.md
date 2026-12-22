# Build log: PROGRESS-before-refine.log (last written 2026-12-15)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
20:37 pass 4 start: read TASK (moon path, brighter crests, nearer night view, sparks at stones), brief-common, pass-3 log
20:45 1 moon path: the night glitter no longer uses the day sun's broad lobes; it is laid out by angle - a band ~1 deg wide under the moon's azimuth, glinting in flickering cells, dim (moon colour x ~2), fading out between 70 and 22 m offshore, i.e. well before the breakers (sea.js). The old texture mask averaged out far off, which had hidden it in the first tries
20:45 2 glow: crest fold x3.4 and first 0.45 s of whitewater brighter, electric blue (0.03,0.3,1) going blue-cyan only in the hottest folds, overall x5; per-wave gaps along each crest (two along-shore noises) so no line runs unbroken; fewer, shorter-lived sparks; water between waves darkened 45% near shore by night; swash edge on the sand brightest as the bore arrives, with the same gaps (land.js)
20:45 3 night view: the camera glides (with the engine's night easing, smoothstep) from the slope down onto the strand a few metres from the water and turns toward it - desktop x1 z22 h2.0 yaw -36 pitch -13, phone x-2.5 z20 h1.8 yaw -50 pitch -17; done in update() after the engine sets the camera, so the engine still aims sun/moon from the day view and the light/glitter direction stays the moon's. Day view unchanged. Moon fully in frame on desktop and phone
20:45 4 stones: 260 cobbles at the waterline (d -0.4..1.8 m); rock shader adds single-cell blue sparks on stones below ~0.3 m that flash as each wave passes and linger 0.8-3.3 s, plus a softer foot glow (rocks.js)
20:45 checked real time with motion.mjs (6 frames 1 s apart): different crests and stretches light each second, whitewater flares then breaks into sparks, swash lines move; nothing by day
20:45 frame cost (60 frames headless, noisy machine): desktop day 8.0-8.2 ms, night 7.4-9.3 ms (one outlier run 11-13 ms for both themes under load), phone day 3.6, night 4.7-5.2 ms; start-up 0.9-1.1 s; console only the favicon 404. Server stopped, nothing committed
20:45 still differs: the moon path is short because the moon stands only ~6 deg up in this view; near crests still read as a thin line when a wave is mid-cycle; the wet-sand moon sheen shows the swash-film edge as pale angular patches on the phone; the night beach foreground is plain dark sand on the desktop's right half
DONE
```
