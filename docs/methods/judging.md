# Judging: reviews, scores, what to do next

Scores are realism/accuracy. The scale and who scores: [GUIDE.md](../GUIDE.md), chapter 12. How this book works: [METHODS.md](../METHODS.md).

## The best way we know now

**1. Ask first what is missing, then what is wrong, then what is ugly.** The first review of a scene reviews the parts list against the satellite picture, OpenStreetMap and a wide search, not the
frames; repeat that each pass. A separate read-only auditor, told not to
trust the scene's own lists, found more at Bishapur in 10 minutes than five passes of comparing photos (a river up to 335 m off). A missing large part outweighs polish: outside scores of early
Persepolis stayed at 3 to 4.5/4 to 5 while the gate was missing. A missing part gets its own row with 0/0, so that the gap shows.

**2. Take the part that is most WRONG, put its shape and place right, publish, go on.** Counted over 65 rows at Bishapur: the first round of a part gave +0.85/+1.54, all later rounds together +0.11/+0.20. Parts that began at
accuracy 3 or lower: +1.56/+3.12 in the first round, then +0.18/+0.08. Over 472 pairs at the shrine in Shiraz: new part or new way +0.40/+0.48, rebuild +0.25/+0.24, refine +0.09/+0.11, untouched -0.04/-0.01.

**3. A weak part: build it anew in a new way or from new evidence, one at a time.** Nazar Garden rose from 5/5.5 to 7/7 in nine rounds that way (trees, service building, ground, kerbs), 53 to 150 minutes a round; the interiors of Imam Reza
Shrine from 2/2 to 5/5 in five passes, when flat boxes became real vaulted halls; nine passes of refining after that brought nothing. Ask of each finding: is the WAY of making it wrong? The jumps came
from the true plan, one closed surface, stones as geometry, real figures.

**4. Compare old and new shuffled, blind, in ONE sitting, before publishing.** The only trustworthy sign of a small gain. It caught a thinned orange row, chalky leaves and things without a source. Whatever comes out worse than live is mended first.
- One judge is no ruler for half points: of 261 cases where nobody had touched a part, 110 moved by half a point or more. The same garden got 6.5/7 and 6/6.5 within 21 minutes. Set the change of touched parts beside that of untouched ones, or put
  two or three unchanged anchor frames into every review.
- A review leaks through names: neutral file and folder names, and the NOTES.md of the live version for both.
- The most telling sheet: photo, new and live side by side at 0.5, 3 and 15 m, day and night, as A and B by turns. Ask which fault to mend first. Two or three fresh judges and their mean: the same picture got 8.5 and 7 within a quarter of an hour.
- Keep every version so that the best can ship: a relief's best was its second of six.

**5. Give the judge fair pictures.**
- Test each spot before shooting: free, floor under it, not facing a wall (`node tools/check-walk.mjs <id> x,z ...`). Eyes inside rock, under the ground, 18 cm over an altar gave "findings" in five
  scenes. After a building moves, stand at each spot once more.
- Wait until late parts are there (reliefs come 5 to 20 s after a jump, bands 2 to 8 s); whole rounds were void. Two frames a sheet, not a hundred loose pictures.
- A script waits for `window.__ld.stage === 'done'` too, not for `view.ready` alone: under the loading page `frame()` draws nothing (51 of 84 pictures of one pass were black, 31 Dec 2026).
- Look every way: north, east, south, west, down from above (at Najaf half the precinct was missing on the one side nobody looked at). The frame at the photo's own hour; a low sun made a right dome "too yellow".
- Compare with the last review's pictures for things lost; a tomb's relief had vanished unnoticed. Before every publish compare the opening view, day and night, with the live one.

**6. Take the finding, check the cause and the number.** A judge reads a picture, not the code: "blurred tile" was block tones, "missing reliefs" had not loaded. Of one review three of four numbers
were too high; "the repeat is too large" was wrong when
counted (carpets, galleries). Measure on the largest photo first. Take a small odd remark as a lead: "stray letter", "scraps", "black spikes" were real faults that every check had passed. Log each
finding CONFIRMED or REJECTED with the photo: some are wrong (12 flutes for 20), and a rejected one comes back unless the CHANGELOG says so.

**7. Call the judge bare: the same marks for 45 % less** (measured 25 Dec 2026, three calls against three, the same 63 pictures: 0.22 instead of 0.40 cost units, same marks, as many faults named).
A plain `claude -p` carries some 50 thousand tokens of rules and services before it opens the first picture. Bare:
`FORCE_PROMPT_CACHING_5M=1 claude -p "<brief>" --model claude-opus-5-6 --tools "Read,Glob" --allowedTools "Read,Glob" --setting-sources project,local --strict-mcp-config`,
or `tools/work/judge.sh <folder with the pictures and QUESTION.md>`. The brief must then hold everything the judge has to know. Reviewers were 38 to 58 % of a run's cost: put the saving into more rounds, never into fewer judges or
pictures. Also from that trial (two jobs, ten blind-judged runs, so hints): marks followed the number of rounds of review and mending more than the way a conversation was cut; one left to grow to
900 thousand tokens was not worth its price, compaction at about 370 thousand did no harm; a handover to a fresh worker won on birds and lost on farm animals; pass on the mean of three judges, not on one lucky mark.

- "Visible or not?" in numbers: render with a part hidden and shown and count changed pixels (`src/scenes/masjid-al-haram/unseen.js`). A part alone, turned, by day and night on `/parts/` shows holes,
  black discs and blank reliefs that the scene hides.

**7. Measure by laying a piece of photo and a piece of frame over each other at one scale** (1 cm to the point): sizes, grain, density show at once. For the opening view: one crop of each at the same
size, then count proportions (dome 6.5/7 to 7/7.5 in 6 minutes).

**8. Holy places and crowds: follow the visitors.** 38 of 63 walkers in Al-Baqi crossed graves, kerbs or walls at some time and no review had seen it: `node tools/check-crowd.mjs <base url> <id>`. Walk into the low walls yourself; holy places first.

## What did not work, and why
- **Repeated rounds over a whole scene, each answering the review's list "in part".** Carrier wreck 10 reviews, Bishapur's first 18, Tomb of Ferdowsi 10, Susa 12 passes in a day (nearly all of the gain in the first and the last two or three), Chogha
  Zanbil 6/7 at pass 3 and 6/7 at pass 34, Kazerun `whole` 5/5.5 at pass 9 and 5.5/5.5 at pass 41. It stops at about 6/6.5 to 7. (An older entry of this book praised it at Kazerun for "clearer gains per pass"; the scores do not show them.)
- **Adding parts to lift the whole:** 24 passes at Bishapur moved it +0.15/+0.15 each. What stands in EVERY view holds it down: ground, rock, plants, plaster, light, people.
- **One pass of "surfaces only" on a scene that stands still:** 6/7 to 6.5/7, then 6.5/7.5, 6/7, 6.5/7: no lasting step (one scene). One gravel and one earth for all open floors of Persepolis did move that part, 5/6 to 6/6.5: change a shared
  material, not many spots.
- **Broad passes of eight things at once:** the owner found the Arg worse than before; the same things one at a time from photos were accepted.
- **Passes that undo passes:** write the photo and pixel behind a form into NOTES.md, and read it before changing the form.
- **Waiting for an outside reader** that is not there: not needed any more (CLAUDE.md).
- **"Slightly", "nominal" in the notes** given a tick: the Arg's crooked outline was known from its first version and slipped through three.
- **A new library left on the shelf:** on 25 Dec no scene imported ground, plants, lamps, contact, fish, relief/tile, mirror-net or muqarnas-vault. At the start of a pass take one weak part over to the library made for it, and score it.
- **`method` in SCORES.csv left empty or the same for all rows:** hundreds of rows that teach nothing. One plain sentence and the minutes make the table useful; Bishapur's does it.

## Open: not good enough yet
- Judges drift between sittings by half a point or more; anchor frames have been tried once.
- No row of Bishapur ever passed 6 in realism, the whole of the shrine in Shiraz has stood at 6 to 6.5 for 19 passes.
- Nothing tests a review's list of spots by itself.
