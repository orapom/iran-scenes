# Sources: finding, reading, keeping

Where to look: [SOURCES.md](../SOURCES.md). What is closed: [CLOSED-SOURCES.md](../CLOSED-SOURCES.md). Rules on links, files and rows: [GUIDE.md](../GUIDE.md), chapter 3. How this book works: [METHODS.md](../METHODS.md).

## The best way we know now

**1. First what you already hold.** The best photo often lies unused: one marked "best tile photo" was passed over by three passes, a night photo that settled Chogha Zanbil's lamps was in the folder for 35.
- Go through the pictures wall by wall, not subject by subject; once through the largest files for everything in their background. A photo filed under "seminary" (5184 px) held the whole west wing, among it a sacred band that had waited five passes.
- A ledger, one row a picture (part, use 0 to 2), was quick even for 2,350 pictures. Read a part's rows in it before drawing.
- Brighten a dark recess two- to threefold before judging it; look at night photos for vaults that are black by day.
- Take the pictures out of source PDFs (`pdfimages`): earlier passes had read only the text and missed the one photo of a river bank and a measured drawing (city outline 3.5/3 to 4.5/5).

**2. The full size.** Two photos held as 1920 px were 6000 px at the source. Commons gives the original file; a site's file name without `-scaled` often does.

**3. The place's own website and keeper, read to the end.** Persepolis: 137 pages, 66 documents, 222 round pictures. Many sites run on WordPress: `/wp-json/wp/v2/media?per_page=100&page=1` lists every picture, `/posts` every text; slowly, previews
first. A shrine's public channel on Eitaa opens without a login: `robots.txt` first, then `https://eitaa.com/<channel>`, older posts by its own link (`?before=<post>`), 3 s apart, stop at any refusal.
Pictures come in preview size, films only as a tiny still. Try it for every shrine; personal accounts are left alone.

**4. The digger's own book before any secondary paper.** Read the TEXT too: search it for "red", "floor", "lamp", "door". One reading a building changed red floors, lamps (none was ever found), door
leaves and a hall of twelve columns to sixteen. Old volumes:
archive.org by the journal's name and year. Plates are often sharper than photos on the web, with the scale printed below. Engravings of the 1840s show what has broken since.

**5. Closed or dead: the web archive.**
- UNESCO files: the site answers programs with 403, the archive keeps the PDFs. Numbers: the archived page `whc.unesco.org/en/list/<id>/documents/`; copies:
  `web.archive.org/cdx/search/cdx?url=whc.unesco.org/document/<number>&filter=statuscode:200&fl=timestamp,length`;
  file: `web.archive.org/web/<timestamp>id_/https://whc.unesco.org/document/<number>`. A copy of exactly 1048576 bytes is cut off: take another date (copies of 2020 were whole), or go on from it with `curl -C -`.
- Encyclopaedia Iranica the same way (`curl --compressed`). The heritage ministry's journal Athar: open PDFs at journal.richt.ir. The congresses on the history of architecture and town planning (1378, 1379, 1386) cover many towns.
- A lapsed official site: `web.archive.org/web/<year>/<address>` and its menu; pages answer even when the index does not (or gives 503). Check who owns the name today: two heritage names belong to strangers now.
- A journal's page often names its file: `citation_pdf_url` in its source. A Flickr name `<number>_<code>` gives its page: `flickr.com/photo.gne?id=<number>`.
- Try a dead source again: one that "does not answer" gave 2,343 pictures a day later. A second round over 46 "not found" notes found 14 whole and 23 in part in about an hour, by other words, author's names, other hosts.

**6. Films.** They hold rooms no photo shows, and join rooms. A video site's own public search gives titles and files without a page (SOURCES.md): 90 references in one step. Ceremonies and news clips show halls; date the film.

A closed picture site may live on under a new address: pictures.alkafeel.net is pic.alkafeel.net (about 10,000 pictures of six shrines). "Opens" and "refused" change by the day: write the date and hour.

**7. The unlikely ones.** Search "typology" and "survey" with the town's name for rooms and houses no photo shows (119 houses with plans for Masuleh). An air photo of the 1950s, a plate of 1917 and
travellers' texts of 1808 to 1900 for a lost house came together in 40 minutes by one worker who only searched; the air photo moved the house by 44 m. A background of a picture of something else.
A second free basemap at zoom 20, taken in winter with bare trees, shows walls and bays. Commons by the place's category ("Columns in ...", "Reliefs in ...") finds close-ups that image search misses;
several photos in a row by one visitor are a stereo set.

**8. A helper who only searches while the builder draws:** 23 to 26 new photos with addresses in 11 to 25 minutes, in time to correct the drawing. Search per part when its turn comes.

**9. Two weak photos make one good one:** lay both flat, bring one over the other by small shifts (a patch every 0.5 m), average. A band became legible in 10 minutes. But look first for a sharper
picture of another day (7 minutes gave what four weak ones had not). A thing hidden in the near
photo stands whole in a wide one, or near in a film. For reading and drawing only, never shipped.

**10. Save the address with the picture, in one step.** 81 to 99 pictures in several scenes are "unknown" for ever; finding 89 of 95 pages afterwards took an hour and a half. Number new files by the
highest number, not by count (ten pictures were overwritten). Check type and size: ten "photos" were HTML.

### Link, file, backup
- Public and easily had: only a link; hard to get: a file. `node tools/source-links.mjs <id> --write` tests addresses and marks the rows, `--keep` writes `refs/keep.txt`. The first run over all
  places: about 10,000 rows, 1,500 requests, 8 minutes. Commons answers 50 file
  names a request but wants 4 s between two.
- After saving sources that are hard to get, a session on the owner's computer runs the backup (`backup.py <id>` in the work folder's `sources-backup/`): it sends what `refs/keep.txt` names, only changes, and deletes nothing.
- Keep originals in the MAIN clone's `places/<id>/refs` from the start: the backup sees only that place, work folders get cleared. A large find: `refs/found/<set>/`.
- What the owner fetches by hand lies in the downloads folder: move, rename and delete nothing there, open nothing that is plainly not ours. Copy it (`cp -c`) into the library with its row and its
  line in keep.txt; once read, findings go into NOTES.md and the row leaves
  CLOSED-SOURCES.md (GUIDE 3.2.3).
- Scans of the National Library are under an undertaking not to be passed on: `library-add.mjs ... --undertaking`, never in keep.txt.

## What did not work, and why
- **Searching first, building later, in bulk:** 1,110 pictures for one palace before anything was built; each room was then solved from 3 to 11 of them.
- **Trusting captions, one bearing, one secondary paper:** see [place.md](place.md).
- **"Read off" instead of counted:** "42 people" where the drawing has 49.
- **Outlines taken from a 3D scan or photo whose licence forbids it:** had to be thrown away. Such scans may be looked at for proportions.
- **Image search by program:** one engine gave unrelated pictures one night and 273 usable ones the same night for another place. Look at the first results before fetching many.

## Open: not good enough yet
- Rows without address: Takht-e Soleyman, Soltaniyeh, three gardens and a palace.
- No shared fetch tool that saves picture, page and image address together; good ones lie in private work folders.
