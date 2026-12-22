# «قبرستان بقیع» — Al-Baqi Cemetery

- **Persian / English:** «قبرستان بقیع» / Al-Baqi Cemetery (as in `src/places.js`); city «مدینه» / Medina
- **Province / country:** outside Iran; Saudi Arabia (`SA` in `src/places.js`)
- **Scene:** `src/scenes/baqi.js`, parts in `src/scenes/baqi/`, measured plan `src/scenes/baqi/PLAN.md`
- **Live:** https://orapom.github.io/iran-scenes/baqi/
- **State:** `today` is live in a first version (22 Dec 2026); `complete` is planned only.

## What it is
Al-Baqi (Jannat al-Baqi) is the oldest Islamic cemetery of Medina, east of the Prophet's Mosque, in use since the first
years after the Hijra (622). Many members of the Prophet's family and companions are buried there, among them four of
the Twelver Shia Imams. The domes that once stood over its graves were pulled down in 1806 and again in 1925–26; today
the graves are plain and open within a walled ground.

بقیع (جنة‌البقیع) کهن‌ترین گورستان اسلامی مدینه است، در شرق مسجدالنبی، و از نخستین سال‌های پس از هجرت (۶۲۲ میلادی)
به کار رفته است. بسیاری از خاندان پیامبر و یاران او، از جمله چهار تن از امامان شیعه، در آن به خاک سپرده شده‌اند.
گنبدهایی که روزگاری بر گورهای آن بود در ۱۸۰۶ و دوباره در ۱۹۲۵ تا ۱۹۲۶ ویران شدند و امروز گورها ساده و بی‌سایبان در
زمینی دیوارکشی‌شده‌اند.

## The viewpoint and why
Beside Uthman's grave at (590, -46) in the mosque scene's metres, eye 1.65 m, looking west (compass 277.5, pitch +2, fov 38): the
view of `today-wikishia-cemetery`, with grave rows in front and the Green Dome and all the minarets behind. The view planned
in PLAN.md 4, near the Imams' enclosure, is `?cam=path`: it read worse today, with the 104 m minaret cut and the enclosure
small, but the old tombs would be 300 m away from the present one. Which camera serves both states is still open.

## How it is built
All in code, in `src/scenes/baqi/`: `plan.js` (coordinates, levels, cameras), `terrain.js`, `soil.js` (materials), `paths.js`,
`wall-today.js`, `graves-today.js` (near and far shapes by 45 m chunks), `imams-enclosure.js` (also the other kerbed graves),
`mosque-today.js` (the mosque scene's minarets and Green Dome, without the fine joints), `city-today.js` (hotels, hills, the paved
court and umbrellas), `life.js` (visitors, pigeons), `sitemap.js`.
Later parts: PLAN.md, section 5.

Rules for the build: exact and respectful; visitors only as small, modest figures far off, from `src/lib/people.js`, with no
faces; no holy person depicted; inscriptions only as verified text or plain bands; neutral wording; shared terrain, each
state's buildings in their own files.

## Day and night
Day: a summer evening, the sun in frame about 18 deg above the horizon. Night today: floodlit minarets and lamps along the
arcade over dark grave fields (one night photo only). Night in the old state: moonlight and a few oil lamps, a guess.

## Eras
Only `today` exists so far, so the scene has no era switch yet. Planned: the same terrain, and one camera, for both.
- `today`: the cemetery as it is now (photos of 2007-2021, satellite, OpenStreetMap).
- `complete`: **about 1910 (1907-1916)**. The clearest general view, with every dome in it, is dated to the 1910s, and
  catalogue texts describe the same buildings about 1907 and in 1916.

| | Documented | Inferred | Guess |
|---|---|---|---|
| Imams' tomb | eight sides, turrets, drum, dome, doors, parapet; wooden boxes, mihrab, lamps; steel grille | footprint = the octagon still in the ground; all heights follow from it | vault inside, floor, lamp positions |
| Other tombs | their forms, from photos | places of the daughters, wives, Aqil, Malik, Ibrahim, Halimah, Uthman | most sizes; places of the House of Sorrow, Isma'il, the aunts |
| Wall | height, material, four gates | north side, main gate in the west | south line |

## Known gaps
- Today: the hotels are plain blocks (those north and west of the mosque are placed by estimate), the umbrellas are simple
  sheets, the ground levels are estimates, Malik and Nafi's grave is not built. Walking was checked by placing the visitor at
  eight spots, not by walking between them.
- No measured plan or published dimension of the old tombs was found; the size of Uthman's tomb is open (11 to 18 m).
- No photo of the inside of any tomb. Ground levels are estimates.
- Two library photographs (about 1907 and 1916) could not be opened by script: look at them by hand.
- Only one night photo. The graves of the Prophet's aunts and Umm al-Banin are not located.

## Frame time
At 2560x1600, on a loaded machine (load about 80-115), so not settled: day 6.8 ms, night 8.4 ms; phone 4.5 and 5.0 ms. The GPU's own
time by day was 4.2 ms at least, 4.3-4.8 median, measured before the last changes to the enclosures and the ground at night;
visitors and pigeons added about 0.1 ms to it. Start-up 0.9-1.3 s (one run 2.8 s). 1.25 M triangles, 139 draw calls.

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
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.
