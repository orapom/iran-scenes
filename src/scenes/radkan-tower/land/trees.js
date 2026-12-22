// The trees near the enclosure: upright poplars and round mulberries or elms along the lane west of the wall and at the farm, shrubs
// by the wall, bare saplings beside the path, three young pines at the fence (photos o08, c04, c05, c13, c43). Branches are real; the leaves
// come and go with the season: bare in winter, green from April, gold in November; the saplings bloom pink in late March (c43).
import { InstancedMesh, Matrix4, Quaternion, Vector3, Euler, Color, Group, BufferGeometry, Float32BufferAttribute, CanvasTexture, SRGBColorSpace, DoubleSide } from 'three';
import { rng } from '../../../tex.js';
import { TREES, SAPLINGS, PINES } from './plan.js';
import { height } from './heights.js';
import { Boxes } from './boxes.js';
import { landMaterial } from './shade.js';
import { now } from './season.js';

export const meta = {
  id: 'radkan-tower/trees', name: { fa: 'سپیدارها، توت‌ها و نهال‌ها', en: 'Poplars, mulberries and saplings' }, kind: 'tree', place: 'radkan-tower', made: 'code',
  size: { w: 194, d: 641, h: 19 }, sources: ['places/radkan-tower/SOURCES.md', 'photos o08, c04, c05, c13, c43'], budget: { tris: 190000 },
};
function branches(kind, seed) { // height 1; returns the wood and the places of its leaves
  const r = rng(seed), B = new Boxes(), leaves = [], bark = kind === 'p' ? 0x7b7264 : 0x5a4a3c;
  const grow = (p, d, len, rad, lv) => {
    const n = lv === 0 ? 5 : lv === 1 ? 3 : 2; let a = p, dir = d;
    for (let i = 0; i < n; i++) {
      const j = lv ? 0.2 : 0.06, up = kind === 'p' ? 0.16 : 0.05; dir = dir.clone().add(new Vector3((r() - 0.5) * j, up * (lv ? 1 : 0.2), (r() - 0.5) * j)).normalize(); const b = a.clone().addScaledVector(dir, len / n), t0 = rad * (1 - i / n * 0.72), t1 = rad * (1 - (i + 1) / n * 0.72);
      B.tube(a.toArray(), b.toArray(), t0, t1, bark, lv === 0 ? 6 : lv === 1 ? 4 : 3); a = b;
      if (lv >= 1) leaves.push(b.toArray());
      if (lv < 3 && (lv || i > 0 || kind === 'b')) { const c = lv === 0 ? (kind === 'p' ? 5 : 4) : lv === 1 ? 3 : 2; for (let k = 0; k < c; k++) { const w = r() * 6.28, sp = kind === 'p' ? 0.42 + r() * 0.2 : 0.85 + r() * 0.5, q = new Vector3(Math.cos(w) * sp, 0.75, Math.sin(w) * sp).normalize().lerp(dir, 0.3).normalize(); grow(a.clone().addScaledVector(dir, -r() * len / n * 0.8), q, len * (kind === 'p' ? 0.3 : 0.46) * (lv ? 1.15 : 1 - i * 0.08) * (0.7 + r() * 0.5), t1 * 0.55, lv + 1); } }
    }
  };
  if (kind === 'b') for (let k = 0; k < 6; k++) { const w = r() * 6.28; grow(new Vector3(0, 0, 0), new Vector3(Math.cos(w) * 0.6, 0.8, Math.sin(w) * 0.6).normalize(), 0.75, 0.014, 1); } else grow(new Vector3(0, -0.02, 0), new Vector3(0, 1, 0), kind === 'p' ? 0.93 : 0.62, kind === 'p' ? 0.016 : 0.024, 0);
  return { wood: B.geometry(), leaves, r };
}
function leafCards(L, r, size, keep) {
  const P = [], N = [], U = [], I = [], m = L.reduce((s, p) => s + p[1], 0) / L.length;
  for (const p of L) { if (r() > keep) continue; const a = r() * 6.28, b = (r() - 0.5) * 1.6, s = size * (0.6 + r() * 0.8), u = [Math.cos(a) * s, 0, Math.sin(a) * s], v = [-Math.sin(a) * Math.sin(b) * s, Math.cos(b) * s, Math.cos(a) * Math.sin(b) * s], q = P.length / 3, n = [p[0] * 3, (p[1] - m) + 0.35, p[2] * 3], l = Math.hypot(...n); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(p[0] + u[0] * i + v[0] * j, p[1] + v[1] * j, p[2] + u[2] * i + v[2] * j); N.push(n[0] / l, n[1] / l, n[2] / l); U.push((i + 1) / 2, (j + 1) / 2); } I.push(q, q + 1, q + 2, q, q + 2, q + 3); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
function leafTex(needle) { const S = 128, c = document.createElement('canvas'), r = rng(needle ? 4 : 2); c.width = c.height = S; const x = c.getContext('2d'); x.fillStyle = 'rgba(120,120,120,0)'; for (let i = 0; i < (needle ? 150 : 74); i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 52, v = 150 + r() * 105; x.save(); x.translate(64 + Math.cos(a) * d, 64 + Math.sin(a) * d); x.rotate(needle ? a + (r() - 0.5) : r() * 6.28); x.fillStyle = `rgb(${v},${v},${v * 0.9})`; x.beginPath(); if (needle) x.rect(-1, -1, 20, 2.2); else x.ellipse(0, 0, 8 + r() * 4, 5 + r() * 2, 0, 0, 7); x.fill(); x.restore(); } const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; }

export function build() {
  const g = new Group(); g.name = 'trees'; const r = rng(23), M = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), s = new Vector3(), c = new Color();
  const wood = landMaterial({ key: 'paint', wrap: 0.12 }, { vertexColors: true }), leafMat = (key, tint, uni) => landMaterial({ key, wrap: 0.45, uniforms: uni, vpars: 'uniform float uLeaf;', vert: 'transformed *= step(0.02, uLeaf);', pars: 'uniform float uLeaf, uGold;', color: `if (diffuseColor.a < 0.45 || texture2D(uNoise, vP.xy * 2.3 + vP.z).a > uLeaf * 1.2) discard; ${tint}` }, { map: leafTex(key === 'needles'), alphaTest: 0.4, side: DoubleSide });
  const leaves = leafMat('leaves', 'diffuseColor.rgb *= mix(vec3(0.19, 0.245, 0.08), vec3(0.42, 0.28, 0.05), uGold);', { uLeaf: now.leaf, uGold: now.gold }), LM = []; LM.push(leaves);
  const set = (L, geo, mat, name, cast) => { if (!L.length) return null; const o = new InstancedMesh(geo, mat, L.length); L.forEach(([x, z, h, , w = 1], i) => { e.set(0, i * 2.4, 0); s.set(h * w, h, h * w); o.setMatrixAt(i, M.compose(v.set(x, height(x, z) - 0.05, z), q.setFromEuler(e), s)); const k = 0.8 + ((i * 7) % 5) * 0.09; o.setColorAt(i, c.setRGB(k, k, k)); }); o.name = name; o.castShadow = cast; o.frustumCulled = false; o.userData.noCollide = true; g.add(o); return o; };
  const lv = [];
  for (const [kind, seeds] of [['p', [3, 11]], ['r', [5]], ['b', [7]]]) seeds.forEach((sd, k) => { const T = branches(kind, sd), L = TREES.filter((t) => t[3] === kind).filter((_, i) => i % seeds.length === k); set(L, T.wood, wood, `wood ${kind}`, true); lv.push(set(L, leafCards(T.leaves, T.r, kind === 'p' ? 0.036 : kind === 'b' ? 0.075 : 0.055, 1), leaves, `leaves ${kind}`, false)); });
  // saplings: thin, bare most of the year, pink for two weeks of spring
  const S = branches('b', 9), SL = SAPLINGS.map(([x, z], i) => [x, z, 1.7 + (i % 3) * 0.3, 's', 0.7]), bloom = { uLeaf: { value: 0 }, uGold: { value: 0 } }; set(SL, S.wood, wood, 'saplings', false);
  lv.push(set(SL, leafCards(S.leaves, S.r, 0.05, 0.8), leaves, 'sapling leaves', false)); const pink = set(SL, leafCards(S.leaves, S.r, 0.022, 0.55), leafMat('bloom', 'diffuseColor.rgb *= vec3(0.8, 0.42, 0.5);', bloom), 'blossom', false);
  // pines: whorls of needle cards on a stem
  { const B = new Boxes(), L = [], q2 = rng(6); B.tube([0, 0, 0], [0, 0.95, 0], 0.03, 0.008, 0x54422f, 5); for (let k = 0; k < 9; k++) { const y = 0.14 + k * 0.095, R = 0.3 * (1 - k / 10.5); for (let j = 0; j < 7; j++) { const a = j * 0.9 + k; for (const f of [0.35, 0.7, 1]) L.push([Math.cos(a) * R * f, y + f * 0.05 + q2() * 0.03, Math.sin(a) * R * f]); } } L.push([0, 0.98, 0]);
    const P = PINES.map(([x, z, h]) => [x, z, h]); set(P, B.geometry(), wood, 'pine stems', false); set(P, leafCards(L, q2, 0.1, 1), leafMat('needles', 'diffuseColor.rgb *= vec3(0.045, 0.085, 0.04);', { uLeaf: { value: 1 }, uGold: { value: 0 } }), 'needles', false); }
  g.userData.applyColors = () => { const on = now.leaf.value > 0.02; for (const o of lv) if (o) o.visible = on; bloom.uLeaf.value = now.blossom * 0.9; pink.visible = now.blossom > 0.02; };
  g.userData.posts = TREES.filter((t) => t[3] !== 'b').map(([x, z, h]) => [x, z, h * 0.03]); return g;
}
