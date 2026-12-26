# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: no standstill while it opens, the picture the same
- **Changed:** the build goes in steps, with stops between its parts and inside the heavy ones (it was one piece), so the page stays alive meanwhile; nothing is built differently.
- **Measured** (phone emulated, processor slowed four times, one run each): longest stop 3.6 to 0.50 s.
- **Checked:** every shape and drawn sheet equal by checksum, old against new. Nothing new was built, so no review.

## 2026-12-22: place folder
- **Changed:** places/takht-e-soleyman/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the refine round and the `complete` era; SOURCES.md rows have no recorded URLs.

## 2026-12-16: outside review and refine brief
- **Changed:** nothing in code. Realism 5/10, accuracy 6/10, six points (central ruins, lake rim, scaffold, far bank,
  Zendan, phone at night); points 1–4 confirmed by the orchestrator on photos w9, w12 and 4163316895. A refine round
  was added to the brief; it has not been carried out.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex.md`); orchestrator note in `briefs/2026-12-16-later.md`;
  brief `briefs/2026-12-16-task.md`
- **Left:** all six points; night frame at 10.03 ms at 2560×1600 in the review capture.

## 2026-12-15: second state briefed (not started)
- **Changed:** nothing in code. A brief for the `complete` era (Sasanian fire temple about the 6th century or Ilkhanid
  palace about 1275, whichever is better documented for this view).
- **Reviewed by:** none (`briefs/2026-12-15-takht-e-soleyman-eras-task.md`)
- **Left:** the whole era: evidence (20+ plans and reconstructions), massing, materials, light.

## 2026-12-15: pass 2 (f3270ef)
- **Changed:** piers rewritten as ragged stone-cell ruins with holes, peeled facing and jagged tops; buttress stumps;
  broken portico runs with fallen stones; foreground of low dry tufts, reeds, stones, travertine crust and trampled
  earth; phone camera 8 m nearer the water; star reflections fixed (tiny trembling points, stars hidden from the
  reflection pass) and a moon glitter path; hills with ridges, gullies, pasture and rock; Zendan rebuilt as a hollow
  cone; tower drums broken. Day 6.3 ms, night 7.7 ms at 2560×1600 under heavy load. Commit f3270ef "Takht-e Soleyman:
  ruined palace iwan mirrored in the blue spring lake, Zendan-e Soleyman beyond" (the only commit of these files).
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-review-close-not-accepted-yet-pass-1-log.md`, the
  review of pass 1 that this pass answers); log `briefs/2026-12-15-progress-before-refine.md`
- **Left:** pier faces too busy, stone a little orange, short moon glitter, soft mid hills, ring wall barely reads,
  lamp positions guessed.

## 2026-12-15: pass 1 (not committed on its own)
- **Changed:** new scene replacing the placeholder: 246 photos from a photo site and 15 from Iranian travel and news
  sites, plus two site plans; polar terrain, mirrored lake, ruins, ring wall with towers, Zendan, grass; then fixes for
  the 10 biggest differences against fl/6330882153 (iwan moved forward, Zendan narrower, ranges lower, haze band, lake
  colour, stone colour). Day 5.2 ms, night 6.3 ms.
- **Reviewed by:** orchestrator (`reviews/2026-12-16-orchestrator-review-close-not-accepted-yet-pass-1-log.md`: close,
  not accepted); log `briefs/2026-12-15-progress-pass1.md`
- **Left:** boxy piers, identical shore ruins, dark grass spikes, blob star reflections, smooth hills, empty phone
  foreground (fixed in pass 2).
