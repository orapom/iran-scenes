# «حرم امام رضا (ع)» — Imam Reza Shrine

- **Persian / English:** «حرم امام رضا (ع)» / Imam Reza Shrine  (as in `src/places.js`; city «مشهد» / Mashhad)
- **Province / country:** Razavi Khorasan («خراسان رضوی»), Iran
- **Scene:** `src/scenes/imam-reza-shrine.js`, parts in `src/scenes/imam-reza-shrine/`
- **Live:** https://orapom.github.io/iran-scenes/imam-reza-shrine/
- **State:** built (published since the 19 Dec 2026 rounds; seven passes and two sculta passes committed)

## What it is
The holy shrine of Imam Reza, the eighth Shia Imam, in Mashhad: the largest pilgrimage centre in Iran. The scene shows
its oldest courtyard, the Enghelab (Atiq, "old") courtyard, looking south at the gold iwan with the gold minaret behind
it, the gold dome over the tomb chamber on the left, the two-storey tiled arcades and the golden Saqqakhaneh (the water
pavilion) on the right, over a polished marble floor with small, far-off pilgrims and pigeons.

حرم امام رضا (ع) در مشهد، آرامگاه امام هشتم شیعیان و بزرگ‌ترین زیارتگاه ایران است. این صحنه کهن‌ترین صحن حرم، صحن
انقلاب (عتیق)، را از سوی شمال نشان می‌دهد: ایوان طلا با گلدستهٔ طلا در پشت آن، گنبد طلا بر روی حرم در سمت چپ، رواق‌های
دوطبقهٔ کاشی‌کاری و سقاخانهٔ طلایی در سمت راست، بر کف مرمر صیقلی، با زائرانی کوچک و دور و کبوترها.

## The viewpoint and why
The camera stands on the north side of the courtyard on its axis (x = −1.4 m), eye 1.5 m above the paving, 47 m from
the south arcade face, pitched up 19.5° with a 50° vertical lens (`src/scenes/imam-reza-shrine.js`). This is the
classic view of most photos of the courtyard; the reference for day is `refs/commons/c2.jpg` (from pass 3 on; passes 1-2
used the national travel site's day photo `itto/imam-reza-holy-shrine-mashhad.jpg`), for night `refs/commons/c5.jpg`.
Pass 4 brought the camera in from 57 m and lowered it so the iwan and minaret tower over the viewer ("majesty", review 3).
On a phone (portrait) the camera steps 5.4 m west and 15 m back, turns slightly right and up, with an 86° lens, so the
dome, the iwan with its minaret and the whole Saqqakhaneh fit. Sun and moon sit high on the left beside the dome.
Visitors are kept small, modest, faceless and at least 20 m away; no holy person is depicted; no banners or portraits.

## How it is built
One thing per file (src/lib/README.md): each part exports `meta` and `build(ctx)` and can be seen alone in the part
viewer, `/parts/?part=imam-reza-shrine/<part>`. `src/scenes/imam-reza-shrine.js` only assembles them, in this order,
with the camera, fog, the one shadowed sun (4096² map, drawn once) and the shared lights; `?debug=1` exposes
`window.__irs`. What the parts share (uniforms, the day and night gold environments, gold and marble textures, the
camera and sun direction) is `context.js` (`shared(ctx)`, made once per context).

| Part (`meta.id`) | File | Kind | How |
|---|---|---|---|
| `sky` | `sky.js` | sky | own sky sphere: day gradient, cirrus and cumulus; night navy with amber city glow and ~260 stars |
| `arcades` | `arcades.js` (kit: `arcade.js`, `paint.js`) | building | two-storey tiled bays (4.5 m pitch) with real niche holes; one canvas-painted tile sheet with relief normal map and per-tile glaze; black stone piers of the wide bays; flat roofs; the right-hand passage |
| `sill-plants` | `sill-plants.js` | plant | three glazed pots to an upper niche, leafy clumps, lit by the niche lamps at night |
| `tomb-window` | `tomb-window.js` | building-part | the steel-lattice window bay under the dome, green-lit at night |
| `portal` | `portal.js` (kit: `iwan-kit.js`, `sculta/`) | building-part | the 15.6 × 21.4 m pishtaq: painted bands, Maryam and Ya-Sin panels, dado, sculta mouldings, cresting, gilded rope round the opening |
| `iwan` | `iwan.js` (kit: `iwan-kit.js`, `sculta/`) | building-part | the gold hall: walls, sculta vault, ribs and muqarnas hood, back wall with door, lattice and niches, step |
| `lamps` | `lamps.js` | prop | the ring chandelier, the row of lamps at the springing, the glow (night) |
| `dome` | `dome.js` (kit: `domes.js`) | building-part | lathes with UVs in metres: drum, cartouches, girdle with its verified opening words, bulb, ledges, finial with its lamp, flag, base |
| `lantern` | `lantern.js` | building-part | the white octagonal lantern on its grey cupola in front of the drum |
| `minaret` | `minaret.js` | building-part | pendant corbel, gilded parapet, lattice gallery, brim, six-ball finial, lamp strings |
| `far-domes` | `far-domes.js` | building-part | the far-left dome with its round lantern, the turquoise dome far behind |
| `roof-rooms` | `roof-rooms.js` | building-part | roof rooms and stair heads over the parapets, windows lit at night |
| `floodlights` | `floodlights.js` | prop | the floodlights on the parapets and at the drum's foot (night) |
| `saqqakhaneh` | `saqqa.js` | building | octagonal pavilion: arches, tile panels, gilded relief zone, zigzag frieze, flared eaves, eight-gore dome, tank and taps, railing, red lanterns, green plaque |
| `carpets` | `carpets.js` | prop | five prayer-rug runners before the iwan |
| `visitors` | `visitors.js` → `src/lib/people.js` | person | the scene's own layout (crowd before the iwan, walkers, groups round the Saqqakhaneh, sitters and a prayer row on the carpets; ≥ 20 m away), the library's people; warm night fill (`setFill`) |
| `pigeons` | `pigeons.js` → `src/lib/birds.js` | animal | rock pigeons: a flock circling between dome and minaret, perched on the coping, the iwan top and the Saqqakhaneh cornice, a few on the paving (the shared flock is sent under the paving) |
| `floor` | `floor.js` | terrain | planar reflection at 0.34 resolution blended into lit marble (patchy by day, strong at night) |
| `gold-plate` | `gold-plate.js` (`gold.js`, `tex.js`) | material | the dome's gilded plates as a material on its own |

Helpers, not parts: `gold.js` (the two prefiltered environments and `goldMaterial`), `tex.js` (data textures: marble
9.6 m repeat, gold plates, worn gilding, noise; no image files), `paint.js` (canvas painting in metres), `texts.js` and
`fonts.js` (only verified texts, see NOTES.md; Amiri Bold and Reem Kufi Bold, SIL OFL 1.1, subset and embedded).

## Day and night
Day: a clear Mashhad sky, deep blue overhead and milky at the horizon; the north-facing front in soft shade, the gold
mirroring sky and courtyard. Night (from the night photos c5, a photo site's night gallery and the travel site's night photos):
navy sky with an amber city glow, gold floodlit per plate and facet and fading upward, floodlight pools per arcade bay,
bays glowing warm, pink-red or white, lamp strings on the minaret, lamps along the parapets, red lanterns round the
Saqqakhaneh, and the polished marble reflecting it all.

## Eras
`today` only. No explore mode.

## Known gaps
From the last review (`reviews/2026-12-20-codex-codex.md`, not yet worked on) and the pass 7 log:
- Dome crown reads as a rounded cap; photos show a distinct apex and a taller exposed drum (ours 0.22 D below the
  girdle, c2 0.32 D). Its bands and cartouches carry text that is not published, so they stay plain.
- Iwan back wall: c2 shows a patterned frieze, a larger upper niche, deeper side niches and finer gilded relief.
- Saqqakhaneh at night is a flatter orange than c5's darker reflective gold; its basin and eaves relief are simpler.
- Arcades: niche hoods read grey-blue in shade (white in c2); tiles are stamped repeats within each bay.
- Crowd along the facade reads as a thin line of similar upright figures; people are still simple.
- Night paving reflects too complete an image (c5 shows broken patches), most of all on the phone.
- Phone framing: much of the top is sky.
- The arcade roofline sits ~5% higher in frame than in c2 (lower, upward-looking camera; heights match).
- Code loose ends: `arcade.js` still paints calligraphy-like strokes (`frieze`) in a band of the wide bays beside the
  iwan, against the rule that unverified bands stay plain; stale header comments in `texts.js`, `paint.js`, `domes.js`,
  `saqqa.js`; the pass 6 log gives the dome point at 35.0 m, the code at 34.15 m.

## Frame time
Measured with `?debug=1` (machine not named in the logs):
- Pass 5 (20 Dec, last quiet run): 2560×1600 at DPR 2 day 5.3-5.9 ms, night 6.5-6.6 ms; phone 375×812 at DPR 2 day
  5.3, night 5.3 ms; 1280×800 DPR 1 day 5.0 ms; 1920×1080 night 5.1 ms. Start-up 1.0-1.06 s.
- Pass 7 (20 Dec, machine busy, 120-frame runs): 2560×1600 DPR 2 day 6.0 / 7.1 / 10.4 ms, night 6.7 / 9.3 / 10.6 ms,
  no difference from the build before it above the noise. Start-up 1.35-1.5 s.
- Triangles (after sculta pass 2): desktop day 195,704, night 208,694; draw calls 67 / 70.

- Parts split (22 Dec, machine busy with other workers, 60-frame runs, 2560×1600 DPR 2, the old and new builds
  measured side by side): day median 10-13 ms both, minimum 8.0 ms both; night minimum 8.0-8.3 → 8.7-8.9 ms (the
  library people's near figures). Triangles day 288,200 → 206,602, night 287,238 → 192,405; draw calls 83 → 76 / 72;
  phone 361,297 → 251,448 triangles, 119 → 112 calls. Build ~1.5 s, unchanged.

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
