# Step 3: fixes to `today` before publishing (hard stop 14:15)

The orchestrator compared the frames with today-wikishia-cemetery and today-commons-2019. Keep the camera by Uthman's
grave. Fix in this order, shoot once around 14:09 and once at the end; stop at 14:15 with a scene that runs.
1. Soil: far too orange and smooth. The photo is a dull grey-brown (tan where the sun is low), matt, trodden, with fine
   gravel, small cracks and darker damp patches. Remove the stretched horizontal smears.
2. Mounds: too tall, too sharp, too alike. Make them low (most 0.15-0.35 m), wide, rounded, slumped, many nearly flat;
   same soil as the ground. Stones: smaller (0.2-0.4 m), rounder, weathered dark grey-brown, not black and faceted; many
   graves with one stone only. Loosen the rows.
3. Mosque and minarets: broken dashed white lines along the roof and minarets (z-fighting or too fine a pattern at this
   distance). Drop or simplify that detail in mosque-today.js.
4. Night: soil is purple and paths are blue. Neutral dark brown-grey with warm light near the wall. Hills not saturated
   navy: a dim grey-brown under the lit sky.
5. Hills: less like two smooth humps: a rugged low ridge line. The gate opening shows an empty horizon strip: give it
   the paved court behind.
6. Visitors: small groups on the paths from src/lib/people.js, `shrine` palette, modest dress, none nearer than about
   25 m to the camera, facing away or walking; a few pigeons from src/lib/birds.js. Skip if it costs over 1.5 ms.
7. Walk it: ?explore=1&debug=1, place on the main path, at the gate and at the Imams' enclosure; one shot of the
   enclosure into .work/baqi/shots/imams.jpg. Fix anything you fall through or float over.
8. Records: README (parts and files, viewpoint, eras: only `today` exists so far, known gaps, frame time), CHANGELOG entry
   on top (Codex: not run, time), `node tools/check-places.mjs baqi` clean.
End: DONE in PROGRESS.md, server stopped, final frames day, night, day-phone, night-phone, imams; short message with
frame ms, start-up, console errors, what is still wrong. No commit, no publish.
