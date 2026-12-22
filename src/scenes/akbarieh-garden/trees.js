// The garden's trees, a few grown forms of each kind, set out many times: the tall old pines of the avenue (bare
// fissured boles, crowns of needle brushes from half way up) and the fruit trees of the plots (nomination file p. 291,
// stewardship-plan.jpg). Each form has a near and a far mesh; lengths of the garden switch between them by distance.
import { BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, Object3D, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { tubeBetween } from './geometry.js';
import { kit } from './kit.js';
import { distantNeedles, leafTexture, windMaterial } from './planting.js';

export const meta = {
  id: 'akbarieh-garden/trees', name: { fa: 'کاج‌ها و درختان میوهٔ کرت‌ها', en: 'Pines and fruit trees of the plots' },
  kind: 'tree', place: 'akbarieh-garden', made: 'code', size: { w: 30, d: 8, h: 21 },
  sources: ['places/akbarieh-garden/NOTES.md#the-garden-beyond-the-court', 'refs/tripyar-09.jpg', 'refs/itto-14.jpg', 'refs/stewardship-plan.jpg'],
  budget: { tris: 30000 },
};

// crown shapes and leaf colours; h: height, r: crown radius, bole: height of the fork, n: leaf clumps
export const KINDS = {
  pistachio: { h: 4.2, r: 2.0, bole: 1.1, limbs: 5, n: 46, card: 0.8, leaf: [0x8d9a5e, 0x7d8d53, 0x9aa568, 0x6d7d4a], bark: 0x9a8c7d },
  apricot: { h: 5.0, r: 2.2, bole: 1.3, limbs: 5, n: 50, card: 0.78, leaf: [0x7fa048, 0x92b055, 0x6c8c3d, 0xa3b862], bark: 0x7c6455 },
  plum: { h: 4.3, r: 1.7, bole: 1.0, limbs: 5, n: 44, card: 0.7, leaf: [0x6d8a46, 0x5c783c, 0x809a52, 0x8f9a55], bark: 0x6f5d52 },
  mulberry: { h: 5.8, r: 2.7, bole: 1.6, limbs: 6, n: 58, card: 0.82, leaf: [0x6f8f45, 0x5f7f3c, 0x86a552, 0x7a9148], bark: 0xb5a593 },
  jujube: { h: 5.4, r: 1.7, bole: 1.6, limbs: 4, n: 40, card: 0.72, leaf: [0x8aa54e, 0x9ab65c, 0x789244], bark: 0x7d6f63 },
  barberry: { h: 1.9, r: 1.0, bole: 0.1, limbs: 9, n: 30, card: 0.55, leaf: [0x7d8c4a, 0x93603f, 0x6c7f41, 0xa04a3a, 0x8b9a55], bark: 0x8c7a62 },
};

const paint = (g, color, k = 1) => {
  const c = new Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; }
  g.setAttribute('color', new Float32BufferAttribute(a, 3)); return g;
};
// leaf cards: crossed quads at p, lit as part of the round crown they stand on, darker inside it
export function cards(list, planes) {
  const pos = [], nor = [], uv = [], col = [], idx = [], c = new Color(), n = new Vector3(), q = new Vector3(), a = new Vector3(), b = new Vector3();
  for (const [p, size, spin, tone, out, shade, flat = 0.8, tile = -1] of list) {
    c.set(tone).multiplyScalar(shade);
    for (let k = 0; k < planes; k++) {
      const t = spin + k * Math.PI / planes, tilt = (k % 2 ? 0.35 : -0.3);
      a.set(Math.cos(t), 0.12 * Math.sin(spin * 5), Math.sin(t)).multiplyScalar(size / 2);
      b.set(-Math.sin(t) * tilt, 1, Math.cos(t) * tilt).normalize().multiplyScalar(size / 2 * flat);
      if (tile >= 0) { const w = spin * 7.3 + k, x = Math.cos(w), y = Math.sin(w); q.copy(a); a.multiplyScalar(x).addScaledVector(b, y); b.multiplyScalar(x).addScaledVector(q, -y); }   // needles: each card turned its own way
      const at = pos.length / 3, tu = tile >= 0 ? ((tile + k) % 4) % 2 / 2 : 0, tv = tile >= 0 ? Math.floor(((tile + k) % 4) / 2) / 2 : 0, ts = tile >= 0 ? 0.5 : 1;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        q.copy(p).addScaledVector(a, u).addScaledVector(b, v); pos.push(q.x, q.y, q.z);
        n.copy(out).addScaledVector(a, u * 0.6 / size).addScaledVector(b, v * 0.6 / size).normalize(); nor.push(n.x, n.y, n.z);
        uv.push(tu + (u + 1) / 2 * ts, tv + (v + 1) / 2 * ts); col.push(c.r, c.g, c.b);
      }
      idx.push(at, at + 1, at + 2, at, at + 2, at + 3);
    }
  }
  const g = new BufferGeometry();
  for (const [name, arr, s] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(name, new Float32BufferAttribute(arr, s));
  g.setIndex(idx); return g;
}
function limb(parts, pts, r0, r1, sides, color) {
  for (let i = 0; i < pts.length - 1; i++) {
    const f = (k) => r0 + (r1 - r0) * (k / (pts.length - 1)) ** 0.8, len = pts[i].distanceTo(pts[i + 1]), over = pts[i + 1].clone().sub(pts[i]).multiplyScalar(Math.min(0.12, 0.5 * r0 / len));
    const g = new CylinderGeometry(f(i + 1), f(i), 1, sides, 1, true), uv = g.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * Math.max(1, Math.round(f(i) * 5)), uv.getY(k) * len * 0.7 + pts[i].y * 0.7);
    parts.push(paint(tubeBetween(g, pts[i].clone().sub(over).toArray(), pts[i + 1].clone().add(over).toArray()), color, 1.75));
  }
}

function pineForm(r, seed, narrow = 1) {
  const h = 18 + r() * 4, rad = 0.24 + r() * 0.12, wood = [], near = [], far = [], lean = (r() - 0.5) * 1.6, turn = r() * 6;
  const bole = (t) => new Vector3(lean * t * t + Math.sin(t * 5 + turn) * 0.22 * t, h * t, Math.cos(t * 4 + turn) * 0.25 * t);
  limb(wood, Array.from({ length: 9 }, (_, i) => bole(i / 8)), rad, 0.04, 9, 0xcabfb6);
  limb(wood, [new Vector3(0, -0.35, 0), new Vector3(0, 0.45, 0)], rad * 1.35, rad * 0.98, 9, 0xbab0a6);
  // lobes of foliage at the ends of crooked limbs, lit on top and dark below, with sky between them (itto-04, itto-13)
  const tones = [0x8b9672, 0x7f8b68, 0x969f78, 0x74805f, 0x9aa27c], count = 25;
  for (let i = 0; i < count; i++) {
    const t = 0.5 + 0.49 * ((i + r() * 0.8) / count), at = bole(t), phi = i * 2.4 + turn + r() * 0.8;
    const reach = (0.7 + 2.9 * Math.sin(Math.min(1, (t - 0.4) * 1.55) * Math.PI) ** 0.7) * (0.55 + r() * 0.65) * narrow;
    const end = at.clone().add(new Vector3(Math.cos(phi) * reach, 0.5 + r() * 1.2 - (t < 0.6 ? 0.6 : 0), Math.sin(phi) * reach)), mid = at.clone().lerp(end, 0.5); mid.y -= 0.3 * r(); mid.x += (r() - 0.5) * 0.5;
    limb(wood, [at, mid, end], 0.03 + 0.05 * (1 - t), 0.012, 4, 0xa8917e);
    for (const [centre, R] of reach > 1.6 ? [[end, 0.8 + r() * 0.5], [mid.clone().add(new Vector3((r() - 0.5) * 0.8, 0.45, (r() - 0.5) * 0.8)), 0.6 + r() * 0.4]] : [[end, 0.7 + r() * 0.4]]) {
      const tone = tones[Math.floor(r() * 5)], n = Math.round(15 * R);
      for (let k = 0; k < n; k++) {
        const u = r() * 2 - 0.85, a = r() * 6.283, q = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))), d = R * (0.45 + 0.6 * r() ** 0.6);
        const off = new Vector3(Math.cos(a) * q * d, u * d * 0.62, Math.sin(a) * q * d), p = centre.clone().add(off), out = off.clone().normalize().add(new Vector3(0, 0.45, 0)).normalize();
        const shade = 0.5 + 0.48 * Math.min(1, Math.max(0, (u + 0.75) / 1.6)) + (r() - 0.5) * 0.14;
        near.push([p, 0.72 + r() * 0.4, r() * 6.3, tone, out, shade * 1.65, 1, k % 4]);
        if (k % 3 === 0) far.push([p, 1.25 + r() * 0.4, r() * 6.3, tone, out, shade * 1.65, 1, k % 4]);
      }
    }
  }
  return { wood: mergeGeometries(wood), near: cards(near, 3), far: cards(far, 2) };
}

// a dense evergreen column, foliage to the ground (the arborvitae of the entrance court, lastsecond-06)
function columnForm(r) {
  const wood = [], near = [], far = [], h = 8.2, turn = r() * 6;
  limb(wood, [new Vector3(0, -0.2, 0), new Vector3(0.05, h * 0.5, 0), new Vector3(0, h * 0.93, 0)], 0.16, 0.03, 6, 0x9b8674);
  for (let i = 0; i < 300; i++) {
    const t = (i + r()) / 300, a = i * 2.4 + turn, R = 1.55 * Math.sin(Math.min(1, 0.16 + t * 0.62) * Math.PI) ** 0.7 * (1 - t * 0.35) * (0.86 + 0.16 * Math.sin(a * 3 + t * 20)), k = 0.72 + r() * 0.3;
    const p = new Vector3(Math.cos(a) * R * k, 0.25 + t * (h - 0.4), Math.sin(a) * R * k), out = new Vector3(Math.cos(a), 0.45, Math.sin(a)).normalize();
    const tone = [0x6f8248, 0x7d8f4e, 0x5f7440, 0x8a8f4c][Math.floor(r() * 4)], shade = 0.5 + 0.5 * k;
    near.push([p, 0.85 + r() * 0.35, a, tone, out, shade * 1.7, 1.2]);
    if (i % 3 === 0) far.push([p, 1.5, a, tone, out, shade * 1.7, 1.2]);
  }
  return { wood: mergeGeometries(wood), near: cards(near, 2), far: cards(far, 2) };
}

function fruitForm(r, K) {
  const wood = [], near = [], far = [], turn = r() * 6, fork = new Vector3((r() - 0.5) * 0.3, K.bole, (r() - 0.5) * 0.3), rad = K.h * 0.026;
  if (K.bole > 0.3) limb(wood, [new Vector3(0, -0.15, 0), new Vector3(0.03, K.bole * 0.5, 0.02), fork], rad * 1.25, rad * 0.9, 7, K.bark);
  const ends = [];
  for (let i = 0; i < K.limbs; i++) {
    const a = turn + i * 6.283 / K.limbs + (r() - 0.5) * 0.5, up = 0.55 + r() * 0.3;
    const end = new Vector3(fork.x + Math.cos(a) * K.r * 0.68, K.bole + (K.h - K.bole) * up, fork.z + Math.sin(a) * K.r * 0.68), mid = fork.clone().lerp(end, 0.5); mid.y += 0.15; mid.x += (r() - 0.5) * 0.2;
    limb(wood, [fork, mid, end], K.bole > 0.3 ? rad * 0.6 : 0.022, 0.012, 5, K.bark); ends.push(mid, end);
  }
  const cy = K.bole + (K.h - K.bole) * 0.56, ry = (K.h - K.bole) * 0.52, centre = new Vector3(fork.x, cy, fork.z);
  for (let i = 0; i < K.n * 3.4; i++) {
    // clumps round the limbs' ends and over the crown's shell, with gaps between them
    const e = ends[Math.floor(r() * ends.length)], dir = new Vector3(r() - 0.5, r() - 0.42, r() - 0.5).normalize();
    const p = i % 3 ? centre.clone().add(dir.multiply(new Vector3(K.r, ry, K.r)).multiplyScalar(0.72 + r() * 0.3)) : e.clone().add(dir.multiplyScalar(0.55 * r() ** 0.5));
    if (Math.sin(p.x * 2.6 + turn) + Math.sin(p.y * 3.1 + turn * 2) + Math.sin(p.z * 2.9) > 1.35) continue;
    const out = p.clone().sub(centre), depth = Math.min(1, Math.hypot(out.x / K.r, out.y / ry, out.z / K.r)); out.normalize();
    const shade = (0.5 + 0.5 * depth) * (0.8 + 0.2 * Math.min(1, Math.max(0, (p.y - K.bole) / (K.h - K.bole)))), tone = K.leaf[Math.floor(r() * K.leaf.length)];
    near.push([p, K.card * (0.75 + r() * 0.5), r() * 6.3, tone, out, shade * 1.7, 0.9]);
    if (i % 4 === 0) far.push([p, K.card * 1.9, r() * 6.3, tone, out, shade * 1.7, 0.9]);
  }
  return { wood: mergeGeometries(wood), near: cards(near, 2), far: cards(far, 2) };
}

let kept = null;
function materials(m, rng, clock) {
  if (kept?.clock === clock) return kept;
  const r = rng(6603), needle = windMaterial(distantNeedles(r), clock, 0xe6ead8, 0.004, true), leaf = windMaterial(leafTexture(r), clock, 0xf0f3e4, 0.008, true);
  needle.vertexColors = leaf.vertexColors = true; needle.alphaTest = 0.45; leaf.alphaTest = 0.3;
  return kept = { clock, needle, leaf, bark: m.bark };
}

// places: { pine: [[x, y, z, size], ...], pistachio: [...], ... }
export function grove(places, { m, rng, clock, chunk = 24, reach = 42 }) {
  const group = new Group(), mats = materials(m, rng, clock), cells = [], o = new Object3D(), c = new Color();
  group.name = 'Pines and fruit trees';
  for (const [kind, list] of Object.entries(places)) {
    const r = rng(kind.length * 977 + kind.charCodeAt(0)), K = KINDS[kind];
    const forms = Array.from({ length: K ? 3 : 5 }, (_, i) => (kind === 'arborvitae' ? columnForm(r) : K ? fruitForm(r, K) : pineForm(r, i, kind === 'slimPine' ? 0.6 : 1)));
    const bins = new Map();
    for (const p of list) {
      const f = Math.floor(r() * forms.length), key = Math.floor(p[2] / chunk) + '|' + (p[0] < 0 ? 0 : 1) + '|' + f;
      if (!bins.has(key)) bins.set(key, { f, at: [] });
      bins.get(key).at.push([p[0], p[1], p[2], p[3], p[4], r() * 6.283, r()]);
    }
    for (const { f, at } of bins.values()) {
      const set = (geo, mat, shadow, tint) => {
        const mesh = new InstancedMesh(geo, mat, at.length);
        at.forEach(([x, y, z, s = 1, , turn, q], i) => {
          o.position.set(x, y, z); o.rotation.set(0, turn, 0); o.scale.set(s * (0.94 + q * 0.12), s, s * (1.06 - q * 0.12)); o.updateMatrix();
          mesh.setMatrixAt(i, o.matrix); mesh.setColorAt(i, c.setScalar(tint ? 0.86 + 0.28 * ((q * 7.3) % 1) : 1));
        });
        mesh.castShadow = shadow; mesh.receiveShadow = true; mesh.computeBoundingSphere(); group.add(mesh); return mesh;
      };
      const foliage = K ? mats.leaf : mats.needle;
      const cell = { near: set(forms[f].near, foliage, true, true), far: set(forms[f].far, foliage, false, true) };
      set(forms[f].wood, mats.bark, true, false);
      cell.at = cell.near.boundingSphere.center; cell.r = Math.max(4, cell.near.boundingSphere.radius * 0.5); cell.reach = Math.max(...at.map((p) => p[4] ?? 0)) || reach; cell.far.visible = false; cells.push(cell);
    }
  }
  group.traverse((q) => q.layers.set(1));
  group.userData.lod = (eye) => { for (const k of cells) { const d = Math.hypot(eye.x - k.at.x, eye.z - k.at.z) - k.r < k.reach; k.near.visible = d; k.far.visible = !d; } };
  return group;
}

export function build(ctx) {
  const clock = { value: 0 }, names = Object.keys(KINDS);
  const g = grove({ pine: [[-9, 0, 0, 1], [-14, 0, 0, 0.95]], ...Object.fromEntries(names.map((k, i) => [k, [[-3 + i * 4.6, 0, 0, 1]]])) }, { m: kit(ctx).m, rng: ctx.rng, clock });
  g.traverse((q) => q.layers.enable(0)); g.userData.update = (t) => { clock.value = t; };
  return g;
}
