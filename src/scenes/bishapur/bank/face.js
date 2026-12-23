// The cut bank the city stands on (P1 fig. 6, "a bank like an upright wall"; its shadow on the satellite picture): 3 to 5 m of earth with beds of
// river pebbles in it, undercut by floods, bitten out where a piece has fallen, turf hanging over the lip, the fallen earth at its foot.
import { BufferGeometry, Float32BufferAttribute, Mesh, Group, Color, MeshStandardMaterial, DoubleSide } from 'three';
import { groundY, fbm } from '../site.js';
import { groundLook } from '../landscape.js';
import { noiseTex } from '../tex.js';
import { bankAt, BANK, BANK_S, edgeAt, dipAt, threadAt, GRAIN } from './course.js';
import { sm, mix } from '../gorge/plan.js';

export const meta = {
  id: 'bishapur/bank-face', name: { fa: 'دیوارهٔ بریدهٔ کنارهٔ شهر بر رود', en: 'Cut river bank of the city' },
  kind: 'terrain', place: 'bishapur', made: 'code', size: { w: 1400, d: 8, h: 5 },
  sources: ['P1 fig. 6', 'satellite picture z18', 'places/bishapur/NOTES.md#the-river-and-the-citys-edge'], budget: { tris: 190000 },
};
// a place s metres along the bank, the corners rounded: x, z, the way out over the river, how upright it is
const raw = (s) => { let i = 0, j = BANK_S.length - 2; while (i < j) { const m = (i + j + 1) >> 1; if (BANK_S[m] <= s) i = m; else j = m - 1; } const t = Math.min(1, Math.max(0, (s - BANK_S[i]) / (BANK_S[i + 1] - BANK_S[i]))); return [0, 1, 2].map((k) => mix(BANK[i][k], BANK[i + 1][k], t)); };
export function place(s) { let x = 0, z = 0; for (const d of [-4, -2, 0, 2, 4]) { const p = raw(s + d); x += p[0] / 5; z += p[1] / 5; } const a = raw(s - 5), b = raw(s + 5), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x, z, (b[1] - a[1]) / l, -(b[0] - a[0]) / l, raw(s)[2]]; }

export function bankMat(gravel, noise) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.96, metalness: 0, side: DoubleSide }); m.userData.bounce = { value: new Color(0, 0, 0) };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uGv = gravel; sh.uniforms.uNz = { value: noise }; sh.uniforms.uBounce = m.userData.bounce;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aF; varying vec3 vF, vP, vNW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vF = aF; vP = (modelMatrix * vec4(position, 1.0)).xyz; vNW = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uGv, uNz; uniform vec3 uBounce; varying vec3 vF, vP, vNW; vec2 gB;')
      .replace('#include <map_fragment>', `
        // laid on from the two sides, by the way the face looks (along the bank alone the bites' flanks drew it out in streaks); vF: metres along, share of the height, shade
        vec3 Ng = normalize(cross(dFdx(vP), dFdy(vP))); float D = length(vViewPosition), up = clamp(abs(vNW.y), 0.0, 1.0), wx = smoothstep(0.35, 0.65, abs(Ng.x) / (abs(Ng.x) + abs(Ng.z) + 1e-4));
        vec3 cA = vec3(0.0); gB = vec2(0.0); for (int k = 0; k < 2; k++) { float W = k == 0 ? 1.0 - wx : wx; vec2 q = k == 0 ? vP.xy : vP.zy;
        vec4 n1 = texture2D(uNz, q * vec2(0.013, 0.05)), n2 = texture2D(uNz, q * vec2(0.09, 0.13) + 0.3), n3 = texture2D(uNz, q * 0.55 + 0.7), n4 = texture2D(uNz, q * 1.9), rn = texture2D(uNz, vec2(q.x * 0.31, q.y * 0.02)), bd = texture2D(uNz, vec2(q.x * 0.006 + 0.4, q.y * 0.21 + n1.g * 0.25));
        // the pebbles, small and large ones, thick in some beds, single ones in the rest
        vec4 s1 = texture2D(uGv, q / 1.5), s2 = texture2D(uGv, q.yx / 4.2 + 0.31); float bed = smoothstep(0.4, 0.6, bd.r * 0.7 + n1.b * 0.35 + 0.14 * (1.0 - vF.y));
        float p1 = smoothstep(0.58, 0.72, s1.r) * smoothstep(0.7 - 0.38 * bed, 0.82 - 0.38 * bed, n3.g), p2 = smoothstep(0.6, 0.7, s2.r) * smoothstep(0.84 - 0.36 * bed, 0.9 - 0.36 * bed, n2.r + 0.08);
        vec3 earth = mix(vec3(0.215, 0.17, 0.12), vec3(0.385, 0.305, 0.21), smoothstep(0.35, 0.65, n1.r * 0.6 + n2.g * 0.4)); earth = mix(earth, vec3(0.17, 0.15, 0.115), bed * 0.75);
        earth *= (0.68 + 0.36 * n3.r + 0.36 * n4.g); earth *= 1.0 - 0.3 * smoothstep(0.5, 0.72, rn.g) * (1.0 - up);   // runs of wet earth down the face
        vec3 c = earth; c = mix(c, vec3(0.36, 0.33, 0.28) * (0.25 + 0.9 * s1.r) * mix(vec3(0.94, 0.97, 1.03), vec3(1.07, 1.0, 0.88), s1.g), p1); c = mix(c, vec3(0.4, 0.37, 0.315) * (0.25 + 0.9 * s2.r) * (0.8 + 0.4 * n4.r), p2);
        // moss and thin grass on what lies less steep and in patches down the face, roots and turf at the lip, damp at the foot
        float gr = smoothstep(0.3, 0.75, up + (n2.b - 0.5) * 0.7) * 0.75 + smoothstep(0.86, 1.0, vF.y + (n3.b - 0.5) * 0.25) * 0.85 + smoothstep(0.58, 0.72, n2.a * 0.7 + n3.b * 0.3) * 0.55; c = mix(c, mix(vec3(0.13, 0.155, 0.06), vec3(0.33, 0.285, 0.15), n3.a) * (0.55 + 0.4 * n3.g + 0.4 * n4.b), clamp(gr, 0.0, 0.85));
        c *= mix(0.6, 1.0, smoothstep(0.0, 0.16, vF.y + (n2.a - 0.5) * 0.1)); cA += c * W;
        gB += W * (((s1.ba - 0.5) * p1 + (s2.ba - 0.5) * p2) * 1.5 * smoothstep(60.0, 12.0, D) + ((vec2(n3.r, n3.g) - 0.5) * 0.8 + (vec2(n4.r, n4.g) - 0.5) * 0.5) * smoothstep(90.0, 20.0, D)); }
        vec3 c = cA;
        diffuseColor.rgb = c * vF.z;`)
      .replace('#include <normal_fragment_maps>', `{ vec3 T = normalize(vec3(vNW.z, 0.0, -vNW.x) + 1e-4), U = cross(vNW, T); normal = normalize((viewMatrix * vec4(normalize(vNW - T * gB.x - U * gB.y), 0.0)).xyz) * (gl_FrontFacing ? 1.0 : 1.0); }`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce;');
  };
  m.customProgramCacheKey = () => 'bsp-bank'; return m;
}
export function* steps(ctx = {}) {
  let t0 = performance.now(); const late = () => { if (performance.now() - t0 < 7) return false; t0 = performance.now(); return true; };
  const G = new Group(), mat = bankMat(ctx.gravel || { value: null }, ctx.noise || noiseTex(512)), top = ctx.band || mat, c = new Color(), L = BANK_S[BANK_S.length - 1], ds = 0.5, ROWS = 15, FOOT = 5, IN = [7.4, 6.8, 5.7, 4.9, 4.2, 3.5, 2.9, 2.3, 1.8, 1.3, 0.85, 0.5, 0.25, 0]; G.name = 'bank-face';
  const CH = 90, n = Math.floor(L / CH);
  for (let h = 0; h < n; h++) {
    const s0 = 4 + h * (L - 8) / n, s1 = 4 + (h + 1) * (L - 8) / n, M = Math.round((s1 - s0) / ds), P = [], F = [], I = [], tP = [], tC = [], tR = [], tQ = [], tI = [], K = ROWS + FOOT + 1, KT = IN.length; let any = false;
    for (let i = 0; i <= M; i++) {
      const s = s0 + (s1 - s0) * i / M, [x, z, nx, nz, up] = place(s), k = sm(0.4, 0.62, up), e = edgeAt(s, fbm), Y = (d) => groundY(x - nx * d, z - nz * d), sink = (1 - k) * 2.2; if (k > 0) any = true;
      const dip = dipAt(s, fbm); const fx = x + nx * 5, fz = z + nz * 5, foot = Math.min(groundY(fx, fz), threadAt(fx, fz).bed + 1.6), lip = Y(Math.max(0.7, -e + 0.4)) - sink - dip, ht = Math.max(0.3, lip - foot);
      // the turf on top, out to the ragged lip, in the land's own material
      IN.forEach((d, r) => { const o = d === 0 ? e + 0.12 : e - d, px = x + nx * o, pz = z + nz * o, dd = -o, y = dd > 0.7 ? groundY(px, pz) - sink - dip * sm(4.2, 0.4, d) : lip, w = d > 7 ? -0.25 : d > 6 ? 0.012 : 0.03 - (d < 0.5 ? 0.09 * (1 - d * 2) : 0) + (fbm(px * 0.7, pz * 0.7, 2) - 0.5) * 0.12 * sm(4.5, 2, d); tP.push(px, y + w, pz); GRAIN.fine = true; const g = groundLook(x - nx * Math.max(0.8, dd), z - nz * Math.max(0.8, dd), y, 0.05, 0, c); GRAIN.fine = false; const f = d < 1 ? 0.82 : 1; tC.push(c.r * f, c.g * f, c.b * f); tR.push(0, g.ao); tQ.push(0); });
      if (i) for (let r = 0; r < KT - 1; r++) { const a = (i - 1) * KT + r, b = a + KT; tI.push(a, b, a + 1, b, b + 1, a + 1); }
      // the face, from the lip down: a hollow under the turf, flutes, slumps, leaning out a little below; then fallen earth
      const slump = sm(0.5, 0.72, fbm(s * 0.045 + 11, 1.7, 3)), foot2 = 0.35 + 0.5 * slump;
      for (let r = 0; r <= ROWS; r++) {
        const v = r / ROWS, y = lip - 0.05 - ht * v, batter = ht * (0.05 + 0.2 * slump) * Math.pow(v, 1.4), hollow = 0.16 * Math.exp(-Math.pow((v - 0.17) / 0.09, 2)) * (0.4 + fbm(s * 0.5, 9.3, 2) * 1.2), fl = (fbm(s * 0.75 + 3, v * 1.1, 3) - 0.5) * 0.9 * sm(0.04, 0.25, v), br = (fbm(s * 2.1, y * 1.9 + 4, 3) - 0.5) * 0.5 * sm(0.02, 0.16, v), o = e + 0.1 + batter - hollow + fl + br;
        P.push(x + nx * o, y + (fbm(s * 1.3, v * 6, 2) - 0.5) * 0.12 * sm(0, 0.1, v), z + nz * o); F.push(s, 1 - v, (0.62 + 0.38 * sm(0.05, 0.3, v)) * (0.8 + 0.4 * Math.min(1, 0.5 + fl + br)));
      }
      const o0 = e + 0.1 + ht * (0.05 + 0.2 * slump) + 0.1; for (let r = 1; r <= FOOT; r++) { const v = r / FOOT, o = o0 + v * (1.6 + 2.8 * slump), px = x + nx * o, pz = z + nz * o, gy = threadAt(px, pz).a < 4 ? groundY(fx, fz) - 0.6 : bankAt(px, pz).d < -0.4 ? groundY(px, pz) : foot; P.push(px, mix(foot + foot2 * (1 - v) * (1 - v) + (fbm(px * 0.9, pz * 0.9, 2) - 0.5) * 0.3 * (1 - v), gy - 0.12, sm(0.2, 1, v)) - (1 - k) * 0.6 - (r === FOOT ? 0.12 : 0), pz); F.push(s, 0.1 * (1 - v), 1); }
      if (i) for (let r = 0; r < K - 1; r++) { const a = (i - 1) * K + r, b = a + K; I.push(a, b, a + 1, b, b + 1, a + 1); }
      if (late()) yield;
    }
    if (!any) continue;
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('aF', new Float32BufferAttribute(F, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.name = 'bank-face'; G.add(m);
    const q = new BufferGeometry(); for (const [nm, a, w] of [['position', tP, 3], ['aCol', tC, 3], ['aRock', tR, 2], ['aBed', tQ, 1]]) q.setAttribute(nm, new Float32BufferAttribute(a, w)); q.setIndex(tI); q.computeVertexNormals();
    { const N = q.attributes.normal; for (let i = 0; i < tP.length / 3; i++) { const r = i % KT, k = 0.72 + 0.28 * sm(0.3, 1.4, IN[r]); const X = tP[i * 3], Z = tP[i * 3 + 2], s = s0 + (s1 - s0) * Math.floor(i / KT) / M, [, , nx, nz] = place(s), a = -(groundY(X - nx * 2.6, Z - nz * 2.6) - groundY(X - nx * 0.6, Z - nz * 0.6)) / 2, b = (groundY(X - nx - nz, Z - nz + nx) - groundY(X - nx + nz, Z - nz - nx)) / 2, gx = a * nx - b * nz, gz = a * nz + b * nx, l = Math.hypot(gx, 1, gz), v = [mix(N.getX(i), -gx / l, k), mix(N.getY(i), 1 / l, k), mix(N.getZ(i), -gz / l, k)], w = Math.hypot(...v); N.setXYZ(i, v[0] / w, v[1] / w, v[2] / w); } }   // (inwards the land's own slope, so that the turf runs on into it without a seam)
    const u = new Mesh(q, top); u.castShadow = u.receiveShadow = true; u.name = 'bank-turf'; G.add(u); yield;
  }
  G.userData.mat = mat; return G;
}
export function build(ctx) { const g = steps(ctx); for (;;) { const q = g.next(); if (q.done) return q.value; } }
