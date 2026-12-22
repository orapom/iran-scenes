# «حرم امام حسین (ع)» — Imam Husayn Shrine

- **Persian / English:** «حرم امام حسین (ع)» / Imam Husayn Shrine (as in `src/places.js`); city «کربلا» / Karbala
- **Province / country:** outside Iran: Karbala, Iraq (`IQ` in `src/places.js`)
- **Scene:** `src/scenes/imam-husayn-shrine.js` (placeholder); no parts folder `src/scenes/imam-husayn-shrine/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/imam-husayn-shrine/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The shrine of Imam Husayn in Karbala, over his grave near where he fell in 680, is one of the holiest places of Shia Islam and a major pilgrimage site for Iranians. The present shrine stands on the Jalayirid rebuilding of 1365–1384; the Qajar rulers Agha Mohammad Khan and Fath-Ali Shah had its dome gilded. Not built yet.

حرم امام حسین در کربلا، بر مزار ایشان نزدیک جایی که در سال ۶۸۰ میلادی به شهادت رسید، از مقدس‌ترین مکان‌های شیعیان و از مهم‌ترین زیارتگاه‌های ایرانیان است. بنای کنونی بر پایهٔ بازسازی جلایریان (۱۳۶۵ تا ۱۳۸۴ میلادی) است و آقامحمدخان و فتحعلی‌شاه قاجار گنبد آن را طلاکاری کردند. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): the gold dome, two minarets, the red flag on the dome as photos show it, the tiled walls and gate, seen from Bayn al-Haramayn with its palms or from the courtyard; to be chosen by photos (search terms in the brief: «حرم امام حسین کربلا», "Imam Husayn shrine Karbala night bayn al-haramayn"). No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/imam-husayn-shrine.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'imam-husayn-shrine'` entry, in the working tree only, not committed |
| map entry | `src/places.js` | pin, names, age; not `built` |

Rules for the build (brief and repo standard for holy sites): be exact and respectful; show the place as it is; visitors only as small, modest figures far off, from `src/lib/people.js`, with no faces; never depict any holy person; inscriptions only as verified text from a freely licensed font, or plain calligraphic-looking bands too small to read; no political banners or portraits; measured plans in NOTES.md; at least 40 photos.

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder. Planned (brief): night is when these places are most loved, with real lighting, glowing gold and wet or polished marble reflections, from night photos.

## Eras
`today` only (none asked for in the brief).

## Known gaps
Everything: the scene is a placeholder. No dome, minarets, walls or gate yet; the viewpoint (Bayn al-Haramayn or courtyard) not chosen; no reference photos; `ref` in `src/places.js` is empty. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
Imam Husayn was buried in 680 near where he fell at the Battle of Karbala, and a shrine with a dome was raised over the grave in 684 ([English Wikipedia](https://en.wikipedia.org/wiki/Imam_Husayn_Shrine)). Under the Abbasids the tomb was destroyed and rebuilt several times; in 850 the caliph al-Mutawakkil had it destroyed and the land ploughed, and it was rebuilt in 861 and again, with two minarets, in 893 (same source). After a fire in 1016 the shrine was rebuilt (same source). The Jalayirid Sultan Uways rebuilt the dome and walls in 1365, and Sultan Ahmad rebuilt the two minarets in gold and enlarged the courtyard in 1384 (same source). Shah Ismail I placed a new sarcophagus over the grave in 1514, and Shah Abbas renewed the sarcophagus and dome in 1622 (same source). Agha Mohammad Khan Qajar covered the dome with gold in 1796; after the shrine was raided and looted in 1801, Fath-Ali Shah re-gilded the dome in 1817 (same source). Today the gold dome is 27 m high, with two minarets, and the shrine measures 59 × 75 m with ten gates (same source).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs imam-husayn-shrine`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.
