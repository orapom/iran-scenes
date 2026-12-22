// The zarih: the gold and silver lattice shrine round the tomb (3.73 x 4.78 m, 3.96 m high), with fourteen arched
// windows for the Fourteen Infallibles, a stepped gilt cornice with rosettes, a crown of gold vases and domed corner
// columns. The tomb inside is only a covered shape in a green glow; the zarih's inscription bands stay chased scrollwork
// until each text is sourced.
import { CanvasTexture, CylinderGeometry, DoubleSide, Group, LatheGeometry, MeshStandardMaterial, RepeatWrapping, SphereGeometry, SRGBColorSpace, Vector2 } from 'three';
import { mats } from './kit/mats.js';
import { bins, box, plate, reveal } from './kit/geo.js';
import { archPts, normalCanvas } from './paint.js';
import { TOMB, ZARIH } from './plan.js';
export const meta = {
  id: 'imam-reza-shrine/zarih', name: { fa: 'ضریح مطهر', en: 'The zarih' }, kind: 'prop', place: 'imam-reza-shrine', made: 'code',
  size: { w: 4.1, d: 5.2, h: 4.9 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#zarih'], budget: { tris: 60000 },
};
function lattice() { // silver balls joined by turned bars, open between them: colour with holes, and its relief
  const N = 256, c = document.createElement('canvas'), h = document.createElement('canvas'); c.width = c.height = h.width = h.height = N; const g = c.getContext('2d'), q = h.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, N, N);
  for (const v of [64, 192]) for (const [w, col, lv] of [[38, '#8d9196', '#555'], [26, '#cfd2d6', '#8a8a8a'], [10, '#ffffff', '#b8b8b8']]) for (const [a, s] of [[g, col], [q, lv]]) { a.fillStyle = s; a.fillRect(v - w / 2, 0, w, N); a.fillRect(0, v - w / 2, N, w); }
  for (const x of [64, 192]) for (const y of [64, 192]) { let r = g.createRadialGradient(x - 14, y - 16, 2, x, y, 45); r.addColorStop(0, '#ffffff'); r.addColorStop(0.6, '#c3c7cb'); r.addColorStop(1, '#6f7378'); g.fillStyle = r; g.beginPath(); g.arc(x, y, 43, 0, 7); g.fill(); r = q.createRadialGradient(x, y, 2, x, y, 43); r.addColorStop(0, '#fff'); r.addColorStop(0.7, '#c0c0c0'); r.addColorStop(1, '#707070'); q.fillStyle = r; q.beginPath(); q.arc(x, y, 43, 0, 7); q.fill(); }
  const T = (k) => { const t = new CanvasTexture(k); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t; }; return [T(c), T(normalCanvas(h, 3))];
}
function drape() { // the covering's hanging folds: light on their backs, dark between, a paler hem
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); for (let x = 0; x < 256; x++) { const t = 0.5 + 0.5 * Math.sin(x * 0.245 + Math.sin(x * 0.06) * 1.6); g.fillStyle = `rgb(${8 + t * 20 | 0},${48 + t * 78 | 0},${28 + t * 42 | 0})`; g.fillRect(x, 0, 1, 128); } g.fillStyle = 'rgba(190,220,150,0.55)'; g.fillRect(0, 112, 256, 5); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}
const lathe = (p, n) => new LatheGeometry(p.map(([a, b]) => new Vector2(a, b)), n), metre = (g) => { const P = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < P.count; i++) u.setXY(i, (P.getX(i) + P.getZ(i)) / 1.2, P.getY(i) / 1.2); return g; };
export function build(ctx) {
  const K = mats(ctx), B = bins(), { w, d, h } = ZARIH, G = new Group(), [map, nrm] = lattice(); G.name = meta.id;
  const silver = K.chased('silver'), gold = K.chased('gold'), net = new MeshStandardMaterial({ map, normalMap: nrm, alphaTest: 0.5, side: DoubleSide, metalness: 1, roughness: 0.25, envMap: K.S.env.room, envMapIntensity: 1.6, color: '#eef0f3' });
  const glow = new MeshStandardMaterial({ color: '#0c3a22', emissive: '#1fae5c', emissiveIntensity: 0.75, roughness: 0.9 }), cloth = new MeshStandardMaterial({ map: drape(), roughness: 0.75, emissive: '#2fd27a', emissiveIntensity: 0.42, side: DoubleSide }); cloth.emissiveMap = cloth.map;
  // the far side seen through the lattice: chased panels sunk in the green light (photo zar5, from inside)
  const deep = K.memo('zarih-deep', () => { const m = gold.clone(); m.color.set('#1d6b40'); m.emissive.set('#0c6a35'); m.emissiveIntensity = 0.35; m.emissiveMap = null; return m; });
  B.add(K.dadoIn, box(-w / 2 - 0.24, w / 2 + 0.24, 0, 0.32, -d / 2 - 0.24, d / 2 + 0.24)); B.add(gold, metre(box(-w / 2 - 0.12, w / 2 + 0.12, 0.32, 0.5, -d / 2 - 0.12, d / 2 + 0.12)));
  const y0 = 0.5, y1 = 2.62, sp = 1.85, vase = lathe([[0.02, 0], [0.07, 0.02], [0.035, 0.07], [0.09, 0.15], [0.105, 0.22], [0.05, 0.31], [0.04, 0.36], [0.075, 0.4], [0.02, 0.44], [0.001, 0.5]], 12);
  // three windows on each short side, four on each long side: fourteen
  for (const [len, n, off, rot] of [[w, 3, d / 2, 0], [w, 3, d / 2, Math.PI], [d, 4, w / 2, Math.PI / 2], [d, 4, w / 2, -Math.PI / 2]]) {
    const b = len / n, T = (g) => g.translate(0, 0, off).rotateY(rot), at = (g, x, y, z) => T(g.translate(x, y, z)), holes = [];
    for (let i = 0; i < n; i++) {
      const c = -len / 2 + (i + 0.5) * b, hw = b * 0.36, a = archPts(c - hw, c + hw, y0 + 0.1, sp - 0.05, 12, 0.34), o = archPts(c - hw - 0.055, c + hw + 0.055, y0 + 0.1, sp - 0.05, 12, 0.34); holes.push(a);
      const q = plate(a, [], -0.07), u = q.attributes.uv, p = q.attributes.position; for (let k = 0; k < p.count; k++) u.setXY(k, (p.getX(k) - c) / 0.2, p.getY(k) / 0.2); B.add(net, T(q)); B.add(gold, T(reveal(a, 0.045, -0.09))); B.add(K.goldIn, T(plate([...o, ...a.slice().reverse()], [], 0.045)));
      B.add(gold, at(metre(box(c - hw, c + hw, sp - 0.16, sp - 0.02, -0.07, -0.02)), 0, 0, 0)); // the gilt panel across the arch's foot
      B.add(K.goldIn, at(new SphereGeometry(0.075, 14, 8).scale(1, 1, 0.4), c, 2.46, 0.02)); for (let k = 0; k < 10; k++) { const t = k * Math.PI / 5; B.add(K.goldIn, at(new SphereGeometry(0.026, 6, 5), c + Math.cos(t) * 0.11, 2.46 + Math.sin(t) * 0.11, 0.015)); }
    }
    for (let i = 0; i <= n; i++) { const x = -len / 2 + i * b; if (i && i < n) for (const s of [-0.05, 0.05]) B.add(K.goldIn, at(lathe([[0.05, 0], [0.05, 0.1], [0.032, 0.14], [0.03, 1.25], [0.05, 1.3], [0.055, 1.42]], 10), x + s, y0, 0.05)); }
    B.add(silver, T(metre(plate([[-len / 2, y0], [len / 2, y0], [len / 2, y1], [-len / 2, y1]], holes, 0))));
    // the cornice: chased bands stepping out, each between plain fillets, with bosses
    for (const [a, c, p, m] of [[y1, y1 + 0.3, 0.05, gold], [y1 + 0.34, y1 + 0.56, 0.11, silver], [y1 + 0.6, y1 + 0.92, 0.18, gold], [y1 + 0.98, h, 0.27, gold]]) { B.add(m, T(metre(box(-len / 2 - p, len / 2 + p, a, c, -0.25, p)))); B.add(K.goldIn, T(box(-len / 2 - p - 0.025, len / 2 + p + 0.025, c, c + 0.045, -0.2, p + 0.025))); }
    for (let i = 0; i < n * 4; i++) B.add(K.goldIn, at(new SphereGeometry(0.06, 10, 7).scale(1, 1, 0.55), -len / 2 + (i + 0.5) * b / 4, y1 + 0.76, 0.19)); for (let i = 0; i <= n * 3; i++) B.add(K.goldIn, at(vase.clone().scale(0.8, 0.8, 0.8), -len / 2 + i * b / 3, h + 0.04, 0.12));
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const c = [x * w / 2, 0, z * d / 2]; B.add(gold, new CylinderGeometry(0.13, 0.13, y1 - y0, 20).translate(c[0], (y1 + y0) / 2, c[2])); B.add(K.goldIn, lathe([[0.17, y0], [0.17, y0 + 0.08], [0.13, y0 + 0.14]], 20).translate(...c), lathe([[0.13, y1 - 0.16], [0.18, y1 - 0.06], [0.18, y1]], 20).translate(...c), lathe([[0.2, h], [0.24, h + 0.05], [0.12, h + 0.14], [0.26, h + 0.34], [0.27, h + 0.46], [0.16, h + 0.62], [0.05, h + 0.74], [0.04, h + 0.84], [0.001, h + 0.95]], 20).translate(...c)); }
  B.add(K.goldIn, box(-w / 2, w / 2, h - 0.06, h, -d / 2, d / 2), lathe([[1.5, h], [1.42, h + 0.16], [1.0, h + 0.3], [0.4, h + 0.38], [0.001, h + 0.4]], 32)); B.add(cloth, box(-0.62, 0.62, 0.5, 1.4, -1.2, 1.2), lathe([[0.001, 0.16], [0.6, 0.12], [0.86, 0]], 4).rotateY(Math.PI / 4).scale(1, 1, 1.9).translate(0, 1.4, 0)); for (const s of [-1, 1]) B.add(deep, metre(box(s * 0.7, s * 0.72, 1.5, h - 0.4, -d / 2 + 0.3, d / 2 - 0.3))); B.add(glow, box(-w / 2 + 0.2, w / 2 - 0.2, 0.33, 0.52, -d / 2 + 0.2, d / 2 - 0.2), box(-w / 2 + 0.2, w / 2 - 0.2, h - 0.35, h - 0.3, -d / 2 + 0.2, d / 2 - 0.2));
  G.add(...B.mesh('zarih').children); G.position.set(TOMB.x, 0, TOMB.z); return G;
}
