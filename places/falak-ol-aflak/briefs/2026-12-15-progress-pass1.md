# Build log: PROGRESS-pass1.log (last written 2026-12-15)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
17:54 start: read briefs, engine, kandovan pattern
refs: 28 downloaded to refs/ — 22 from a travel/tourism photo site (day long views, entrance view from below, aerial plan, 3 night), 2 from a national tourism site (aerial city views w/ river + Zagros), 4 Wikimedia Commons (panorama, entrance-from-below, night long view). Classic view chosen: from the park below the entrance side (big two-tier tower centre-left, tall slim tower left, gate block + window tower right, ivy slope with diagonal retaining wall, conglomerate outcrop right).
18:20 resumed after network drop; read engine, kandovan pattern; writing textures/castle/main
18:40 built castle.js (tapered drums, two-tier corner tower, curtain walls, gate block, corbel+parapet+round-headed merlons, opening decals, inside() for shadow bake, floodlights), textures.js (brick w/ levelling joints, restorations, putlog holes, streaks; rubble stone w/ brick courses; conglomerate rock; ground; openings atlas), geo.js (+grid), trees3d.js (+pine, cypress, shrub)
18:55 pass 1 → fixed crown gap, retaining-wall z-fight with terrace, toned stone/brick to honey-buff, smaller embedded grey rocks, denser ivy/shrubs, camera closer (12,5,100)→(4,30,0) fov 37
19:05 pass 2: night floodlit gold matches night refs; phone frames the big tower; leaves darker at night; frame ~5.8 ms day / ~5.3–7.2 ms night (2560x1600 preview, noisy), phone 3–4.7 ms; start-up ~1.6–2.0 s headless; console only favicon 404
Matched: itto-ghaleye-falakolaflak-khoramabad, wm-960px-Falakolaflak (classic view), itto-falakolaflak-shapurkhast (aerial plan), itto-night-view + wm night long view.
Differs from reality: walls too clean/regular (real brick more patched, darker bands, lamp brackets on crowns), retaining wall coping and ramp terrace barely read, slope shrubs less dense/varied than the real ivy and flower beds, gate block lacks its corner piers and second-court roofs, no city/Zagros visible from this angle, night lighting too even (real: hot spots at the foot, darker crowns).
DONE
```
