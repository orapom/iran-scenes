# Step 09a: room vaults (#39)

## Files
- New `parts/room-vault.js`: per wide room (6 north, 6 south, 5 west) broad pointed ribs on pilasters, a muqarnas field in
  each bay and a tiered half dome over the back wall. New `materials/vault-field.js`: the lobed field (plain and gilded) and
  the rib band (plain and with a chain of medallions), as colour and normal.
- `parts/shahneshin.js`: options so the half dome also fits a square bay. `surfaces.js`: `M.finish()` gives runtime parts the
  model's room and night light. `sculta/interiors.mjs`: the old vaults, folded pendants, zigzag ribbons, painted bouquets
  and arched doorways of the rooms are gone; plain walls with low doors, plastered window reveals, low flat ceilings over
  the entrance passages. `parts/wide-window.js`: the panels and the arch strip cast shadows (stray sun lines inside).

## Evidence
r0254, r0261, r0263 (a room seen along its length: four ribs, lobed medallion at each crown, rings of scalloped cells, half
dome over three niches); r0468, r0474 (a west room: pale gold cells with a dark sprig, red and grey between, half replaced by
white plaster; ribs with lobed medallions between red borders); r0255 (plastered reveals).

## Measurements
Rooms 4.84 x 5.96 m (N, S) and 4.6 x 7.4 m (W) inside; springing 5.25 m, crown 8.0 m, ribs 0.44 m wide and 0.10 m deep, three
(N, S) or four (W) bays.

## Colours (mean sRGB)
| | photo | after |
|---|---|---|
| gilded field | r0474 145/128/98 | 132/105/70 before the last toning; the gold was then made paler |
| plain field | r0261 125/107/74 (lamp light) | 180/156/121 by day |

## Checks
Console clean, GPU minimum 3.9-5.1 ms; one reading of 7.5 ms (night, room) while the machine was at load over 200, 3.9 by day.

## Still missing
- The cells are relief in the material, not geometry. Which rooms keep their gilding is inferred: the first west room on each side.
