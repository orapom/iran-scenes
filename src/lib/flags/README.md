# Flags, banners and hanging cloth

Real cloth in the scene's own wind: `src/lib/flags.js` (what a scene uses), `src/lib/cloth.js` and `cloth/` (the physics and the look), `flags/` (one
file per kind, each shown in /parts/). The official flag of Iran is always the drawing of `src/lib/flag.js`.

## In a scene
```js
import { flagpole } from '../../lib/flags.js';
const f = flagpole(ctx, { design: 'iran', w: 2.1, at: [[0, 0, 0], [4, 0, 0]], pole: { h: 9, finial: 'ball' } });   // metres; `at`: the poles' feet
root.add(f);
// each frame, with the scene's other updates:
f.userData.update(t, dt, camera);
```
Changing over from a flag of your own: take out its geometry, its material and its wave function; put the lines above in their place, with the same foot,
height and breadth; hand its `userData.update` on. The wind and the rain come by themselves from the weather. Nothing else is needed.

### The other ways of hanging
```js
import { banner, bunting, drape, domeFlag, handFlag, standard } from '../../lib/flags.js';   // each gives back a group with userData.update
banner(ctx, { design: 'black', w: 1, h: 3, at: [[0, 4, 0]], turn: 0, hang: 'bar' })            // a long banner on a bar, `at` the middle of its upper edge
banner(ctx, { design, w: 2.6, h: 1.1, at, hang: 'spread', ties: 0.5 })                          // a cloth tied between two posts by a cord and its corners
banner(ctx, { design, w: 11, h: 12, at, hang: 'frame', rod: false })                            // a great cloth held above and below, over an iwan
bunting(ctx, { strings: [[[0, 5, 0], [12, 5, 0]], ...], colours: ['green', 'white', 'red'] })   // small flags on ropes across a street or court
drape(ctx, { design: 'green', over: [1.9, 0.55, 0.85], at: [[0, 0.55, 0]], w: 2.7, h: 1.65 })   // thrown over a grave, a zarih, a rail (`at`: its top's middle)
domeFlag(ctx, { design: 'karbala-red', w: 3.85, h: 3, at: [[0.4, 26, 0]], mast: { h: 5, arm: 0.5 } })   // on a mast beside a dome's finial
const f = standard(ctx, { design: 'black' }); hand.add(f);                                      // carried: its origin is the grip, `userData.grips` both hands
```
A cloth thrown over something is one still shape by default (`calm: 1`, indoors); give `calm: 0.6` outdoors and its sides stir.
A long banner free at its foot stands out at 45 degrees in a breeze of 4 m/s, as a real one does: tie it (`hang: 'frame'`), or give `foot` (kg) or `calm`.

| option | |
|---|---|
| `design` | `iran`; plain `red`, `green`, `black`, `white`, `yellow`, `blue`; `karbala-red`, `karbala-black` («يا حسين», the dome's flag, 3.85 x 3 m); or an object `{ ratio, look: { map, ... } }` of your own |
| `w`, `h` | the cloth's breadth along the wind and its height; `h` follows from the design |
| `pole` | `{ h, kind: 'steel' \| 'wood' \| 'lattice', r, finial: 'ball' \| 'cap' \| 'spear' \| 'hand' \| 'none', rope, base, color }`, or `false` for a pole of your own (then `at` is the hoist's upper end) |
| `wind`, `calm` | m/s or `{ speed, dir: [x, z] }` or a function, over the weather's; `calm: 0.6` in a sheltered court, `1` indoors |
| `near` | how many at most are simulated at once (4); a scene never simulates more than 10 |
| `look` | `back: 'same'` (both faces read the right way round), `'through'` (printed on one face of thin cloth: it shows through, turned round and paler) or a texture; `thru` light through it, `weave`, `crease`, `hem`, `hemEnd`, `hoist`, `rings`, `fringe`, `fringeOn`, `fray`, `tail`, `fade`, `dust`, `thread`, `sheen` (0.4 dull, 2 satin) |
| `cloth` | `mass` kg/m2 (0.13), `bend`, `shear`, `clips` (held by so many rings instead of a sleeve), `taper` (1: a triangle) |

## Flags with their own file
Import these from their file, so that only a scene that shows them loads them. Each file's `meta` names its period, sources and how sure each thing is.

| File | What | For scenes of |
|---|---|---|
| `mourning.js` | `mourningBanner(ctx, { text: 'ajaraka' \| 'hajat', at })`: printed cloths of the plaza at Karbala, read off a photograph | today, in mourning days |
| `achaemenid.js` | `achaemenidStandard`: the square falcon standard, after the plaque of Persepolis | 5th to 4th century BC |
| `sasanian.js` | `sasanianStandard`: cross-bar, three globes, two tassels, off a relief at Naqsh-e Rostam | 3rd century |
| `safavid.js` | `safavidPennant`: the red pennant edged in green, off a painting of 1586 | about 1578 |
| `afsharid.js` | `naderStandard(ctx, { colours: 3 \| 4 })`: stripes without a device | 1736 to 1747 |
| `qajar.js` | `qajarFoot` (red), `qajarHorse` (blue): Fath-Ali Shah, 1812-13; `qajarWhite`: Naser al-Din Shah, about 1878 to 1896 | those years only |

**Lion and sun: only in a scene of its own time, never in one of today.** Not made, for want of evidence: Zand flags (the drawings that go round the web name no source of the
time), early Safavid ones, the shape of Nader's standards, the banners in Fath-Ali Shah's own writing (the line under the lions cannot be read on the print). The square
standards on Achaemenid seals and vases have quarters of two colours: known from a description only, not made. The green, white and red flag of 1907 with the lion is not made yet.

## How it works
- **Near** (nearer than about 15 m, or 7 times its length): a sheet of 24 x 14 points, position-based (XPBD) in fixed steps of 1/60 s with two halves: the
  same at 30, 60 and 120 frames a second and after a pause. Stretch, shear, bend, weight; the wind pushes every small face by its angle; gusts travel along the
  cloth at 0.6 of the wind; the eddies behind the pole push it from side to side. It cannot close round its pole, and folds keep off each other.
- **Far**: loops of 4 s recorded from the same solver at 0.4, 2.6, 4.2, 6.5, 10 and 16 m/s, on the same points, played by the vertex shader in one draw
  call for all. A cloth that comes near starts from the very shape and speed its loop has; one that goes away is eased into it. A loop is made when its wind first blows.
- **Wind**: the weather's level: 0 none (it hangs), a fair day (0.08) a breeze of 4 m/s with lulls, 0.3 about 8 m/s, a thunderstorm 15, a blizzard 20.
  Wet cloth is darker and heavier. Out of the picture nothing is computed. With reduced motion (STILL) it shows one pose.

## Physics beside real flags
Film strips (5 pictures a second) of three clips on Wikimedia Commons beside the bench at 1.5, 4, 7 and 14 m/s (23 Dec 2026, by eye):
[flag in the wind](https://commons.wikimedia.org/wiki/File:Flag_of_the_United_States_of_America_in_the_wind.webm) (fresh wind, against the light),
[strong wind](https://commons.wikimedia.org/wiki/File:POW_MIA_flag_at_half-staff_in_strong_wind,_Sugar_Land,_Texas,_2025.webm),
[two flags on slanting staffs](https://commons.wikimedia.org/wiki/File:Flag_of_Hungary_and_flag_of_the_European_Union_waving_on_a_pole.webm) (light, with lulls).
Alike: one to one and a half waves along the cloth in a fresh wind, the free corners curling over, the upper edge sagging toward the free end in lighter wind.
The wind in the clips is not known, so the speeds were matched by look only.

Measured on the solver itself (23 Dec 2026), a flag of 2 x 1.14 m: waves run along it at 1.8, 3.5, 6 and 8.3 m/s in a wind of 3, 5, 8 and 14 m/s (0.6 to 0.75 of
the wind); two to two and a half half-waves along the cloth; 0.7, 1, 1.3 and 1.9 beats a second; the free end's upper corner hangs 1.0, 0.65, 0.45 and 0.25 m below the
hoist's; when a wind of 8 m/s stops, the free end is down in 1.2 s, and the cloth at rest after about 10 s.
The same at 30, 60 and 120 frames a second, after a pause of a minute, and swung about in a hand: no jump, nothing thrown off.

## Beside the scenes' own older flags
A reviewer who did not build them, with photographs, at 2.6, 8 and 30 m and by night, not told which was which (23 Dec 2026): the flag of the dome at Karbala old 3, new 6; the
flag of Iran before the shrine of Sayyid Ala al-Din Husayn old 4, new 7.5. Its worst faults were then mended: a hard-edged shadow of the cloth on itself, a hoist as straight as
a ruler (it is now held at four points), hems too faint, too little light through. Still open: more small folds at the free end, stitches seen from 3 m, wear on the poles.

## Speed
M3 Pro, 2560 x 1600, while many other jobs ran (load over 40), so least values with the median in brackets; the GPU's by its own timer, the picture with the flags less without:

| | CPU | GPU |
|---|---|---|
| 1 near | 0.1 ms (0.1) | 0.1 ms |
| 10 near, 6 m/s | 0.3 ms (0.5) | 0.13 ms |
| 10 near, just gone limp | 0.4 ms (0.7) | 0.15 ms |
| 100 far, with their poles | under 0.05 ms | 0.24 ms |

A flag that hangs quite still is not computed until the wind comes back; out of the picture none is.

## Test bench
`node tools/flags-demo.mjs`, then `node tools/serve.mjs 8143 dist-flags`: http://localhost:8143/?view=one&design=iran&wind=5&d=8 (options: `flags/demo.js`).

## Changes
- 2026-12-31 (speed): the loops of the wind a scene opens in are worked out by workers beforehand (`cloth/record.js`, `cloth/loops.job.js`; `../README.md`, "Made ahead"). No call changes, the same numbers.
- 2026-12-23: after a blind comparison: no hard shadow of a cloth on itself, the hoist held at points, clearer hems; a third less to compute.
- 2026-12-23: standards and flags of five periods, printed mourning cloths; a limp flag comes to rest (it used to tremble at its pole), cheaper folds, lighter poles when there are more than 8.
- 2026-12-23: hung from bars, stretched, strings of small flags, draped, over domes, carried; the flag of the dome at Karbala; quieter creases, `sheen`; designs in `designs.js`.
- 2026-12-23: first version: cloth, poles and finials, the flag of Iran, plain colours. `weather.js` puts itself on `scene.userData.weather`.
