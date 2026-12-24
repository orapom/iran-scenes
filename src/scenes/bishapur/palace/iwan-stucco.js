// The mosaic iwan's walls in 270: stucco in the manner of the cruciform hall beside it, white with red, yellow and black. Nothing of the first hall's own wall ornament was found (report II, p. 149); the excavator
// takes stucco for likely, because the walls' many steps left no room for pictures. What he reports of the hall next door under the same king is used here: niches "set in a profusion of Greek keys, volutes, scrolls
// and acanthus leaves", in strong colours, and the Egyptian cavetto over its doors (p. 178). So: a band round every niche, a frieze of vine scrolls and a cavetto cornice where the vault begins. All of it drawn
// anew, its places assumed (D). By night an oil lamp stands before every second niche, on the black kerb.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, CanvasTexture, RepeatWrapping, SRGBColorSpace, MeshStandardMaterial, MeshBasicMaterial, InstancedMesh, SphereGeometry, PlaneGeometry, AdditiveBlending, Matrix4 } from 'three';
import { HALL270 as H } from './plan.js';

export const meta = {
  id: 'bishapur/palace-iwan-stucco', name: { fa: 'گچ‌بری ایوان موزاییک در ۲۷۰ م (بازسازی)', en: 'The mosaic iwan\'s stucco in AD 270 (reconstruction)' },
  kind: 'building-part', place: 'bishapur', made: 'code', size: { w: 14.2, d: 17.5, h: 5.4 },
  sources: ['report II, pp. 22-24, 149, 178', 'g2-plan4', 'places/bishapur/NOTES.md#palace'], budget: { tris: 9000 },
};
const WHITE = '#efe6d2', RED = '#9a3a26', YEL = '#c8953a', BLK = '#2c2521', BLUE = '#4d6273';
// a strip S points high that repeats every L points, drawn twice: its colours, and its relief as grey
function strip(L, S, draw) {
  const mk = (relief) => { const c = document.createElement('canvas'); c.width = L; c.height = S; const g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'miter'; draw(g, relief); const t = new CanvasTexture(c); t.wrapS = RepeatWrapping; t.anisotropy = 8; if (!relief) t.colorSpace = SRGBColorSpace; return t; };
  return new MeshStandardMaterial({ map: mk(false), bumpMap: mk(true), bumpScale: 2.2, roughness: 0.93, emissive: 0xffe9cf, emissiveIntensity: 0 });
}
const beads = (g, L, y, r, n, relief) => { g.fillStyle = relief ? '#555' : RED; g.fillRect(0, y - r * 1.5, L, r * 3); g.fillStyle = relief ? '#fff' : WHITE; for (let i = 0; i < n; i++) { g.beginPath(); g.arc((i + 0.5) * L / n, y, r, 0, 7); g.fill(); } };
const key = () => strip(256, 256, (g, q) => {   // a running Greek key between two rows of beads
  g.fillStyle = q ? '#444' : WHITE; g.fillRect(0, 0, 256, 256); beads(g, 256, 24, 11, 8, q); beads(g, 256, 232, 11, 8, q); g.strokeStyle = q ? '#fff' : BLK; g.lineWidth = 17; g.beginPath(); g.moveTo(-20, 184); g.lineTo(34, 184); g.lineTo(34, 72); g.lineTo(206, 72); g.lineTo(206, 150); g.lineTo(112, 150); g.lineTo(112, 116); g.moveTo(34, 184); g.lineTo(276, 184); g.stroke(); if (!q) { g.fillStyle = RED; g.fillRect(140, 100, 36, 24); }
});
const vine = () => strip(512, 256, (g, q) => {   // a vine rolling up and down, a leaf and a bunch in its bends
  g.fillStyle = q ? '#333' : '#d9c8a4'; g.fillRect(0, 0, 512, 256); beads(g, 512, 18, 8, 22, q); beads(g, 512, 238, 8, 22, q); g.strokeStyle = q ? '#ccc' : BLK; g.lineWidth = 9; const Y = (x) => 128 + Math.sin(x / 512 * Math.PI * 2) * 52; g.beginPath(); for (let x = -8; x <= 520; x += 8) g.lineTo(x, Y(x)); g.stroke();
  for (const [cx, s] of [[128, -1], [384, 1]]) { const cy = 128 + s * 6; g.lineWidth = 8; g.strokeStyle = q ? '#ccc' : BLK; g.beginPath(); for (let a = 0; a < 9; a += 0.2) { const r = 62 - a * 4.6; g.lineTo(cx + Math.cos(a * s + (s > 0 ? 3.6 : -3.6)) * r, cy + Math.sin(a * s + (s > 0 ? 3.6 : -3.6)) * r * 0.86); } g.stroke();
    for (let k = 0; k < 5; k++) { const a = -1.57 * 1 + (k - 2) * 0.72; g.fillStyle = q ? '#fff' : k % 2 ? RED : YEL; g.save(); g.translate(cx, cy + 4); g.rotate(a + 1.57); g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(15, -14, 0, -34); g.quadraticCurveTo(-15, -14, 0, 4); g.fill(); g.restore(); }
    for (const dx of [-86, 86]) { g.fillStyle = q ? '#fff' : BLUE; const x = cx + dx, y = 128 + (dx * s > 0 ? -1 : 1) * 44; for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) { g.beginPath(); g.arc(x + (i - (3 - r) / 2) * 11, y + r * 9 - 12, 5.6, 0, 7); g.fill(); } } }
});
const cavetto = () => strip(128, 256, (g, q) => {   // the Egyptian hollow with upright leaves (as over Darius' doors at Persepolis)
  g.fillStyle = q ? '#555' : WHITE; g.fillRect(0, 0, 128, 256); for (const [x, c] of [[0, RED], [64, YEL]]) { g.fillStyle = q ? '#eee' : c; g.beginPath(); g.moveTo(x + 10, 214); g.lineTo(x + 10, 70); g.quadraticCurveTo(x + 32, 24, x + 54, 70); g.lineTo(x + 54, 214); g.fill(); g.fillStyle = q ? '#555' : WHITE; g.fillRect(x + 28, 70, 7, 144); } g.fillStyle = q ? '#fff' : BLK; g.fillRect(0, 218, 128, 38); g.fillStyle = q ? '#fff' : WHITE; g.fillRect(0, 0, 128, 18);
});

export function build(ctx = {}) {
  const G = new Group(); G.name = 'palace-iwan-stucco'; const mats = {}, D = { key: [], vine: [], cavetto: [] }, put = (b, p, uv) => b.push([p, uv]);
  // the three walls: u along, y up, o out into the hall
  const WALLS = [{ at: (u, y, o) => [H.x0 + o, y, u], a: H.z0, b: H.z1, list: H.niches, flip: 1 }, { at: (u, y, o) => [H.x1 - o, y, u], a: H.z0, b: H.z1, list: H.niches, flip: 0 }, { at: (u, y, o) => [u, y, H.z0 + o], a: H.x0, b: H.x1, list: H.back, flip: 0 }];
  const quad = (b, A, B, C, E, uv, flip) => { const q = flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3], P = [A, B, C, E]; for (const i of q) put(b, P[i], uv[i]); };
  const W = 0.17, T = 0.045, lamps = [], band = (w, path, W, flip) => {
    let s = 0; for (let i = 0; i + 1 < path.length; i++) { const p = path[i], q = path[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = s + l, P = (k, d, o) => w.at(k[0] + k[2] * d, k[1] + k[3] * d, o), uu = [s / W, e / W];
      quad(D.key, P(p, 0, T), P(q, 0, T), P(q, W, T), P(p, W, T), [[uu[0], 0], [uu[1], 0], [uu[1], 1], [uu[0], 1]], flip);
      quad(D.key, P(p, W, T), P(q, W, T), P(q, W, 0), P(p, W, 0), [[uu[0], 0.97], [uu[1], 0.97], [uu[1], 0.99], [uu[0], 0.99]], flip); quad(D.key, P(p, 0, -0.01), P(q, 0, -0.01), P(q, 0, T), P(p, 0, T), [[uu[0], 0.01], [uu[1], 0.01], [uu[1], 0.03], [uu[0], 0.03]], flip); s = e; }
  };
  for (const [wi, w] of WALLS.entries()) {
    w.list.forEach(([a, b], ni) => {
      const u0 = a - 0.23, u1 = b + 0.23, c = (u0 + u1) / 2, r = (u1 - u0) / 2, sp = 3.1, rise = Math.min(0.62, r), n = 28, path = [];
      path.push([u0, 0.02, -1, 0], [u0, sp, -1, 0]); for (let i = 1; i < n; i++) { const t = Math.PI * i / n, x = -Math.cos(t), y = Math.sin(t), l = Math.hypot(x / r, y / rise); path.push([c + x * r, sp + y * rise, x / r / l, y / rise / l]); } path.push([u1, sp, 1, 0], [u1, 0.02, 1, 0]);
      band(w, path, W, wi === 0);
      if ((ni + wi) % 2 === 0) lamps.push(w.at(c, 0.95, 0.58), [w, c]);
    });
    // the frieze and the cornice, all along
    const run = (b, prof, h) => { const L = w.b - w.a, n = Math.ceil(L / 1.5); let v = 0; const len = prof.slice(1).reduce((q, p, i) => q + Math.hypot(p[0] - prof[i][0], p[1] - prof[i][1]), 0); for (let k = 0; k + 1 < prof.length; k++) { const [y0, o0] = prof[k], [y1, o1] = prof[k + 1], v1 = v + Math.hypot(y1 - y0, o1 - o0) / len; for (let i = 0; i < n; i++) { const p = w.a + L * i / n, q = w.a + L * (i + 1) / n; quad(b, w.at(p, y0, o0), w.at(q, y0, o0), w.at(q, y1, o1), w.at(p, y1, o1), [[(p - w.a) / h, v], [(q - w.a) / h, v], [(q - w.a) / h, v1], [(p - w.a) / h, v1]], w.flip); } v = v1; } };
    run(D.vine, [[4.12, 0], [4.12, 0.035], [4.62, 0.035], [4.62, 0]], 1.06);
    run(D.cavetto, [[4.78, 0], [4.78, 0.05], [4.86, 0.06], [4.95, 0.075], [5.04, 0.11], [5.11, 0.17], [5.15, 0.25], [5.2, 0.27], [5.24, 0.27], [5.26, 0]], 0.26);
  }
  // and round the front's great arch
  { const [u0, u1] = H.open, c = (u0 + u1) / 2, r = (u1 - u0) / 2, path = [[u0, 0.02, -1, 0], [u0, H.sp, -1, 0]]; for (let i = 1; i < 48; i++) { const t = Math.PI * i / 48, x = -Math.cos(t), y = Math.sin(t), l = Math.hypot(x / r, y / 5.3); path.push([c + x * r, H.sp + y * 5.3, x / r / l, y / 5.3 / l]); } path.push([u1, H.sp, 1, 0], [u1, 0.02, 1, 0]); band({ at: (u, y, o) => [u, y, H.front + o] }, path, 0.42, false); }
  for (const [k, f] of [['key', key], ['vine', vine], ['cavetto', cavetto]]) {
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(D[k].flatMap((q) => q[0]), 3)); g.setAttribute('uv', new Float32BufferAttribute(D[k].flatMap((q) => q[1]), 2)); g.computeVertexNormals(); mats[k] = f(); const m = new Mesh(g, mats[k]); m.receiveShadow = true; m.castShadow = false; m.name = 'iwan-' + k; m.userData.noCollide = true; G.add(m);
  }
  // the lamps
  const fl = new MeshBasicMaterial({ color: 0 }), cv = document.createElement('canvas'); cv.width = cv.height = 64; const h = cv.getContext('2d'), rg = h.createRadialGradient(32, 36, 1, 32, 32, 32); rg.addColorStop(0, 'rgba(255,190,100,1)'); rg.addColorStop(0.35, 'rgba(230,120,40,.45)'); rg.addColorStop(1, 'rgba(120,40,10,0)'); h.fillStyle = rg; h.fillRect(0, 0, 64, 64);
  const gt = new CanvasTexture(cv); gt.colorSpace = SRGBColorSpace; const gm = new MeshBasicMaterial({ map: gt, transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0, side: 2 }), N = lamps.length / 2, M = new Matrix4(), bowl = new InstancedMesh(new SphereGeometry(0.075, 14, 6, 0, 7, 1.57, 1.57), new MeshStandardMaterial({ color: 0x4a3626, roughness: 0.6, metalness: 0.4, side: 2 }), N), stand = new InstancedMesh(new PlaneGeometry(0.028, 0.86), bowl.material, N * 2), f = new InstancedMesh(new SphereGeometry(0.035, 6, 6), fl, N), gl = new InstancedMesh(new PlaneGeometry(4.6, 4.8), gm, N), gf = new InstancedMesh(new PlaneGeometry(4.4, 4.4).rotateX(-Math.PI / 2), gm, N);
  for (let i = 0; i < N; i++) { const p = lamps[i * 2], [w, c] = lamps[i * 2 + 1], X = w.at(1, 0, 0)[0] !== w.at(0, 0, 0)[0], q = w.at(c, 1.5, 0.02), k = w.at(c, 0.03, 1.1); bowl.setMatrixAt(i, M.makeTranslation(...p)); f.setMatrixAt(i, M.makeTranslation(p[0], p[1] + 0.03, p[2])); stand.setMatrixAt(i * 2, M.makeTranslation(p[0], 0.44, p[2])); stand.setMatrixAt(i * 2 + 1, M.makeRotationY(Math.PI / 2).setPosition(p[0], 0.44, p[2])); gl.setMatrixAt(i, X ? M.makeTranslation(...q) : M.makeRotationY(Math.PI / 2).setPosition(...q)); gf.setMatrixAt(i, M.makeTranslation(...k)); }
  for (const m of [bowl, stand, f, gl, gf]) { m.userData.noCollide = true; m.name = 'iwan-lamps'; G.add(m); }
  G.userData.applyColors = (col, night) => { const on = night > 0.05; for (const m of [f, gl, gf]) m.visible = on; fl.color.setRGB(2.2 * night, 1.3 * night, 0.5 * night); gm.opacity = 0.42 * night; for (const m of Object.values(mats)) { m.emissive.setRGB(1 - 0.9 * night, 0.82 - 0.64 * night, 0.62 - 0.2 * night); m.emissiveIntensity = 0.16 + 0.1 * night; m.emissiveMap = m.map; } };
  void ctx; return G;
}
