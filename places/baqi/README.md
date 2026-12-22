# «قبرستان بقیع» — Al-Baqi Cemetery

- **Persian / English:** «قبرستان بقیع» / Al-Baqi Cemetery (as in `src/places.js`); city «مدینه» / Medina
- **Province / country:** outside Iran; Saudi Arabia (`SA` in `src/places.js`)
- **Scene:** `src/scenes/baqi.js` (placeholder); no parts folder `src/scenes/baqi/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/baqi/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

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
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the classic view most photos use, the same camera in
both states: today the plain ground with simple unmarked stones, paths and the perimeter wall, with the Prophet's
Mosque behind; and the complete state as photographs from before 1925–26 show it. No reference photos have been
collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/baqi.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors`; no `eras` export yet |
| loader | `src/view.js` (`LOADERS`) | `'baqi'` entry, in the working tree only, not committed |

Rules for the build (brief and repo standards for holy sites and reconstructions): exact and respectful; visitors only
as small, modest figures far off, from `src/lib/people.js`, with no faces; no holy person depicted; inscriptions only
as verified text or plain bands; no political banners or portraits; nothing in the scene about blame for the
demolition, only what photographs document; shared terrain, each state's buildings in its own file.

## Day and night
Only the shared sky over the flat placeholder. Planned (brief): real night lighting from night photos today; in the
complete state oil lamps, torches and moonlight, no electric light.

## Eras
Planned: `today` / `complete`, same camera.
- `today`: the cemetery as it is now.
- `complete`: as photographs from before the demolition of 1925–26 show it: the domed tomb of the Imams and the other
  small whitewashed domes, with the old wall. The year shown is not chosen yet; the evidence (dated photographs) is
  still to be collected and listed in SOURCES.md.

## Known gaps
Everything, in both states: viewpoint, ground and graves, wall, the mosque behind, the former domes, night, the Persian
`label`. No reference photos yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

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
- `SOURCES.md`: every reference image (none yet). `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs baqi`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.
