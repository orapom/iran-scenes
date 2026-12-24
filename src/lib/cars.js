// Cars and motorcycles of Iran's streets today, for every scene: parked, or driving along a line. No makers' names or marks, each with its own number plate (cars/plates.js), made up.
// One file per body in cars/; what they are drawn from is in cars/SOURCES.md, how to use and to change over from a scene's own cars in cars/README.md.
//
//   import { makeCars, carFleet } from '../lib/cars.js';
//   const cars = makeCars({ parked: carFleet({ seed: 3, at: [[x, z, yaw], ...] }), driving: [{ line: [[x, z], ...], speed: 8, kind: 'taxi' }], ground: (x, z) => y });
//   scene.add(cars.group);   update: cars.update(t, dt, camera)   applyColors: cars.applyColors(col, night, sky)   explore posts: cars.posts
import { Box3, Color, Group, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, Mesh, Matrix4, PlaneGeometry, BufferGeometry, Quaternion, Vector3, DynamicDrawUsage, Euler } from 'three';
import { Model } from './cars/model.js';
import { makePlate, packPlate, plateSize } from './cars/plates.js';
import { carMaterial, carUniforms, glowMaterial, poolMaterial, shadeMaterial } from './cars/material.js';
import * as small from './cars/small.js';
import * as s405 from './cars/s405.js';
import * as saloon from './cars/saloon.js';
import * as taxi from './cars/taxi.js';
import * as modern from './cars/modern.js';
import * as taxiModern from './cars/taxi-modern.js';
import * as dena from './cars/dena.js';
import * as tiba from './cars/tiba.js';
import * as saina from './cars/saina.js';
import * as quick from './cars/quick.js';
import * as l90 from './cars/l90.js';
import * as sd206 from './cars/sd206.js';
import * as hatch from './cars/hatch.js';
import * as h207 from './cars/h207.js';
import * as old from './cars/old.js';
import * as pickup from './cars/pickup.js';
import * as pickup151 from './cars/pickup151.js';
import * as oldpickup from './cars/oldpickup.js';
import * as camry from './cars/camry.js';
import * as cruiser from './cars/cruiser.js';
import * as hilux from './cars/hilux.js';
import * as van from './cars/van.js';
import * as minibus from './cars/minibus.js';
import * as moto from './cars/moto.js';
import * as rider from './cars/rider.js';

export const BODIES = { small, s405, saloon, taxi, taxiModern, modern, dena, tiba, saina, quick, l90, sd206, hatch, h207, old, pickup, pickup151, oldpickup, camry, cruiser, hilux, van, minibus, moto, rider };
// paints as seen in the street: white far ahead, then silver, greys and black (photos 126068467, 88424004, 84634848 in SOURCES.md)
export const PAINT = { white: '#e4e4e0', silver: '#a6a8a8', grey: '#5b5f62', black: '#141517', navy: '#1c2a45', cream: '#cfc6a8', red: '#74181a', green: '#4d6f62', blue: '#2f83bb', beige: '#a59a84', taxi: '#f0b800', taxiGreen: '#2f8f43', brown: '#5a3f2c' };
const METAL = new Set(['silver', 'grey', 'navy', 'beige', 'green', 'brown']);   // paints with metal flakes; { metallic } on a car says otherwise
const MIX = { white: 46, silver: 16, grey: 13, black: 9, navy: 3, cream: 3, red: 3, green: 2, beige: 3, brown: 1 };
// What drives where, by how often each is seen (made and registered, and street photographs: cars/SOURCES.md "How often"): city, old quarter or small town, village;
// tehran has its own taxis; iraq and saudi go with plates: { country }. A scene may give its own { small: 3, pickup: 1 }.
export const MIXES = {
  city: { small: 20, s405: 12, saloon: 12, hatch: 9, h207: 6, sd206: 5, modern: 8, tiba: 7, saina: 3, quick: 5, l90: 5, dena: 4, old: 1.5, pickup: 2.5, pickup151: 2, oldpickup: 0.7, van: 0.8, minibus: 0.6, taxi: 4 },
  tehran: { small: 15, s405: 9, saloon: 11, hatch: 8, h207: 9, sd206: 6, modern: 7, tiba: 7, saina: 4, quick: 7, l90: 7, dena: 6, old: 0.6, pickup: 1.5, pickup151: 1.5, van: 0.8, taxiModern: 5 },
  old: { small: 26, s405: 14, saloon: 7, hatch: 7, sd206: 2, modern: 6, tiba: 5, l90: 2, old: 7, pickup: 6, pickup151: 4, oldpickup: 5, van: 0.5, minibus: 1, taxi: 3 },
  village: { small: 24, s405: 13, saloon: 6, hatch: 4, modern: 4, tiba: 3, old: 6, pickup: 18, pickup151: 7, oldpickup: 9, minibus: 2, hilux: 0.5 },
  iraq: { camry: 24, cruiser: 9, hilux: 15, modern: 8, saloon: 4, s405: 5, tiba: 4, small: 3, van: 8, minibus: 2, taxiModern: 9 },
  saudi: { camry: 42, cruiser: 16, hilux: 20, van: 8, minibus: 2 },
};
const rnd = (s) => { let a = (s * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pick = (r, W) => { const E = Object.entries(W); let s = r() * E.reduce((a, e) => a + e[1], 0); for (const [k, w] of E) if ((s -= w) <= 0) return k; return E[0][0]; };
// a list of cars by seed for given places [x, z, yaw, y?] (or objects { x, z, yaw, ... }): kinds and paints as in the street, parked a little crooked.
// kinds: at most so many different bodies in one fleet (each costs a draw call per grade), drawn by seed, the common ones first
export function carFleet({ seed = 1, at = [], mix = 'city', full = 1, crooked = 1, dust = [0.15, 0.7], kinds = 9 } = {}) {
  const r = rnd(seed), r2 = rnd(seed + 77.7), W = Object.fromEntries(Object.entries(typeof mix === 'string' ? MIXES[mix] || MIXES.city : mix).filter(([k]) => BODIES[k]).map((e) => [e, Math.pow(r2(), 1 / e[1])]).sort((a, b) => b[1] - a[1]).slice(0, typeof mix === 'string' ? kinds : Infinity).map(([e]) => e)), out = [];
  for (const p of at) { const o = Array.isArray(p) ? { x: p[0], z: p[1], yaw: p[2] || 0, y: p[3] } : { ...p }, kind = pick(r, W), paint = BODIES[kind].paints ? pick(r, BODIES[kind].paints) : pick(r, MIX), a = r(), b = r(), c = r(), d = r(), e = r(); if (e > full) continue; out.push({ kind, paint, seed: d, dust: dust[0] + (dust[1] - dust[0]) * c, steer: a > 0.75 ? (b - 0.5) * 0.7 : 0, ...o, yaw: (o.yaw || 0) + (a - 0.5) * 0.06 * crooked, x: o.x + (b - 0.5) * 0.12 * crooked }); }
  return out;
}
const geo = {}, GEO = (k, q, land = 'iran') => (geo[`${k}${q}${land}`] ||= (() => { const m = new Model(q), s = plateSize(land); m.plate = [s[0] / 2, s[1] / 2]; return BODIES[k].model(m).pack(); })());
export const carSize = (kind) => ({ ...BODIES[kind].spec });
const UP = new Vector3(0, 1, 0);

// parked: [{ x, z, y?, yaw, kind, paint (a name or any colour), dust 0..1, seed 0..1, steer, pitch, roll, lamps }]; yaw 0 looks to +z
// driving: [{ line: [[x, z] | [x, y, z], ...], speed m/s, at metres, loop (default: closed if its ends meet, else it starts again), kind, paint, ... }]
// near, mid: to these distances the full and the middle grade; cap: at most so many in full. shadows: cast into the shadow map ('near' only the full ones).
// shade: a soft dark patch under each. ground(x, z): height of the road, also tilts the car to it. mirror: { sky, horizon, ground } colours in the paint. still: nothing moves.
export function makeCars({ parked = [], driving = [], near = 14, mid = 42, max = Infinity, cap = 8, shadows = true, shade = true, ground = null, mirror = null, still = false, camera = null, plates = {} } = {}) {
  const land = plates.country || 'iran', G = new Group(), U = carUniforms(land), cars = [], q0 = new Quaternion(), q1 = new Quaternion(), E = new Euler(), one = new Vector3(1, 1, 1); G.name = 'cars'; if (mirror) for (const [k, u] of [['sky', 'uSkyT'], ['horizon', 'uSkyH'], ['ground', 'uGrd'], ['dust', 'uDust']]) if (mirror[k]) U[u].value.set(mirror[k]);
  const base = { T: U.uSkyT.value.clone(), H: U.uSkyH.value.clone(), G: U.uGrd.value.clone() }, dark = { T: new Color('#0a1222'), H: new Color('#2c2a2c'), G: new Color('#221d18') };
  for (const c of [...parked, ...driving]) { const B = BODIES[c.kind] || BODIES.small, S = B.spec, o = { ...c, kind: BODIES[c.kind] ? c.kind : 'small', S, p: new Vector3(c.x || 0, c.y || 0, c.z || 0), h: c.yaw || 0, m: new Matrix4(), c: new Color(PAINT[c.paint] || c.paint || S.paint || PAINT.white), roll: 0, st: c.steer || 0, sd: c.seed ?? Math.abs(Math.sin((c.x || 0) * 12.9 + (c.z || 0) * 78.2 + cars.length)) % 1, du: c.dust ?? 0.4, on: c.lamps ? 1 : 0, d: 0, fx: ((c.metallic ?? (!S.solid && METAL.has(c.paint)) ? 2 : 0) ) };
    { const w = typeof c.plate === 'string' ? c.plate : c.yellow && S.plate !== 'taxi' ? 'public' : S.plate || 'private', p = c.plate?.signs ? c.plate : makePlate((o.sd * 7.13 + cars.length * 0.6180339 + (plates.seed || 0) * 0.137) % 1, S.lean ? 'moto' : w, plates); o.plate = p.text; o.pl = packPlate(p, land); }
    if (c.line) { const L = c.line.map((p) => (p.length > 2 ? p : [p[0], null, p[1]])), a = L[0], b = L[L.length - 1]; o.loop = c.loop ?? Math.hypot(a[0] - b[0], a[2] - b[2]) < 1; o.L = L; o.s = [0]; for (let i = 1; i < L.length; i++) o.s.push(o.s[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][2] - L[i - 1][2])); o.len = o.s[o.s.length - 1]; o.on = 1; } cars.push(o); }
  const at = (o, s, out) => { s = o.loop ? ((s % o.len) + o.len) % o.len : Math.min(o.len, Math.max(0, s)); let i = 1; while (i < o.s.length - 1 && o.s[i] < s) i++; const a = o.L[i - 1], b = o.L[i], u = (s - o.s[i - 1]) / (o.s[i] - o.s[i - 1] || 1); return out.set(a[0] + (b[0] - a[0]) * u, a[1] === null ? 0 : a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u); };
  // stand a car on the ground: height and tilt from the four wheels, or the line's own slope
  const stand = (o, dy = 0) => { let pi = o.pitch || 0, ro = o.roll0 || 0, y = o.p.y; if (ground && o.y === undefined) { const w = o.S.wheelbase / 2, t = o.S.track || 0.05, s = Math.sin(o.h), c = Math.cos(o.h), H = (f, e) => ground(o.p.x + s * f + c * e, o.p.z + c * f - s * e) || 0, f = (H(w, t) + H(w, -t)) / 2, b = (H(-w, t) + H(-w, -t)) / 2; pi = -Math.atan2(f - b, 2 * w); if (o.S.track) ro = Math.atan2((H(w, t) + H(-w, t)) / 2 - (H(w, -t) + H(-w, -t)) / 2, 2 * t); y = (f + b) / 2; } else if (dy) pi = -Math.atan(dy); o.y1 = y; q0.setFromAxisAngle(UP, o.h); q1.setFromEuler(E.set(pi, 0, ro + (o.S.lean && !o.L ? o.S.lean : 0) + (o.bank || 0))); o.m.compose(o.v ||= new Vector3(), q0.multiply(q1), one).setPosition(o.p.x, y, o.p.z); };
  const pa = new Vector3(), pb = new Vector3(), drivers = cars.filter((c) => c.L);
  const drive = (t) => { for (const o of drivers) { const s = (o.at || 0) + t * (o.speed ?? 8), w = o.S.wheelbase / 2, span = o.loop ? s : s % Math.max(1, o.len); at(o, span + w, pa); at(o, span - w, pb); const dx = pa.x - pb.x, dz = pa.z - pb.z, h = Math.hypot(dx, dz) > 0.2 ? Math.atan2(dx, dz) : o.h; at(o, span + w + 1.5, o.v ||= new Vector3()); const g = Math.atan2(o.v.x - pa.x, o.v.z - pa.z); let st = ((g - h + 9.42478) % 6.28319) - 3.14159; if (!Number.isFinite(st) || Math.hypot(o.v.x - pa.x, o.v.z - pa.z) < 0.2) st = 0; o.h = h; o.st = Math.max(-0.6, Math.min(0.6, st)); if (o.S.lean) o.bank = -o.st * 0.35; o.p.set((pa.x + pb.x) / 2, (pa.y + pb.y) / 2, (pa.z + pb.z) / 2); o.roll = s; stand(o, (pa.y - pb.y) / Math.max(0.5, Math.hypot(dx, dz))); } };
  drive(0); for (const o of cars) if (!o.L) stand(o);
  // one instanced mesh per kind and grade, made when first needed
  const matN = carMaterial(U, { near: true }), matF = carMaterial(U, { near: false }), matG = carMaterial(U, { glass: true, near: false }), kinds = [...new Set(cars.map((c) => c.kind))], N = Object.fromEntries(kinds.map((k) => [k, cars.filter((c) => c.kind === k).length])), S = {};
  const inst = (g0, mat, n, name) => { const g = new BufferGeometry(); for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.boundingSphere = g0.boundingSphere; for (const [k, s] of [['iC', 3], ['iA', 4], ['iL', 3], ['iP', 3]]) { const a = new InstancedBufferAttribute(new Float32Array(n * s), s); if (k === 'iA') a.setUsage(DynamicDrawUsage); g.setAttribute(k, a); } const m = new InstancedMesh(g, mat, n); m.name = name; m.count = 0; m.visible = false; m.frustumCulled = false; m.receiveShadow = true; m.userData.noCollide = true; G.add(m); return m; };
  const set = (k, q) => (S[`${k}${q}`] ||= (() => { const g = GEO(k, q, land), n = q === 2 ? Math.min(cap, N[k]) : N[k], b = inst(g.body, q === 2 ? matN : matF, n, `cars-${k}-${q}`); b.castShadow = shadows === true || (shadows === 'near' && q === 2); const L = [b]; if (g.glass) { const w = inst(g.glass, matG, n, `cars-${k}-glass`); w.renderOrder = 2; w.receiveShadow = false; L.push(w); } return { L, n: 0 }; })());
  let sh = null; if (shade && cars.length) { sh = new InstancedMesh(new PlaneGeometry(2, 2).rotateX(-Math.PI / 2), shadeMaterial(), cars.length); sh.name = 'cars-shade'; sh.frustumCulled = false; sh.userData.noCollide = true; sh.renderOrder = 1; G.add(sh); }
  // by night, for those with their lamps on: the pool on the road, the glow of each lamp
  const lit = cars.filter((c) => c.on); let pool = null, glow = null; if (lit.length) {
    pool = new InstancedMesh(new PlaneGeometry(2, 2).rotateX(-Math.PI / 2), poolMaterial(U), lit.length); pool.name = 'cars-pool'; pool.count = 0; pool.renderOrder = 2;
    const g = new InstancedBufferGeometry().copy(new PlaneGeometry(2, 2)), n = lit.length * 4; for (const [k, s] of [['iP', 3], ['iD', 3], ['iQ', 4]]) g.setAttribute(k, new InstancedBufferAttribute(new Float32Array(n * s), s).setUsage(DynamicDrawUsage)); glow = new Mesh(g, glowMaterial(U)); glow.name = 'cars-glow'; glow.renderOrder = 4; for (const m of [pool, glow]) { m.frustumCulled = false; m.visible = false; m.userData.noCollide = true; G.add(m); } glow.geometry.boundingBox = new Box3(new Vector3(-0.1, 0.5, -0.1), new Vector3(0.1, 0.6, 0.1)); pool.boundingBox = glow.geometry.boundingBox.clone(); }
  const lights = () => { if (!lit.length) return; const v = lampK > 0.01; pool.visible = glow.visible = v; if (!v) return; const A = glow.geometry.attributes; let i = 0, j = 0; for (const o of lit) { if (o.hidden || o.d > max) continue; const E4 = o.m.elements, [lx, ly] = o.S.lamp, tl = o.S.tail || o.S.lamp; if (o.d < 160) { sm.copy(o.m).multiply(sm2.makeTranslation(0, 0.03, o.S.l / 2 + 5.2)).scale(pa.set(3.2, 1, 5.2)); pool.setMatrixAt(j++, sm); }
      for (const [f, e] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const one1 = f > 0 ? lx === 0 : tl[0] === 0; if (one1 && e < 0) continue; pa.set((f > 0 ? lx : tl[0]) * e, f > 0 ? ly : tl[1], f * (o.S.l / 2 - 0.04)).applyMatrix4(o.m); A.iP.setXYZ(i, pa.x, pa.y, pa.z); A.iD.setXYZ(i, E4[8] * f, E4[9] * f, E4[10] * f); if (f > 0) A.iQ.setXYZW(i, 1, 0.88, 0.68, 0.62); else A.iQ.setXYZW(i, 0.75, 0.03, 0.015, 0.34); i++; } }
    pool.count = j; pool.instanceMatrix.needsUpdate = true; glow.geometry.instanceCount = i; for (const k of ['iP', 'iD', 'iQ']) A[k].needsUpdate = true; };
  const sm = new Matrix4(), sm2 = new Matrix4(), eye = new Vector3(1e9, 0, 0); let lampK = 0, T = -1;
  const write = (o, q, i) => { const e = set(o.kind, q); for (const m of e.L) { m.setMatrixAt(i, o.m); const A = m.geometry.attributes; A.iC.setXYZ(i, o.c.r, o.c.g, o.c.b); A.iA.setXYZW(i, o.roll, o.st, o.sd, o.du); A.iL.setXYZ(i, o.on * lampK, o.brake || 0, o.fx); A.iP.setXYZ(i, ...o.pl); } };
  const want = new Set(), place = (cam) => { for (const o of cars) o.d = Math.hypot(o.p.x - cam.x, (o.y1 || 0) + 0.8 - cam.y, o.p.z - cam.z); const L = cars.slice().sort((a, b) => a.d - b.d); let full = 0; for (const k in S) S[k].n = 0;
    for (const o of L) { if (o.d > max || o.hidden) continue; let q = o.d < near && full < cap ? (full++, 2) : o.d < mid ? 1 : 0; if (q === 2 && !geo[`${o.kind}2${land}`] && !first) { want.add(o.kind); q = 1; } const e = set(o.kind, q); write(o, q, e.n++); }
    for (const k in S) for (const m of S[k].L) { m.count = S[k].n; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; for (const a of ['iC', 'iA', 'iL', 'iP']) m.geometry.attributes[a].needsUpdate = true; }
    if (sh) { let i = 0; for (const o of L) { if (o.d > max || o.hidden || o.d > 140) continue; sm.copy(o.m).scale(pa.set(o.S.w / 2 + (o.S.track ? 0.16 : 0.12), 1, o.S.l / 2 + 0.14)); sm.elements[13] += 0.012; sh.setMatrixAt(i++, sm); } sh.count = i; sh.instanceMatrix.needsUpdate = true; } lights(); };
  let first = true; place(camera?.position || camera || new Vector3(0, 2, 4)); first = false; if (camera) eye.copy(camera.position || camera);
  const api = { group: G, cars, uniforms: U,
    update(t, dt, cam) { const c = cam?.position || camera?.position || camera; if (!c) return; const go = drivers.length && !still && t !== T; if (go) { drive(t); T = t; } let made = false; if (want.size) { const k = want.values().next().value; want.delete(k); GEO(k, 2, land); made = true; } if (go || made || eye.distanceToSquared(c) > 0.25) { eye.copy(c); place(c); } },
    applyColors(col, night = 0, sky = null) { const l = sky?.sunAlt !== undefined ? Math.min(1, Math.max(0, (4 - sky.sunAlt) / 8)) : Math.min(1, Math.max(0, (night - 0.35) / 0.4)); U.uNight.value = night; U.uSkyT.value.copy(base.T).lerp(dark.T, night); U.uSkyH.value.copy(base.H).lerp(dark.H, night); U.uGrd.value.copy(base.G).lerp(dark.G, night); if (Math.abs(l - lampK) > 0.02) { lampK = l; U.uLamp.value = l; if (eye.x < 1e8) place(eye); else place(new Vector3(0, 2, 4)); } },
    // discs for explore mode, so nobody walks through a parked car
    posts: cars.filter((c) => !c.L).flatMap((c) => { const w = c.S.w / 2, n = Math.max(1, Math.ceil(c.S.l / (w * 1.5))); return Array.from({ length: n }, (_, i) => { const f = n > 1 ? (i / (n - 1) - 0.5) * (c.S.l - 2 * w) : 0; return [c.p.x + Math.sin(c.h) * f, c.p.z + Math.cos(c.h) * f, w]; }); }),
    stats: () => ({ cars: cars.length, draws: Object.values(S).reduce((a, e) => a + (e.n ? e.L.length : 0), 0), tris: Object.values(S).reduce((a, e) => a + (e.n ? e.L.reduce((s, m) => s + m.geometry.attributes.position.count / 3 * m.count, 0) : 0), 0) }),
    dispose() { for (const k in S) for (const m of S[k].L) { m.geometry.dispose(); m.dispose(); } for (const m of [matN, matF, matG]) m.dispose(); for (const m of [pool, glow]) if (m) { m.geometry.dispose(); m.material.dispose(); } if (sh) { sh.geometry.dispose(); sh.material.dispose(); sh.dispose(); } } };
  return api;
}
