# Build log: PROGRESS-pass1.log (last written 2026-12-15)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
17:22 start: read brief, repo, engine
17:29 refs: ~90 photos (Commons category Kandovan, Osku; travel mag; news agency sets). Classic view = across the valley at the cone band above the houses
- built first pass: terrain (stream, house terraces, cone band, ash, grassy hill), 552 cones -> clustered ~120 cones (lathe with flutes, lumps, shoulders, lean), houses (brick/rubble/mud, windows, doors, balconies), trees3d (poplar/willow/walnut), stream, terrace walls, poles; sun shadows baked by ray-march through cones; night lamp light baked per vertex. frame ~6-7.6 ms day (headless 2560x1600), start-up ~1.3 s
- fixed cone openings (mirrored frame was back-face culled); paler tuff, fewer pocks, denser village. frame 6.0 ms
- night: hill near-black blue-grey, more lamp points (house lamps), moon clear of the ridge; camera lifted (y 46) so trees fill only the foot; sharper flutes
- final: frame 5.75 ms day / 5.24 ms night (headless 2560x1600, machine under heavy load), phone 4.3 ms; start-up ~1.1-1.3 s; no console errors (only the favicon 404)
- matched refs: travel-mag set (a-22 classic noon view, a-11, a-17 cone close-up, a-7 night), Commons night panorama, news-agency sets c19/c28/c29/c32 (layout, cone clusters, houses), c48
- still differs: cones' flutes softer than real (no sharp knife-edge ridges); pocks a bit uniform; houses are clean boxes (no clutter, satellite dishes, laundry, wires); no people, cars or animals; hill grass is one even texture; no colourful cone floodlight seen in some night photos
DONE
```
