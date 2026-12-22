// The crystal chandeliers of the interior (d02, d05, d08, d10, d11, e08): a small one for the riwaqs, two tiers of curved
// glass arms with candle bulbs under strings of drops; the green glass ones before the corners of the tomb chamber, whose
// arms droop and turn up again with a bulb at each end; and the great one under the inner dome: a solid pear of crystal
// strings 4.9 m across and 7.2 m tall, narrowing to a neck with a crown of plumes. Geometry and materials are made once
// for each kind and shared by every chandelier hung from it.
import { Group, Mesh, InstancedMesh, Object3D, OctahedronGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TubeGeometry, QuadraticBezierCurve3, CubicBezierCurve3, Vector2, Vector3, MeshBasicMaterial, MeshStandardMaterial, Color, CanvasTexture, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/chandelier', name: { fa: 'لوستر بلور', en: 'Crystal chandelier' },
  kind: 'prop', place: 'imam-ali-shrine', made: 'code',
  size: { w: 4.9, d: 4.9, h: 8.2 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-tomb-chamber', 'reference photos d05, d10, d11, e08 (SOURCES.md)'],
  budget: { tris: 60000 },
};

// strings of cut drops, bright with the lamps behind them: vertical rows of beads with sparks
function strings() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'), R = rng(9); g.fillStyle = '#b8955c'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16) for (let x = 0; x < 512; x += 10) { const v = R(), o = (y / 16) % 2 * 5; g.fillStyle = v < 0.2 ? '#6e4c20' : v < 0.55 ? '#d8b878' : v < 0.85 ? '#ffe9ba' : '#ffffff'; g.beginPath(); g.ellipse(x + o + 5, y + 8, 3 + v * 1.4, 6.5, 0, 0, 7); g.fill(); }
  for (let y = 0; y < 512; y += 64) { g.fillStyle = 'rgba(80,50,15,0.35)'; g.fillRect(0, y, 512, 7); } for (let i = 0; i < 170; i++) { g.fillStyle = '#fffdf4'; g.beginPath(); g.arc(R() * 512, R() * 512, 2.5 + R() * 3.5, 0, 7); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.repeat.set(5, 3); t.anisotropy = 8; return t;
}
const arm = (a, pts, r) => { const f = ([x, y]) => new Vector3(Math.cos(a) * x, y, Math.sin(a) * x), c = pts.length === 3 ? new QuadraticBezierCurve3(...pts.map(f)) : new CubicBezierCurve3(...pts.map(f)); return new TubeGeometry(c, 9, r, 5, false); };
const lathe = (p, n = 16) => new LatheGeometry(p.map(([r, y]) => new Vector2(r, y)), n);

// hung by the foot of its stem at y = 0, hanging down: [{ geometry, material, at?: [positions], tint? }]
function parts(M, kind) {
  const out = [], bulbs = [], drops = [], gold = [], glass = [], R = rng(31), ringDrops = (r, y, gap) => { const n = Math.round(6.283 * r / gap); for (let i = 0; i < n; i++) drops.push([Math.cos(i / n * 6.283) * r, y, Math.sin(i / n * 6.283) * r]); };
  if (kind === 'great') {
    const P = [[0.02, -7.2], [1.0, -7.12], [1.75, -6.8], [2.25, -6.25], [2.45, -5.6], [2.38, -4.9], [2.1, -4.1], [1.7, -3.2], [1.28, -2.3], [0.85, -1.5], [0.5, -0.9], [0.34, -0.55]];
    const m = new MeshBasicMaterial({ map: strings(), color: '#fff0d6', toneMapped: false }); out.push([lathe(P, 56), m]);
    for (let i = 1; i < P.length - 1; i++) for (const t of [0, 0.5]) { const r = P[i][0] + (P[i + 1][0] - P[i][0]) * t, y = P[i][1] + (P[i + 1][1] - P[i][1]) * t; ringDrops(r + 0.05, y - 0.05, 0.13); } ringDrops(0.6, -7.22, 0.13); ringDrops(1.3, -7.1, 0.13);
    gold.push(lathe([[0.3, -0.6], [0.36, -0.5], [0.2, -0.3], [0.32, -0.12], [0.12, 0]])); for (let i = 0; i < 18; i++) glass.push(arm(i / 18 * 6.283, [[0.2, -0.5], [0.7, 0.5], [1.15, 0.05], [1.25, -0.5]], 0.018)); ringDrops(1.25, -0.55, 0.15); ringDrops(0.95, -0.2, 0.15);
  } else {
    const green = kind === 'green', tiers = green ? [[1.15, -1.7, 14], [0.8, -1.05, 10]] : [[0.95, -1.75, 12], [0.6, -1.15, 8]];
    gold.push(lathe([[0.02, -2.15], [0.1, -2.05], [0.05, -1.95], [0.16, -1.8], [0.06, -1.6], [0.09, -1.2], [0.05, -0.9], [0.12, -0.55], [0.03, -0.35], [0.03, 0]], 10));
    for (const [r, y, n] of tiers) for (let i = 0; i < n; i++) { const a = (i + (n === 8 || n === 10 ? 0.5 : 0)) / n * 6.283; (green ? glass : gold).push(arm(a, green ? [[0.06, y + 0.25], [r * 0.55, y + 0.55], [r * 0.75, y - 0.55], [r, y + 0.02]] : [[0.06, y + 0.1], [r * 0.6, y - 0.32], [r * 0.95, y - 0.2], [r, y + 0.02]], green ? 0.022 : 0.013)); const p = [Math.cos(a) * r, y + 0.09, Math.sin(a) * r]; bulbs.push(p); for (const [dx, dy] of [[0, -0.14], [-0.12, -0.17], [0.0, -0.24]]) drops.push([p[0] * (1 + dx), p[1] + dy, p[2] * (1 + dx)]); }
    for (const [r, y] of green ? [[0.45, -0.75], [0.3, -0.5]] : [[0.5, -0.7], [0.32, -0.45], [0.42, -2.0], [0.24, -2.14]]) { ringDrops(r, y, 0.075); ringDrops(r * 0.92, y - 0.08, 0.085); }
    if (!green) for (let i = 0; i < 12; i++) for (let k = 1; k < 7; k++) { const a = i / 12 * 6.283, t = k / 7; drops.push([Math.cos(a) * (0.32 + 0.63 * t), -0.5 - 1.2 * t - 0.22 * Math.sin(t * 3.14), Math.sin(a) * (0.32 + 0.63 * t)]); }
  }
  const G = (l) => mergeGeometries(l.map((x) => (x.index ? x.toNonIndexed() : x)));
  out.push([G(gold), M.goldIn]); if (glass.length) out.push([G(glass), kind === 'green' ? new MeshStandardMaterial({ color: '#1f7a34', emissive: '#1c8a3a', emissiveIntensity: 0.5, roughness: 0.15 }) : new MeshBasicMaterial({ color: '#f2e6c8' })]);
  const tint = kind === 'green' ? ['#3fd05a', '#1f8f38', '#b4ffb0'] : ['#fff3d8', '#e9d6ae', '#ffffff'], cols = drops.map((_, i) => new Color(tint[i % 3]).multiplyScalar(0.55 + R() * 0.65));
  out.push([new OctahedronGeometry(kind === 'great' ? 0.045 : 0.026).scale(1, 1.7, 1), new MeshBasicMaterial(), drops, cols]);
  if (bulbs.length) out.push([lathe([[0.012, -0.07], [0.02, -0.07], [0.02, 0], [0.032, 0.05], [0.012, 0.1], [0.001, 0.13]], 6), new MeshBasicMaterial({ color: kind === 'green' ? '#c8ffc0' : '#fff4d6', toneMapped: false }), bulbs]);
  return out;
}

const CACHE = new WeakMap();
// hung by the top of its stem (`stem` metres long) at the origin
export function chandelier(M, kind = 'small', stem = 1) {
  let c = CACHE.get(M); if (!c) CACHE.set(M, c = {}); const K = (c[kind] ||= parts(M, kind)), g = new Group(), h = new Group(), d = new Object3D(); h.position.y = -stem; g.add(h);
  for (const [geo, mat, at, cols] of K) { let m; if (at) { m = new InstancedMesh(geo, mat, at.length); at.forEach((p, i) => { d.position.set(...p); d.rotation.y = i; d.updateMatrix(); m.setMatrixAt(i, d.matrix); if (cols) m.setColorAt(i, cols[i]); }); } else m = new Mesh(geo, mat); h.add(m); }
  c.stem ||= new CylinderGeometry(0.018, 0.018, 1, 5).translate(0, -0.5, 0); const s = new Mesh(c.stem, M.goldIn); s.scale.y = stem; g.add(s); void SphereGeometry; g.traverse((o) => { o.userData.noCollide = true; }); return g;
}
export function build(ctx) { return chandelier(shared(ctx).M, 'great'); }
