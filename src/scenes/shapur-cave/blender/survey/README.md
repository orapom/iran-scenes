# How the statue was measured
The scripts behind `../survey.npz` (the stone as a field of distances), `../relief.npz` (its fine relief) and `../photo-cams.json`. They ran on 24 December 2026 (step 9 on the 25th), in a work folder
with the photos of `places/shapur-cave/SOURCES.md` in `refs/` (1920 px) and the full-size ones in `big/`; run them from there, in this order. Python 3 with numpy, scipy, OpenCV and PyTorch (a GPU helps); about 40 minutes.
The start volumes `vol-body.npz` and `vol-head.npz` are the grids of `../figure.py` and `../head.py`. No photo and no texture from one is in the output.

1. `1-match.py`: points that several photos share (SIFT, both ways, one geometry for each pair).
2. `2-solve.py`: all cameras and points together, with focal length, one radial term and a free optical centre for each photo; two cropped photos (st-hk2, st-pan43) are left out: they bent the breast by 15 mm.
3. `3-align.py`: into the statue's frame, by its 37 marks, size from the published 6.7 m.
4. `4-start.py`: the volumes moved smoothly onto the solved points.
5. `5-sweep.py <out> <start.npz> <range> <step> <window> <image scale> <cell> <slope radius>`: the surface is moved in and out and at every depth the photos are compared through it; then all depths go into one field. Runs: 13 cm / 5 mm on the volumes, then 2.4 cm / 2 mm.
6. `6-merge.py`: measured where measured, volumes elsewhere (most of the back). `look.py`: the field shaded, beside the photos.
7. `7-pack.py`: what the repo keeps; stray bits cut off, the concrete legs smoothed, the ragged breaks calmed.
8. `8-trace.py`: thin dark and light lines of the carving followed on seven photos, as polylines; cut into the stone they looked like gashes in wax, so since 25 December step 9 stands in their place. `back-camera.py`: the camera of the back's only sharp photo, from the statue's outline against the sky.
9. `9-relief.py <mesh.npz> <out.npz>`: folds, lids, curls, belts, breaks out of the tones of six full-size photos, 80 seconds. In the cave's soft light what is dark lies deep: tones cleared of brown specks and noise, split into bands of 1.5 to 40 mm, each turned
   into height in proportion to its width; every point takes the photo that sees it squarest and nearest. The mesh is `measured.load(relief.CELL)` as `P`, `Q` (`largest` piece). **Run it again whenever `../measured.py` changes** (the build stops if the counts differ).

**What went wrong first:** a photo cropped off its optical axis fits the others within a third of a pixel and still bends everything; only points seen from more than 25 degrees apart showed it. Compare depths of narrow pairs with those of wide ones before trusting a solve.
Heights solved point by point from light and shade (five settings, two mesh sizes) gave pits and blobs instead of folds: stains and light from all sides confuse it.
