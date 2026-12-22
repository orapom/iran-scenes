# Notes: measured facts and proportions

Each fact with its source. Inscriptions: none are modelled. Scene values marked "modelled" were fitted to the photos,
not surveyed (low to medium confidence).

| Fact | Value | Source |
|---|---|---|
| Location | 35.2525 N, 46.261 E | `src/places.js`; https://en.wikipedia.org/wiki/Uraman_Takht , OSM residential way 215306702 |
| Elevation | ~1500 m | https://fa.wikipedia.org/wiki/اورامان_تخت (infobox) |
| Population | 2,754 (2006), 2,761 (2011), 3,176 (2016) | https://en.wikipedia.org/wiki/Uraman_Takht |
| Building method | stone, mostly dry-laid, stepped | https://fa.wikipedia.org/wiki/اورامان_تخت |
| Age | living village; Hawrami in the region since about 3000 BC; no source dates the village | https://whc.unesco.org/en/list/1647 ; `src/places.js` |
| World Heritage | Cultural Landscape of Hawraman/Uramanat, inscribed 27 July 2021 (44th session), ref. 1647 | https://whc.unesco.org/en/list/1647 ; https://en.wikipedia.org/wiki/Cultural_Landscape_of_Uramanat |
| Tiers of houses | "some thirty" (modelled as 30 rows) | task brief 2026-12-15; `src/scenes/uraman-takht.js` (`ROWS`) |
| Row spacing | 8.6 m back, 5.0 m up (modelled) | `src/scenes/uraman-takht.js` (`DZ`, `DY`) |
| House count | ~900 in the first version (modelled) | build log 2026-12-15 |
| House width / depth / storey | 5–14 m (18 % 5–6.5, 57 % 6.5–9.5, 25 % 9.5–14) / 6.4–7.8 m / 2.7–3.1 m (modelled) | `src/scenes/uraman-takht.js`; `docs/scenes/uraman-takht.md` §4 |
| Windows / doors | windows ~1.35–1.65 m tall, 0.85–1.3 m wide; doors 1.0 × 2.05 m (modelled) | `src/scenes/uraman-takht.js` |
| Classic day frame layout | village fills right 2/3; upper edge from (380, 330) to (1200, 150); crag peak at x 690, y 75; far ridges skyline y 90–210 (in a 1200×760 photo) | build log 2026-12-15: measured from photo `refs/itto_064.jpg` |
| Stone colour | sunlit ~#a99d88, shade ~#6f665a | build log 2026-12-15: sampled from `refs/itto_064.jpg` |
| Window frame colours | blue #3d8fd8, green #5cb88a, turquoise | build log 2026-12-15: sampled from `refs/itto_064.jpg` |
| Dry grass / crag / far ridges | #c8ad78 / #b8ad9c / #b5a898 | build log 2026-12-15: sampled from `refs/itto_064.jpg` |
| Night look | blue hour; warm sodium street lamps and white/cool windows; snow on far peaks; crag dark against the sky | build log 2026-12-15: from photo `refs/itto_044.jpg` |
| Night mix in the scene | 55 % of windows lit, 78 % of lamps sodium (modelled) | `src/scenes/uraman-takht.js`; `docs/scenes/uraman-takht.md` §4 |
| Camera | fov 44°; wide screens 24° right of the contours, 4° down; tall screens 36° right, 1° up | `src/scenes/uraman-takht.js`; `docs/scenes/uraman-takht.md` §1 |
