// Cars of the kinds common in the street and the car parks (photos v-209IE-*: small boxy saloons, longer three-box saloons, hatchbacks, old
// pickups, yellow taxis), without marks, names or readable plates. The bodies are in car-body.js, in two grades; all are
// drawn by instances. Parked ones stand still; a few drive slowly along the streets. `park` and `drive` say where; `fleet` draws them.
import { Color, Group, InstancedMesh, Matrix4, Quaternion, Sprite, SpriteMaterial, AdditiveBlending, Vector3 } from 'three';
import { shared } from './context.js';
import { KINDS, carGeometry, carMaterial } from './car-body.js';

export { KINDS, carGeometry };

export const meta = {
  id: 'alaeddin-hossein-shrine/cars', name: { fa: 'خودروها', en: 'Cars' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 1.7, d: 4.4, h: 1.45 },
  sources: ['reference frames v-209IE-90, -97.5, -106.5, -114 (SOURCES.md)'],
  budget: { tris: 160000 },
};
const LIN = (h) => { const c = new Color(h); return [c.r, c.g, c.b]; };
export const PAINT = { white: LIN('#e6e6e2'), taxi: LIN('#e2ab1c'), silver: LIN('#a9abab'), grey: LIN('#5d6163'), black: LIN('#1d1e20'), navy: LIN('#24304a'), cream: LIN('#d3cbb0'), red: LIN('#6e1f1e'), green: LIN('#3e5647') };
const MIX = ['white', 'white', 'white', 'white', 'white', 'silver', 'silver', 'grey', 'black', 'navy', 'white', 'taxi', 'cream', 'red', 'white', 'green'], SORT = ['small', 'saloon', 'saloon', 'hatch', 'small', 'modern', 'saloon', 'hatch', 'pickup', 'modern', 'small', 'saloon', 'hatch'];
// parked: { x, z, yaw, kind, paint, y }; driving: { line: [[x, z]...], speed, at, kind, paint }
export const anyCar = (r, o) => ({ kind: SORT[Math.floor(r() * SORT.length)], paint: MIX[Math.floor(r() * MIX.length)], ...o });
export function fleet(ctx, parked, driving = [], { near = 26, cap = 14 } = {}) {
  const { S } = shared(ctx), G = new Group(), mats = [], all = [], up = new Vector3(0, 1, 0), one = new Vector3(1, 1, 1), UL = S.U.uLamp; G.name = 'cars';
  for (const c of [...parked, ...driving]) { const o = { ...c, m: new Matrix4(), c: new Color(...PAINT[c.paint]), p: new Vector3() }; if (c.line) { const L = c.line, s = [0]; for (let i = 1; i < L.length; i++) s.push(s[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); o.s = s; o.len = s[s.length - 1]; } else { o.p.set(c.x, c.y || 0, c.z); o.m.compose(o.p, new Quaternion().setFromAxisAngle(up, c.yaw), one); } all.push(o); }
  const kinds = Object.keys(KINDS).map((k) => { const L = all.filter((c) => c.kind === k); if (!L.length) return null; const mat = carMaterial(KINDS[k], S.env.day); mats.push(mat); const mk = (g, n, sh) => { const m = new InstancedMesh(g, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = sh; m.receiveShadow = true; m.userData.noCollide = true; m.name = `cars-${k}`; for (let i = 0; i < n; i++) m.setColorAt(i, L[0].c); G.add(m); return m; }; return { L, m: [mk(carGeometry(KINDS[k], true), Math.min(cap, L.length), true), mk(carGeometry(KINDS[k], false), L.length, true)], cap: Math.min(cap, L.length) }; }).filter(Boolean);
  // head and tail lamps of the driving ones by night
  const lamp = (col) => new SpriteMaterial({ map: S.glow, color: col, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }), HL = lamp('#fff0d0'), TL = lamp('#ff2a18'), dr = all.filter((c) => c.line); for (const c of dr) { c.sp = []; for (const [f, M] of [[1, HL], [-1, TL]]) for (const e of [-1, 1]) { const s = new Sprite(M); s.scale.setScalar(f > 0 ? 0.9 : 0.5); s.userData.noCollide = true; G.add(s); c.sp.push([s, f, e]); } }
  const eye = new Vector3(1e6, 0, 0), q = new Quaternion(); let T = -1;
  const put = (cam) => { for (const { L, m, cap: k } of kinds) { const o = L.map((c) => [Math.hypot(c.p.x - cam.x, c.p.y - cam.y, c.p.z - cam.z), c]).sort((a, b) => a[0] - b[0]), n = [0, 0]; for (const [d, c] of o) { const g = d < near && n[0] < k ? 0 : 1; m[g].setMatrixAt(n[g], c.m); m[g].setColorAt(n[g]++, c.c); } m.forEach((x, i) => { x.count = n[i]; x.instanceMatrix.needsUpdate = true; if (x.instanceColor) x.instanceColor.needsUpdate = true; }); } };
  const move = (t) => { for (const c of dr) { let s = (c.at + t * c.speed) % c.len; if (s < 0) s += c.len; let i = 1; while (i < c.s.length - 1 && c.s[i] < s) i++; const [a, b] = [c.line[i - 1], c.line[i]], u = (s - c.s[i - 1]) / (c.s[i] - c.s[i - 1]), h = Math.atan2(b[0] - a[0], b[1] - a[1]); c.p.set(a[0] + (b[0] - a[0]) * u, c.y || 0, a[1] + (b[1] - a[1]) * u); const d = Math.abs(((h - (c.h ?? h) + 9.4248) % 6.2832) - 3.1416); c.h = d > 1 ? h : (c.h ?? h) + (((h - (c.h ?? h) + 9.4248) % 6.2832) - 3.1416) * 0.12; c.m.compose(c.p, q.setFromAxisAngle(up, c.h), one); const K = KINDS[c.kind]; for (const [sp, f, e] of c.sp) sp.position.set(c.p.x + Math.sin(c.h) * f * (K.l + 0.12) + Math.cos(c.h) * e * K.w * 0.68, c.p.y + 0.64, c.p.z + Math.cos(c.h) * f * (K.l + 0.12) - Math.sin(c.h) * e * K.w * 0.68); } };
  move(0); put(new Vector3(0, 3, 77));
  G.userData.update = (t, dt, cam) => { const e = G.userData.eye || cam?.position; if (!e) return; const go = dr.length && !ctx.STILL && t - T > 0.03 && Math.hypot(e.x - 50, e.z - 30) < 190; if (go) { move(t); T = t; } if (go || eye.distanceToSquared(e) > 2) { eye.copy(e); put(eye); } };
  G.userData.applyColors = () => { const l = UL.value; for (const m of mats) m.envMapIntensity = 0.7 * (1 - 0.86 * l); HL.opacity = 0.9 * l; TL.opacity = 0.8 * l; for (const c of dr) for (const [s] of c.sp) s.visible = l > 0.02; };
  G.userData.posts = parked.flatMap((c) => [-1.2, 0, 1.2].map((k) => [c.x + Math.sin(c.yaw) * k, c.z + Math.cos(c.yaw) * k, 0.8])); return G;
}
export function build(ctx) { return fleet(ctx, [{ x: 0, z: 0, yaw: 0, kind: 'saloon', paint: 'taxi' }, { x: 2.6, z: 0, yaw: 0, kind: 'small', paint: 'white' }, { x: 5.2, z: 0, yaw: 0, kind: 'hatch', paint: 'silver' }, { x: 7.8, z: 0, yaw: 0, kind: 'pickup', paint: 'cream' }, { x: 10.4, z: 0, yaw: 0, kind: 'modern', paint: 'silver' }]); }
