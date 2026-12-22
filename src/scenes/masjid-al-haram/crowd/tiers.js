// A crowd drawn cheaply at every distance. All its people live in one data texture (material.js reads it); the crowd is
// cut into small groups that keep together (a few metres of a lane, a cluster of people praying). Each frame only the
// groups are looked at: those outside the picture are left out, the others go to the level their distance asks for:
// the shared library's simplest figure to `D[0]` metres, then our three low cuts (figures.js). Only the people's
// numbers are written again, and only when some group has changed its level or come into view.
import { Mesh, InstancedBufferGeometry, InstancedBufferAttribute, DataTexture, RGBAFormat, FloatType, Group, Object3D, Matrix4, Frustum, Vector2, Vector3, Vector4, Sphere, BufferGeometry, Float32BufferAttribute, MeshBasicMaterial } from 'three';
import { geometryFor } from '../../../lib/people.js';
import { BODIES } from '../../../lib/people/body.js';
import { skeleton } from '../../../lib/people/pose.js';
import { lowFigure, STYLE } from './figures.js';
import { personMaterial, lowMaterial, shadowMaterial, FLOATS, PER_ROW } from './material.js';
import { pathAt } from './paths.js';
import { standing } from './standing.js';
import { strideAmp, strideRate } from '../../../lib/people/gait.js';
import { STANDING } from './poses.js';

const LEGS = new Map();
const legOf = (body, pose) => { const k = body + pose; if (!LEGS.has(k)) { const s = skeleton(BODIES[body], pose, {}); LEGS.set(k, (s.hip[1].y + s.hip[-1].y) / 2); } return LEGS.get(k); };
const LEVELS = [20, 42, 74];   // metres: the library's figure, cut 2, cut 1; cut 0 beyond

// instanced copy of a figure: only its number and a step aside per person
export function instanced(geo, cap, size = 3) {
  const g = new InstancedBufferGeometry(); g.index = geo.index;
  for (const k of ['position', 'normal', 'aSlot', 'aFeat', 'aSwing']) if (geo.attributes[k]) g.setAttribute(k, geo.attributes[k]);
  const at = new InstancedBufferAttribute(new Float32Array(cap * size), size); at.setUsage(35048); g.setAttribute('aI', at);
  g.instanceCount = 0; g.boundingSphere = new Sphere(new Vector3(), 1e6); return g;
}
export function shadeGeometry() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 0, 1, 1, 0, 1], 3)); g.setAttribute('normal', new Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 2, 1, 1, 2, 3]); return g; }

// people: [{ body, outfit, pose, scale, wide, c: [8], p1: [4], path: [4], sway: [4], ao, group }]
// levels: other distances for a small set that is only ever seen from afar; wall: [half x, half z, height] of a block at the
// origin (the Kaaba): groups wholly behind it are not drawn
// close: a small set people walk among: its nearest level takes the library's middle figures, with fine folds
export function crowdSet(M, people, { levels = LEVELS, wall = null, close = false } = {}) {
  const n = people.length, H = Math.max(1, Math.ceil(n / PER_ROW)), W = PER_ROW * 7, D = new Float32Array(W * H * 4);
  const G = new Group(); G.name = 'pilgrims';
  const tex = new DataTexture(D, W, H, RGBAFormat, FloatType); tex.needsUpdate = true;
  const U = { uTime: { value: 0 }, uLamp: M.U?.uLamp ?? { value: 0 }, uHide: { value: 0 }, uCam: { value: new Vector2(1e5, 0) }, uLodD: { value: 0 }, uHid: { value: 0 }, uPD: { value: tex }, uSun: { value: new Vector4(0, 1, 0, 0) } };
  const at = (i) => i * FLOATS;   // a row holds whole people, so the array is dense
  const groups = new Map();
  people.forEach((p, i) => {
    const o = at(i), L = legOf(p.body, p.pose), A = p.speed ? strideAmp(p.speed, L) : 0, rate = strideRate(p.speed, L, A, p.scale);
    D.set(p.c, o); D.set([p.phase ?? 0, rate, A, STANDING.has(p.pose) || p.pose === 'ruku' ? L : 0.3], o + 8); D.set(p.p1, o + 12); D.set(p.path, o + 16); D.set(p.sway || [0, 0, 0, 1], o + 20); D.set([p.scale, p.ao ?? 0, /^(walk|stand)$/.test(p.pose) ? p.hands ?? 0 : p.pose === 'prayStand' && p.hands !== -1 ? 4 : 0, p.wide], o + 24);
    const k = p.group ?? 's' + Math.floor(p.path[0] / 9) + ',' + Math.floor(p.path[1] / 9); let g = groups.get(k); if (!g) groups.set(k, g = { ids: [] }); g.ids.push(i);
  });
  const stand = standing(D, tex, { n, F: FLOATS, per: PER_ROW, rows: H, moving: people.some((p) => p.speed) }); U.uPlace = stand.place; let gl = null, told = -1;
  // ---- groups: a middle person to follow and how far the others stand from them
  const v = [0, 0], w = [0, 0], list = [...groups.values()];
  for (const g of list) {
    let mx = 0, mz = 0; for (const i of g.ids) { pathAt(v, D, at(i), 0); mx += v[0]; mz += v[1]; } mx /= g.ids.length; mz /= g.ids.length;
    let best = 1e9; for (const i of g.ids) { pathAt(v, D, at(i), 0); const d = Math.hypot(v[0] - mx, v[1] - mz); if (d < best) { best = d; g.mid = i; } }
    g.r = 0; for (const T of D[at(g.ids[0]) + 23] > 0.5 ? [0] : [0, 40, 80, 120]) { pathAt(w, D, at(g.mid), T); for (const i of g.ids) { pathAt(v, D, at(i), T); g.r = Math.max(g.r, Math.hypot(v[0] - w[0], v[1] - w[1])); } }
    g.r += 1; g.level = -1; g.x = 0; g.z = 0;
  }
  // ---- one mesh per cut and level, made when first needed
  const mats = [personMaterial(U, false, close ? 1 : 0), lowMaterial(U), lowMaterial(U, true)], meshes = new Map(), figures = new Group(); figures.name = 'figures';
  const seated = (p) => (STANDING.has(p) ? (p.startsWith('haram') ? p : 'walk') : p);
  const keyOf = people.map((p) => {
    const s = STYLE[p.outfit], pose = seated(p.pose), f = /woman/.test(p.body), still = pose !== 'walk', st = still ? (s === 'abaya' ? 'abaya' : s === 'coat' ? 'abaya' : 'covered') : s, b = f ? 'woman' : 'man', far1 = st === 'cloak' ? 'robe' : st === 'coat' ? 'abaya' : st;
    const far = pose.startsWith('haram') ? 'walk' : pose;
    return [`t|${p.body}|${p.outfit}|${p.pose === 'walk' || p.pose === 'stand' ? 'walk' : p.pose}`, `2|${b}|${st}|${pose}`, `1|${b}|${far1}|${pose}`, `0|${f ? 'woman' : 'man'}|${st === 'ihram' ? 'ihram' : st === 'abaya' || st === 'coat' ? 'abaya' : 'covered'}|${far}`];
  });
  const caps = new Map(); for (const K of keyOf) for (const k of K) caps.set(k, (caps.get(k) || 0) + 1);
  const meshOf = (k) => {
    let m = meshes.get(k); if (m) return m;
    const [q, b, s, p] = k.split('|'), g = instanced(q === 't' ? geometryFor(b, s, p, close ? 'mid' : 'tiny') : lowFigure(b, s, p, +q), caps.get(k), 1);
    m = new Mesh(g, mats[q === 't' ? 0 : +q === 2 ? 1 : 2]); m.name = k; m.frustumCulled = false; m.receiveShadow = true; m.userData.n = 0; m.userData.a = g.attributes.aI; figures.add(m); meshes.set(k, m); return m;
  };
  // people's shade on the floor, for everyone in view
  const shade = new Mesh(instanced(shadeGeometry(), Math.max(1, n), 1), shadowMaterial(U, false)); shade.name = 'shade'; shade.frustumCulled = false; shade.receiveShadow = true; shade.renderOrder = 1;
  // the eye's probe (children[1]: the scene reads its camera there) and `near`, a switch other files hold (children[length - 2])
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(new Float32Array(9), 3));
  const probe = new Mesh(pg, new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); probe.frustumCulled = false; probe.name = 'eye'; probe.renderOrder = -1000;
  const near = new Object3D(); near.name = 'near';
  G.add(shade, probe, near, figures);
  const m4 = new Matrix4(), fr = new Frustum(), eye = new Vector3(), ball = new Sphere(), d3 = new Vector3(), q3 = new Vector3(); let seen = false, sun = null, tick = 0; let lastHid = -1; const was = new Matrix4(), m4s = new Matrix4();
  shade.onBeforeRender = (r, scene, cam) => {
    m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(G.matrixWorld); fr.setFromProjectionMatrix(m4); m4s.copy(m4);
    eye.setFromMatrixPosition(cam.matrixWorld); G.worldToLocal(eye); seen = true;
    if (!sun) scene.traverse((o) => { if (o.isDirectionalLight && o.castShadow) sun = o; });
    if (sun) { d3.setFromMatrixPosition(sun.matrixWorld).sub(q3.setFromMatrixPosition(sun.target.matrixWorld)).transformDirection(m4.copy(G.matrixWorld).invert()); U.uSun.value.set(d3.x, d3.y, d3.z, (1 - U.uLamp.value) * Math.min(1, sun.intensity / 1.5) * Math.min(1, Math.max(0, d3.y * 8))); }
  };
  // the first picture asks for the people's places as it is drawn; from then on update() has them ready before it
  Object.defineProperty(probe, 'onBeforeRender', { get: () => hook, set(f) { user = f; } }); let user = null; const hook = (r, s, c, ...a) => { gl = r; if (told !== U.uTime.value) stand.draw(r, told = U.uTime.value); user?.(r, s, c, ...a); };
  const inView = (x, z, r) => { if (!seen) return true; ball.center.set(x, 0.9, z); ball.radius = r + 1.4 + 0.05 * Math.hypot(x - eye.x, z - eye.z); return fr.intersectsSphere(ball); };
  // what the wall hides: seen from above, a group between the two lines from the eye past the wall's outermost corners, beyond
  // them, and with the line to its heads still under the wall's top there
  const hid = { on: false, a: 0, w: 0, d: 0 };
  const lookWall = () => {
    hid.on = false; if (!wall || !seen) return; const [hx, hz] = wall, ex = eye.x, ez = eye.z; if (Math.abs(ex) < hx + 1 && Math.abs(ez) < hz + 1) return;
    const a = Math.atan2(-ez, -ex); let lo = 9, hi = -9, dl = 0, dh = 0;
    for (const x of [-hx, hx]) for (const z of [-hz, hz]) { let b = Math.atan2(z - ez, x - ex) - a; b -= Math.round(b / 6.2831853) * 6.2831853; const d = Math.hypot(x - ex, z - ez); if (b < lo) { lo = b; dl = d; } if (b > hi) { hi = b; dh = d; } }
    hid.on = true; hid.a = a + (lo + hi) / 2; hid.w = (hi - lo) / 2; hid.d = Math.min(dl, dh); hid.f = Math.max(dl, dh);
  };
  const behind = (x, z, r) => {
    if (!hid.on) return false; const dx = x - eye.x, dz = z - eye.z, D = Math.hypot(dx, dz); if (D < hid.f + r + 6) return false;
    let b = Math.atan2(dz, dx) - hid.a; b -= Math.round(b / 6.2831853) * 6.2831853;
    return Math.abs(b) + Math.asin(Math.min(1, r / D)) < hid.w && eye.y + (2 - eye.y) * (hid.d / (D + r)) < wall[2] && eye.y + (2 - eye.y) * (hid.d / (D - r)) < wall[2];
  };
  const S = {
    group: G, U, D, people, groups: list, at, inView, eye, near, figures, shade, mats, count: n,
    places(r) { stand.draw(r, U.uTime.value); },
    update(t) {
      U.uTime.value = t; if (gl && told !== t) stand.draw(gl, told = t); U.uHid.value = Math.max(U.uHide.value, near.visible ? 0 : U.uLodD.value);
      // the picture stands still: look again a few times a second; the margins in inView hide the wait
      if (seen && was.equals(m4s) && lastHid === U.uHid.value && ++tick % 12) return; was.copy(m4s); lastHid = U.uHid.value;
      const cx = U.uCam.value.x, cz = U.uCam.value.y, ey = seen ? eye.y : 25, low = 1.6 - 0.6 * Math.min(1, Math.max(0, (ey - 3) / 6)); let changed = false; lookWall();   // an eye in the crowd sees only heads further off
      for (const g of list) {
        pathAt(v, D, at(g.mid), t); g.x = v[0]; g.z = v[1];
        const d = Math.hypot(v[0] - cx, v[1] - cz); let L = 9;
        if (d + g.r > U.uHid.value && inView(v[0], v[1], g.r) && !behind(v[0], v[1], g.r)) { const e = Math.hypot(d, ey) * low - Math.min(g.r, 3) * 0.5; L = 0; while (L < 3 && e > levels[L] + (g.level <= L ? 1 : -1)) L++; }
        if (L !== g.level) { g.level = L; changed = true; }
      }
      if (!changed) return;
      for (const m of meshes.values()) m.userData.n = 0;
      const sa = shade.geometry.attributes.aI; let sn = 0;
      for (const g of list) if (g.level < 9) for (const i of g.ids) { const m = meshOf(keyOf[i][g.level]); m.userData.a.array[m.userData.n++] = i; sa.array[sn++] = i; }
      const put = (m, a, c) => { m.geometry.instanceCount = c; m.visible = c > 0; if (c) { a.clearUpdateRanges(); a.addUpdateRange(0, c); a.needsUpdate = true; } };
      for (const m of meshes.values()) put(m, m.userData.a, m.userData.n);
      put(shade, sa, sn); shade.visible = true;
    },
    stats() { const o = {}; let tris = 0; for (const [k, m] of meshes) if (m.visible) { const c = m.geometry.instanceCount, T = (m.geometry.index.count / 3) * c; tris += T; const q = k[0]; (o[q] ||= { people: 0, tris: 0, draws: 0 }); o[q].people += c; o[q].tris += T; o[q].draws++; } return { people: n, groups: list.length, tris: tris + shade.geometry.instanceCount * 2, levels: o }; },
  };
  G.userData.set = S;   // for checks from the console
  return S;
}
