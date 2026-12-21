# Notes: measured facts and proportions

Each fact with its source. No inscriptions are drawn in the scene (the memorial's boards stay plain).

Scene frame: origin = the lookout's ground, x east, z south, y up (metres). Satellite pixels of the z17 mosaic used for
measuring (`sat17`, 0.975 m/px at this latitude) map to the scene as x = (px − 425) × 0.975, z = (py − 820) × 0.975.

| Fact | Value | Source |
|---|---|---|
| Lookout (camera) | 35.26983 N, 59.18516 E, ground 1482–1483 m | resected from the classic telephoto photos (`day-classic-memorial-tele.jpg`, `day-classic-wide-isna.jpg`: memorial, pavilion and road bend line up) on Esri World Imagery z17; height from SRTM (Terrarium tiles). Checked on a second map: OpenStreetMap (the park road and the memorial node fall where the imagery shows them) |
| Memorial (the gold-domed kiosk) | 35.27105 N, 59.18867 E; ground ~1430 m (SRTM), terrace ~8 m above that | OSM node of the memorial, looked at only; imagery; SRTM. The knoll is too small for SRTM's 30 m cells: its 8 m comes from the photos (two walled steps of roughly 1.5–2.5 m and the banks between) |
| Memorial from the lookout | 360 m, bearing ~68°, ~52 m below the eye | the two points above |
| Map pin of the park (correction) | about 35.270 N, 59.186 E | the lookout and memorial above; `src/places.js` has 35.235, 59.26, about 5 km off (to the SE, in the city's south-east). Not edited here (another session's file) |
| Hiker-statue square at the park's foot | 35.27605 N, 59.19164 E | imagery + OSM (looked at) |
| Terrace (upper oval) | ~50 × 30 m, long axis turned ~26° from east | measured on sat17 |
| Lower wall ring | ~1.4 × the terrace's size; banks to ~1.75× | sat17 + the classic photo (`day-classic-memorial-tele.jpg`) |
| Kiosk | 8 piers on a circle of r 3.7 m (≈7.4 m across), pointed ogee arches, white shells with grey rib lines, onion dome ~4.6 m wide and ~3.4 m tall, finial | proportions from `day-classic-memorial-tele.jpg` and `day-memorial-color*.jpg`, `day-memorial-wide-low.jpg`, scaled to the terrace width from the imagery |
| Octagonal pavilion beside it | ~12 m across, east of the terrace | sat17 + `day-classic-wide-isna.jpg` |
| Water stair (cascade) | 7 stepped basins, ~11 m wide, from the lookout road down towards the roundabout | sat17 + `day-cascade-top-isna.jpg` |
| Roundabout | r ~7 m with a lawn | sat17 |
| Park lamps | one tall single-arm pole ~ every 32 m along the roads | photos (`day-classic-memorial-tele.jpg`, `day-lookout-lamps*.jpg`, `night-park-restaurant.jpg`) |
| Trees | Eldar (Afghan) pine *Pinus eldarica* in the dense planted stands; Arizona cypress *Cupressus arizonica*; junipers; ash and young broadleaves on the lower slopes | stands from imagery (dark dense crowns), species as commonly planted in Khorasan's forest parks and as the photos show (ovoid dense pines, blue-green cypress cones); park description (kojaro, SOURCES.md) |
| Park size | ~800 ha, of which ~60 ha tourist area, on the slopes of Se-Qolleh mountain | kojaro park page (SOURCES.md) |
| City outline and fabric | built area ~5 × 8 km on the plain east and north-east of the park; 16 m cells: 57,822 built, 11,037 gardens/trees, 5,976 main-street, 931 tall-block cells | own classification of Esri World Imagery z15 inside a hand-traced outline; OSM looked at for the outline only, nothing copied |
| Street grid | main streets mostly NNE–SSW / WNW–ESE (local angle from the street cells, default 0.32 rad) | imagery |
| Building heights | mostly 1–3 storeys, many 4–6 storey blocks spread through the city, 6–12 storey towers in the north-west | `day-classic-wide-isna.jpg`, `day-high-view-se-qolleh.jpg` |
| Horizon | ridges 2000–2700 m at 20–30 km, ~1.5–2.4° above the horizon from the lookout | SRTM (Terrarium) along the view's bearings |
| Night | main streets sodium-orange, lanes whiter LED, scattered warm windows; memorial floodlit warm white with the dome glowing | `night-memorial-lit.jpg`, `night-park-restaurant.jpg` (only two night photos found; the city pattern from the street map of the imagery) |
