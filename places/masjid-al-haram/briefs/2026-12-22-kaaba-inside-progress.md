- 03:34 start: read the briefs, the guide, the scene, kaaba.js, tex.js, explore.js
- 03:39 research: 12 interior photos/panorama views and the measured facts (inner 10.15 x 8.10 m, columns 0.44 m, shadharwan 36 slabs, mizab 2.58 m) found
- 03:42 25 reference images saved and recorded in SOURCES.md; OSM outline gives the body 10.15 x 11.9 m, wall 1.2 m, door centre z 3.4
- 03:49 kaaba.js rebuilt from parts in kaaba-inside/ (stone, kiswa, sitara, door, roof); checking
- 03:54 interior written: room, light, columns, lamps, cupboard, stair, index; checking
- 04:01 four faces, roof, room checked by day and night; polishing close detail
- 04:17 flown through the door in explore mode (WASD, fly), parts viewer shows each part alone, phone and desktop shot by day and night, no console errors from this section
- NEEDS (plan.js): KAABA.beltY 8.75 -> 9.25, doorZ 3.45 -> 3.2, sitaraW/H 3.3 x 6.3 (measured; kaaba-inside/dims.js uses them already); dx/dz are the plinth's outline, the walls are 10.15 x 11.9
- NEEDS (tex.js): kiswaFace() and strokeScript() are no longer used by anything: delete them
- NEEDS (masa): three.js warns "Material: parameter 'defines' has value of undefined" (masa/materials.js passes defines: undefined)
- NEEDS (docs): NOTES.md "Kaaba", README.md "Known gaps" and the sitemap flag of the Kaaba's interior still describe the old state
- 04:18 summary
  Built: outside (kaaba.js assembling kaaba-inside/ stone, kiswa, sitara, door, roof): granite walls, Black Stone frame, shadharwan with 57 rings and cords, black kiswa with a faint chevron weave, belt, panels, pendants, curtain with its slit, gold door, lock, sill, parapet, mizab. Inside (index, room, light, columns, lamps, cupboard, stair): made the first time an eye above 2.4 m comes within 8 m of the door; the curtain draws aside, the leaves swing in; Bab al-Tawba opens when approached inside. Helpers: dims, geo, ornament, textures, context.
  Kiswa's lit face stays black in low sun; the roof stays pale at night; all four faces checked by day, two shots covering all four at night.
  Triangles: outside 34k in the set view (29 draws), 63k near; inside 45k (42 draws).
  Frame cost at 2560x1600, machine overloaded (load average 190-300), so rough: the whole Kaaba 0.5-0.8 ms in the set view (its difference from the old one was not measured); the room 0.4-2.5 ms inside. Measure again on a quiet machine. Textures and geometry add about 170 ms to start-up under that load.
  Left: verified text and layout for the belt, panels and curtain; plaques are plain; grade D values in notes/kaaba-inside.md (ceiling height, stair box, band heights, lamps); the hatch at the stair's top stays shut; interior people and the wooden door stair not made.
DONE
