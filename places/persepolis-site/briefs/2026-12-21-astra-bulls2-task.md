<!-- Brief from the work folder (astra-bulls2/TASK.md), file date 2026-12-21; as it was, machine paths shortened to work/ -->

# Study 3: the gate colossi's bodies, wings and their bond with the jambs (for the owner, 21 Dec 2026)

You are another model. Your heads for the Gate of All Nations' colossi (../astra-bulls/) are now live in the complete
state. Your own review of it (../reviews/complete3-astra.md, read it) found the bodies are the weak part. Fix that.

Read (do not edit) src/scenes/persepolis-site/gate-sculpt.js, gate-figures.js, gate-bull-head.js,
gate-manbull-head.js, gate-head-carving.js: the figures are signed distance fields built from primitive lists in metres;
bullPrims() / manBullPrims() build the bodies for BOTH eras (today = the same body with the photographed damage).
Your output must use the same prim format and frame so it drops in; add prim types only with their distance functions
as plain JS.

Attached, LOOK ONLY: the west bulls and the east winged man-bulls as they stand (cm-nw-colossus.jpg, fl-bulls.jpg,
cm-lamassus.jpg, fl-pairwinged.jpg); ours now, today above and complete below (ours-now.jpg).

1. bull-body.mjs: export bullBodyPrims(era): the west bull's body: a deep, heavy chest and shoulder, the belly
   low and full, a pronounced rump; legs with broad upper legs, articulated knees, long tapering cannons and big
   hooves (forelegs seen from the front as a pair, the side as four legs in stride, as carved); the chest and flank
   hair in the stylised rows the photos show. The body is carved out of the jamb's own block: a backing mass behind the
   forequarters and a continuous block under the flank that merges into the jamb, no free-standing statue on a plinth.
2. manbull-body.mjs: export manBullBodyPrims(era): the same for the east man-bulls, plus the WING: long
   overlapping primary feathers sweeping up and back along the flank, rows of small scale-like covert feathers over the
   shoulder, as fl-pairwinged.jpg shows; not a fan of parallel ribs.
3. era 'today' = the same forms with the losses the photos show (faces gone, broken legs and edges, the wing's worn
   top); era 'complete' = whole. Keep the size and placement of today's live bodies (read bullPrims/manBullPrims for the
   frame) so the heads still sit on the necks.
4. Small head fixes from your review, in copies here (bull-head.mjs, manbull-head.mjs): the bull's heavier, more
   angular jaw and stronger brow; the man-bull's almond eyes, stronger nose, moustache and lip; the crown's horn bands
   broad at the base and tapering; curls embedded, not stuck on.
5. render.mjs: plain Node, no installs; write bull.png and manbull.png (3/4 and profile, raking light, grey stone, the
   jamb block included, ~900 px) and look at them against the photos.
Be economical (the owner keeps 5% of the Codex 5-hour window in reserve): plan, write, render, look once or twice,
fix the worst, stop. NOTES.md: what you built, how to wire it into gate-figures.js, what still differs. Touch nothing
outside this folder; never commit.
