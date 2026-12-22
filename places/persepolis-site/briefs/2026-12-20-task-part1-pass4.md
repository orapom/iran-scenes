<!-- Brief from the work folder (persepolis-site/TASK-part1-pass4.md), file date 2026-12-20; as it was, machine paths shortened to work/ -->

# Persepolis site, part 1, pass 4 (orchestrator's review of pass 3)

Same rules, port and files as TASK.md (read it, brief-common.md and the pass 2 and 3 briefs again). Log under a line
"PART 1 PASS 4" in PROGRESS.log, each line with the real `date +%H:%M` when written. Keep what pass 3 got right: the
stair reading from the plaza, the merlons, the masonry, the paving slabs where paving really is, the kiosk.

The orchestrator compared shots/p3-cmp-day.jpg and p3-cmp-night.jpg (model | photo lv-1 and lv-night-10250). Fix, and
show fixed in a new side-by-side, each of these:
1. Camera: ours stands about 25 m nearer than lv-1, so the wall fills the frame. Match lv-1's standpoint, height and
   lens (solve it from the photo: where the wall's corners and the stair's landings fall in the frame), so the wall
   sits as low and as wide in our frame as in the photo, with as much sky. The phone view keeps its own framing.
2. Mountain: in the photo Kuh-e Rahmat is a low, rocky ridge well behind the terrace, its top about level with the
   Gate's column tops from this spot; ours looms large, near and soft. Use the real distance and height (from the
   elevation data or maps: log them), and give it hard rock: bare ledges, gullies, scree, the light and shadow of real
   relief. Sharp, not blurred.
3. Plaza: in the photo most of the ground in front is pale gravel, with a paved walk and the area by the wall paved.
   Map where gravel and paving really are (satellite and photos: log it) and build both; the gravel must hold up near
   the camera (stones, dust, footprints, tyre marks only if seen).
4. People: add visitors like those in the photos (small groups walking to the stair, some on the flights), modest
   low-poly figures with no faces, in the kinds of clothes the photos show, by day; a few at night. They must not cost
   much (instancing).
5. Steps: from the plaza the lower flights should show their step edges as fine light lines between the parapets as
   in the photo; check the parapet height against the photo.
6. Night: lv-night-10250 shows the wall and stair washed fairly evenly in warm orange, with darker bands between lamps
   but no black gaps, the gravel in front lit warm. Match its balance (our pass 3 pools are too contrasty). Also bring
   the night frame cost down from 7-8 ms to about 6 ms: do not loop 20 lamps in every fragment; bake the floodlight
   wash into a texture or vertex colours, or limit each fragment to its nearest lamps.
Then the nine-crop check from the new default view by day and night. Save shots as def-d, def-n, v-*-h.jpg, ph-d-h,
ph-n-h, and shots/p4-cmp-day.jpg and p4-cmp-night.jpg (model | the same photos as pass 3). Final line DONE. Do NOT
commit; stop your server.
