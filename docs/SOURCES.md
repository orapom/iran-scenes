# Where to find sources: a shared catalogue

What the sessions building these scenes actually used (counted from every SOURCES.md, NOTES.md, PLAN.md and build log
on 22 Dec 2026), what each kind is good for, and the gaps still worth filling. Add to it whenever you find a good
source: one line, the kind, what it gave. The rules (never commit photos, record each URL when you save it, licences,
grades of measurement) are in CLAUDE.md and docs/GUIDE.md chapter 3; this file is only *where to look*.
No company or personal names here (project rule): commercial sites are described by kind.

## Photos (look only, never in the repo)
| Kind | Used for | Notes |
|---|---|---|
| Wikimedia Commons (category in `places.js` → `ref`) | every place; dated, licensed, often full resolution | about 1 in 5 of all references; never the only source |
| Large photo-sharing sites (search English + Persian names, sort by interesting) | most-used kind overall (~700 photos): close-ups, night, odd angles, dates | read the licence; many are all-rights-reserved: look only |
| Stock-photo previews (several agencies) | high-resolution details, aerial and drone stills, night lighting | watermarked previews are fine for looking; never trace |
| Iranian tourism, travel-booking and hotel sites (Persian) | recent states, interiors, night lighting, crowds; many places foreign sites lack | search in Persian: «نمای شب»، «داخل»، «هوایی» |
| Iranian news agencies' photo reports (Persian) | restoration states, events, ceremonies, interiors rarely shown elsewhere | dated: good for "today" |
| Travel blogs and photographer portfolios | full walk-throughs of a site, in order | useful for what lies behind the classic view |
| Map user photos, street-level imagery, 360° panoramas | the exact viewpoint, ground level, distances | street-level imagery services |
| Video sites (drone and walk-through videos) | layout, depth, what is behind walls | describe frames in NOTES.md; never save frames into the repo |
| The Persian video site's own search (addresses in places/alaeddin-hossein-shrine/) | ceremony and news clips: rooms that no photo shows | search in Persian by the room's and the ceremony's name; describe frames, never save them into the repo |

- **Commons, small towns**: when its text search is busy or finds nothing, walk the category tree by its API (`list=categorymembers`): small towns are filed by theme and
  by year ("Kazerun by year", "Buildings in ..."). The focal length in a photo's data and three or four points known from the satellite picture solve its camera.
- **Take the original file, not the 1920 px preview**: Commons originals are 4160 to 8320 px wide. Laid flat with a homography from four known points of a wall,
  inscriptions can be read and tile fields measured.
- **A 360-degree picture's equirectangular preview is a survey**: every pixel is a direction, so one picture and one known height (a door, the eye) give a room's plan. For
  looking and measuring only, never shipped.

Watch out: photos of the western Radkan tower (Kordkuy, Golestan) are filed under the eastern one (Chenaran, Razavi Khorasan) on a travel site; check the building itself, not the caption.

## Plans, measurements, history
| Source | Used for |
|---|---|
| UNESCO World Heritage pages, nomination dossiers and maps (whc.unesco.org/en/list/…, /uploads/nominations/…) | site plans, boundaries, dimensions, descriptions: the best plan source for inscribed sites (Persepolis, Bishapur, Shazdeh, Soltaniyeh, Takht-e Soleyman, Chogha Zanbil, the gardens, Masuleh's buffer zone…) |
| Excavation publications (e.g. the Persepolis volumes of the Oriental Institute / ISAC at the University of Chicago, free PDFs) | measured plans, sections, column and stair dimensions (persepolis-site's PLAN.md grades A) |
| Encyclopaedia Iranica online (iranicaonline.org) | history, dates, dimensions, bibliography for almost every historic place |
| Livius.org | photo-rich pages on Achaemenid and Sasanian sites with plans |
| English and Persian Wikipedia (and their references) | dimensions, dates, plans; Persian articles often have local detail |
| Wikidata | coordinates, heights, dates, Commons categories |
| Academic papers (open repositories, university theses) | architectural surveys, conservation reports, plant and wildlife surveys |
| Archnet (archnet.org) | Islamic architecture: plans, drawings, photo sets |
| Iranian cultural-heritage organisation pages and conservation reports (Persian) | restoration history, measured drawings |
| Internet Archive (archive.org) | old books and travellers' plates, out-of-print surveys |

Official and open sources found by the audit of 23 to 24 Dec 2026 (per scene: "Official sources" in each SOURCES.md):
- pic.alkafeel.net/sections/<n>?lang=ar: pictures by the shrines' photographers, about 20 a page. 1 al-Abbas (355 pages), 2 Husayn (82), 3 Najaf (31), 4 Kazimayn (22), 5 Mashhad (11), 6 Samarra (77), 11 Mecca (3), 12 Medina and al-Baqi (5),
  13 Sayyida Zaynab (11), 15 Qom (10), 16 Jerusalem (2), 17 other shrines (17), 18 old pictures (2).
- whc.unesco.org/en/list/<n>/documents/ answered a plain generic agent on 23 and 24 Dec, one request at a time: every file with its number. Newer files have a separate "Maps" document with plans and sections.
- whc.unesco.org/en/tentativelists/: short descriptions of places not yet listed (Naqsh-e Rostam, Taq-e Bostan, Tous, Damavand, Sabalan, Zand Shiraz, Imam Reza complex, Persian Mosque).
- library.richt.ir/site/biblio/advanced: the library of the heritage research institute, searched without a login; some records show measured plans of the 1350s and 1360s SH as small pictures (one opened for Bishapur, F644, 543 x 765 px; how many others open is not known). (24 Dec 2026)
- portals.nlai.ir/forms/?page_id=373: the National Library's scan form, up to 20 % of a book for a fee. Only the owner can fill it in, and its undertaking says the files are not to be passed on: such files never go into a repo, also not a private one, unless the owner decides so. (24 Dec 2026)
- eitaa.com/<channel>: public channels of shrines and heritage bases, read without a login; how: docs/METHODS.md, "Sources: link or file". (24 Dec 2026)
- journal.richt.ir: the heritage institute's journals (athar, kcr, mbp), open PDFs, browsable issue by issue.
- Heritage bases whose names have lapsed live on in the web archive: choghazanbil.ir, nasiralmulk.ir, bisotun.ir, lutdesert.ir, salfbase.com, wnhb.mcth.ir (127 PDFs, the Lut library), soltaniyeh.mcth.ir.
- archive.org, open scans: Athar-e Iran 1936-1949, Mir'at al-Haramayn 1925, Iranische Felsreliefs 1910, Tchoga Zanbil III.
- iranicaonline.org opens to programs since 23 Dec 2026; its search does not find articles: try the address /articles/<name>/.

Old excavation reports in full (from Bishapur, 23 Dec 2026):
- repo.library.stonybrook.edu: open PDFs of old excavation reports with plans and plates (Bishapur I and II, Qasr-i Abu Nasr).
- irangazetteer.ucla.edu: plans from such reports in good size, with an entry and bibliography for each site.

## Written descriptions (owner, 22 Dec 2026: use them for every place, beside photos and encyclopedias)
| Source | Used for |
|---|---|
| Travellers' accounts (safarnameh), Persian, Arabic and European, 10th to early 20th century: e.g. Ibn Battuta, Naser Khosrow, Chardin, Morier, Flandin and Coste, Dieulafoy; Qajar travel diaries | what stood there and when, materials, colours, trade, crowds, gardens, water; plates and plans |
| Local histories and geographies: e.g. Istakhri, Ibn al-Balkhi's Farsnameh, Farsnameh-ye Naseri, town histories, *Asar-e Ajam* | names of quarters, gates, bazaars and gardens; founders and dates; measures |
| Memoirs, oral history, local newspapers and local-history sites (Persian) | how a place looked and was used in living memory: shops, trades, lost buildings |
| Endowment deeds (vaqfnameh), registration files, excavation and caving reports | boundaries, rooms, dimensions |

Where: archive.org, Persian and English Wikisource, Google Books, Ganjoor (prose too), Noormags and SID for papers, digital libraries of Iran. Full texts on archive.org can be searched for a place's old spellings (Buckingham 1816, Binning 1850-51 and Curzon 1889-90 all pass through Fars). Shiraz in 1816: Buckingham 1830, vol. 2 (`travelsinassyria02buckuoft`), by its index: mosques p. 5, Shah Cheragh p. 8, bazaars p. 9, Shah Mir Hamza p. 28.
How: note in NOTES.md the author, title, date of the visit, edition and page or URL, in your own words (a short quotation at most), and mark each fact
*seen by the writer*, *hearsay* or *our inference*. Convert old measures (gaz, zar', farsakh, foot) and say how. A text shows its own time: use it for the
era it describes, never for "today"; where text and photo or plan disagree, the photo or plan of the same date wins. Never cite a passage you have not read.

- shamela.ws: the Arabic geographers (Muqaddasi, Istakhri, Ibn Hawqal and others) page by page, with the edition's page numbers to cite.

## Geography and terrain
| Source | Used for |
|---|---|
| SRTM 1 arc-second (public domain), served as Terrarium tiles | terrain for every landscape scene; name the dataset in SOURCES.md |
| ETOPO 2022 (CC0), Copernicus DEM | sea floor, coasts, a check on SRTM |
| OpenStreetMap (ODbL), Nominatim and the Overpass API | footprints of buildings, courts, streets, gardens, water: the base of every site map (`src/lib/sitemap/`, `tools/sitemap-from-osm.mjs`); generic User-Agent, cache results; when Overpass answers 502, `https://api.openstreetmap.org/api/0.6/map?bbox=west,south,east,north` gives the same data for a small area |
| A free world satellite basemap (high-resolution tiles) | tracing what OSM lacks; checking a viewpoint and distances; a tile saying "Map data not yet available" comes with status 200: look at the tiles, and go one zoom level lower there |
| The dated archive of that basemap | what stood when: roofs, walls, car parks, digs over the years | compare two or three dates before trusting one picture; winter pictures show the ground under bare trees |

## Nature, people, sky
| Source | Used for |
|---|---|
| Biodiversity photo and record databases (iNaturalist, GBIF), regional floras and tree databases | which plant and tree species grow at a place, their size and colour by season |
| Bird and fish databases (eBird, FishBase) and field guides | species for `src/lib/birds.js` and `src/lib/fish.js` presets |
| Night-sky photo collections (e.g. The World at Night) and light-pollution maps | how dark each place's sky is (`src/lib/sky/darkness.js`) |
| Ganjoor (ganjoor.net) | exact Persian verses for inscriptions (Ferdowsi, Hafez, Saadi…); confirm against a photo of the real inscription |
| Photos of the place's own visitors and staff | dress for `src/lib/people.js` wardrobes |

Sun and moon positions to check a scene against: `ssd.jpl.nasa.gov/api/horizons.api` with `CENTER='coord@399'` and the place's coordinates; the Radkan session found our `src/lib/sky/astro.js` within 0.02 degrees of it.

## Gaps worth filling (next passes)
- Measured plans and sections for most mosques, shrines and palaces (only Persepolis has graded measurements): look in
  UNESCO dossiers, Iranian heritage reports, university theses and Archnet first.
- Interior photos and plans for every building now that interiors are built in full.
- Night photos: several places have only one or two.
- Inscriptions: full texts with sources (Quranic texts from a standard text; poems from Ganjoor), matched to photos.
- Species lists per place (plants, birds, fish) from survey papers rather than general knowledge.
- Upper floors, roofs and backs of buildings, which the classic photos never show.
