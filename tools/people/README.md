# The draped figures' generators

They make `src/lib/people/draped/data/*.js` with Blender 5.3 run without its window (its own Python with numpy; nothing downloaded). Measures are from the library's own
bodies (`src/lib/people/README.md`), standard body proportions and what photographs show; nobody's likeness.

- `sdfkit.py` volumes and their skins; `head.py`, `hand.py`, `shoe.py`, `hair.py` the sculpted parts; `body.py` the body the cloth lies on, its bones and the postures (`POSE`).
- `wear.py` the patterns (shirt, manteau, trousers); `cloth.py` sewing and draping; `drape.py <posture> <garment> <cell of the cloth, m>` one garment on one posture; `veil.py` scarf and chador.
- `assemble.py` puts a figure together and bakes its light; `ship.py -- <posture> <close|near> <out.gz>` thins it, gives limb weights and slots, packs it; `look.py` quick pictures.
- `sh tools/people/build.sh` makes everything (each garment takes minutes; draped cloth is kept in `tools/people/out/mesh`, git-ignored); `build.sh ship` only packs again.
