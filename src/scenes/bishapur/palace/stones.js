// The palace walls' stones, for visitors who come near (from the set view, half a kilometre off, the walls are their
// textured cores): every face clothed with its own stones, rough flat-faced stones set apart in much
// gypsum mortar, squared blocks in tight courses up the corners, round the door and along the lower walls' tops, a ring
// of wedge stones over each arch (f003, f029, f237, f219), and loose rubble along the broken tops. Laid out in patches of ground 13 m square, each patch
// the first time the eye comes within range, one per frame, and drawn only while it is near.
import { Group, InstancedMesh, Matrix4, Color, Vector3 } from 'three';
import { nearShapes, midShapes, farShapes, ROUGH, SQUARED, LOOSE } from './stone-shapes.js';
import { coatEdge } from './masonry.js';
import { skyAt } from './shade.js';
import { fbm } from '../site.js';
import { mulberry, toWorld, PF } from './plan.js';
import { slice, spent } from '../share.js';

export const meta = {
  id: 'bishapur/palace-stones', name: { fa: 'سنگ‌های نمای دیوارهای کاخ', en: 'Palace: the walls\' facing stones' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 0.35, d: 0.12, h: 0.25 },
  sources: ['f110', 'f029', 'b017', 'f003', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 6500000 },
};

const PATCH = 13, BUILD = 98, SHOW = 104, CLOSE = 11, MID = 23;   // metres from the eye to a patch's middle

// the squared blocks' courses, one set for the whole palace, so the corner blocks meet round the corners
const COURSE = (() => { const r = mulberry(5521), o = []; for (let y = -0.05; y < 9;) { const h = 0.17 + r() * 0.09; o.push([y, h]); y += h; } return o; })();
const inArch = (a, u, y, g) => { const t = (u - a.u) / (a.w / 2 + g); if (Math.abs(t) >= 1) return false; return y > a.sp - 0.12 && y < a.sp + (a.rise + g) * Math.sqrt(1 - t * t); };
const rough = (r) => Math.floor(r() * ROUGH), square = (r) => ROUGH + Math.floor(r() * SQUARED);

// limestone: cream, grey, rosy, some ochre, a few pale fresh breaks, side by side (f029, f003, f219)
function toneOf(r, y) {
  const q = r(), b = (0.56 + Math.pow(r(), 0.8) * 0.62) * (y < 0.5 ? 0.8 + y * 0.4 : 1);
  const c = q < 0.36 ? [0.96, 0.86, 0.71] : q < 0.6 ? [0.84, 0.785, 0.69] : q < 0.74 ? [0.6, 0.55, 0.48] : q < 0.85 ? [0.9, 0.765, 0.64] : q < 0.92 ? [0.92, 0.77, 0.54] : [1.1, 1.05, 0.95];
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
  function* make(P) {   // in steps: a patch is up to 100 ms of work here, half a second on a phone
    const r = mulberry(P.id + 4001), S = nearShapes().map(() => []), T = nearShapes().map(() => []);
    // a stone on a face: at (u, y), l long, h high, d proud, turned by a in the face
    const put = (n, c, u, y, l, h, d, a, k, tone) => {
      const ca = Math.cos(a), sa = Math.sin(a), ux = n[1], uz = -n[0];   // the face's right hand
      const px = n[0] ? c : u, pz = n[0] ? u : c;
      S[k].push([ux * ca * l, sa * l, uz * ca * l, 0, -ux * sa * h, ca * h, -uz * sa * h, 0, n[0] * d, 0, n[1] * d, 0, px + n[0] * 0.006, y, pz + n[1] * 0.006, 1]); const s = skyAt(px, y, pz, n[0], n[1]); T[k].push([tone[0] * s, tone[1] * s, tone[2] * s * (0.96 + 0.04 * s)]);
    };
    for (const [R, a, b] of P.runs) {
      yield;
      const { n, c } = R, F = R.f.filter((f) => f.u1 > a - 0.8 && f.u0 < b + 0.8), sd = c * 3.7 + n[0] * 11 + n[1] * 5, Q = 4, bins = new Map();
      for (const f of F) for (let i = Math.floor(f.u0 * Q); i <= Math.floor(f.u1 * Q); i++) { if (!bins.has(i)) bins.set(i, []); bins.get(i).push(f); }
      const near = (u) => bins.get(Math.floor(u * Q)) || [];
      const at = (u, y, m) => { for (const f of near(u)) if (u >= f.u0 && u <= f.u1) { const t = (u - f.u0) / Math.max(1e-4, f.u1 - f.u0); if (y > f.lo0 + (f.lo1 - f.lo0) * t - 0.02 && y < f.hi0 + (f.hi1 - f.hi0) * t - m) return true; } return false; };
      const topAt = (u) => { let h = 0; for (const f of near(u)) if (u >= f.u0 - 0.02 && u <= f.u1 + 0.02) h = Math.max(h, f.hi0, f.hi1); return h; };
      let hiMax = 0; for (const f of F) hiMax = Math.max(hiMax, f.hi0, f.hi1);
      const back = F.length && F[0].kind === 'back', long = R.u1 - R.u0 > 0.9, jamb = !long && F.some((f) => f.kind === 'jamb');
      // squared blocks: up the corners, round the door, the upper courses of the lower walls, and some whole stretches
      // mended lately; the rest rough stones in mortar (f003, f029, f237, f219)
      const neat = (u, y) => {
        if (R.f[0].neat && y > 0.25) return true; if (back || jamb) return false; const w = fbm(u * 0.55 + sd, y * 0.7, 2) - 0.5; if (!long) return y > 0.7 + w * 2;
        const e = Math.min(u - R.u0, R.u1 - u), t = topAt(u);
        if (e < 0.62 + w * 1.4 && y > 0.75 + w * 2.4) return true;
        for (const q of R.a) if (!q.rough && Math.abs(u - q.u) < q.w / 2 + 1.0 + w * 1.4 && y > 1.35 + w * 3 && y < q.sp + q.rise + 0.55) return true;
        if (t < 4.6 && y > 1.35 && t - y < 0.8 + w * 2.6) return true;
        return fbm(u * 0.13 + sd, sd * 0.31, 2) > 0.6 && y > 0.5 + w * 2;
      };
      for (let k = 0; k < COURSE.length && !back; k++) {
        const [y0, ch] = COURSE[k], yc = y0 + ch / 2; if (y0 > hiMax) break;
        let u = a - (k % 2) * 0.13; const odd = k % 2;
        while (u < b) {
          let l = 0.19 + Math.pow(r(), 1.3) * 0.2; const e0 = u - R.u0, e1 = R.u1 - u;
          if (long && e0 < 0.12) { u = R.u0; l = odd ? 0.44 : 0.26; } else if (long && e1 < 0.75) { const q = odd ? 0.26 : 0.44; if (e1 <= q + 0.12) l = e1; else l = Math.min(l, e1 - q); if (l < 0.1) { u += Math.max(l, 0.02); continue; } }
          const uc = u + l / 2; u += l;
          if (uc > b + 0.02 || uc < a || !neat(uc, yc) || !at(uc, yc, ch * 0.35) || !at(uc - l * 0.45, yc, 0) || !at(uc + l * 0.45, yc, 0) || R.a.some((q) => inArch(q, uc, yc, 0.3 + l * 0.2)) || r() < 0.03) continue;
          put(n, c, uc, yc + (fbm(uc * 0.45 + sd, yc * 0.6, 2) - 0.5) * 0.16 * Math.min(1, Math.min(uc - R.u0, R.u1 - uc) / 1.2), l - 0.004 - r() * 0.012, ch - 0.004 - r() * 0.02, 0.03 + r() * 0.05, (r() - 0.5) * 0.06, square(r), toneOf(r, y0));
        }
      }
      // the rough stones, large ones first, each kept clear of its neighbours; mortar shows all round them
      const G2 = new Map(), key = (i, j) => i * 4096 + j, C = 0.5;
      const clear = (u, y, hw, hh) => { const i = Math.floor(u / C), j = Math.floor(y / C); for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) { const L = G2.get(key(i + p, j + q)); if (L) for (let e = 0; e < L.length; e++) { const s = L[e], x = Math.abs(u - s[0]) / (hw + s[2]); if (x > 0.7661) continue; const v = Math.abs(y - s[1]) / (hh + s[3]); if (v > 0.7661) continue; if (x ** 2.6 + v ** 2.6 < 0.5) return false; } } return true; };   // (0.7661 ** 2.6 = 0.5: beyond it no power needs working out)
      const hMax = Math.min(hiMax, 9), y0 = Math.min(0, ...F.map((f) => f.lo0)), area = (b - a) * (hMax - y0);
      for (const [l0, l1, per] of back ? [[0.2, 0.36, 26], [0.12, 0.19, 30]] : [[0.34, 0.52, 12], [0.21, 0.34, 90], [0.13, 0.2, 150], [0.06, 0.11, 190]]) for (let k = Math.floor(area * per); k > 0; k--) {
        if (!(k & 127)) yield;
        const edge = back ? 0.9 : 0.62 + r() * 0.4, u = a + r() * (b - a), y = y0 + r() * (hMax - y0), l = l0 + r() * (l1 - l0), h = l * (0.46 + r() * 0.42), hw = l / 2, hh = h / 2;
        if (!clear(u, y, hw, hh)) continue;
        if (back ? y < coatEdge(n[0] ? c : u, n[0] ? u : c) + 0.1 : neat(u, y)) continue;
        if (!at(u, y, hh * 0.5) || !at(u - hw * edge, y, 0) || !at(u + hw * edge, y, 0) || !at(u, Math.max(y0, y - hh * 0.8), 0)) continue;
        if (R.a.some((q) => inArch(q, u, y, 0.3 + l * 0.3))) continue;
        // here and there the old coat still covers them, more low down (f029, b052, f237)
        if (!back && l < 0.4 && fbm(u * 0.8 + sd, y * 0.95 + sd * 0.3, 2) + (y < 0.9 ? 0.07 : 0) > 0.63) continue;
        const g = key(Math.floor(u / C), Math.floor(y / C)); if (!G2.has(g)) G2.set(g, []); G2.get(g).push([u, y, hw, hh]);
        put(n, c, u, y, l * 1.04, h * 1.06, back ? 0.03 + r() * 0.03 : 0.03 + l * (0.12 + r() * 0.16), (r() - 0.5) * 0.6 + (r() < 0.5 ? Math.PI : 0), rough(r), jamb ? toneOf(r, y).map((v) => v * 0.78) : back ? toneOf(r, y).map((v) => v * 0.52) : toneOf(r, y));
      }
    }
    // the rings of wedge stones over the arches, and squared blocks up the big door's jambs
    for (const q of P.arches) for (let k = 0; k < q.count; k++) {
      const t = Math.PI * (k + 0.5) / q.count, x = Math.cos(t) * (q.w / 2 + q.depth / 2), y = q.sp + Math.sin(t) * (q.rise + q.depth / 2), nl = Math.atan2(Math.sin(t) / (q.rise + q.depth / 2), Math.cos(t) / (q.w / 2 + q.depth / 2));
      const flip = q.n[1] > 0 || q.n[0] < 0 ? 1 : -1, w = Math.PI * (q.w / 2 + q.rise + q.depth) / 2 / q.count;
      put(q.n, q.c, q.u + x, y, q.depth * (q.rough ? 0.75 + r() * 0.5 : 0.95 + r() * 0.12), w * (q.rough ? 0.78 + r() * 0.2 : 0.95), (q.rough ? 0.05 : 0.06) + r() * 0.03, flip * nl + (q.rough ? (r() - 0.5) * 0.22 : 0), q.rough ? rough(r) : square(r), toneOf(r, 2));
    }
    // loose rubble on the broken tops
    for (const [x0, z0, x1, z1, h0, h1, h2, h3] of P.tops) {
      const sl = Math.hypot(1, (h1 + h2 - h0 - h3) / 2 / (x1 - x0), (h3 + h2 - h0 - h1) / 2 / (z1 - z0)); let k = (x1 - x0) * (z1 - z0) * 22 * Math.min(7, 1 + (sl - 1) * 4); k = Math.floor(k) + (r() < k % 1 ? 1 : 0);
      for (; k > 0; k--) {
        const s = r(), t = r(), x = x0 + (x1 - x0) * s, z = z0 + (z1 - z0) * t, y = (h0 * (1 - s) + h1 * s) * (1 - t) + (h3 * (1 - s) + h2 * s) * t, z2 = sl > 1.22 ? 0.13 + Math.pow(r(), 1.7) * 0.25 : 0.09 + Math.pow(r(), 2.2) * 0.23;   // (the deep heaps' stones are bigger: f110)
        const a = r() * 6.283, b = (r() - 0.5) * 1.3, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), lx = z2 * (1 + r() * 0.75), ly = z2 * (0.75 + r() * 0.45), g = LOOSE + Math.floor(r() * 3);
        S[g].push([ca * lx, 0, -sa * lx, 0, sa * sb * ly, cb * ly, ca * sb * ly, 0, sa * cb * z2, -sb * z2, ca * cb * z2, 0, x, y + ly * 0.28, z, 1]); const c = toneOf(r, 1); T[g].push([c[0] * 0.95, c[1] * 0.94, c[2] * 0.93]);
      }
    }
    yield; P.g = new Group(); P.near = new Group(); P.mid = new Group(); P.far = new Group(); P.g.add(P.near, P.mid, P.far);
    for (const [k, g] of nearShapes().entries()) {
      if (!S[k].length) continue; yield;
      // (largest first: from afar the smallest are left out)
      if (k < ROUGH || k >= LOOSE) { const len = (e) => Math.hypot(e[0], e[1], e[2]), o = S[k].map((_, i) => i).sort((a, b) => len(S[k][b]) - len(S[k][a])); S[k] = o.map((i) => S[k][i]); T[k] = o.map((i) => T[k][i]); }
      const m = new InstancedMesh(g, mat, S[k].length); S[k].forEach((e, i) => { M.fromArray(e); m.setMatrixAt(i, M); m.setColorAt(i, col.setRGB(...T[k][i])); });
      m.castShadow = k >= LOOSE; m.receiveShadow = true; m.userData.noCollide = true; m.computeBoundingSphere(); P.near.add(m);
      for (const [grp, geo, a, b] of [[P.mid, midShapes()[k], 0.66, 0.85], [P.far, farShapes()[k], 0.4, 0.7]]) { const f = new InstancedMesh(geo, mat, S[k].length); f.instanceMatrix = m.instanceMatrix; f.instanceColor = m.instanceColor; f.boundingSphere = m.boundingSphere; if (k < ROUGH || k >= LOOSE) f.count = Math.ceil(S[k].length * (k < ROUGH ? a : b)); f.receiveShadow = true; f.userData.noCollide = true; grp.add(f); }
    }
    G.add(P.g);
  }
  const all = [...patches.values()];
  let last = null, job = null;
  // called every frame with the camera; far away it only looks at one distance
  G.userData.near = (cam) => {
    let best = null, bd = BUILD, changed = false;
    for (const P of all) {
      const d = P.at.distanceTo(cam.position);
      if (P.g?.parent) { P.g.visible = d < SHOW; P.near.visible = d < CLOSE; P.mid.visible = d >= CLOSE && d < MID; P.far.visible = d >= MID; } else if (d < bd && P !== job?.P) { bd = d; best = P; }
    }
    if (!job && best) job = { P: best, it: make(best) };
    const ms = job ? slice(7) : 0; if (ms) { const t = performance.now(); let r; do r = job.it.next(); while (!r.done && performance.now() - t < ms); spent(t); if (r.done) { job = null; changed = true; } }   // (what is laid stays: a patch begun is finished, then the nearest)
    last = best || job; return changed || !!job;
  };
  G.userData.stats = () => { let n = 0, t = 0, b = 0; for (const P of all) if (P.g?.parent) { b++; for (const m of P.near.children) n += m.count; for (const m of (P.near.visible ? P.near : P.mid.visible ? P.mid : P.far).children) { if (P.g.visible) t += m.count * (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; } } return { patches: all.length, built: b, stones: n, shownTris: Math.round(t), busy: !!last }; };
  return G;
}

export function build(ctx = {}) {   // alone: a sample of wall 4 x 2.6 m
  const f = [{ n: [0, 1], c: 0, u0: -2, u1: 2, lo0: 0, lo1: 0, hi0: 2.6, hi1: 2.3, kind: 'wall' }], G = palaceStones(f, [[-2, -0.6, 2, 0, 2.6, 2.3, 2.3, 2.6]], [], ctx.mat);
  const cam = { position: new Vector3(...[toWorld(0, 0)].map(([x, z]) => [x, PF, z])[0]) }; while (G.userData.near(cam)); return G;
}
