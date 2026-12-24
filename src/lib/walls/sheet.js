// The sheets: the bed of mortar or earth behind the stones, and the coats of plaster on top of them, with real edges where they broke off.
import { BufferGeometry, DataTexture, Float32BufferAttribute, LinearFilter, MeshStandardMaterial, RGBAFormat, UnsignedByteType } from 'three';
import { FRAG } from './body.js';
import { cl } from './layout.js';
import { STRIDE as N } from './body.js';

// the bay's joint map, 1 cm a pixel: R how far to the next stone (0 .. 8 cm), G how far to the next crack (0 .. 6 cm), B how dark it is
export const PX = 0.0125, REACH = 0.08;
// (jointMap, sheet and far.js's paint work row by row and `yield` in between: walls.js gives them a few ms a frame)
export function* jointMap(list, count, s0, s1, y0, y1, crack) {
  const w = Math.ceil((s1 - s0) / PX) + 1, h = Math.ceil((y1 - y0) / PX) + 1, d = new Uint8Array(w * h * 4).fill(255), q = new Float32Array(16);
  for (let i = 0; i < count; i++) {
    if (!(i & 15)) yield; const a = i * N, x = list[a + 30], y = list[a + 31]; let m = 0; for (let k = 0; k < 8; k++) { q[k * 2] = list[a + 7 + k * 2]; q[k * 2 + 1] = list[a + 8 + k * 2]; m = Math.max(m, Math.abs(q[k * 2]), Math.abs(q[k * 2 + 1])); } m += REACH;
    for (let j = Math.max(0, Math.floor((y - m - y0) / PX)); j < Math.min(h, (y + m - y0) / PX); j++) for (let e = Math.max(0, Math.floor((x - m - s0) / PX)); e < Math.min(w, (x + m - s0) / PX); e++) {
      const px = s0 + e * PX - x, py = y0 + j * PX - y; let best = 9, inside = true;
      for (let k = 0, l = 14; k < 16; l = k, k += 2) { const ax = q[l], ay = q[l + 1], ex = q[k] - ax, ey = q[k + 1] - ay, vx = px - ax, vy = py - ay, t = cl((vx * ex + vy * ey) / (ex * ex + ey * ey + 1e-9)), dx = vx - ex * t, dy = vy - ey * t, dd = dx * dx + dy * dy; if (dd < best) best = dd; if (ex * vy - ey * vx < 0) inside = false; }
      const v = inside ? 0 : Math.min(255, Math.sqrt(best) / REACH * 255), o = (j * w + e) * 4; if (v < d[o]) d[o] = v;
    }
  }
  for (const c of crack || []) for (let k = 0; k + 3 < c.p.length; k += 2) {
    const ax = c.p[k], ay = c.p[k + 1], ex = c.p[k + 2] - ax, ey = c.p[k + 3] - ay, m = 0.06, W = c.v ? c.v[k >> 1] : c.w, half = Math.max(W / 2, PX * 0.55), dark = Math.min(1, 0.28 + 0.9 * W / PX); for (let j = Math.max(0, Math.floor((Math.min(ay, ay + ey) - m - y0) / PX)); j < Math.min(h, (Math.max(ay, ay + ey) + m - y0) / PX); j++) for (let e = Math.max(0, Math.floor((Math.min(ax, ax + ex) - m - s0) / PX)); e < Math.min(w, (Math.max(ax, ax + ex) + m - s0) / PX); e++) {
      const vx = s0 + e * PX - ax, vy = y0 + j * PX - ay, t = cl((vx * ex + vy * ey) / (ex * ex + ey * ey + 1e-9)), v = Math.max(0, Math.hypot(vx - ex * t, vy - ey * t) - half + 0.006) / 0.06 * 255, o = (j * w + e) * 4 + 1; if (v < d[o]) { d[o] = v; d[o + 1] = dark * 255; } }
  }
  const t = new DataTexture(d, w, h, RGBAFormat, UnsignedByteType); t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; return { tex: t, at: [s0, y0, 1 / (w * PX), 1 / (h * PX)] };
}
// A sheet over a bay. o: { step, inside(s, y) > 0 where it is (metres to its edge), z(s, y), thick: how deep its edge runs back, col(s, y) -> [r,g,b], top: also closed over the wall }
export function* sheet(face, s0, s1, y0, y1, o) {
  const nx = Math.max(1, Math.ceil((s1 - s0) / o.step)), ny = Math.max(1, Math.ceil((y1 - y0) / o.step)), P = [], Q = [], L = [], C = [], I = [], F = new Float32Array((nx + 1) * (ny + 1)), Z = new Float32Array((nx + 3) * (ny + 3)), id = new Map(), es = (s1 - s0) / nx, ey = (y1 - y0) / ny;
  const S = (i) => s0 + (s1 - s0) * i / nx, Y = (j) => y0 + (y1 - y0) * j / ny; for (let j = 0; j <= ny; j++) { if (!(j & 3)) yield; for (let i = 0; i <= nx; i++) F[j * (nx + 1) + i] = o.inside(S(i), Y(j)); }
  for (let j = -1; j <= ny + 1; j++) { if (!(j & 3)) yield; for (let i = -1; i <= nx + 1; i++) { const a = Math.max(0, Math.min(nx, i)), b = Math.max(0, Math.min(ny, j)); if (F[b * (nx + 1) + a] > -0.1) Z[(j + 1) * (nx + 3) + i + 1] = o.z(S(i), Y(j)); } }
  const zg = (i, j) => Z[(j + 1) * (nx + 3) + i + 1];
  const put = (s, y, z, n, e) => { const [x, zz, a, b] = face.at(s); P.push(x + a * z, y, zz + b * z); Q.push(n[0], n[1], n[2]); L.push(s, y, z, Math.atan2(a, b)); const c = o.col(s, y); C.push(c[0], c[1], c[2], e); return P.length / 3 - 1; };
  const nor = (s, y) => { const e = o.step * 0.7, a = (o.z(s - e, y) - o.z(s + e, y)) / (2 * e), b = (o.z(s, y - e) - o.z(s, y + e)) / (2 * e), l = Math.hypot(a, b, 1); return [a / l, b / l, 1 / l]; };
  const bent = (i, j) => { const a = (zg(i - 1, j) - zg(i + 1, j)) / (2 * es), b = (zg(i, j - 1) - zg(i, j + 1)) / (2 * ey), l = Math.hypot(a, b, 1); return [a / l, b / l, 1 / l]; }, edgeZ = (f) => (o.thick || 0) * 0.45 * (1 - cl(f / 0.05)) ** 2;
  const zAt = (s, y, f) => o.z(s, y) - (o.thick || 0) * 0.45 * (1 - cl(f / 0.05)) ** 2;
  const corner = (i, j) => { const k = j * (nx + 1) + i; if (!id.has(k)) { const f = F[k]; id.set(k, put(S(i), Y(j), zg(i, j) - edgeZ(f), bent(i, j), o.flush ? o.flush(S(i), Y(j)) : cl(f / 0.12))); } return id.get(k); };
  const cross = (i, j, i2, j2) => { const a = j * (nx + 1) + i, b = j2 * (nx + 1) + i2, key = a < b ? 'e' + a + '_' + b : 'e' + b + '_' + a; if (!id.has(key)) { const t = F[a] / (F[a] - F[b]), s = S(i) + (S(i2) - S(i)) * t, y = Y(j) + (Y(j2) - Y(j)) * t; id.set(key, [put(s, y, zAt(s, y, 0), nor(s, y), 0), s, y]); } return id.get(key); };
  for (let j = 0; j < ny; j++) { if (!(j & 1)) yield; for (let i = 0; i < nx; i++) {
    const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], f = q.map(([a, b]) => F[b * (nx + 1) + a] > 0), R = [], E = [];
    if (!(f[0] || f[1] || f[2] || f[3])) continue;
    for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) % 4]; if (f[k]) R.push(corner(...a)); if (f[k] !== f[(k + 1) % 4]) { const c = cross(...a, ...b); R.push(c[0]); E.push([c, f[k]]); } }
    for (let k = 1; k + 1 < R.length; k++) I.push(R[0], R[k], R[k + 1]);
    if (o.thick) for (let k = 0; k + 1 < E.length; k += 2) {                     // the broken edge: a strip that runs back to what lies behind
      let [a, b] = E[k][1] ? [E[k][0], E[k + 1][0]] : [E[k + 1][0], E[k][0]]; const ds = b[1] - a[1], dy = b[2] - a[2], l = Math.hypot(ds, dy) || 1, n = [dy / l, -ds / l, 0.25], back = (s, y) => zAt(s, y, 0) - o.thick;
      const A = put(a[1], a[2], zAt(a[1], a[2], 0), n, 0), B = put(b[1], b[2], zAt(b[1], b[2], 0), n, 0), A2 = put(a[1], a[2], back(a[1], a[2]), n, 0), B2 = put(b[1], b[2], back(b[1], b[2]), n, 0); I.push(A, B2, B, A, A2, B2); I.push(A, B, B2, A, B2, A2);
    }
  } }
  if (!I.length) return null; const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(Q, 3)); g.setAttribute('aL', new Float32BufferAttribute(L, 4)); g.setAttribute('aC', new Float32BufferAttribute(C, 4)); g.setIndex(I); return g;
}
// kind: 'bed' (between the stones) or 'coat' (plaster)
export function sheetMaterial(st, own, kind, skinNo, light = false) {
  const m = new MeshStandardMaterial({ roughness: 1, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, st.uniforms, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aL, aC; varying vec3 vL, vLN; varying vec4 vC; varying mat3 vTurn;')
      .replace('#include <beginnormal_vertex>', 'float ca = cos(aL.w), sa = sin(aL.w); mat3 T = mat3(ca, 0.0, -sa, 0.0, 1.0, 0.0, sa, 0.0, ca); vec3 objectNormal = T * normal; vTurn = normalMatrix * T; vL = aL.xyz; vLN = normal; vC = vec4(pow(aC.rgb, vec3(2.2)), aC.a);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FRAG}
uniform sampler2D uJoint; uniform vec4 uJointAt; varying vec3 vL, vLN; varying vec4 vC; varying mat3 vTurn; vec3 gBody;`)
      .replace('#include <color_fragment>', `vec3 ln = normalize(vLN), g1, g2; vec4 fine = skin(${skinNo}.0, vL, ln, ${kind === 'coat' ? '0.42' : '0.23'}, g1), wide = skin(${skinNo}.0, vL + 3.7, ln, 1.9, g2); vec3 jm = texture(uJoint, (vL.xy - uJointAt.xy) * uJointAt.zw).rgb; float d = jm.r * 0.08;
gBody = g1 * uFine * ${kind === 'coat' ? '0.9' : '2.1 * (1.0 - 0.6 * vC.a * ' + (skinNo === 3 ? '1.4 * smoothstep(0.3, 0.8, vC.a)' : '0.0') + ')'} + g2 * uFine * ${kind === 'coat' ? '0.7' : '1.3'}; vec4 lump = texture(uRelief, vec3(vL.xy / 0.71 + 0.13, 3.0)); vec3 col = vC.rgb * mix(${kind === 'coat' ? '0.80, 1.16' : 'mix(0.50, 0.86, vC.a), mix(1.36, 1.10, vC.a)'}, fine.b) * mix(${kind === 'coat' ? '0.84, 1.16' : '0.84 + 0.12 * vC.a, 1.16 - 0.12 * vC.a'}, wide.a);
${kind === 'coat' ? `float c = jm.g * 0.06 - 0.006, fw = fwidth(c) + 0.0008; float line = 1.0 - smoothstep(-fw, fw + 0.0015, c); col *= mix(1.0, 0.16, line * jm.b); col *= mix(1.0, mix(0.8, 1.0, smoothstep(0.0, 0.025, c + (fine.b - 0.5) * 0.02)), jm.b); col *= mix(0.86, 1.0, vC.a) ; col = mix(col, col * vec3(0.90, 0.88, 0.86), smoothstep(0.52, 0.66, wide.b * 0.7 + fine.b * 0.3));
vec2 sp = vL.xy / vec2(2.6, 1.7) + 0.17; float sc = texture(uRelief, vec3(sp, 1.0)).a + (fine.b - 0.5) * 0.07, s1 = texture(uRelief, vec3(sp + vec2(0.0, 0.006), 1.0)).a - texture(uRelief, vec3(sp, 1.0)).a, lost = smoothstep(0.60, 0.615, sc), lip = smoothstep(0.57, 0.605, sc) - smoothstep(0.605, 0.64, sc);
col *= mix(1.0, 0.86 + 0.3 * (fine.b - 0.5), lost) * mix(1.0, s1 > 0.0 ? 1.10 : 0.70, lip * 0.75); gBody *= mix(1.0, 1.7, lost);
float runs = texture(uRelief, vec3(vL.x / 0.37, vL.y / 4.3, 1.0)).a; col *= mix(0.92, 1.07, runs); float comb = texture(uRelief, vec3(vL.x / 2.9, vL.y / 0.21, 1.0)).b; col *= mix(0.93, 1.06, comb); vec4 mid = texture(uRelief, vec3(vL.xy / 1.13 + 0.4, 1.0)); gBody += vec3(mid.xy - 0.5, 0.0) * 0.9 + vec3(lump.xy - 0.5, 0.0) * 1.1; col *= mix(0.62, 1.0, smoothstep(0.20, 0.36, mid.b)) * mix(0.8, 1.0, smoothstep(0.24, 0.42, lump.b)); col *= mix(0.9, 1.08, texture(uRelief, vec3(vL.x / 5.3, vL.y / 0.55, 1.0)).a); col *= mix(0.88, 1.1, texture(uRelief, vec3(vL.xy / 4.1, 2.0)).a);` : 'gBody += vec3(lump.xy - 0.5, 0.0) * 2.4 * (1.0 - vC.a * 0.9); col *= mix(mix(0.28, 1.06, smoothstep(0.26, 0.52, lump.b * 0.6 + fine.b * 0.4)), 1.0, vC.a * vC.a); col *= mix(mix(0.36, 1.0, smoothstep(0.0, 0.020, d + (fine.b - 0.5) * 0.02)), 1.0, vC.a * 0.9);'}
col = mix(col, uDirt * (0.7 + 0.6 * fine.b), stainAt(vL.xy) * uDamp${kind === 'coat' ? '' : ' * (1.0 - 0.6 * vC.a)'} * (0.6 + 0.4 * (1.0 - fine.b))); diffuseColor.rgb = mix(vec3(dot(col, vec3(0.3, 0.6, 0.1))), col, uGrey) + uSheen${kind === 'coat' ? '' : ' * smoothstep(0.0, 0.035, d)'};`)
      .replace('#include <normal_fragment_maps>', 'normal = normalize(vTurn * normalize(ln - (gBody - ln * dot(gBody, ln))));');
  };
  if (light) m.defines = { ...m.defines, LIGHT: 1 }; m.customProgramCacheKey = () => 'wall-sheet-' + kind + skinNo + light; return m;
}

