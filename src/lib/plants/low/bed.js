// Draws thousands of low plants of any kinds together: one table of all their bodies, one mesh for each power of two of bodies drawn, filled afresh when the
// eye moves. The shader decides how many bodies each plant shows (glsl.js); here only the mesh that holds enough of them is chosen.
import { Box3, BufferAttribute, BufferGeometry, Color, DataTexture, DoubleSide, FloatType, Frustum, Group, InstancedBufferAttribute, InstancedMesh, Matrix3, Matrix4, Mesh, MeshBasicMaterial, MeshDepthMaterial, MeshLambertMaterial, PlaneGeometry, Quaternion, RGBADepthPacking, RGBAFormat, RGBAIntegerFormat, Sphere, UnsignedIntType, Vector3 } from 'three';
import { rng } from '../../../tex.js';
import { HEAD, TAP } from '../stage.js';
import { VHEAD, VBODY, LIGHT, FHEAD, COLOUR, LAMP } from './glsl.js';

const MAXT = 10, COLS = 4 + MAXT * 4, HAIR = 2 * Math.tan(22.5 * Math.PI / 180) / 1600;   // (one point of a picture 1600 high seen under 45 degrees)
const col = new Color(), lin = (v) => (Array.isArray(v) ? v : col.set(v).toArray());
let strips = new Map();
// n bodies as one mesh: fine: strips of 21 points; plain: 4 points
function strip(n, fine) {
  const key = `${n}-${fine}`; if (strips.has(key)) return strips.get(key); const S = 6, vpe = fine ? (S + 1) * 3 : 4, P = new Int8Array(n * vpe * 4), I = new Uint32Array(n * (fine ? S * 12 : 6)); let k = 0;
  for (let e = 0; e < n; e++) { const b = e * vpe; if (!fine) { I.set([b, b + 1, b + 2, b + 2, b + 1, b + 3], k); k += 6; continue; }
    for (let j = 0; j <= S; j++) for (let i = 0; i < 3; i++) { const o = (b + j * 3 + i) * 4; P[o] = (i - 1) * 127; P[o + 1] = Math.round(j / S * 127); }
    for (let j = 0; j < S; j++) for (let i = 0; i < 2; i++) { const a = b + j * 3 + i; I.set([a, a + 1, a + 3, a + 3, a + 1, a + 4], k); k += 6; } }
  const g = { p: new BufferAttribute(P, 4, true), i: new BufferAttribute(I, 1) }; strips.set(key, g); return g;
}
const p = new Vector3(), q = new Quaternion(), q2 = new Quaternion(), sc = new Vector3(), UP = new Vector3(0, 1, 0), sph = new Sphere(), F = new Frustum(), pm = new Matrix4(), inv = new Matrix4(), n3 = new Matrix3();

export class Bed {
  // kinds: [{ body (pack()'s answer), look: { d0, fall, least, inner, mid, wind, flutter, foot }, types, over (this season's changes) }], plants: [{ kind (index), x, y, z, s, rot, sx, sz, tone, sink }]
  constructor(S, kinds, plants, { shade = 40, cast = true, feet = true, seed = 1, floor = 0 } = {}) {
    this.S = S; this.kinds = kinds; this.group = new Group(); this.group.name = 'low-plants'; this.R = shade; this.cast = cast; this.last = new Matrix4().makeScale(0, 0, 0); this.sets = []; this.shades = [];
    let n = 0; for (const k of kinds) { k.at = n; n += k.body.count; } const H = Math.max(1, Math.ceil(n * 2 / 2048)), D = new Uint32Array(2048 * H * 4); for (const k of kinds) D.set(k.body.data, k.at * 8);
    this.table = new DataTexture(D, 2048, H, RGBAIntegerFormat, UnsignedIntType); this.table.internalFormat = 'RGBA32UI'; this.table.needsUpdate = true;
    this.lookData = new Float32Array(COLS * kinds.length * 4); this.look = new DataTexture(this.lookData, COLS, kinds.length, RGBAFormat, FloatType);
    this.U = { uBody: { value: this.table }, uLook: { value: this.look }, uEye: { value: new Vector3(0, 0, 1e4) }, uSunAt: { value: new Vector3(0.5, 0.7, 0.5).normalize() }, uPix: { value: 1 }, uHair: { value: HAIR }, uCast: { value: cast ? 1 : 0 }, uFootY: { value: floor }, uShadow: { value: new Vector3(1e9, 0, shade) } }; this.looks();
    this.box = new Box3(); for (const k of kinds) this.box.expandByPoint(p.fromArray(k.body.lo)).expandByPoint(p.fromArray(k.body.hi));
    const r = rng(seed); this.mine = plants.map((t) => {
      const K = kinds[t.kind], s = t.s ?? 1, rnd = r(); q.setFromAxisAngle(UP, t.rot ?? r() * 6.2832); if (!t.straight) q.multiply(q2.setFromAxisAngle(p.set(r() - 0.5, 0, r() - 0.5).normalize(), r() * 0.07));
      const h = K.body.h * s, w = Math.max(0.05, K.body.r * s); return { K, h, w, x: t.x, y: t.y || 0, z: t.z, cy: (t.y || 0) + h * 0.5, R: Math.hypot(h * 0.55, w * 1.15), s, m: new Matrix4().compose(p.set(t.x, (t.y || 0) - (t.sink || 0), t.z), q, sc.set(s, s, s)).toArray(), a: [K.at, K.body.count, t.kind, rnd], b: [t.sx || 0, t.sz || 0, t.tone ?? 0.86 + r() * 0.28, 0], d: 0 };
    });
    const top = Math.ceil(Math.log2(Math.max(64, ...kinds.map((k) => k.body.count)))), total = this.mine.length; this.top = top; this.low = 6;
    const many = (L) => (L >= 13 ? 48 : L >= 12 ? 90 : L >= 11 ? 220 : L >= 10 ? 500 : L >= 9 ? 1500 : 1e9);
    const mat = this.material(4), fine = this.material(21);
    for (let L = this.low; L <= top; L++) this.sets.push({ L, fine: false, mesh: this.mesh(2 ** L, false, Math.min(total, many(L)), mat, false) });
    this.fines = []; for (let L = this.low; L <= top; L++) this.fines.push({ L, fine: true, mesh: this.mesh(2 ** L, true, Math.min(total, 40), fine, false) });
    if (cast) { const dm = this.depth(); for (const L of [7, 9, 11, 13].filter((l) => l < top + 2)) { const m = this.mesh(2 ** L, false, Math.min(total, L > 10 ? 160 : 1200), mat, true); m.customDepthMaterial = dm; m.onBeforeShadow = () => { m.count = m.userData.n; }; m.onAfterShadow = () => { m.count = 0; }; this.shades.push({ L, mesh: m }); } }
    if (feet && total) this.feet(total);
  }
  looks() {
    const D = this.lookData; D.fill(0); this.kinds.forEach((k, row) => { const o = row * COLS * 4, l = k.look, put = (i, v) => D.set(v, o + i * 4); put(0, [l.d0, l.fall ?? 1.3, l.least ?? 40, k.body.h]); put(1, [k.body.r * 0.8, HAIR, l.mid ?? 0.3, l.high ? 1 : 0]); put(2, [l.wind ?? 1, l.flutter ?? 1, l.foot ?? 4, 0]);
      Object.entries(k.types).forEach(([name, t0], i) => { const t = { ...t0, ...(k.over?.[name] || {}) }; put(4 + i * 4, [...lin(t.a), t.show ?? 1]); put(5 + i * 4, [...lin(t.b ?? t.a), t.gloss ?? 0]); const [a, b] = t.shape || (t.stem ? [1, 0] : [0.8, 0.8]), g = t.grow || (t.stem ? [0, 0.35] : [0.45, 0.55]); put(6 + i * 4, [a, b, g[0], g[1]]); put(7 + i * 4, [t.stem ? 1 : t.petal ? -1 : t.ring ? -2 : 0, t.through ?? 0.5, t.fold ?? 0.3, t.grain ?? (t.stem ? 0.5 : 0.6)]); }); }); this.look.needsUpdate = true;
  }
  mesh(n, fine, room, mat, shade) {
    const g = new BufferGeometry(), s = strip(n, fine); g.setAttribute('position', s.p); g.setAttribute('normal', s.p); /* (else three shades flat) */ g.setIndex(s.i); for (const k of ['iA', 'iB']) g.setAttribute(k, new InstancedBufferAttribute(new Float32Array(room * 4), 4)); g.boundingBox = this.box; g.boundingSphere = this.box.getBoundingSphere(new Sphere()); const m = new InstancedMesh(g, mat, room); m.count = 0; m.frustumCulled = false; m.castShadow = shade; m.receiveShadow = true; m.userData.noCollide = true; m.userData.n = 0; m.userData.room = room; m.raycast = () => {}; this.group.add(m); return m;
  }
  material(vpe) {
    const m = new MeshLambertMaterial({ side: DoubleSide }), S = this.S, U = this.U; m.defines = { VPE: vpe }; m.userData.noSnow = true; m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, S.U, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', VHEAD).replace('#include <beginnormal_vertex>', `${VBODY}\nvec3 objectNormal = bNor;`).replace('#include <begin_vertex>', 'vec3 transformed = bPos;').replace('#include <project_vertex>', '#include <project_vertex>\nif (bGone) gl_Position = vec4(0.0, 0.0, 2.0, 1.0);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `${FHEAD}${HEAD}uniform float uFootY;`).replace('#include <color_fragment>', COLOUR).replace('#include <shadowmap_pars_fragment>', TAP).replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;').replace('#include <lights_lambert_pars_fragment>', LIGHT).replace('#include <emissivemap_fragment>', LAMP);
    }; m.customProgramCacheKey = () => `low-plants-${vpe}`; return m;
  }
  depth() {
    const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide }), S = this.S, U = this.U; m.defines = { VPE: 4, SHADE: 1 }; m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, S.U, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', VHEAD).replace('#include <begin_vertex>', `${VBODY}\nvec3 transformed = bPos;`).replace('#include <project_vertex>', '#include <project_vertex>\nif (bGone) gl_Position = vec4(0.0, 0.0, 2.0, 1.0);'); }; m.customProgramCacheKey = () => 'low-plants-depth'; return m;
  }
  // the ground darkens under a plant, and where the shadow map does not reach its shadow lies beside it
  feet(n) {
    const g = new PlaneGeometry(2, 2).rotateX(-Math.PI / 2); g.setAttribute('iF', new InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('iG', new InstancedBufferAttribute(new Float32Array(n * 4), 4)); const U = this.U, S = this.S, m = new MeshBasicMaterial({ color: 0x000000, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, S.U, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 iF, iG; uniform vec3 uSunAt, uShadow; uniform float uCast; varying vec2 vQ; varying vec4 vF; varying vec2 vRun;`).replace('#include <begin_vertex>', `
        // iF: x, y, z, radius | iG: slope x, z, height, thickness of the shade
        float mapped = uCast * (1.0 - smoothstep(uShadow.z * 0.7, uShadow.z, distance(iF.xz, uShadow.xy))); vec2 run = uSunAt.y > 0.05 ? -uSunAt.xz / max(0.22, uSunAt.y) * iG.z * 0.8 : vec2(0.0); float len = length(run); vec2 al = len > 1e-3 ? run / len : vec2(1.0, 0.0);
        float grow = 1.25 * iF.w; vec2 o = al * (position.x > 0.0 ? grow + len : -grow) + vec2(-al.y, al.x) * position.z * grow; vQ = vec2(dot(o, al), dot(o, vec2(-al.y, al.x))) / iF.w; vRun = vec2(len / iF.w, 1.0 - mapped); vF = vec4(iG.w, iF.xz + o, 0.0);
        vec3 transformed = vec3(iF.x + o.x, iF.y + dot(iG.xy, o) + 0.012, iF.z + o.y);`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vQ; varying vec4 vF; varying vec2 vRun; uniform sampler2D uNoise; uniform float uNight;`).replace('#include <color_fragment>', `#include <color_fragment>
        { float n = texture2D(uNoise, vF.yz * 0.9 / 1.0).r - 0.5, r = length(vQ), foot = smoothstep(0.95, 0.0, r + n * 0.6) * 0.42; float t = clamp(vQ.x / max(vRun.x, 0.01), 0.0, 1.0); float e = length(vec2(vQ.x - t * vRun.x, vQ.y)) / mix(0.55, 0.95, t);
          float sun = smoothstep(1.1, 0.45, e + n * 0.9) * 0.62 * vRun.y * (1.0 - 0.8 * uNight); diffuseColor.a = (1.0 - (1.0 - foot) * (1.0 - sun)) * vF.x; }`); }; m.customProgramCacheKey = () => 'low-plants-feet';
    const im = new InstancedMesh(g, m, n); im.count = 0; im.frustumCulled = false; im.renderOrder = -2; im.userData.noCollide = true; im.raycast = () => {}; const I = new Matrix4(); for (let i = 0; i < n; i++) im.setMatrixAt(i, I); this.foot = im; this.group.add(im);
  }
  bodies(t, d) { const l = t.K.look, c = t.K.body.count, far = Math.max(0.05, d - t.K.body.r * 0.8 * t.s), dn = far * this.U.uPix.value / (l.d0 * t.s); return Math.min(c, Math.max(Math.min(c, l.least ?? 40), c * Math.pow(Math.min(1, 1 / dn), l.fall ?? 1.3))); }
  static put(m, k, t, room) { m.instanceMatrix.array.set(t.m, k * 16); m.geometry.attributes.iA.array.set(t.a, k * 4); const b = m.geometry.attributes.iB.array; b.set(t.b, k * 4); b[k * 4 + 3] = room; }
  static sent(m, n) { for (const a of [m.instanceMatrix, m.geometry.attributes.iA, m.geometry.attributes.iB]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } }
  update(camera, high = 1600) {
    camera.updateMatrixWorld(); const e = camera.matrixWorld.elements, U = this.U; this.group.updateWorldMatrix(true, false); inv.copy(this.group.matrixWorld).invert(); U.uEye.value.set(e[12], e[13], e[14]).applyMatrix4(inv); if (this.S.sunDir) U.uSunAt.value.copy(this.S.sunDir).applyMatrix3(n3.setFromMatrix4(inv)).normalize();
    U.uHair.value = 2 * Math.tan(camera.fov * Math.PI / 360) / high; U.uPix.value = Math.pow(U.uHair.value / HAIR, 0.75) * (this.S.phone ? 1.3 : 1); let far = 0; for (let i = 0; i < 12; i++) far = Math.max(far, Math.abs(e[i] - this.last.elements[i])); const mv = Math.hypot(e[12] - this.last.elements[12], e[13] - this.last.elements[13], e[14] - this.last.elements[14]); if (far < 0.03 && mv < 0.12 && camera.fov === this.fov && camera.aspect === this.aspect && !this.dirty) return; this.last.copy(camera.matrixWorld); this.fov = camera.fov; this.aspect = camera.aspect; this.dirty = false;
    F.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert()).multiply(this.group.matrixWorld)); const E = U.uEye.value, seen = []; let nf = 0; const fa = this.foot?.geometry.attributes;
    for (const t of this.mine) { const d = Math.hypot(t.x - E.x, t.cy - E.y, t.z - E.z); sph.center.set(t.x, t.cy, t.z); sph.radius = t.R + 0.4 + d * 0.03; if (!F.intersectsSphere(sph)) continue; t.d = d; seen.push(t); }
    seen.sort((a, b) => a.d - b.d); const all = [...this.sets, ...this.fines]; for (const s of all) s.n = 0;
    for (const t of seen) {
      if (this.foot && !t.K.look.nofoot) { fa.iF.array.set([t.x, t.y, t.z, t.w * (t.K.look.wide ?? 0.75)], nf * 4); fa.iG.array.set([t.b[0], t.b[1], t.h, t.K.look.shade ?? 0.8], nf * 4); nf++; }
      const K = this.bodies(t, t.d) * 1.12, near = Math.max(0, t.d - t.K.body.r * t.s) * U.uPix.value < (t.K.look.fine ?? 3) * t.s; let L = Math.max(0, Math.min(this.top, Math.ceil(Math.log2(K))) - this.low);
      let s = near && this.fines[L].n < this.fines[L].mesh.userData.room ? this.fines[L] : null; while (!s) { if (this.sets[L].n < this.sets[L].mesh.userData.room || L === 0) s = this.sets[L]; else L--; } Bed.put(s.mesh, s.n++, t, 2 ** s.L);
    }
    for (const s of all) { s.mesh.count = s.n; if (s.n) Bed.sent(s.mesh, s.n); } if (this.foot) { this.foot.count = nf; for (const a of [fa.iF, fa.iG]) { a.clearUpdateRanges(); a.addUpdateRange(0, nf * 4); a.needsUpdate = true; } }
  }
  shadows(x, z, R = this.R) {
    this.U.uShadow.value.set(x, z, R); if (!this.cast) return; const near = []; for (const t of this.mine) { const d = Math.hypot(t.x - x, t.z - z); if (d < R + t.w) near.push([d, t]); } near.sort((a, b) => a[0] - b[0]); for (const s of this.shades) s.n = 0;
    const E = this.U.uEye.value; for (const [, t] of near) { const K = Math.min(this.bodies(t, Math.hypot(t.x - E.x, t.cy - E.y, t.z - E.z)) * 1.3, Math.max(60, t.K.body.count * 0.4)); let i = this.shades.findIndex((s) => 2 ** s.L >= K); if (i < 0) i = this.shades.length - 1; while (i > 0 && this.shades[i].n >= this.shades[i].mesh.userData.room) i--; const s = this.shades[i]; if (s.n < s.mesh.userData.room) Bed.put(s.mesh, s.n++, t, 2 ** s.L); }
    for (const s of this.shades) { s.mesh.userData.n = s.n; if (s.n) Bed.sent(s.mesh, s.n); }
  }
  dispose() { this.table.dispose(); this.look.dispose(); this.group.traverse((o) => { if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); }
}
