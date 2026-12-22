# Notes: the prayer halls (section `halls`)

Every number with its source. Grades: A published, B from the surveyed plan (OpenStreetMap contributors, ODbL 1.0; in our
frame in `.work/osm-*.json`) or the satellite view, C read off photos, D estimated. Photos: SOURCES.md.

## The mataf's outline (plan.js COURT)
The camera of the aerial photo g01-776144 was solved from ten minarets, the three King Fahd domes and the Kaaba's corners
(all at their mapped places; residuals 0-5 px on a 1023 px photo). The mapped outlines laid over the photo show:

| Fact | Value | Grade, source |
|---|---|---|
| Foot of the Ottoman arcade | OSM's mataf outline (relation 12792656) fits it: x -70 to 84, z -72 to 68, corners cut at about 45 degrees | B, C: overlay on g01-776144; same shape in halls-36 |
| Mas'a side | runs aslant from (84, -22) to (42, 59); no Ottoman arcade there | B, C |
| Expansion's roof edge | about 11 m behind that line (= OTTO.depth 9.6 + RING.gap 2) | C: overlay |
| Expansion's roof and King Fahd roof | about 30 m above the mataf floor | C: overlay |
| Level difference | halls' ground floor about 6-7 m above the mataf: mapped as levels -1 and 0, joined by escalators with 14.3 m of run | B, C. **Not modelled**: every ground floor stands at y = 0, as the shared floor heights (0, 13.2, 23.4 m) ask |
| COURT used | hx 70, hz 71, r 48, cz -1: the nearest shape path.js can draw (it is symmetric); the exact line is `MATAF_EDGE` in halls/outlines.js | B |

## Outlines
| Fact | Value | Grade, source |
|---|---|---|
| Main building, third expansion, upper block's front | halls/outlines.js `MAIN`, `NORTH`, `NORTH_UP` | B: relations 1472531, 12795517; way 967545704 |
| Three King Fahd domes | centres (-171, -24), (-171, -4), (-171, 16), 14-15 m across | B: ways 301818188-190 |
| Third expansion's domes | one of 36 m at (3, -308), four of 17 m | B: ways 556587834, 948830305-308 |
| Skylights | twelve, about 27 x 18 m, turned to the fan's radius | B: ways 967545511-522; halls-36 |
| Centre of the fan's curved rows | (2, 20) | B: fitted to the inner front's corners |
| Escalators | by the King Fahd gate and four in the third expansion, at their mapped places; the mapped 14 m flights of the third expansion are drawn 22 m long so that they rise at 31 degrees | B, D |

## Upper block
The third expansion's floor over the first floor, inside `NORTH_UP` (halls/upper.js, halls/upper-plan.js), 22 Dec 2026.

| Fact | Value | Grade, source |
|---|---|---|
| Outline, wells, domes, skylights | as mapped; inside it keeps clear of the King Abdullah gate's back and the tall minarets (`NORTH_IN`) | B: way 967545704 and the ways above |
| Floor 23.4 m, ceiling 35 m | the shared floor heights | D |
| Columns, arches, ceiling, lamps | the same rows and orders as the floors below, stretched to the storey | D; their look C: halls-58, -65 to -70 |
| Wells open to the floors below, with balustrades | the tall spaces with arcaded storeys round them | C: halls-67, h02-362518; their form at this floor D |
| Latticed windows | eight-pointed stars, every 4.4 m | pattern C: halls-06; spacing D |
| Five doors to the terrace | on the front | D |
| Escalators from the first floor | two, beside the heads of the mapped flights at (92, -330) and (-84, -324) | D |

No photo known to be of this floor was found among the references; mezzanines are left out for want of a source.

## Columns
| Fact | Value | Grade, source |
|---|---|---|
| First Saudi expansion | pointed two-centred arches, five metres between columns: 5.6 m between centres here | A: Arabic press history of the expansions (aawsat.com/node/4407911, via search summary; to check in full); D for the column's own width |
| King Fahd halls | 6.67 m between centres: three bays from dome to dome (20 m, B). Check: about 1,500 columns (A: sabq.org/article/6Sm7cxU, via search summary) on some 76,000 m2 of floors give about 7.1 m | B, D |
| Third expansion | rows 10.2 m apart, 9 to 16 m along the arc | D: from h02-362518 against people |
| Column | base with a pierced grille, shaft about 1.1 m thick, capital between 4.5 and 5.5 m, springing block to 6.4 m, arch crown at 10.9 m, ceiling at 12.3 m | C: halls-09, halls-19 against people (1.7 m); heights stretched to the shared 13.2 m storey |

## Materials
White marble with grey veins (columns, floors, wall panels), cream carved plaster (arches, capitals, ceilings), pink stone
courses and honeycomb cells in the domed bays, grey-green marble in the older halls' piers (not yet drawn): halls-02, -03,
-09, -19, -23, -45. Carpets: green since about 2015 (halls-01, -19, h02-362518), red before (halls-09, -47).

## Lamps
Ring chandelier with twelve glass cups: halls-18, -23, -49. Eight-sided brass lantern: g01-094830, halls-06. Fans and
lit coffers in the older halls: halls-03, -45.

## Furniture
Cream Zamzam barrels on trolleys: halls-02, -07, -09. Brass bookcases by the piers: halls-04, -47. Brass railings: halls-09, -19.

## Domes and roof
White drum with bronze-grilled arched windows, low bronze-brown dome, gilded crescent: halls-50, g01-776144. Inside: ribs,
a blue band, amber glass in the drum: halls-08, -43. Roof carpets in curved rows, service block, masts: halls-31, -36.

## Stairs
Two flights a floor by the King Fahd gate, 15.9 m of run each (ways 948830322-338): B.

## People
In rows on the carpets facing the Kaaba, most of them sitting (halls-01, -16, -47); a few walking in the aisles.

## Inscriptions
None drawn. The halls carry Quran bands (g01-094830, h02-362518) and roundels with sacred names (halls-03): the bands are
left out and the roundels are plain gilt flowers until each text is confirmed.
