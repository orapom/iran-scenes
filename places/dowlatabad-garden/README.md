# «باغ دولت‌آباد» — Dowlatabad Garden

- **Persian / English:** «باغ دولت‌آباد» / Dowlatabad Garden (as in `src/places.js`); city and county «یزد» / Yazd
- **Province / country:** «یزد» / Yazd, Iran
- **Scene:** `src/scenes/dowlatabad-garden.js`, parts in `src/scenes/dowlatabad-garden/`
- **Live:** https://orapom.github.io/iran-scenes/dowlatabad-garden/
- **State:** built (one pass, commit faad25e, 15 Dec 2026); the refine round after the 16 Dec review is still to do

## What it is
A Persian garden in Yazd, laid out in the mid-18th century by the city's governor. Its octagonal summer pavilion
(the hashti) carries a mud-brick windcatcher 33.8 m high, given as the tallest in the world, and looks down a long
narrow pool lined with pines and cypresses. It is one of the gardens in UNESCO's World Heritage property "The Persian
Garden". The scene shows the classic view along the pool to the pavilion and its tower, by day and by night.

باغ دولت‌آباد باغی ایرانی در شهر یزد است که در میانهٔ سدهٔ هجدهم میلادی به دست حاکم یزد ساخته شد. عمارت هشت‌ضلعی
تابستانی آن (هشتی) بادگیری خشتی به بلندی ۳۳٫۸ متر دارد که بلندترین بادگیر جهان شمرده می‌شود و رو به حوضی بلند و باریک
میان کاج‌ها و سروها است. این باغ یکی از باغ‌های پروندهٔ جهانی «باغ ایرانی» در یونسکو است. صحنه نمای آشنای باغ را از کنار
حوض به سوی عمارت و بادگیر، در روز و شب، نشان می‌دهد.

## The viewpoint and why
The camera stands at eye height (1.65 m) at the near end of the pool, on its axis, about 56 m from the pavilion's front
face, looking north along the water to the hashti and the windcatcher rising from its roof (vertical fov 46°). Most
photos of the garden are taken from here: by day w01 (also cropped as x01 in the old work folder), c37, c36, c21, c27,
w02, w11; by night w47 and w46. The camera was first at ~46 m; it was moved back 10 m and the lens narrowed from 52° to
46° so that the tower's height above the roof against the roof height came to ~1.85, near the 1.93 measured on w01.
The back half of the pavilion and the garden behind it are never seen from here and are only blocked in.

## How it is built
Everything is procedural: geometry in code and canvas/data textures; no image files are loaded.

| Part | File(s) | How |
|---|---|---|
| camera, sun, light, haze, mirror set-up, day/night colours | `src/scenes/dowlatabad-garden.js` | camera and on-screen sun position (desktop and phone), FogExp2, one shadow-casting directional light with a 4096² map drawn once, the flock box, `applyColors` for the day/night blend; `?debug=1` exposes `window.__dowlat` |
| pavilion (hashti) | `src/scenes/dowlatabad-garden/pavilion.js` | each face of the octagon extruded with holes in its own frame; recesses as inward tubes; pointed arches from a two-centred arch helper; baked vertex AO and a night-glow attribute; lattice balustrades as alpha-tested planes; the orsi as one plane with colour and glow maps; low arcaded wings; perimeter walls |
| windcatcher | `src/scenes/dowlatabad-garden/pavilion.js` (`tower()`) | octagonal shaft, ring moulding, vent stage with two slots per face and blades seen inside, crown band of niches, stepped cornice, corner piers, lattice half-dome (lathe), wooden poles as one InstancedMesh |
| kahgel walls and night lighting | `src/scenes/dowlatabad-garden/pavilion.js` (`kahgelMaterial`, `litPatch`) | standard material patched in `onBeforeCompile`: stains, rain runs, damp foot band; at night floodlight fans from the piers, lit porches, tower washed pink-violet to blue-violet |
| pool, walks, kerbs, fountains, benches, lamps | `src/scenes/dowlatabad-garden/garden.js` | pool size (`POOL`), stone walks and forecourt, soil with tufts and needles, coping and fountain heads, instanced jets with animated drops and foam, instanced benches and lamp posts, ground lights, night glow sprites and light pools; `plants()` places every plant with a fixed seed |
| water | `src/scenes/dowlatabad-garden/water.js` | planar mirror (`Reflector`) at 0.36 of screen resolution; ripples, rings round each fountain, Fresnel mix with a plastered floor seen through clear water, caustics by day, sun glint, haze |
| textures | `src/scenes/dowlatabad-garden/tex.js` | kahgel (trowel strokes, repairs, straw, cracks, normal map), noise sheet, pale stone paving, balustrade lattice, the orsi fan and sashes (colour and glow), limestone ashlar |
| trees and shrubs | `src/scenes/dowlatabad-garden/trees.js` | Eldar pines, Italian and Arizona cypresses, broadleaf trees and bushes as card-cluster crowns with drawn textures and a wind shader; one instanced draw each for wood, leaves and needles |

## Day and night
Day: a clear Yazd morning; the sun high on the right in open sky between the tower and the right-hand pines; the front
and right chamfer lit, the left chamfer in shade (as in c27). Night (from w46/w47): the pavilion floodlit warm gold from
the foot of its piers, the orsi glowing red, blue, amber and green, the tower washed blue-violet (pinker at its foot),
lanterns and ground lights along the walks, all of it doubled in the still pool. Shrubs, broadleaf trees, sprites and
drops are left out of the mirror for cost.

## Eras
`today` only. The garden stands complete today; no reconstruction era.

## Known gaps
From the build log (15 Dec 2026) and the review of 16 Dec 2026 (`reviews/2026-12-16-codex-codex.md`; points 1–3
confirmed against c34, c37 and w04):
- The orsi reads as a flat-topped rainbow fan; the real window has a pointed arch, heavy timber divisions and fine star
  lattice, with rosettes when lit. The night glass is too saturated.
- The pavilion looks narrow under the tower; the real front has broad angled wings, deep vaulted bays, pale trim and
  fine railings. The low wings and side buildings are plain arcades.
- The windcatcher slots read as smooth strips; the real ones are deep brick channels with crosspieces, lobed openings
  and a stepped cornice.
- Not yet checked against photos: near trees with smooth trunks and repeated crowns, hedges not continuous along the
  approach; side openings flatten to amber patches at night and lit trunks and lamp reflections are missing; jets merge
  into a dotted line and the stone heads and golden pool bed are missing; a shallow stone basin under the orsi at the
  head of the pool (c34) is missing.
- The sky is a deeper blue than the pale dusty Yazd sky. Pine needle pads look card-like close up. No visitors or sign
  board.
- The night frame is over the ~6 ms budget.
- `SOURCES.md` has no page or image URL for any of the 81 photos (the mapping was not recorded).

## Frame time
Measured, 2560×1600, 40-frame average, 15 Dec 2026 (build log in `briefs/`): day 5.5–6.2 ms, night 7.0–8.3 ms; phone
~4.2–4.8 ms; scene ready ~0.75 s after navigation (build 214 ms). The review run of 16 Dec 2026 (2560×1600 desktop,
750×1624 phone) recorded day 6.88 ms, night 7.93 ms, phone 7.33 ms day / 5.22 ms night, start-up 720–734 ms (from
`docs/scenes/dowlatabad-garden.md`). The machine is the one the build logs were made on; its model is not recorded.

## History of the place
The garden was laid out by Mohammad Taqi Khan Bafqi, who governed Yazd after the death of Nader Shah; the English
Wikipedia gives 1747, and `src/places.js` about 1160 AH ([Wikipedia](https://en.wikipedia.org/wiki/Dowlatabad_Garden)).
The Persian Wikipedia gives 1125 AH instead, so the founding year is not settled
([ویکی‌پدیا](https://fa.wikipedia.org/wiki/%D8%A8%D8%A7%D8%BA_%D8%AF%D9%88%D9%84%D8%AA%E2%80%8C%D8%A2%D8%A8%D8%A7%D8%AF)).
Water came by a qanat about 65 km long from Mehriz. The garden had an inner part (the hashti or summer building, the
harem and other private buildings) and an outer part for government business (forecourt and gateway, the Mirror Hall,
bazaars, a public cistern); the Persian Wikipedia gives its area as about 70,000 m². It fell into ruin after its founder's
death in 1793; it was repaired in 1811 by the Qajar prince-governor of Yazd, Mohammad Vali Mirza, and again later; the
last major repair, between 1975 and 1983, restored the half-collapsed windcatcher. Of the six towers of its walls only
one remains, and the qanat no longer feeds it: a well now waters the garden. It was put on Iran's national heritage list
as no. 774 in 1968 (23 Esfand 1346), inscribed by UNESCO in 2011 as part of "The Persian Garden" (ref. 1372-007), and
lies within the Historic City of Yazd, inscribed in 2017 ([Wikipedia](https://en.wikipedia.org/wiki/Dowlatabad_Garden);
[UNESCO](https://whc.unesco.org/en/list/1372/)). Commons category:
[Dowlatabad Garden](https://commons.wikimedia.org/wiki/Category:Dowlatabad_Garden).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs dowlatabad-garden`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
