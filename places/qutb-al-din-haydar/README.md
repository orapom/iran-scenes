# «مزار قطب‌الدین حیدر» — Tomb of Qutb al-Din Haydar

- **Persian / English:** «مزار قطب‌الدین حیدر» / Tomb of Qutb al-Din Haydar (as in `src/places.js`); city «تربت حیدریه» / Torbat-e Heydarieh
- **Province / country:** Razavi Khorasan («خراسان رضوی»), Iran; county Torbat-e Heydarieh
- **Scene:** `src/scenes/qutb-al-din-haydar.js` (placeholder); no parts folder `src/scenes/qutb-al-din-haydar/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/qutb-al-din-haydar/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The tomb and mosque of Qutb al-Din Haydar stand in the centre of Torbat-e Heydarieh, the city that grew up around the grave of this Sufi, who died there in 1221 and whose followers were the Haydari dervishes. The building has the tomb under a dome, a tall entrance iwan and an iwan left from the old congregational mosque; its decoration and inscriptions point to the Timurid period, with Safavid restoration. It is a registered national monument of Iran.

مزار و مسجد قطب‌الدین حیدر در مرکز شهر تربت حیدریه است، شهری که گرد آرامگاه این صوفی شکل گرفت. او در سال ۶۱۸ قمری (۱۲۲۱ میلادی) در همین‌جا درگذشت و پیروانش درویشان حیدری بودند. بنا شامل آرامگاه زیر گنبد، ایوان بلند ورودی و ایوانی برجای‌مانده از مسجد جامع قدیم است؛ آرایه‌ها و کتیبه‌های آن تیموری است و در دوره صفوی بازسازی شده است. این بنا در فهرست آثار ملی ایران ثبت شده است.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-19-task.md`) asks for the viewpoint most photos use, showing the dome, the raised porch and entrance iwan, the old mosque part, brick and tile and the yard, and the neighbouring Tabasi caravanserai only if it is truly visible from there. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/qutb-al-din-haydar.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; camera (0, 2, 10) looking at (0, 4, −40), fov 42°; empty `label`, `flock`, `update` and `applyColors`; no `eras` export |
| loader | `src/view.js` (`LOADERS`) | `'qutb-al-din-haydar'` entry, in the working tree only, not committed |

Rules for the build (brief and repo standards for holy sites): exact and respectful; visitors only as small, modest figures far off, from `src/lib/people.js`, with no faces; no holy person depicted; inscriptions only as verified text in a freely licensed font (each with its source in NOTES.md) or plain bands too small to read; no political banners or portraits; pigeons and birds from `src/lib/birds.js` presets; a measured plan in NOTES.md before modelling. The brief's method: at least 40 photos (most not from Commons, day and night, wide and close), measure proportions and colours from the best day and night photo before modelling, build, log and fix the 10 biggest differences, compare again; the sun and moon fully in frame on desktop and phone. If an important part is found to be lost, it is to be logged in one line so a complete state can be considered; it is not to be built.

## Day and night
Only the shared sky over the flat placeholder. Planned (brief): its real lighting from night photos.

## Eras
`today` only, as the brief asks. The brief notes that the sources disagree on the dating (Timurid or Safavid work); that does not change the today state.

## Known gaps
Everything: viewpoint, dome, iwans, yard, the caravanserai question, night, the Persian `label`. No reference photos and no plan yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

## History of the place
Qutb al-Din Haydar was a Sufi of the late 12th and early 13th centuries who came from Turkestan to the district of Zaveh and died and was buried there in 618 AH (1221) ([Persian Wikipedia: قطب‌الدین حیدر](https://fa.wikipedia.org/wiki/%D9%82%D8%B7%D8%A8%E2%80%8C%D8%A7%D9%84%D8%AF%DB%8C%D9%86_%D8%AD%DB%8C%D8%AF%D8%B1)). The town grew around his grave and came to be called Torbat-e Qutb al-Din Haydar, then Torbat-e Heydari and finally Torbat-e Heydarieh, "burial place of Haydar" (same source; [Wikipedia: Torbat-e Heydarieh](https://en.wikipedia.org/wiki/Torbat-e_Heydarieh)). His followers, the Haydari dervishes, were known for their own ascetic practices ([Persian Wikipedia: مزار و مسجد قطب‌الدین حیدر](https://fa.wikipedia.org/wiki/%D9%85%D8%B2%D8%A7%D8%B1_%D9%88_%D9%85%D8%B3%D8%AC%D8%AF_%D9%82%D8%B7%D8%A8%E2%80%8C%D8%A7%D9%84%D8%AF%DB%8C%D9%86_%D8%AD%DB%8C%D8%AF%D8%B1)). The present complex has the tomb under the dome, a tall entrance iwan and an iwan surviving from the old congregational mosque; its decoration and inscriptions show Timurid work, and it was rebuilt in the Safavid period (same source; `src/places.js` gives the Safavid restoration as about 1614, 1023 AH). It was registered as a national monument of Iran on 15 Dey 1310 SH (January 1932) under number 175 (same source).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources used for the history. `refs/`: the local copies
  (git-ignored; `node tools/fetch-refs.mjs qutb-al-din-haydar`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-19. `reviews/`: none yet.
