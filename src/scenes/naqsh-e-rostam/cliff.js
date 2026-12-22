// The cliff as a mesh: the face of rock.js swept along the foot curve in half-metre cells, and round every tomb and
// relief a fine collar of the same rock with the recess's side walls cut straight through it, so each cut keeps the
// sharp edge it has in the photos. Colours: pale buff limestone, ochre and grey patches, thin dark varnish runs.
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { noise2, fbm } from '../../tex.js';
import { TOMBS, PANELS, REG } from './site.js';
import { sm, hex, mix3, clamp, lerp, axis, gridIndex, hash } from './util.js';
import { at as onPath, S0, S1 } from './path.js';
import { face, crossDist, panelDist, panelTop, placeCuts, ridge } from './rock.js';
import { cavity } from './tex.js';

export const meta = {
  id: 'naqsh-e-rostam/cliff', name: { fa: 'دیوارهٔ کوه حسین', en: 'Cliff of Husain Kuh' }, kind: 'terrain', place: 'naqsh-e-rostam', made: 'code',
  size: { w: 340, d: 70, h: 64 }, sources: ['NOTES.md#plan', 'NOTES.md#cliff'], budget: { tris: 420000 },
};
const C = {
  buff: hex(0xd9bd98), light: hex(0xe4cfaf), ochre: hex(0xc79a6a), grey: hex(0xb3a795), scar: hex(0xeadbc0), red: hex(0xb07a50),
  varnish: hex(0x6b5b4c), dark: hex(0x3d342c), cut: hex(0xdcb58a),
};
const n1 = noise2(8111, 256), n2 = noise2(8112, 256), n3 = noise2(8113, 128);

// the rock's colour at (s, y) for a face sample N
function tint(s, y, N, cav) {
  let c = mix3(C.buff, C.light, sm(0.45, 0.68, fbm(n1, s * 0.05, y * 0.06, 3)));
  c = mix3(c, C.ochre, sm(0.48, 0.7, fbm(n2, s * 0.06 + 3, y * 0.05, 3)) * 0.55);
  c = mix3(c, C.grey, sm(0.5, 0.68, fbm(n3, s * 0.035 + 9, y * 0.05, 3)) * 0.6);
  c = mix3(c, C.red, sm(0.56, 0.74, fbm(n1, s * 0.11 + 31, y * 0.045, 3)) * 0.42 * sm(52, 20, y));
  // desert varnish: thin runs down from the crest and from ledges, on some stretches only
  const zone = sm(0.45, 0.62, fbm(n2, s * 0.025 + 50, y * 0.015, 2)), w = s + (fbm(n3, s * 0.1, y * 0.08, 2) - 0.5) * 1.6;
  const run = sm(0.55, 0.72, fbm(n3, w * 0.75, y * 0.018, 3)), reach = N.H - 6 - fbm(n1, s * 0.13, 7.7, 2) * 44;
  c = mix3(c, C.varnish, clamp(run * sm(reach - 6, reach + 10, y) * (0.35 + zone * 0.5), 0, 0.72));
  // fresh pale scars where blocks fell, dust along the foot
  c = mix3(c, C.scar, sm(0.64, 0.74, fbm(n2, s * 0.09 + 80, y * 0.1, 3)) * 0.55);
  c = mix3(c, C.scar, sm(7, 0, y) * 0.3);
  c = mix3(c, C.dark, clamp(N.cl * 0.62 + N.crack * 0.3, 0, 0.8));
  const spur = s > 200 ? 0.82 : s < -125 ? 0.88 : 1;
  const lum = (1 + N.tone * 0.2 + (fbm(n3, s * 0.5, y * 0.5, 2) - 0.5) * 0.18) * clamp(1 + cav * 0.3, 0.5, 1.14) * spur;
  return [c[0] * lum, c[1] * lum, c[2] * lum];
}
const cuts = (era) => TOMBS.concat(era === 'today' ? PANELS : []);
const cutDist = (c, s, y) => (c.cut ? crossDist(s - c.s, y - c.y) : panelDist(c, s - c.s, y - c.y));

function mesh(P, Co, index) {
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(Co, 3)); g.setIndex(index); g.computeVertexNormals(); return g;
}

export function build(ctx = {}) {
  const era = ctx.era || 'today'; placeCuts();
  const CS = cuts(era), ys = axis(-2, 70, -2, 70, 0.5, 0.5);
  const ss = axis(S0, S1, -218, 197, 0.5, 1.6), nu = ss.length, nv = ys.length, NN = nu * nv;
  const Z = new Float32Array(NN), Hs = new Float32Array(nu), CL = new Float32Array(NN), TN = new Float32Array(NN), CR = new Float32Array(NN);
  for (let i = 0; i < nu; i++) {
    Hs[i] = ridge(ss[i]);
    for (let j = 0; j < nv; j++) { const k = j * nu + i; if (ys[j] > Hs[i] + 1) { Z[k] = Z[k - nu]; CL[k] = CL[k - nu]; TN[k] = TN[k - nu]; continue; } const N = face(ss[i], ys[j], era); Z[k] = N.n; CL[k] = N.cl; TN[k] = N.tone; CR[k] = N.crack; }
  }
  const Hm = Hs.map((_, i) => { let t = 0, n = 0; for (let q = Math.max(0, i - 7); q <= Math.min(nu - 1, i + 7); q++) { t += Hs[q]; n++; } return t / n; });
  const cav = cavity(Z, nu, nv, 4), fine = cavity(Z, nu, nv, 1);
  const P = new Float32Array(NN * 3), Co = new Float32Array(NN * 3), hide = new Uint8Array(NN);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const k = j * nu + i, s = ss[i], H = Hs[i], over = Math.max(0, ys[j] - H), back = sm(0.5, 8, over),
      y = over ? Math.min(H + over * 0.12, lerp(H, Hm[i] - 0.4, back) + (fbm(n3, s * 0.3, over * 0.42, 3) - 0.5) * 2.2 * back) : ys[j];   // behind the edge the rock evens out into the hill
    let n = Z[k] - Math.min(over, 9) * 1.15, d = 9;
    if (ys[j] < 34) for (const c of CS) if (Math.abs(s - c.s) < 13) d = Math.min(d, cutDist(c, s, ys[j]));
    if (d < 1.15) n -= 0.35; if (d < 0.7 || over > 9.5) hide[k] = 1;
    const p = onPath(s, n), c = tint(s, y, { H, cl: CL[k], tone: TN[k], crack: CR[k] }, cav[k] + fine[k] * 0.8);
    P[k * 3] = p.x; P[k * 3 + 1] = y; P[k * 3 + 2] = p.z; Co[k * 3] = c[0]; Co[k * 3 + 1] = c[1]; Co[k * 3 + 2] = c[2];
  }
  // two sheets, so a view from close by or behind draws only what it needs
  const parts = []; const cutI = [-90, 72].map((s) => ss.findIndex((q) => q >= s)), range = [0, ...cutI, nu - 1];
  for (let q = 0; q < 3; q++) {
    const a = range[q], w = range[q + 1] - a + 1, p2 = new Float32Array(w * nv * 3), c2 = new Float32Array(w * nv * 3);
    for (let j = 0; j < nv; j++) { p2.set(P.subarray((j * nu + a) * 3, (j * nu + a + w) * 3), j * w * 3); c2.set(Co.subarray((j * nu + a) * 3, (j * nu + a + w) * 3), j * w * 3); }
    const h = (k) => hide[Math.floor(k / w) * nu + a + (k % w)];
    parts.push(mesh(p2, c2, gridIndex(w, nv, false, (A, B, D, E) => !(h(A) && h(B) && h(D) && h(E)))));
  }
  // the sheet's own surface between its vertices, for the collars to meet
  const sheet = (arr, s, y) => { const i = lo(ss, s); const f = (s - ss[i]) / (ss[i + 1] - ss[i]), v = clamp((y + 2) / 0.5, 0, nv - 1.001), j = Math.floor(v), g = v - j, k = j * nu + i; return (arr[k] * (1 - f) + arr[k + 1] * f) * (1 - g) + (arr[k + nu] * (1 - f) + arr[k + nu + 1] * f) * g; };
  const collars = []; for (const c of CS) collars.push(collar(c, era, (s, y) => sheet(Z, s, y), (s, y) => sheet(cav, s, y)), reveal(c, era));
  return { sheets: parts, collars: mergeGeometries(collars) };
}
const lo = (a, x) => { let i = 0, j = a.length - 2; while (i < j) { const m = (i + j + 1) >> 1; if (a[m] <= x) i = m; else j = m - 1; } return i; };

// the outline of a cut, anticlockwise from the bottom left, as straight runs [[u, v], [u, v]]
export function outline(c) {
  let pts;
  if (c.cut) { const h = REG.wTop / 2, m = REG.wMid / 2, a = REG.low, b = a + REG.mid, t = b + REG.top; pts = [[-h, 0], [h, 0], [h, a], [m, a], [m, b], [h, b], [h, t], [-h, t], [-h, b], [-m, b], [-m, a], [-h, a]]; }
  else { const h = c.w / 2; pts = [[-h, 0], [h, 0], [h, c.h]]; if (c.niche) { const cx = -h + c.niche[0] * c.w; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; pts.push([cx + Math.cos(a) * c.niche[1], c.h + Math.sin(a) * c.niche[2]]); } } pts.push([-h, c.h]); }
  return pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);
}
function collar(c, era, zAt, cavAt) {
  const M = 1.7, df = c.cut ? 0.17 : 0.13, wide = c.cut ? REG.wMid / 2 : c.w / 2, lines = c.cut ? [-wide, -REG.wTop / 2, REG.wTop / 2, wide] : [-wide, wide];
  const vl = c.cut ? [0, REG.low, REG.low + REG.mid, REG.low + REG.mid + REG.top] : [0, c.h], vm = c.cut ? vl[3] : c.h + (c.niche ? c.niche[2] : 0);
  const run = (a, stops, b) => { const o = []; let p = a; for (const q of [...stops, b]) { const n = Math.max(1, Math.round((q - p) / df)); for (let i = 0; i < n; i++) o.push(p + (q - p) * i / n); p = q; } o.push(b); return o; };
  const us = run(-wide - M, lines, wide + M), vs = run(Math.max(-M, -1 - c.y), vl, vm + M), nu = us.length, nv = vs.length;
  const D = new Float32Array(nu * nv), P = new Float32Array(nu * nv * 3), Co = new Float32Array(nu * nv * 3);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const k = j * nu + i, u = us[i], v = vs[j], s = c.s + u, y = c.y + v, d = c.cut ? crossDist(u, v) : panelDist(c, u, v); D[k] = d;
    if (d > 2.4 || d < -0.4) continue;
    const N = face(s, y, era), t = sm(0.9, 1.55, d); let n = lerp(N.n, zAt(s, y), t); if (d > 1.62) n -= 0.12;
    const p = onPath(s, n), q = tint(s, y, N, cavAt(s, y) + (N.n - zAt(s, y)) * 1.2 * (1 - t)), e = sm(0.5, 0, d) * 0.4, w = mix3(q, C.cut, e);
    P[k * 3] = p.x; P[k * 3 + 1] = y; P[k * 3 + 2] = p.z; Co[k * 3] = w[0]; Co[k * 3 + 1] = w[1]; Co[k * 3 + 2] = w[2];
  }
  const mid = (a, b, e, f) => { const i = a % nu, j = Math.floor(a / nu), u = (us[i] + us[i + 1]) / 2, v = (vs[j] + vs[j + 1]) / 2, d = c.cut ? crossDist(u, v) : panelDist(c, u, v); return d > 0 && Math.max(D[a], D[b], D[e], D[f]) < 1.75; };
  return mesh(P, Co, gridIndex(nu, nv, false, mid));
}
// the recess's side walls: cut straight in from the rock's face to behind the facade
function reveal(c, era) {
  const P = [], Co = [], I = [], back = c.cut ? c.n - 1.35 : c.n - 0.06, R = c.cut ? 9 : 3;
  for (const [a, b] of outline(c)) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / (c.cut ? 0.2 : 0.15))), base = P.length / 3;
    for (let i = 0; i <= n; i++) {
      const u = lerp(a[0], b[0], i / n), v = lerp(a[1], b[1], i / n), s = c.s + u, y = c.y + v, N = face(s, y, era), top = N.n;
      for (let j = 0; j <= R; j++) {
        const m = lerp(back, top, j / R), p = onPath(s, m), g = 0.86 + hash(Math.floor(s * 3 + v), Math.floor(m * 3), 5) * 0.12, k = 0.55 + 0.45 * sm(back, c.n + (c.cut || c.d), m);
        const w = mix3(C.cut, C.buff, 0.3 + fbm(n1, s * 0.6, y * 0.6 + m, 2) * 0.5);
        P.push(p.x, y, p.z); Co.push(w[0] * g * k, w[1] * g * k, w[2] * g * k);
      }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < R; j++) { const q = base + i * (R + 1) + j, w = q + R + 1; I.push(q, w + 1, w, q, q + 1, w + 1); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(Co, 3)); g.setIndex(I); g.computeVertexNormals();
  return g;
}
