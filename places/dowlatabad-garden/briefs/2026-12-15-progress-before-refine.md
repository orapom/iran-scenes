# Build log: PROGRESS-before-refine.log (last written 2026-12-15)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
20:48 start: read brief, task; studying golestan-palace/tomb-of-ferdowsi patterns
20:55 refs: 65+ photos in refs/ — 37 Wikimedia Commons (c*), 36 others (w*): travel/tourism sites (surfiran 10, alibaba.ir 14, itto 10, saadatrent 5), news (tasnim 3, jamejam 2, gulfnews 1, al-monitor 1); ~8 of the w* are other Yazd sites (context for kahgel colour, windcatcher detail). Night: w03, w07, w18 (long pool), w46/w47 (classic view). Aerial site plan: w10, w17 (long axis), c19.
20:55 classic view chosen: from the near end of the pool in front of the hashti pavilion, looking at its south front with the windcatcher above (x01=w01, c37, c36, c21, c27, w02, w11 day; w47 night).
20:55 measured (x01 face-on, c37): front face W/H ~1.6 (17 m x 10.6 m), two storeys, floor band at ~4.0 m; centre bay 6.7 m panel with 5.9 m pointed arch to ground holding the orsi (lattice + coloured glass, 3 lower door panels); side bays 3.9 m panels with 2.7 m pointed upper recess + lattice balustrade, flat-topped dark lower opening; chamfered octagon faces each side with same bays; low wings beyond. Tower ~5 m across, 0.28x face width, top 33.8 m; vent section top ~48% of height above roof (~10.5 m) with crown band 1.6 m, moulding ring, plain shaft with one small arched window, little lattice half-dome where it meets the roof; wooden poles every ~1.1 m projecting ~1 m both sides. Camera ~45-48 m from the face; pool ~6.5 m wide water, ends ~15 m before the face at a paved plaza with a small basin; paved walks each side, low hedges/shrubs, benches, lamp posts; two big leaning Eldar pines frame left and right, cypresses beside the pavilion. Colour: buff kahgel ~#c8a57c lit, shadow ~#8a6a4e; paving pale grey-buff. Night (w47): facade washed warm gold from below, orsi glowing coloured, tower lit cool blue/violet, path lamps warm, reflections long in pool.
21:12 built v1 (pavilion+tower, kahgel/paving/orsi textures, mirror pool, Eldar pines+cypresses, lamps); fixed early: orsi too bright by day, broadleaf-looking pines, crude figures removed, foliage cost cut (frame 8.9 -> 6.2-7.2 ms day here), sun moved into open sky right of tower.
21:12 compare v1 vs x01/c37 (day) and w47 (night), 10 biggest differences, worst first:
  1 tower looks too short against the pavilion (tower-above-roof / roof height 1.68 vs 1.93): camera too close (46 m) -> move back ~10 m, narrower fov
  2 upper recesses lit and shallow; in photos they are deep dark loggias, lower porches near black
  3 orsi reads as an even polka-dot of colour; photos: brown wooden lattice, radiating fan in the arch head, fine grid below
  4 fountain heads read as big white discs, jets nearly invisible; photos: small heads, clear white jets
  5 shrubs and hedges too light lime green, too lumpy; photos: dark clipped box hedges, darker shrubs
  6 night tower pinker than w47 (blue-violet, bright vent stage) - partly fixed
  7 far perimeter walls read as a plain flat band at the frame sides
  8 kahgel facade too even in tone; photos show slightly mottled, paler upper wall and darker plinth band
  9 night facade a uniform orange; w47 is warm gold, brighter low, with lit recesses
 10 sky deeper blue than the pale Yazd sky in x01 (engine sky: limited control; haze only)
21:16 fixes in order: (1) camera moved back 10 m, fov 52->46: tower/roof ratio now ~1.85 like x01; (2) loggias 2.6 m deep and dark, porches near black; (3) orsi redrawn as radiating fan of wedge panes over a hub, glass dark by day, glowing at night; (4) fountains: small heads, thin column + 70 animated drops per jet, foam ring; (5) hedges/shrubs darker, fewer; (6) night tower blue-violet with lit vent stage; (7) side walls lowered to 3.4 m behind a band of cypresses, back wall 5.5 m with piers; (8) floodlight confined to the pavilion, stronger fans from the piers, gold lamp colour; perf: shrubs and broadleaf trees kept out of the pool mirror, crowns in fewer larger clumps.
21:16 final (this machine, 2560x1600, 40-frame avg): day 5.5-6.2 ms, night 7.0-8.3 ms (golestan-palace measured 6.0-7.0 ms here the same way); phone ~4.2-4.8 ms; scene ready ~0.75 s after navigation (build 214 ms); console: only the favicon 404. Sun (day) and moon (night) fully in frame on desktop and phone.
21:16 matched refs: day x01 (=w01), c37, c21, c27, c36; night w47/w46. Still differs: sky deeper blue than the pale dusty Yazd sky (engine sky); orsi fan pattern simplified (real one has finer star-and-wedge work and wooden mouldings); night glass more saturated/pixel-like than in w47; pines' needle pads still a little card-like close up; no visitors, sign board or garden furniture beyond benches and lamps; the low wings and side buildings simplified (plain arcades); plan layout behind the pavilion (back half, long-pool side) not modelled as it is never seen.
DONE
```
