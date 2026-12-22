# Notes: measured facts and proportions

Each fact with its source. Layout comes from the two excavation site plans among the refs (`fl/3504168338`,
`fl/4374827871`, see "Other sources" in SOURCES.md) as noted in `src/scenes/takht-e-soleyman/geo.js`: fairly sure for
layout, approximate for sizes. "Code" means the value in `src/scenes/takht-e-soleyman.js` or its parts. No inscriptions
are modelled.

| Fact | Value | Source |
|---|---|---|
| Map point | 36.6043, 47.235 | `src/places.js` |
| Age | from about 450 AD (approx.), era Sasanian; Ilkhanid palace in the 1270s | `src/places.js` |
| Lake | ~80 m east-west × ~100 m north-south (semi-axes 40 and 50 m), tipped 0.26 rad to NNE | site plans; code (`geo.js`) |
| Lake depth | ~60 m | code comment; source not recorded |
| Ring wall | oval ~310 × 400 m (semi-axes 152 and 198 m), centre ~20 m west and ~50 m north of the lake; 38 round towers, drum radius 3.6–4.0 m | site plans; code (wall heights 0.5–6.8 m are modelled, not measured) |
| Platform | ~20 m above the valley; plateau about 2200 m above sea level | code comment; source not recorded |
| Zendan-e Soleyman | ~100 m above the plain (model 104 m), 2.4 km WNW; base radius 170 m, top 40 m, crater ~65 m across | code (estimate); https://en.wikipedia.org/wiki/Takht-e_Soleyman gives the crater as about 100 m deep |
| Iwan position | front middle ~19 m behind the shore (site −58, −27) | build log 2026-12-15 pass 1, after comparing with fl/6330882153 |
| Iwan masses | north pier 6.4 × 16.2 × 7 m (top ~16.4 m); south block 7.2 × 11.6 × 7.2 m; rear wall 12.6 m long, 6.6 m high | code; the ~16 m height is from the photo's proportions, not a survey |
| Iwan proportions on the best day photo | far shore 57 % from the top; right pier w:h 1:2 (60 × 123 px); left block 60 × 93 px; colonnade stubs ~1/6 of pier height; Zendan cone 100 × 35 px | build log 2026-12-15 pass 1: measured from photo fl/6330882153 |
| Scaffold | 8 bays of 2.4 m, 2 m lifts, 16.4 m high for two bays then stepping down 1.75 m a bay to 4.2 m; tubes Ø 0.1 m; steel `#b9bcbd` | code, from photo fl/6330882153; the review's close-up 3578613801 shows it denser |
| Portico runs | ~5.5 m back from the water on the west and north shores; 1.8–11 m long, 0.3–3 m high, gaps 0.7–6 m | code; build log 2026-12-15 pass 2 |
| Compound | south front at z −70; gallery piers 4.6–7.9 m; fire temple shelter 26 × 22 × 6.2 m, roof 29 × 25 m; Anahita temple walls up to 8.5 m | code (estimate) |
| Brick facing | 24 × 6 cm faces | code (`textures.js`) |
| Colours | lake deep blue to teal; travertine rim pale grey-beige (brown and khaki where trodden); ruins buff-ochre rubble; hills dry khaki-gold, green low; day haze `#bfcfdf` | build log 2026-12-15 pass 1, from fl/6330882153 |
| Foreground | grass tufts 0.1–0.26 m; stones mostly 2–10 cm; crust ridge 0.3–0.45 m | code; build log 2026-12-15 pass 2 |
| Night lamps | warm ground uplights; only those on the Anahita temple ruins confirmed | photo fl/3395468508; other positions guessed |
| Camera | site (30, 61) → (−60, −38), eye 1.65 m, fov 36° (phone 44°) | code; classic view of fl/6330882153 |
