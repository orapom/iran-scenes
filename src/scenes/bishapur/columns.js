// The two votive columns (Apasay's monument, AD 266) on the W side of the city's N-S street. Each stands on its own
// stepped base (two steps and a moulded pedestal), the two bases on one low slab; the pair runs SW-NE, centres
// ~2.6 m apart. Shafts of stacked drums, 0.70 m across at the foot and 0.60 m at the top; shaft + capital ≈ 5.3 m,
// the whole ≈ 7 m (measured on b023 and b010 against the 0.70 m diameter). The NE column keeps a worn
// Corinthian-like capital; the SW one ends in a broken rough lump.
import { Group, Mesh, BoxGeometry, LatheGeometry, Vector2, IcosahedronGeometry, CylinderGeometry } from 'three';

export const PAIR = { axis: Math.PI / 4, half: 1.3 };   // SW-NE, half the distance between the centres

function shaftGeo() {
  const pts = [], H = 4.7, drums = [0, 0.95, 1.85, 2.8, 3.7, 4.7];
  pts.push(new Vector2(0, 0), new Vector2(0.43, 0), new Vector2(0.43, 0.06), new Vector2(0.40, 0.12), new Vector2(0.36, 0.2));   // the torus at the foot
  for (let i = 1; i <= 60; i++) {
    const y = 0.2 + (H - 0.2) * i / 60, t = y / H;
    let r = 0.35 - 0.05 * t + 0.012 * Math.sin(Math.PI * t);   // a slight swelling (entasis)
    for (const d of drums) if (Math.abs(y - d) < 0.035) r -= 0.012;   // the drum joints
    pts.push(new Vector2(r, y));
  }
  pts.push(new Vector2(0.33, H), new Vector2(0.33, H + 0.08), new Vector2(0, H + 0.08));   // the astragal
  return new LatheGeometry(pts, 28);
}
function capitalGeo() {
  const pts = [new Vector2(0, 0), new Vector2(0.31, 0), new Vector2(0.33, 0.12), new Vector2(0.38, 0.3), new Vector2(0.45, 0.45), new Vector2(0.5, 0.52), new Vector2(0, 0.52)];
  return new LatheGeometry(pts, 20);
}
function lumpGeo(seed) {
  const g = new IcosahedronGeometry(0.42, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 0.75 + 0.35 * Math.abs(Math.sin(x * 9.1 + seed) * Math.cos(z * 7.3 + y * 5.1));
    p.setXYZ(i, x * n * 1.1, y * n * 0.85, z * n * 1.1);
  }
  g.computeVertexNormals(); return g;
}

export function columns(mat, matDark) {
  const G = new Group();
  const c = Math.cos(PAIR.axis), s = Math.sin(PAIR.axis);
  // the slab under both bases (along the pair's axis)
  const slab = new Mesh(new BoxGeometry(2.6 + 2.9, 0.2, 2.9), matDark);
  slab.position.set(0, 0.1, 0); slab.rotation.y = PAIR.axis; G.add(slab);
  const tops = [];
  for (const k of [-1, 1]) {   // -1: SW, 1: NE
    const x = k * PAIR.half * c, z = -k * PAIR.half * s, B = new Group(); B.position.set(x, 0.2, z); B.rotation.y = PAIR.axis + 0.04 * k;
    const st1 = new Mesh(new BoxGeometry(2.4, 0.45, 2.4), mat); st1.position.y = 0.225;
    const st2 = new Mesh(new BoxGeometry(1.9, 0.45, 1.9), mat); st2.position.y = 0.675;
    const ped = new Mesh(new BoxGeometry(1.3, 0.42, 1.3), mat); ped.position.y = 1.11;
    const cap = new Mesh(new BoxGeometry(1.42, 0.08, 1.42), mat); cap.position.y = 1.36;   // the pedestal's moulded top
    const sh = new Mesh(shaftGeo(), mat); sh.position.y = 1.4;
    B.add(st1, st2, ped, cap, sh);
    if (k === 1) {
      const cp = new Mesh(capitalGeo(), mat); cp.position.y = 1.4 + 4.78;
      const ab = new Mesh(new BoxGeometry(0.95, 0.14, 0.95), mat); ab.position.y = 1.4 + 4.78 + 0.59; ab.rotation.y = 0.2;
      B.add(cp, ab);
    } else {
      const lp = new Mesh(lumpGeo(3), mat); lp.position.y = 1.4 + 4.78 + 0.28; B.add(lp);
    }
    tops.push(B);
    G.add(B);
  }
  // blocks fallen or set aside round the monument
  const blk = [[3.6, 0.3, 2.2, 0.9, 0.5, 0.6, 0.3], [-3.2, 0.25, -2.4, 0.7, 0.45, 0.5, 1.1], [4.4, 0.2, -1.2, 0.6, 0.4, 0.4, 0.7]];
  for (const [x, y, z, w, h, d, r] of blk) { const m = new Mesh(new BoxGeometry(w, h, d), matDark); m.position.set(x, y, z); m.rotation.set(0.05, r, 0.08); G.add(m); }
  const drum = new Mesh(new CylinderGeometry(0.33, 0.34, 0.8, 18), matDark); drum.position.set(-2.6, 0.33, 3.0); drum.rotation.set(Math.PI / 2, 0, 0.6); G.add(drum);
  G.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return G;
}
