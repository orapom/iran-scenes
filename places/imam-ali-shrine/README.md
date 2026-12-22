# «حرم امام علی (ع)» — Imam Ali Shrine

- **Persian / English:** «حرم امام علی (ع)» / Imam Ali Shrine (as in `src/places.js`); city «نجف» / Najaf
- **Province / country:** outside Iran: Najaf, Iraq (`IQ` in `src/places.js`)
- **Scene:** `src/scenes/imam-ali-shrine.js` (placeholder); no parts folder `src/scenes/imam-ali-shrine/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/imam-ali-shrine/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The shrine of Imam Ali in Najaf is one of the holiest places of Shia Islam and a major pilgrimage site for Iranians. The present building is the Safavid rebuilding begun under Shah Abbas I and finished under Shah Safi (about 1632); Nader Shah had the dome and minarets gilded. It is on the map for these ties to Iran. Not built yet.

حرم امام علی در نجف از مقدس‌ترین مکان‌های شیعیان و از مهم‌ترین زیارتگاه‌های ایرانیان است. بنای کنونی بازسازی دوره صفوی است که در زمان شاه عباس یکم آغاز شد و در زمان شاه صفی (حدود ۱۶۳۲ میلادی) به پایان رسید؛ نادرشاه گنبد و مناره‌ها را طلاکاری کرد. این مکان به سبب همین پیوندها با ایران بر نقشه آمده است. این صحنه هنوز ساخته نشده است.

## The viewpoint and why
Not chosen yet. Planned (brief, `briefs/2026-12-15-task.md`): the gold dome, gold iwan and two gold minarets over the tiled two-storey courtyard, from the classic viewpoint most photos use (search terms in the brief: «حرم امام علی نجف ایوان طلا», "Imam Ali shrine Najaf courtyard night"). No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/imam-ali-shrine.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'imam-ali-shrine'` entry, in the working tree only, not committed |
| map entry | `src/places.js` | pin, names, age; not `built` |

Rules for the build (brief and repo standard for holy sites): be exact and respectful; show the place as it is; visitors only as small, modest figures far off, from `src/lib/people.js`, with no faces; never depict any holy person; inscriptions only as verified text from a freely licensed font, or plain calligraphic-looking bands too small to read; no political banners or portraits; measured plans in NOTES.md; at least 40 photos.

## Day and night
Only the shared sky, sun, moon and stars over the flat placeholder. Planned (brief): night is when these places are most loved, with real lighting, glowing gold and wet or polished marble reflections, from night photos.

## Eras
`today` only (none asked for in the brief).

## Known gaps
Everything: the scene is a placeholder. No dome, iwan, minarets or courtyard yet; no reference photos; no plan collected; `ref` in `src/places.js` is empty. The Persian `label` in the scene file is still empty.

## Frame time
Not measured yet (nothing to measure).

## History of the place
In 786 the Abbasid caliph Harun al-Rashid built the first structure over the grave of Imam Ali, with a green dome ([English Wikipedia](https://en.wikipedia.org/wiki/Imam_Ali_Shrine)). The caliph al-Mutawakkil flooded the site in 850; the Hamdanid ruler Abu'l-Hayja rebuilt it with a large dome in 923, and the Buyid emir 'Adud al-Dawla enlarged it in 979–980 (same source). A fire destroyed the shrine in 1354, and it was rebuilt around 1358 under the Jalayirids (same source). In 1623 Shah Abbas I began a rebuilding, which his grandson Shah Safi finished in 1632 with a new dome, a larger courtyard and service buildings; the article's infobox gives 1621–1630 (same source). Nader Shah gilded the dome and minarets in 1742 or 1743 (the article gives both), and in 1745 the iwan was rebuilt as a gilded muqarnas of nine tiers (same source). In the 19th century the Ottoman sultan Abdülaziz rebuilt two portals (1863), and Naser al-Din Shah repaired the dome (1886) and gilded the Clock Portal (1888) (same source). Today the dome stands 42 m high between two minarets of 38 m (same source).

## Files here
- `SOURCES.md`: every reference image (none yet), and the sources cited above under "Other sources". `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs imam-ali-shrine`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.
