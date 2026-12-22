# Step 05: window and door bays on the real plan (#25, #22, #23; talar openings of #37)

## Files
- New `wing-layout.js`: the rhythm of the three wing fronts, shared by the Sculta generator and the runtime parts.
- New parts: `wide-window.js` (lattice and clear-sash kinds), `door-bay.js` (arched light, beam, porch, door wall, open
  leaves), `step-rail.js` (steel handrails on four flights), `window-kit.js` (helpers).
- New materials: `window-wood.js` (16-ray star lattice, girih strip, lower panels, timbers), `clear-glass.js`, `corner-tile.js`.
- `sculta/interiors.mjs`: `palace()` rebuilt on the layout: piers with a sunk panel, zigzag brick beside the arch heads,
  blind bays to the corners, floor at 1.10 m (was 0.57), four stone steps inside each door bay, a cross wall with a door
  between all rooms, talar openings and alcoves at their plan width. The old one-pattern windows and the long two-step
  platform are gone.
- `parts/talar-column.js`, `parts/ranges.js`: column spacing and talar width follow the layout. Rooms camera raised.

## Evidence and measurements
- Bay plan: the conservation study's Fig. 4 (12.67 px/m along, 12.43 across). Talar openings 9.3 m (N, S) and about 10.4 m
  (W), columns 4.7 and 5.6 m apart. From the talar outwards narrow door bay, wide window bay, alternating every 4.67 m
  (N, S: six each side) or 4.45 m (W: five to the north, six to the south), then blind wall to the corner.
- r0110: narrow opening 2.9 m, wide 4.2 m, piers about 1.1 m. r0479: floor about 1.1 m up, steps inside the opening,
  door wall set back in a coved porch, beam with dentils, tiled corners, 5 x 6 pane light, 4-pane-wide side lights.
- r0142, r0103: wide lattice window: three lower panels, balusters, two rows of star fields and a head, strip along the
  arch. r0426: the panels. r0110, r0132: the clear-glass sash, in the outermost wide bay.
- Rails: r0395 (bay south of the west talar), r0157 and r0132 (one flight of a long front).

## Colours (mean sRGB)
| | photo | after |
|---|---|---|
| star lattice | sunlit r0103 114/63/41, shade r0142 83/74/87 (blue cast) | 117/74/42 |
| door leaf | r0479 151/97/58 | 184/113/49 |
| window timber | r0426 149/106/80 (full sun) | 141/89/50 |

## Checks
Console clean. GPU minimum 3.1-5.7 ms (`gpu.json`); medians are not usable, the machine was at load 200-300 during the run.
Flood-fill walk from the court: all rooms, three talars, hashti, plaza, both bath halls reached by the new steps.

## Still missing
- Which bays have clear glass is known for one front only; the other long front mirrors it. The corner halls behind
  the blind bays are closed until step 12.
- Seen from inside the windows show the outside pattern (step 8). The talar side doors now open into the first door bays.
