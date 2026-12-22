# SANCTUARY, round 7: riwaqs, tomb chamber, zarih (22 Dec 2026)
All in `src/scenes/bayn-al-haramayn/husayn-inside/`; measures in `rooms.js`, their reasons in NOTES.md, inside, 17.

The two small things first
- Tarma's map jump: now looks from the east half along the columns, gold iwan on the right.
- Tile sheets painted in small steps: longest single step 31 ms (135 steps, about 0.3-0.4 s together); before 150-300 ms.

| Piece (file) | From | Assumed |
|---|---|---|
| Zarih (`zarih.js`, `cage.js`) 7.34 x 5.04 x 4.49 m, twenty windows, knobs as real balls when near, green light, a plain covered box inside | hi01, hi02, hi15, hi16, hi81, hi82, hi84 | the four windows at the foot; order of the roof's courses |
| Chamber, piers, canopies (`chamber.js`), dome (`dome-in.js`), chandelier (`room-lamps.js`) | hi01-hi05, hi15-hi19, hi65, hi81, hi82 | heights of the dome's parts; the north-east pier as a mirror image |
| South and west riwaq, both passages (`riwaqs.js`, `vaults.js`, `faces.js`, `mirror.js`, `room-floor.js`) | hi06, hi10-hi14, hi20-hi24 | which walls hold bookcases, silver doors |
| Habib, martyrs, Ibrahim al-Mujab (`habib.js`, `martyrs.js`, `mujab.js`) | hi50, hi57, hi58 / hi21, hi64 / hi13, hi66, hi75 | window counts on sides not seen; the martyrs' window to the chamber |
| East and north riwaq, hall north of the chamber (same files) | none | all of it: plain, same materials |
| Screens (`screens.js`) | hi02, hi11, hi16 | places; gaps left to walk through |
| Al-Madhbah (`madhbah.js`) | hi09 | the room is not built; its silver door in the south riwaq's west end stands closed |
| Visitors (`pilgrims.js`) | hi01, hi02, hi15, hi20 | places; men south and west, women north and east |

Corrected in COURT: the tarma's back wall stands 3 m further south and the minarets' feet are half-round piers (hi09 shows them so). The main door stands open.
Verses (`verses.js`): 17:33 (second clause on), 33:22-23, 36:12, 48:17; only where a photo shows that passage, text from Tanzil compared letter by letter, looked at close: whole, right to left. All other bands keep the flowering stem.
Shared library: `src/lib/shrine/naskh.js`, `script()` has a new option `font` (another cut of the font); without it nothing changes. Dated line in its README. Publish it with this part. No other shared file touched.

Checked (headless Chrome, machine load 60-100)
- Keys, day and night: plaza, Bab al-Shuhada, court, open gold door, zarih, round it, west riwaq, hall, north and east riwaq, south riwaq, out to the plaza. No stop.
- Nobody can be set down inside a tomb, pier or wall (map jump, landing): tried at nine places; a jump at the zarih's middle lands 3.3 m beside it.
- Site map: all ten new jumps land where they should.
- GPU 2560x1600 in the rooms: least 2.5-3.9 ms, medians 2.9-6.5 ms. Opening view against the live version, measured in turn: day least 5.1 / 5.3, night 5.5 / 6.2; same look; same calls by day, one more by night.
- From above nothing of the inside shows. Console clean. `check-places`: 0 failures. Phone: shots good, not walked by touch.

LEFT
1. Black chadors and cloaks lose their folds at night: `setFill` lights people in their own colour, so black stays black. It needs the people library (a floor to the fill, or a rim of lamp light on cloth). Not touched, as asked.
2. The library has no pose with a hand on the grille, so nobody stands nearer than about 0.85 m to the silver.
3. The silver's flowers repeat and are flatter than on hi01; the frieze should be deep relief (Sculta or Blender).
4. The mirror work is one kind of glass everywhere; hi05 and hi19 show great fan-shaped facets beside the dome.
5. The greetings on Habib's and al-Mujab's zarih are confirmed in NOTES.md but not written yet (the font's cut needs their letters).
6. Al-Madhbah's room; Bab al-Qibla and six other gates; photos of the north and east sides.
7. Codex has not reviewed the inside.
DONE
