# Orchestrator review notes (newest first)

## 2026-12-22 12:46: Green Palace outside (pass 7) and its entrance hall
Judged from the worker's own frames (p7/r/k.jpg, p8/r/), not yet beside every photo. Check each against the photos first.
1. Night outside: the walls are nearly black with a flat olive tint; the stone cannot be read. Find a night photo of the Green Palace
   (refs/night, refs/green-palace, or search); light it as that shows. With no such photo, moderate lamplight falling off from
   the terrace lamps and moonlight, neutral stone colours, and say so in NOTES.md.
2. The two marble lions (140, 116) read as smooth toys: mane, paws, face. A Blender-sculpted mesh with baked normals suits them.
3. MaterialCraft now works on both accounts: try the Khamseh stone and the green marble dado with it, against 023, 126, 141; keep
   whichever stands closer to the photos, at no extra frame cost.

## 2026-12-22 08:50: after passes 2 to 5 (White Palace outside, ground floor, upper hall, family and ceremonies halls)
Looked at pass 5's frames (.work/saadabad-palace/p5/: open-day, open-night, day/170, day/125, day/172, night/099) beside the photos;
pass 4's rooms were not looked at. All four passes' publishes (c78456b, ea0c08f, 52777f4, 7f6e04e, bc1a420) are on origin/main. Rooms, doors and
cornices sit where the photos have them, and pilasters and wall joints from the last notes are fixed. Pass 6 may have changed some
of this: check first. Worst first:

1. **Right of the opening view (day; white-palace-167).** Photo: dark blue-green conifers behind the corner, and a near one with short,
   dense, drooping twigs. Frame: bright broadleaf trees with white trunks behind, and a near conifer of flat yellow-green fans on long
   bare hoops, covering the corner's foot. Fix: dark conifers behind; near tree darker, twigs denser and hanging, boughs hidden, and
   kept to the photo's outline so that the corner and the stair's right cheek show.
2. **Forecourt (day; white-palace-167).** Photo: pale, warm grey paving, nearly as light as the steps. Frame: dark blue-grey asphalt.
   Fix: take its colour from the photo, by its ratio to the sunlit steps; keep the tree shadows soft.
3. **Opening view at night (judged on the frame alone, no night photo compared).** The wall is lit evenly up to the eave though no lamp
   does that; the windows and the near conifer are pure black; the post lamp lights neither ground nor branches; pale shapes at the
   lower right glow. Fix: light falling off from the porch lanterns and the lamp, a faint sky fill on the tree, some
   curtain-warm windows, a pool of light under the lamp, and the pale shapes dimmed to the ground around them.
4. **Boots (day; white-palace-167).** Still golden at the feet: note 5 of 05:50 is open. Photo: near-black from top to toe.
   Fix: one dark patina.
5. **Ceremonies hall (day; white-palace-125).** Photo: dense damask of close, tone-on-tone medallions with leaves between; gilt relief
   covering the cornice and spreading over the ceiling; plain russet velvet with hardly any figure. Frame: sparse, separate cog
   wheels on the wall, a thin flat cornice, big pale leaves on the sofa. Fix: a tighter repeat with filled gaps and
   lower contrast; fuller, deeper relief with gilt highlights; velvet almost plain.
6. **Upper hall's canvases (day and night; white-palace-170, white-palace-099).** Photo: figures fill most of the canvas height, with shaded
   bodies, and two or more dark horses flee before the white one. Frame: smaller, flat figures and a single brown horse. Fix: scale
   and place the figures from the solved photo, add the missing horses, model light and shade. They are the hall's main sight.

## 2026-12-22 05:50: after pass 1, with an early look at pass 2's White Palace
Pass 1 published nothing, as planned (bare ground); origin/main has only the place's folder. No building existed in pass 1,
so these notes are on work-in-progress frames of pass 2 (.work/saadabad-palace/p2/s/: g-day 05:46, f-night 05:43,
x-north 05:45). The worker may have fixed some since: check first. Outline, window grid, stair and arches already sit close
to the photo. Worst first:

1. **Pilasters missing on the upper floor (day; white-palace-167).** In the photo the porch piers run on up between and beside
   the three arched windows as broad raised pilasters to the small capitals at the arch springing; the fluted panels sit
   between them. In the frame the piers stop at the porch ceiling, and the capitals hang on a flat wall. The wings
   likewise have broad, clearly raised pilasters between the windows; ours read as thin lines. Fix: model both as real relief
   that casts a shadow edge, widths and depth taken from the solved photos.
2. **Right of the palace (day; white-palace-167).** Photo: dark conifers near the camera and behind the corner, green grass below.
   Frame: only light-green broadleaf trees on a bare khaki bank. Fix: conifers there, the near one's branches reaching into the
   right of the frame, and grass on the bank.
3. **North side not checked (white-palace-264).** x-north has the camera against a window grille, so it shows nothing of the
   side. Fix: take it again from the lawn, at the photo's distance, and compare window rows, roof and lantern, ground line,
   conifers and tall bare-trunked planes.
4. **Wall surface (day; white-palace-167).** Photo: smooth, warm off-white wall with hardly any joints. Frame: a regular block grid
   and vertical streaks all over. Fix: fade the joints to almost nothing at this distance; keep wear mainly under sills and eave.
5. **Boots (day; white-palace-167).** Photo: near-black bronze throughout. Frame: brown shafts with golden feet. Fix: one dark
   patina, only faint wear on the feet; check against the close photos in refs/boots-statue.
6. **Lamp glow (night; judged on the frame alone, no photo of this lamp lit was compared).** The post lamp's halo is a large
   beige disc with a visible edge, and the ground below it stays dark. Fix: a much smaller, soft falloff, and a pool of light on
   the paving. Also re-measure the night frame time: the 04:30 run gave 12.6 ms before the palace existed (machine under load),
   against a budget of about 6 ms.
