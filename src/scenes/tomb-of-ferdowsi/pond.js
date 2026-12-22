// The two lily ponds either side of the long pool (OSM ways 353167658/9; aerials r034, r149; r050, r082, r094, s48):
// 8.8 x 11.2 m, their corners cut off, a low pale coping, the water high in them, dark olive over a dark floor of
// stones, with tight colonies of water-lily leaves and white and pink flowers. In the eastern one the poet's statue
// stands near the outer edge, facing the long pool, a small bubbler before it. Lawn and clipped hedges round them, the
// plaza's paving on the pool side.
import {
  CircleGeometry, SphereGeometry, LatheGeometry, CylinderGeometry, Mesh, InstancedMesh, MeshStandardMaterial, MeshBasicMaterial, Group,
  Object3D, Color, Vector2, CanvasTexture, SRGBColorSpace, DoubleSide,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { lawnTexture } from './tex.js';
import { planar, merge, flat } from './shapes.js';
import { shared, nightHook } from './context.js';
import { lampPatch } from './paving.js';
import { hedges } from './hedge.js';
import { pool } from './water.js';
import { POND, STATUE } from './plan.js';

export const meta = {
  id: 'tomb-of-ferdowsi/pond', name: { fa: 'حوض نیلوفر', en: 'Lily pond' },
  kind: 'water', place: 'tomb-of-ferdowsi', made: 'code', size: { w: 13, d: 15, h: 1.2 },
  sources: ['places/tomb-of-ferdowsi/NOTES.md#site-plan', 'places/tomb-of-ferdowsi/NOTES.md#garden-and-pond'], budget: { tris: 90000 },
};
export const WATER = 0.13;
const COPE = 0.34, TOP = 0.24;
const MX = (POND.x0 + POND.x1) / 2, MZ = (POND.z0 + POND.z1) / 2, HX = (POND.x1 - POND.x0) / 2, HZ = (POND.z1 - POND.z0) / 2;

// the basin's outline, corners cut, grown outward by o: [[x, z], ...] round its own middle
const outline = (o) => { const a = HX + o, b = HZ + o, c = POND.cut + o * 0.59; return [[a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c], [-a + c, -b]]; };

// one pond round (0, 0); side: 1 the eastern, with the statue near its outer edge; -1 the western, its mirror image
export function pond(ctx, { side = 1, mirror = null } = {}) {
  const S = shared(ctx), { U } = S, g = new Group(), po = new Object3D(), r = rng(side > 0 ? 2024 : 2025), R = (a, b) => a + r() * (b - a);
  const copeMat = lampPatch(new MeshStandardMaterial({ roughness: 0.62, metalness: 0, color: 0xcfc9bc }), U, 'pond-cope');
  // ---- the coping: a ring of eight mitred stones; the inner walls, stained dark and green below the water
  const quadRing = (A, B, yA, yB) => A.map((_, i) => { const j = (i + 1) % A.length; return [A[i], A[j], B[j], B[i], yA, yB]; });
  const tris = (rings) => { const pos = []; for (const ring of rings) for (const [a, b, c, d, y0, y1] of ring) { const P = [[a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]]]; pos.push(...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]); } const q = flat(0, 1, 0, 1).clone(); q.deleteAttribute('uv'); q.setAttribute('position', new q.attributes.position.constructor(new Float32Array(pos), 3)); q.deleteAttribute('normal'); q.computeVertexNormals(); return q; };
  const I = outline(0), O = outline(COPE);
  const cm = new Mesh(planar(tris([quadRing(O, I, TOP, TOP), quadRing(O, O, -0.05, TOP), quadRing(I, I, TOP, WATER - 0.05)]), 1 / 60, 9, 9), copeMat); copeMat.side = DoubleSide; cm.receiveShadow = true; g.add(cm);
  g.add(new Mesh(tris([quadRing(I, I, WATER + 0.02, -0.7)]), new MeshStandardMaterial({ color: 0x3e4636, roughness: 0.9, metalness: 0, side: DoubleSide })));
  // the lawn in the four corners the basin leaves free
  { const c = POND.cut + 0.05, pos = []; for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const A = [a * HX, -0.03, b * HZ], B = [a * (HX - c), -0.03, b * HZ], C = [a * HX, -0.03, b * (HZ - c)]; pos.push(...(a * b > 0 ? [...A, ...C, ...B] : [...A, ...B, ...C])); }
    const t = flat(0, 1, 0, 1).clone(); t.setAttribute('position', new t.attributes.position.constructor(new Float32Array(pos), 3)); t.deleteAttribute('normal'); t.deleteAttribute('uv'); t.computeVertexNormals();
    const m = new Mesh(planar(t, 1), new MeshStandardMaterial({ map: lawnTexture(), roughness: 0.95, color: 0xc4cab0, side: DoubleSide })); m.receiveShadow = true; g.add(m); }

  // ---- the water: the statue's pond is a real mirror (made by the scene, which owns the renderer), the other a plain dark sheet
  let water = null;
  if (mirror) { water = pool(mirror.renderer, S.noise, mirror.sunDir, { w: 2 * HX, l: 2 * HZ, cx: MX, cz: MZ, y: WATER, floor: '#5d6446', deep: '#2b3326', res: 0.32, cut: POND.cut, phase: 1 }, mirror.skip, mirror.only); }
  else { const sh = flat(-HX, HX, -HZ + POND.cut, HZ - POND.cut, WATER), a = flat(-HX + POND.cut, HX - POND.cut, -HZ, HZ, WATER - 0.002); const m = new Mesh(merge([sh, a], ['position', 'normal']), new MeshStandardMaterial({ color: 0x3a4630, roughness: 0.1, metalness: 0.15 })); m.userData.noCollide = true; g.add(m); }

  // ---- water-lily leaves and flowers
  {
    // a leaf: round with a narrow notch to the stalk, a faint dish and a wavy rim turned up a little; its face painted in
    // a canvas: dark waxy green, radial veins from the stalk, paler mottling, brown-red freckles and a thin yellowed rim
    const leafG = new CircleGeometry(1, 28, 0.16, Math.PI * 2 - 0.32); leafG.rotateX(-Math.PI / 2);
    { const p = leafG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z), a = Math.atan2(z, x);
      p.setY(i, 0.03 * d * d + (d > 0.85 ? 0.05 * (d - 0.85) / 0.15 : 0) + 0.025 * d * Math.sin(a * 5 + 1)); } leafG.computeVertexNormals(); }
    const lc = document.createElement('canvas'); lc.width = lc.height = 256; const lg = lc.getContext('2d'), q = rng(4242);
    lg.fillStyle = '#4f6a2c'; lg.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 260; k++) { const L = 0.75 + q() * 0.5; lg.fillStyle = `rgba(${Math.round(92 * L)},${Math.round(116 * L)},${Math.round(52 * L)},.35)`; lg.beginPath(); lg.arc(q() * 256, q() * 256, 4 + q() * 14, 0, 6.28); lg.fill(); }
    lg.strokeStyle = 'rgba(150,170,95,.45)'; lg.lineWidth = 1.4;
    for (let k = 0; k < 22; k++) { const a = 0.2 + k / 22 * (Math.PI * 2 - 0.4); lg.beginPath(); lg.moveTo(128, 128); lg.quadraticCurveTo(128 + Math.cos(a + 0.1) * 60, 128 - Math.sin(a + 0.1) * 60, 128 + Math.cos(a) * 126, 128 - Math.sin(a) * 126); lg.stroke(); }
    for (let k = 0; k < 90; k++) { lg.fillStyle = `rgba(${110 + q() * 40 | 0},${50 + q() * 30 | 0},30,${0.2 + q() * 0.3})`; lg.beginPath(); lg.arc(q() * 256, q() * 256, 1 + q() * 3, 0, 6.28); lg.fill(); }
    lg.strokeStyle = 'rgba(190,170,90,.7)'; lg.lineWidth = 4; lg.beginPath(); lg.arc(128, 128, 125, 0, 6.28); lg.stroke();
    const lt = new CanvasTexture(lc); lt.colorSpace = SRGBColorSpace; lt.anisotropy = 8;
    // r094, r050: tight colonies of small overlapping leaves (0.15-0.3 m), open water between them
    const clusters = [[-2.0, -1.6, 1.35, 150], [-0.6, 1.9, 1.2, 130], [-2.9, 3.6, 0.8, 60], [1.4, -3.6, 0.85, 60], [-1.2, -4.3, 0.7, 42], [1.0, 4.1, 0.8, 55]];
    const sx = side > 0 ? STATUE.x - MX : 99, sz = STATUE.z - MZ;
    const L = [];
    for (const [cx, cz, rad, n] of clusters) for (let k = 0; k < n; k++) {
      const a = R(0, 6.28), d = rad * Math.sqrt(r()), x = side * (cx + Math.cos(a) * d * 1.2), z = cz + Math.sin(a) * d * 0.8;
      if (Math.abs(x) > HX - 0.3 || Math.abs(z) > HZ - 0.3 || Math.abs(x) + Math.abs(z) > HX + HZ - POND.cut - 0.4) continue;
      if (Math.hypot(x - sx, z - sz) < 1.7) continue;   // clear round the statue
      L.push([x, z, R(0.075, 0.15) * (r() < 0.2 ? 0.65 : 1), R(0, 6.28)]);
    }
    const lm = new InstancedMesh(leafG, lampPatch(new MeshStandardMaterial({ map: lt, roughness: 0.38, metalness: 0, side: DoubleSide }), U, 'lily', 1.4), L.length), col = new Color();
    L.forEach(([x, z, s, a], i) => {
      po.position.set(x, WATER + 0.006 + r() * 0.004, z); po.rotation.set(R(-0.04, 0.04), a, R(-0.04, 0.04)); po.scale.setScalar(s); po.updateMatrix(); lm.setMatrixAt(i, po.matrix);
      const t = r(); col.setRGB(0.62 + t * 0.3, 0.7 + t * 0.3, 0.6 + t * 0.25); if (r() < 0.12) col.setRGB(1.0, 0.72, 0.42); else if (r() < 0.15) col.setRGB(0.5, 0.6, 0.5); lm.setColorAt(i, col);
    });
    lm.receiveShadow = true; lm.userData.noCollide = true; g.add(lm);
    // the flowers: a cup of pointed petals, white with pink tips or pale pink
    const petal = new SphereGeometry(1, 6, 4); petal.scale(0.018, 0.008, 0.05); petal.translate(0, 0, 0.04);
    const pp = [];
    for (let k = 0; k < 10; k++) { const g = petal.clone(); g.rotateX(-0.6 - (k % 2) * 0.35); g.rotateY(k / 10 * Math.PI * 2 + (k % 2) * 0.3); pp.push(g.toNonIndexed()); }
    pp.push(new SphereGeometry(0.018, 6, 4).translate(0, 0.012, 0).toNonIndexed());
    for (const g of pp) { for (const kk of Object.keys(g.attributes)) if (!['position', 'normal'].includes(kk)) g.deleteAttribute(kk); }
    const fg = mergeGeometries(pp);
    const F = L.filter(() => r() < 0.12), fm = new InstancedMesh(fg, lampPatch(new MeshStandardMaterial({ roughness: 0.6, metalness: 0 }), U, 'flower', 1.4), F.length);
    F.forEach(([x, z], i) => { po.position.set(x + R(-0.1, 0.1), WATER + 0.02, z + R(-0.1, 0.1)); po.rotation.set(0, R(0, 6), 0); po.scale.setScalar(R(1.0, 1.35)); po.updateMatrix(); fm.setMatrixAt(i, po.matrix); fm.setColorAt(i, r() < 0.6 ? col.set(0xf6f2ea) : col.set(0xe9a9bd)); });
    fm.userData.noCollide = true; g.add(fm);
  }
  // ---- the small bubbler
  let spout = null;
  {
    const bud = new LatheGeometry([[0, 0], [0.09, 0.02], [0.11, 0.07], [0.08, 0.13], [0.03, 0.17], [0.0, 0.18]].map(([x, y]) => new Vector2(x, y)), 12);
    const m = new Mesh(bud, new MeshStandardMaterial({ color: 0xb8ae96, roughness: 0.6, metalness: 0 })); m.position.set(0, WATER - 0.05, 0); 
    const jc = document.createElement('canvas'); jc.width = 16; jc.height = 64; const jg = jc.getContext('2d');
    const gr = jg.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,.85)');
    jg.fillStyle = gr; jg.fillRect(0, 0, 16, 64);
    const jt = new CanvasTexture(jc); jt.colorSpace = SRGBColorSpace;
    spout = new Mesh(new CylinderGeometry(0.075, 0.03, 0.28, 10, 1, true).translate(0, 0.14, 0), new MeshBasicMaterial({ map: jt, transparent: true, depthWrite: false, opacity: 0.6, color: 0xe8eef0 }));
    const jx = side * -0.6, jz = 0.4; m.position.set(jx, WATER - 0.05, jz); spout.position.set(jx, WATER + 0.12, jz); m.userData.noCollide = spout.userData.noCollide = true; g.add(m, spout);
  }
  // ---- the hedges: a tall one behind (the outer side), low ones across both ends, open toward the plaza
  const s = side, hd = hedges([[s * (HX + 1.7), -HZ - 1.6, s * (HX + 1.7), HZ + 1.6, 1.15, 0.9], [s * (-HX + 1.6), -HZ - 1.6, s * (HX + 1.7), -HZ - 1.6, 0.75, 0.6]], U); g.add(hd);
  g.position.set(side * MX, 0, MZ);
  g.userData.walls = [cm, hd];
  g.userData.water = water;
  g.userData.update = (t) => { spout.scale.set(1 + 0.08 * Math.sin(t * 7.3), 1 + 0.05 * Math.sin(t * 5.1 + 1), 1 + 0.08 * Math.sin(t * 6.1 + 2)); if (water) water.update(t); };
  g.userData.applyColors = nightHook(S, (l) => { spout.material.opacity = 0.6 - 0.25 * l; });
  return g;
}
export function build(ctx) { const g = pond(ctx); g.position.set(0, 0, 0); return g; }
