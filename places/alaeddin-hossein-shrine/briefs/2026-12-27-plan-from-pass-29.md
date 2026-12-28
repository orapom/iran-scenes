# What still keeps the shrine from being like the real one: the plan from pass 29 on (27 Dec 2026)
The owner has chosen this scene to be built until it is really finished. One list, worst first, by what a visitor sees and how far it is from the photo.
From: SCORES.csv and the review after pass 28 (`reviews/2026-12-26-scores-after-pass28.md`), README "Known gaps", `dig/texts/INVENTORY.csv` (114 right, 7 part, 7 wrong, 35 open of 163 at the last count),
`dig/eitaa/FINDINGS.md`, and the live frames of pass 28 laid beside the photos by the orchestrator.
**How to use it:** top to bottom, one part at a time, each published when proved (day and night, desktop and phone, walk, culling, frame time; not worse than live). Order may change when you find a better reason: say it in PROGRESS.md.
Tick an item here with date and hash. "Right when" is judged by a bare judge that did not build it, unless a measure is given. Evidence that is missing stays open here, never invented. Names of pictures: `refs/`, or `dig/eitaa/full/` for numbers like 2381-4.
"C" beside a remark: my own reading of the pictures, to be measured before anything is changed.

## 0. In hand
- [x] (28 Dec, 5c9961ab) **Clock tower's base** (scores 6/6.5; also item 3 and 7 of the review). Wrong: a nearly blank box, 7.6 m deep where about 4.85 is right. Pictures: bl07, mh-01, mh-16. Work stands unproved in the working folder (copy: `../wip-p29-stop.tgz`).
  With it: the big blue lettered board on the tower's low part and the brown brick block with windows behind it (bl07, mh-01, nd22; one board of one season, words only as far as they can be read), and the dials: white moulding, grey corners with radiating bars (os1987).
  Right when: base, doors, windows, board and block stand as on bl07 and mh-01 from the same two cameras, outline within 0.3 m.

## A. What every visitor sees first
1. [x] (28 Dec, 65af2d4a: the square; one judge +1/+3 by day, +1/+2.5 by night; the court as before) **Paving** of square and court: too smooth, too pink, all slabs alike, one broad grey stripe. Pictures: nd22 (dry), mh-01 (court, against the light), bl07 (wet: do not take its colour). Real: small slabs of grey, cream and rust tones mixed, dark joints, stains, worn and slightly uneven.
   A trial with `src/lib/ground.js` won before blind judges (7/7.25 against 4.75/5.25); patch and pictures are named in TASK.md. Right when: colour, measured on the dry photos after allowing for light, differs little from ours; two judges find it at least 1 mark better, day and night.
2. [ ] **Daylight too clean.** Wrong: hard blue sky with streaks, even bright walls, no haze, hardly any dirt. Pictures: bl07, nd22 (overcast), mh-01 (low sun), c2015-minaret (evening gold). Not a filter: warmer sun against cooler shade, softer distant contrast, contact shadows,
   dust and rain marks on stone, brick and render, by place and not evenly. The sky itself is shared: a SHARED line if it must change. Right when: `whole` by day no longer gets "clean" or "computer-like" from two judges.
3. [x] (28 Dec, 5c9961ab: NOTES P29-8 to 12) **The dome looks squat.** Measure first, the bulb was solved to about a pixel on three photos (NOTES 17 to 20) and its width against the minarets agrees with bl07 within about 2 % (C). What differs to the eye (C): on bl07, nd22 and c2015-minaret the eight-sided base and the drum show clearly under and behind the red writing;
   in ours the red writing and the roof's edge hide them, so the dome seems to sit on the roof. Check in this order: height of the roof's edge, height and distance of the red writing, height of the base, the camera's place; only then the bulb. Right when: laid over bl07 and nd22 from their solved cameras, tip, widest line, foot of the drum, base and red writing each lie within 0.2 m.
4. [x] (28 Dec, 1c5c404d; one judge +0.5/+1 from the court, +0.5/+1.5 near; the pattern still a little too contrasty) **Dome's tiles**: contrast too harsh, green too strong toward the tip, eight-sided tiles coarse. Picture: c2015-dome, nd17, bl07. Real: many small bits, ochre, cream, pale and dark green, more muted; glaze uneven, shine broken up. Right when: beside c2015-dome at the same size the bits have the same count and the colours agree by measure.
5. [x] (28 Dec, 5c9961ab; not shown to a judge alone) **Minarets' heads**: muqarnas a blocky ring, cap flat orange. Picture: c2015-minaret, dh-west-above. Real: deep cells in rows with dark hollows; cap of dark golden-brown metal, ribbed eave, a shine on one side. Right when: profile and rows agree with c2015-minaret from its camera.
6. [ ] **Tiles that look printed** on the front, the galleries and the side porticos: flowers large, repeated, "clip-art"; no joints. Pictures: bl09, bl14, c2017-1, ls27. Real: finer scrolls, joint of each tile, uneven glaze. Bird-shaped writing in the porticos is a blot: draw it after the photo or leave plain. Right when: scale of the pattern measured equal, joints seen from 3 m, no field repeats within one view.
7. [ ] **Palms, tubs, tree in the court** (bl07, nd22, mh-01): "plastic". `makeShrubs` in `src/lib/plants.js` (6.5/7.5 against 4.75/5.75). The dark ball of a tree in the court at night too. Only the species and places of the photos.
8. [ ] **Things in the yard**: speakers as black cubes, street lamps, barriers, benches as blocks, wheelchair stand by the tower (tgs-23, missing), flags with the shrine's sign on the dome (5104-1, 4635-1). Right when: each is recognised from 3 m by a judge who is not told what it is.

## B. The heart: tomb, zarih, halls
9. [ ] **Mirror work is noise, not a cut pattern** (tomb 6.5/7, great hall 6.5/7, south hall 6/6.5, pier halls 6/7; four parts at once, so one method for all). Pictures: int2015-1, int2015-2, dh-mirror-near, 2711-3, ls28. Real: ordered stars, frames and strips of cut glass, dark until a facet catches a lamp; the room far darker than ours.
   Read docs/methods on mirror first. Right when: from 2 m the figure of the pattern can be drawn from our picture as from the photo; at 8 m glitter as on int2015-1; light level of the room measured against it; phone still in budget.
10. [ ] **Zarih**: gold pale and flat, grille too thin, side sheets hard. Pictures: bl17, bl00, 295-1, 1782-1, 5676-3. Gold deeper and in relief, balls of the grille bigger, words on the cloth: colour by the season chosen (green or red both exist: 2159-1, 3143-1; keep one, say which). Its inside is empty: stone box with small arches and four names (4325-1), painted ceiling (4170-1), frieze 68:4 and 23:14 (5294-1).
11. [ ] **Great iwan**: marble round the door too narrow and white (mh-04, bl11, 2167-1, 404-1: pointed tile field over the lintel, carved half-columns); coloured hanging too pale (29-1, 1475-3).
12. [ ] **Marble, wood, carpets indoors**: stone veins drawn large and yellow, wood like plastic, carpets with one big blurred medallion. Pictures: int2015-1, dh-hall-two, 2805-5, ls28.
13. [ ] **«شبستان شهدا»** (east pier hall): check against FINDINGS "how it is laid out": gates of wrought iron with gilt leaves (1855-1), three niches, stage, stairs' mirrored undersides, grave stones in the floor (30-2: place only, no invented words), oval of roses (2711-3).
14. [ ] **People**: stiff, faces poor. Shared (`src/lib/people`): the orchestrator does it and shows the owner first. Ours: no waxy man alone in the middle of a view, natural groups, praying people with the clay tablet in front of them.

## C. Writing (words are checked; the hand and the empty fields are the fault)
15. [ ] **The hand**: README still says a font's letters stand where the originals are drawn. First bring README and INVENTORY up to date: list which live texts are still from a font, most visible first; draw those after the photos (`src/lib/script/README.md`). Gate as always: machine check, blind reader.
16. [ ] **Empty or unread fields a visitor sees near** (INVENTORY rows): 47, 69, 70, 143, 150, 152, 160, then 50, 51, 56, 65, 66, 74, 75, 78, 101, 133, 135, 137, 153, 177. New pictures not used yet: 1822-1 and 3624-2 (front strips; row 42 perhaps «يا قهار»), 2381-4, 2022-1, 336-1, 575-1, 2136-1. **(28 Dec: NOW THE BEST WORTH FOR ITS COST, take it right after item 4.** A series of about 80 near daylight pictures of the whole outside, Sept 2022, was found: files ../dig/hunt/films/full/hel2022/, what each shows and which words it gives in ../dig/hunt/films/FINDINGS.md rows 19 to 41. It fills the empty middle of the west face's long band (62:1-5), the west face's three plain panels (30:17; 44:51-52; 44:42), window panels of the west wing (suras 114 and 109 in the outer bay), and the pieces of the halls' long walls (109; 91 and 99; 9:71-73; 24:35), and shows every brick and tile pattern of those walls. The words are ONE searcher's reading: check against Tanzil, blind reader before going live; the bays guessed as 112 and 113 stay plain.)
    Name each as: drawn, or plain because no picture shows it (with the three tries). Halls' long band and the west band stay plain in the middle until a nearer picture is found; the owner has none, do not ask again.
17. [ ] **Ground behind the writing**: blurred and simple; scrolls to be as fine as on bl17 and c2017-1. Signs and boards: row 77 (2381-5), blue lobed signs (1530-2, 1822-1), 161, 162, 188.

## D. Round about
18. [ ] **Astaneh street** (6/5, 65 % built): portal with columns, shops, signs, traffic missing in the view (v-209IE-102, v-209IE-112.5). Beam of the portal to be measured anew (NOTES 62b). Shop signs without company names.
19. [ ] **West face and halls outside** (5.5/6): window panels, east friezes, buttresses (2480-1, 559-1, 1947-4, 3772-9, 2381-3).
20. [ ] **Seminary** (6/6.5): leaves too large, dado flat, new brick (1474-1, 2404-9); roof seen from the air reads as ground; roof bricks of the observatory far too large (ap-observatory).
21. [ ] **Mosque** (inside 5.5/5.5): the judge was given no photo, yet there are: 3023-1 (prayer wall straight on), 2543-1 (wall with the door), ms2. Build after them: tiled niche, carved pulpit, rosettes, light from the slender windows. Outside: brick yellower (ap-mosque-1).
22. [ ] **Library and museum** (6/7; 5.5/7): 4592-1 to -4, ap-library, ap-museum: used books, shadows, real glass, floor of slabs.
23. [ ] **Houses, car park, east court** (6/6): boxes alike; benches, paving, white house. v-vwb408k-108.8, v-kwn93s7-107, satellite.
24. [ ] **North hall** (6/5.5; 4.5/4): no picture is known. Search once more in three new ways (channel posts naming «شبستان حضرت امام رضا» and the women's side, films of ceremonies, architects' pages); else it stays plain and is marked as assumed. No more work before a picture exists.

## E. Weight on the phone, all the way through
25. [ ] No part may make the phone slower: figures of the owner's phone in `~/p/iran-scenes-work/phone-real-2/alaeddin-hossein-shrine-full.txt` (the run was still going when this was written: **read it on Monday before anything else** and move this item up if it shows a long stop, a lost page or under 20 pictures a second).
    Read 27 Dec 23:23, run complete (build 2a9d3ef4): first step 7.1 s (was 102), first picture 20 s (shaders 10.9 of it), worst stop at a place 1.04 s, textures at most 380 MB, shapes 285 MB (rose from 169), programs 353 (rose from 215).
    Weak: north ground 9 pictures a second standing, 8.9 s to get there (85 new shaders); court 23/30/28/15 with 1006k triangles and script 25 ms; rain 18, stop 1.1 s; end against start 7 to 24 (speed got better). So shapes and programs come first; no lost page, so the item stays here.
    Earlier: standing after a jump 3 pictures a second, textures 524 MB (budget 256), programs 215 (120), buffers 169 MB (160). Heavy new things (9, 1, 7) win their cost back elsewhere in the same step.

## For the judges
- Spots at fault, to be mended once, outside a comparison (same day, old and new spot both scored): `museum` looks at a wall (use `museum-from-pass-20`); `texts` 5 is hidden by a board; `pier-halls` 3 half behind wood; `streets` does not look at the portal.
- Give the judge the photos of item 21 and 13 from the channel: put them into SOURCES.md and refs first, as rows "link only".
- Every pass: what is in the real place and not here? Walk the satellite picture and the newest channel posts (after 5689) once.

## Finished means
No fixed mark is set by the owner yet. Until then: every item above ticked or shown to be impossible with its tries, no part under 7 for realism except those without any picture, and no text wrong.
