# «کشتی غرق‌شده رافائل» — Wreck of the Raffaello

- **Persian / English:** «کشتی غرق‌شده رافائل» / Wreck of the Raffaello (as in `src/places.js`)
- **Province / country:** Bushehr «بوشهر», Iran; at sea off Bushehr, map point 28.8167 N, 50.8768 E
- **Scene:** `src/scenes/raffaello-wreck.js`, parts in `src/scenes/raffaello-wreck/`
- **Live:** https://orapom.github.io/iran-scenes/raffaello-wreck/
- **State:** built (published 16 Dec 2026 after pass 3)

## What it is
The wreck of the Italian ocean liner Raffaello, launched at Trieste in 1963 and in service from 1965, sold to Iran in
1976 and used as a floating barracks at Bushehr, then sunk off Bushehr in 1983 during the Iran–Iraq War. Her highest
steel lies about 7 m under the surface of the Persian Gulf, about 2 km from the shore. The scene is a real place, but
two things in it are not documented: **how she lies on the seabed is a guess** (no source describes it), and **the water
is shown far clearer than it really is** (real visibility there is under 10 m), so that the ship can be seen. The place
note on the map says both.

لاشه کشتی مسافربری ایتالیایی رافائل که در سال ۱۹۶۳ در تریست به آب انداخته شد و از ۱۹۶۵ به کار افتاد، در سال ۱۹۷۶ به
ایران فروخته شد و در بوشهر خوابگاه شناور نیروهای نظامی بود، و در سال ۱۹۸۳ در جنگ ایران و عراق نزدیک بوشهر غرق شد.
بالاترین بخش بدنه حدود ۷ متر زیر آب خلیج فارس است. حالت کشتی روی بستر دریا حدسی است و آب زلال‌تر از واقعیت نشان داده
شده است تا کشتی دیده شود.

## The viewpoint and why
A split ("dome-port") view from the sea surface among the buoys that mark the wreck. The camera floats 0.6 m above the
water at (0, 0.6, 0), pitched 16° down, fov 52°; the horizon sits about 20% from the top. Above the line: the
wind-chopped Gulf, the sky, the sun (by night the moon) low in the west, the white lattice buoys. Below it: the liner
heeled 65° onto her port side in sand 34 m down, seen from her port quarter about 20° off her long axis: the stepped
stern terraces with their pool and window rows nearest on the right, both lattice-caged funnels lying on their sides
under their flat black hoods on the left, the hull running away into the blue.

Why: the wreck is not visible from the surface, so the brief asked for a split view. With a 65° list, views broadside
or 35–55° off her axis show only her deck plan with the funnels as black discs; the funnels read in profile only within
about 25° of her axis, so pass 3 chose 20° after a camera search. Reference photos used for comparison: the January 2008
photo of the sea above the wreck (`mr_Raffaello-mare_sopra_il_relitto_01_2008-2.jpg`), the encyclopedia infobox photo
(`wp_infobox.jpg`), the stern photo `tgol07.jpg`, `kj3.jpg`, documentary frames (`tab_wreck.jpg`, `ko_w2.jpg`) and the
torn-steel close-up `ft_rafaello.jpg`.

Phone (aspect < 0.8): the wreck is turned −24° and moved to (−7, 0, −98) so both funnels are large; the view tilts a
further 4° down so the waterline sits about a quarter of the way down; the "glass" is at 14 m instead of 16 m.

## How it is built
All textures are generated at start-up; no image files.

| Part | File(s) | How |
|---|---|---|
| scene, camera, light | `src/scenes/raffaello-wreck.js` | camera, sun/moon direction, phone layout (the whole wreck group moved by a matrix), Snell refraction of the sun (η = 1/1.333) for the underwater key light, day/night colours, the flock band |
| sea surface and split view | `src/scenes/raffaello-wreck/water.js` | the surface starts at a vertical "glass" plane in front of the camera; view-shaped grid, a north-westerly wind sea (Shamal) with cross chop, sun glitter, Snell's window from below; the meniscus strip edge to edge; `underwater()` material patch (depth dimming, caustics, distance fade); 16 soft light shafts; 2400 drifting particles |
| the ship | `src/scenes/raffaello-wreck/ship.js` | hull from stations, cruiser stern, raked flared bow; stern terraces; seven deckhouse blocks dented by `warpPt`; two funnels with instanced lattice struts and flat hoods; pool, doors, rudder, propeller, broken mast; instanced davits, rails, vents, bollards; back broken at x = 150 m; then heel 65°, yaw 110° |
| steel surfaces | `src/scenes/raffaello-wreck/steel.js` | albedo/normal/roughness tiles (strakes 2.4 m, butts 9.6 m; rust, turf, coralline, barnacles, sponges) projected triplanar on the ship's axes; portholes, windows and holes cut in the shader; rust runs |
| marine growth | `src/scenes/raffaello-wreck/growth.js` | encrusted lumps and swaying sea whips along deck edges, funnel rings and hood rims |
| seabed | `src/scenes/raffaello-wreck/seabed.js` | shell sand on mud with ripples ~0.6 m apart, scour hollow, torn plates, fallen davits and foremast, coral domes, plate corals, barrel sponges, rubble |
| fish | `src/scenes/raffaello-wreck/life.js` | jacks, a bait ball of 380 sardines, orange-spotted groupers, body bend in the vertex shader (jelly code present but not in the frame) |
| buoys | `src/scenes/raffaello-wreck/buoys.js` | white open four-legged lattice towers on floats with a black two-ball topmark; Fl(2) 5 s lanterns at night |
| noise | `src/scenes/raffaello-wreck/noise.js` | tileable four-channel value-noise texture |

## Day and night
By night the moonlight comes through the surface as shafts and caustics, the water darkens to `#061c26`, the buoy
lanterns flash white Fl(2) 5 s and lay a broken light path on the sea, and a few particles flash blue-green
(dinoflagellates). The buoy light character is inferred, not documented; no night photo of the site was found.

## Eras
`today` only.

## Known gaps
- The liner's profile and her bow are never seen: with the assumed 65° list no surface view shows her side, and at 20°
  off axis the bow hides behind the superstructure.
- How she lies, the break at x = 150 m, the fallen-in house, the buoy positions and the light character are assumptions.
- Water far clearer than the real Gulf, on purpose; the outside review of pass 3 asks for more fade on the far hull and
  seabed and softer shafts.
- Hull and house edges mostly straight in silhouette; few torn plates at the break; deck openings repeat as black
  rectangles; growth evenly spread and pebble-like rather than crusted on broken edges.
- Phone frames cut the near end on the right; on the night phone frame decks and sand merge; the horizon buoy reads as
  a pale tower; identical bright yellow fish tails repeat; moon still a little oval.
- Fewer than the 40 reference photos asked for; no dive video of this wreck was found; no photo URLs were recorded.

## Frame time
Pass 3, 16 Dec 2026, headless on the build machine under load from other sessions, 2560×1600, 40 frames: day 7.7–8.0 ms,
night 7.7–8.0 ms (6.7 / 7.2 ms at a lower load before the last trims); phone 375×812: day 5.0 ms, night 4.8 ms. Start-up
1.0–1.6 s. The brief allowed up to 8 ms for this scene, above the 6 ms house budget.

## History of the place
The Raffaello and her sister Michelangelo were the last large liners built in Italy for the North Atlantic run. She was
launched at Trieste (Monfalcone yard) on 24 March 1963 and made her first crossing from Genoa to New York on 25 July 1965
([Wikipedia](https://en.wikipedia.org/wiki/SS_Raffaello);
[the ship's archive site](https://www.michelangelo-raffaello.com/en/service-of-raffaello/)). She is about 275.5 m long
and of 45,933 gross tons ([Wikipedia](https://en.wikipedia.org/wiki/SS_Raffaello)). As air travel took the
transatlantic trade and the state subsidy ended, she left New York for the last time on 21 April 1975, after 113
transatlantic voyages, and was laid up, later at La Spezia
([archive site](https://www.michelangelo-raffaello.com/en/service-of-raffaello/)). In the autumn of 1976 the Shah's
government bought her and had her refitted as quarters for about 1,800 military personnel; she reached Bushehr in the
spring of 1977 (archive site; Wikipedia gives 1976 or 1977 in different places). A 1978 plan to turn her into a cruise
ship was dropped, and after the revolution she was looted and damaged
([Wikipedia](https://en.wikipedia.org/wiki/SS_Raffaello)). During the Iran–Iraq War she was hit and partly sank off
Bushehr; the archive site gives 17 November 1983 and Iraqi bombers, Wikipedia a missile in 1983, and other accounts
differ on the date and the weapon. She was later rammed by an Iranian cargo ship and went fully under. An anchor and at
least one propeller were removed, and plans to scrap her were refused because the wreck had become part of the
ecosystem; warning buoys mark the site ([Wikipedia](https://en.wikipedia.org/wiki/SS_Raffaello)).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs raffaello-wreck`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
- Long write-up of the scene: `docs/scenes/raffaello-wreck.md`.
