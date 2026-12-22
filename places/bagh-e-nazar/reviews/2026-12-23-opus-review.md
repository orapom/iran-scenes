# Independent review, 23 December 2026 (Opus)

Round 3 (CHANGELOG entry "2026-12-22 (4)"), not yet published, both states. Judged on 10 pictures of the new version and 4 of the live one, the builder's ready pictures, the
photos and prints, and the texts. No scene code was changed. The scene shows 22 December, the photos 3 September: fruit and light are not counted.
Not checked: walks, frame times (the machine was busy), the parts viewer, the drawn site map (only its file was read).

## Scores
| View | Beside | Round 1 | Now | In a word |
|---|---|---|---|---|
| Opening view | commons-28, -30 | 7 | 7.5 | light in the crowns, slabs right; the two framing oranges are now thinner than the photo's |
| Star pool | commons-14 | 7.5 | 8 | still the best part |
| Avenue | commons-02, -45 | 7 | 7.5 | sun patches on the paving are good; white glints, and no tall pine wood |
| Roses and beds | commons-14 | - | 6.5 | right from the pool; paper shards from close by |
| Statue and wall | shapur-1, -2 | 6.5 | 7 | hair, beard and globe right; frame too wide, relief wrong |
| Lawn | commons-20 | 6 | 7 | worn patches and shade work |
| 1891 avenue | kitlv-81839 | 7.5 | 7.5 | separate boughs are better; too bright and green under the trees |
| 1891 mansion and palms | kitlv-81838 | 5 | 7.5 | very close to the print, but only from a spot 2.5 m from the one the map gives |
| Night, today | no photo | 7 | 7.5 | warm pools of light, believable |
| Night, 1891 | no photo | (not scored alone) | 6 | readable, but teal |
| Phone | commons-28 | 7 | 7 | clean; the oranges are only slivers at the edges, the lower third is paving |
| From the air | osm/rot.jpg | 4.5 | 5.5 | plan right; giant leaves, too light |

## Findings, worst first
1. **The map's "Where the mansion was photographed" is not the spot the palms were placed for** (kitlv-81838). `planting.js` sets the sixteen palms from `PRINT` = (41.5, 65) in `layout.js`; `sitemap.js` sets the visitor
   down at (44, 65), looking straight along z. From there the big left palm (print px 208) stands at about a third of the picture instead of a sixth, beside the path, and the big right one falls outside the print's frame.
   From (41.5, 65) the row agrees well with the print. Fix: `sitemap.js` `print-spot`: import `PRINT`, use `[41.5, 65]` for the outline and the goto, yaw `Math.PI + 0.071` (toward the door).
2. **The relief on the black panel is wrong, and the README excuses too much** (shapur-1). Enlarged, the photo shows large figures filling about three quarters of the panel's height, close together: a rider with a great globe crown left of
   the middle, a standing man at the horse's flank, one bending or kneeling before the horse, at least two standing at the right, a winged figure above. The scene has small figures of rounded rods, a horse like a toy, loose
   sausage shapes in the air and four equal men in a row. Fix: `mural.js` relief(): figures about 1.6 times as large, overlapping, in that order; bodies as filled outlines with folds, not rods; join or drop the loose pieces.
   README, Eras: say that the grouping can be read and only faces, dress and whatever the tree hides cannot.
3. **1891 night is too blue** (no photo; judged as moonlight). Mean colour of the lower middle of the avenue is 17/31/51 and of the upper crowns 13/29/36: blue about three times red, so leaves turn teal and trunks navy, while the sky is
   nearly grey. Fix: `bagh-e-nazar.js`, for `old` only: `moon` #8ea6d6 -> about #b6bccb, `skyN` #25304a -> about #2b2f39; `context.js` `uPale` 0.5 -> 0.7. Aim for blue at most 1.6 times red; keep the brightness.
4. **The statue's frame is too wide for the statue** (shapur-2). In the photo the figure's height is 1.4 times the frame's outer width; in the scene 0.97. With a figure of 2.6 m the frame is about 1.85 m wide outside and 1.0 m in the opening
   (about 10 %: the photo is taken a little from the side), not 2.6 and 1.48. The figure looks lost in it. Fix: `statue.js`: `A` 1.3 -> 0.95, `a` 0.74 -> 0.52, splay 0.12 -> 0.08; upper block ±0.72 -> ±0.68; lower ±1.12 -> ±0.98; the height stays.
   Correct NOTES ("2.6 m wide"). This replaces round 1's advice to leave the frame alone: I measured it now.
5. **White glints on the oranges** (commons-02). With the sun behind you on the avenue, whole angular leaves turn chalk white, dozens on one crown; the photo has small soft highlights on green leaves. Fix: `context.js`, the leaf highlight:
   multiply by `mix(vec3(1.0), material.diffuseColor * 6.0, 0.6)`, exponent 26 -> 40; `orange.js` `gloss` 0.27 -> 0.13. The live version has it too.
6. **From the air: huge leaves on a light green wood** (osm/rot.jpg). The farthest orange level has 115 leaves of 0.098 x 6.2 = 0.6 m; pines and broadleaves show blades as long. The aerial is dark and fine-grained, with crowns closed nearly everywhere.
   Fix: `orange.js` last level `[115, 6.2]` -> about `[260, 3.8]`, filling 0.93 -> 1.0 and about 35 % darker; the same in `broadleaf.js` and `pine.js`; darken the grass under crowns. Measure the frame time from the air.
7. **Beds from close by: paper shards** (commons-14, -45). Lantana leaves are four-cornered, up to 0.1 m, and at the kerb one fills a quarter of the picture's width; flowers are pointed stars. In the photos the bed is a fine mass of small leaves.
   Fix: `beds.js`: near form 'oval' in place of 'diamond', `len` 0.085 -> 0.055, `count` 620 -> 1100, flat round heads; raise the fade-out before the eye from 0.7 to 1.0 m for the beds. The roses themselves are fine from 3 m on.
8. **The two framing oranges are now too thin** (commons-28, right-hand tree). The photo's crown is a dense round mass to a clear edge; here sky and stems show through it. Fix: `orange.js` first level: filling 0.72 -> 0.80, and `cut` for the oranges
   0.5 -> 0.3 in `looks.leaf`. No more leaves are needed, so the 5.9 ms should hold; measure.
9. **1891 by day is too bright under the trees; the palms are too brown and too regular** (kitlv-81839, -81838). In the avenue print the crowns are dark against a white gap. Their number, width and distance are right: not too thick, not too near.
   But the trunks are dark brown with even steps like stacked cups, where the print's are pale grey, rough and irregular. The print's dark leaves across the top are nearly missing. Fix: `palm.js`: ring factor 1.14/0.92 -> 1.06/0.97 with
   ±0.04 random and ring spacing varied by 30 %; bark about 1.6 times lighter and greyer; `planting.js`: a low branch of the camera's orange over the upper quarter; `orange.js` 1891 `dark` 1.2-1.3 -> about 1.0.
10. **The tall wood of commons-45 is missing, and small points in the texts.** The photo has pines and locust-like trees of 12-18 m closing over the path; the scene's pines are thin, with separate fans of long needles (behind the left cypress too).
    Fix: `pine.js`: twice the tufts at half the needle length on the two near levels. Texts: `sitemap.js` "Where the mansion was photographed" / «جای دوربین عکس کوشک» states an inference as fact: "Where the print was probably taken from" /
    «جای احتمالی دوربین در عکس کوشک».

## Worse than the live version
- The framing oranges and some avenue trees are more open than live, and further from commons-28 (finding 8); against that, live's crowns are nearly black inside.
- Standing in or at a bed, more large shards fill the view than live (finding 7).
Everything else I compared is equal or better: the bush in the middle of the avenue is gone, shade and light through the crowns are clearly better, and the view from the air is about the same.

## Texts
README, NOTES, the `places.js` entry and the site map's names: no living person's name found; the founder and year are given "by most accounts"; the print's link to this garden is marked likely, not certain; the invented lanterns are
declared; Shiraz is kept apart everywhere. The Persian is natural and correct. Only the points in findings 1, 2, 4 and 10 need a change.

VERDICT: publish now (no finding makes it worse than live overall; do finding 1, two numbers in `sitemap.js`, in the same commit if possible, then 2 to 5 next)
