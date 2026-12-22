# «حرم عسکریین» — Al-Askari Shrine

- **Persian / English:** «حرم عسکریین» / Al-Askari Shrine (as in `src/places.js`); city «سامرا» / Samarra
- **Province / country:** outside Iran; Iraq (`IQ` in `src/places.js`)
- **Scene:** `src/scenes/askariyayn.js` (placeholder); no parts folder `src/scenes/askariyayn/` yet
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/askariyayn/ once built)
- **State:** not started. Only the shared placeholder scene file exists, untracked in git; `built` is not set in
  `src/places.js`.

## What it is
The al-Askari shrine in Samarra holds the tombs of Ali al-Hadi and Hasan al-Askari, the tenth and eleventh Imams of
Twelver Shia Islam, and is one of the most important Shia shrines. Its very large gold dome and two gold minarets were
destroyed in bombings in 2006 and 2007 and rebuilt by 2009. Next to it stands the domed building over the cellar
(sardab) linked to the occultation of the twelfth Imam. Its ties to Iran: Qajar-era renovation in 1868–69 and the gold
dome finished in 1905 (`src/places.js`).

حرم عسکریین در سامرا آرامگاه امام علی‌النقی (امام هادی) و امام حسن عسکری، امامان دهم و یازدهم شیعیان دوازده‌امامی،
و از مهم‌ترین زیارتگاه‌های شیعه است. گنبد زرین بسیار بزرگ و دو منارهٔ زرین آن در بمب‌گذاری‌های سال‌های ۲۰۰۶ و ۲۰۰۷
ویران شدند و تا ۲۰۰۹ از نو ساخته شدند. در کنار آن بنای گنبددار سرداب جای دارد که با غیبت امام دوازدهم پیوند دارد.
در دورهٔ قاجار در سال‌های ۱۸۶۸ و ۱۸۶۹ بازسازی شد و گنبد زرینش در ۱۹۰۵ به پایان رسید.

## The viewpoint and why
Not chosen yet. The brief (`briefs/2026-12-15-task.md`) asks for the classic view most photos use, the shrine as it is
today: the gold dome rebuilt after 2006, the gold minarets, the courtyard, and the tiled dome of the neighbouring Sardab
mosque if visible. No reference photos have been collected yet.

The placeholder camera (generic, not of the place): position (0, 2, 10), looking at (0, 4, −40), fov 42°.

## How it is built
Nothing of the place is built. What exists:

| Part | File(s) | How |
|---|---|---|
| placeholder | `src/scenes/askariyayn.js` | one flat 400 × 400 m `PlaneGeometry`, `MeshStandardMaterial` `#8a7f6a`, roughness 1, under the shared sky; empty `label`, `flock`, `update` and `applyColors` |
| loader | `src/view.js` (`LOADERS`) | `'askariyayn'` entry, in the working tree only, not committed |

Rules for the build (brief and repo standards for holy sites): exact and respectful; visitors only as small, modest
figures far off, from `src/lib/people.js`, with no faces; no holy person depicted; inscriptions only as verified text
(each with its source in NOTES.md) or as plain bands; no political banners or portraits; measured plans and elevations
in NOTES.md; pigeons from `src/lib/birds.js` presets.

## Day and night
Only the shared sky over the flat placeholder. Planned (brief): real night lighting from night photos, the glowing
gold, reflections on polished marble.

## Eras
`today` only (the present, rebuilt state).

## Known gaps
Everything: viewpoint, dome, minarets, courtyard, the Sardab dome, the town around, night, the Persian `label`. No
reference photos and no measured plans yet; `ref` in `src/places.js` is empty.

## Frame time
Not measured yet.

## History of the place
Ali al-Hadi and Hasan al-Askari lived under house arrest in Samarra and were buried in their house
there; the first shrine over the tombs was finished in 944 ([Wikipedia: Al-Askari Shrine](https://en.wikipedia.org/wiki/Al-Askari_Shrine);
`src/places.js`). It was rebuilt many times; the last major remodelling was in 1868 under the Qajar Naser al-Din Shah,
and the golden dome, covered with 72,000 gold pieces, was added in 1905 (same source). The dome was about 20 m across
and 68 m high (same source). On 22 February 2006 explosions destroyed the golden dome and badly damaged the shrine; on
13 June 2007 a second attack destroyed its two remaining golden minarets, about 36 m high (same source). By April 2009
the dome and minarets had been restored and the shrine reopened to visitors (same source). Beside it stands a domed
building over the cellar where, in Twelver belief, the twelfth Imam entered the Minor Occultation (same source).

## Files here
- `SOURCES.md`: every reference image (none yet). `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs askariyayn`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the task brief of 2026-12-15. `reviews/`: none yet.
