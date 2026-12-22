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
Profile traced on `dome01`; heights from `day09` with its camera solved (focal length 1600 px of a 1400 px wide image, pitch
11.9 deg, 86 m from the front).
| Fact | Value | Source |
|---|---|---|
| Eave | 16-16.7 m across at 18.7 m | OSM way 232440740, day09, dome01 |
| Top of the lead | 31.1 m | day09 |
| Tiers above the eave | octagon with 2 blind arches a face, drum with 16 window pairs and a frieze of 56 small arches, pointed dome with raised seams | dome01, dome03, tasnim16 |
| Base | white cube with corner wedges, green-framed openings on each side | air03, dome01 |

## White Dome {#white-dome}
| Fact | Value | Source |
|---|---|---|
| Heights | octagon foot at the roof, dome 17.4-23.3 m | day09 |
| Octagon | ~11.4 m across, an ochre-framed window triple on each face | day09, p2-aer02 |

## Minarets {#minarets}
| Fact | Value | Source |
|---|---|---|
| Main minaret | shaft 4.94 m wide to 26.4 m, first parapet top 29.9, chevrons 30.4-34.6, second balcony 38.0, third 45.0, cap 47.8-50.8, tip ~54.6 m | day09 (camera solved) |
| Bab as-Salam | about the main one's height; round drum under a dark green cone, lit green at night | night04, night06 |
| Saudi minarets | 104 m and 70 m | OSM; Wikipedia gives 103.89 m |

## Roof {#roof}
Deck ~12 m; one small lead dome per bay of the old hall, some raised on drums with ochre windows (air03, p2-aer02, p2-aer04). Which
bays are raised is read from oblique pictures and is approximate.

## Courtyard, lamps, umbrellas, barriers {#floor}
| Fact | Value | Source |
|---|---|---|
| Paving | white marble slabs in long panels bounded by double grey bands: maroon star medallions, plain, and great grey hexagons by turns | p2-aer02, day02, marb01-02, night09 |
| Lamp columns {#lamps} | ~11.3 m, ~24.5 m apart: octagonal granite shaft, arabesque capital, grey carved block, four leaning gilded lanterns under one octagonal roof; which way the rows are shifted is good to a few metres | day02, day09, p2-lmp01, p2-lmp03 |
| Umbrellas {#umbrellas} | 250, 25.5 × 25.5 m each, 14.4 m tall open, 21.7 m closed, over ~143,000 m²; open by day, folded at dusk and night | Wikipedia: Prophet's Mosque; umbd01-05, night01, night06 |
| Barriers {#barriers} | white expanding lattice ~1.25 m high on castors before green moulded plastic barriers ~2 m long | day02, day09, night01, night06 |

## Colours {#colours}
Linear albedos chosen so the frame matches the photos in the same light: portico cream (sRGB ~#e6d8bf in sun),
upper wall tan (#c9a782), Green Dome deep green (#3f6f3c), White Dome silver-grey (#dfe3e6), floor white marble,
barriers green (#2a9a72). Night: warm white floodlight on walls and minarets, green light rings on the minarets
(night04, night06), lanterns white-warm.

`marb03` and `air05` look generated and `min01` shows another mosque's minaret: none is used as evidence.
