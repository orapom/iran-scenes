<!-- Title: <id>: what changed. One place per pull request where possible. See CONTRIBUTING.md. -->

**Place:** `<id>`  ·  **Kind:** refine / new place / shared library / site

### What changed and why
…

### Frames
Day and night, desktop (1280×800) and phone (375×812). Screenshots of the scene only, never reference photos.

### Checklist
- [ ] Only `src/scenes/<id>.js`, `src/scenes/<id>/` and `places/<id>/` changed (or the other files are named above with the reason)
- [ ] No names of people or companies, no e-mails, no machine paths in code, comments, commits or `places/` files
- [ ] No photos or textures from photos committed; new reference images are listed in `places/<id>/SOURCES.md` (URLs recorded when saved)
- [ ] New measured facts and inscriptions are in `places/<id>/NOTES.md` with their sources; no invented text
- [ ] Checked by day and by night (and each era, if any), on desktop and on phone, also at device pixel ratio 1
- [ ] No console errors; frame time with `?debug=1`: … ms (machine, resolution), start-up … ms
- [ ] Compared with the reference photos from the same viewpoint; remaining differences are in README "Known gaps"
- [ ] Persian names as in `src/places.js` (Bu Musa is «بوموسا»; the Caspian is «دریای کاسپین» or «دریای مازندران»)
- [ ] Shared things (people, birds, fish, sky, clouds) come from `src/lib/`
- [ ] A new entry at the top of `places/<id>/CHANGELOG.md`, naming the review file in `places/<id>/reviews/`
- [ ] `node tools/check-places.mjs <id>` passes
- [ ] For a new place: `places/<id>/` from `places/_template/`, loader in `src/view.js`, `built: true` in `src/places.js`, README table updated

### Review
Reviewed by: … (file in `places/<id>/reviews/`). Findings not addressed, and why: …
