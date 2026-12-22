# Notes: measured facts and proportions

Each fact with its source. Photo files (`a/…`, `b/…`) are listed in `SOURCES.md`. "Build log" = the progress logs in
`briefs/`; "code" = the value the scene uses. Photo measurements are rough.

| Fact | Value | Source |
|---|---|---|
| Map point | 29.5555 N, 51.889 E (pass 1 found 29.5554 N, 51.8879 E) | `src/places.js`; build log 16 Dec (pass 1), from an online encyclopedia article |
| Distance from Kazerun | ~20 km east, on the Shiraz road | https://en.wikipedia.org/wiki/Dasht-e_Barm_Forest |
| Forest area | about 26,000 ha | https://en.wikipedia.org/wiki/Dasht-e_Barm_Forest, https://fa.wikipedia.org/wiki/دشت_برم |
| Altitude | 1,500–2,400 m | same sources |
| Road through the forest | ~35 km of the Kazerun–Shiraz road | same sources |
| Main tree | Persian oak, *Quercus brantii*; leaves 6–10 cm | header of `src/scenes/dasht-e-barm.js`; pass 2 brief; https://en.wikipedia.org/wiki/Quercus_brantii |
| Other trees named | wild almond, hawthorn, wild fig, blackberry and others | https://fa.wikipedia.org/wiki/دشت_برم |
| Meadow plants in the scene | red poppies, yellow wild mustard, white chamomile, wild barley and brome grasses (species not confirmed) | build log 16 Dec (pass 1): every best photo shows them; `src/scenes/dasht-e-barm/meadow.js` |
| Season shown | April (Farvardin–Ordibehesht) | build log 16 Dec (pass 1): fresh grass, poppies, crucifers, oaks in new leaf in the best photos |
| Scale on best photo | `b/185` 840×697 px, trunk ~0.5 m → ~80 px/m at the tree | build log 16 Dec (pass 1), measured from photo `b/185` |
| Fork height | 1.5 m | build log 16 Dec (pass 1), photo `b/185` |
| Crown base | 2.0–2.5 m | build log 16 Dec (pass 1), photo `b/185` |
| Crown width | ≥ 6.5 m (`b/185`); 8–11 m typical (`b/111`) | build log 16 Dec (pass 1) |
| Crown height / width | ~0.75 in the photo; scene 0.6–0.7 (broader, as most oaks on the plain) | build log 16 Dec (pass 1) |
| Trunk lean | 5–15° (`b/185`), up to 25° (`a/049`) | build log 16 Dec (pass 1) |
| Main limbs | 2–3 at 30–50° from vertical | build log 16 Dec (pass 1) |
| Oak spacing on the plain | 10–25 m apart, crowns 6–10 m | build log 16 Dec (pass 1), photo `b/019` |
| Oaks on the slopes | 4–6 m crowns, 8–15 m apart | build log 16 Dec (pass 1), photo `b/019` |
| Ridge skyline | 5–8° above the horizon from the plain; scene 9.6° base (raised on purpose) | build log 16 Dec (pass 1); `land.js` |
| Poppy height | 30–50 cm in photos; scene 32–55 cm | build log 16 Dec (pass 1) |
| Grass height | 10–30 cm, seed heads 30–50 cm; scene 8–28 / 30–48 cm | build log 16 Dec (pass 1) |
| Main oak (scene) | 17 m away; 7.7 m tall, 10.4 m wide, crown base 2.0 m, single stem, fork at 2.05 m, trunk radius 0.4 m, lean 9° | code, `NEAR` in `src/scenes/dasht-e-barm.js` |
| Colours sampled from photos | sky #9fc0e6 → #dbe8f2; grass #6f8a30, sunlit #9aae46; crown lit #66735a, shade #2f3a25; trunk #2a2620 (bark lit #5a5650); poppy #c8281c; stones #a9a291; ridge #bdbaa5 lit, #4a4f52 shade | build log 16 Dec (pass 1) |
| Protected status | part of the Arjan and Parishan protected area; UNESCO biosphere reserve since 1976 | https://datazone.birdlife.org/site/factsheet/arjan-protected-area-iba-iran-islamic-republic-of/text |
