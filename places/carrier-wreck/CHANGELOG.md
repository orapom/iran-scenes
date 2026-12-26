# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change. The scene is
imaginary; every round kept it free of names, numbers, flags, emblems and people.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 1.6 to 0.18 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-22: place folder
- **Changed:** places/carrier-wreck/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** reference photo URLs are not recorded in `SOURCES.md`; the outside review after heavy round 2 is not acted on.

## 2026-12-20: heavy round 2 of 2 (eee68ba)
- **Changed:** island in three set-back steps with walkways, window hoods and a broad mast platform; a broken foam
  collar at its foot; bow catapult lanes cleared and jets moved to the edges; lighter deck with rubber streaks and edge
  bars; soft smoke rims, embers kept low; whitecaps in wave groups; churn along the hull; stronger moon fill; fire reach
  110 → 150 m; a night horizon glow tried and reverted. Commit `eee68ba` "The sinking carrier: a closer sea, hull and
  fire, from its second heavy round". Log: `briefs/2026-12-20-progress.md`.
- **Reviewed by:** Codex (`reviews/2026-12-20-codex-2.md`, `reviews/2026-12-20-codex-3.md` before the round;
  `reviews/2026-12-20-codex-codex.md` after it, realism 5/10, accuracy 5/10)
- **Left:** island reads as a freestanding tower, rounded bow and thin deck lines, hard flood edge, repeating jets,
  smoke puffs, speckled day sea, the bow blending into the sea on the night phone frame; night ~8 ms.

## 2026-12-20: heavy round 1 of 2 (75300e3)
- **Changed:** profiling with GPU timer queries; the sea shader rewritten (fewer fetches, three ripple scales,
  cat's-paws, whitecaps, far sea as its own mesh); fire lights computed in the material patch; scene-driven sky colours
  and a smaller sun; island rebuilt; layered flames, lighter smoke; lofted round fuselages, glass canopies, broken burnt
  hulks, tighter rows; dented hull plates and a wet band. Night 9.6–16.7 → 6.7–7.0 ms median, day 7.6–11.4 → 5.4 ms.
  Commit `75300e3` (together with two other scenes and the loading indicator). Brief: `briefs/2026-12-20-task.md`; log:
  `briefs/2026-12-20-progress-r1.md`.
- **Reviewed by:** Codex (`reviews/2026-12-20-codex.md`, before the round)
- **Left:** island detached-looking, smoke, sea speckle (taken up in round 2).

## 2026-12-16: pass 6, the bulb under water and the flooded deck in view (469f672)
- **Changed:** the owner: the red bulb must be wholly under the sea. Bulb reshaped as part of the stem, trim eased to
  6.4° with the flooding line moved to 128 m from the transom, checked numerically; camera raised and turned so the
  flooded deck shows (also on the phone); the oil fire as one slick with gaps; catwalks with rails and nets, rounded
  sponsons, anchor; engine clouds hidden; fewer smoke billows. Commit `469f672`. Accepted. Log:
  `briefs/2026-12-16-progress-pass7.md` (it logs pass 6).
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-owner-16-dec-comes-first-before-review-5.md`,
  `reviews/2026-12-16-orchestrator-review-5-16-dec-pass-5-is-published-the-.md`) and Codex
  (`reviews/2026-12-16-codex-5.md` before, `reviews/2026-12-16-codex-6.md` after)
- **Left:** see `briefs/2026-12-16-later.md`: bridge wings, wing-fold hinges, less even rows, night hull side dark.

## 2026-12-16: pass 5, deeper by the stern (3356df8)
- **Changed:** the owner: "the ship must be a little bit more sinking". Trim 9°, list 9°, the sea crossing the deck
  105 m from the transom, the stern deck 16 m deep, the island's foot in the water; white sheets and teal shallows over
  the sunk deck; then daylight brightened, the horizon bar removed, glitter as sparkles, smoke higher, the camera lowered
  so the bow clears the name label; debug camera code removed. Commit `3356df8`. Log: `briefs/2026-12-16-progress-pass5.md`.
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-owner-16-dec-15-30-comes-before-everythi.md`,
  `reviews/2026-12-16-orchestrator-review-4-16-dec-published-as-pass-4-now-.md`) and Codex (`reviews/2026-12-16-codex-4.md`)
- **Left:** the bulb still above water (pass 6).

## 2026-12-16: pass 4, seen from above, down by the stern (fd294fb)
- **Changed:** re-posed down by the stern with the bow as the hero (trim 4.4°, list 5°); blunt square bow; the island
  rebuilt as one block; glitter path and whitecaps; darker jets with canopies, a mid-deck pack, burnt hulks, a heap at
  the low edge; 12 camera trials, chose ~330 m off, 95 m up, fov 34. Commit `fd294fb`. Log:
  `briefs/2026-12-16-progress-pass4.md`.
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-review-3-16-dec-the-high-view-is-right-n.md`: "looks
  like a paper model") and Codex (`reviews/2026-12-16-codex-3.md`)
- **Left:** sink her deeper (the owner, pass 5).

## 2026-12-16: pass 3, the high view (not committed on its own)
- **Changed:** the owner: "it's not obvious what ship it is", with three photos taken from above. The split view
  dropped; the sea rebuilt for a view from above; 17 camera trials, chose 155 m up, 230 m off the port bow quarter;
  ~44 items on deck; night deck lamps and lit smoke. Log: `briefs/2026-12-16-progress-pass3.md`.
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-review-2-owner-16-dec-it-s-not-obvious-w.md`) and
  Codex (`reviews/2026-12-16-codex-2.md`)
- **Left:** paper-model look (review 3).

## 2026-12-16: pass 2, the finished split view (de87bff)
- **Changed:** the hole rebuilt with torn petals and broken decks; a real stern with round-down, fantail, propellers and
  rudders; the falling-things cycle raised to 24 events; island galleries; port lift lowered; night lights reworked;
  the ship moved in to 300 m. Commit `de87bff` "The two wrecks: the finished versions"; published. Log:
  `briefs/2026-12-16-progress-pass2.md`.
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-review-1-16-dec-strong-first-version-kee.md`) and
  Codex (`reviews/2026-12-16-codex.md`)
- **Left:** the ship not recognisable from sea level (the owner, pass 3).

## 2026-12-16: pass 1, a new scene (7f32f34)
- **Changed:** 62 reference photos; split above/below-water view, lofted hull, canvas deck, island, aircraft, a
  16-event falling cycle, five fires with sorted smoke billows, the lenj, pouring water; down by the bow. Commit
  `7f32f34` "A sinking aircraft carrier in the Sea of Oman (imaginary): a new scene". Brief: `briefs/2026-12-20-task.md`
  (first section); log: `briefs/2026-12-16-progress-pass1.md`.
- **Reviewed by:** none before the commit (review 1 and the first Codex review followed in pass 2)
- **Left:** the hole as a sticker-like ring, the underwater half, too few falling aircraft, a box-like stern, flat night light.
