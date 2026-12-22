// The pilgrims round a visitor who walks on the mataf: the very same people the far crowd is made of (pilgrims.js), each
// at the same spot, in the same dress and stride, drawn with the shared library's full figures within arm's reach,
// its middle ones to 7.5 m and its lighter ones to 12.5 m, where the far crowd takes over: nobody appears, vanishes or changes at the hand-over.
// Here they also mind one another: whoever would touch a neighbour or come within 0.6 m of the visitor's eye steps
// aside and falls back into their lane. Only people in the picture are drawn. Off when the eye is high or away.
import { Group, Mesh, Vector3 } from 'three';
import { geometryFor } from '../../lib/people.js';
import { live, build as crowd } from './pilgrims.js';
import { hullR, pathAt } from './crowd/paths.js';
import { instanced, shadeGeometry } from './crowd/tiers.js';
import { personMaterial, shadowMaterial } from './crowd/material.js';

export const meta = {
  id: 'masjid-al-haram/tawaf-near', name: { fa: 'طواف‌کنندگانِ نزدیک', en: 'Pilgrims near the visitor' }, kind: 'person', place: 'masjid-al-haram', made: 'code',
  size: { w: 26, d: 26, h: 1.8 }, sources: ['places/masjid-al-haram/notes/crowd.md'], budget: { tris: 900000 },
};
const FULL = 2.7, HALF = 7.5, MAX = 1600, GAP = 0.46, EYE = 0.92;   // metres: full figures within, people at most, between two, from the eye (a body is ~0.3 deep)

export function build(ctx = {}, { radius = 13 } = {}) {
  const G = new Group(); G.name = 'tawaf-near'; G.visible = false;
  const S = live.set || crowd(ctx.M || ctx, { count: 20000 }).set, HID = radius - 0.5;
  const U = { ...S.U, uHid: { value: HID } }, mats = { near: personMaterial(U, true, 2), mid: personMaterial(U, true, 1), far: personMaterial(U, true, 0) }, CAP = { near: 60, mid: 300, far: 700 };
  const off = new Float32Array(S.count * 2), full = new Uint8Array(S.count), used = new Int32Array(S.count).fill(-9);
  const id = new Int32Array(MAX), px = new Float32Array(MAX), pz = new Float32Array(MAX), qx = new Float32Array(MAX), qz = new Float32Array(MAX), free = new Uint8Array(MAX), link = new Int32Array(MAX);
  const CN = 48, grid = new Int32Array(CN * CN), v = [0, 0], meshes = new Map();
  const names = S.people.map((p) => { const k = `${p.body}|${p.outfit}|${p.pose === 'stand' ? 'walk' : p.pose}`; return ['near|' + k, 'mid|' + k, 'far|' + k]; });
  let made = 0;
  const meshOf = (key) => {   // a full figure takes some milliseconds to make: at most one a frame, the lighter one stands in
    let m = meshes.get(key); if (m) return m; const [lod, b, o, p] = key.split('|');
    if (lod !== 'far' && made > 0) return null; made++;
    m = new Mesh(instanced(geometryFor(b, o, p, lod), CAP[lod]), mats[lod]); m.name = key; m.frustumCulled = false; m.receiveShadow = true; m.userData = { n: 0, cap: CAP[lod] }; G.add(m); meshes.set(key, m); return m;
  };
  const shade = new Mesh(instanced(shadeGeometry(), MAX), shadowMaterial(U, true)); shade.frustumCulled = false; shade.receiveShadow = true; shade.renderOrder = 1; shade.name = 'shade'; G.add(shade);
  const eye = new Vector3(); let on = false, frame = 0, last = 0;

  function gather(t) {
    let n = 0; const D = S.D, r2 = HID * HID;
    for (const g of S.groups) {
      pathAt(v, D, S.at(g.mid), t); if (Math.hypot(v[0] - eye.x, v[1] - eye.z) > HID + g.r) continue;
      for (const i of g.ids) { const o = S.at(i); pathAt(v, D, o, t); if ((v[0] - eye.x) ** 2 + (v[1] - eye.z) ** 2 > r2 || n >= MAX) continue; id[n] = i; px[n] = v[0]; pz[n] = v[1]; free[n] = D[o + 23] > 0.5 ? 0 : 1; if (used[i] !== frame - 1) { off[i * 2] = off[i * 2 + 1] = 0; full[i] = 0; } used[i] = frame; n++; }
    }
    return n;
  }
  // one round of minding each other: the wanted places are pushed apart, near the eye most of all, none at the edge
  function mind(n, dt) {
    const back = Math.exp(-dt * 0.8), most = 1.1 * dt, C = (CN / (2 * HID + 2)), cell = (a, c) => Math.min(CN - 1, Math.max(0, Math.floor((a - c + HID + 1) * C)));
    grid.fill(-1);
    for (let k = 0; k < n; k++) { const i = id[k]; off[i * 2] *= back; off[i * 2 + 1] *= back; qx[k] = px[k] + off[i * 2]; qz[k] = pz[k] + off[i * 2 + 1]; const c = cell(qz[k], eye.z) * CN + cell(qx[k], eye.x); link[k] = grid[c]; grid[c] = k; }
    for (let k = 0; k < n; k++) {
      if (!free[k]) continue; const i = id[k], cx = cell(qx[k], eye.x), cz = cell(qz[k], eye.z); let mx = 0, mz = 0;
      for (let a = Math.max(0, cz - 1); a <= Math.min(CN - 1, cz + 1); a++) for (let b = Math.max(0, cx - 1); b <= Math.min(CN - 1, cx + 1); b++) for (let j = grid[a * CN + b]; j >= 0; j = link[j]) {
        if (j === k) continue; const dx = qx[k] - qx[j], dz = qz[k] - qz[j], d = Math.hypot(dx, dz); if (d >= GAP) continue;
        const w = ((GAP - d) * (free[j] ? 0.5 : 1)) / Math.max(d, 0.02); mx += dx * w; mz += dz * w;
      }
      let s = Math.hypot(mx, mz); if (s > most) { mx *= most / s; mz *= most / s; }
      let x = qx[k] + mx, z = qz[k] + mz; const ex = x - eye.x, ez = z - eye.z, d = Math.hypot(ex, ez);
      if (d < EYE && eye.y < 2.6) { const p = Math.min(EYE - d, d < 0.62 ? 9 : 3 * dt) / Math.max(d, 0.02); x += ex * p; z += ez * p; }
      const far = Math.hypot(px[k] - eye.x, pz[k] - eye.z), w = 1 - Math.min(1, Math.max(0, (far - 9) / (HID - 9.2)));
      s = Math.hypot(x - px[k], z - pz[k]); const lim = 1.3 * w, c = s > lim ? lim / Math.max(s, 1e-4) : 1;
      off[i * 2] = (x - px[k]) * c; off[i * 2 + 1] = (z - pz[k]) * c;
    }
  }
  function draw(n) {
    for (const m of meshes.values()) m.userData.n = 0;
    const sa = shade.geometry.attributes.aI.array; let sn = 0; made = 0;
    for (let k = 0; k < n; k++) {
      const i = id[k], ox = off[i * 2], oz = off[i * 2 + 1], x = px[k] + ox, z = pz[k] + oz, d = Math.hypot(x - eye.x, z - eye.z, eye.y - 1);
      if (!free[k] && eye.y < 2.6 && Math.hypot(x - eye.x, z - eye.z) < 0.62) continue;   // the visitor stands where a still person stood
      if (!S.inView(x, z, 0.3)) continue;
      full[i] = d < FULL + (full[i] > 1 ? 0.4 : 0) ? 2 : d < HALF + (full[i] ? 0.6 : 0) ? 1 : 0;
      let m = null; for (let q = 2 - full[i]; q < 3; q++) { m = meshOf(names[i][q]); if (m && m.userData.n < m.userData.cap) break; }
      if (m.userData.n < m.userData.cap) { const a = m.geometry.attributes.aI.array, o = m.userData.n++ * 3; a[o] = i; a[o + 1] = ox; a[o + 2] = oz; }
      const o = sn++ * 3; sa[o] = i; sa[o + 1] = ox; sa[o + 2] = oz;
    }
    const put = (m, c) => { m.geometry.instanceCount = c; m.visible = c > 0; if (c) { const a = m.geometry.attributes.aI; a.clearUpdateRanges(); a.addUpdateRange(0, c * 3); a.needsUpdate = true; } };
    for (const m of meshes.values()) put(m, m.userData.n);
    put(shade, sn);
  }
  G.userData = {
    radius, crowd: { people: S.people, applyColors() {}, setFill() {} },   // their light is the far crowd's (crowd/material.js)
    // camLocal: the eye in the site's local frame; returns whether these people are on
    update(t, dt, camLocal) {
      const want = camLocal.y < 8 && camLocal.y > -1 && hullR(camLocal.x, camLocal.z) < 62;
      if (!want) { on = G.visible = false; return false; }
      const jump = !on || eye.distanceToSquared(camLocal) > 9; eye.copy(camLocal); on = G.visible = true; frame++;
      U.uTime.value = t; U.uCam.value.set(eye.x, eye.z);
      const n = last = gather(t);
      if (jump) for (let k = 0; k < 14; k++) mind(n, 0.12); else mind(n, Math.min(dt, 0.1));
      draw(n); return true;
    },
    // for checks: the nearest anyone stands to the eye, and how many pairs stand closer than 0.3 m
    check() { let eyeGap = 1e9, close = 0; for (let k = 0; k < last; k++) { const i = id[k], x = px[k] + off[i * 2], z = pz[k] + off[i * 2 + 1]; const e = Math.hypot(x - eye.x, z - eye.z); if (free[k] || e > 0.62) eyeGap = Math.min(eyeGap, e); for (let j = 0; j < k; j++) { const h = id[j]; if (Math.hypot(px[j] + off[h * 2] - x, pz[j] + off[h * 2 + 1] - z) < 0.3) close++; } } return { people: last, eyeGap, close }; },
    stats() { let tris = 0, people = 0, near = 0; if (on) for (const [k, m] of meshes) { const c = m.geometry.instanceCount * m.visible; people += c; if (k.startsWith('near')) near += c; tris += (m.geometry.index.count / 3) * c; } return { tris, people, near }; },
  };
  return G;
}
