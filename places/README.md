# Places: one folder per scene

Every place on the map, built or being built, has a folder `places/<id>/` (the id is the one in `src/places.js` and
`src/scenes/<id>.js`). The folder holds everything about the place that is not code: what it is, where the camera
stands and why, how the scene is built, every reference photo with its source, the measured facts, a dated changelog,
the reviews and the task briefs. With it, anyone can pick up any scene, refine it and open a pull request
(see [CONTRIBUTING.md](../CONTRIBUTING.md)). No work happens in folders outside the repo.

## The standard

| Path | What | Required |
|---|---|---|
| `README.md` | What the place is (Persian and English names, a paragraph in each language), the viewpoint and why, how it is built (parts → files in `src/scenes/<id>*`), day/night, eras, known gaps, frame time, a short history of the place with sources | yes |
| `SOURCES.md` | One row per reference image: file \| page URL \| image URL \| author/licence \| what it shows \| date found; plus "Other sources" (elevation data, plans, published reconstructions, history sources) | yes |
| `LIBRARY.md` | The books, papers, reports, plans and films, each a `link` or, when hard to get, a `file` in `refs/library/` (git-ignored): file \| work \| pages \| wanted for \| address or library \| rights \| checksum \| how far read \| kept. How: docs/GUIDE.md, 3.2; all places in one table: docs/LIBRARY.md | when there are any |
| `NOTES.md` | Measured facts and proportions, each with its source; inscriptions only with their confirmed text and source | yes |
| `CHANGELOG.md` | One entry per round of work, newest first: date, what changed, who reviewed it, what is left. Added in the same commit as the code change | yes |
| `refs/` | Local copies: a cache of the links, and the files that are hard to get (named in `refs/keep.txt`). Git-ignored except `refs/README.md`: the repo is public and photos are never committed. Rebuild with `node tools/fetch-refs.mjs <id>` | `refs/README.md` |
| `reviews/` | Codex and orchestrator reviews, one file each, named `YYYY-MM-DD-<who>[-<what>].md` | folder |
| `SCORES.csv` | Realism and accuracy of each part, before and after each pass, on the one scale of docs/GUIDE.md chapter 12 (from 23 Dec 2026) | with the next review |
| `briefs/` | Task briefs and build logs as they were, named `YYYY-MM-DD-<what>.md`; a running worker's current brief is `briefs/TASK.md` and its log `briefs/PROGRESS.md` | folder |

Start a new place by copying [`_template/`](_template/). `node tools/check-places.mjs` checks every place against this
standard (required files present; for a built place, a CHANGELOG entry at least as new as its last committed code
change).

### Reference photos
Search broadly (image search, photo sites, travel sites, Street View, drone videos, Wikipedia); Commons is one source
among many. Record the row in `SOURCES.md` when you save the image, never afterwards from memory; a URL that was not
recorded stays `unknown`. Free-licence images (CC0, CC BY, public domain) are links too, with their credit in the
licence column. Photos are for looking only: never copy a photo, or a texture taken from one, into the scene.

### By kind of scene
See "Standards for every place" in [CLAUDE.md](../CLAUDE.md): historic buildings and holy sites (measured plans, real
inscriptions only, people and birds from `src/lib/`), reconstructions (each era documented, evidence in SOURCES.md, same
camera), nature (terrain from named elevation data, species named and sourced), sea and islands (water colours from
photos, fish from `src/lib/fish.js`, imaginary scenes say so), gardens, villages and cities (real layout from a plan or
aerial view, real plants, night lighting from night photos).

## How the existing folders were made (22 Dec 2026)
The 78 folders were built from the old work folders: briefs and build logs copied as they were (machine paths shortened,
names of people and companies removed), reviews taken from the Codex review files and the "REVIEW" / "ORCHESTRATOR"
sections of the briefs, one SOURCES.md row per saved photo with the URL only where the worker had recorded it, and
README, NOTES and CHANGELOG written from those files, `docs/scenes/<id>.md` and the git history. Many older photos have
no recorded URL: their rows say `unknown`. `places/nasir-al-mulk/` is kept by its own scene session.
