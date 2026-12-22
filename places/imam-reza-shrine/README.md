# «حرم امام رضا (ع)» — Imam Reza Shrine

- **Persian / English:** «حرم امام رضا (ع)» / Imam Reza Shrine  (as in `src/places.js`; city «مشهد» / Mashhad)
- **Province / country:** Razavi Khorasan («خراسان رضوی»), Iran
- **Scene:** `src/scenes/imam-reza-shrine.js`, parts in `src/scenes/imam-reza-shrine/`
- **Live:** https://orapom.github.io/iran-scenes/imam-reza-shrine/
- **State:** the whole complex, walkable inside and out (from 22 Dec 2026; the earlier one-view scene is replaced)

## What it is
The holy shrine of Imam Reza, the eighth Shia Imam, in Mashhad: the largest pilgrimage centre in Iran. The scene is the
whole precinct at true scale: nine courtyards, the Goharshad Mosque, the halls round the tomb, the tomb chamber with the
zarih, the approaches, the museum, library and university from outside, and the city round it.

حرم امام رضا (ع) در مشهد، آرامگاه امام هشتم شیعیان و بزرگ‌ترین زیارتگاه ایران است. این صحنه همهٔ مجموعه را در اندازهٔ
واقعی نشان می‌دهد: نُه صحن، مسجد گوهرشاد، رواق‌های پیرامون ضریح، روضهٔ منوره و ضریح، بست‌ها، و موزه و کتابخانه و دانشگاه
از بیرون، با شهر در پیرامون.

## The viewpoint and why
It opens on the classic view of the Enghelab (Atiq) courtyard: eye 1.6 m above the paving, 50 m from the front, looking
up at the gold iwan with the gold minaret behind it, the gold dome on the left and the Saqqakhaneh on the right (photos
c1, c2, c5). On a phone the camera steps 9 m back and 6 m aside with an 80° lens. From there: walk, fly, or open the map
and click a place. Visitors are small and modest; no holy person is shown; no banners or portraits.

## How it is built
`src/scenes/imam-reza-shrine.js` only assembles. Everything stands on data: `plan.js` (courts, halls, doors, domes,
minarets, pools, carpets, approaches) and `outlines.js` (OpenStreetMap outlines), with sources and grades in `PLAN.md`.

| Part | File |
|---|---|
| Hero front of the Enghelab court: arcades, pishtaq, gold iwan, dome, lantern, minaret, roof rooms, Saqqakhaneh, tomb window, sill plants, lamps, floodlights, carpets, visitors, pigeons, wet marble floor | one file each beside `plan.js` |
| Courtyard (sides, iwans, paving, pools, carpets, lamps) | `kit/court.js`, `kit/range.js`, `kit/iwan.js`, `kit/pishtaq.js`, `kit/stalactite-hood.js`, `kit/tower.js`, `kit/jomhouri-minaret.js` |
| Mirror vault of the Imam Khomeini hall | `kit/mirror-vault.js` |
| Ribbed half-vault of the gold and new courts' iwans | `kit/star-hood.js` |
| Water pavilions, their troughs and taps, fountain, lamp standards, strings of lamps | `kit/kiosk.js`, `kit/sabil.js`, `kit/kiosk-jomhouri.js`, `kit/fountain.js`, `kit/lamp-standard.js`, `kit/light-strings.js`, `kit/roof-lamps.js`, `kit/roof-works.js` |
| Halls: arcaded walls, columns and arches, pendentives, domes, vaults | `kit/hall.js`, `kit/chandelier.js`, `kit/crystal-chandelier.js`, `kit/floor-light.js` |
| Rear walls of the tiled iwans | `kit/recess.js` |
| Zarih | `zarih.js` |
| Outer domes | `kit/dome.js` |
| Buildings, roofs, approaches, city | `fabric.js` |
| Pilgrims in the courts and halls | `pilgrims.js` (people from `src/lib/people.js`) |
| Materials: tile, mirror work, mosaic, chased metal, paving, roofs | `kit/mats.js`, `kit/aine.js`, `kit/mosaic.js`, `kit/chased.js`, `kit/scrolls.js`, `gold-plate.js` |
| Small meshes left out from the air | `kit/far-cull.js` |
| Site map | `sitemap.js` (made from `plan.js`) |

Each part exports `meta` and `build(ctx)` and can be seen alone in `/parts/`. What is drawn follows the eye: on the
ground the court one stands in and its neighbours, and the halls within reach; from the air all outsides, no insides.

## Day and night
Day: clear Mashhad sky, the north-facing front in soft shade. Night: floodlit gold, niches glowing warm, lamp strings
over the Jomhouri and Quds courts, polished marble reflecting the front; the halls keep their own light day and night.

## Eras
`today` only.

## Known gaps
- Not built inside: museum, library, university, guest house, bazaars, clinic; the lower halls under the Razavi court
  (Dar al-Hojjah and its neighbours). The map shows them greyed.
- Walls, doors and heights of the halls round the tomb are placed from the domes and from which hall adjoins which: no
  measured plan of them has been found (grade C/D in PLAN.md).
- Inscription bands are plain scrollwork wherever the text is not sourced (the texts used: NOTES.md).
- The Imam Khomeini hall: only its roof is known from a photo; its heights, floor and pillar feet are estimates.
- The shape of the zarih's cornice and reliefs is generic; only its size and its fourteen windows are sourced.

## Frame time
Measured at 2560×1600 on 22 Dec 2026, with other heavy work running on the machine (load 55 to 110), so a quiet M3 Pro
will do better: opening view 8 ms by day and by night (the earlier one-view scene: 16.7 and 15), Goharshad 7, tomb
chamber 9 to 10, Jame Razavi 7 to 11, from the air 15 to 16 (over the 10 ms limit). The wet paving's reflection is kept
while the eye stands still and drawn again when it moves or eight times a second; those frames cost about 7 ms more.

## History of the place
Imam Ali al-Reza, the eighth Imam of the Twelver Shia, died in 818 and was buried at Sanabad near Tus, beside the grave
of the Abbasid caliph Harun al-Rashid; the town of Mashhad ("place of martyrdom") grew around the tomb
([Wikipedia](https://en.wikipedia.org/wiki/Imam_Reza_shrine)). The Ghaznavid Sebuktigin laid the shrine waste in
383 AH (993/994), and his son Mahmud of Ghazni restored and enlarged it about 400 AH (1009/1010)
([Wikipedia](https://en.wikipedia.org/wiki/Imam_Reza_shrine)). In 1418 the Timurid queen Goharshad built the great
mosque beside it, and the Safavids enlarged the complex; Shah Abbas I, who walked from Isfahan to the shrine, had the
dome gilded between 1010 and 1016 AH (about 1601-1607)
([Wikipedia](https://en.wikipedia.org/wiki/Imam_Reza_shrine)). The Enghelab courtyard, once called the Atiq or Kohneh
("old") courtyard and renamed after the 1979 revolution, is the oldest courtyard of the shrine, 104.5 × 64.5 m
([Persian Wikipedia, «صحن انقلاب»](https://fa.wikipedia.org/wiki/%D8%B5%D8%AD%D9%86_%D8%A7%D9%86%D9%82%D9%84%D8%A7%D8%A8)).
Its south iwan, the gold iwan of this scene, is its oldest: it was built by order of Amir Alishir Navai in 875 AH and
gilded first under Shah Tahmasp I and again by Nader Shah in 1145 AH; the east iwan (Naqqareh-khaneh) was built by
Shah Abbas I in 1021 AH ([Persian Wikipedia](https://fa.wikipedia.org/wiki/%D8%B5%D8%AD%D9%86_%D8%A7%D9%86%D9%82%D9%84%D8%A7%D8%A8)).
The octagonal Saqqakhaneh of Esmail Tala in the middle of the courtyard dates from 1144-1145 AH: Nader Shah had its
marble basin brought from Herat ([Persian Wikipedia](https://fa.wikipedia.org/wiki/%D8%B5%D8%AD%D9%86_%D8%A7%D9%86%D9%82%D9%84%D8%A7%D8%A8)).
The steel window (Panjereh Fulad) on the courtyard's south side faces the tomb. Today the complex covers about
1.2 million m² and receives nearly 30 million pilgrims a year
([Wikipedia](https://en.wikipedia.org/wiki/Imam_Reza_shrine)).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs imam-reza-shrine`).
- `NOTES.md`: measured facts and proportions with their sources, and the inscriptions shown with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
