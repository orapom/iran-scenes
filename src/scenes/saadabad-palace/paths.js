// The road and path network of the complex (layout.js PATHS, from OpenStreetMap): every service road, footpath,
// path and flight of steps inside the outline or within 25 m of it, and the city streets that touch it, laid on the
// ground (height.js) as ribbons a few centimetres up. Widths by class until each is measured (NOTES.md#paths):
// service roads 5 m (asphalt), footways 2.5 m (gravel or paving), paths 1.5 m (earth), steps 3 m (stone setts),
// streets 6-9 m. A first pass: the kerbs, gutters, the stone edging of the avenues, the steps as steps and the
// bridges over the river come with the grounds (PLAN.md, part "grounds/paths").
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Group } from 'three';
import { PATHS } from './layout.js';
import { groundY } from './height.js';
import { greenGround } from './green-palace/plan.js';
import { palaceGround } from './white-palace/levels.js';

export const meta = {
  id: 'saadabad-palace/paths', name: { fa: 'خیابان‌ها، راه‌ها و پلکان‌ها', en: 'Roads, paths and steps' },
  kind: 'terrain', place: 'saadabad-palace', made: 'code',
  size: { w: 1000, d: 1500, h: 130 },
  sources: ['places/saadabad-palace/NOTES.md#paths', 'src/scenes/saadabad-palace/layout.js (PATHS, OpenStreetMap)', 'places/saadabad-palace/refs/roads-paths'],
  budget: { tris: 30000 },
};

const LOOK = {
  asphalt: { color: 0x585a5c, roughness: 0.92 },
  gravel: { color: 0xa89c83, roughness: 1 },
  earth: { color: 0x8a7558, roughness: 1 },
  setts: { color: 0x9a9488, roughness: 0.85 },
  street: { color: 0x4f5153, roughness: 0.9 },
};
const lookOf = (p) => p.kind === 'steps' ? 'setts' : p.kind === 'path' ? 'earth'
  : p.kind === 'footway' ? (p.surface === 'paving_stones' || p.surface === 'sett' ? 'setts' : 'gravel')
  : (p.kind === 'service' ? 'asphalt' : 'street');
const LIFT = { asphalt: 0.06, gravel: 0.05, earth: 0.04, setts: 0.07, street: 0.05 };

// a polyline resampled every `step` metres
function resample(pts, step) {
  const out = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / step));
    for (let k = 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  return out;
}

function ribbon(p, lift, B) {
  if (p.tunnel) return;
  const P = resample(p.pts, 2), h = p.w / 2;
  for (let i = 0; i < P.length - 1; i++) {
    const [ax, az] = P[i], [bx, bz] = P[i + 1];
    if (palaceGround((ax + bx) / 2, (az + bz) / 2)?.d === 0 || greenGround((ax + bx) / 2, (az + bz) / 2)?.d === 0) continue;   // the White Palace's own forecourt lies there (white-palace/forecourt.js)
    const pa = P[Math.max(0, i - 1)], pb = P[Math.min(P.length - 1, i + 2)];
    const na = norm(bx - pa[0], bz - pa[1]), nb = norm(pb[0] - ax, pb[1] - az);
    const q = [[ax - na[1] * h, az + na[0] * h], [ax + na[1] * h, az - na[0] * h], [bx + nb[1] * h, bz - nb[0] * h], [bx - nb[1] * h, bz + nb[0] * h]];
    const y = q.map(([x, z]) => groundY(x, z) + lift);
    const v = (k) => B.pos.push(q[k][0], y[k], q[k][1]);
    v(0); v(1); v(2); v(0); v(2); v(3);
  }
}
const norm = (x, z) => { const L = Math.hypot(x, z) || 1; return [x / L, z / L]; };

export function build() {
  const g = new Group(); g.name = 'paths';
  const by = {};
  for (const p of PATHS) { const k = lookOf(p); (by[k] ||= { pos: [] }); ribbon(p, LIFT[k], by[k]); }
  for (const [k, B] of Object.entries(by)) {
    if (!B.pos.length) continue;
    const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(B.pos, 3));
    geo.computeVertexNormals();
    // the ribbons are wound either way: shade both sides, offset toward the eye so they never sink into the ground
    const m = new Mesh(geo, new MeshStandardMaterial({ ...LOOK[k], metalness: 0, side: 2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.name = `paths-${k}`; m.receiveShadow = true;
    g.add(m);
  }
  return g;
}
