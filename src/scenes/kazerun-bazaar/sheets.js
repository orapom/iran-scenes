// The drawn sheets of the bazaar as plain numbers (no three.js, no page): whitewash, plaster, floor tiles, shutters, wood, stone... Drawn point by point, 0.7 s on a desk
// computer and some 4 s on a phone, so a worker does it beside the page (sheets.job.js, src/beside.js); where there is none, the page calls draw(name) itself: the same numbers.
import { rng, noise2, fbm } from '../../noise.js';

const S = 512;
// px(u, v, x, y) -> [r, g, b (0..255), height 0..1]; size: metres the picture covers. Gives { map, nm }: the colours and, with a bump, the normals
const sheet = (px, size, bump = 2, rough) => ({ size, rough, bump, n: S, draw() {
  const a = new Uint8ClampedArray(S * S * 4), h = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const c = px(x / S, y / S, x, y), i = y * S + x; a[i * 4] = c[0]; a[i * 4 + 1] = c[1]; a[i * 4 + 2] = c[2]; a[i * 4 + 3] = c[4] ?? 255; h[i] = c[3] ?? 0; }
  if (!bump) return { map: a }; const nm = new Uint8ClampedArray(S * S * 4), X = (k) => (k + S) % S;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, dx = (h[y * S + X(x + 1)] - h[y * S + X(x - 1)]) * bump, dy = (h[X(y + 1) * S + x] - h[X(y - 1) * S + x]) * bump, l = Math.hypot(dx, dy, 1);
    nm[i * 4] = (-dx / l * 0.5 + 0.5) * 255; nm[i * 4 + 1] = (dy / l * 0.5 + 0.5) * 255; nm[i * 4 + 2] = (1 / l * 0.5 + 0.5) * 255; nm[i * 4 + 3] = 255;
  }
  return { map: a, nm };
} });
const mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], sat = (x) => Math.min(1, Math.max(0, x)), smooth = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };

function all() {
  // the noise fields are drawn once and looked up (drawing them anew for each texture took seconds)
  let F8, F16, F64, FS;
  const fields = () => { F8 ??= field(5, 8, 5); F16 ??= field(7, 16, 4); F64 ??= field(9, 64, 2); FS ??= [F8, F16, F64]; };
  const field = (seed, k, o) => { const n = noise2(seed, k), a = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) a[y * S + x] = fbm(n, x / S * k, y / S * k, o); return a; };
  const W = 1024, n8 = 0, n16 = 1, n64 = 2, n256f = 3, w = new Float32Array(256 * 256), rr = rng(11); for (let i = 0; i < w.length; i++) w[i] = rr();
  const n256 = (x, y) => w[((Math.floor(y) & 255) << 8) | (Math.floor(x) & 255)], at = (a, u, v) => a[((Math.floor(v * S) + W) % S) * S + ((Math.floor(u * S) + W) % S)], f = (n, u, v) => at(FS[n] || F64, u, v); void n256f;
  const D = {};
  D.white = sheet((u, v) => { const a = f(n8, u, v, 8, 5), g = n256(u * 256, v * 256), w = f(n16, u, v, 16, 4), c = mix3([248, 248, 245], [238, 237, 232], smooth(0.4, 0.75, a)); const k = 1 - 0.03 * g; return [c[0] * k, c[1] * k, c[2] * k, w * 0.7 + g * 0.08]; }, 3.2, 3);
  D.old = sheet((u, v) => {   // old gypsum plaster: pale and grey, stained in streaks, broken here and there to the brown coat below (koj-3)
    const a = f(n8, u, v), b = at(F16, u + 0.3, v), g = n256(u * 256, v * 256), st = at(F16, u + 0.41, v * 0.25), big = at(F8, u + 0.6, v + 0.2);
    let c = mix3([222, 219, 210], [200, 196, 186], smooth(0.35, 0.7, a)); c = mix3(c, [158, 154, 146], 0.55 * smooth(0.5, 0.78, st)); const hole = 0;
    const crack = smooth(0.006, 0, Math.abs(a - 0.52)) * 0.6; const k = (1 - 0.05 * g) * (1 - crack * 0.35); return [c[0] * k, c[1] * k, c[2] * k, 0.6 - hole * 0.22 + b * 0.25 + g * 0.05 - crack * 0.15, 128 + 127 * sat((big * 0.55 + b * 0.45 - 0.25) * 2)];
  }, 4.6, 2.6);
  D.render = sheet((u, v) => { const a = f(n8, u, v), b = at(F16, u + 0.2, v), g = n256(u * 256, v * 256), k = 0.97 + 0.04 * g, c = mix3([226, 220, 208], [196, 188, 172], smooth(0.35, 0.7, a * 0.6 + b * 0.4)); return [c[0] * k, c[1] * k, c[2] * k, 0]; }, 9, 0);
  D.brick = sheet((u, v, x, y) => {   // pale yellow facing brick, 200 x 56 mm, light joints (the town's own brick: com-view-of-kazerun-18)
    const row = Math.floor(v * 32), U = u * 9 + (row % 2) * 0.5, bu = U - Math.floor(U), bv = v * 32 - row, j = Math.min(Math.min(bu, 1 - bu) * 3.6, Math.min(bv, 1 - bv)), id = n256(Math.floor(U) % 9 * 5 + 1, row * 7 + 3), g = n256(x * 1.3, y * 1.3), w = f(n8, u, v);
    let c = mix3([198, 176, 138], [178, 152, 112], id); c = mix3(c, [134, 106, 70], 0.35 * smooth(0.5, 0.75, w)); if (g > 0.8) c = mix3(c, [120, 96, 64], 0.3); if (j < 0.11) c = mix3([176, 164, 140], [150, 138, 116], g);
    return [...c, j < 0.11 ? 0 : 0.5 + 0.12 * g];
  }, 1.8, 0.6);
  D.terrazzo = sheet((u, v, x, y) => {   // tiles of 300 mm scored into small bars that run along the lane, 37 x 100 mm, coarse black and brown chips, some tiles greyer (com-kazerun-bazaar-5)
    const N = 4, tu = u * N, tv = v * N, a = tu - Math.floor(tu), b = tv - Math.floor(tv), id = n256(Math.floor(tu) * 7 + 3, Math.floor(tv) * 5 + 1), ba = (a * 8) % 1, bb = (b * 3) % 1, j = Math.min(Math.min(ba, 1 - ba), Math.min(bb, 1 - bb) * 2.7), edge = Math.min(a, b, 1 - a, 1 - b), wear = f(n8, u, v);
    const h = n256(x * 0.42 + 9, y * 0.42 + 4), g = n256(x * 1.7, y * 1.7); let c = mix3([214, 203, 170], [188, 178, 150], id); if (g > 0.88) c = mix3(c, [120, 104, 80], 0.6); if (h > 0.86) c = h > 0.9 ? [46, 42, 38] : [112, 82, 58]; c = mix3(c, [140, 130, 106], 0.4 * smooth(0.45, 0.7, wear));
    if (edge < 0.012) return [118, 110, 90, 0]; if (j < 0.13) return [...mix3([158, 147, 118], [120, 110, 88], smooth(0.4, 0.7, wear)), 0.12]; return [...c, 0.5];
  }, 1.2, 1.7);
  D.pave = sheet((u, v, x, y) => {   // square floor bricks of 200 mm, worn hollow, earth in the joints (the usual floor of such houses; INFERRED here)
    const N = 6, tu = u * N, tv = v * N + (Math.floor(tu) % 2) * 0.5, a = tu - Math.floor(tu), b = tv - Math.floor(tv), j = Math.min(a, b, 1 - a, 1 - b), id = n256(Math.floor(tu) * 7 + 2, (Math.floor(tv) % N) * 3 + 7), g = n256(x * 0.8, y * 0.8), w = f(n8, u, v);
    let c = mix3([176, 146, 108], [150, 120, 88], id); c = mix3(c, [128, 108, 84], 0.6 * smooth(0.42, 0.68, w)); if (g > 0.86) c = mix3(c, [96, 76, 56], 0.4); return j < 0.035 ? [112, 98, 78, 0] : [...c, 0.4 + 0.2 * Math.min(1, j * 5)];
  }, 1.2, 1.4);
  D.octa = sheet((u, v, x, y) => {   // 300 mm tiles, grey-brown and dull red, a pale line round an eight-sided field that lies across the joint (negah-6)
    const N = 6, tu = u * N, tv = v * N, a = tu - Math.floor(tu), b = tv - Math.floor(tv), dx = Math.min(a, 1 - a), dy = Math.abs(b - 0.5), id = n256(Math.floor(tu) * 7 + 5, Math.floor(tv) * 3 + 2), g = n256(x * 0.9, y * 0.9), wear = f(n8, u, v), s = at(F16, u + 0.2, v);
    const d = Math.max(dx - 0.36, dy - 0.36, (dx + dy - 0.55) * 0.8), line = Math.abs(d) < 0.022 || (d > 0 && dy < 0.02) || Math.min(dx, b, 1 - b) < 0.016;
    let c = d < 0 && n256(Math.round(tu) * 5 + 1, Math.floor(tv) * 3 + 2) > 0.6 ? [122, 84, 78] : mix3([150, 132, 118], [126, 112, 102], id); if (g > 0.85) c = mix3(c, [84, 72, 64], 0.4); if (line) c = [196, 182, 164]; c = mix3(c, [112, 96, 82], 0.55 * smooth(0.45, 0.68, wear * 0.6 + s * 0.4)); return [...c, line ? 0.2 : 0.5];
  }, 1.8, 1);
  D.paver = sheet((u, v, x, y) => {   // worn grey-buff slabs of 300 mm, scored across, soiled in the joints (ava-1)
    const N = 4, tu = u * N, tv = v * N, a = tu - Math.floor(tu), b = tv - Math.floor(tv), id = n256(Math.floor(tu) * 7 + 2, Math.floor(tv) * 3 + 9), g = n256(x * 0.9, y * 0.9), w = f(n8, u, v), s = at(F16, u + 0.3, v), j = Math.min(a, b, 1 - a, 1 - b), way = (Math.floor(tu) + Math.floor(tv)) % 2 ? a : b, rib = Math.abs((way * 5) % 1 - 0.5);
    let c = mix3([176, 162, 140], [148, 138, 122], id); c = mix3(c, [112, 100, 84], 0.6 * smooth(0.45, 0.7, w)); if (g > 0.86) c = mix3(c, [90, 78, 64], 0.5); const gone = smooth(0.46, 0.62, s), cut = rib > 0.42 ? 1 - gone : 0; c = mix3(c, [96, 86, 72], cut * 0.55); if (j < 0.012 + 0.014 * s) c = [104, 93, 78];
    return [...c, j < 0.02 ? 0 : 0.6 - cut * 0.25];
  }, 1.2, 1.6);
  const tile = (kind) => sheet((u, v) => {   // 300 mm maroon and cream tiles: petals (com-kazerun-bazaar-1) or scallops (koj-3, negah-8)
    const N = 4, tu = u * N, tv = v * N, a = tu - Math.floor(tu), b = tv - Math.floor(tv), id = n256(Math.floor(tu) * 3 + 1, Math.floor(tv) * 5 + 2), g = n256(u * 256, v * 256), wear = f(n8, u, v, 8, 5); let red;
    if (kind === 'petal') { const p = (x, y) => Math.hypot(x, y) < 1 && Math.hypot(x - 1, y - 1) < 1; const flip = (Math.floor(tu) + Math.floor(tv)) % 2; red = flip ? p(a, b) && Math.abs(a - b) < 0.86 && Math.hypot(a, b) > 0.32 && Math.hypot(1 - a, 1 - b) > 0.32 : p(1 - a, b) && Math.hypot(1 - a, b) > 0.32 && Math.hypot(a, 1 - b) > 0.32; }
    else { const t = (a - b + 1) / 2, e = (a + b - 1) * 0.707; red = e < -0.02 + 0.15 * Math.pow(Math.abs(Math.sin(t * Math.PI * 3)), 0.6) * Math.sin(Math.PI * Math.min(1, t * 1.02)) && !(e < -0.5 && t > 0.4); }   // each tile parted corner to corner by three lobes
    let c = red ? (kind === 'petal' ? [146, 84, 84] : [160, 126, 127]) : [203, 195, 182]; c = mix3(c, [178, 164, 154], 0.1 + 0.42 * smooth(0.42, 0.66, wear)); const k = 0.9 + 0.1 * id - 0.06 * g, j = Math.min(a, b, 1 - a, 1 - b); if (j < 0.018) return [138, 128, 116, 0]; return [c[0] * k, c[1] * k, c[2] * k, 0.5 + 0.05 * g];
  }, kind === 'petal' ? 1.2 : 1.6, 1.2);
  D.ogee = sheet((u, v, x, y) => {   // maroon and cream tiles in waving columns (com-kazerunhistoricalbazaar)
    const c0 = u * 8, m = Math.round(c0), swell = Math.sin(v * 8 * 6.2832), k = (c0 < m + (m % 2 ? 1 : -1) * 0.3 * Math.sign(swell) * Math.abs(swell) ** 0.8 ? m + 7 : m) % 2, g = n256(x, y), s = f(n8, u, v), jn = Math.min(Math.abs((u * 4) % 1 - 0.5), Math.abs((v * 4) % 1 - 0.5)); let c = k ? [134, 88, 88] : [212, 205, 192]; c = mix3(c, [150, 138, 122], 0.28 * smooth(0.45, 0.75, s) + 0.1 * g); if (jn > 0.492) c = mix3(c, [96, 86, 76], 0.6); return [...c, jn > 0.492 ? 0 : 0.5 + 0.06 * g];
  }, 1.8, 1.4);
  D.petal = tile('petal'); D.scallop = tile('scallop');
  D.shutter = sheet((u, v) => { const r = v * 16 - Math.floor(v * 16), h = Math.pow(Math.sin(r * Math.PI), 0.6), w = f(n8, u, v, 8, 5), g = f(n64, u, v * 0.2, 64, 2), k = 0.72 + 0.28 * h, rust = smooth(0.66, 0.8, w * 0.7 + g * 0.3); const c = mix3([222, 222, 216], [150, 112, 82], rust * 0.7); return [c[0] * k, c[1] * k, c[2] * k, h]; }, 1.28, 2.4);
  D.sheet = sheet((u, v) => { const h = 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * 13), a = f(n8, u, v, 8, 5), s = f(n64, u, v * 0.12, 64, 3); let c = mix3([176, 180, 172], [196, 190, 170], a); c = mix3(c, [128, 98, 74], 0.75 * smooth(0.56, 0.74, a * 0.55 + s * 0.45)); const k = 0.82 + 0.18 * h; return [c[0] * k, c[1] * k, c[2] * k, h]; }, 1, 3);
  D.wood = sheet((u, v) => { const b = Math.floor(u * 6), e = u * 6 - b, id = n256(b * 3 + 1, 7), g = at(F64, u, v * 0.06), k = (0.72 + 0.4 * g) * (0.85 + 0.3 * id); if (e < 0.03) return [38, 28, 20, 0]; return [150 * k, 112 * k, 76 * k, 0.5 + g * 0.3]; }, 1.2, 1.8);
  D.mat = sheet((u, v) => { const N = 48, a = Math.floor(u * N), b = Math.floor(v * N), w = (a + Math.floor(b / 2)) % 4 < 2, e = w ? v * N - b : u * N - a, id = n256(a % 64, b % 64), hole = f(n16, u, v) > 0.735 && id > 0.12, old = f(n8, u, v); const k = (0.78 + 0.35 * Math.sin(e * Math.PI)) * (0.8 + 0.25 * id) * (0.8 + 0.4 * old); return [176 * k, 156 * k, 118 * k, 0.4 + 0.6 * Math.sin(e * Math.PI), hole ? 0 : 255]; }, 1.3, 0.9);
  D.stone = sheet((() => {   // roughly squared limestone in uneven courses, small stones wedged between, mortar smeared over the joints
    const r = rng(31), ROWS = []; let y = 0; while (y < 0.95) { let h = 0.055 + r() * 0.055; if (y + h > 0.94) h = 1 - y; const X = [], x0 = r(); let x = 0; while (x < 0.999) { let l = r() < 0.2 ? 0.025 + r() * 0.03 : 0.07 + r() * 0.12; if (x + l > 0.95) l = 1 - x; X.push([x, l, r(), 0.1 + r() * 0.25, (r() - 0.5) * 0.016]); x += l; } ROWS.push([y, h, x0, X]); y += h; }
    return (u, v) => {
      const a = f(n8, u, v), b = at(F16, u + 0.37, v), g = f(n64, u, v, 64, 3), q = n256(u * 256, v * 256), V = ((v + (b - 0.5) * 0.045) % 1 + 1) % 1, U0 = u + (at(F16, u, v + 0.41) - 0.5) * 0.05;
      const R = ROWS.find((k) => V < k[0] + k[1]) || ROWS[ROWS.length - 1], U = ((U0 + R[2]) % 1 + 1) % 1, k = R[3].find((c) => U < c[0] + c[1]) || R[3][R[3].length - 1], du = Math.min(U - k[0], k[0] + k[1] - U), dv = Math.min(V - R[0], R[0] + R[1] - V) + k[4] * (U - k[0] - k[1] / 2) / k[1];
      const c0 = 0.022, d = du < c0 && dv < c0 ? c0 - Math.hypot(c0 - du, c0 - dv) : Math.min(du, dv), e = smooth(0.002 + 0.006 * a, 0.011 + 0.008 * b, d), stone = mix3(mix3([188, 176, 152], [150, 138, 118], k[2]), [170, 146, 112], k[3] * a), m = 0.78 + 0.3 * g + 0.1 * (q - 0.5);
      const c = mix3([174, 160, 134], stone, e * (0.75 + 0.25 * smooth(0.35, 0.6, b))), dark = 1 - 0.32 * Math.exp(-(((d - 0.006) / 0.004) ** 2)) * smooth(0.3, 0.6, a); return [c[0] * m * dark, c[1] * m * dark, c[2] * m * dark, e * (0.55 + 0.25 * k[2]) + g * 0.35]; };
  })(), 2.8, 5);
  const id2 = (u, v) => n256(u * 512 + 11, v * 512 + 5);
  D.earth = sheet((u, v) => { const a = f(n8, u, v, 8, 6), g = n256(u * 256, v * 256), p = f(n64, u, v, 64, 2); const q = at(F16, u + 0.21, v), t = at(F8, u + 0.5, v + 0.31); let c = mix3([190, 168, 134], [158, 136, 106], a); c = mix3(c, [134, 116, 92], 0.4 * smooth(0.55, 0.75, t)); c = mix3(c, [204, 184, 150], 0.35 * smooth(0.55, 0.72, q)); if (g > 0.93) c = mix3(c, id2(u, v) > 0.5 ? [112, 102, 88] : [214, 200, 174], 0.45); const k = 0.9 + 0.09 * g + 0.12 * p; return [c[0] * k, c[1] * k, c[2] * k, a * 0.6 + p * 0.5]; }, 5, 3);
  D.asphalt = sheet((u, v) => { const g = n256(u * 256, v * 256), a = f(n8, u, v, 8, 5), k = 84 + 24 * g + 12 * (a - 0.5); return [k, k * 0.99, k * 0.97, g]; }, 4, 1);
  D.grass = sheet((u, v, x, y) => { const a = f(n8, u, v), b = at(F16, u + 0.3, v), g = n256(x * 0.9, y * 0.5), s = at(F64, u * 2, v), dry = smooth(0.5, 0.72, a * 0.6 + b * 0.4); let c = mix3([92, 116, 48], [142, 134, 74], dry * 0.8); c = mix3(c, [128, 108, 78], 0.7 * smooth(0.68, 0.78, b)); const k = 0.62 + 0.42 * g + 0.3 * (s - 0.5); return [c[0] * k, c[1] * k, c[2] * k, g]; }, 3.4, 2);   // lawn, dry in patches
  D.used = sheet((u, v) => { const a = f(n8, u, v), b = at(F16, u + 0.27, v), g = n256(u * 256, v * 256), s = at(F64, u * 0.12, v), t = at(F64, u + 0.5, v * 0.1), k = 1 - 0.07 * smooth(0.4, 0.75, a) - 0.045 * smooth(0.5, 0.8, b) - 0.05 * smooth(0.72, 0.8, s) - 0.02 * g + 0 * t, c = 253 * k; return [c, c * (0.985 + 0.015 * k), c * (0.94 + 0.06 * k), 0]; }, 1.7, 0);   // handled paint and plastic: dust, scuffs, fine scratches
  D.grain = sheet((() => { const r = rng(41), n = 40, C = Array.from({ length: n * n }, () => [r(), r(), r(), r() * 3.14]); return (u, v) => { const X = u * n, Y = v * n, I = Math.floor(X), J = Math.floor(Y); let best = 9, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = C[((J + j + n) % n) * n + ((I + i + n) % n)], dx = I + i + q[0] - X, dy = J + j + q[1] - Y, c = Math.cos(q[3]), s = Math.sin(q[3]), d = Math.hypot((dx * c + dy * s) * 0.62, (dy * c - dx * s) * 1.15); if (d < best) { best = d; id = q[2]; } } const h = Math.max(0, 1 - best * 1.7), k = (0.34 + 0.66 * smooth(0, 0.45, h)) * (0.72 + 0.28 * id) * 255; return [k, k, k, h]; }; })(), 0.34, 2.4);   // seeds, beans, dried leaves: heaped grains of 5-10 mm
  D.spray = sheet((() => { const r = rng(9), L = Array.from({ length: 15 }, (_, i) => { const t = 0.12 + i / 15 * 0.8, e = i % 2 ? 1 : -1, a = e * (0.5 + r() * 0.7); return [0.5 + e * 0.09 + Math.sin(a) * 0.1, t + 0.02, a, 0.13 + r() * 0.05, 0.05 + r() * 0.02, 0.75 + r() * 0.25]; });   // a twig with fifteen leaves
    return (u, v) => { if (Math.abs(u - 0.5) < 0.008 && v > 0.03 && v < 0.93) return [120, 100, 80, 0, 255]; for (const [x, y, a, l, w, k] of L) { const dx = u - x, dy = v - y, p = (dx * Math.sin(a) + dy * Math.cos(a)) / l, q = (dx * Math.cos(a) - dy * Math.sin(a)) / w; if (Math.abs(p) < 1 && Math.abs(q) < 1 - p * p) { const c = 255 * k * (Math.abs(q) < 0.08 ? 0.8 : 1); return [c, c, c * 0.95, 0, 255]; } } return [190, 190, 180, 0, 0]; }; })(), 1, 0);
  D.weave = sheet((u, v) => { const a = Math.sin(u * 402) * Math.sin(v * 402), g = f(n16, u, v, 16, 3), k = 226 + 14 * a + 20 * (g - 0.5); return [k, k, k, a * 0.5 + 0.5]; }, 0.6, 0.8);
  D.brush = sheet((u, v) => { const ring = at(F64, 0.3, v * 0.7), d = f(n16, u, v), s = at(F64, u, v * 0.1), k = 0.92 + 0.07 * ring + 0.02 * s - 0.02 * smooth(0.45, 0.75, d); const c = 235 * Math.min(1, k); return [c, c, c * 0.99, d * 0.22 + ring * 0.12]; }, 0.7, 1.1);   // spun and knocked about: rings, dents, dull patches
  D.sign = sheet((u, v) => { const a = f(n8, u, v), s = at(F64, u, v * 0.08), k = 0.86 + 0.18 * a - 0.3 * smooth(0.55, 0.75, s) * 0.8; let c = [250 * k, 248 * k, 242 * k]; c = mix3(c, [120, 84, 58], 0.8 * smooth(0.66, 0.74, a * 0.6 + s * 0.4)); return [...c, 0.5]; }, 2.6, 0);
  D.wear = { px: 1, n: S, draw() {   // cracks (r), broad noise (g), drips (b)
    const n = S, d = new Uint8ClampedArray(n * n * 4), G = 7, rr2 = rng(23), pt = Array.from({ length: G * G }, () => [rr2(), rr2()]);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = i / n, v = j / n, X = (u + 0.09 * (at(F16, u, v) - 0.5) + 0.02 * (at(F64, u, v) - 0.5)) * G, Y = (v + 0.09 * (at(F16, u + 0.4, v + 0.2) - 0.5) + 0.02 * (at(F64, u + 0.5, v) - 0.5)) * G, I = Math.floor(X), J = Math.floor(Y); let d1 = 9, d2 = 9;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = pt[((J + b + G) % G) * G + ((I + a + G) % G)], d = Math.hypot(I + a + q[0] - X, J + b + q[1] - Y); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
      d.set([255 * smooth(0.035, 0.008, d2 - d1), 255 * at(F8, u + 0.13, v + 0.37), 255 * at(F16, u, v * 0.15), 255], (j * n + i) * 4);
    }
    return { map: d };
  } };
  const plain = (fn) => ({ px: 1, n: 64, draw() { const n = 64, d = new Uint8ClampedArray(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = fn((i + 0.5) / n, 1 - (j + 0.5) / n) * 255; d.set([k, k, k, 255], (j * n + i) * 4); } return { map: d }; } });
  D.wet = plain((u, v) => { const x = u - 0.5, y = v - 0.5, a = Math.atan2(y, x), q = Math.hypot(x, y) * 2 / (0.72 + 0.14 * Math.sin(a * 2 + 1) + 0.09 * Math.sin(a * 5) + 0.05 * Math.sin(a * 11 + 2)); return smooth(1, 0.72, q); });   // a puddle's outline
  D.slab = plain((u, v) => { const e = (t, w) => smooth(0, w, Math.min(t, 1 - t)); return 1 - 0.8 * e(u, 0.27) * e(v, 0.14); });   // the dark under a car: even below it, soft at the edge
  D.spot = plain((u, v) => { const q = Math.hypot(u - 0.5, v - 0.5) * 2; return 1 - 0.62 * smooth(1, 0.45, q); });
  D.puff = plain((u, v) => { const q = Math.hypot(u - 0.5, v - 0.5) * 2; return smooth(1, 0.1, q) * (0.55 + 0.45 * at(F8, u, v)); });
  D.fall = plain((u, v) => smooth(0, 0.3, u) * smooth(1, 0.7, u) * smooth(1, 0, v) * smooth(0, 0.04, v));
  return { D, fields };
}
let A = null;
// what each sheet is, without drawing it: { name: { n: points on a side, size (metres), bump, px: no repeat by metres } }
export const list = () => (A ??= all()).D;
export function draw(name) { A ??= all(); A.fields(); return A.D[name].draw(); }
