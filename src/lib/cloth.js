// Cloth that hangs and blows: flags, banners, bunting, draped cloth. Near ones are simulated (cloth/solver.js), all others play loops recorded from the
// same solver (cloth/loops.js), all drawn by one vertex shader, so nothing jumps at the change. See flags/README.md; ready flags: flags.js.
//
//   const c = new Cloth(ctx, { hang: 'pole', w: 2, h: 1.14, items: [{ at: [0, 8, 0] }], look: { map } });
//   scene.add(c.object);                         // and call c.object.userData.update(t, dt, camera) every frame
// items: at [x, y, z] (metres, in the object's frame), turn (radians about y; not for 'pole', which turns with the wind), roll (then about z: along a sloping
// line), scale, color (over the drawing's own). `move(i, matrix)` moves one (a line that swings).
// The wind comes from the scene's weather (weather.js puts it on scene.userData.weather); option `wind`: a number (m/s), { speed, dir: [x, z] } or a
// function of that; `calm`: 0..1 how sheltered it hangs (1: indoors, no wind at all); `still`: one natural pose (ctx.STILL does the same).
import { Box3, BufferGeometry, Color, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Quaternion, Sphere, Vector3, Vector4 } from 'three';
import { DT, Sheet } from './cloth/solver.js';
import { ACROSS, BANDS, FPS, bandOf, liveTexture, loopsFor } from './cloth/loops.js';
import { clothDepth, clothMaterial } from './cloth/material.js';

const UP = new Vector3(0, 1, 0), V = new Vector3(), V2 = new Vector3(), Q = new Quaternion(), Q2 = new Quaternion(), ALONG = new Vector3(0, 0, 1), M = new Matrix4(), S = new Sphere(), smooth = (x) => x * x * (3 - 2 * x), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const COL = new Color(), LIVE = 10, inScene = new WeakMap();   // at most this many simulated at once in a scene

// the wind at a flag from the weather's levels: a fair day has a light breeze, still air (0) none, a storm (1) about 20 m/s
export function windSpeed(level, fog = 0, breeze = 4) { const x = clamp(level / 0.08, 0, 1); return breeze * smooth(x) * (1 - 0.7 * fog) + 17.5 * Math.max(0, level - 0.08); }
const FAIR = { speed: 4, x: 0.94, z: 0.34, wet: 0 };
export function windOf(scene, out = {}) {
  const w = scene?.userData?.weather; if (!w?.levels || !w.blows) return Object.assign(out, FAIR);
  const l = w.levels; out.speed = windSpeed(l.wind, l.fog); out.x = w.blows.x; out.z = w.blows.z; const n = Math.hypot(out.x, out.z); if (n < 1e-4) { out.x = 1; out.z = 0; } else { out.x /= n; out.z /= n; } out.wet = clamp(l.wetness, 0, 1); return out;
}
// slow gusts and lulls: -1..1
const lull = (t, k) => Math.sin(t * 0.31 + k * 5.1) * 0.5 + Math.sin(t * 0.83 + k * 11.7) * 0.3 + Math.sin(t * 1.9 + k * 3.3) * 0.2;

function sheetGeometry(nx, ny, rim) {
  const P = [], U = [], E = [], I = [], add = (u, v, e) => { P.push(u, v, 0); U.push(u, v); E.push(e); return P.length / 3 - 1; };
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) add(i / nx, 1 - j / ny, 0);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  if (rim) { // the cloth's thickness: a narrow band round the edge
    const R = []; for (let i = 0; i < nx; i++) R.push([i / nx, 1]); for (let j = 0; j < ny; j++) R.push([1, 1 - j / ny]); for (let i = nx; i > 0; i--) R.push([i / nx, 0]); for (let j = ny; j > 0; j--) R.push([0, 1 - j / ny]);
    const k = R.map(([u, v]) => [add(u, v, 1), add(u, v, -1)]); k.forEach(([a, b], i) => { const [c, d] = k[(i + 1) % k.length]; I.push(a, b, c, c, b, d); });
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(P.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setAttribute('aEdge', new Float32BufferAttribute(E, 1)); g.setIndex(I); return g;
}

export class Cloth {
  constructor(ctx = {}, o = {}) {
    const { hang = 'pole', w = 2, h = 1.2, items = [{ at: [0, 0, 0] }], look = {}, near = 4 } = o;
    const long = Math.max(w, h), short = Math.min(w, h), fine = o.grid || (w >= h ? [24, clamp(Math.round(24 * h / w), 5, 16)] : [clamp(Math.round(24 * w / h), 5, 16), 24]);
    const spec = { w, h, nx: fine[0], ny: fine[1], hang, taper: o.taper || 0, clips: o.clips || 0, mass: o.mass || 0.13, air: o.air ?? 0.1 + 0.02 * short, bend: o.bend ?? 0.05, shear: o.shear ?? 0.5, foot: o.foot || 0, pole: o.pole ?? 0.03, sag: o.sag || 0 };
    if (o.slack != null) spec.slack = o.slack; if (hang === 'over') Object.assign(spec, { over: o.over, off: o.off || [0, 0] });
    if ((o.calm || 0) >= 0.99 && (hang === 'over' || items.length === 1)) spec.frames = 1;   // indoors: it hangs as it fell, one shape
    Object.assign(this, { spec, hang, w, h, items, opt: o, still: o.still ?? !!ctx.STILL, reach: spec.frames === 1 ? 0 : o.nearDist ?? Math.max(15, long * 7), t: 0, acc: 0, turn: 0, tick: 0, slots: [], loops: loopsFor(spec) });
    const FRAMES = this.frames = this.loops.frames, [nx, ny] = fine, n = nx * ny, N = items.length, cap = this.cap = this.still || FRAMES === 1 ? 0 : Math.min(near, N, LIVE);
    this.live = liveTexture(n, Math.max(1, cap));
    const U = this.U = { tLoop: { value: this.loops.tex }, tLive: { value: this.live }, uGrid: { value: new Vector4(nx, ny, 0, 0) }, uTime: { value: 0 }, uTurn: { value: hang === 'pole' ? 0 : -99 }, uThick: { value: o.thick ?? 0.0012 }, uWave: { value: new Vector4(FRAMES, hang === 'over' ? 0.3 : clamp(0.65 * Math.min(w, hang === 'pole' ? w : h * 1.2), 0.3, 2.5), 0, 0) } };
    const G = this.object = new Group(); G.name = o.name || 'cloth'; G.userData.noCollide = G.userData.noSnow = true; G.userData.sway = false;
    // where each hangs, and what it plays now
    this.mats = []; this.state = items.map((it, i) => ({ i, seed: (i * 0.618 + 0.13) % 1, band: -1, from: 0, k: 1, slot: -1, d: 1e9, own: hang === 'pole' ? ((i * 0.37) % 1 - 0.5) * 0.24 : 0, side: 1 }));
    const all = new Sphere(); const place = (it) => { Q.setFromAxisAngle(UP, hang === 'pole' ? 0 : it.turn || 0); if (it.roll) Q.multiply(Q2.setFromAxisAngle(ALONG, it.roll)); return M.compose(V.set(...it.at), Q, V2.setScalar(it.scale || 1)).clone(); };
    this.at = items.map(place); this.at.forEach((m, i) => { const e = m.elements; S.set(V.set(e[12], e[13] - (hang === 'pole' ? 0 : h * 0.5), e[14]), Math.hypot(w, h) * (items[i].scale || 1)); if (i) all.union(S); else all.copy(S); });
    const box = hang === 'pole' ? new Box3(new Vector3(0, -h / 2, -w * 0.05), new Vector3(w, h / 2, w * 0.05)) : hang === 'over' ? new Box3(new Vector3(-w / 2, -h / 2, -h / 2), new Vector3(w / 2, 0.02, h / 2)) : new Box3(new Vector3(-w / 2, -h, -h * 0.05), new Vector3(w / 2, 0, h * 0.05));
    const mesh = (geo, count, fineOne, like) => {
      geo.boundingBox = box.clone(); geo.boundingSphere = box.getBoundingSphere(new Sphere());
      const m = clothMaterial(U, look, w, h, like), q = new InstancedMesh(geo, m, count); q.boundingSphere = all.clone(); q.castShadow = q.receiveShadow = true; q.customDepthMaterial = clothDepth(U, false); q.userData.noCollide = q.userData.noSnow = q.userData.noShelter = true; q.userData.sway = false; q.name = fineOne ? 'cloth-near' : 'cloth';
      const s = new InstancedBufferAttribute(new Float32Array(count * 4), 4), v = new InstancedBufferAttribute(new Float32Array(count * 4), 4); geo.setAttribute('aSrc', s); geo.setAttribute('aVar', v); q.src = s; q.vary = v; q.raycast = () => {}; G.add(q);
      q.onBeforeRender = (r, sc, cam) => { this.seen = true; if (!r.getRenderTarget() || !this.eye) this.eye = cam; this.scene = sc.isScene ? sc : this.scene; }; return q;
    };
    this.fine = mesh(sheetGeometry((nx - 1) * 2, (ny - 1) * 2, true), Math.max(1, cap), true, null); this.fine.count = 0; this.fine.visible = false;
    this.far = mesh(sheetGeometry(nx - 1, ny - 1, false), N, false, this.fine.material); this.at.forEach((m, i) => this.far.setMatrixAt(i, m));
    if (items.some((it) => it.color)) { const c = new Color(); items.forEach((it, i) => this.far.setColorAt(i, c.set(it.color || '#fff'))); for (let i = 0; i < Math.max(1, cap); i++) this.fine.setColorAt(i, c); }
    this.mats = [this.fine.material, this.far.material]; G.userData.materials = this.mats;
    this.scene = ctx.scene?.isScene ? ctx.scene : null; this.wind = {}; this.readWind(0);
    for (const s of this.state) { s.band = bandOf(this.speedAt(s)); this.loops.need(s.band); s.phase = s.seed * FRAMES * 7.3 % FRAMES; s.pace = 0.94 + 0.12 * ((s.seed * 7.7) % 1); this.write(s); }
    if (this.still) U.uTime.value = 1.3;
    G.userData.cloth = this; G.userData.update = (t, dt, cam) => this.update(t, dt, cam);
  }
  // the wind here: its direction in the object's frame, its speed, how wet the cloth is
  readWind(t) {
    const o = this.opt.wind, W = this.wind; if (!this.scene) { let p = this.object; while (p.parent) p = p.parent; if (p.isScene) this.scene = p; }
    windOf(this.scene, W); const v = typeof o === 'function' ? o(t, W) : o; if (typeof v === 'number') W.speed = v; else if (v) { if (v.speed != null) W.speed = v.speed; if (v.dir) [W.x, W.z] = v.dir; if (v.wet != null) W.wet = v.wet; }
    const calm = this.opt.calm || 0; W.speed *= 1 - calm; if (calm >= 0.99 || this.opt.dry) W.wet = 0;
    this.object.updateWorldMatrix(true, false); Q.setFromRotationMatrix(M.extractRotation(this.object.matrixWorld)).invert(); this.inv = (this.inv || new Quaternion()).copy(Q);
    const L = this.local = (this.local || new Vector3()).set(W.x, 0, W.z).applyQuaternion(Q); if (this.hang === 'pole' && W.speed > 0.7) { const to = Math.atan2(-L.z, L.x) + 0.12 * Math.sin(t * 0.23 + 1), d = ((to - this.turn + Math.PI * 3) % (Math.PI * 2)) - Math.PI; this.turn += this.t && t - (this.wt || 0) < 1 ? d * Math.min(1, (t - (this.wt || 0)) * 0.7) : d; } this.wt = t;
    for (const m of this.mats) { m.userData.cloth.uWetCloth.value = W.wet * 0.85; } if (this.hang === 'pole') this.U.uTurn.value = this.turn;
  }
  speedAt(s) { // with its gusts and lulls; a wet cloth is heavier, so it takes more wind to lift it; a hanging one feels the wind across it
    const W = this.wind; let v = W.speed * (1 + (this.still ? 0.1 : 0.34) * lull(this.t, s.seed * 9)); if (this.hang !== 'pole') { const a = this.items[s.i].turn || 0, L = this.local, c = L.x * Math.sin(a) + L.z * Math.cos(a); s.side = c < 0 && this.hang !== 'over' ? -1 : 1; v *= 0.4 + 0.6 * Math.abs(c); }
    return Math.max(0, v);
  }
  write(s, only = false) {
    const row = s.slot >= 0 ? -1 - s.slot : s.band * this.frames, from = s.from, q = s.slot >= 0 ? this.fine : this.far, i = s.slot >= 0 ? s.slot : s.i;
    q.src.setXYZW(i, s.back != null ? s.back * this.frames : row, s.back != null ? row : from, s.back != null ? s.k : s.slot >= 0 ? 1 : s.k, 1); q.src.needsUpdate = true;
    if (!only) { q.vary.setXYZW(i, s.phase, s.pace, s.side, s.own); q.vary.needsUpdate = true; if (s.slot >= 0) { q.setMatrixAt(i, this.at[s.i]); q.instanceMatrix.needsUpdate = true; if (q.instanceColor) { q.setColorAt(i, COL.set(this.items[s.i].color || '#fff')); q.instanceColor.needsUpdate = true; } } }
    if (s.slot >= 0) { this.far.src.setW(s.i, 0); this.far.src.needsUpdate = true; }
  }
  move(i, m) { this.at[i].copy(m); this.far.setMatrixAt(i, m); this.far.instanceMatrix.needsUpdate = true; const s = this.state[i]; if (s.slot >= 0) { this.fine.setMatrixAt(s.slot, m); this.fine.instanceMatrix.needsUpdate = true; } }
  // starts to simulate a cloth from the very shape its loop shows
  wake(s) {
    let j = 0; while (this.slots[j]) j++; if (j >= this.cap) return; const n = this.spec.nx * this.spec.ny, a = this._a || (this._a = new Float32Array(n * 3)), b = this._b || (this._b = new Float32Array(n * 3)), f = s.phase + this.U.uTime.value * FPS * s.pace, g = 0.5;
    this.loops.at(s.band, f, a); this.loops.at(s.band, f + g, b); if (s.side < 0) for (let i = 2; i < n * 3; i += 3) { a[i] *= -1; b[i] *= -1; }
    const q = this.pool?.pop() || new Sheet({ ...this.spec, seed: 1 + s.i % 40 }); q.take(a, b, g / FPS, this.spec.nx, this.spec.ny); s.sheet = q; s.slot = j; s.back = null; s.k = 1; this.slots[j] = s; count(this.scene, 1);
    this.put(s, 1); this.write(s); this.fine.count = Math.max(this.fine.count, j + 1); this.fine.visible = true;
  }
  sleep(s) {
    const j = s.slot; (this.pool ||= []).push(s.sheet); s.sheet = null; this.fine.src.setW(j, 0); this.fine.src.needsUpdate = true; this.slots[j] = null; s.slot = -1; s.back = null; s.k = 1; count(this.scene, -1); this.write(s);
    let c = this.cap; while (c && !this.slots[c - 1]) c--; this.fine.count = c; this.fine.visible = c > 0;
  }
  // the solver's points into its row, `a` of the way through the step now begun
  put(s, a) { const q = s.sheet, A = this.live.image.data, n = q.n; let k = s.slot * n * 4; for (let i = 0; i < n; i++, k += 4) { A[k] = q.OX[i] + (q.X[i] - q.OX[i]) * a; A[k + 1] = q.OY[i] + (q.Y[i] - q.OY[i]) * a; A[k + 2] = q.OZ[i] + (q.Z[i] - q.OZ[i]) * a; } this.live.needsUpdate = true; }
  update(t, dt, cam) {
    if (this.still) { if (!this.set) { this.set = true; this.readWind(0); for (const s of this.state) { s.band = bandOf(this.speedAt(s)); this.loops.need(s.band); this.write(s); } } return; }
    const seen = this.seen || !this.ran; this.seen = false; const d = clamp(dt ?? t - (this.last ?? t), 0, 0.1); this.last = t; if (!seen) return;   // out of the picture: nothing is done (the loops go by the clock, the solver waits)
    this.ran = true; this.t = t; this.U.uTime.value = t; const eye = this.eye || cam; this.tick++;
    if (this.tick % 6 === 1) { this.readWind(t); if (eye) this.choose(eye); }
    if (this.want != null && this.loops.ask(this.want)) this.want = null;   // a loop not made yet is made a little in each frame
    for (const s of this.state) if (s.k < 1) { s.k = Math.min(1, s.k + d / 0.9); this.write(s, true); if (s.k >= 1 && s.back != null) this.sleep(s); }
    if (!this.fine.count) return;
    this.acc += d; let steps = Math.floor(this.acc / DT + 1e-3); if (steps > 4) { steps = 4; this.acc = steps * DT; } this.acc -= steps * DT; const a = clamp(this.acc / DT, 0, 1);
    if (this.opt.carried) this.carry(d);
    for (const s of this.slots) if (s) { const q = s.sheet; q.wet = this.wind.wet; if (steps) { const w = this.windFor(s); if (w.speed < 0.6 && !this.moved && q.resting()) continue; for (let i = 0; i < steps; i++) { if (i === steps - 1) { q.OX.set(q.X); q.OY.set(q.Y); q.OZ.set(q.Z); } q.step(w); } } this.put(s, a); }
  }
  windFor(s) {
    const w = s.w || (s.w = { speed: 0, dir: [1, 0, 0] }), L = this.local; w.speed = this.wind.speed * (1 + 0.34 * lull(this.t, s.seed * 9));
    if (this.hang !== 'pole' && !this.moved) { const a = this.items[s.i].turn || 0, k = L.x * Math.sin(a) + L.z * Math.cos(a); w.speed *= 0.4 + 0.6 * Math.abs(k); s.side = s.side || 1; w.dir[0] = ACROSS[0]; w.dir[1] = 0; w.dir[2] = ACROSS[2] * (k < 0 && this.hang !== 'over' ? -1 : 1); return w; }   // as its loop
    const a = this.hang === 'pole' ? this.turn + s.own : this.items[s.i].turn || 0, c = Math.cos(a), n = Math.sin(a); w.dir[0] = c * L.x - n * L.z; w.dir[1] = L.y; w.dir[2] = n * L.x + c * L.z; const m = this.moved; if (m) { const x = w.dir[0] * w.speed - (c * m.x - n * m.z), y = w.dir[1] * w.speed - m.y, z = w.dir[2] * w.speed - (n * m.x + c * m.z), v = Math.hypot(x, y, z) || 1e-6; w.dir[0] = x / v; w.dir[1] = y / v; w.dir[2] = z / v; w.speed = v; const g = this.down; s.sheet.down = [c * g.x - n * g.z, g.y, n * g.x + c * g.z]; }
    return w;
  }
  // a cloth that is carried: the air it moves through, and which way is down in its own frame
  carry(d) { const G = this.object, p = V.setFromMatrixPosition(G.matrixWorld), m = this.moved ||= new Vector3(); if (this.was && d > 0) m.lerp(V2.copy(p).sub(this.was).divideScalar(d).applyQuaternion(this.inv), 0.3); (this.was ||= new Vector3()).copy(p); (this.down ||= new Vector3()).set(0, -1, 0).applyQuaternion(this.inv); }
  // who is near: these are simulated; a strength of wind that has changed is eased to its loop
  choose(eye) {
    const e = V.setFromMatrixPosition(eye.matrixWorld).applyMatrix4(M.copy(this.object.matrixWorld).invert()); let far = null;
    for (const s of this.state) { const m = this.at[s.i].elements; s.d = Math.hypot(e.x - m[12], e.y - m[13], e.z - m[14]);
      const b = bandOf(this.speedAt(s), s.band); if (s.slot >= 0) { if (s.back == null) s.band = b; if (b !== this.want && !this.loops.cpu[b]) this.want = b; if (s.d > this.reach * 1.15 && s.back == null && this.loops.cpu[b]) { s.back = s.band; s.k = 0; this.write(s); s.k = 1e-4; } else if (s.back != null && s.d < this.reach) { s.back = null; s.k = 1; this.write(s); } if (s.back == null && (!far || s.d > far.d)) far = s; }
      else if (b !== s.band && s.k >= 1) { this.want = b; if (!this.loops.cpu[b]) continue; s.from = s.band * this.frames; s.band = b; s.k = 1e-4; this.write(s); } }
    if (!this.cap) return; let best = null; for (const s of this.state) if (s.slot < 0 && s.k >= 1 && s.d < this.reach && (!best || s.d < best.d)) best = s; if (!best) return;
    if (this.slots.filter(Boolean).length < this.cap && live(this.scene) < LIVE) this.wake(best); else if (far && far.d > best.d * 1.3 + 1 && this.loops.cpu[far.band]) { far.back = far.band; far.k = 0; this.write(far); far.k = 1e-4; }
  }
  dispose() { for (const s of this.slots) if (s) count(this.scene, -1); this.slots = []; for (const q of [this.fine, this.far]) { q.geometry.dispose(); q.material.dispose(); q.customDepthMaterial.dispose(); q.dispose(); } this.live.dispose(); }
}
const live = (s) => (s && inScene.get(s)) || 0, count = (s, d) => { if (s) inScene.set(s, Math.max(0, live(s) + d)); };
export { BANDS, Sheet };
