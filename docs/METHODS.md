# What worked, and what did not

Ways of working that sessions tried, with what they gave. Not rules: take what fits, try something better, and tell the orchestrator in two
lines (what, where, scores before and after, minutes). The orchestrator adds it here. Newest first. Scores before 23 Dec 2026 came from
different reviewers and mostly for whole scenes: read them as a hint only.

| Date | Way | Where | What it gave | When to use it |
|---|---|---|---|---|
| 25 Dec 2026 | Grounds from a plan, not from a repeated picture (`src/lib/ground.js`, `src/lib/ground/README.md`): paving laid slab by slab into a small table the shader reads, so every slab has its own piece of skin and joints stay sharp; earth and lime as real heights with grit, computed by the graphics card at start-up, the sun casting small shadows in them; a map of paths, wall feet and drains | ground library: court of Sayyid Ala al-Din Husayn, mosaic court and hall of Bishapur, tried inside copies of both scenes; four blind rounds of two judges | realism/accuracy 7/7.25, 6.75/7 and 6.75/6.75 against 4.75/5.25, 4.25/4.25 and 3.75/4.25 live; +0.6 to 0.66 ms, stones and tufts 0.5 to 0.6 more; about 80 minutes | courts, ruins, floors one walks on; say where walls and paths are, that is what looks used |
| 25 Dec 2026 | Leave out what looks drawn: hair cracks as loops, nets of dry cracks, curved straws, lines round patches | ground library | judges named one such line before anything else; without them, and with drifts instead of even grit, +0.75 to 1 in realism in one round | any surface made by rule |
| 25 Dec 2026 | A shader's cost on a busy machine: twelve sheets of it laid over each other, by turns with twelve plain ones, `gl.finish()` and a pause after each, least of 40 (`__view.cost()` in `src/lib/ground/demo.js`) | ground library | repeats to about 0.1 ms at a load of 10 to 25; without the pause the plain floor came out dearer than ours. Half the cost was arithmetic, not pictures: put what belongs only to an edge behind an `if` | any material |
| 24 Dec 2026 | Old walls laid stone by stone (`src/lib/walls.js`, `src/lib/walls/README.md`): every stone or brick a body of eight outline points shaped in the shader, mortar, coats of plaster with broken edges, cracks; sizes, joints and colours read off a photo laid flat | wall library: rubble (Bishapur), fired brick (Shiraz), mud brick under straw plaster (Nishapur); five blind rounds after the photo, one by rule | realism 5.5 to 6 and accuracy 6.5 to 7.5 against 3 to 3.5 and 1.5 to 2.5 live; by rule 5 to 6 and 6.5 to 7.5 against 3 to 4 and 3 to 4. Aim 7 in realism not reached (stones look laid on the mortar, plaster one grain). 60 KB for all kinds, 500 m in 33 to 63 MB, +1 to 3 ms near; about 90 minutes with the search for photos | walls one stands beside: ramparts, ruins, lanes, garden walls |
| 24 Dec 2026 | A slanting photo of a wall laid flat without any known point: three course lines marked at five points each, one upright, focal length from the photo's data; solve for the camera in which each course is level; on a tower the same on a cylinder | wall library | three photos in ten minutes, courses level to 1 to 3 cm; the same camera then gives the picture to compare with. The scale needs one known size | masonry, tiles, shelves, anything in rows |
| 24 Dec 2026 | Dark surfaces turn orange in our scenes: the tone curve takes up to 0.04 from every channel. Add about 0.036 grey to the colour in the shader (the dull shine a scene without a mirrored sky leaves out) and compare blue/green with the photo | wall library | together with greyer palettes blue/green of the frames went from 0.71 and 0.80 to 0.84 (photos 0.87 and 0.88) | dark stone, brick, wood, earth |
| 24 Dec 2026 | Rock from near: beds, joints, blocks and drip rims traced in metres on one photo, the sheet unfolded so that steep sides get as much room as faces, then weathered by rule in space along the rock's own normal, each rule within a traced zone (`src/lib/rock/README.md`; `rockPiece()`) | rock library: 10 x 6 m of cliff (Tang-e Chogan), 4 x 4 m of cave wall (Shapur Cave), blind beside the live scenes | cliff 7/6.5 against 2 to 2.5/1 to 2; dripstone wall 6 to 7 against 3/2.5; 0.2 to 0.3 MB far, 2 MB more near by, 1 to 2 ms. Rounds of finer noise brought nothing, traced shapes and zones did | cliffs, cave walls and boulders one can stand before; one photo from the front needed |
| 24 Dec 2026 | Stalactites, stalagmites and columns by rule alone, no tracing | the same library | 4.5 to 5.5 against 2 to 3.5, and a second round of better rules brought no gain | only for the middle distance; near by trace the body, as the wall |
| 24 Dec 2026 | Reliefs drawn after the original: photos laid flat, bodies and folds as named lines with heights, colours measured one a line (`src/lib/relief/README.md`) | trial, 5.3 m² of relief II of Tang-e Chogan | blind, accuracy/realism: 6.75/6.25 (first version 6.25/5.75, the live relief 4/4.5); the aim of 7.5 not reached: faces, thin cloth | reliefs whose photos are sharp, seen from about 3 m or more; heads and hanging cloth nearer than that want a real mesh |
| 24 Dec 2026 | Tile drawn after the original as a text: mosaic piece by piece, painted nets by geometry, laid in the browser a few ms a frame (`src/lib/relief/tile.js`) | trial, a mosaic field of 1480-81 and a wall of the shrine of Sayyid Ala al-Din Husayn | blind: mosaic 7.5/7 (first version 6.5/5.5), painted net 7/6; 17 and 3 KB | tile fields with a flat photo; draw both halves, they differ |
| 24 Dec 2026 | Stone looks computer-made: enlarge 50 cm of photo and render side by side and ask whether the grain is in the light or in the colour | the relief trial | the speckle was in our colour; down to a third, two judges went from 6 and 6.5 to 6.5 and 6.5 in realism and stopped naming it first | any stone, plaster or ground |
| 23 Dec 2026 | A carpet drawn as its designer does: photo laid flat by the pattern's own symmetry (`src/lib/carpets/bake/flat.py`), each motif once as strokes and areas on the real knot grid, colours as ratios, wool in the shader (`src/lib/carpets/README.md`) | carpet library: hall carpet of Shiraz, a Tabriz, a Qashqai rug; seven blind rounds of two judges | accuracy 7.4, realism 6.8 (aim 7.5, not reached for realism); the hall 6.9 against 3.5 for the live sheet; 7 to 9 KB a design, 7.8 MB for 600 m2, +1 ms; about an hour for three with the tool-making | every carpet, kilim and woven curtain; `flat.py` for any symmetrical surface seen at a slant and partly hidden |
| 23 Dec 2026 | A judge says "the repeat is too large": count it in photo and frame before changing it | carpet library (Tabriz) | the count was right (9.8 x 7.9 in both); the brightest motifs were too bright, the smallest missing | repeats, windows, columns, tiles |
| 23 Dec 2026 | A band of writing: the photo laid flat with a percent grid; from-to and base line of each joined piece written down as a table; baked with the layout table (`src/lib/script/README.md`); two blind readings, each followed by mending | Shrine of Sayyid Ala al-Din Husayn (ten bands) | ten bands in about 80 minutes; no wrong word found, only dots and signs beside another letter | every band whose photo shows its layout |
| 23 Dec 2026 | Writing shipped as corners and calm curves, drawn from distance fields made in a worker only where the eye is near (`src/lib/script/inscription.js`, README "Light") | script library (old and new way shuffled, two blind judges) | half a metre 6.0-6.4 to 8.8-9.1, 3 m +0.3, 15 m +0.4; 14 to 4 KB a metre; 300 m of bands in 57 MB | any flat pattern of few colours seen from close and from afar: tile scrolls, signs, stencils, cut stone |
| 23 Dec 2026 | Letters drawn stroke by stroke after the photo laid flat (named middle lines fitted to the ink, our own nib), no font (`src/lib/script/README.md`, "Drawn after the original") | script library (Verse of Light 3.3 m, sura 99 on a minaret 2 m) | 99 % of the photo's ink within 3 % of ours, 100 % the reverse; no wrong letter or dot in four blind readings; blind "same inscription?" 7 to 8 of 10 with strict judges, the old set type 4 to 6 on another scale | every band, panel and medallion whose photo shows the letters; also carved Kufic, tile vines |
| 23 Dec 2026 | Ink share of the ground measured on the photo and on ours (`bake/share.py`), the pen and the small filling signs set to match it (`dense`) | script library (bands of Shiraz and Najaf) | 0.26 to 0.31 of the ground (photos 0.31 and 0.32); blind density 3.5 to 6.5 and 4.5 to 6 | writing that looks looser than the original; likely also tile scrolls and carved relief |
| 23 Dec 2026 | Colours compared as ratios (blue to green, red to green, dark to bright) between photo and frame, so that exposure drops out | Nazar Garden | all foliage was far too yellow (blue/green 0.36-0.41, photos 0.66-0.73), which earlier passes had only called "a little yellow" | plants, stone, ground: before tuning any colour by eye |
| 23 Dec 2026 | Tile patterns drawn by rule (touching circles that turn by turns, then the largest gap filled first with a twig and a flower); muqarnas as one net of shared ribs, open edges counted in node | shrine library | blind scores: haft-rang tile 3.5/3 to 6.5/6 in about 25 minutes, muqarnas hoods 3/2.5 to 5/4.5, without gaps | tiled or gilded shrines and mosques |
| 23 Dec 2026 | A building's outline laid over several satellite pictures; tall shafts (foot and top both visible) give each picture's lean and offset | Shrine of Sayyid Ala al-Din Husayn | a cut corner of 10.6 m that six passes had missed | outlines of tall or crowded buildings |
| 23 Dec 2026 | Mirror work: the sparks as points kept one or two pixels wide, in cells that double with distance | the same shrine's halls | nearer to the photos than finer facets, by its session's own look; not scored yet | mirrored rooms seen from several distances |
| 23 Dec 2026 | Muqarnas as one flaring dish whose hollows and painted sheet come from the same outlines | Shrine of Sayyid Ala al-Din Husayn (`muqarnas.js`) | better than free-standing niches, which had failed twice; about 8 minutes once a close frame was at hand | half-domes and cornices of muqarnas |
| 23 Dec 2026 | The scene from straight above, true to scale, trees hidden, beside the satellite picture: `node tools/plan-view.mjs <url> <id> <out.jpg> --hide tree --outline` (north up, metre grid, the site map's areas drawn over it) | Nazar Garden | a blind reviewer could measure in metres: a cross avenue up to 5.6 m off and a playground 4 degrees off, missed by all reviews from a slanting view | once per review of any scene with a plan; also shows a site map that misses its scene |
| 23 Dec 2026 | A photo's time and lens from Commons (`imageinfo`, `iiprop=metadata`); with the sun or its shadows in the picture they give the compass bearing | Nazar Garden (statue's pool) | the pool had been a quarter turn wrong through six passes; pool 5/3.5 to 6/7, painted wall 4/3 to 5.5/6.5 | the direction of anything without a plan |
| 23 Dec 2026 | Two photos from one spot at different zooms as a survey: four points seen in both give lens and camera place, then laid over the satellite picture | Nazar Garden (service building) | its stepped plan in about five minutes, and a two-metre error found in a path; the building went from 5/3.5 to 6.5/6.5 in the pass that used it | buildings without a plan |
| 23 Dec 2026 | Walk the scene in node, without a browser: `node tools/check-walk.mjs <id> [--reach]` tries every map jump and finds what cannot be reached on foot | Chogha Zanbil (214 doorways, 200 jumps in seconds); also run on Hormuz, Damavand, the Lut, Tang-e Tikab | found closed halls and doors into walls that no picture showed | scenes whose ground is a function (`explore.terrain`); on grids `walk-explore.mjs` |
| 23 Dec 2026 | Score part by part, then mend the cheapest accuracy faults first (a wrong shape against a photo) | Old Bazaar of Kazerun | its session reports clearer gains per pass than from adding more things | after each review, before new parts |
| 23 Dec 2026 | One weak part at a time, built anew | Imam Reza Shrine (areas), Bishapur (palace, city, gorge), Nazar Garden (1891 mansion) | the shrine's interiors 2/2 to 4.5/5 (realism/accuracy) over 14 passes; the mansion 5 to 7.5 in one pass | most parts under 6 |
| 23 Dec 2026 | Repeated fix rounds over a whole scene | carrier wreck (10 reviews), Bishapur's first 18 reviews, Tomb of Ferdowsi (10) | scores stayed where they were | rarely: change the way of working instead |
| 23 Dec 2026 | Commons' original file, the wall laid flat with a homography | Shrine of Sayyid Ala al-Din Husayn | 33 names and a whole band of text read; tile fields measured | inscriptions, tiles, reliefs |
| 23 Dec 2026 | A 360-degree picture's equirectangular preview as a survey | the same shrine's tomb chamber | the room's plan corrected from one picture and one known height | rooms without a plan |
| 22 Dec 2026 | Statue sculpted in Blender by script, exported as a mesh | Tomb of Ferdowsi | a likeness that code shapes had not reached | figures, reliefs, organic shapes |

## Number the real place first, then build (23 Dec 2026, from the Alaeddin Hossein shrine)
Five passes missed whole courts because the list of parts came from articles and photos, and photos show the front.
- Before building (and once now for scenes under way): number every court, building, street and open ground inside the place and about 100 m
  round it on the satellite picture and OSM; one row each in the parts list and on the map, "unknown" allowed. It takes a few minutes.
- Show the numbered picture to the owner in the next report with one question: what is missing? Go on building meanwhile.
- Never `pkill -f <words>` or `killall`: it also stops every other session's worker whose task text holds those words (23 Dec 2026: Nazar Garden's builder, twice). Stop only what you started, by its process id: `cmd & P=$!` ... `kill $P`. On macOS an option after the pattern counts as one more pattern: `pkill -f "x.py" -u $USER` stops everything with your user name in its command, that is every session's work (24 Dec 2026: nine shared jobs and three scenes at once). This holds for harmless-looking patterns too. Start a worker with "Read <task file> and carry it out", not with the whole task in the command.
- The written ban did not hold, so block it in the line that starts a worker (24 Dec 2026, Bishapur's idea, tested): `env PATH="<repo>/tools/work/bin:$PATH" claude -p "..." --disallowedTools "Bash(pkill:*)" "Bash(killall:*)" --allowedTools ...`. The first catches a call inside a script, the second a direct one. `/usr/bin/pkill` by its full path is still open.
- Before every publish compare the opening view, day and night, with the last published one: a new prop stood right under its eye and hid the foot of the
  picture for a quarter of an hour (Ala al-Din Husayn).
- Ask before testing whether the port shows your own build: `node tools/serve.mjs --check <port> <folder>`. One session tested another session's older
  build for two hours without a sign.
- Satellite pictures lean: in the one used for Medina a roof lies 0.49 m further east for every metre of its height, and OpenStreetMap outlines traced from such a
  picture are right at the foot on one side and off by the lean on the other (6.6 m at the Prophet's Mosque). Compare both sides of a tall building first.
- Follow the visitors, not only the opening view: 38 of the 63 walkers in Al-Baqi crossed graves, kerbs or walls at some time, and no review had seen it. Put
  paths on the middle of paved ways, let the crowd walk an hour against the walls and kerbs, and walk into the low walls yourself. Holy places first.
- After changing a library compare the shaders' text and the geometry of its present callers, old and new, in node: a second shows that they are
  untouched; pictures cannot, because people and leaves move.
- A blind review leaks through the notes: give the reviewer the NOTES.md of the live version for both, not the new one. What it finds worse than live is
  mended before publishing (Nazar Garden).
- The first review of a scene reviews the list against the satellite picture, OSM and a wide search, not the frames; repeat it each pass.
- Review views look every way, north, east, south, west and down from above: at the Najaf shrine half the precinct was missing on the one
  side no review view looked at.
- "Simplified", "nominal" or "slightly" in the notes is a gap: it goes under Known gaps and into the report to the owner, never gets a tick. A number
  without a source is marked "guess" until it is measured. A site map that misses its scene by metres is a finding, not a remainder. (The Arg's
  crooked outline was known from its first version and slipped through all three.)
- A separate read-only auditor, told not to trust the scene's own lists and given the satellite picture, OSM, the published plans and the code, found
  more at Bishapur in about 10 minutes than five passes of comparing photos (among it a river drawn up to 335 m off).
- Trees stuck at 5 to 6 after three rounds of tuning were rebuilt at Nazar Garden: leaves modelled in code as whole twigs, drawn at start-up into a
  texture and set as cards on real branches, with real twig models within 3.5 m; no filling mesh, sky between the branches. 110 minutes for eight
  species, GPU time in the set views about the same. Blind scores, before and after: orange avenue realism 5.5 to 6.5, from the air 4.5 to 6, whole
  5/5.5 to 5.5/6. Start with one tree on a bare page beside the photo at 3, 8 and 25 m. Still weak: hanging species (eucalyptus) turn stiff, far
  leaves go lime-yellow. Code: `src/scenes/bagh-e-nazar/`.
- Give a missing part its own row in SCORES.csv with 0 / 0, so that the scores show the gap instead of hiding it.

## Two states, today and complete: date every ruin first (23 Dec 2026, from Bishapur)
What went wrong: rooms beside the two columns were rebuilt as Shapur I's because they were dug beside a Sasanian monument. The measured plan's own
title calls them Islamic, their floors lie about 2 m above the columns' level, and a 1930s photo shows their walls over the bases. After they were taken
out, a bare square stayed that looks known to be empty, though the layer of 270 was hardly dug there. A way to avoid both:
- Before a ruin is rebuilt in the complete state, or left out of it, write its period, its level and the source in NOTES.md. Read the plan's title,
  caption and legend. A neighbour's date is no evidence.
- Look at both states from the same spots: what stands today and is missing in the complete state, or the reverse, needs a reason.
- Give the visitor that reason on the map entry, in Persian and English.
- Unknown ground is named unknown, on the map and in the README, never shown as if it were known to have been empty.
- Persepolis did it this way (23 Dec 2026) and found two buildings later than its date, one missing fortification and modern things on the old map: choose
  one date for the complete state; give every map entry and every part a row with its date, page and grade in NOTES.md ("The complete state, dated"); let
  a small script check that no map id or part id is without a row.

## When the score stands still: look at the surfaces, and set colours by numbers (23 Dec 2026, from the Alaeddin Hossein shrine)
- A whole stayed at 6-6.5 / 6.5-7 through four passes although each added parts: nearly all of the judge's worst points were about surfaces (clean, flat, plastic). When two passes bring no
  gain, stop adding parts for a pass and work on surfaces only. (Whether this moves the score there is still being tried.)
- Compare colours by numbers: mean L, a, b, contrast and chroma of the same field on the photo and on our frame. It showed in five minutes that a tile had been greyed to half its chroma
  after a single rainy photo. Take several photos in different light before setting a colour.
  `python3 tools/work/compare-colour.py photo1.jpg:x,y,w,h photo2.jpg:x,y,w,h ours.jpg:x,y,w,h` prints these numbers.

## Is there enough evidence for another state? (23 Dec 2026, from Bishapur's Islamic period)
- Before a reconstruction is begun, count by rays what its opening view would show, and grade each share by its evidence (A measured, B read off photos, C concluded, D assumed). At
  Bishapur only 2-3 % of the picture was well attested among the buildings, so the third state was not built; the study stays in the place's folder, with the source still unread.
- Give the study to an independent reader without telling the verdict: ten corrections came from one round.

## Sources: link or file, the backup, the owner's downloads (24 Dec 2026)
- **Public and easily had: only a link; hard to get: a file** (docs/GUIDE.md 3.2.1). `node tools/source-links.mjs <id> --write` tests the addresses and marks the rows, `--keep` writes `refs/keep.txt`. The first run over all places: about 10,000 rows, 1,500 requests, 8 minutes;
  Commons answers 50 file names a request, but wants a pause of 4 s between two.
- **The backup**: after saving sources that are hard to get, a session on the owner's computer runs `python3 ~/p/iran-scenes-work/sources-backup/backup.py <id>`. It sends the files named in `refs/keep.txt`, only what changed, to the private backup, and deletes nothing there.
- **Keep your originals in the MAIN clone's `places/<id>/refs` from the start**, not in work folders or a worktree: the backup sees only that place, and work folders get cleared. A large find: `refs/found/<set>/`.
- **What the owner fetches by hand** lies in `~/Downloads` or `~/Downloads/<scene>`: move, rename and delete nothing there and open nothing that is plainly not ours. The scene's session copies it (`cp -c`) into the library with its row and its line in keep.txt; once read, the findings
  go into NOTES.md and the row leaves docs/CLOSED-SOURCES.md (docs/GUIDE.md 3.2.3).
- **Scans of the National Library** are under an undertaking not to be passed on: `library-add.mjs ... --undertaking`, never in keep.txt.
- **A shrine's channel on Eitaa opens without a login** (Alaeddin Hossein shrine): read `eitaa.com/robots.txt` first (all open on 24 Dec 2026), then the public page `https://eitaa.com/<channel>`, page by page by its own link to older posts (`?before=<post>`), one request at a time, 3 s apart;
  stop at any refusal. Pictures come in preview size, films only as a tiny still. Try it for every shrine that has a channel; personal accounts show nothing and are left alone.
- **A journal's page often names its file** (`citation_pdf_url` in its source): write that address into the row, it is what brings the paper back. A Flickr file name `<number>_<code>` gives its page: `flickr.com/photo.gne?id=<number>`.

## Small lessons from the scenes
- **Cloudy dark blotches on a tiled wall by day** (23 Dec 2026, Alaeddin Hossein shrine): thin brass, such as lamp chains, merged into one mesh smears in the
  shadow map. Leave that mesh out of the shadow pass (`castShadow = false`); nobody misses the shadow of a chain.
- **Try a dead source again, and look for the place's own website first** (Alaeddin Hossein shrine): it was noted once as "does not answer"; a day later it answered, with 2343 pictures.
  Many such sites run on WordPress: `/wp-json/wp/v2/media?per_page=100&page=1` lists every picture, `/posts` every text. Go slowly, previews first; a file name without `-scaled` is often the
  original size.
- **Closed official papers often have an open copy** (Bishapur, 23 Dec 2026):
  UNESCO files (nomination text, maps, annexes): whc.unesco.org answers programs with 403, the Wayback Machine keeps the PDFs. Numbers of the documents: the archived page `whc.unesco.org/en/list/<id>/documents/`; copies:
  `web.archive.org/cdx/search/cdx?url=whc.unesco.org/document/<number>&filter=statuscode:200&fl=timestamp,length`; file: `web.archive.org/web/<timestamp>id_/https://whc.unesco.org/document/<number>`. A copy of exactly
  1048576 bytes is cut off: take another date. Encyclopaedia Iranica the same way (`curl --compressed`). Old volumes of journals (first excavation reports, measured drawings, first editions of inscriptions): archive.org, searched by
  the journal's name and year. The heritage ministry's journal Athar: open PDFs at journal.richt.ir. The Iranian congresses on the history of architecture and town planning (volumes of 1378, 1379, 1386) cover many towns: look for yours.
- **A lapsed or closed official website is not lost** (Bishapur and the source audit, 24 Dec 2026): open `web.archive.org/web/<year>/<address>` and follow its menu; the pages answer even when the archive's index does not. Check first who
  owns the name today: two heritage names now belong to strangers. A file cut off in one copy goes on from another date's copy with `curl -C -`.
- **Two weak photos make one good one** (Alaeddin Hossein shrine): lay both flat, bring one over the other by small shifts (matching a patch every 0.5 m, a smooth field through the shifts) and
  average them: noise and glare differ, the letters agree. A band at 130 pixels a metre became legible in 10 minutes. For reading and drawing only; never shipped.
- **Brighten a photo's dark recess two- to threefold before judging it** (Alaeddin Hossein shrine): an iwan's tiers, a gallery's tile and a porch bracket were legible in photos held since
  the first pass.
- **Fetch the full size of a reference photo** before judging or drawing from it: two photos held as 1920 px previews were 6000 px wide at the source.
- **Two photos of one wall are worth more than a sharper one** (mirror panel of the shrine in Shiraz, 24 Dec 2026): a man hid the middle of the near photo; the same panel stood whole and small in a wide photo, and its middle, near, in a film. Laid
  flat on the same millimetres they gave the whole drawing. Look for the rule first: a panel of many thousand pieces came down to one half leaf of each kind, a corner, a star and five nets.
- **Mirror glass is mostly the room** (the same): the drawing was right in an hour; the judges' faults were then nearly all about what the glass reflects. Give the wall the scene's own room, lamps and people before touching the glass.
