# Build log: PROGRESS-pass1.log (last written 2026-12-15)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
20:48 start: read briefs, no prior progress
20:54 refs: 93 photos in refs/ (Flickr 67, itto.org 11, iraniantours 6, asriran 4, surfiran 3, beytoote 1, pbase 1; Commons 0; a search engine/DDG/image search blocked from this machine). Day, 2 night (itto, Flickr), aerial plans (iraniantours it_01, surfiran), close-ups of brick, cone, inscription panels, door.
20:54 classic view chosen: from the park south of the mound looking N up at the tower (it_02, asr_617263): palms either side, weeping tree, benches, the curved buff ramp wall with little display windows climbing L->R across the mound, iron fence at its foot. Night ref itto_...92mbku: whole shaft amber, brightest low centre, recesses darker, cone dark brown, small blue-white LED spots on the platform.
20:54 measured: shaft H/W ~1.85 (to cornice), cone h/top-dia ~0.6-0.8, taper base/top ~1.12, door bay with pointed-arch niche ~ 1/6 shaft height; lower inscription panels ~24% up, upper just under the cornice; cornice band with tiny muqarnas lip; cone mottled brown with green moss streaks. Brick colour day ~#b08a5a..#c49c68 (sun) / #8e6e4a shade. Plan (aerial): mound ~140 m across, ~13-15 m high, flat top; radiating paths, round brick plaza S-SE of tower, curved retaining wall + stepped ramp from SW up to the plaza. Model: base dia 17 m at flange tips, shaft 37.5 m, cornice 1.5 m, cone 14 m => 53 m.
21:04 built v1: tower.js (10-flange star, cove, corbel cornice, cone, panels, door), textures.js, veg.js (+fan palms, weeping tree, bedding flowers), mound + spiral ramp wall + plaza + fence, park, town, floods baked, static shadow map. Day frame 5.55 ms (headless, 2560x1600), build 599 ms, 379k tris.
21:04 compare v1 vs it_02/asr_617263, 10 biggest differences worst first:
  1. whole tower base + door visible; in the photos the mound crest hides the lower ~1/5, tower bigger in frame (camera too far from the mound)
  2. tower too dark olive-brown and its brick shows coarse vertical grain stripes; real is warm buff, fine even coursing with faint pale runs
  3. foreground a flat grey paved mat (in photos: hedges, beds, kerbs, paving pattern, benches among shrubs)
  4. terrain wedges poke out over the ramp walk in front of the wall
  5. palms: crowns small and flat with a pineapple skirt, trunk too dark; real Washingtonia heads big, drooping, grey-brown shaggy trunks
  6. cone too green, should be mossy brown
  7. weeping tree: stiff straight curtains, too yellow; real is a rounded dome, grey-green
  8. sky too saturated blue / no haze; photos pale, hazy
  9. flange shading weak: the lit flank vs shaded flank contrast in asr_617263 is stronger
  10. wall too uniform orange brick, real is pale buff with grass lip; display windows too dark/small
21:11 fixes 1-10 pass: camera to 79 m (crest now hides the lower ~6 m, lower panels at the crest as in it_02), broader mound, brick buff+finer joints, weather streaks wider, tiles+kerbs on promenade, palms bigger drooping heads/lighter trunks, weeping tree rebuilt as an arching dome, ramp wall shortened and paler, terrain wedge fix, night floods toned down + low front hot spot, cone faint at night; day 4.4 ms night 5.7 ms, phone 2.3 ms, start 1.1 s
21:13 pass 3: composition matched to it_02/asr_617263 (palm left of the tower, second palm right, weeping tree in its bed in front, ramp wall with display windows climbing L->R to the plaza, cypress cones and junipers at the mound foot, iron fence, promenade with benches/beds on phone); wall end capped; walkers kept off the near ground.
21:13 final check: desktop day 4.5 ms / night 4.55 ms, phone 3.8 / 3.45 ms (headless 2560x1600 and 750x1624), start-up ~0.95 s (build ~0.6 s), console clean apart from favicon 404. Sun and moon fully in frame on desktop and phone.
21:13 still differs: tower brick reads a touch too orange/saturated vs the overcast refs and the flange light/shade contrast is softer than asr_617263; palm fronds are stiff paddle cards; lawn is a little too even (no worn paths/mowing patches up close); night floodlight is fairly uniform amber (ref has slightly stronger hot spot low centre); no town or trees visible behind the mound (refs show only sky there too, so accepted); inscription panels are abstract Kufic, not readable text.
DONE
```
