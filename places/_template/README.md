# «نام فارسی» — English name

<!-- Copy this folder to places/<id>/ and fill every section. Names of people are fine; company names, e-mails and machine paths never appear here. -->

- **Persian / English:** «…» / …  (as in `src/places.js`)
- **Province / country:** …
- **Scene:** `src/scenes/<id>.js`, parts in `src/scenes/<id>/`
- **Live:** https://orapom.github.io/iran-scenes/<id>/
- **State:** built / in progress / not started

## What it is
One paragraph in English and one in Persian: what the place is and why it matters.

## The viewpoint and why
Where the camera stands, what it looks at, which reference photos show the same view, and why this view.

## How it is built
| Part | File(s) | How |
|---|---|---|
| terrain / ground | `src/scenes/<id>/…` | … |

## Day and night
What changes at night (real lighting from night photos).

## Eras
`today` only, or `today` / `complete`; for a reconstruction, the evidence for each era (listed in SOURCES.md).

## Known gaps
What still differs from the photos.

## Frame time
Measured ms (machine, resolution, `?debug=1`), start-up ms. On a phone: the run of `tools/phone-weight.mjs`, and which points of `docs/PERFORMANCE.md` are still open.

## History of the place
A short history with sources (links).

## Files here
- `SOURCES.md`: every reference image, each a link or a file. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs <id>`).
- `LIBRARY.md`: the books, papers, plans and films, linked, or kept in `refs/library/` when hard to get (git-ignored).
- `NOTES.md`: measured facts and proportions with their sources.
- `weight.csv`, `shaders.json`: what the scene weighed at each publish, written by `tools/guard.mjs` alone. Heavier than its own best and over a limit: the publish stops and says which file did it (docs/PERFORMANCE.md, "The guard").
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
