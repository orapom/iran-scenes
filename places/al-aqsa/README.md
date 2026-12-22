# «مسجدالاقصی و قبة‌الصخره» — Al-Aqsa and the Dome of the Rock

- **Persian / English:** «مسجدالاقصی و قبة‌الصخره» / Al-Aqsa and the Dome of the Rock (as in `src/places.js`); city
  «بیت‌المقدس» / Jerusalem
- **Province / country:** outside Iran; country code `PS` in `src/places.js`
- **Scene:** `src/scenes/al-aqsa.js` (placeholder); no parts folder `src/scenes/al-aqsa/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/al-aqsa/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The al-Aqsa compound in the Old City of Jerusalem is one of the holiest places of Islam and stands on the site that is
also the holiest in Judaism. On its platform stand the Dome of the Rock, an Umayyad octagon finished in 691–92 with
marble below, Ottoman-era tiles above and a gilded dome, and the grey-domed Qibli (al-Aqsa) mosque at the south end.
The Old City and its walls are a UNESCO World Heritage site.

مجموعهٔ مسجدالاقصی در شهر قدیم بیت‌المقدس از مقدس‌ترین جاهای اسلام است و بر جایی ساخته شده که در دین یهود نیز
مقدس‌ترین مکان است. بر صفهٔ آن قبة‌الصخره، بنایی هشت‌ضلعی از دورهٔ اموی که در سال‌های ۶۹۱ و ۶۹۲ میلادی به پایان رسید،
با سنگ مرمر در پایین، کاشی‌های دورهٔ عثمانی در بالا و گنبدی زرین، و در سوی جنوبی مسجد قبلی (الاقصی) با گنبد خاکستری
جای دارند. شهر قدیم بیت‌المقدس و باروهایش در فهرست میراث جهانی یونسکو است.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the classic view over the compound most photos use
(it suggests the view from the Mount of Olives as a search), with the Dome of the Rock, its arcades and steps, the Dome
of the Chain, the Qibli mosque if the view allows, cypresses and olive trees, and the old city behind. No reference
photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/al-aqsa.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'al-aqsa'` entry, in the working tree only, not committed |

Rules for the build (brief and repo standards for holy sites): exact and respectful; visitors only as small, modest
figures far off, from `src/lib/people.js`, with no faces; no holy person depicted; inscriptions only as verified text
(each with its source in NOTES.md) or as plain bands; no political banners or portraits; measured plans and elevations
in NOTES.md.

## Day and night
Only the shared sky over the flat placeholder. Planned (brief): real night lighting from night photos, the glowing
gold dome, reflections on polished stone.

## Eras
`today` only.

## Known gaps
Everything: viewpoint, platform, the Dome of the Rock, the Dome of the Chain, the Qibli mosque, arcades, trees, the old
city, night, the Persian `label`. No reference photos and no measured plans yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

## History of the place
The Dome of the Rock was built by order of the Umayyad caliph Abd al-Malik; its dedicatory inscription is dated AH 72
(691/92), which most historians take as the year it was finished
([Wikipedia: Dome of the Rock](https://en.wikipedia.org/wiki/Dome_of_the_Rock)). Under the Ottoman sultan Suleiman the
outer mosaics were replaced with tiles, dated by inscriptions to 1545–46 and 1552; in 1959–62 the dome's blackened lead
was replaced with gilded aluminium-bronze plates, later renewed (same source). The al-Aqsa (Qibli) mosque was first
built under Abd al-Malik or his son al-Walid I; it was ruined by an earthquake in 746, rebuilt in 758, and rebuilt
again by the Fatimid caliph al-Zahir in 1034–36 after the earthquake of 1033, which gives it its present plan
([Wikipedia: Al-Aqsa Mosque](https://en.wikipedia.org/wiki/Al-Aqsa_Mosque)). After the capture of Jerusalem in 1099
the Crusaders used it as a palace; it was restored as a mosque after 1187 (same source). A fire in August 1969
destroyed its dome and its historic minbar; the dome is now concrete under lead sheeting (same source). The compound
covers about 14.4 ha (same source). The Old City of Jerusalem and its Walls was added to the UNESCO World Heritage list
in 1981 and to the List in Danger in 1982
([Wikipedia: Old City of Jerusalem](https://en.wikipedia.org/wiki/Old_City_of_Jerusalem)).

## Files here
- `SOURCES.md`: every reference image (none yet). `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs al-aqsa`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.
