// The houses of the quarter, near enough to be walked past or flown over: every outline becomes a house of brick, render or stone with a
// parapet, a felted or cemented roof, its stair head, water tank and evaporative cooler, and an open court or yard inside, as the
// satellite pictures and the drone frames show the quarter (v-vwb408k-105.2, v-f808m1q-161; kinds C, each single house D).
import { BufferGeometry, Color, Float32BufferAttribute, MeshStandardMaterial, Shape, ShapeUtils, Vector2 } from 'three';

export const meta = {
  id: 'alaeddin-hossein-shrine/houses', name: { fa: 'خانه‌های محله', en: 'Houses of the quarter' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 15, d: 14, h: 8 },
  sources: ['satellite pictures, drone frames v-vwb408k-105.2, v-f808m1q-161 (SOURCES.md)', 'OpenStreetMap (ODbL)'],
  budget: { tris: 60000 },
};
const lin = (h) => { const c = new Color(h); return [c.r, c.g, c.b]; };
const WALLS = ['#c9bca3', '#c2b297', '#cfc8bc', '#b5b3ae', '#d8d5ce', '#b19f88', '#c7c0b0', '#c0bdb7'].map(lin), FINISH = [0, 0, 1, 1, 2, 0, 0, 1];   // 0 brick, 1 render, 2 stone slabs
const ROOFS = ['#97948e', '#a8a49b', '#b3a994', '#7f7c77', '#a5957d', '#bab6ac', '#8b877f', '#8c7c66'].map(lin), RUST = lin('#8e4634'), WHITE = lin('#d9d9d5'), TANK = lin('#b7bcbd'), YARD = ['#b9b0a2', '#aca8a0', '#beb29e'].map(lin);
// kinds of surface, read by the shader: 0 roof, 1 outer wall, 2 court wall, 3 plain, 4 yard floor, 5 louvred metal
export class Houses {
  constructor(r) { this.r = r; this.P = []; this.N = []; this.C = []; this.A = []; this.trees = []; this.lots = []; }
  quad(p, n, c, a) { const [p0, p1, p2] = p, u = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], v = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]], f = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2]; for (const k of f < 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { this.P.push(...p[k]); this.N.push(...n); this.C.push(...c); this.A.push(...a[k]); } }
  // upright faces along a closed line; `out` 1: they look away from the inside, -1: into it
  sides(L, y0, y1, c, kind, seed, out = 1) { const s = ShapeUtils.area(L.map(([x, z]) => new Vector2(x, z))) > 0 ? 1 : -1; L.forEach(([x0, z0], i) => { const [x1, z1] = L[(i + 1) % L.length], l = Math.hypot(x1 - x0, z1 - z0); if (l < 0.05) return; const n = [(z1 - z0) / l * s * out, 0, -(x1 - x0) / l * s * out], b = Math.max(1, Math.round(l / 3.3)), w = Math.min(0.99, l / b / 10), k = kind + w, o = Math.floor(this.r() * 50); this.quad([[x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]], n, c, [[o, y0, k, seed], [o + b, y0, k, seed], [o + b, y1, k, seed], [o, y1, k, seed]]); }); }
  flat(L, holes, y, c, kind, seed, [cx, cz, ca, sa]) { const V = [L, ...holes].map((q) => q.map(([x, z]) => new Vector2(x, z))); if (ShapeUtils.area(V[0]) < 0) V[0].reverse(); for (let i = 1; i < V.length; i++) if (ShapeUtils.area(V[i]) > 0) V[i].reverse(); const F = ShapeUtils.triangulateShape(V[0], V.slice(1)), A = V.flat(); for (const f of F) for (const k of [f[0], f[2], f[1]]) { const { x, y: z } = A[k], u = x - cx, v = z - cz; this.P.push(x, y, z); this.N.push(0, 1, 0); this.C.push(...c); this.A.push(u * ca + v * sa, -u * sa + v * ca, kind + 0.33, seed); } }
  // the line moved inward by d
  inset(L, d) { const s = ShapeUtils.area(L.map(([x, z]) => new Vector2(x, z))) > 0 ? 1 : -1, n = L.length, N = L.map(([x, z], i) => { const [a, b] = L[(i + 1) % n], l = Math.hypot(a - x, b - z) || 1; return [-(b - z) / l * s, (a - x) / l * s]; }); return L.map(([x, z], i) => { const a = N[(i + n - 1) % n], b = N[i], m = [a[0] + b[0], a[1] + b[1]], k = 2 / Math.max(0.7, m[0] * m[0] + m[1] * m[1]); return [x + m[0] * k * d, z + m[1] * k * d]; }); }
  ring(L, d, y0, y1, c, seed) { const I = this.inset(L, d); this.sides(I, y0, y1, c.map((v) => v * 0.86), 3, seed, -1); L.forEach((p, i) => { const j = (i + 1) % L.length; this.quad([[p[0], y1, p[1]], [L[j][0], y1, L[j][1]], [I[j][0], y1, I[j][1]], [I[i][0], y1, I[i][1]]], [0, 1, 0], WHITE.map((v, k) => v * 0.55 + c[k] * 0.3), [0, 1, 2, 3].map(() => [0, 0, 3.33, seed])); }); return I; }
  box(x, z, w, d, y0, y1, [ca, sa], c, kind, seed, top = c) { const L = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [x + (u * ca - v * sa) / 2, z + (u * sa + v * ca) / 2]); this.sides(L, y0, y1, c, kind, seed); this.quad(L.map(([a, b]) => [a, y1, b]), [0, 1, 0], top, L.map(() => [0, 0, 3.33, seed])); }
  tank(x, z, y, [ca, sa]) { const r = 0.52, l = 0.8, n = 9, R = (t, e) => { const v = Math.sin(t) * r, u = e * l; return [x + u * ca - v * sa, y + r + Math.cos(t) * r, z + u * sa + v * ca]; }; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, m = (a + b) / 2; this.quad([R(a, -1), R(b, -1), R(b, 1), R(a, 1)], [-Math.sin(m) * sa, Math.cos(m), Math.sin(m) * ca], TANK, [0, 1, 2, 3].map(() => [0, 0, 3.33, 0.5])); for (const e of [-1, 1]) { const c0 = [x + e * l * ca, y + r, z + e * l * sa]; this.quad([c0, R(a, e), R(b, e), c0], [e * ca, 0, e * sa], TANK, [0, 1, 2, 3].map(() => [0, 0, 3.33, 0.5])); } } }
  // one house on its outline [[x, z] ...]; o: h height, plain (no court), yard (0..1 of its depth is open ground to the south)
  add(L, o = {}) {
    const r = this.r, n = L.length, area = Math.abs(ShapeUtils.area(L.map(([x, z]) => new Vector2(x, z)))); if (area < 9) return;
    let li = 0, lm = 0; for (let i = 0; i < n; i++) { const [a, b] = L[i], [c, d] = L[(i + 1) % n], l = Math.hypot(c - a, d - b); if (l > lm) { lm = l; li = i; } } const [a0, b0] = L[li], [a1, b1] = L[(li + 1) % n], D = [(a1 - a0) / lm, (b1 - b0) / lm];
    const inside = (x, z) => { let c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const [a, b] = L[i], [d, e] = L[j]; if (b > z !== e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; }, edge = (x, z) => Math.min(...L.map(([a, b], i) => { const [c, d] = L[(i + 1) % n], t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))); return Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t); }));
    const w = Math.floor(r() * WALLS.length), k = 0.88 + r() * 0.2, wall = WALLS[w].map((v) => v * k), seed = (FINISH[w] + 0.05 + r() * 0.9) / 3, rf = r() < 0.045 ? RUST : ROOFS[Math.floor(r() * ROOFS.length)].map((v) => v * (0.9 + r() * 0.2)), big = area > 2500, h = o.h || (big ? 9.2 : r() < 0.52 ? 3.4 + r() * 0.9 : r() < 0.86 ? 6.5 + r() * 1.1 : 9.8 + r() * 0.6), pp = big ? 0.9 : r() < 0.3 ? 0.95 : 0.4 + r() * 0.25;
    const cx = L.reduce((a, q) => a + q[0], 0) / n, cz = L.reduce((a, q) => a + q[1], 0) / n, F = [cx, cz, D[0], D[1]], holes = [];
    // an open court in the middle or off it, where the outline leaves room
    if (!big && !o.plain && area > 105) for (let t = 0; t < 14 && !holes.length; t++) { const s = Math.sqrt(area) * (0.17 + r() * 0.07), q = s * (0.75 + r() * 0.4), x = cx + (r() - 0.5) * lm * 0.4, z = cz + (r() - 0.5) * lm * 0.4, H = [[-s, -q], [s, -q], [s, q], [-s, q]].map(([u, v]) => [x + u * D[0] - v * D[1], z + u * D[1] + v * D[0]]); if ([...H, [x, z]].every(([a, b]) => inside(a, b) && edge(a, b) > 1.7)) { holes.push(H); if (r() < (o.quiet ? 0.16 : 0.6)) this.trees.push([x + (r() - 0.5) * s * 0.6, z + (r() - 0.5) * q * 0.6, h > 5 ? 5.5 + r() * 3.5 : 3.6 + r() * 3.4]); } }
    this.sides(L, -0.5, h + pp, wall, 1, seed); const I = this.ring(L, 0.24, h, h + pp, wall, seed); this.flat(I, holes, h, rf, 0, r(), F);
    for (const H of holes) { this.sides(H, 0, h + 0.18, wall.map((v) => v * 1.05), 2, seed, -1); this.flat(H, [], 0.02, YARD[Math.floor(r() * 3)], 4, r(), F); this.quadRim(H, h, wall, seed); }
    // on the roof: the stair head, tanks, coolers with their duct, the odd second-hand room
    const spot = (m) => { for (let i = 0; i < 20; i++) { const x = cx + (r() - 0.5) * lm, z = cz + (r() - 0.5) * lm; if (inside(x, z) && edge(x, z) > m && holes.every((H) => { const c = H.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4], [0, 0]), R = Math.hypot(H[0][0] - c[0], H[0][1] - c[1]); return Math.hypot(x - c[0], z - c[1]) > R + m * 0.8; })) return [x, z]; } return null; };
    if (o.bare || big) return; const put = (m, f) => { const s = spot(m); if (s) f(s[0], s[1]); };
    if (r() < 0.62) put(1.9, (x, z) => this.box(x, z, 2.5, 3, h, h + 2.3, D, wall, 3, seed, rf)); for (let i = 0; i < (area > 160 ? 2 : 1); i++) if (r() < 0.75) put(0.9, (x, z) => { this.box(x, z, 0.8, 0.8, h, h + 0.35, D, TANK.map((v) => v * 0.4), 3, seed); this.box(x, z, 1.05, 1.05, h + 0.35, h + 1.35, D, WHITE.map((v) => v * 0.86), 5, seed, WHITE.map((v) => v * 0.8)); if (r() < 0.6) this.box(x + D[0] * 1.2, z + D[1] * 1.2, 1.4, 0.5, h + 0.45, h + 0.95, D, TANK, 3, seed); });
    if (r() < 0.55) put(1, (x, z) => { this.box(x, z, 1.2, 0.8, h, h + 0.6, D, TANK.map((v) => v * 0.45), 3, seed); this.tank(x, z, h + 0.6, D); }); if (r() < 0.16 && area > 90) put(2.4, (x, z) => this.box(x, z, 3.6, 4.2, h, h + 2.6, D, wall.map((v) => v * 0.94), 1, seed, rf));
  }
  quadRim(H, h, c, seed) { const c0 = H.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4], [0, 0]), O = H.map(([x, z]) => { const l = Math.hypot(x - c0[0], z - c0[1]); return [x + (x - c0[0]) / l * 0.26, z + (z - c0[1]) / l * 0.26]; }); this.sides(O, h, h + 0.18, c, 3, seed); H.forEach((p, i) => { const j = (i + 1) % 4; this.quad([[p[0], h + 0.18, p[1]], [H[j][0], h + 0.18, H[j][1]], [O[j][0], h + 0.18, O[j][1]], [O[i][0], h + 0.18, O[i][1]]], [0, 1, 0], WHITE.map((v) => v * 0.7), [0, 1, 2, 3].map(() => [0, 0, 3.33, seed])); }); }
  // a lot in a row: the house on its north side, wall to wall with its neighbours, a walled yard before it
  lot(L, share = 0.36) {   // corners: north-west, north-east, south-east, south-west
    const r = this.r, m = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], t = 1 - share, [nw, ne, se, sw] = L, a = m(nw, sw, t), b = m(ne, se, t), Y = [a, b, se, sw], c = WALLS[Math.floor(r() * WALLS.length)].map((v) => v * 0.95); this.add([nw, ne, b, a], { plain: true });
    this.sides(Y, -0.5, 2.7, c, 3, 0.5); this.ring(Y, 0.22, 0, 2.7, c, 0.5); this.flat(this.inset(Y, 0.2), [], 0.02, YARD[Math.floor(r() * 3)], 4, r(), [a[0], a[1], 1, 0]); if (r() < 0.62) this.trees.push([(a[0] + se[0]) / 2 + (r() - 0.5) * 4, (a[1] + se[1]) / 2 + (r() - 0.5), 4 + r() * 4]);
  }
  geometry() { const g = new BufferGeometry(); for (const [k, a, n] of [['position', this.P, 3], ['normal', this.N, 3], ['color', this.C, 3], ['aS', this.A, 4]]) g.setAttribute(k, new Float32BufferAttribute(a, n)); g.computeBoundingSphere(); return g; }
}
// brick courses, render stains, slabs, windows with frames and grilles, doors, felt laid in strips, patches; the same shader for all
export const NOISE = 'float hh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float hn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }';
export function houseMaterial(uLamp) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.93 }); m.name = 'house';
  m.onBeforeCompile = (sh) => { sh.uniforms.uLamp = uLamp; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS; varying vec4 vS; varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = aS; vW = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vS; varying vec3 vW; uniform float uLamp; float hGlow = 0.0, hGloss = 0.0; ${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
      { float k = floor(vS.z), w = fract(vS.z) * 10.0, sd = vS.w, px = length(fwidth(vW)), nr = 1.0 - smoothstep(0.02, 0.07, px); vec3 c = diffuseColor.rgb;
        if (k < 0.5) { float st = floor(vS.x), e = min(fract(vS.x), 1.0 - fract(vS.x)); c *= 0.88 + 0.2 * hh(vec2(st, sd * 91.0)); c *= 1.0 - 0.28 * (1.0 - smoothstep(0.02, 0.05 + px, e)) * (1.0 - smoothstep(0.1, 0.4, px)); c *= 0.8 + 0.36 * hn(vS.xy * 0.45 + sd * 40.0); c *= 0.93 + 0.14 * hn(vS.xy * 2.7);
          vec2 q = floor(vS.xy / 2.6 + sd * 9.0); if (hh(q + sd) > 0.88) c = mix(c, vec3(dot(c, vec3(0.33))) * (0.5 + hh(q + 3.0)), 0.6); }
        else if (k < 2.5) { float fin = floor(sd * 3.0), x = vS.x * w, y = vS.y; c *= 0.84 + 0.26 * hn(vec2(x * 0.5, y * 0.35) + sd * 31.0); c *= 1.0 - 0.22 * smoothstep(0.6, 0.0, y) * hn(vec2(x * 1.7, 3.0)); c *= 1.0 - 0.2 * pow(hn(vec2(x * 2.4, y * 0.12 + sd * 7.0)), 3.0);
          if (fin < 0.5) { float row = floor(y / 0.066); vec2 b = vec2(x / 0.22 + mod(row, 2.0) * 0.5, y / 0.066); c *= mix(1.0, (0.86 + 0.24 * hh(floor(b))) * (0.8 + 0.2 * step(0.14, fract(b.y)) * step(0.05, fract(b.x))), 1.0 - smoothstep(0.012, 0.035, px)); }
          else if (fin > 1.5) { vec2 b = vec2(x / 0.8 + 0.5 * mod(floor(y / 0.4), 2.0), y / 0.4); c *= mix(1.0, (0.93 + 0.1 * hh(floor(b))) * (0.78 + 0.22 * step(0.03, fract(b.y)) * step(0.015, fract(b.x))), 1.0 - smoothstep(0.02, 0.06, px)); }
          // windows: one a bay and storey, not in every one; the ground floor of a street wall is mostly shut, with one metal door
          float s = floor(y / 3.2), fy = y - s * 3.2, bay = floor(vS.x), fx = (fract(vS.x) - 0.5) * w, rn = hh(vec2(bay, s + sd * 57.0)), in2 = step(1.5, k), hw = mix(0.62, 1.05, max(in2, step(0.6, rn))), lo = mix(1.0, 0.75, in2), hi = 2.35, fd = 1.0 - smoothstep(0.35, 0.9, px / 0.6);
          bool door = s < 0.5 && y > -0.1 && rn > (in2 > 0.5 ? 0.6 : 0.8); if (door) { lo = 0.02; hi = 2.25; hw = in2 > 0.5 ? 0.5 : 0.62 + step(0.93, rn) * 0.8; }
          float on = door ? 1.0 : step(s < 0.5 && in2 < 0.5 ? 0.62 : 0.22, rn), dx = hw - abs(fx), dy = min(fy - lo, hi - fy), d = min(dx, dy), aa = max(px, 0.004); on *= step(-0.01, y);
          if (on > 0.5) { float o = smoothstep(-aa, aa, d), fr = 1.0 - smoothstep(0.05, 0.05 + aa, d); vec3 g = door && in2 < 0.5 ? mix(vec3(0.2, 0.17, 0.13), vec3(0.32, 0.36, 0.37), step(0.88, rn)) * (0.85 + 0.15 * step(0.08, fract(fy * 3.0))) : mix(vec3(0.035, 0.045, 0.055), vec3(0.3, 0.29, 0.26), step(0.55, fract(rn * 7.0)) * 0.6 * step(0.0, fx * (fract(rn * 13.0) - 0.5))) + 0.05 * smoothstep(lo, hi, fy);
            float mull = 1.0 - smoothstep(0.022, 0.022 + aa, abs(fx)); g = mix(g, vec3(0.5, 0.49, 0.45), max(fr, door ? 0.0 : mull)); if (!door && in2 < 0.5 && rn > 0.5) g = mix(g, vec3(0.42, 0.41, 0.38), nr * (1.0 - smoothstep(0.008, 0.012, abs(fract(fx * 7.0) - 0.5) / 7.0))); g *= 0.55 + 0.45 * smoothstep(0.0, 0.3, hi - fy);
            c = mix(c, g, o * fd); hGloss = door ? 0.0 : o * (1.0 - fr) * fd; hGlow = hGloss * step(0.74, hh(vec2(bay + 3.0, s + sd * 11.0)));
            c *= 1.0 - 0.3 * smoothstep(-0.13, -0.02, d) * (1.0 - o) * step(fy, lo) * fd; if (fy < lo && fy > lo - 0.07 && dx > -0.08 && !door) c = mix(c, vec3(0.62, 0.59, 0.53), fd); } }
        else if (k < 3.5) c *= 0.88 + 0.2 * hn(vW.xz * 1.3 + vW.y);
        else if (k < 4.5) { vec2 b = vS.xy / 0.4; c *= (0.9 + 0.14 * hh(floor(b))) * (0.8 + 0.25 * hn(vS.xy * 0.6 + sd * 20.0)); }
        else { float v = fract(vW.y / 0.09); c *= mix(0.72, 0.6 + 0.5 * v, nr); }
        diffuseColor.rgb = c; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.18, hGloss);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLamp * (hGlow * vec3(1.0, 0.72, 0.38) * 0.7 + diffuseColor.rgb * vec3(1.0, 0.7, 0.42) * 0.05 * exp(-max(vW.y, 0.0) * 0.2));'); };
  m.customProgramCacheKey = () => 'alaeddin-house'; return m;
}
void Shape;
