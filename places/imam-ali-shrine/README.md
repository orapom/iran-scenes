# «حرم امام علی (ع)» — Imam Ali Shrine

- **Persian / English:** «حرم امام علی (ع)» / Imam Ali Shrine (as in `src/places.js`); city «نجف» / Najaf
- **Province / country:** outside Iran: Najaf, Iraq (`IQ` in `src/places.js`)
- **Scene:** `src/scenes/imam-ali-shrine.js`, parts in `src/scenes/imam-ali-shrine/`; shared code in `src/lib/shrine/`
- **Live:** not yet (will be https://orapom.github.io/iran-scenes/imam-ali-shrine/)
- **State:** stage 1 built (22 Dec 2026): the courtyard and the shrine in it, outside and inside, walkable. `built` is
  not set in `src/places.js`.

## What it is
The shrine of Imam Ali in Najaf is one of the holiest places of Shia Islam and a major pilgrimage site for Iranians. The present building is the Safavid rebuilding begun under Shah Abbas I and finished under Shah Safi (about 1632); Nader Shah had the dome and minarets gilded. It is on the map for these ties to Iran.

حرم امام علی در نجف از مقدس‌ترین مکان‌های شیعیان و از مهم‌ترین زیارتگاه‌های ایرانیان است. بنای کنونی بازسازی دوره صفوی است که در زمان شاه عباس یکم آغاز شد و در زمان شاه صفی (حدود ۱۶۳۲ میلادی) به پایان رسید؛ نادرشاه گنبد و مناره‌ها را طلاکاری کرد. این مکان به سبب همین پیوندها با ایران بر نقشه آمده است.

## The viewpoint and why
The classic raised view, dead on the axis from the clock tower's side (photo a08): the gold iwan between the two gold minarets, the dome behind, the courts on either side. Camera (50.5, 19, 0), looking at (0, 12.2, 0), 60°. On a phone the frame is too narrow for both minarets from there, so it opens from the north-east corner of the roofs (a07, n13).

From there one can walk or fly («گردش»): the three courts, the rooms, the platform, the gold iwan, the riwaqs and the tomb chamber.

## How it is built
The plan, the 33 graded measurements and how the heights were settled: `src/scenes/imam-ali-shrine/PLAN.md`. All files below are in `src/scenes/imam-ali-shrine/`.

| Part | File(s) | How |
|---|---|---|
| plan, materials | `plan.js`, `entries.js`, `context.js`, `arcade-sheet.js`, `interior-sheet.js` | every size in one place; painted tile sheets, stone, carpets in code |
| courtyard floor, platform | `court.js` | marble, carpets, the platform's wall and railing |
| two-storey arcades, 45 rooms | `arcade.js` (one bay), `arcades.js` | bays laid out along four sides, merged by material |
| great iwans and gates | `gates.js` | portals with hoods; Tusi, Muslim and Faraj are bays of the arcade |
| clock tower | `clock.js` | code |
| the shrine's faces and roof | `block.js` | blind arched panels, great side iwans, kiosks |
| side halls | `side-halls.js` | tiled halls with the steps to the platform |
| al-Ra's mosque | `mosque.js` | mass and roof only |
| gold iwan and front | `front.js`, `sculta/` | plates in the shader; the nine-tier hood modelled in sculta (`sculta/gen-hood.mjs`) |
| minarets, dome | `minaret.js`, `dome.js` | lathes from measured profiles |
| riwaqs | `riwaq.js` | marble, mirror mosaic, star vaults |
| tomb chamber | `rawda.js` | recesses, squinches, drum, inner dome |
| zarih, chandeliers | `zarih.js`, `chandelier.js` | instanced knobs, mouldings run round the box |
| umbrellas, floodlights, pilgrims, pigeons, city | `umbrellas.js`, `lamps.js`, `visitors.js`, `pigeons.js`, `city.js` | instancing; people and birds from `src/lib/` |
| map | `sitemap.js` | 169 areas on three floors, 120 of them built |

`parts.js` is the registry (`/imam-ali-shrine/?part=zarih`). Debug views: `?debug=1&alicam=x,y,z,lookx,looky,lookz,fov`.

## Day and night
By day the sun of Najaf with shadows over the court. By night warm floodlight on the gold, white light strips round the arches, green galleries and clock faces, lamps along the copings (a08, n01, n03, n13). The rooms inside keep their own light at every hour. The red lighting of mourning days, banners and flags are not shown.

## Eras
`today` only.

## Known gaps
- Not built: the upper rooms, al-Ra's mosque inside (24 columns), the halls between the inner and outer walls, the outer faces of the gates, Sahn Fatimah (only a front wall and a mass), the real streets around.
- Every inscription band carries scrolls: no text is confirmed word for word yet, though in reality the bands are what the eye sees first on the tile.
- The tile patterns are one painter's scrolls and stars, not each panel's own design; the gold plates have no chased pattern.
- The hood's cells have no ribs inside their scoops (a13), and the flanks of its lower tiers are plain.
- Four of the 45 rooms are shut behind their wooden screens; the others can be entered but are bare except for a carpet; the side halls' inside is a guess.
- Mirror mosaic is a shader on flat walls: no raised muqarnas of mirror (e01) yet.
- The open position of the umbrellas is not made.
- The map cannot be opened until this scene is built with `src/lib/sitemap/` (on origin/main, not in this working tree); the data passes the library's `check()`.
- On a phone the opening frame does not hold the sun or the moon.

## Frame time
Not settled: every run was on a shared machine under heavy load (load average 23-56), so the numbers swing. At 2560 × 1600, lower quartile of 40 frames, two runs an hour's work apart: set view 10.4 and 10.8 ms by day, 6.5 and 11.7 by night; court 7.8 / 13.0 day; riwaq 6.6 / 10.3; tomb chamber 8.1 / 14.7; from the air 5.7 / 7.4. All are over the 6 ms budget except one; measure again on a quiet machine before judging. The set view draws 270 calls and 0.43 M triangles, the heaviest view 0.82 M. Scene build 1.2-2.0 s, over the 1.5 s start-up budget in some runs.

## History of the place
In 786 the Abbasid caliph Harun al-Rashid built the first structure over the grave of Imam Ali, with a green dome ([English Wikipedia](https://en.wikipedia.org/wiki/Imam_Ali_Shrine)). The caliph al-Mutawakkil flooded the site in 850; the Hamdanid ruler Abu'l-Hayja rebuilt it with a large dome in 923, and the Buyid emir 'Adud al-Dawla enlarged it in 979–980 (same source). A fire destroyed the shrine in 1354, and it was rebuilt around 1358 under the Jalayirids (same source). In 1623 Shah Abbas I began a rebuilding, which his grandson Shah Safi finished in 1632 with a new dome, a larger courtyard and service buildings; the article's infobox gives 1621–1630 (same source). Nader Shah gilded the dome and minarets in 1742 or 1743 (the article gives both), and in 1745 the iwan was rebuilt as a gilded muqarnas of nine tiers (same source). In the 19th century the Ottoman sultan Abdülaziz rebuilt two portals (1863), and Naser al-Din Shah repaired the dome (1886) and gilded the Clock Portal (1888) (same source). The article gives the dome 42 m and the minarets 38 m; the drawings and photos do not bear this out (PLAN.md). The present zarih was set up in 1942 (UNESCO, *Najaf, the Gate of Wisdom*, 2014, p. 95). The gilding of the dome was renewed in 2016 and that of the iwan in December 2026 (NOTES.md). The Sahn Fatimah expansion on the west opened fully in December 2025 (tejaratnews.com, listed in SOURCES.md).

## Files here
- `SOURCES.md`: 103 reference images (93 not from Commons) and other sources. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs imam-ali-shrine`).
- `NOTES.md`: published figures, what was used and why, materials, inscriptions.
- `CHANGELOG.md`: one entry per round of work. `briefs/`: the briefs and the log. `reviews/`: none yet.
