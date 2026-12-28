# The front hall measured from visitors' photos

How `gen/shell-measured.npz` came about (28 Dec 2026). Kept so that it can be done again with more photos. The photos themselves are not here (`places/shapur-cave/refs/`,
addresses in SOURCES.md); run the scripts in a work folder that has them as `refs/`, with `cams.json` beside them. Unrolled photos are for reading only and never leave that folder.

| Script | What it does |
|---|---|
| `base.py` | a first smooth shell, laid out by true length (rows from the mouth inwards, columns from the east foot over the vault to the west foot). `OLD_GEN` = folder of `gen/` as it was at commit ea7b6c9a, whose `shell.py` it reads |
| `pose.py` | the camera of one more photo, from points it shares with solved ones, through the shell; keep it only with a median error under some 1.5 pixels |
| `mvs.py` | compares all photos through the shell, moved out and in along its normal in small steps; the depth where two or more agree, smoothed along rows and columns |
| `cloud.py`, `fit.py`, `upd.py` | the agreeing points of several sweeps as one cloud; a smooth base fitted to it; the shell moved on to what a sweep measured |
| `tones.py` | light and dark finer than half a metre, the statue and people masked, each place from the photos that see it best: in the cave's soft light, high is light and deep is dark |
| `cams.json` | the solved cameras: 23 from the statue's solve (`blender/survey/`), three posed here |

**Learned.** Moving the shell again and again along its own normals folds the west wall: after each round fit a smooth base to the cloud and sweep from there. Coarse first (grid 0.2 m, 1.6 m out
and in), then finer. The comparison gives shapes down to some 10 to 15 cm; finer stone comes from the tones, whose **place is the photos' and whose depth is our choice**. Photos whose sides are cropped
do not pose: four were left out rather than forced in.
