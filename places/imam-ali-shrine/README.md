# «حرم امام علی (ع)» — Imam Ali Shrine

- **Persian / English:** «حرم امام علی (ع)» / Imam Ali Shrine (as in `src/places.js`); city «نجف» / Najaf
- **Province / country:** outside Iran: Najaf, Iraq (`IQ` in `src/places.js`)
- **Scene:** `src/scenes/imam-ali-shrine.js`, parts in `src/scenes/imam-ali-shrine/`; shared code in `src/lib/shrine/`
- **Live:** https://orapom.github.io/iran-scenes/imam-ali-shrine/
- **State:** pass 4 of 7 done (22 Dec 2026): the courtyard, its gates and halls and the shrine in it, outside and inside, walkable; part by part in `PARTS.md`.

## What it is
The shrine of Imam Ali in Najaf is one of the holiest places of Shia Islam and a major pilgrimage site for Iranians. The present building is the Safavid rebuilding begun under Shah Abbas I and finished under Shah Safi (about 1632); Nader Shah had the dome and minarets gilded. It is on the map for these ties to Iran.

حرم امام علی در نجف از مقدس‌ترین مکان‌های شیعیان و از مهم‌ترین زیارتگاه‌های ایرانیان است. بنای کنونی بازسازی دوره صفوی است که در زمان شاه عباس یکم آغاز شد و در زمان شاه صفی (حدود ۱۶۳۲ میلادی) به پایان رسید؛ نادرشاه گنبد و مناره‌ها را طلاکاری کرد. این مکان به سبب همین پیوندها با ایران بر نقشه آمده است.

## The viewpoint and why
The classic raised view, dead on the axis from the clock tower's side (photo a08): the gold iwan between the two gold minarets, the dome behind, the courts on either side. Camera (50.8, 23, 0), a08's own standpoint and height, looking at (0, 11.2, 0), 66°. From lower down the iwan's block hides the drum. On a phone the frame is too narrow for both minarets from there, so it opens from the north-east corner of the roofs (a07, n13).

From there one can walk or fly («گردش»): the three courts, the rooms, the platform, the gold iwan, the riwaqs, the tomb chamber, al-Ra's mosque, the northern halls, and through the gates to a strip of the streets outside.

## How it is built
The plan, the 33 graded measurements and how the heights were settled: `src/scenes/imam-ali-shrine/PLAN.md`. All files below are in `src/scenes/imam-ali-shrine/`.

| Part | File(s) | How |
|---|---|---|
| plan, materials | `plan.js`, `entries.js`, `context.js`, `arcade-sheet.js`, `interior-sheet.js` | every size in one place; painted tile sheets, stone, carpets in code |
| courtyard floor, platform | `court.js` | marble, carpets, the platform's wall and railing |
| two-storey arcades, 43 rooms below and as many above | `arcade.js` (one bay), `arcades.js` | bays laid out along four sides, merged by material |
| great iwans and gates | `gates.js` (courtyard side), `gate-outer.js` (street side) | portals with hoods and tiled passages; Tusi, Muslim and Faraj are bays of the arcade |
| northern halls | `north-halls.js` | from the plan p01 only; finish plain |
| roofs | `roofs.js` | ducts, cooling units, skylight domes, rails |
| clock tower | `clock.js` | code |
| the shrine's faces and roof | `block.js` | blind arched panels, great side iwans, kiosks |
| side halls | `side-halls.js` | tiled halls with the steps to the platform |
| al-Ra's mosque | `mosque.js` | outside, and the hall on 24 columns inside |
| gold iwan and front | `front.js`, `hood.js`, `gold-relief.js` (embossed gold, enamel) | plates in the shader; the nine-tier hood in code from the shared `cups.js` (`sculta/` holds pass 1's hood, no longer used) |
| minarets, dome | `minaret.js`, `dome.js` | lathes from measured profiles |
| riwaqs | `riwaq.js` | marble, mirror mosaic, star vaults |
| tomb chamber | `rawda.js`, `mirror-ribs.js`, `verse-bands.js` with `tomb-texts.js` | recesses, squinches, drum, inner dome; raised ribs of glass; the verse bands painted from the confirmed texts |
| zarih, chandeliers | `zarih.js`, `chandelier.js` | instanced knobs, mouldings run round the box |
| Sahn Fatimah (outside only), tents over the streets | `sahn-fatimah.js`, `canopies.js` | after the aerial b07 and c02, c03 |
| umbrellas, furniture, floodlights, pilgrims, pigeons, city | `umbrellas.js`, `furniture.js`, `lamps.js`, `visitors.js`, `pigeons.js`, `city.js` | instancing; people and birds from `src/lib/` |
| map | `sitemap.js` | 175 areas on three floors, 171 of them built |

`parts.js` is the registry (`/imam-ali-shrine/?part=zarih`). Debug views: `?debug=1&alicam=x,y,z,lookx,looky,lookz,fov`.

## Day and night
By day the sun of Najaf with shadows over the court. By night warm floodlight on the gold, white light strips round the arches, green galleries and clock faces, lamps along the copings (a08, n01, n03, n13). The rooms inside keep their own lamplight at every hour; seen from the sunny court they look dark, and brighten as one walks in, as to the eye. The red lighting of mourning days, banners and flags are not shown.

## Eras
`today` only.

## Known gaps
Part by part, each against its photo: the last column of `PARTS.md`. The largest:
- Inscriptions: written are Quran 62:9 on the minarets, two lines on the clock tower, and in the tomb chamber 76:1-31, 24:35-37 and 78:1-40 (NOTES.md), in a naskh where the real ones are thuluth. The dome's band, the courtyard's and the shrine's cornices, the chamber's south wall and the zarih carry scrolls: no photo shows their text clearly enough.
- The tile sheets have the right scale and colours and composed spandrels; the courtyard's bays come in three colourings and the shrine's in three designs, in reality more panels differ.
- Mirror work: walls in strapwork, cornices, squinches and ribs raised; the riwaqs' vaults are folded with broad marble ribs, flatter than the real ones (d05, e01).
- Al-Ra's mosque, the northern halls, the rooms and the shoe rooms are known inside from the plan only: their finish, heights and some doorways are guesses (grade D), kept plain.
- Not built: the north-western offices, the north-eastern yards, Sahn Fatimah's rooms, cellars and western part, the real streets around, the umbrellas' open position. The upper rooms have no stair and are reached by flying.
- The forward gold block with the wide arch in a07, a08 and n13 is not built on purpose: it is a printed cover of October 2023 on a scaffold.
- On a phone the opening frame does not hold the sun or the moon.

## Frame time
After pass 5 (22 Dec 2026, 2560 × 1600, day, load 30-50, least of 40 frames, two runs): set view 4.6 ms, before the iwan 4.4, tomb chamber 4.6, riwaq 5.1, south court 3.9; start-up 4.5-5.6 s, over budget.

After pass 4 (22 Dec 2026, 2560 × 1600, day, load 60-85, least of 40 frames): set view 4.9 ms, before the iwan 4.6, court 4.9, tomb chamber 5.2, riwaq 5.6, Sahn Fatimah from the air 2.5; the version before it, measured in turn, 4.6 / 4.4 / - / 4.4 / 5.8 / -. Not yet measured on a quiet machine. Earlier numbers:

After pass 3 (22 Dec 2026, 2560 × 1600, day; load average about 9-12, so still not a quiet machine). GPU time, least / median of 40 frames, with draw calls and triangles: set view 4.2 / 4.5 ms (306, 0.69 M); before the iwan 4.6 / 6.3 (308, 1.02 M); court 4.2 / 4.3 (330, 0.84 M); tomb chamber 5.8 / 6.1 (296, 1.26 M); riwaq 5.9 / 8.4 (405, 1.61 M: its floor's mirror image draws the hall twice). The whole frame as the shot tool times it is longer on this machine: 11 ms in the set view, 13-23 ms inside. So the riwaqs are over the 6 ms budget, and the start-up is too: about 3 s against 1.5 s. After pass 2, for comparison: set view 0.65 M triangles, riwaq 1.64 M, tomb chamber 1.39 M. The insides are built after the first frames; from the tomb chamber the city, roofs and outer faces are not drawn, from the riwaqs neither the city nor the roofs.

## History of the place
In 786 the Abbasid caliph Harun al-Rashid built the first structure over the grave of Imam Ali, with a green dome ([English Wikipedia](https://en.wikipedia.org/wiki/Imam_Ali_Shrine)). The caliph al-Mutawakkil flooded the site in 850; the Hamdanid ruler Abu'l-Hayja rebuilt it with a large dome in 923, and the Buyid emir 'Adud al-Dawla enlarged it in 979–980 (same source). A fire destroyed the shrine in 1354, and it was rebuilt around 1358 under the Jalayirids (same source). In 1623 Shah Abbas I began a rebuilding, which his grandson Shah Safi finished in 1632 with a new dome, a larger courtyard and service buildings; the article's infobox gives 1621–1630 (same source). Nader Shah gilded the dome and minarets in 1742 or 1743 (the article gives both), and in 1745 the iwan was rebuilt as a gilded muqarnas of nine tiers (same source). In the 19th century the Ottoman sultan Abdülaziz rebuilt two portals (1863), and Naser al-Din Shah repaired the dome (1886) and gilded the Clock Portal (1888) (same source). The article gives the dome 42 m and the minarets 38 m; the drawings and photos do not bear this out (PLAN.md). The present zarih was set up in 1942 (UNESCO, *Najaf, the Gate of Wisdom*, 2014, p. 95). The gilding of the dome was renewed in 2016 and that of the iwan in December 2026 (NOTES.md). The Sahn Fatimah expansion on the west opened fully in December 2025 (tejaratnews.com, listed in SOURCES.md).

## Files here
- `SOURCES.md`: 103 reference images (93 not from Commons) and other sources. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs imam-ali-shrine`).
- `NOTES.md`: published figures, what was used and why, materials, inscriptions.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the briefs and the log. `reviews/`: one file per review.
- `PARTS.md`: every part and room, what each pass changed, what still differs from which photo.
