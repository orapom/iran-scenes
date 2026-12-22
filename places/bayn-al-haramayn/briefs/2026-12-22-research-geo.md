# Research area: geo (image prefix `g`)

Read `places/bayn-al-haramayn/briefs/2026-12-22-research-common.md` first and follow it. Your folder: `.work/bayn-al-haramayn/geo/`.

## The plan of the whole place, at true scale
1. OpenStreetMap: every building, building part, wall, gate, path, road, area, water and tree in about 32.6130-32.6205 N,
   44.0290-44.0410 E, plus the wider city to about 1.5 km for the skyline (footprints, heights where tagged). Look at
   `tools/sitemap-from-osm.mjs` (its usage policy and cache) and use it or your own single cached Overpass query.
   Save the raw JSON in your folder. List the ways/relations of the shrines, gates, plaza, named streets and annexes.
2. Satellite imagery at the highest zoom you can get openly (Esri World Imagery tiles or similar): stitch north-up
   mosaics of the whole area and of each shrine, record provider, zoom and tile address, and the imagery date if
   known. Lay a metre grid on a copy.
3. Measure (grade B): the centres of both domes in lat/lon; the distance and bearing between them; the outer and
   courtyard outlines of both shrines; the turn of each from true north; the plaza's length, width and outline; minarets;
   the gates' positions; all annexes. Check OSM against the imagery and say where OSM is outdated.
4. Published plans: search hard, in Arabic, Persian and English, for measured plans and sections of both shrines and of
   the plaza (theses, journals of Karbala, Baghdad and Iranian universities, Archnet, engineering project pages, the
   Karbala city-centre master plans). Save every usable plan (as images) and scale them against the imagery.
5. Elevation: the ground height here from a named open DEM (Copernicus GLO-30 or SRTM), how flat it is, and the sunken or
   raised levels known from sources (the shrines' floors against the street, underground levels, stairs).
6. The surroundings as a list with coordinates and size: Tall al-Zaynabiyya, the Camp (al-Mukhayyam), al-Aqila Zaynab
   courtyard, Sahn expansions, underpasses, hotels round the plaza (storeys only, no names), markets, main streets to
   the gates.
7. Write `.work/bayn-al-haramayn/geo/PLAN.md`: a proposed frame (origin, axes, metres), the coordinates table of all of
   the above in that frame with grades, and a drawn check: an SVG or PNG plan made by you from the numbers, laid over the
   imagery. Look at the overlay yourself and fix what is off.
