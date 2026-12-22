// The crystal chandeliers of the interior (d02, d05, d08, d10, d11, e08): a small one for the riwaqs, two tiers of curved
// glass arms with candle bulbs under strings of drops; the green glass ones before the corners of the tomb chamber, whose
// arms droop and turn up again with a bulb at each end; and the great one under the inner dome: a solid pear of crystal
// strings 4.9 m across and 7.2 m tall, narrowing to a neck with a crown of plumes. Geometry and materials are made once
// for each kind and shared by every chandelier hung from it.
import { Float32BufferAttribute, Sprite, SpriteMaterial, AdditiveBlending, Group, Mesh, InstancedMesh, LOD, Object3D, OctahedronGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TubeGeometry, QuadraticBezierCurve3, CubicBezierCurve3, Vector2, Vector3, MeshBasicMaterial, MeshStandardMaterial, Color, CanvasTexture, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, glowTexture } from '../../tex.js';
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
  for (let x = 0; x < 512; x += 9) { const o = R() * 14; for (let y = -14; y < 526; y += 13) { const v = R(); g.fillStyle = v < 0.22 ? '#94713a' : v < 0.55 ? '#e2c68c' : v < 0.85 ? '#fff0cc' : '#ffffff'; g.beginPath(); g.ellipse(x + 4.5, y + o, 2.2 + v * 1.6, 7, 0, 0, 7); g.fill(); } }   // upright strands of drops (d11)
  for (let i = 0; i < 170; i++) { g.fillStyle = '#fffdf4'; g.beginPath(); g.arc(R() * 512, R() * 512, 2.5 + R() * 3.5, 0, 7); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.repeat.set(5, 3); t.anisotropy = 8; return t;
}
const arm = (a, pts, r) => { const f = ([x, y]) => new Vector3(Math.cos(a) * x, y, Math.sin(a) * x), c = pts.length === 3 ? new QuadraticBezierCurve3(...pts.map(f)) : new CubicBezierCurve3(...pts.map(f)); return new TubeGeometry(c, r > 0.02 ? 9 : 7, r, r > 0.02 ? 4 : 3, false); };
const lathe = (p, n = 16) => new LatheGeometry(p.map(([r, y]) => new Vector2(r, y)), n);

// hung by the foot of its stem at y = 0, hanging down: [{ geometry, material, at?: [positions], tint? }]
function parts(M, kind) {
  const out = [], bulbs = [], drops = [], gold = [], glass = [], R = rng(31), ringDrops = (r, y, gap) => { const n = Math.round(6.283 * r / gap); for (let i = 0; i < n; i++) drops.push([Math.cos(i / n * 6.283) * r, y, Math.sin(i / n * 6.283) * r]); };
  if (kind === 'green') {   // d11: from a chased bronze dish dark green arms sweep out, dip and rise, each with a tall flared cup of lime glass and a lamp in it, in four tiers
    gold.push(lathe([[0.001, -2.3], [0.1, -2.26], [0.3, -2.16], [0.36, -2.06], [0.3, -2.0], [0.08, -1.96], [0.05, -1.4], [0.11, -1.2], [0.05, -1.0], [0.1, -0.6], [0.03, -0.4], [0.03, 0]], 20));
    for (const [r, y, n, o] of [[1.35, -1.72, 16, 0], [1.08, -1.32, 14, 0.5], [0.78, -0.92, 11, 0.2], [0.46, -0.55, 7, 0.6]]) for (let i = 0; i < n; i++) { const a = (i + o) / n * 6.283; glass.push(arm(a, [[0.2, -2.0], [r * 0.72, -2.02 - 0.1 * r], [r * 1.12, y - 0.62], [r, y]], 0.024)); bulbs.push([Math.cos(a) * r, y + 0.14, Math.sin(a) * r]); for (let k = 0; k < 6; k++) { const b = k / 6 * 6.283; drops.push([Math.cos(a) * r + Math.cos(b) * 0.075, y - 0.07, Math.sin(a) * r + Math.sin(b) * 0.075]); } }
  } else if (kind === 'great') {
    const P = [[0.02, -7.2], [1.0, -7.12], [1.75, -6.8], [2.25, -6.25], [2.45, -5.6], [2.34, -5.0], [1.98, -4.35], [1.5, -3.65], [1.06, -2.9], [0.76, -2.1], [0.56, -1.3], [0.44, -0.55]];   // a pear with a long hollow neck (d11)
    const m = new MeshBasicMaterial({ map: strings(), color: '#fff0d6', toneMapped: false }); out.push([lathe(P, 56), m]);
    for (let i = 1; i < P.length - 1; i++) for (const t of [0, 0.5]) { const r = P[i][0] + (P[i + 1][0] - P[i][0]) * t, y = P[i][1] + (P[i + 1][1] - P[i][1]) * t; ringDrops(r + 0.05, y - 0.05, 0.13); } ringDrops(0.6, -7.22, 0.13); ringDrops(1.3, -7.1, 0.13);
    // rings of small lamps on the shoulder and round the neck, hanging rods round the widest part, a chased gold boss below (d11)
    const ringB = (r, y, n) => { for (let i = 0; i < n; i++) bulbs.push([Math.cos(i / n * 6.283) * r, y, Math.sin(i / n * 6.283) * r]); }; for (const [r, y] of [[0.52, -0.95], [0.62, -1.45], [0.77, -2.0], [0.97, -2.6], [1.27, -3.2], [1.64, -3.8], [2.04, -4.4], [2.38, -5.0]]) ringB(r, y, Math.round(r * 16)); ringB(0.75, 0.1, 14); ringB(0.55, 0.45, 10);
    for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; glass.push(new CylinderGeometry(0.012, 0.007, 1.5 - 0.25 * (i % 3), 4).translate(Math.cos(a) * 2.5, -6.05 + 0.12 * (i % 3), Math.sin(a) * 2.5)); } for (const [q, y0, n] of [[1.9, -7.0, 44], [1.3, -7.35, 30]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283; glass.push(new CylinderGeometry(0.011, 0.007, 0.8, 4).translate(Math.cos(a) * q, y0, Math.sin(a) * q)); }
    gold.push(lathe([[0.001, -7.62], [0.16, -7.56], [0.3, -7.42], [0.34, -7.3], [0.26, -7.2]], 18));
    gold.push(lathe([[0.3, -0.6], [0.36, -0.5], [0.2, -0.3], [0.32, -0.12], [0.12, 0]])); for (let i = 0; i < 18; i++) glass.push(arm(i / 18 * 6.283, [[0.2, -0.5], [0.7, 0.5], [1.15, 0.05], [1.25, -0.5]], 0.018)); ringDrops(1.25, -0.55, 0.15); ringDrops(0.95, -0.2, 0.15);
  } else {
    const tiers = [[1.05, -1.8, 16], [0.75, -1.3, 12], [0.42, -0.85, 8]];
    gold.push(lathe([[0.02, -2.15], [0.1, -2.05], [0.05, -1.95], [0.16, -1.8], [0.06, -1.6], [0.09, -1.2], [0.05, -0.9], [0.12, -0.55], [0.03, -0.35], [0.03, 0]], 10));
    for (const [r, y, n] of tiers) for (let i = 0; i < n; i++) { const a = (i + (n === 12 ? 0.5 : 0)) / n * 6.283; gold.push(arm(a, [[0.06, y + 0.1], [r * 0.6, y - 0.32], [r * 0.95, y - 0.2], [r, y + 0.02]], 0.013)); const p = [Math.cos(a) * r, y + 0.09, Math.sin(a) * r]; bulbs.push(p); for (const [dx, dy] of [[0, -0.14], [-0.12, -0.17], [0.0, -0.24], [0.05, -0.05], [-0.06, -0.08]]) drops.push([p[0] * (1 + dx), p[1] + dy, p[2] * (1 + dx)]); }
    for (const [r, y] of [[0.5, -0.7], [0.32, -0.45], [0.42, -2.0], [0.24, -2.14]]) { ringDrops(r, y, 0.075); ringDrops(r * 0.92, y - 0.08, 0.085); }
    for (let i = 0; i < 12; i++) for (let k = 1; k < 7; k++) { const a = i / 12 * 6.283, t = k / 7; drops.push([Math.cos(a) * (0.32 + 0.63 * t), -0.5 - 1.2 * t - 0.22 * Math.sin(t * 3.14), Math.sin(a) * (0.32 + 0.63 * t)]); }
  }
  // the riwaq kind is a solid mass of cut glass (d05, e08): a bowl of strings under the arms and a bell of them above
  if (kind === 'small') { const t = strings(); t.repeat.set(4, 1); out.push([mergeGeometries([lathe([[0.02, -2.42], [0.3, -2.34], [0.55, -2.18], [0.68, -1.98], [0.7, -1.8]], 24), lathe([[0.62, -1.62], [0.42, -1.2], [0.24, -0.75], [0.12, -0.42]], 24)]), new MeshBasicMaterial({ map: t, color: '#e9e6e0', toneMapped: false, side: 2 })]); }
  const G = (l) => mergeGeometries(l.map((x) => (x.index ? x.toNonIndexed() : x)));
  out.push([G(gold), M.goldIn]); if (glass.length) out.push([G(glass), kind === 'green' ? new MeshStandardMaterial({ color: '#1d4a1c', emissive: '#1c4d14', emissiveIntensity: 0.3, roughness: 0.12 }) : new MeshBasicMaterial({ color: '#f2e6c8' })]);
  const tint = kind === 'green' ? ['#5fd04a', '#2f8f28', '#d0ffa0'] : ['#fff3d8', '#e9d6ae', '#ffffff'], cols = drops.map((_, i) => new Color(tint[i % 3]).multiplyScalar(0.55 + R() * 0.65));
  out.push([new OctahedronGeometry(kind === 'great' ? 0.045 : 0.026).scale(1, 1.7, 1), new MeshBasicMaterial(), drops, cols]);
  // the green kind's cups: lime glass, brightest low down where the lamp stands, dark at the foot
  if (kind === 'green') { const g = lathe([[0.02, -0.02], [0.05, 0], [0.066, 0.05], [0.068, 0.13], [0.074, 0.2], [0.104, 0.285]], 8), p = g.attributes.position, c = new Float32Array(p.count * 3), q = new Color(), A = new Color('#2f7d1a'), B = new Color('#b4ee3e'); for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = Math.max(0, 1 - Math.abs(y - 0.13) / 0.16); q.copy(A).lerp(B, k); q.toArray(c, i * 3); } g.setAttribute('color', new Float32BufferAttribute(c, 3)); out.push([g, new MeshBasicMaterial({ vertexColors: true, side: 2, forceSinglePass: true, transparent: true, opacity: 0.72, depthWrite: false }), bulbs.map(([x, y, z]) => [x, y - 0.14, z])]); }
  if (bulbs.length) out.push([lathe([[0.02, -0.07], [0.02, 0], [0.032, 0.05], [0.001, 0.13]], 5), new MeshBasicMaterial({ color: kind === 'green' ? '#eaffb8' : '#fff4d6', toneMapped: false }), bulbs]);
  return out;
}

const CACHE = new WeakMap();
// hung by the top of its stem (`stem` metres long) at the origin
export function chandelier(M, kind = 'small', stem = 1) {
  let c = CACHE.get(M); if (!c) CACHE.set(M, c = {}); const K = (c[kind] ||= parts(M, kind)), g = new Group(), h = new LOD(), d = new Object3D(); h.position.y = -stem; g.add(h);
  const fine = []; for (const [geo, mat, at, cols] of K) { let m; if (at) { m = new InstancedMesh(geo, mat, at.length); at.forEach((p, i) => { d.position.set(...p); d.rotation.y = i; d.updateMatrix(); m.setMatrixAt(i, d.matrix); if (cols) m.setColorAt(i, cols[i]); }); } else m = new Mesh(geo, mat); h.add(m); if (at) fine.push([m, cols ? 13 : 24]); else if (mat === M.goldIn || (kind === 'green' && !at)) fine.push([m, 32]); }
  // far off, what is thinner than a pixel is not drawn: drops, then bulbs, then arms; the bowl of strings and the glow stay
  if (kind !== 'great') h.update = (cam) => { const q = h.matrixWorld.elements, e = cam.matrixWorld.elements, r = Math.hypot(q[12] - e[12], q[13] - e[13], q[14] - e[14]) / (cam.projectionMatrix.elements[5] || 1) * 1.43; for (const [m, far] of fine) m.visible = r < far * (kind === 'green' ? 1.6 : 1); };
  if (kind === 'green') { c.glowG ||= new SpriteMaterial({ map: glowTexture(), color: '#9cf060', transparent: true, opacity: 0.2, blending: AdditiveBlending, depthWrite: false }); const q = new Sprite(c.glowG); q.position.y = -1.3; q.scale.setScalar(3.6); q.raycast = () => {}; h.add(q); } else { c.glow ||= new SpriteMaterial({ map: glowTexture(), color: '#ffe9c4', transparent: true, opacity: 0.32, blending: AdditiveBlending, depthWrite: false }); const q = new Sprite(c.glow); q.position.y = kind === 'great' ? -4.6 : -1.5; q.scale.setScalar(kind === 'great' ? 10 : 4.2); q.raycast = () => {}; h.add(q); }
  c.stem ||= new CylinderGeometry(0.018, 0.018, 1, 5).translate(0, -0.5, 0); const s = new Mesh(c.stem, M.goldIn); s.scale.y = stem; g.add(s); void SphereGeometry; g.traverse((o) => { o.userData.noCollide = true; }); return g;
}
export function build(ctx) { return chandelier(shared(ctx).M, 'great'); }
