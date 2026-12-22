# Pass 3, second step: the outside after the Codex review (16:05 to 16:52, 22 Dec 2026)
Read `reviews/2026-12-22-before-pass3-codex.md` (points 1-7), PARTS.md, and the last 12 lines of `briefs/PROGRESS.md`. Do the points in this order, each on its own:
A. **Dome (1):** bigger stepped diamonds in tiers, mustard-gold clusters, ivory centres, deep blue outlines, uneven glaze. Photo: c2015-dome. Count the diamonds round and up on the photo first and write the count in NOTES.md.
B. **Paving (4):** much larger, irregular slabs, buff, grey and pink, thin soft joints. Photos: nd22, bl07.
C. **Cabins and canopy (2):** signs, diagonal window grilles, printed panels, shallow pitched roofs, the canopy's posts and frame. Photos: bl08, samanu-20. Wording only where a photo shows it readable: note it in NOTES.md; otherwise a plain band. No names of people or companies.
D. **Clock tower (7):** pierced green screens and the louvred top room, with real depth. Photos: c2017-3, nd17.
E. **Night (6):** pools of light under the lamps, light spilling from the entrances onto the square, brighter amber dome with softer dark lines. Photos: nd15, c2018. No light may be switched with `visible`; add no new real lights if emissive or baked pools do it.
F. **Iwan, galleries, chandelier (5)**, then **palms and tubs (3):** Photos: bl09; bl07.
For every point: open the photos named, change, build (`.work/b.sh`), serve on 8233, shoot, put the frame beside the photo at the same crop and look. Keep it only when it is clearly nearer to the photo by day and by night, and on the phone. Undo what is not better.
**Publish each point as soon as it passes**, with its CHANGELOG lines (one entry for this step, extended each time) and PARTS.md: `SRC=$PWD zsh ~/p/iran-scenes/tools/work/publish-part.sh alaeddin-hossein-shrine "Shrine of Sayyid Ala al-Din Husayn, Shiraz: <what changed>"`.
Limits: keep the dome's and minarets' proportions, the red rooftop inscription, sun and moon in frame. This scene's own files only (shared code: a `SHARED:` line in the log). Not more than 0.5 ms or 0.3 s of start-up in all; measure when `uptime` is below about 20. Leave the building of the inside after the opening frames as it is. A new file per distinct thing, each with `meta`.
Log one line per point in `briefs/PROGRESS.md` (`HH:MM P3 <letter>: ...`).
**Begin no publish after 16:48.** By 16:52 stop your server, log what is done, half done and next, and end. You are stopped by force at 16:55. Never write `P3 complete`.
