# Notes: measured facts and proportions

Each fact with its source. Inscriptions: none are rendered (no text was verified; the lattice screens and bands carry no
lettering). Scene axes: x east, z south, y up, metres, origin at the map pin just south of the qibla wall.

## Plan {#plan}
| Fact | Value | Source |
|---|---|---|
| Map pin | 24.4672 N, 39.6111 E | `src/places.js` |
| Ottoman south front (qibla wall) | x −44.3 … 50.6 (94.9 m), z −14.7 | OSM way 461699097 (the projecting part of the outline) |
| Saudi south fronts either side | set back to z −61 … −73 | OSM way 461699097 |
| Whole mosque outline | x −201 … 216, z −15 … −306 | OSM way 461699097 |
| Mosque height (parapet) | 13 m | OSM `height=13` |
| Green Dome centre, outline | (35.1, −40.5), 16.7 × 16.4 m | OSM way 232440740 |
| White Dome centre, outline | (13.0, −29.5), 9.9 m | OSM way 444217620 |
| Minarets, old pair | (45.5, −25.0) main minaret; (−34.5, −23.5) Bab as-Salam | OSM ways 506272267, 506272268 |
| Minarets, north pair | (−40, −190), (49, −190), 70 m | OSM ways 506272262, 506272263 |
| Minarets, six of 1985-94 | (−187.5,−86.5) (199.5,−84) (−186.5,−280) (199.5,−281) (38,−291) (−26.5,−292), 104 m | OSM; Wikipedia gives 103.89 m |
| Camera | (6, 1.6, 82): 97 m from the qibla wall, eye 1.6 m, heading 0 (north) | chosen to match day02/day10/night06 |

## Facade {#facade}
Measured on `day02` (2940 px, frontal, from the camera spot): 113 px a bay at the facade's depth = 29.7 px/m.
| Fact | Photo | Scene | Off |
|---|---|---|---|
| Portico bays across the front | 25 (94.9 m / 3.8 m) | 25 | 0 |
| Bay (column to column) | 113 px = 3.80 m | 3.80 m | 0 |
| Arch opening / bay | 0.77 | 2.95 / 3.80 = 0.78 | 1% |
| Springing / portico height | 0.56 | 3.95 / 6.9 = 0.57 | 2% |
| Portico to merlon top | 225 px = 7.6 m | 7.45 m | 2% |
| Upper wall above the portico | 170 px = 5.7 m | 5.65 m | 1% |
| Upper / portico height | 0.76 | 0.76 | 0 |
| Raised bay with two windows | x 9.4 … 18.1 | 9.4 … 18.1 | 0 |
| The two arched windows | x 12.9, 14.6 | 12.9, 14.6 | 0 |
| Door bay | x 4.3 … 6.6 | bay 13 (x 3.4 … 7.2) | — |
| Service box before the portico | x −9.8 … −0.7, ~4 m high | same | 0 |
| Merlon pitch | ~0.78 m (dome01) | 0.78 m | 0 |

## Green Dome {#green-dome}
From `dome01` (63 px/m at the ledge) and `day02`.
| Fact | Photo | Scene | Off |
|---|---|---|---|
| Green ledge width | 1050 px = 16.7 m (OSM) | 17.2 m (r0 + 0.6) | 3% |
| Octagonal tier height | 2.1 m | 2.18 m | 4% |
| Drum (two window rows) | 3.0 m | 2.95 m | 2% |
| Dome rise above drum | 7.1 m | 7.07 m | 0 |
| Dome radius at the drum | 7.0 m | 7.0 m | 0 |
| Green height / ledge width | 0.73 (dome01), 0.76 (day02) | 12.2 / 17.2 = 0.71 | 3-6% (finial excluded) |
| Windows per row | ~28 round | 28 | — |
| Finial (stacked balls + crescent) | 3.2 m | 3.2 m | 0 |
| White base above the roof | 13.1 → 19 m | same | — |

## White Dome {#white-dome}
| Fact | Photo | Scene |
|---|---|---|
| Width | 250 px at facade scale = 8.4 m, ~9.6 m at its depth | 9.6 m (r 4.8) |
| Top of sheathing | ~21 m | 21.0 m |
| Small white dome before the Green Dome | ~5 m across, on the roof by the south wall (day02, dome01) | 5.0 m at (35.1, −24.2) |

## Minarets {#minarets}
| Fact | Photo | Scene | Off |
|---|---|---|---|
| Main minaret shaft width | 145 px = 5 m (OSM footprint 5 × 4 m) | 5.0 m | 0 |
| Main minaret height | 9.6 shaft widths in day09 → ~48 m + depth ≈ 54 m | 54 m | estimate |
| Main minaret first balcony | at 0.48 of the height (day09) | 26 m (0.48) | 0 |
| Chevron band | 0.12 of the height, octagonal | 6.6 m (0.12) | 0 |
| Bab as-Salam | about the same height as the main one (night06) | 54 m | estimate |
| Saudi minarets | 104 m and 70 m | 104, 70 | 0 |

## Courtyard, lamps, umbrellas, barriers {#floor}
| Fact | Value | Source |
|---|---|---|
| Paving | white marble, 1.2 m slabs, grey bands on a 7.2 m grid, maroon eight-point stars near the front | day02, marb01-03, night04 |
| Lamp columns {#lamps} | ~11.8 m: granite shaft 6.2 m on a 1.05 m plinth, capital, six-sided brass lantern 1.7 m, cap and gilded finial | day02, day10 (against the 3.8 m bay) |
| Umbrellas {#umbrellas} | 250, 25.5 × 25.5 m each, 14.4 m tall open, 21.7 m closed, over ~143,000 m²; open by day, folded at dusk and night | Wikipedia: Prophet's Mosque; umbd01-05, night01, night06 |
| Barriers {#barriers} | 2 m folding panels, ~1.1 m high, green mesh in white frames, ~8 m before the portico | day02, night06 |

## Colours {#colours}
Linear albedos chosen so the frame matches the photos in the same light: portico cream (sRGB ~#e6d8bf in sun),
upper wall tan (#c9a782), Green Dome deep green (#3f6f3c), White Dome silver-grey (#dfe3e6), floor white marble,
barriers green (#2a9a72). Night: warm white floodlight on walls and minarets, green light rings on the minarets
(night04, night06), lanterns white-warm.
