// The ground round the Tachara (part 4). Today: the pale gravel of the southern court, earth and spring grass on the other sides, the low rope before the
// carved front, the two glass-topped cases of the information boards, floodlights. As built: a paved court, and at
// night bronze braziers in the court, the portico and the hall (analogy with the gate's; no fitting survives).
import { Mesh, MeshStandardMaterial, MeshBasicMaterial, CylinderGeometry, ConeGeometry, BoxGeometry, Color, AdditiveBlending, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TA, tacharaGroup, yC, yF } from './tachara-plan.js';
import { SB, vn } from './tachara-geo.js';
import { noiseTex, lampU } from './stone.js';
import { toSite } from './frame.js';
import { taLight, taU, casts, shadowHook, NL } from './tachara-stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { fireGlow } from './complete-light.js';

// mode: 'floor' (on the platform) | 'court' (its edges fade into the terrace's own ground) | 'paved'
export function taGround(mode) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: mode !== 'floor', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.nTex = { value: noiseTex() };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn; varying vec2 vQ;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal); vQ = position.xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D nTex; varying vec3 vWp; varying vec3 vWn; varying vec2 vQ; float gh(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float fw = max(length(fwidth(vQ)), 1e-4), nk = 1.0 - smoothstep(0.003, 0.012, fw); vec2 p = vQ; vec2 bump = vec2(0.0);
      vec4 a = texture2D(nTex, p * 0.031), b = texture2D(nTex, p.yx * 0.13 + 0.3), d = texture2D(nTex, p * 0.67 + 0.6);
      ${mode === 'paved' ? `
      vec2 g = vec2(p.x / 1.4 + 0.5 * mod(floor(p.y / 1.1), 2.0), p.y / 1.1), c0 = floor(g), f = fract(g); float jd = min(min(f.x, 1.0 - f.x) * 1.4, min(f.y, 1.0 - f.y) * 1.1);
      vec3 c = vec3(0.45, 0.43, 0.39) * (0.86 + 0.2 * gh(c0) + 0.12 * (d.r - 0.5)); c *= 1.0 - 0.35 * (1.0 - smoothstep(0.004, 0.01 + fw, jd)) * (1.0 - smoothstep(0.02, 0.1, fw));` : `
      const mat2 RT = mat2(0.8, 0.6, -0.6, 0.8); vec2 pr = RT * p; vec4 m1 = texture2D(nTex, pr * 0.41 + 0.17), m2 = texture2D(nTex, p * 1.63 + 0.7), m3 = texture2D(nTex, pr * 5.7);
      float mid = 1.0 - smoothstep(0.05, 0.3, fw), south = ${mode === 'floor' ? '0.4' : 'smoothstep(15.0, 20.0, p.y)'};
      vec3 grav = vec3(0.67, 0.645, 0.585) * (0.92 + 0.12 * a.r + 0.1 * (d.g - 0.5)), soil = vec3(0.47, 0.395, 0.30) * (0.88 + 0.24 * b.r);
      float sk = smoothstep(0.45, 0.7, b.g * 0.35 + a.b * 0.3 + m1.b * 0.35 + (1.0 - south) * 0.13 - south * 0.17);
      vec3 c = mix(grav, soil, sk * 0.85);
      // the pebbles: one in each cell, well off its middle, its own size and tone; farther off only their speckle
      vec2 q = pr * 43.0, cl = floor(q), be = vec2(0.0); float bd = 9.0, hh = 0.5;
      if (nk > 0.01) for (int k = 0; k < 9; k++) { vec2 o = vec2(float(k % 3) - 1.0, float(k / 3) - 1.0), cc = cl + o; vec2 v = q - cc - vec2(gh(cc), gh(cc + 17.3)); float sz = 0.32 + 0.45 * gh(cc + 5.9), l = length(v * vec2(1.0, 0.8 + 0.5 * gh(cc + 9.1))) / sz; if (l < bd) { bd = l; hh = gh(cc + 7.7); be = v; } }
      float st = smoothstep(1.0, 0.75, bd); c = mix(c, mix(c, vec3(0.62, 0.6, 0.55), 0.4) * (0.62 + 0.62 * hh), st * nk); c *= 1.0 - 0.38 * (1.0 - st) * nk; bump = be * st * 0.8 * nk;
      c *= 1.0 + ((m1.a - 0.5) * 0.3 * mid + (m2.b - 0.5) * 0.45 * (1.0 - smoothstep(0.012, 0.05, fw)) + (m3.r - 0.5) * 0.5 * (1.0 - smoothstep(0.004, 0.018, fw))) * (1.0 - 0.6 * nk);
      // dry grass and green tufts, thicker by the stones and away from the paths
      float gr = smoothstep(0.5, 0.66, a.g * 0.4 + m1.r * 0.35 + b.a * 0.25 - south * 0.08) * ${mode === 'floor' ? '0.7' : '(1.0 - south * 0.97)'}, bl = mix(0.5, m2.r * 0.5 + m3.g * 0.5, 1.0 - smoothstep(0.015, 0.05, fw)) * 0.7 + m1.r * 0.3;
      c = mix(c, mix(vec3(0.34, 0.345, 0.19), vec3(0.50, 0.45, 0.30), smoothstep(0.3, 0.7, m1.g * 0.6 + d.b * 0.4)) * (0.4 + 1.1 * bl), smoothstep(0.22, 0.62, bl * 0.75 + gr * 0.3 - 0.15 + (d.g - 0.5) * 0.5) * gr * 0.72);`}
      diffuseColor.rgb *= c;
      ${mode === 'floor' ? '' : `{ vec2 lo = vec2(-30.0, -29.0), hi = vec2(27.0, 47.0); float ed = min(min(p.x - lo.x, hi.x - p.x), min(p.y - lo.y, hi.y - p.y)); diffuseColor.a = smoothstep(0.0, 7.0, ed + (b.r - 0.5) * 6.0 + (d.r - 0.5) * 2.0); if (diffuseColor.a < 0.01) discard; }`}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize((viewMatrix * vec4(normalize(vWn + vec3(bump.x, 0.0, bump.y) + vec3(d.r - 0.5, 0.0, d.g - 0.5) * 0.12), 0.0)).xyz);');
  };
  m.customProgramCacheKey = () => 'ta-ground-' + mode;
  return taLight(m, { roof: false });
}
const P = (u, y, v) => toSite(TA.cx + u, y, TA.cz + v);
export function tacharaGround(era = 'today') {
  const C = era === 'complete', { site, g } = tacharaGroup('tachara-ground'), b = new SB();
  b.grid((s, t) => [-30 + 57 * s, yC + 0.012, -29 + 76 * t], C ? 2 : 30, C ? 2 : 40, [0, 1, 0]);
  if (!C) for (let i = 1; i < b.p.length; i += 3) b.p[i] += 0.05 * (vn(b.p[i - 1] * 0.35, b.p[i + 1] * 0.35, 4) - 0.35) * (Math.abs(b.p[i - 1]) < 17 && b.p[i + 1] < 21 && b.p[i + 1] > -22.5 ? 0 : 1);
  const court = new Mesh(b.build(), taGround(C ? 'paved' : 'court')); court.name = 'tachara-court'; court.renderOrder = -1; shadowHook(court); g.add(court);
  for (let i = 0; i < NL; i++) taU.taLp.value[i].set(0, -999, 0, 0);
  if (C) { fires(g, site); return site; }
  // ---------------------------------------------------------------- the rope before the front, the board cases, the floodlights
  const ni = (q) => (q.index ? q.toNonIndexed() : q), parts = [], glass = [], cases = [];
  const V = TA.front + 1.65, us = []; for (let u = -15.4; u <= 15.5; u += 3.85) us.push(u);
  us.forEach((u, i) => { parts.push(new CylinderGeometry(0.022, 0.03, 0.62, 8).translate(u, yC + 0.31, V)); if (!i) return; const a = us[i - 1], n = 6; for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, sag = (t) => 0.56 - 0.13 * 4 * t * (1 - t), x0 = a + (u - a) * t0, x1 = a + (u - a) * t1, dy = sag(t1) - sag(t0), L = Math.hypot(x1 - x0, dy); parts.push(new CylinderGeometry(0.006, 0.006, L, 4).rotateZ(Math.PI / 2).rotateZ(Math.atan2(dy, x1 - x0)).translate((x0 + x1) / 2, yC + (sag(t0) + sag(t1)) / 2, V)); } });
  const rope = new Mesh(mergeGeometries(parts.map(ni)), taLight(plain(0xc9ccca, 0.5))); casts(rope); rope.userData.noCollide = true; g.add(rope);
  for (const u of [-1.35, 1.3]) { cases.push(new BoxGeometry(2.3, 0.2, 0.95).translate(u, yC + 0.1, V + 1.2)); const f = new BoxGeometry(2.34, 0.014, 1.0).rotateX(0.3).translate(u, yC + 0.4, V + 1.2); glass.push(f); cases.push(new BoxGeometry(2.15, 0.02, 0.85).rotateX(0.24).translate(u, yC + 0.27, V + 1.2)); for (const s of [-1.1, 1.1]) cases.push(new BoxGeometry(0.03, 0.36, 0.03).translate(u + s, yC + 0.36, V + 0.76), new BoxGeometry(0.03, 0.1, 0.03).translate(u + s, yC + 0.22, V + 1.64)); }
  const cs = new Mesh(mergeGeometries(cases.map(ni)), taLight(plain(0xb9b4a6, 0.8))); casts(cs); g.add(cs);
  const gl = new Mesh(mergeGeometries(glass.map(ni)), new MeshStandardMaterial({ color: 0x9fc4b8, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.45, depthWrite: false })); g.add(gl);
  const L = [[[-6.5, yC + 0.3, 27], [-5, yF + 2, 14], 13, 0.55], [[6.5, yC + 0.3, 27], [5, yF + 2, 14], 13, 0.55], [[0, yC + 0.12, 21.0], [0, yF + 3.2, 10], 6, 0.4], [[-3, yF + 0.3, 1.9], [-6, yF + 4, 5], 8, 0.35], [[3, yF + 0.3, 1.9], [6, yF + 4, 5], 8, 0.35],
    [[-3, yF + 0.3, -3], [-2, yF + 4, -9], 8, 0.35], [[-22, yC + 0.3, 5], [-12, yF + 2.4, 2], 12, 0.5], [[-22, yC + 0.3, -9], [-12, yF + 2, -7], 11, 0.5], [[20, yC + 0.3, 2], [9, yF + 2.6, 2], 11, 0.5], [[4, yF + 0.3, -17], [4, yF + 3, -9], 8, 0.45]];
  const fx = [];
  L.forEach(([p, a, pw, cone], i) => { const A = P(...p), D = P(...a).sub(A).normalize(); taU.taLp.value[i].set(A.x, A.y, A.z, pw * 0.5); taU.taLd.value[i].set(D.x, D.y, D.z, cone); fx.push(new BoxGeometry(0.2, 0.1, 0.14).translate(p[0], p[1] - 0.24, p[2])); });
  taU.taLc.value.set(1.0, 0.56, 0.25);
  const lm = taLight(plain(0x6d6c68, 0.6)), lamps = new Mesh(mergeGeometries(fx.map(ni)), lm); lamps.userData.noCollide = true; g.add(lamps);
  return site;
}
function plain(color, roughness) {
  const m = new MeshStandardMaterial({ color, roughness });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;'); };
  m.customProgramCacheKey = () => 'ta-plain'; return m;
}
export { plain as taPlain };
function fires(g, site) {
  const at = [[-12, yC, 23.5], [12, yC, 23.5], [-6.6, yF, 14.7], [6.6, yF, 14.7], [-3.1, yF, 1.9], [3.1, yF, 1.9], [0, yF, -5.7], [-6.1, yF, -14.6], [6.2, yF, -14.6]], ni = (q) => (q.index ? q.toNonIndexed() : q), met = [], fl = [], S = 0.72, w = [];
  at.forEach(([u, y, v], i) => {
    for (let k = 0; k < 3; k++) { const a = k * 2.094; met.push(new CylinderGeometry(0.02, 0.03, S, 5).translate(0, S / 2, 0).rotateZ(0.14).rotateY(a).translate(u + Math.cos(a) * 0.12, y, v - Math.sin(a) * 0.12)); }
    met.push(new CylinderGeometry(0.3, 0.13, 0.2, 16, 1, true).translate(u, y + S + 0.06, v), new CylinderGeometry(0.31, 0.31, 0.025, 16).translate(u, y + S + 0.15, v));
    fl.push(new ConeGeometry(0.2, 0.6, 9, 1, true).translate(u, y + S + 0.45, v), new ConeGeometry(0.12, 0.42, 7, 1, true).translate(u + 0.07, y + S + 0.38, v - 0.05));
    const p = P(u, y + S + 0.45, v); w.push(p); taU.taLp.value[i].set(p.x, p.y, p.z, 7); taU.taLd.value[i].set(0, 1, 0, -2);
  });
  taU.taLc.value.set(1.0, 0.52, 0.22);
  const m = new Mesh(mergeGeometries(met.map(ni)), taLight(gateGroundMaterial('bronze', { metalness: 0.7 }), { roof: true })); casts(m); m.name = 'tachara-braziers'; g.add(m);
  const fm = new MeshBasicMaterial({ color: 0xffa646, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide, blending: AdditiveBlending }), f = new Mesh(mergeGeometries(fl.map(ni)), fm); f.renderOrder = 3; f.userData.noCollide = true;
  f.onBeforeRender = () => { const k = lampU.lampK.value, t = performance.now() / 1000; fm.opacity = Math.min(1, k * 1.2) * 0.85; w.forEach((p, i) => { taU.taLp.value[i].w = (i > 3 ? 7 : 7) * (1 + 0.1 * Math.sin(t * 8.1 + i * 2.3) + 0.06 * Math.sin(t * 19.3 + i * 4.1)); }); };
  g.add(f); const gw = fireGlow(w, 3.4); site.add(gw); void Color;
}
export const meta = {
  id: 'persepolis-site/tachara-ground', name: { fa: 'زمین گرد تچر', en: 'The ground round the Tachara' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 57, d: 76, h: 1.4 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-4-the-tachara'], budget: { tris: 12000 },
};
export function build(ctx = {}) { return tacharaGround(ctx.era); }
