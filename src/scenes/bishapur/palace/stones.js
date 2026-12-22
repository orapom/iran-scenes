// The palace walls' stones, for visitors who come near (from the set view, half a kilometre off, the walls are their
// textured cores): every face clothed with its own stones, flat-faced angular rubble in rough courses with
// wide gypsum mortar between, squared blocks up the corners and round the doors, a ring of wedge stones over each arch
// (f110, f029, b017), and loose rubble along the broken tops. Laid out in patches of ground 13 m square, each patch
// the first time the eye comes within range, one per frame, and drawn only while it is near.
import { Group, InstancedMesh, BufferGeometry, Float32BufferAttribute, IcosahedronGeometry, Matrix4, Color, Vector3 } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm } from '../site.js';
import { mulberry, toWorld, PF } from './plan.js';

export const meta = {
  id: 'bishapur/palace-stones', name: { fa: 'سنگ‌های نمای دیوارهای کاخ', en: 'Palace: the walls\' facing stones' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 0.35, d: 0.12, h: 0.25 },
  sources: ['f110', 'f029', 'b017', 'f003', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 2100000 },
};

const PATCH = 13, BUILD = 58, SHOW = 64, CLOSE = 17;   // metres from the eye to a patch's middle
// one stone, face on: a low dome over a rounded or squared outline (unit: 1 wide, 1 high, 1 proud)
function faceStone(seed, squared) {
  const r = mulberry(seed), A = squared ? [41, 49, 131, 139, 221, 229, 311, 319] : Array.from({ length: 9 }, (_, k) => k * 40 + (r() - 0.5) * 34);
  const pw = squared ? 14 : 3.5 + r() * 4, out = A.map((a) => { const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), q = 0.5 / Math.pow(Math.pow(Math.abs(c), pw) + Math.pow(Math.abs(s), pw), 1 / pw) * (squared ? 0.95 + r() * 0.08 : 0.8 + r() * 0.27); return [c * q, s * q]; });
  const tx = (r() - 0.5) * 0.5, ty = (r() - 0.5) * 0.5, z = (x, y, h) => h * (1 + x * tx + y * ty);
  const rings = squared ? [[1, -0.6], [0.93, 0.72], [0.62, 1]] : [[1, -0.5], [0.94, 0.7], [0.74, 1]], P = [], I = [], n = out.length;
  for (const [k, h] of rings) for (const [x, y] of out) P.push(x * k, y * k, h < 0 ? h : z(x * k, y * k, h) + (r() - 0.5) * (squared ? 0.16 : 0.34));
  P.push(0, 0, z(0, 0, 1.02));
  for (let a = 0; a < 2; a++) for (let i = 0; i < n; i++) { const p = a * n + i, q = a * n + (i + 1) % n; I.push(p, q, q + n, p, q + n, p + n); }
  for (let i = 0; i < n; i++) I.push(2 * n + i, 2 * n + (i + 1) % n, 3 * n);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  // the rim sits in the mortar, in its own shade
  const C = []; for (let i = 0; i <= 3 * n; i++) { const v = i < n ? 0.62 : i < 2 * n ? 0.93 : 1.02; C.push(v, v, v); } g.setAttribute('color', new Float32BufferAttribute(C, 3)); return g;
}
const plain = (g) => { const n = g.attributes.position.count, C = new Float32Array(n * 3), p = g.attributes.position; for (let i = 0; i < n; i++) C.fill(0.72 + 0.34 * Math.min(1, Math.max(0, p.getY(i) + 0.55)), i * 3, i * 3 + 3); g.setAttribute('color', new Float32BufferAttribute(C, 3)); return g; };
function looseStone(seed) {
  let g = new IcosahedronGeometry(0.5, 1); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g);
  const r = mulberry(seed), p = g.attributes.position, cuts = Array.from({ length: 7 }, () => { const a = r() * 6.283, b = (r() - 0.5) * 2.6; return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b), 0.3 + r() * 0.13]; });
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); for (const [a, b, c, d] of cuts) { const t = x * a + y * b + z * c - d; if (t > 0) { x -= a * t; y -= b * t; z -= c * t; } } p.setXYZ(i, x, y, z); }
  g = g.toNonIndexed(); g.computeVertexNormals(); return plain(g);
}
// the same stones seen from over ~22 m: the outline and one facetted face, a plain broken lump
function farStone(seed, squared) { const g = faceStone(seed, squared), p = g.attributes.position, n = squared ? 8 : 9, P = [], I = []; for (let i = 0; i < n; i++) P.push(p.getX(i) * 0.98, p.getY(i) * 0.98, 0); P.push(0, 0, 0.9); for (let i = 0; i < n; i++) I.push(i, (i + 1) % n, n); const o = new BufferGeometry(); o.setAttribute('position', new Float32BufferAttribute(P, 3)); o.setIndex(I); o.computeVertexNormals(); const C = new Float32Array(3 * n + 3).fill(0.62); C.fill(1.02, 3 * n); o.setAttribute('color', new Float32BufferAttribute(C, 3)); return o; }
const farLump = (seed) => { const g = new IcosahedronGeometry(0.46, 0), r = mulberry(seed), p = g.attributes.position, m = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join(); if (!m.has(k)) m.set(k, 0.85 + r() * 0.25); const q = m.get(k); p.setXYZ(i, p.getX(i) * q, p.getY(i) * q, p.getZ(i) * q); } g.deleteAttribute('uv'); g.computeVertexNormals(); return plain(g); };
let FARG = null;
const farGeos = () => FARG || (FARG = [...[11, 12, 13, 14].map((s) => farStone(s, false)), ...[21, 22].map((s) => farStone(s, true)), ...[31, 32, 33].map(farLump)]);
let GEO = null;
const geos = () => GEO || (GEO = [...[11, 12, 13, 14].map((s) => faceStone(s, false)), ...[21, 22].map((s) => faceStone(s, true)), ...[31, 32, 33].map(looseStone)]);

// the courses, one set for the whole palace, so the corner blocks meet round the corners
const COURSE = (() => { const r = mulberry(5521), o = []; for (let y = -0.05; y < 9;) { const h = 0.19 + r() * 0.13; o.push([y, h]); y += h; } return o; })();
const inArch = (a, u, y, g) => { const t = (u - a.u) / (a.w / 2 + g); if (Math.abs(t) >= 1) return false; return y > a.sp - 0.12 && y < a.sp + (a.rise + g) * Math.sqrt(1 - t * t); };

// buff limestone, some grey, some ochre, some pale fresh breaks (f110, b017)
function toneOf(r, y) {
  const q = r(), b = (0.72 + r() * 0.42) * (y < 0.5 ? 0.86 + y * 0.28 : 1);
  const c = q < 0.42 ? [0.87, 0.81, 0.71] : q < 0.66 ? [0.84, 0.81, 0.75] : q < 0.84 ? [0.7, 0.68, 0.64] : q < 0.92 ? [0.86, 0.75, 0.6] : [0.98, 0.95, 0.88];
  return [c[0] * b, c[1] * b, c[2] * b];
}

// faces, tops: from masonry.js; arches: [{ n, c, u, w, sp, rise, sill, count, depth, squared }]
export function palaceStones(faces, tops, arches, mat) {
  const G = new Group(); G.name = 'palace-stones';
  // ---- the faces joined into runs along each wall line
  const lines = new Map();
  for (const f of faces) { const k = f.n + '|' + f.c.toFixed(2); if (!lines.has(k)) lines.set(k, []); lines.get(k).push(f); }
  const patches = new Map(), patch = (x, z) => { const i = Math.floor(x / PATCH), j = Math.floor(z / PATCH), k = i + ',' + j; if (!patches.has(k)) { const [wx, wz] = toWorld((i + 0.5) * PATCH, (j + 0.5) * PATCH); patches.set(k, { at: new Vector3(wx, PF + 1.5, wz), runs: [], tops: [], arches: [], g: null, id: i * 131 + j * 17 }); } return patches.get(k); };
  for (const [key, L] of lines) {
    L.sort((a, b) => a.u0 - b.u0); let run = null; const runs = [];
    for (const f of L) { if (run && f.u0 < run.u1 + 0.03) { run.f.push(f); run.u1 = Math.max(run.u1, f.u1); } else { run = { n: f.n, c: f.c, u0: f.u0, u1: f.u1, f: [f] }; runs.push(run); } }
    const A = arches.filter((a) => a.n + '|' + a.c.toFixed(2) === key);
    for (const R of runs) {
      R.a = A.filter((a) => a.u > R.u0 - 1 && a.u < R.u1 + 1);
      for (let u = Math.floor(R.u0 / PATCH) * PATCH; u < R.u1; u += PATCH) { const a = Math.max(R.u0, u), b = Math.min(R.u1, u + PATCH); if (b - a > 0.05) (R.n[0] ? patch(R.c - R.n[0] * 0.01, a + 0.01) : patch(a + 0.01, R.c - R.n[1] * 0.01)).runs.push([R, a, b]); }
    }
  }
  for (const t of tops) patch(t[0], t[1]).tops.push(t);
  for (const a of arches) (a.n[0] ? patch(a.c, a.u) : patch(a.u, a.c)).arches.push(a);

  const M = new Matrix4(), col = new Color();
  function make(P) {
    const r = mulberry(P.id + 4001), S = geos().map(() => []), T = geos().map(() => []);
    // a stone on a face: at (u, y), l long, h high, d proud, turned by a in the face
    const put = (n, c, u, y, l, h, d, a, k, tone) => {
      const ca = Math.cos(a), sa = Math.sin(a), ux = n[1], uz = -n[0];   // the face's right hand
      const px = n[0] ? c : u, pz = n[0] ? u : c;
      S[k].push([ux * ca * l, sa * l, uz * ca * l, 0, -ux * sa * h, ca * h, -uz * sa * h, 0, n[0] * d, 0, n[1] * d, 0, px + n[0] * 0.012, y, pz + n[1] * 0.012, 1]); T[k].push(tone);
    };
    for (const [R, a, b] of P.runs) {
      const { n, c } = R, F = R.f.filter((f) => f.u1 > a - 0.6 && f.u0 < b + 0.6), sd = c * 3.7 + n[0] * 11 + n[1] * 5;
      const at = (u, y, m) => { for (const f of F) if (u >= f.u0 && u <= f.u1) { const t = (u - f.u0) / Math.max(1e-4, f.u1 - f.u0); if (y > f.lo0 + (f.lo1 - f.lo0) * t - 0.02 && y < f.hi0 + (f.hi1 - f.hi0) * t - m) return true; } return false; };
      let hiMax = 0; for (const f of F) hiMax = Math.max(hiMax, f.hi0, f.hi1);
      for (const [y0, ch] of COURSE) {
        if (y0 > hiMax) break;
        let u = a + r() * 0.12 - 0.1; const odd = COURSE.findIndex((q) => q[0] === y0) % 2;
        while (u < b) {
          const e0 = u - R.u0, e1 = R.u1 - u, long = R.u1 - R.u0 > 0.9, neat = fbm(u * 0.16 + sd, y0 * 0.22, 2) > 0.6;
          // the corners: squared blocks, long and short in turn
          if (long && (e0 < 0.3 || (e1 < 0.62 && e1 > 0.08))) {
            const l = e0 < 0.3 ? (odd ? 0.5 : 0.3) : Math.min(e1, odd ? 0.3 : 0.5), u0 = e0 < 0.3 ? R.u0 : R.u1 - l, uc = u0 + l / 2, yc = y0 + ch / 2;
            if (e0 >= 0.3 && u0 > u + 0.14) { const l2 = u0 - u; if (at(u + l2 / 2, yc, ch * 0.5)) put(n, c, u + l2 / 2, yc, l2 * 0.92, ch * 0.9, 0.05, 0, Math.floor(r() * 4), toneOf(r, y0)); }
            if (at(uc, yc, ch * 0.45) && !R.a.some((q) => inArch(q, uc, yc, 0.28))) put(n, c, uc, yc, l - 0.018, ch - 0.02, 0.045 + r() * 0.02, 0, 4 + Math.floor(r() * 2), toneOf(r, y0));
            u = u0 + l + 0.005; if (e0 >= 0.3) break; continue;
          }
          let l = neat ? 0.24 + r() * 0.2 : 0.12 + Math.pow(r(), 1.4) * 0.36; let uc = u + l / 2; const hh = neat ? ch * 0.93 : ch * (0.78 + r() * 0.5), yc = y0 + ch / 2 + (neat ? 0 : (r() - 0.5) * ch * 0.45); u += l + (neat ? 0.012 : 0.004 + r() * 0.03);
          if (uc > b + 0.05 || !at(uc, yc, hh * 0.3) || !at(uc, yc - hh * 0.35, 0)) continue;
          // a stone that would cross an edge or an opening is cut to fit
          let ul = 0, ur = 0; while (ul < l / 2 && at(uc - ul - 0.03, yc, 0)) ul += 0.03; while (ur < l / 2 && at(uc + ur + 0.03, yc, 0)) ur += 0.03;
          if (ul + ur < l - 0.05) { uc += (ur - ul) / 2; l = ul + ur; if (l < 0.07) continue; }
          if (R.a.some((q) => inArch(q, uc, yc, 0.3 + l * 0.25))) continue;
          // mortar and old plaster still over the stones in places, more low down (f029, b052)
          if (fbm(uc * 0.7 + sd, yc * 0.9 + sd * 0.3, 2) + (yc < 1 ? 0.05 : 0) > 0.655 || r() < 0.03) continue;
          if (!neat && r() < 0.5) { const s = 0.05 + r() * 0.07, v = yc + (r() < 0.5 ? -1 : 1) * hh * 0.55, w = uc + (r() - 0.5) * l; if (at(w, v, 0.05)) put(n, c, w, v, s * (1 + r()), s, 0.03, r() * 3, Math.floor(r() * 4), toneOf(r, y0)); }   // the pinning stones
          put(n, c, uc, yc, l * (neat ? 1 : 1.17), hh * (neat ? 1.02 : 1.22), neat ? 0.03 + r() * 0.03 : 0.022 + r() * 0.04, neat ? (r() - 0.5) * 0.03 : (r() - 0.5) * 0.45, neat ? 4 + Math.floor(r() * 2) : Math.floor(r() * 4), toneOf(r, y0));
        }
      }
    }
    // the rings of wedge stones over the arches, and squared blocks up the big door's jambs
    for (const q of P.arches) for (let k = 0; k < q.count; k++) {
      const t = Math.PI * (k + 0.5) / q.count, x = Math.cos(t) * (q.w / 2 + q.depth / 2), y = q.sp + Math.sin(t) * (q.rise + q.depth / 2), nl = Math.atan2(Math.sin(t) / (q.rise + q.depth / 2), Math.cos(t) / (q.w / 2 + q.depth / 2));
      const flip = q.n[1] > 0 || q.n[0] < 0 ? 1 : -1, w = Math.PI * (q.w / 2 + q.rise + q.depth) / 2 / q.count;
      put(q.n, q.c, q.u + x, y, q.depth * (q.rough ? 0.8 + r() * 0.35 : 1), w * (q.rough ? 0.78 + r() * 0.2 : 0.95), (q.rough ? 0.045 : 0.06) + r() * 0.03, flip * nl, q.squared ? 4 + Math.floor(r() * 2) : Math.floor(r() * 4), toneOf(r, 2));
    }
    // loose rubble on the broken tops
    for (const [x0, z0, x1, z1, h0, h1, h2, h3] of P.tops) {
      const sl = Math.hypot(1, (h1 + h2 - h0 - h3) / 2 / (x1 - x0), (h3 + h2 - h0 - h1) / 2 / (z1 - z0)); let k = (x1 - x0) * (z1 - z0) * 15 * Math.min(9, 1 + (sl - 1) * 4); k = Math.floor(k) + (r() < k % 1 ? 1 : 0);
      for (; k > 0; k--) {
        const s = r(), t = r(), x = x0 + (x1 - x0) * s, z = z0 + (z1 - z0) * t, y = (h0 * (1 - s) + h1 * s) * (1 - t) + (h3 * (1 - s) + h2 * s) * t, z2 = 0.09 + Math.pow(r(), 2.8) * 0.36;
        const a = r() * 6.283, b = (r() - 0.5) * 0.8, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), lx = z2 * (1 + r() * 0.5), ly = z2 * (0.55 + r() * 0.35), g = 6 + Math.floor(r() * 3);
        S[g].push([ca * lx, 0, -sa * lx, 0, sa * sb * ly, cb * ly, ca * sb * ly, 0, sa * cb * z2, -sb * z2, ca * cb * z2, 0, x, y + ly * 0.28, z, 1]); const c = toneOf(r, 1); T[g].push([c[0] * 0.93, c[1] * 0.95, c[2] * 0.98]);
      }
    }
    P.g = new Group(); P.near = new Group(); P.far = new Group(); P.g.add(P.near, P.far);
    geos().forEach((g, k) => {
      if (!S[k].length) return;
      // (the loose ones largest first: from afar only the larger half is drawn)
      if (k > 5) { const o = S[k].map((_, i) => i).sort((a, b) => Math.hypot(S[k][b][8], S[k][b][9], S[k][b][10]) - Math.hypot(S[k][a][8], S[k][a][9], S[k][a][10])); S[k] = o.map((i) => S[k][i]); T[k] = o.map((i) => T[k][i]); }
      const m = new InstancedMesh(g, mat, S[k].length); S[k].forEach((e, i) => { M.fromArray(e); m.setMatrixAt(i, M); m.setColorAt(i, col.setRGB(...T[k][i])); });
      m.castShadow = k > 5; m.receiveShadow = true; m.userData.noCollide = true; m.computeBoundingSphere(); P.near.add(m);
      const f = new InstancedMesh(farGeos()[k], mat, S[k].length); f.instanceMatrix = m.instanceMatrix; f.instanceColor = m.instanceColor; f.boundingSphere = m.boundingSphere; if (k > 5) f.count = Math.ceil(S[k].length * 0.5); f.receiveShadow = true; f.userData.noCollide = true; P.far.add(f);
    });
    G.add(P.g);
  }
  const all = [...patches.values()];
  let last = null;
  // called every frame with the camera; far away it only looks at one distance
  G.userData.near = (cam) => {
    let best = null, bd = BUILD, changed = false;
    for (const P of all) {
      const d = P.at.distanceTo(cam.position);
      if (P.g) { P.g.visible = d < SHOW; P.near.visible = d < CLOSE; P.far.visible = !P.near.visible; } else if (d < bd) { bd = d; best = P; }
    }
    if (best) { make(best); changed = true; }
    last = best; return changed;
  };
  G.userData.stats = () => { let n = 0, t = 0, b = 0; for (const P of all) if (P.g) { b++; for (const m of P.near.children) n += m.count; for (const m of (P.near.visible ? P.near : P.far).children) { if (P.g.visible) t += m.count * (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; } } return { patches: all.length, built: b, stones: n, shownTris: Math.round(t), busy: !!last }; };
  return G;
}

export function build(ctx = {}) {   // alone: a sample of wall 4 x 2.6 m
  const f = [{ n: [0, 1], c: 0, u0: -2, u1: 2, lo0: 0, lo1: 0, hi0: 2.6, hi1: 2.3, kind: 'wall' }], G = palaceStones(f, [[-2, -0.6, 2, 0, 2.6, 2.3, 2.3, 2.6]], [], ctx.mat);
  const cam = { position: new Vector3(...[toWorld(0, 0)].map(([x, z]) => [x, PF, z])[0]) }; while (G.userData.near(cam)); return G;
}
