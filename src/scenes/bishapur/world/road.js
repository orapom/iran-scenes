// The road up the valley from the gorge's last relief to the village under the cave, with its bridge over the Shapur river, the dirt track that leaves it for
// the foot of the climb, and the river itself (OpenStreetMap's lines, shapur-cave/valley-road.js and osm.js). Complete, about 270: no asphalt and no
// bridge; that a trodden way went up the valley then is assumed.
import { BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshLambertMaterial, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { stoneMat } from '../mats.js';
import { BRIDGE, ROAD, TRACK } from '../../shapur-cave/valley-road.js';
export const meta = {
  id: 'bishapur/valley-road', name: { fa: 'جادهٔ دره تا روستای زیر غار، با پل', en: 'Valley road to the village under the cave, with its bridge' }, kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 3560, d: 2280, h: 3 }, sources: ['OpenStreetMap (ODbL): ways 318203824, 485867206, 485867205, 318205399, 737395889, 1549096803, 459551634'], budget: { tris: 30000 },
};
export const WAYS = { road: ROAD.filter(([x]) => x > 1250), track: TRACK };
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, DIR = (() => { const [a, b] = [[4857, -1691], [4824, -1791]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })();
// the bridge's deck over the river: 24 m level, ramps of 30 m
export const BUMP = (x, z) => { const t = (x - BRIDGE[0]) * DIR[0] + (z - BRIDGE[1]) * DIR[1], d = Math.hypot(x - BRIDGE[0], z - BRIDGE[1]); return d > 60 ? 0 : 1.7 * sm(42, 12, Math.abs(t)); };
function lay(L, w, y, across = 4, flat = false) {
  const pts = []; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 4)); for (let k = i > 1 ? 1 : 0; k <= n; k++) pts.push([a + (c - a) * k / n, b + (d - b) * k / n]); }
  const P = [], I = [], E = [], M = across + 1; let run = 0; pts.forEach(([x, z], i) => { const a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; let top = -1e9; const row = []; for (let k = 0; k < M; k++) { const e = (k / across - 0.5) * w, u = x + nx * e, v = z + nz * e; row.push([u, y(u, v, e), v]); top = Math.max(top, row[k][1]); } if (i) run += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]); row.forEach((p, k) => { P.push(p[0], flat ? top : p[1], p[2]); E.push((k / across - 0.5) * w, run); }); if (i) for (let k = 0; k < across; k++) { const q = i * M + k; I.push(q - M, q - M + 1, q, q, q - M + 1, q + 1); } });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('aE', new Float32BufferAttribute(E, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// worn asphalt: grey, two darker wheel lines a side, patches and cracks, its edges broken and drifted over with the verge's grit (view-out-plain: pale, without lines)
function tarmac() {
  const m = new MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aE; varying vec2 vE; varying vec3 vP3;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE = aE; vP3 = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vE; varying vec3 vP3; float hh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }')
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 p = vP3.xz; float e = abs(vE.x), d = length(vViewPosition), nr = smoothstep(26.0, 5.0, d), n = vn(p * 0.55) * 0.6 + vn(p * 2.7) * 0.4, rag = e + (n - 0.5) * 0.9 + (vn(p * 7.0) - 0.5) * 0.35; if (rag > 3.35) discard;
        vec3 c = vec3(0.205, 0.198, 0.188) * (0.84 + 0.34 * vn(p * 0.16) + 0.16 * (vn(p * 1.4) - 0.5)); float w = min(abs(e - 0.75), abs(e - 2.35)); c *= 1.0 - 0.14 * smoothstep(0.5, 0.1, w); c = mix(c, vec3(0.13, 0.127, 0.123), smoothstep(0.66, 0.7, vn(vec2(vE.y * 0.11, vE.x * 0.35 + 3.0))) * 0.7);
        c *= 1.0 + (hh(floor(p * 90.0)) - 0.5) * 0.45 * nr; c = mix(c, vec3(0.50, 0.415, 0.305) * (0.8 + 0.35 * n), smoothstep(2.3, 3.4, rag) * 0.9 + 0.1 * smoothstep(0.55, 0.75, n)); diffuseColor.rgb = c; }`); };
  m.customProgramCacheKey = () => 'valley-tarmac'; return m;
}
// a shallow summer river: braided, clear over its gravel at the edges, green where it is deeper, the sky in it far off
function water() {
  const m = new MeshLambertMaterial({ color: 0xffffff, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -20 });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aE; varying vec2 vE; varying vec3 vP3;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE = aE; vP3 = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vE; varying vec3 vP3; float hh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }')
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 p = vP3.xz; float mid = (vn(vec2(vE.y * 0.021, 3.0)) - 0.5) * 6.5, wide = 2.0 + 2.2 * vn(vec2(vE.y * 0.034, 9.0)), e = abs(vE.x - mid) + (vn(p * 0.8) - 0.5) * 1.1, e2 = abs(vE.x + mid * 1.1 + 1.0) + (vn(p * 0.9) - 0.5) * 1.0, deep = max(smoothstep(wide, wide * 0.35, e), 0.75 * smoothstep(1.4, 0.4, e2) * step(0.45, vn(vec2(vE.y * 0.012, 5.0))));
        vec3 v = normalize((vec4(normalize(vViewPosition), 0.0) * viewMatrix).xyz); float fr = pow(1.0 - clamp(v.y, 0.0, 1.0), 4.0); vec3 c = mix(vec3(0.20, 0.19, 0.13), vec3(0.075, 0.105, 0.075), deep) * (0.85 + 0.3 * vn(p * 3.0)); c = mix(c, vec3(0.44, 0.55, 0.66), fr * (0.55 + 0.25 * vn(p * vec2(1.6, 5.0)))); diffuseColor = vec4(c, smoothstep(0.02, 0.25, deep) * (0.72 + 0.25 * deep)); if (diffuseColor.a < 0.02) discard; }`); };
  m.customProgramCacheKey = () => 'valley-water'; return m;
}
export function* steps({ whole, land, river, detail }) {
  const G = new Group(), under = { side: 2, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -30 }, add = (g, m, n) => { const o = new Mesh(g, m); o.receiveShadow = true; o.name = n; G.add(o); return o; }; G.name = 'valley-road';
  const earth = detail ? Object.assign(stoneMat(detail, whole ? '#c9b48e' : '#cdb894', { scale: 0.6, bump: 0.35, amp: 0.95 }), under) : new MeshLambertMaterial({ color: new Color(0xc4ac84), ...under });
  if (!whole) {
    const asphalt = Object.assign(tarmac(), under);
    add(lay(ROAD, 7.2, (x, z, e) => land(x, z) + 0.12 + BUMP(x, z) - 0.006 * e * e, 6), asphalt, 'valley-road').renderOrder = 1; yield;
    add(lay(TRACK, 3.4, (x, z) => land(x, z) + 0.06, 2), earth, 'dirt-track');
    // the bridge: a plain concrete deck with low parapets, its sides down into the ground
    const C = [], y0 = land(...BRIDGE), turn = Math.atan2(DIR[0], DIR[1]), at = (w, h, l, side, y, t = 0) => { const b = new BoxGeometry(w, h, l); b.translate(side, y, t); b.rotateY(turn); b.translate(BRIDGE[0], y0, BRIDGE[1]); C.push(b); };
    at(8.2, 0.5, 26, 0, 1.52); for (const s of [-1, 1]) { at(0.28, 0.85, 26, s * 3.95, 2.1); for (const t of [-1, 1]) at(0.5, 2.6, 16, s * 3.7, 0.1, t * 20.5); } for (const t of [-12, -4, 4, 12]) at(7.6, 2.4, 0.9, 0, 0.2, t);
    add(mergeGeometries(C), detail ? stoneMat(detail, '#b8b0a2', { scale: 0.5, bump: 0.15, amp: 0.6 }) : earth, 'valley-bridge');
  }      // (about 270 the trodden way is part of the ground's own look: ../valley/ground-cover.js)
  yield; add(lay(river, 15, (x, z) => land(x, z) + 0.14, 6), water(), 'river-valley');
  return G;
}
export function build() { const it = steps({ whole: false, land: () => 0, river: [[4700, -1735], [4811, -1743], [4980, -1792]] }); for (;;) { const r = it.next(); if (r.done) { r.value.position.set(-3400, 0, 1300); return r.value; } } }      // by itself: laid on a level
