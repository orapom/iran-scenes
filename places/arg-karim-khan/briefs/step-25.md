# Step 25: the site map and the records
**Changed:** `sitemap.js`, one comment line each in `README.md` files, `places/arg-karim-khan/{README,NOTES,SOURCES}.md`. No scene geometry.
- **Map:** 160 of 185 areas are built (115 before): the 45 town buildings the scene has, the roundabout, and two new places, the fountain and the paving over the underpass. Every area has
  a height (none did but by default), roofs where they are domes or vaults; streets have their widths. The underpass is off the map's paths, so no route leads along it.
- A click on a near building takes one to stand before it; on a far one, up to 34 m to look down on it. The spot before the north wall stood in a tree: moved.
- Still grey, honestly: the upper rooms over the entrances, the north-east tower's inside, the bath's furnace, the two gardens south-west.
- **Meta warnings** of this scene: none left (`town-lamps.js` got its budget in step 24).
- **Records:** README: parts list with the town and `view-cull.js`, frame times, known gaps; NOTES: the town's facts with sources; SOURCES: the 67 photos of the inventory, which had been missing,
  and the OpenStreetMap attribution. The photos are in `places/arg-karim-khan/refs/` too (git-ignored).
**Checked:** `check()` of the map: no problems, no warnings; all 160 landings accepted, 12 town ones flown for real; day, night, desktop, phone; console clean; `check-places` 0 failures.
**Pixels:** street and aerial, day and night: no change. No colours changed. No GPU change.
**A drawback:** the full map now opens on the whole town, the citadel smaller than before: the shared map frames all that is built. Written to `SHARED.md` with a suggestion.
