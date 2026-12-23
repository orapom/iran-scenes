# «جنت‌البقیع» — Al-Baqi Cemetery

- **Persian / English:** «جنت‌البقیع» / Al-Baqi Cemetery (as in `src/places.js`); city «مدینه» / Medina
- **Province / country:** outside Iran; Saudi Arabia (`SA` in `src/places.js`)
- **Scene:** `src/scenes/baqi.js`, parts in `src/scenes/baqi/`, measured plan `src/scenes/baqi/PLAN.md`
- **Live:** https://orapom.github.io/iran-scenes/baqi/
- **State:** `today` is live (22 Dec 2026); `complete` (about 1910) is built outside, with its night and its own map (not shown yet), without people or insides.

## What it is
Al-Baqi (Jannat al-Baqi) is the oldest Islamic cemetery of Medina, east of the Prophet's Mosque, in use since the first
years after the Hijra (622). Many members of the Prophet's family and companions are buried there, among them four of
the Twelver Shia Imams. The domes that once stood over its graves were pulled down in 1806 and again in 1925–26; today
the graves are plain and open within a walled ground.

جنت‌البقیع کهن‌ترین آرامگاه مسلمانان در مدینه است، در شرق مسجدالنبی، و از نخستین سال‌های پس از هجرت (۶۲۲ میلادی)
به کار رفته است. بسیاری از خاندان پیامبر و یاران او، از جمله چهار تن از امامان شیعه، در آن به خاک سپرده شده‌اند.
گنبدهایی که روزگاری بر قبور آن بود در ۱۸۰۶ و دوباره در ۱۹۲۵ تا ۱۹۲۶ ویران شدند و امروز قبور ساده و بی‌سایبان در
زمینی دیوارکشی‌شده‌اند.

## The viewpoint and why
Beside Uthman's grave at (590, -46) in the mosque scene's metres, eye 1.65 m, looking west (compass 277.5, pitch +2, fov 38): the
view of `today-wikishia-cemetery`, with grave rows in front and the Green Dome and all the minarets behind. The view planned
in PLAN.md 4, near the Imams' enclosure, is `?cam=path`: it read worse today, with the 104 m minaret cut and the enclosure
small, but the old tombs would be 300 m away from the present one. Which camera serves both states is still open.

On a phone the view stands 1.9 m further forward and is turned 4 degrees left and up, so that the visitors' path is in the picture.

## How it is built
All in code, in `src/scenes/baqi/`: `plan.js` (coordinates, levels, cameras), `terrain.js`, `soil.js` (materials), `paths.js`,
`wall-today.js`, `graves-today.js` (three levels of detail by 45 m chunks), `imams-enclosure.js` (also the other kerbed graves), `rubble.js` (the masonry), `entrance.js` (terrace, gallery, gate leaves, forecourt, stairs, retaining walls), `yard.js` (the house for washing the dead, shades, cars),
`life.js` (visitors, pigeons), `lamp-poles.js` (the tall lamps outside the north wall), `sitemap.js`. Round it: the real mosque, courts and city, see the next section.
Later parts: PLAN.md, section 5.

Rules for the build: exact and respectful; visitors only as small, modest figures far off, from `src/lib/people.js`, with no
faces; no holy person depicted; inscriptions only as verified text or plain bands; neutral wording; shared terrain, each
state's buildings in their own files.

## Day and night
Day: a summer evening, the sun in frame about 18 deg above the horizon. Night today: floodlit minarets and lamps along the
arcade over dark grave fields (one night photo only). Night in the old state: moonlight and a few oil lamps, a guess.

## Eras
- `today`: the cemetery as it is now (photos of 2007-2021, satellite, OpenStreetMap).
- `complete`, shown as «حدود ۱۹۱۰» / c. 1910: **1907-1916**. The clearest general view, with every dome in it, is dated to the 1910s, and
  catalogue texts describe the same buildings about 1907 and in 1916. Loaded only when asked for; it shares nothing with `today` but the mountains.

**Houses.** That the town stood there, its wall, the kinds and heights of houses are documented; blocks, lanes, suburbs and every single house are guesses. Where houses would hide the mosque from
the opening view, low ones were chosen.

**Night.** Moon and stars under a sky without town light, and three oil lamps: at the great tomb's door, in the Friday Gate, at the cemetery's gate; a few lit windows. Where lamps hung is a guess.

**The cameras differ.** Today's stands east of Uthman's grave; about 1910 his domed tomb stood in front of nearly everything there. The old state opens at (346, 19),
looking west (280): the Imams' tomb, the daughters', wives' and Aqil's tombs, the Friday Gate, the Green Dome and all five minarets in one frame. `?era=complete&cam=photo` and
`&cam=panorama` stand where the two best old photographs were taken. Walking or flying, a change of state keeps the visitor's place.

Files of the old state, in `src/scenes/medina/1910/`: `plan.js` (all numbers), `views.js`, `world.js`, `light.js`, `materials.js`, `masonry.js` (tools); `ground.js`, `imams-tomb.js`, `imams-porch.js`,
`tomb-small.js`, `tombs-small.js`, `tomb-uthman.js`, `wall-old.js`, `grave-kinds.js`, `graves-old.js`, `grave-markers.js`; `mosque-old.js`, `mosque-domes.js` (today's domes and southern
minarets in the surfaces of that time, by `recast.js`), `minaret-north.js`, `minaret-rahma.js`; `gate-hall.js`, `doors.js`, `lamps.js`; `sitemap.js` (the map of this state; the page changes maps with the era); `town-wall.js`, `friday-gate.js`, `house-kinds.js`, `houses.js`, `palms.js`.

| | Documented | Inferred | Guess |
|---|---|---|---|
| Imams' tomb | eight sides, turrets, drum, dome, porch, parapet, which way the doors face; wooden boxes, mihrab, lamps; steel grille | about 20 m across its turrets (two photos); the four eastern walls | vault inside, floor, lamp positions |
| Other tombs | their forms, from photos | places of the daughters, wives, Aqil, Malik, Ibrahim, Halimah, Uthman | most sizes; places of the House of Sorrow, Isma'il, the aunts |
| Wall | height, material, four gates | north side, main gate in the west | south and east lines, three of the gates |
| Graves | their kinds | crowded west, open east | each single one |
| Mosque about 1910 | plan, five minarets, domes, court fronts | heights of walls and north building | the gates' faces |
| Town | wall's height and look, two towers at the gate, kinds and height of houses | the wall's line by the cemetery (+/-20 m), the gate's place (+/-25 m) | the wall's far side, every single house |

## One scene with the mosque
Al-Baqi and the Prophet's Mosque adjoin, so they are one world at one scale (owner's decision, 22 Dec 2026), built by
`src/scenes/medina/` for both addresses; only the opening view differs. This place leads its records; the mosque keeps its own notes
and sources. Plan and load order: `src/scenes/medina/PLAN.md`.

| File in `src/scenes/medina/` | What |
|---|---|
| `world.js` | puts the world together: updates, colours, walking |
| `mosque.js`, `baqi.js` | the two halves: what is built when, and drawn from where |
| `views.js` | the two opening views |
| `light.js` | one sun, environment, fog; the shadow box that follows the eye |
| `city-plan.js` | one list of buildings, OpenStreetMap first; none overlap, none stand in Al-Baqi |
| `court-plan.js` | the marble's edge, the walking bounds, the umbrellas, the yard south-west of Al-Baqi |
| `shaders.js` | the first picture's shaders, asked for together |
| `cast.js` | shadows of the visitors who stand still |
| `slices.js` | what the opening view does not show, made in small pieces after the first frame |
| `hotels.js` | the hotels in five types from photos, at 65 footprints |
| `ridge.js`, `ridge-data.js`, `dem/make.py` | the mountains round Medina from elevation data |
| `sitemap.js` | the joined map |

One walks from the court through the west gate to the Imams' graves and back; flying crosses along the whole west wall.

## Known gaps
- Today: which hotel front stands on which footprint is read by eye, the blocks beyond about 500 m are made up, the ground levels and the gate's width (8.6 m) are estimates, the look of the gate's leaves, booths and shades and the
  fronts of the house for washing the dead are guesses, its inside is not built. The arcade shows no stone joints. Only five of
  the tall lamp poles are known. Elsewhere than on
  the way to the Imams' graves, visitors come close when you walk.
- No measured plan or published dimension of the old tombs was found; the size of Uthman's tomb is open (11 to 18 m).
- No photo of the inside of any tomb. Ground levels are estimates.
- Two library photographs (about 1907 and 1916) could not be opened by script: look at them by hand.
- Only one night photo. The graves of the Prophet's aunts and Umm al-Banin are not located.

## Frame time
About 1910, 23 Dec 2026 (F3), GPU's own least of five runs at 2560x1600, in turn with `today` on a busy machine: opening view day 5.7 ms (`today` 5.1), night 6.2 (`today` 5.7), `panorama` 5.8, at the great tomb's
door 5.1. 1.33 M triangles, 431 draw calls. Start 1.2-1.4 s.

`today`: GPU's own least time at 2560x1600, in turn with the version before: day 5.4 ms (before 5.2), night 5.4 ms (before 5.2). 1.40 M
triangles, 185 draw calls (23 Dec 2026). First picture on a first visit (fresh browser, local
server, machine load about 110): 1.09 s at least, 1.14 s median.

## History of the place
The cemetery's land was set aside for burials after the Prophet's arrival in Medina in 622; Ruqayyah, his daughter, was
among the earliest burials, in 624 ([Wikipedia: Al-Baqi Cemetery](https://en.wikipedia.org/wiki/Al-Baqi_Cemetery)).
Its graves include those of al-Hasan ibn Ali, Ali
al-Sajjad, Muhammad al-Baqir and Ja'far al-Sadiq, and of al-Abbas ibn Abd al-Muttalib (same source). In 1806, during
Wahhabi control of Mecca and Medina, many tombs and mosques in and around al-Baqi were demolished (same
source; `src/places.js`). After the House of Saud took the Hijaz in 1924–25, the remaining domes were demolished
again; the article gives 21 April 1926 for the start of the demolition, with 1925 in another source (same source).
The graves have stood open and unmarked since (`src/places.js`).

## Files here
- `SOURCES.md`: every reference image (42). `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs baqi`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: the plan's review and the Codex review of 22 Dec 2026 (`2026-12-22-codex.md`).
