# Step 1: references and the measured plan (no scene code yet)

Read CLAUDE.md, docs/GUIDE.md chapters 1-5, docs/SOURCES.md, tools/work/brief-common.md, then places/baqi/ (README,
NOTES, SOURCES). Where the old brief of 2026-12-15 differs from CLAUDE.md, CLAUDE.md wins. You work in this worktree
only; write only places/baqi/ and src/scenes/baqi/PLAN.md, scratch in .work/baqi/. Do not commit. Log each step in
places/baqi/briefs/PROGRESS.md with the time from `date +%H:%M`. The machine is heavily loaded: no builds, no renders,
no parallel helpers; keep each script under about a minute.

The scene shows the WHOLE cemetery of Al-Baqi at true plan and scale, walkable, in two eras: `today`, and `complete`
(before the demolition of 1925-26). Same camera, shared terrain. This step finds the evidence and writes the plan.

## A. Evidence (at least 30 images, half or more not from Commons; one SOURCES.md row the moment each is saved)
1. today: aerial/satellite views, the gates and the arcade of the perimeter wall outside and inside, wall height, the
   paths, kerbs, stones, soil colour, the enclosure of the four Imams' graves close up, views west to the Prophet's
   Mosque, night views, the surrounding streets and buildings.
2. before 1925-26: every dated photograph you can find (late Ottoman albums, 1880s-1920s, library collections, Commons,
   Persian and Arabic sites): general views from the wall and from the mosque's minaret, the Imams' dome, each other
   dome, the old wall and gate, the town edge. For each: date, archive, direction of view, which building is which and
   who says so. Captions are often wrong and copied: check each against a second source.
3. Plans and descriptions with dimensions: Persian and Arabic scholarship on Baqi's tombs, Ottoman-era travellers and
   Persian pilgrimage accounts, encyclopaedias (Iranica, Persian and Arabic Wikipedia and their references), old maps
   of Medina (Burckhardt, Burton, Ottoman plans), studies with a drawn plan of the graves.
   Search in Persian and Arabic as well: «بقیع قبل از تخریب», «قبة أهل البيت البقيع», «نقشه قبور بقیع», «مخطط البقيع».
4. Ground: OpenStreetMap ways for the wall, gates, paths, streets and the mosque (one request, cached; if Overpass is
   busy use the OSM API's map call), and SRTM/Copernicus heights for the slope.

Open every image you save and describe what it really shows. Photos are for looking only.

## B. src/scenes/baqi/PLAN.md, with grades A (published measure), B (scaled plan/satellite), C (photo), D (estimate)
1. Frame: metres, +x true east, -z true north, +y up; origin and datum. Give the exact offset to the frame of
   src/scenes/prophets-mosque/plan.js (origin 24.4672 N, 39.6111 E), so the mosque stands in its right place.
2. today: polygon of the wall, gates, arcade bays (count, spacing, height), paths, grave fields, the Imams' enclosure
   (outline, kerb, stones, order of the graves), other known graves. For each grave: position, source, and where
   sources disagree. Ground heights across the site.
3. complete: the chosen date (one year or a narrow span, justified by which photographs show the most), the old wall
   and gate, every dome with position, plan shape, size, height, dome form, windows, doors, colour, and what is known
   of the inside of the Imams' tomb. Split each item into documented / inferred / guess. Do not fill gaps silently.
4. A table of at least 20 measured items, the camera solved from the best current photo that also works for the old
   state (one camera for both), and where the sun and moon stand in it.
5. The parts list: one future file per thing, with triangle budgets, in build order, and how much of the city and the
   mosque is needed in the background of each era.

## C. Records
NOTES.md (facts with source URLs), README.md (viewpoint, eras, documented against guess, history with sources),
SOURCES.md "Other sources", CHANGELOG entry. Neutral wording: only what is documented, no blame, no polemic. No
personal names except historical ones needed for the place and authors in the licence/source column. No invented text
for any inscription: note verified texts with their source, otherwise "plain band".

Finish with DONE in PROGRESS.md and a short final message: what was found, the chosen date and why, the weakest five
points of the plan.

# DEADLINE (added 13:2x, comes first)
The owner needs all work stopped soon. Stop searching at 13:30. Write PLAN.md by 13:38 with what you have, NOTES/README/
CHANGELOG by 13:42, then DONE. Fewer images is fine; every saved image still needs its SOURCES.md row. Mark gaps openly.
