# imam-ali-shrine: at least four full passes over everything (owner, 22 Dec 2026)
"Create everything and do at least 4 passes on everything", with a review by Codex (astra) and one by Fable before each
pass. You are the builder of ONE pass (its number is in your prompt). Read docs/GUIDE.md, CLAUDE.md, this file, the
stage-1 brief (briefs/2026-12-22-stage1-task.md: files, port 8225, build command, tools), PLAN.md, the CHANGELOG, and the
two review files named in your prompt. Work in this clone; touch only src/scenes/imam-ali-shrine.js,
src/scenes/imam-ali-shrine/, places/imam-ali-shrine/, src/lib/shrine/ and .work/imam-ali-shrine/. No git writes and no
publishing: the chain publishes after a check. Never git pull/merge/reset/checkout/stash.

## Every pass covers EVERY part
Keep places/imam-ali-shrine/PARTS.md: one row per part and room (outside and inside), with columns: part | built? |
pass 1 | pass 2 | pass 3 | pass 4 | what still differs from which photo. In each pass open each part's best reference
photos, compare from the photo's own standpoint, improve the part, and fill its cell with what changed ("checked, no
visible difference" only after a side-by-side). A part with an empty cell means the pass is not finished.
Fix the reviews' findings first, worst first; say why if you reject one.

## Leading aim per pass (on top of the above)
1. **Shape and whole.** Proportions from a08, a02, a07 and the CAD plan. Seen by the orchestrator beside a08: the
   dome's drum with its windows and inscription band must show above the iwan block (now hidden: block too tall or drum
   too low); the iwan arch is wider, pointed and nearly fills the front (about 0.39 of the minaret spacing; ours 0.33);
   the front block is about 0.61 of the spacing wide and stands forward; the hood is dark inside with small, dense
   cells; the lower wall has the framed door panel and side panels. Build everything still missing: upper rooms, room
   interiors, Al-Ras mosque inside, northern halls, shoe rooms, the roofs, every gate inside and out, and Sahn Fatimah
   as far as photos and plans support it (mark unsupported parts not built; never invent).
2. **Parts and interiors.** Tomb chamber, zarih, porticoes, doors, chandeliers, muqarnas in mirror work, carpets,
   lattices, railings: modelled, not painted. The green stone is veined onyx/marble, not grass-like blotches.
3. **Materials.** Gold plates with true sizes, seams, embossing and varied sheen (not orange, not brick-like); each tile
   panel's own real design; mirror work as geometric star patterns of facets (now it reads as random noise); marble
   veins; wear. Inscriptions: find the real text of each band with a source and set it properly in a free font; what
   cannot be verified stays plain.
4. **Light, life, speed.** Night as in the photos (warm floodlit gold with hot spots, green balcony lamps, arch outline
   lamps, white string between minarets), dusk, inside lighting, reflections on marble; visitors in the real density and
   dress; frame under 6 ms in the set view and in every room at 2560x1600, start-up under 1.5 s (LOD, merge, lazy rooms).

## Always
- Visitors stay modest and small: none standing right before a set or review view, no close faces in the frame.
- Holy place: nothing invented, no portraits, no banners, no unverified text.
- After each group of parts: build, shoot day and night, look at the picture yourself, compare with the photo.
- Keep every waypoint reachable on foot (.work/imam-ali-shrine/walk.mjs) and sitemap.js flags true to what is built.
- Log each step in briefs/PROGRESS.md (`date +%H:%M`, one line, prefix "P<n>"). When the pass is complete: CHANGELOG
  entry (what changed, reviewed by which files, what is left), README/NOTES/PLAN updated, check-places passes, and the
  LAST line of your log is exactly "P<n> complete". If you must stop early, log where to resume instead.
- Commands finish in about a minute: split and run independent shots in parallel, at most three at a time.
- src/lib/shrine/ is now also imported by the session that rebuilds the Imam Reza Shrine: keep every exported name and
  option working (add options, never rename or drop), and add a dated line to its README for each change.

## Orchestrator review and two more passes (added 22 Dec 2026)
- Pass 2 and later also act on `reviews/2026-12-22-after-pass1-orchestrator.md`; say in the CHANGELOG which points are done.
- There are six passes, not four, so that at least four have both a Codex and a Fable review. Every pass still covers every part.
  Pass 5: whatever the reviews still find wrong, worst first, inside as much as outside. Pass 6: last faults, speed on desktop
  and phone, the site map, and complete records.
- Pass 3 and later also act on `reviews/2026-12-22-after-pass2-orchestrator.md`. Its settled facts (pale clock dials) win over an outside review.
- Pass 3 runs without Codex (owner's choice, 22 Dec 2026); Codex reviews again from pass 4. There are now seven passes:
  passes 5 and 6 fix whatever the reviews still find wrong, worst first; pass 7 has the closing aims listed above for pass 6.
- Shared code outside `src/lib/shrine/` (engine, explore, site map, sky, people, tools): do not fix it here. Write a line starting
  `SHARED:` in PROGRESS.md (what, where, how bad, suggested patch); the orchestrator passes it on. Carry on with another part.
- Pass 4 and later also act on `reviews/2026-12-22-after-pass3-orchestrator.md`. `src/lib/shrine/mirror.js` now also has `salt` from another scene: keep it.

## From pass 4 on (added 22 Dec 2026, evening; wins over anything above that differs)
- Reviews: `reviews/<date>-pass<n>-opus.md` (Opus 5.6) and, when Codex answered at once, `-codex.md`. No Fable any more. A missing
  Codex review is noted as "Codex: unavailable" in the CHANGELOG.
- Build only with `.work/imam-ali-shrine/b.sh`: it takes this scene's files from the main clone and everything shared from
  origin/main in our own worktree `.work/imam-ali-shrine/wt/`. The main clone's engine, explore mode, sky and pages are older than
  the site: read shared code in `wt/`. New there: `src/warm.js` prepares hidden parts ahead of need; parts made late call `ctx.warm()`
  (`wt/src/scenes/README.md`), and `wt/tools/check-freeze.mjs` measures the longest frame.
- Port 8391, not 8225 (other sessions use that). Stop your server when you end, by its process id.
- Thirteen sessions share this Mac: ONE browser at a time (no parallel shots), no sub-workers. Disk is short: delete your trial
  pictures and step copies when a part is done; keep only what the notes name.
- Start pass 4 from the "Left" lists of the eight short passes in CHANGELOG.md and `reviews/2026-12-22-short6-codex.md`. Keep what
  those passes won (gold with grey-blue sky sheets, the zarih's green light, spandrels in three colourings, light by place in the
  tomb chamber): compare against `passes/4/before/`.
- GPU budget 6 ms: the set view, before the iwan and the tomb chamber stood at 4.3-4.5 ms at machine load 10.

## Pass 5: the orchestrator's points, after looking at pass 4 beside the photos (do these first)
Pass 4 is live (8693777). `src/lib/shrine/README.md` and `naskh.js` here now hold the live version merged with yours: edit these, don't restore yours.
1. **Riwaq mirror walls went back a step.** d02 shows clear strapwork: stars and polygons in raised mirror bands with dark lines between them.
   Pass 4 put fine glitter without a pattern on the big wall fields. Bring the readable pattern back at the scale of d02, with less contrast than before pass 4.
2. **Tomb chamber marble** (dado and the zarih's foot) is far too green and light. In d11 it is dark grey-olive with soft veins, close to stone grey.
3. **Tomb chamber mirror work** is flat and grey in the upper corners; in d11 it is darker, warm, with small bright glints and clear edges to each field.
4. **Zarih:** d11 shows two dark bands with gold lettering in the cornice. Give them their form; letters only where a photo lets you read them, else a plain dark band.
5. **Day gold** leans yellow-green on the dome and minarets from the set view. Take it a little warmer, no more; keep the even sheets.
6. Points from `.work/imam-ali-shrine/passes/4/check.md` marked "Worse": blue-grey strip on the horizon (check whether it is the Najaf sea and reads as such),
   dark spiky pendants in the hood, white blow-out on the side of the iwan block by day, the brown figure at the barrier, the riwaq cartouche cut by a pier.
7. Triangles rose in pass 4 (set view 0.75 to 0.89 million, riwaq 0.97 to 1.15) and start-up is over budget: add no more to the total; win some back.
Keep: the Quran bands, clock tower, carpets, crowd, finial lights.
