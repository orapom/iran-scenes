# «حرم کاظمین» — Al-Kadhimiya Shrine

- **Persian / English:** «حرم کاظمین» / Al-Kadhimiya Shrine (as in `src/places.js`); city «بغداد» / Baghdad
- **Province / country:** outside Iran: Baghdad, Iraq (`IQ` in `src/places.js`)
- **Scene:** `src/scenes/kazimayn.js` (placeholder); no parts folder `src/scenes/kazimayn/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/kazimayn/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The Kazimayn (Al-Kadhimiya) shrine in Baghdad holds the tombs of two Shia Imams, Musa al-Kadhim and Muhammad al-Jawad, under two gold domes with four tall gold minarets. The Safavid Shah Ismail I rebuilt it after taking Baghdad in 1508, and the Ottomans and Qajars later added to it. Not built yet.

حرم کاظمین در بغداد آرامگاه دو امام شیعه، امام موسی کاظم و امام محمد جواد، است، زیر دو گنبد طلایی با چهار منارهٔ بلند طلایی. شاه اسماعیل یکم صفوی پس از گرفتن بغداد در ۱۵۰۸ میلادی آن را از نو ساخت و عثمانیان و قاجاریان بعدها بر آن افزودند. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): the two gold domes and four tall gold minarets, the small turrets, the columned portico and the courtyard, from the classic viewpoint most photos use (search terms in the brief: «حرم کاظمین», "Al-Kadhimiya mosque twin domes"). No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/kazimayn.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'kazimayn'` entry, in the working tree only, not committed |
| map entry | `src/places.js` | pin, names, age; not `built` |

Rules for the build (brief and repo standard for holy sites): be exact and respectful; show the place as it is; visitors only as small, modest figures far off, from `src/lib/people.js`, with no faces; never depict any holy person; inscriptions only as verified text from a freely licensed font, or plain calligraphic-looking bands too small to read; no political banners or portraits; measured plans in NOTES.md; at least 40 photos.

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder. Planned (brief): night is when these places are most loved, with real lighting, glowing gold and wet or polished marble reflections, from night photos.

## Eras
`today` only (none asked for in the brief).

## Known gaps
Everything: the scene is a placeholder. No domes, minarets, portico or courtyard yet; no reference photos; no plan collected; `ref` in `src/places.js` is empty. Minaret heights disagree between sources (see NOTES.md). The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
The shrine stands in the Quraysh cemetery, laid out with the Round City of Baghdad in 762 ([English Wikipedia](https://en.wikipedia.org/wiki/Al-Kadhimiya_Mosque)). Imam Musa al-Kadhim was buried there in 799 and his grandson Imam Muhammad al-Jawad in 834 (835 in another source); the name Kazimayn refers to the two Imams lying side by side (same source; [WikiShia](https://en.wikishia.net/view/Holy_Shrine_of_al-Kazimayn_%28a%29)). In 947–48 the Buyid Mu'izz al-Dawla built a domed tomb with a teak grille and a surrounding wall; the shrine was burned in the 11th century and rebuilt in 1058, flooded by the Tigris, and burned again when the Mongols took Baghdad in 1258 ([WikiShia](https://en.wikishia.net/view/Holy_Shrine_of_al-Kazimayn_%28a%29)). The Jalayirid Sultan Uways later built two domes and two minarets (same source). In 1508 Shah Ismail I pulled down the old building and built a new one with two domes, two minarets and a mosque; the English article dates his work 1502–1524 ([English Wikipedia](https://en.wikipedia.org/wiki/Al-Kadhimiya_Mosque); [WikiShia](https://en.wikishia.net/view/Holy_Shrine_of_al-Kazimayn_%28a%29)). Suleiman the Magnificent added decoration after taking Baghdad in 1534, and a minaret begun under the Safavids was finished in 1570 (both sources). Under the Qajars, Fath-Ali Shah had the minarets gilded in 1806 ([WikiShia](https://en.wikishia.net/view/Holy_Shrine_of_al-Kazimayn_%28a%29)). The complex measures about 140 × 135 m ([English Wikipedia](https://en.wikipedia.org/wiki/Al-Kadhimiya_Mosque)).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs kazimayn`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.
