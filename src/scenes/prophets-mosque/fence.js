// The metal fence round the courts and its gates (fence03-fence08): between granite piers of 4 m with rounded heads, on a granite foot
// wall, dark green panels in three parts, a lattice of waved bars between two rows of eight-pointed stars, gilded spikes on top; the
// leaves of the gates stand open; a small domed granite house beside every group of gates. Line and gates: OpenStreetMap (plan.js, FENCE);
// sizes read against people in fence05 and fence06, to about 10 %. The photos are of about 1997-2005.
import { Group, InstancedMesh, Mesh, Object3D, PlaneGeometry, CanvasTexture, SRGBColorSpace, MeshStandardMaterial, DoubleSide, Shape, Path } from 'three';
import { K } from './surface.js';
import { at, box, lathe, panel, extrude, merge, frame } from './kit.js';
import { FENCE, COURT_GATES } from './plan.js';

export const meta = {
  id: 'prophets-mosque/fence', name: { fa: 'نردهٔ صحن‌ها و دروازه‌هایش', en: 'The fence of the courts and its gates' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 660, d: 547, h: 5.9 }, sources: ['places/prophets-mosque/NOTES.md#fence'], budget: { tris: 90000 },
};
const PITCH = 7.6, PIER = 0.82, FOOT = 0.85, TOP = 3.3, OPEN = 7.4;

// one panel 6.8 m wide, from the foot wall to the spikes' points, drawn once: 1 m is 150 px
function drawing() {
  const s = 150, W = 6.8 * s, H = 2.75 * s, c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.scale(1024 / W, 512 / H); g.lineCap = 'round';
  const y1 = H - 0.05 * s, y0 = 0.3 * s, green = '#12362f';
  g.strokeStyle = g.fillStyle = green; const bar = (x, y, w, h) => g.fillRect(x, y, w, h);
  for (const [y, h] of [[y0, 0.13], [y0 + 0.52 * s, 0.06], [y1 - 0.5 * s, 0.06], [y1 - 0.08 * s, 0.13]]) bar(0, y, W, h * s);
  for (const [x, w] of [[0, 0.1], [1.5, 0.2], [3.32, 0.16], [5.1, 0.2], [6.7, 0.1]]) bar(x * s, y0, w * s, y1 - y0);
  const star = (x, y, r) => { g.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2, q = i % 2 ? r * 0.76 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.stroke(); };
  for (const y of [y0 + 0.33 * s, y1 - 0.24 * s]) for (let i = 0; i < 16; i++) { const x = (i + 0.5) * W / 16; g.lineWidth = 9; g.strokeStyle = green; star(x, y, 23); g.lineWidth = 2.5; g.strokeStyle = '#a98a3c'; star(x, y, 18); g.strokeStyle = green; g.lineWidth = 6; for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.beginPath(); g.moveTo(x + a * 17, y + b * 17); g.lineTo(x + a * 31, y + b * 31); g.stroke(); } }
  g.lineWidth = 6.5; const a = y0 + 0.58 * s, b = y1 - 0.5 * s, n = 4, h = (b - a) / n;   // waved uprights, touching their neighbours by turns
  for (let i = 0; i <= 46; i++) { const x = i * W / 46, m = i % 2 ? 1 : -1; g.beginPath(); for (let k = 0; k <= n * 2; k++) { const e = (k % 2 ? 1 : -1) * m * 8.5, y = a + k * h / 2; if (k) g.lineTo(x + e, y - h * 0.13); else g.moveTo(x + e, y); g.lineTo(x + e, y + h * 0.13); } g.stroke(); }
  g.fillStyle = '#d9a441'; for (let i = 0; i < 28; i++) { const x = (i + 0.5) * W / 28; g.beginPath(); g.moveTo(x - 6, y0 + 2); g.lineTo(x - 7, y0 - 9); g.lineTo(x, 2); g.lineTo(x + 7, y0 - 9); g.lineTo(x + 6, y0 + 2); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// a pier: a foot, the shaft with chamfered shoulders, the rounded head, a brass lantern
function pier() {
  return merge([box(1.0, 0.3, 1.0, 0, 0.15, 0, K.GRANITE), box(PIER, 3.3, PIER, 0, 1.65, 0, K.GRANITE), box(PIER + 0.1, 0.12, PIER + 0.1, 0, 3.36, 0, K.GRANITE), lathe([[0.42, 3.4], [0.44, 3.72], [0.38, 3.92], [0.24, 4.06], [0, 4.12]], 14, K.GRANITE), lathe([[0.05, 4.1], [0.08, 4.18], [0, 4.32]], 8, K.BRONZE),
    ...[-1, 1].flatMap((s) => [box(0.3, 0.42, 0.24, 0, 2.75, s * 0.56, K.LANTERN), box(0.36, 0.06, 0.3, 0, 2.99, s * 0.56, K.GOLD), box(0.36, 0.06, 0.3, 0, 2.52, s * 0.56, K.GOLD)])]);
}
// the gate house: a square body 3.1 m across with an arched, grated window in each side, round openings, a dome
function house() {
  const G = [box(3.3, 0.7, 3.3, 0, 0.35, 0, K.GRANITE)], w = 1.0, sh = new Shape(); sh.moveTo(-1.5, 0.7); sh.lineTo(1.5, 0.7); sh.lineTo(1.5, 3.7); sh.quadraticCurveTo(1.45, 5.1, 0, 5.35); sh.quadraticCurveTo(-1.45, 5.1, -1.5, 3.7); sh.lineTo(-1.5, 0.7);
  const o = new Path(); o.moveTo(-w / 2, 1.2); o.lineTo(w / 2, 1.2); o.lineTo(w / 2, 2.8); o.absarc(0, 2.8, w / 2, 0, Math.PI, false); o.lineTo(-w / 2, 1.2); const r = new Path(); r.absarc(0, 4.35, 0.28, 0, Math.PI * 2, true); sh.holes.push(o, r);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; for (const g of [at(extrude(sh, 0.3, K.GRANITE, 10), 0, 0, 1.25), at(panel(w, 1.6, 0.05, K.LATTICE, 0, 8), 0, 1.2, 1.32), at(frame(w, 1.6, 0.1, 0.08, K.IRON, 0, 10), 0, 1.2, 1.54), box(0.5, 0.5, 0.05, 0, 4.35, 1.51, K.GLASS)]) G.push(at(g, 0, 0, 0, a)); }
  G.push(lathe([[1.62, 3.6], [1.55, 4.2], [1.3, 4.85], [0.85, 5.35], [0.3, 5.58], [0, 5.62]], 24, K.GRANITE), lathe([[0.07, 5.58], [0.13, 5.68], [0.05, 5.8], [0.12, 5.92], [0, 6.05]], 10, K.BRONZE)); return merge(G);
}

export function fence(U) {
  const g = new Group(), o = new Object3D(), P = [], S = [], L = [], B = [], n = FENCE.length, cuts = FENCE.map(() => []);
  // every gate on its nearest stretch; openings of one group side by side
  for (const [nums, x, z] of COURT_GATES) { let best = [1e9]; FENCE.forEach(([ax, az], i) => { const [bx, bz] = FENCE[(i + 1) % n], l = Math.hypot(bx - ax, bz - az), t = Math.max(0, Math.min(l, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)), d = Math.hypot(ax + (bx - ax) * t / l - x, az + (bz - az) * t / l - z); if (d < best[0] - 0.01) best = [d, i, t, l]; });
    const [, i, t, l] = best, w = nums.length * (OPEN + PIER), m = Math.max(w / 2 + PIER, Math.min(l - w / 2 - PIER, t)); cuts[i].push([m - w / 2, m + w / 2, nums.length]); }
  FENCE.forEach(([ax, az], i) => {
    const [bx, bz] = FENCE[(i + 1) % n], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, ry = Math.atan2(-uz, ux), put = (list, t, a = 0, w = 1, off = 0) => list.push([ax + ux * t - uz * off, az + uz * t + ux * off, ry + a, w]);
    let s = 0; put(P, 0); const run = (a, b) => { const k = Math.max(1, Math.round((b - a) / PITCH)), w = (b - a) / k; if (b - a < 1.2) return; for (let j = 0; j < k; j++) { put(S, a + (j + 0.5) * w, 0, (w - PIER) / 6.8); if (j) put(P, a + j * w); } };
    for (const [a, b, m] of cuts[i].sort((p, q) => p[0] - q[0])) { run(s, m > 1 ? a - 3.4 : a); for (let j = 0; j <= m; j++) put(P, a + j * (b - a) / m); for (let j = 0; j < m; j++) for (const e of [-1, 1]) { const t = a + (j + 0.5) * (b - a) / m + e * (OPEN / 2 - 0.05); put(L, t, Math.PI / 2, 3.5 / 6.8, 1.75); } if (m > 1) put(B, a - 2); s = b; }
    run(s, l);
  });
  const mk = (geo, mat, list, name) => { const im = new InstancedMesh(geo, mat, list.length); list.forEach(([x, z, a, w], i) => { o.position.set(x, 0, z); o.rotation.y = a; o.scale.set(w, 1, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = im.receiveShadow = true; im.name = name; im.userData.noReflect = true; g.add(im); return im; };
  const full = mk(pier(), U.mat, P, 'piers'), body = mk(house(), U.mat, B, 'houses');
  // beyond 60 m plain forms of the piers and gate houses are drawn; the full ones stay for explore mode, which reads them unseen
  const plain = merge([box(PIER, 3.9, PIER, 0, 1.95, 0, K.GRANITE), box(0.3, 0.4, 1.36, 0, 2.75, 0, K.GOLD)]), hut = merge([box(3.1, 4.4, 3.1, 0, 2.2, 0, K.GRANITE), lathe([[1.62, 4.2], [1.3, 4.85], [0.85, 5.35], [0, 5.62]], 10, K.GRANITE), box(1, 2, 3.16, 0, 2.2, 0, K.LATTICE), box(3.16, 2, 1, 0, 2.2, 0, K.LATTICE)]);
  const see = [[full, plain, P], [body, hut, B]].map(([f, l, list]) => { const near = mk(f.geometry, U.mat, list, 'near'), far = mk(l, U.mat, list, 'far'); near.userData.noCollide = far.userData.noCollide = true; f.layers.disable(0); f.name = 'solid'; return { near, far, list }; }); let lx = 1e9, lz = 1e9, high = null;
  g.userData.look = (p) => { const up = p.y > 40; if (up === high && Math.hypot(p.x - lx, p.z - lz) < 8) return false; lx = p.x; lz = p.z; high = up;
    for (const { near, far, list } of see) { let a = 0, b = 0; for (const [x, z, r, w] of list) { o.position.set(x, 0, z); o.rotation.y = r; o.scale.set(w, 1, 1); o.updateMatrix(); if (!up && Math.hypot(x - p.x, z - p.z) < 60) near.setMatrixAt(a++, o.matrix); else far.setMatrixAt(b++, o.matrix); } for (const [m, n] of [[near, a], [far, b]]) { m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); } } } return true; };
  mk(merge([box(6.84, FOOT, 0.5, 0, FOOT / 2, 0, K.GRANITE), box(6.84, 0.1, 0.6, 0, FOOT, 0, K.GRANITE)]), U.mat, S, 'foot'); 
  const m = new MeshStandardMaterial({ map: drawing(), alphaTest: 0.4, side: DoubleSide, roughness: 0.5, metalness: 0.25 });
  mk(new PlaneGeometry(6.8, 2.75).translate(0, FOOT + 0.05 + 2.75 / 2, 0), m, S, 'panels'); mk(new PlaneGeometry(6.8, 2.95).translate(0, 0.12 + 2.95 / 2, 0), m, L, 'leaves');
  g.userData.count = { piers: P.length, sections: S.length, leaves: L.length, houses: B.length }; return g;
}

// alone: a gate house, two sections and an open gate
import { partU, partRoot } from './surface.js';
export function build() {
  const U = partU(), g = new Group(), m = new MeshStandardMaterial({ map: drawing(), alphaTest: 0.4, side: DoubleSide, roughness: 0.5, metalness: 0.25 }), add = (q, mat, x, z = 0, a = 0) => { const e = new Mesh(q, mat); e.position.set(x, 0, z); e.rotation.y = a; g.add(e); };
  for (const x of [0, 7.6, 15.2]) add(pier(), U.mat, x); for (const x of [3.8, 11.4]) { add(merge([box(6.84, FOOT, 0.5, 0, FOOT / 2, 0, K.GRANITE), box(6.84, 0.1, 0.6, 0, FOOT, 0, K.GRANITE)]), U.mat, x); add(new PlaneGeometry(6.8, 2.75).translate(0, FOOT + 0.05 + 2.75 / 2, 0), m, x); }
  add(house(), U.mat, 18.4); return partRoot(U, g);
}
