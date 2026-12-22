# «دشت نرگس» — Narcissus Plain

- **Persian / English:** «دشت نرگس» / Narcissus Plain (as in `src/places.js`)
- **Province / country:** Fars («فارس»), Kazerun county («کازرون»), Iran
- **Scene:** `src/scenes/narges-plain.js`, parts in `src/scenes/narges-plain/`
- **Live:** https://orapom.github.io/iran-scenes/narges-plain/
- **State:** built (three passes, 16–20 Dec 2026); a second outside review is not yet acted on

## What it is
The wild, rain-fed narcissus field (*Narcissus tazetta*) of Jereh, in the Jereh-o-Baladeh district of Kazerun county,
about 50–55 km south-east of Kazerun. Each winter, from late December to early February, the field flowers white and
gold among konar trees (*Ziziphus spina-christi*) under the folded limestone ridges of the southern Zagros. A
narcissus festival is held there every year.

نرگس‌زار طبیعی و دیم جره در بخش جره و بالاده شهرستان کازرون، در حدود ۵۰ تا ۵۵ کیلومتری جنوب‌شرقی کازرون. هر زمستان، از
دی تا نیمه بهمن، دشت میان درختان کنار و زیر تاقدیس‌های آهکی زاگرس جنوبی از گل‌های سفید و زرد نرگس پر می‌شود. هر سال جشنواره
گل نرگس در نرگس‌زار جره برگزار می‌شود.

## The viewpoint and why
Low among the flowers: eye 0.62 m above the ground at the origin, looking toward −z, pitched down 4.6°, fov 44°. The
nearest clusters are large and sharp; the field runs back to loose groups of konar trees with red-brown scrub under
them, a low tan stony rise, and two grey limestone ridges closing the valley. The view follows the classic low photo
across dense flowers to the konar band in the 2018 research article on the field (its fig. 5, `refs/pdf/p-004.jpg`),
with the stony rise from its fig. 3 (`p-002`) and konar forms from `k084`. The camera is lower than that photo
(~1.2 m) because the brief asked for a camera in the flowers. The Jereh field was chosen over the cultivated fields
near Kazerun town because it is the natural field the photos and the article document.

## How it is built
| Part | File(s) | How |
|---|---|---|
| scene, camera, light | `src/scenes/narges-plain.js` | camera, konar tree list by azimuth and distance (groups, gaps, single bushes, back woodland), ridges, sun/moon, haze, day/night colours; tones down the engine's glare sprites |
| shared shading, wind | `src/scenes/narges-plain/shade.js` | uniforms (time, night, haze, sun), one gust field bending every plant, aerial haze, light through petals and leaves |
| noise | `src/scenes/narges-plain/noise.js` | seeded simplex noise, fractal and ridged sums |
| ground, field maps, ridges | `src/scenes/narges-plain/land.js` | polar ground mesh with a baked 4 m soil tile; "cover" (leaves) and "bloom" maps of the field; the tan stony rise; ridges miniaturised to 560–990 m at their real angular height |
| one flower | `src/scenes/narges-plain/flowerGeo.js` | a true-size 'shahla' flower: six folded, twisted tepals, crinkled golden cup, anthers, tube and ovary; bud, fading flower, far "star" LOD |
| the field | `src/scenes/narges-plain/narcissus.js` | bulb clumps (strap leaves, ribbed scape, spathe, umbels of 2–9 flowers) at four levels of detail; grass and weed rosettes near the camera |
| konar trees, scrub | `src/scenes/narges-plain/trees.js` | every tree different: real wood geometry, foliage as crossed cards of drawn twigs and small leaves; scrub band; single bushes |
| night mist | `src/scenes/narges-plain/mist.js` | soft camera-facing noise sheets, night only |

No imported models or photos; every texture is drawn at start-up.

## Day and night
Day: a low late-January sun ahead-left, in frame, so the petals glow from behind. Night: the moon in the same place;
moonlit petals bright and slightly warm white, cups faintly golden, a moon rim on near leaves, far flower cards dimmed,
thin ground-mist banks, the engine's star sky. No night photo of the field was found (searched in Persian), so the
night is built from moonlight alone, with a dusk close-up (`k019`) as the nearest reference.

## Eras
`today` only (a natural place).

## Known gaps
From the end of the refine round (20 Dec 2026): near flowers face the camera more evenly than in `p-004`; konar crowns
a little dense and evenly olive; scrub band still fairly continuous on the right; far band at the field edge brighter
than in the photo; at night the trees merge into one dark mass. Standing: the light is back-lit where `p-004` is
front-lit; no double 'porpar' flowers; no real night reference.
The outside review of 20 Dec (`reviews/2026-12-20-codex-codex.md`, realism 6/10, accuracy 5/10) is not yet checked:
the field reads as a continuous carpet; trees form a screen in the middle; closest flowers look stamped; background
terrain too smooth; foreground leaves like plastic ribbons on the phone; night phone frame loses depth.

## Frame time
Refine round, 20 Dec 2026 (build log `briefs/2026-12-20-progress.md`, headless, 2560×1600, 30 frames, on the worker's
machine, not the M3 Pro target): day 8.31 ms, night 8.72 ms; phone 375×812 day 4.68 ms, night 5.00 ms. Start-up
0.58–0.60 s. Over the ~6 ms budget on that machine.

## History of the place
The narcissus fields of Kazerun lie mainly in the historic Jereh area, about 50 km south-east of the city, and are
described as the largest natural narcissus stands in West Asia
([Persian Wikipedia](https://fa.wikipedia.org/wiki/نرگس‌زار_کازرون)). The wild Jereh community of *Narcissus tazetta*
covers about 29.5 ha, 50–55 km south-east of Kazerun, and was described in a 2018 article in the journal Iran Nature
(vol. 3 no. 5) as one of the most beautiful and unique stands of the species in Iran
([abstract](https://irannature.areeo.ac.ir/article_117770.html?lang=en)). The flowers are picked in the winter months
of Dey and Bahman; Persian Wikipedia gives more than 180 million stems a year, and it names the shahla, sheshpar, porpar,
hezarpar and shipuri forms, shahla the most popular. A narcissus festival is held every Bahman at the Jereh field
([Persian Wikipedia](https://fa.wikipedia.org/wiki/نرگس‌زار_کازرون)). In February 2022 the organic narcissus gardens of
the Jereh, Baladeh and Bolbolak rural districts of Kazerun county were registered together on Iran's national heritage
list ([Tehran Times, 16 Feb 2022](https://www.tehrantimes.com/news/470204)). In Persian poetry the narcissus stands for
the eye of the beloved (same source).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs narges-plain`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
- Longer write-up of the scene: `docs/scenes/narges-plain.md`.
