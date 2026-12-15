// Kandovan (کندوان), Osku, East Azerbaijan: the cliff village on a slope of Sahand, where homes are dug into tall
// cones of volcanic tuff (karan). Seen from the classic spot across the valley: at the foot, poplars and willows
// along the stream and the road; above them the flat-roofed houses of brick, rubble stone and mud climbing the slope
// in terraces; above the houses the band of grey-tan cones, packed side by side, fluted by rain, pitted with dark
// cavities and pierced with small doors and windows; above the cones the pale bare ash and the rounded grassy hill.
// By night the village glows sodium-orange from its street lamps and the floodlights at the cones' feet, windows lit
// warm, the hill dark under the moon. All detail is spent on this one view: what falls outside it is not built.
import {
  Vector3, Color, Mesh, PlaneGeometry, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Points, ShaderMaterial,
  AdditiveBlending, PerspectiveCamera, Uint32BufferAttribute, MathUtils, IcosahedronGeometry, InstancedMesh, Object3D,
} from 'three';
import { tuffTextures, wallTextures, windowTextures, groundTextures, glowSprite, CELL, WALL } from './kandovan/textures.js';
import { makeCones, bakeShadows } from './kandovan/cones.js';
import { Geo } from './kandovan/geo.js';
import { trees3d } from './kandovan/trees3d.js';

// ------------------------------------------------------------------ the shape of the place (metres)
// z runs toward the camera; the stream is at z ≈ 60; the village slope rises away from us (s = distance up-slope).
const CAM = { pos: new Vector3(0, 46, 178), look: new Vector3(4, 44, -40), fov: 40 };
const SUN_NDC = [0.56, 0.88];   // the sun (by night the moon) high on the right, over the hill
const wob = (x) => 7 * Math.sin(x * 0.017 + 1.0) + 3.5 * Math.sin(x * 0.043 + 0.3);   // the contours wander
const dwob = (x) => 7 * 0.017 * Math.cos(x * 0.017 + 1.0) + 3.5 * 0.043 * Math.cos(x * 0.043 + 0.3);
const sOf = (x, z) => 60 - z + wob(x);
const zOf = (x, s) => 60 - s + wob(x);
const tilt = (x) => 0.055 * x + 4 * Math.sin(x * 0.011);   // the slope climbs a little toward the right
const smooth01 = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// height along the slope: the stream, the houses, the cone band, the ash, the hill
function profile(s) {
  if (s < 0) { const u = -s; return -0.6 + 0.6 * smooth01(0, 6, u) * 0 + Math.max(0, u - 9) * 0.21 - 0.6 * (1 - smooth01(0, 6, u)); }
  let y = 0.25 * Math.min(s, 10);
  if (s > 10) y += (Math.min(s, 68) - 10) * 0.38;
  if (s > 68) y += (Math.min(s, 135) - 68) * 0.47;
  if (s > 135) y += (Math.min(s, 195) - 135) * 0.27;
  if (s > 195) y += 125 * (1 - Math.exp(-(s - 195) / 160));
  return y;
}

export default {
  id: 'kandovan',
  label: { province: 'آذربایجان شرقی', city: 'اسکو', place: 'کندوان' },
  build(ctx) {
    const { scene, rng, noise2, fbm, renderer } = ctx;
    const t0 = performance.now(), MK = {}; let tl = t0; const mk = (n) => { const t = performance.now(); MK[n] = Math.round(t - tl); tl = t; };
    scene.fog.near = 160; scene.fog.far = 2600;
    ctx.camera.near = 1; ctx.camera.far = 3000; ctx.camera.updateProjectionMatrix();
    const hn = noise2(2101, 256), vn = noise2(2102, 64), cn = noise2(2103, 64);
    const r = rng(2201), R = (a, b) => a + r() * (b - a), pick = (a) => a[Math.floor(r() * a.length)];
    const heightAt = (x, z) => {
      const s = sOf(x, z);
      const rough = (fbm(hn, x * 0.04, z * 0.04, 3) - 0.5) * (s > 0 ? 1.6 : 0.8);
      const ridges = (fbm(hn, x * 0.006 + 7, z * 0.006, 4) - 0.5) * 34 * smooth01(200, 330, s);
      return profile(s) + tilt(x) * smooth01(-30, 5, s) + rough + ridges;
    };

    // the view, a little wider than the widest screen and a phone's tall one
    const viewCams = [new PerspectiveCamera(CAM.fov * 1.12, 2.6, 1, 3000), new PerspectiveCamera(CAM.fov * 1.3 * 1.1, 0.45, 1, 3000)];
    for (const c of viewCams) { c.position.copy(CAM.pos); c.lookAt(CAM.look); c.updateMatrixWorld(); c.updateProjectionMatrix(); }
    const pv = new Vector3();
    const inView = (x, y, z, m = 0.05) => viewCams.some((c) => { pv.set(x, y, z).project(c); return pv.z < 1 && Math.abs(pv.x) < 1 + m && Math.abs(pv.y) < 1 + m; });
    // the sun's direction as the sky draws it; the key light comes from the same side (right, high), from our side
    // of the hill, so the slope that faces us is in sunlight as in the day photos
    const sunCam = new PerspectiveCamera(CAM.fov, 1.6, 1, 3000); sunCam.position.copy(CAM.pos); sunCam.lookAt(CAM.look); sunCam.updateMatrixWorld(); sunCam.updateProjectionMatrix();
    const SUN = new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(sunCam).sub(CAM.pos).normalize();
    const KEY = new Vector3(0.78, 0.62, 0.22).normalize();

    const tuff = tuffTextures(), walls3 = wallTextures(), win = windowTextures(), ground = groundTextures();

    // ---------------------------------------------------------------- the cones
    // grey-tan to brownish, a few greyer, a few warmer (the sunlit photos read about (175,160,138) on the lit flanks)
    const TUFF = ['#b4a691', '#aa9c88', '#b8aa94', '#a39684', '#ad9e86', '#b2a68f', '#9f9282', '#bcae98', '#a89a8c', '#b09c82'].map((h) => new Color(h));
    const cones = [];
    // the cones stand in clusters: one big blunt cone with smaller ones fused to its flanks, the clusters packed side
    // by side along the band with gaps where the houses climb up between them; a back row whose tops show against the
    // ash, and a few small lone cones down among the houses
    const band = (x) => smooth01(0.36, 0.56, fbm(cn, x * 0.012 + 3, 1.7, 3)) * (x < -120 ? 0.5 : 1) + (x > -70 && x < 150 ? 0.45 : 0);
    const addCone = (x, s, H, Rk, col, y0off = 0) => {
      const z = zOf(x, s), y0 = heightAt(x, z) - 2.4 + y0off;
      if (!inView(x, y0 + H * 0.5, z, 0.25)) return null;
      const c = { x, z, y0, H, R: H * Rk, blunt: R(0.3, 0.75), lean: [R(-0.09, 0.09), R(0.02, 0.15)], rng: rng(Math.floor(r() * 1e9)), col };
      cones.push(c); return c;
    };
    const tuffCol = () => { const c = TUFF[Math.floor(r() * TUFF.length)].clone().multiplyScalar(R(0.94, 1.05)); return [c.r, c.g, c.b]; };
    for (let x = -240; x < 240; x += R(12, 19)) {
      const dens = band(x); if (r() > dens + 0.15) continue;
      const s0 = R(82, 100), Hm = (R(16, 22) + dens * R(5, 11)), col = tuffCol();
      const main = addCone(x + R(-3, 3), s0, Hm, R(0.46, 0.56), col); if (!main) continue;
      const n = 2 + Math.floor(r() * 4);
      for (let k = 0; k < n; k++) {
        const side = r() < 0.5 ? -1 : 1, dx = side * Hm * R(0.18, 0.4), ds = R(-8, 5);
        addCone(x + dx, s0 + ds, Hm * R(0.5, 0.85) * (ds < -4 ? 0.8 : 1), R(0.44, 0.56), r() < 0.7 ? col : tuffCol());
      }
    }
    for (let x = -240; x < 240; x += R(9, 16)) { if (r() > band(x) * 0.8) continue; addCone(x, R(108, 124), R(10, 17), R(0.42, 0.55), tuffCol(), -1); }   // the back row
    for (let x = -220; x < 220; x += R(14, 30)) { if (r() > 0.5) continue; addCone(x, R(58, 72), R(6.5, 11), R(0.4, 0.52), tuffCol()); }       // lone ones among the houses
    // more cones scattered up the slope above the village, alone or in twos and threes, smaller with height
    for (let k = 0; k < 40; k++) {
      const x = R(-260, 260), s = R(132, 250), H = R(5, 13) * (1.3 - (s - 132) / 250), col = tuffCol();
      if (fbm(cn, x * 0.01 + 9, s * 0.01, 2) < 0.45) continue;
      const n = r() < 0.5 ? 1 : 2 + Math.floor(r() * 2);
      for (let j = 0; j < n; j++) addCone(x + R(-1, 1) * H * 0.5 * j, s + R(-3, 3) * j, H * (j ? R(0.5, 0.85) : 1), R(0.4, 0.55), col, -0.5);
    }
    mk('cones0');
    const coneSys = makeCones(cones, (x, y) => fbm(vn, x, y, 3), CAM.pos);
    mk('makeCones');
    bakeShadows(coneSys.geometry, coneSys.inside, KEY, 0.5, coneSys.owner);

    mk('cones');
    // ---------------------------------------------------------------- night lamps (their light is baked per vertex)
    const lamps = [];   // {x, y, z, I, L (reach), c: [r,g,b], post}
    const SODIUM = [1.0, 0.56, 0.2], WHITE = [0.78, 0.84, 1.0];
    function bakeLamps(g) {
      const p = g.attributes.position, n = g.attributes.normal, out = new Float32Array(p.count * 3);
      const CELLS = 24, grid = new Map();
      for (const l of lamps) {
        const ext = l.L * 4;
        for (let gx = Math.floor((l.x - ext) / CELLS); gx <= Math.floor((l.x + ext) / CELLS); gx++) for (let gz = Math.floor((l.z - ext) / CELLS); gz <= Math.floor((l.z + ext) / CELLS); gz++) {
          const k = gx * 10007 + gz; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(l);
        }
      }
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), cell = grid.get(Math.floor(x / CELLS) * 10007 + Math.floor(z / CELLS)); if (!cell) continue;
        let ar = 0, ag = 0, ab = 0;
        for (const l of cell) {
          const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > l.L * l.L * 16) continue;
          const d = Math.sqrt(d2) + 1e-3, f = Math.max(0, (n.getX(i) * dx + n.getY(i) * dy + n.getZ(i) * dz) / d) * 0.85 + 0.15;
          const a = l.I * f / (1 + d2 / (l.L * l.L)) * (1 - d2 / (l.L * l.L * 16));
          ar += a * l.c[0]; ag += a * l.c[1]; ab += a * l.c[2];
        }
        out[i * 3] = ar; out[i * 3 + 1] = ag; out[i * 3 + 2] = ab;
      }
      g.setAttribute('aLamp', new Float32BufferAttribute(out, 3));
    }
    const nightU = { uNight: { value: 0 } };
    const nightPatch = (m, k = 1.6) => {
      const prev = m.onBeforeCompile;
      m.onBeforeCompile = (sh, rr) => {
        if (prev) prev(sh, rr);
        Object.assign(sh.uniforms, nightU);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLamp; varying vec3 vLamp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLamp = aLamp;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLamp; uniform float uNight;')
          .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nreflectedLight.directDiffuse += diffuseColor.rgb * min(vLamp, vec3(3.0)) * uNight * ${k.toFixed(2)};`);
      };
      return m;
    };

    // ---------------------------------------------------------------- the houses (and the doors and windows of the cones)
    const wallG = [new Geo(), new Geo(), new Geo()], roofs = new Geo(), wins = new Geo({ aLit: 1, aSeed: 1 });
    const lights = [];   // window glows at night [x, y, z, seed]
    const trees = [];
    const houses = [];
    const poles = [];
    const white = [1, 1, 1];
    const pad = 2 / 512;
    const cellUV = (cell) => { const [cu, cv] = win.cell(cell); const W = 0.25 - 2 * pad, H = 0.5 - 2 * pad; return [[cu + pad, cv + pad], [cu + pad + W, cv + pad], [cu + pad + W, cv + pad + H], [cu + pad, cv + pad + H]]; };
    const winQuad = (cell, x0, x1, y0, y1, z, lit, seed) => wins.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1], cellUV(cell), white, { aLit: lit, aSeed: seed });
    const BRICK = ['#86685a', '#7c6052', '#8e7262', '#735a4e', '#8a6c58'], STONEC = ['#a09584', '#958a7b', '#a89a86', '#9a8e7f', '#8c8274'], MUD = ['#ad9a80', '#a38f75', '#b6a385', '#9c8a72', '#b8ab96', '#a8977c'];
    const ROOF = [[0.58, 0.52, 0.45], [0.64, 0.58, 0.5], [0.52, 0.48, 0.43], [0.68, 0.66, 0.62], [0.5, 0.45, 0.4]];
    const nearCone = (x, z, m) => cones.some((c) => Math.hypot(c.x - x, c.z - z) < c.R * 0.95 + m);

    function house(xc, sc, w, D, floors) {
      const zc = zOf(xc, sc), sl = dwob(xc);
      const Rv = new Vector3(1, 0, sl).normalize(), Fv = new Vector3(-sl, 0, 1).normalize(), Uv = new Vector3(0, 1, 0);
      // the back sits on the slope; the front falls away, so the house shows a stone plinth storey in front
      const yBack = heightAt(xc, zc - D / 2), yFront = heightAt(xc, zc + D / 2);
      const O = new Vector3(xc, yBack, zc + D / 2);
      const fh = R(2.7, 3.1), H = floors * fh, top = H + 0.25, hw = w / 2, drop = Math.max(0.5, yBack - yFront + 0.6);
      if (!inView(xc, yBack + H / 2, zc, 0.1) && !inView(xc - hw, yBack + H, zc, 0.1) && !inView(xc + hw, yBack, zc, 0.1)) return null;
      // houses lean against the cones' feet, but do not stand inside a cone's middle
      if (cones.some((c) => Math.hypot(c.x - xc, c.z - zc) < c.R * 0.55 + hw * 0.3)) return null;
      for (const G of [...wallG, roofs, wins]) G.setFrame(O, Rv, Uv, Fv);
      // rubble stone laid in mud and mud-plastered walls are the old village; dull fired brick the newer storeys
      const q = r(), kind = q < 0.4 ? WALL.stone : q < 0.72 ? WALL.mud : WALL.brick;
      const tintOf = (k) => new Color(pick(k === WALL.brick ? BRICK : k === WALL.stone ? STONEC : MUD)).multiplyScalar(R(0.88, 1.06));
      const tint = tintOf(kind), uo = r() * 6;
      const wuv = (f, x, y, z) => [((f === 'f' ? x : z) + uo) / 6, y / 4];
      const ao = (f, y, h0) => (f === 'f' ? 1 : 0.8) * (y < 0.4 ? 0.75 : 1) * (y > h0 - 0.5 ? 0.85 : 1);
      // a stone ground storey under a brick or mud upper one, on many
      const split = floors > 1 && kind !== WALL.stone && r() < 0.55 ? fh : 0;
      if (split) { const st0 = tintOf(WALL.stone); wallG[WALL.stone].box(-hw, hw, 0, split, -D, 0, 'flr', wuv, (f, x, y) => { const a = ao(f, y, split + 9); return [st0.r * a, st0.g * a, st0.b * a]; }); }
      wallG[kind].box(-hw, hw, split, H, -D, 0, 'flr', wuv, (f, x, y) => { const a = ao(f, y, H); return [tint.r * a, tint.g * a, tint.b * a]; });
      // the plinth below the back's ground line: rubble stone
      const st = tintOf(WALL.stone).multiplyScalar(0.92);
      wallG[WALL.stone].box(-hw - 0.1, hw + 0.1, -drop, 0.02, -D, 0.1, 'flr', wuv, (f) => { const a = f === 'f' ? 0.9 : 0.72; return [st.r * a, st.g * a, st.b * a]; });
      // the flat roof: packed earth (brown-grey) or a newer concrete/bitumen slab, a thin uneven overhang
      const rt = pick(ROOF).map((v) => v * R(0.9, 1.05)), o = R(0.1, 0.35);
      const ruv = (f, x, y, z) => [(O.x + x) / 6, (O.z + z) / 6];
      roofs.box(-hw - o, hw + o, H, top, -D - 0.1, o, 'flrt', ruv, (f) => f === 't' ? rt : [rt[0] * 0.65, rt[1] * 0.65, rt[2] * 0.65]);
      const wood = [0.3, 0.22, 0.15].map((v) => v * R(0.85, 1.15));
      // timber joist ends poking out under the roof of the old houses
      if (kind !== WALL.brick && r() < 0.6) for (let x = -hw + 0.4; x < hw - 0.2; x += R(0.5, 0.8)) roofs.box(x, x + 0.14, H - 0.2, H - 0.04, 0, 0.3, 'flrtd', ruv, () => wood);
      // a low parapet on some
      if (r() < 0.3) roofs.box(-hw, hw, top, top + 0.45, -0.25, 0, 'flrt', ruv, () => [tint.r * 0.9, tint.g * 0.9, tint.b * 0.9]);
      // a room set back on the roof
      let roofTop = top;
      if (r() < 0.28 && w > 6) {
        const rw = R(2.5, Math.min(5, w - 2)), rx = R(-hw, hw - rw), rd = R(2.5, D - 1.5);
        const t2 = tintOf(r() < 0.5 ? kind : WALL.mud);
        wallG[r() < 0.5 ? kind : WALL.mud].box(rx, rx + rw, top, top + 2.5, -D + 0.3, -D + 0.3 + rd, 'flr', wuv, (f, x, y) => { const a = (f === 'f' ? 1 : 0.8); return [t2.r * a, t2.g * a, t2.b * a]; });
        roofs.box(rx - 0.15, rx + rw + 0.15, top + 2.5, top + 2.7, -D + 0.15, -D + 0.45 + rd, 'flrt', ruv, (f) => f === 't' ? rt : [rt[0] * 0.65, rt[1] * 0.65, rt[2] * 0.65]);
        roofTop = top + 2.7;
      }
      // roof clutter: water tanks, a satellite dish, a stove pipe, firewood or hay, a blue tarp, washing on a line
      const onRoof = () => [R(-hw + 0.6, hw - 0.8), -R(0.8, D - 0.8)];
      if (r() < 0.35) { const [tx, tz] = onRoof(), tc = pick([[0.85, 0.85, 0.82], [0.25, 0.45, 0.7], [0.75, 0.75, 0.72], [0.5, 0.52, 0.55]]); roofs.box(tx, tx + 0.9, top, top + 1.0, tz - 0.9, tz, 'flrt', ruv, (f) => f === 't' ? tc : tc.map((v) => v * 0.8)); }
      if (r() < 0.3) { const [tx, tz] = onRoof(); roofs.box(tx, tx + 0.06, top, top + 0.9, tz, tz + 0.06, 'flr', ruv, () => [0.3, 0.3, 0.3]); roofs.box(tx - 0.35, tx + 0.4, top + 0.6, top + 1.3, tz + 0.1, tz + 0.16, 'fb', ruv, () => [0.82, 0.82, 0.8]); }
      if (r() < 0.4) { const [tx, tz] = onRoof(); roofs.box(tx, tx + 0.12, top, top + R(1, 1.8), tz, tz + 0.12, 'flr', ruv, () => [0.28, 0.27, 0.26]); }
      if (r() < 0.25) { const [tx, tz] = onRoof(), hy = pick([[0.62, 0.52, 0.34], [0.4, 0.3, 0.2]]); roofs.box(tx - 0.8, tx + R(0.6, 1.6), top, top + R(0.5, 1.2), tz - 1.2, tz, 'flrt', ruv, () => hy.map((v) => v * R(0.85, 1.1))); }
      if (r() < 0.14) { const [tx, tz] = onRoof(); roofs.box(tx - 1, tx + R(1, 2.5), top, top + 0.12, tz - R(1.5, 2.5), tz, 'flrt', ruv, () => [0.16, 0.36, 0.62]); }
      if (r() < 0.1) { // washing: a few bright cloths hung along the front edge of the roof
        const y = top + 0.9; let x = R(-hw + 0.3, 0);
        for (let k = 0, nn = 2 + Math.floor(r() * 5); k < nn && x < hw - 0.5; k++) { const cw = R(0.35, 0.9), cc = pick([[0.75, 0.15, 0.15], [0.2, 0.35, 0.7], [0.85, 0.85, 0.8], [0.8, 0.6, 0.2], [0.35, 0.55, 0.3], [0.55, 0.2, 0.45]]); roofs.box(x, x + cw, y - R(0.5, 0.9), y, -0.3, -0.25, 'fb', ruv, () => cc); x += cw + R(0.05, 0.3); }
      }
      // windows, floor by floor, not quite in rows and of mixed sizes; a door below
      const n = Math.max(1, Math.floor(w / R(2.4, 3.4))), cellW = kind === WALL.brick ? pick([CELL.white, CELL.white, CELL.blue, CELL.wood]) : pick([CELL.wood, CELL.wood, CELL.blue, CELL.white]);
      for (let f = 0; f < floors; f++) {
        const y0 = f * fh + R(0.8, 1.0);
        for (let k = 0; k < n; k++) {
          const ww = R(0.8, 1.3), wh = R(1.0, 1.5);
          const x = -hw + (k + 0.5) * w / n - ww / 2 + R(-0.4, 0.4);
          if (f === 0 && k === 0 && r() < 0.7) { winQuad(r() < 0.6 ? CELL.door : CELL.bdoor, x, x + 1.0, 0.02, 2.1, 0.03, 0, 0); continue; }
          if (r() < 0.18) continue;
          const lit = r() < 0.3 ? 1 : 0, seed = r();
          winQuad(r() < 0.85 ? cellW : CELL.wood, x, x + ww, y0, y0 + wh, 0.03, lit, seed);
          if (lit) { const p = wins.w(x + ww / 2, y0 + wh / 2, 0.5); lights.push(p[0], p[1], p[2], seed); }
        }
      }
      // a wooden balcony on an upper floor of many: plank floor, rail, posts down to the ground or brackets,
      // sometimes a sloping sheet roof over it
      if (floors > 1 && r() < 0.45) {
        const bf = 1 + Math.floor(r() * (floors - 1)), fy = bf * fh, bx = Math.min(hw - 0.3, R(1.5, 3.5)), cx = R(-hw + bx, hw - bx), bd = R(0.9, 1.4);
        roofs.box(cx - bx, cx + bx, fy - 0.18, fy + 0.02, 0, bd, 'flrtd', ruv, () => wood);
        wins.quad([cx - bx, fy, bd], [cx + bx, fy, bd], [cx + bx, fy + 1.0, bd], [cx - bx, fy + 1.0, bd], [0, 0, 1], cellUV(CELL.rail), white, { aLit: 0, aSeed: 0 });
        const toGround = r() < 0.6;
        for (let px = cx - bx; px <= cx + bx + 0.01; px += toGround ? bx : 2 * bx) roofs.box(px - 0.07, px + 0.07, toGround ? -drop : fy - 1.2, fy + (r() < 0.4 ? 2.4 : 1.0), bd - 0.14, bd, 'flr', ruv, () => wood);
        if (r() < 0.4) roofs.box(cx - bx - 0.2, cx + bx + 0.2, fy + 2.35, fy + 2.45, -0.1, bd + 0.3, 'flrtd', ruv, () => pick([[0.55, 0.57, 0.58], [0.45, 0.32, 0.25], [0.2, 0.4, 0.55]]));
      }
      // an outside stair of stone to the upper floor on some
      if (floors > 1 && r() < 0.25) { const sx = r() < 0.5 ? -hw - 1.2 : hw; for (let k = 0; k < 8; k++) wallG[WALL.stone].box(sx, sx + 1.2, -drop, k * fh / 8 + 0.2, -D + k * 0.35 + 1, -D + k * 0.35 + 1.4, 'flrt', wuv, (f) => { const a = f === 't' ? 1 : 0.8; return [st.r * a, st.g * a, st.b * a]; }); }
      const rec = { xc, zc, w, D, yTop: yBack + roofTop, yFront, O, Rv, Fv }; houses.push(rec); return rec;
    }

    mk('housefn');
    // the rows of houses up the slope; the lowest rows along the road are denser and taller
    for (let s = 13; s < 100; s += R(5.5, 7.5)) {
      let x = -235 + R(0, 6);
      while (x < 235) {
        const w = R(5, 10.5), xc = x + w / 2, gap = fbm(vn, xc * 0.03 + 5, s * 0.05, 2);
        const keep = s < 70 ? 0.97 : 0.95 - (s - 70) / 36;
        if (gap > 0.68 || r() > keep) {
          if (s < 60 && r() < 0.35) trees.push({ x: xc + R(-2, 2), z: zOf(xc, s) - R(0, 3), kind: pick(['walnut', 'willow', 'poplar']), h: R(8, 14) });
          x += w * R(0.6, 1.3); continue;
        }
        const floors = s < 25 ? (r() < 0.5 ? 2 : 3) : r() < 0.35 ? 1 : r() < 0.85 ? 2 : 3;
        house(xc, s + R(-1, 1), w, R(6, 9), floors);
        if (r() < 0.12) poles.push([x + w + 0.4, s - 3.5]);
        x += w + (r() < 0.2 ? R(1.5, 3) : R(0, 0.4));
      }
    }

    // doors, windows and dark mouths dug into the cones, on the side that faces us; a few wooden balconies and
    // stairs of rubble stone at their feet
    const tmpV = new Vector3(), tmpV2 = new Vector3();
    const camAng = (c) => Math.atan2(CAM.pos.z - c.z, CAM.pos.x - c.x);
    for (const c of cones) {
      if (c.H < 9) continue;
      const nOpen = Math.floor(c.H / 3.5 + R(0, 3));
      for (let k = 0; k < nOpen; k++) {
        const th = camAng(c) + R(-1.0, 1.0), t = k === 0 ? R(0.12, 0.17) : R(0.18, 0.62);
        const p = coneSys.surf(c, th, t, tmpV), p2 = coneSys.surf(c, th + 0.05, t, tmpV2.set(0, 0, 0));
        const tang = new Vector3().subVectors(p2, p).normalize(); const nrm = new Vector3(tang.z, 0, -tang.x);
        if (nrm.x * Math.cos(th) + nrm.z * Math.sin(th) < 0) nrm.negate();
        const Fv = nrm, Rv = new Vector3(Fv.z, 0, -Fv.x);
        // sink the opening's frame a little into the curved rock so its corners don't float
        const O = p.clone().addScaledVector(Fv, -0.08);
        wins.setFrame(O, Rv, new Vector3(0, 1, 0), Fv);
        const door = k === 0 && r() < 0.7;
        const cell = door ? (r() < 0.75 ? CELL.door : CELL.bdoor) : r() < 0.3 ? CELL.cave : pick([CELL.wood, CELL.wood, CELL.white, CELL.blue]);
        const ww = door ? 1.0 : R(0.8, 1.15), wh = door ? 1.9 : R(1.0, 1.3), lit = cell !== CELL.door && cell !== CELL.bdoor && r() < 0.3 ? 1 : 0, seed = r();
        if (!inView(O.x, O.y, O.z, 0.05)) continue;
        winQuad(cell, -ww / 2, ww / 2, door ? -0.6 : 0, door ? 1.3 : wh, 0.25, lit, seed);
        if (door) { // rough stone steps down from the door, and a timber lintel over it
          const G = wallG[WALL.stone]; G.setFrame(O, Rv, new Vector3(0, 1, 0), Fv);
          const sc = new Color(pick(STONEC)).multiplyScalar(R(0.85, 1)), nst = 3 + Math.floor(r() * 5), sw = R(1.1, 1.6);
          for (let j = 0; j < nst; j++) G.box(-sw / 2 + R(-0.1, 0.1), sw / 2 + R(-0.1, 0.1), -0.6 - (j + 1) * 0.3 - 1, -0.6 - j * 0.3, 0.1 + j * 0.38, 0.5 + j * 0.38, 'flrt', (f, x, y, z) => [x / 6, (y + z) / 4], (f) => { const a = f === 't' ? 1 : 0.78; return [sc.r * a, sc.g * a, sc.b * a]; });
          roofs.setFrame(O, Rv, new Vector3(0, 1, 0), Fv); roofs.box(-0.75, 0.75, 1.3, 1.48, 0.1, 0.4, 'flrtd', (f, x, y) => [x / 3, y / 3], () => [0.3, 0.22, 0.15]);
        }
        if (lit) lights.push(O.x + Fv.x * 0.6, O.y + wh / 2, O.z + Fv.z * 0.6, seed);
        if (!door && r() < 0.18) { // a small wooden balcony under the window
          for (const G of [roofs]) G.setFrame(O, Rv, new Vector3(0, 1, 0), Fv);
          const ruv = (f, x, y, z) => [x / 3, y / 3];
          roofs.box(-ww, ww, -0.2, -0.05, 0, 1.0, 'flrtd', ruv, () => [0.32, 0.24, 0.17]);
          wins.quad([-ww, -0.05, 1.0], [ww, -0.05, 1.0], [ww, 0.85, 1.0], [-ww, 0.85, 1.0], [0, 0, 1], cellUV(CELL.rail), white, { aLit: 0, aSeed: 0 });
        }
      }
      // the floodlight at the cone's foot (most of the lower cones have one; their light washes up the rock)
      // a floodlight at the foot of some cones only, lighting one face from below: mostly sodium, some white, a few
      // coloured (green, violet, blue); most of the rock stays dark under the moon
      if (c.H > 9 && r() < 0.26) {
        const th = camAng(c) + R(-0.7, 0.7), p = coneSys.surf(c, th, 0.06, tmpV), q = r();
        const cl = q < 0.5 ? SODIUM : q < 0.8 ? WHITE : pick([[0.35, 1.0, 0.45], [0.75, 0.4, 1.0], [0.35, 0.6, 1.0]]);
        lamps.push({ x: p.x + Math.cos(th) * 1.8, y: p.y + 0.3, z: p.z + Math.sin(th) * 1.8, I: R(1.8, 2.8), L: c.H * R(0.15, 0.22), c: cl, flood: true });
      }
    }

    // street lamps on poles along the rows and the road
    for (const [x, s] of poles) { const z = zOf(x, s), y = heightAt(x, z); lamps.push({ x, y: y + 6.8, z, I: 1.0, L: 6, c: r() < 0.15 ? WHITE : SODIUM, post: [x, y, z] }); }
    for (let x = -220; x < 220; x += R(16, 24)) { const s = 11.5, z = zOf(x, s), y = heightAt(x, z); lamps.push({ x, y: y + 7.5, z, I: 1.1, L: 7, c: r() < 0.25 ? WHITE : SODIUM, post: [x, y, z] }); }
    for (const h of houses) if (r() < 0.3) { const p = h.O.clone().addScaledVector(h.Fv, 1.2).addScaledVector(h.Rv, R(-h.w / 2, h.w / 2)); lamps.push({ x: p.x, y: h.O.y + R(1.5, 3.5), z: p.z, I: 0.9, L: 4.5, c: r() < 0.25 ? WHITE : SODIUM }); }

    mk('houses');
    // ---------------------------------------------------------------- the terrain
    const xs = [], zs = [];
    for (let x = -700; x <= 700;) { xs.push(x); x += Math.abs(x) < 240 ? 1.6 : Math.abs(x) < 400 ? 3 : 8; }
    for (let z = -900; z <= 200;) { zs.push(z); z += z > -110 && z < 140 ? 1.6 : z > -420 ? 2.6 : 12; }
    const NX = xs.length, NZ = zs.length;
    const tp = new Float32Array(NX * NZ * 3), tuv = new Float32Array(NX * NZ * 2);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, x = xs[i], z = zs[j];
      tp[k * 3] = x; tp[k * 3 + 1] = heightAt(x, z); tp[k * 3 + 2] = z; tuv[k * 2] = x / 6; tuv[k * 2 + 1] = z / 6;
    }
    const tidx = new Uint32Array((NX - 1) * (NZ - 1) * 6); let ti = 0;
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; tidx[ti++] = a; tidx[ti++] = c; tidx[ti++] = b; tidx[ti++] = b; tidx[ti++] = c; tidx[ti++] = d; }
    const tg = new BufferGeometry();
    tg.setAttribute('position', new Float32BufferAttribute(tp, 3)); tg.setAttribute('uv', new Float32BufferAttribute(tuv, 2));
    tg.setIndex(new Uint32BufferAttribute(tidx, 1)); tg.computeVertexNormals();
    mk('tgeom');
    // footpaths up the hill: zigzags of trodden pale soil (in x/s, as polylines)
    const paths = [];
    for (let k = 0; k < 6; k++) {
      let x = R(-220, 220), sp = R(120, 140); const pts = [[x, sp]], dir = r() < 0.5 ? -1 : 1;
      for (let j = 0; j < 9; j++) { x += dir * (j % 2 ? 1 : -1) * R(15, 45) + R(-8, 8); sp += R(14, 30); pts.push([x, sp]); }
      paths.push(pts);
    }
    const pathD = (x, sv) => {
      let best = 99;
      for (const pts of paths) for (let j = 0; j < pts.length - 1; j++) {
        const [ax, as] = pts[j], [bx, bs] = pts[j + 1]; if (sv < Math.min(as, bs) - 4 || sv > Math.max(as, bs) + 4) continue;
        const vx = bx - ax, vs = bs - as, t = MathUtils.clamp(((x - ax) * vx + (sv - as) * vs) / (vx * vx + vs * vs), 0, 1);
        best = Math.min(best, Math.hypot(x - ax - vx * t, sv - as - vs * t));
      }
      return best;
    };
    { // colour: the green valley floor, the road, dusty lanes between the houses, pale bare ash around and above the
      // cones, then the hill: dry khaki steppe of bunch grass and thorn cushions, greener in the hollows, with scars of
      // pale ash, bare stony ribs and trodden paths. `aShrub` is how thick the dark shrub dots are (drawn in the shader).
      const col = new Float32Array(NX * NZ * 3), shrub = new Float32Array(NX * NZ), c = new Color(), nrm = tg.attributes.normal;
      const meadow = new Color('#6e7f44'), road = new Color('#6f6b66'), lane = new Color('#a89a80'), ash = new Color('#ddd3bf'), ashD = new Color('#c4b8a0');
      const steppe = new Color('#ae9f7a'), steppeD = new Color('#998c6c'), hollow = new Color('#8c8a5e'), dry = new Color('#bdb090'), rock = new Color('#8e8476'), bank = new Color('#8b8a5a');
      for (let k = 0; k < NX * NZ; k++) {
        const x = tp[k * 3], z = tp[k * 3 + 2], s = sOf(x, z), ny = nrm.getY(k);
        const pn = fbm(vn, x * 0.02 + 3, z * 0.02, 3), pn2 = fbm(hn, x * 0.008, z * 0.008, 3), pn3 = fbm(vn, x * 0.07, z * 0.07, 2);
        let sh = 0;
        if (s < 0) c.copy(meadow).lerp(bank, smooth01(-10, -40, s) * 0.7).lerp(dry, smooth01(0.55, 0.7, pn) * 0.4);
        else if (s < 10) c.copy(meadow).lerp(bank, pn * 0.4);
        else if (s < 14) c.copy(road);
        else if (s < 70) { c.copy(lane).lerp(ashD, pn * 0.5).lerp(bank, smooth01(0.6, 0.72, pn) * 0.5); sh = 0.15 * smooth01(0.55, 0.7, pn); }
        else {
          // the steppe, blended in above the cone band
          const hill = smooth01(115, 175, s + (pn - 0.5) * 40);
          c.copy(steppe).lerp(steppeD, smooth01(0.35, 0.65, pn2)).lerp(dry, smooth01(0.55, 0.75, pn3) * 0.5);
          c.lerp(hollow, smooth01(0.6, 0.72, pn2) * 0.4 * smooth01(0.9, 0.97, ny));            // greener hollows
          const scar = smooth01(0.64, 0.74, fbm(hn, x * 0.032 + 11, z * 0.011, 3) + (pn3 - 0.5) * 0.2) * smooth01(380, 260, s);   // pale ash scars, streaked down-slope
          c.lerp(ash, scar * 0.75);
          const ashBand = new Color().copy(ashD).lerp(ash, smooth01(80, 150, s) * (0.6 + pn * 0.6));
          c.lerp(ashBand, 1 - hill);
          sh = hill * (0.25 + 0.6 * smooth01(0.3, 0.7, pn2)) * (1 - scar);
          const pd = pathD(x, s); if (pd < 2.2) { const f = 1 - pd / 2.2; c.lerp(dry, f * 0.7); sh *= 1 - f; }
        }
        if (ny < 0.82 && s > 14) { const f = smooth01(0.82, 0.62, ny) * 0.6; c.lerp(rock, f); sh *= 1 - f; }
        col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; shrub[k] = sh;
      }
      tg.setAttribute('color', new Float32BufferAttribute(col, 3)); tg.setAttribute('aShrub', new Float32BufferAttribute(shrub, 1));
    }
    mk('tcol');
    bakeShadows(tg, coneSys.inside, KEY, 0.4);

    mk('tshadow');
    // ---------------------------------------------------------------- the trees: poplars and willows along the stream,
    // walnuts and willows on our side and between the houses
    const T = [];
    const greens = [[0.15, 0.21, 0.09], [0.13, 0.19, 0.08], [0.17, 0.23, 0.1], [0.12, 0.17, 0.08], [0.18, 0.22, 0.11]];
    const poplarG = [[0.2, 0.26, 0.1], [0.18, 0.24, 0.1], [0.22, 0.27, 0.12]];
    // poplars grey-green with silver undersides, willows pale grey-green, walnuts dark and glossy
    const willowG = [[0.21, 0.25, 0.15], [0.23, 0.26, 0.16], [0.19, 0.23, 0.14]], poplarG2 = [[0.18, 0.22, 0.12], [0.2, 0.24, 0.13], [0.17, 0.21, 0.12]];
    const tint = (k) => { const g = k === 'poplar' ? pick(poplarG2) : k === 'willow' ? pick(willowG) : pick(greens), m = R(0.85, 1.12); return [g[0] * m, g[1] * m, g[2] * m]; };
    for (const t of trees) { const y = heightAt(t.x, t.z); if (inView(t.x, y + t.h * 0.6, t.z, 0.1)) T.push({ ...t, y: y - 0.3, tint: tint(t.kind) }); }
    for (let x = -260; x < 260; x += R(3.5, 6.5)) {   // the belt along the stream, both banks
      for (const s of [R(-12, -4), R(-4, 4), R(4, 9.5)]) {
        if (r() < 0.4) continue;
        const z = zOf(x, s), y = heightAt(x, z), kind = r() < 0.55 ? 'poplar' : r() < 0.7 ? 'willow' : 'walnut';
        const h = kind === 'poplar' ? R(14, 22) : R(7, 12);
        if (!inView(x, y + h * 0.7, z, 0.1)) continue;
        T.push({ kind, x, y: y - 0.3, z, h, tint: tint(kind) });
      }
    }
    for (let z = 75; z < 165; z += R(5, 9)) for (let x = -200; x < 200; x += R(6, 14)) {   // our side: orchards and gardens
      const y = heightAt(x, z), side = Math.abs(x) / 200;
      if (r() < 0.55 - side * 0.3) continue;
      const near = z > 120, kind = r() < 0.35 ? 'poplar' : r() < 0.5 ? 'walnut' : 'willow';
      const h = (kind === 'poplar' ? R(12, 18) : R(6, 10)) * (near ? 0.7 : 1);
      if (near && Math.abs(x) < 40) continue;   // keep the middle of the view clear
      if (!inView(x, y + h * 0.7, z, 0.05)) continue;
      T.push({ kind, x, y: y - 0.3, z, h, tint: tint(kind) });
    }
    const woods = trees3d();
    const treeInfo = woods.plant(scene, T, KEY);

    mk('trees');
    // ---------------------------------------------------------------- the stream: shallow, quick, reflecting the sky
    const water = (() => {
      const pts = [], uvs = [], idx = []; let n = 0;
      for (let x = -300; x <= 300; x += 3) {
        const s = 3 + Math.sin(x * 0.05) * 1.2, z = zOf(x, s), y = profile(s) + 0.25;
        for (const d of [-2.2, 2.2]) { pts.push(x, y, z + d); uvs.push(x / 12, d > 0 ? 1 : 0); }
        if (n) { const a = (n - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } n++;
      }
      const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pts, 3)); g.setAttribute('uv', new Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
      const m = new MeshStandardMaterial({ color: 0x9fb4c4, roughness: 0.12, metalness: 0.4, normalMap: ground.normalMap });
      m.normalScale.set(0.3, 0.3);
      scene.add(new Mesh(g, m)); return m;
    })();

    // ---------------------------------------------------------------- terrace walls of rubble stone between the rows
    for (let s = 18; s < 80; s += R(6, 9)) for (let x = -230; x < 230;) {
      const len = R(6, 22), xc = x + len / 2, z = zOf(xc, s), sl = dwob(xc);
      x += len + R(2, 12);
      if (nearCone(xc, z, 2) || houses.some((h) => Math.abs(h.xc - xc) < h.w / 2 + len / 2 && Math.abs(h.zc - z) < h.D / 2 + 1)) continue;
      const y = heightAt(xc, z), G = wallG[WALL.stone];
      G.setFrame(new Vector3(xc, y, z), new Vector3(1, 0, sl).normalize(), new Vector3(0, 1, 0), new Vector3(-sl, 0, 1).normalize());
      const hgt = R(1.2, 2.4), st = new Color(pick(STONEC)).multiplyScalar(0.92);
      G.box(-len / 2, len / 2, -1.5, hgt, -0.6, 0, 'ft', (f, xx, yy, zz) => [xx / 6, yy / 4], (f) => f === 't' ? [st.r * 1.05, st.g * 1.05, st.b * 1.05] : [st.r, st.g, st.b]);
    }
    // poles: thin dark posts with a lamp arm
    for (const l of lamps) if (l.post) {
      const [x, y, z] = l.post; roofs.setFrame(new Vector3(x, y, z), new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1));
      const pu = () => [0, 0];
      roofs.box(-0.09, 0.09, -0.5, l.y - y + 0.3, -0.09, 0.09, 'flrb', pu, () => [0.22, 0.2, 0.18]);
      roofs.box(-0.05, 0.05, l.y - y + 0.05, l.y - y + 0.15, 0, 1.0, 'flrt', pu, () => [0.22, 0.2, 0.18]);
      l.z += 0.9;
    }

    mk('walls');
    // ---------------------------------------------------------------- materials, meshes and the night bake
    const coneG = coneSys.geometry;
    bakeLamps(coneG); bakeLamps(tg);
    const wallGeos = wallG.map((G) => G.build()), roofGeo = roofs.build();
    for (const g of [...wallGeos, roofGeo]) { bakeShadows(g, coneSys.inside, KEY, 0.4); bakeLamps(g); }
    mk('bakes');
    const coneMat = nightPatch(new MeshStandardMaterial({ map: tuff.map, normalMap: tuff.normalMap, roughnessMap: tuff.roughnessMap, vertexColors: true, roughness: 1, metalness: 0 }), 1.7);
    coneMat.normalScale.set(1.3, 1.3);
    scene.add(new Mesh(coneG, coneMat));
    const terrainMat = new MeshStandardMaterial({ map: ground.map, normalMap: ground.normalMap, vertexColors: true, roughness: 0.97, metalness: 0 });
    // the steppe's dark dots: cushions of thorn and bunch grass, scattered on a jittered grid, thicker where aShrub is
    terrainMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aShrub; varying float vShrub; varying vec3 vWP;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvShrub = aShrub; vWP = (modelMatrix * vec4(position, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying float vShrub; varying vec3 vWP;
        vec2 kh2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
        float shrubs(vec2 p, float dens) {
          vec2 c = floor(p), f = fract(p); float m = 0.0;
          for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
            vec2 o = vec2(float(i), float(j)), h = kh2(c + o);
            if (h.x > dens) continue;
            float rad = 0.18 + 0.22 * h.y, d = length(o + 0.2 + 0.6 * h - f);
            float w = fwidth(d) * 1.2;
            m = max(m, (1.0 - smoothstep(rad - w, rad + w, d)) * (0.6 + 0.4 * h.y));
          }
          return m;
        }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          if (vShrub > 0.01) {
            float m = shrubs(vWP.xz / 2.3, vShrub * 0.75) + 0.6 * shrubs(vWP.xz / 0.9 + 17.0, vShrub * 0.5);
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.42, 0.44, 0.34), clamp(m, 0.0, 1.0));
          }`);
    };
    nightPatch(terrainMat, 1.3);
    scene.add(new Mesh(tg, terrainMat));
    const wallMats = wallGeos.map((g, k) => { const m = nightPatch(new MeshStandardMaterial({ map: walls3[k].map, normalMap: walls3[k].normalMap, vertexColors: true, roughness: 0.93, metalness: 0 }), 1.15); scene.add(new Mesh(g, m)); return m; });
    const roofMat = nightPatch(new MeshStandardMaterial({ map: ground.map, vertexColors: true, roughness: 0.95, metalness: 0 }), 1.1);
    scene.add(new Mesh(roofGeo, roofMat));
    const winU = { uNight: nightU.uNight, uTime: { value: 0 } };
    const winMat = new MeshStandardMaterial({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, map: win.map, emissiveMap: win.glassMap, emissive: new Color('#ffb466'), alphaTest: 0.5, roughness: 0.6, metalness: 0 });
    winMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, winU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aLit, aSeed; varying float vLit; uniform float uTime;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float fl = aSeed > 0.9 ? 0.75 + 0.25 * sin(uTime * (6.0 + aSeed * 9.0)) * sin(uTime * (2.1 + aSeed * 3.0) + aSeed * 30.0) : 1.0;
          vLit = aLit * fl * (0.55 + 0.6 * fract(aSeed * 17.31));`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLit; uniform float uNight;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vLit * uNight * 2.6;');
    };
    scene.add(new Mesh(wins.build(), winMat));

    mk('mats');
    // stones on the hill and the ash slope
    const stones = (() => {
      const g = new IcosahedronGeometry(1, 1), p = g.attributes.position, sn = noise2(2301, 32);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.7 + sn(x * 2 + 5, y * 2 + z) * 0.6; p.setXYZ(i, x * k, y * k * 0.55, z * k); }
      g.computeVertexNormals();
      const m = new MeshStandardMaterial({ color: 0x9a8f80, roughness: 0.95, map: tuff.map, normalMap: tuff.normalMap });
      const N = 700, inst = new InstancedMesh(g, m, N), o = new Object3D(), cc = new Color(); let n = 0;
      const put = (x, s, sc, sink) => {
        const z = zOf(x, s), y = heightAt(x, z); if (n >= N || !inView(x, y, z, 0.05)) return;
        o.position.set(x, y - sc * sink, z); o.scale.set(sc * R(0.8, 1.4), sc * R(0.7, 1.5), sc * R(0.8, 1.3)); o.rotation.set(R(-0.3, 0.3), R(0, 6), R(-0.3, 0.3)); o.updateMatrix();
        inst.setMatrixAt(n, o.matrix); inst.setColorAt(n++, cc.setScalar(R(0.75, 1.1)));
      };
      for (let i = 0; i < 900; i++) put(R(-300, 300), R(140, 420), R(0.3, 1.1) * 1.2, 0.2);   // loose stones
      // outcrops: ribs of grey rock breaking through the steppe, a big block with smaller ones around and down-slope
      for (let k = 0; k < 34; k++) {
        const x = R(-320, 320), s = R(150, 420), big = R(1.8, 4.5) * (s < 250 ? 1 : 1.3);
        for (let j = 0, nn = 4 + Math.floor(r() * 9); j < nn; j++) put(x + R(-1, 1) * big * 2.5, s + R(-1, 1.5) * big * 1.5, big * (j ? R(0.25, 0.7) : 1), 0.35);
      }
      inst.count = n; scene.add(inst); return m;
    })();

    // the far mountains of Sahand to the sides, in haze
    const far = (() => {
      const g = new PlaneGeometry(3400, 900, 220, 50); g.rotateX(-Math.PI / 2);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i) - 1300, t = (z + 1750) / 900;
        const y = (Math.pow(fbm(hn, x * 0.0014 + 31, 2.2, 4), 1.4) * 900 + fbm(hn, x * 0.02, z * 0.02, 3) * 40) * Math.sin(Math.min(1, t * 1.3) * Math.PI) - 80;
        p.setXYZ(i, x, y, z);
      }
      g.computeVertexNormals();
      const m = new MeshStandardMaterial({ color: 0x9a9a86, roughness: 1, map: ground.map });
      scene.add(new Mesh(g, m)); return m;
    })();

    mk('stones');
    // ---------------------------------------------------------------- night lights: lamp points, window glows
    const glowTex = glowSprite();
    const pxU = { value: 1 };
    const glowMat = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false,
      uniforms: { uTex: { value: glowTex }, uNight: nightU.uNight, uTime: winU.uTime, uPx: pxU, uCol: { value: new Color('#ffb768') } },
      vertexShader: `attribute float aSeed; uniform float uTime, uPx; varying float vA;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
          vA = 0.6 + 0.4 * fract(aSeed * 17.31);
          gl_PointSize = uPx * 900.0 / -mv.z * 2.6; }`,
      fragmentShader: `uniform sampler2D uTex; uniform float uNight; uniform vec3 uCol; varying float vA;
        void main(){ float a = texture2D(uTex, gl_PointCoord).a * vA * uNight * 0.45; gl_FragColor = vec4(uCol * a, a); }`,
    });
    const lg = new BufferGeometry(), lp = [], ls = [];
    for (let i = 0; i < lights.length; i += 4) { lp.push(lights[i], lights[i + 1], lights[i + 2]); ls.push(lights[i + 3]); }
    lg.setAttribute('position', new Float32BufferAttribute(lp, 3)); lg.setAttribute('aSeed', new Float32BufferAttribute(ls, 1));
    const glows = new Points(lg, glowMat); glows.frustumCulled = false; glows.renderOrder = 3; scene.add(glows);
    const lampMat = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false,
      uniforms: { uNight: nightU.uNight, uPx: pxU },
      vertexShader: `attribute vec3 aCol; uniform float uPx; varying vec3 vC;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vC = aCol;
          gl_PointSize = max(6.0 * uPx, uPx * 900.0 / -mv.z * 7.0); }`,
      fragmentShader: `uniform float uNight; varying vec3 vC;
        void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard;
          float core = exp(-d * d * 80.0), halo = exp(-d * 5.0) * (1.0 - d);
          vec3 c = mix(vec3(1.0), vC, 0.35) * core * 1.6 + vC * halo * 0.6;
          gl_FragColor = vec4(c * uNight, 1.0); }`,
    });
    const lampG = new BufferGeometry(), lpp = [], lpc = [];
    for (const l of lamps) if (!l.flood) { lpp.push(l.x, l.y, l.z); lpc.push(...l.c); }
    lampG.setAttribute('position', new Float32BufferAttribute(lpp, 3)); lampG.setAttribute('aCol', new Float32BufferAttribute(lpc, 3));
    const lampPts = new Points(lampG, lampMat); lampPts.frustumCulled = false; lampPts.renderOrder = 3; scene.add(lampPts);

    if (/[?&]debug=1/.test(location.search)) window.__kandovan = { buildMs: Math.round(performance.now() - t0), MK, cones: cones.length, houses: houses.length, trees: T.length, treeInfo, lamps: lamps.length, lights: lights.length / 4, tris: () => renderer.info.render.triangles };

    // ---------------------------------------------------------------- colours, day and night
    const tmpC = new Color();
    return {
      camera: { pos: CAM.pos.clone(), look: CAM.look.clone(), fov: CAM.fov },
      sky: { ndc: SUN_NDC },
      flock: { yMin: 55, yMax: 80, zMin: 40, zMax: 110 },
      update(t) {
        woods.uniforms.uTime.value = t; winU.uTime.value = t;
        pxU.value = renderer.domElement.height / 900;
      },
      applyColors(col, night) {
        const { hemi, back, key } = ctx.lights;
        // dry, clear highland light by day; moonlight by night
        hemi.intensity = MathUtils.lerp(0.95, 0.5, night);
        key.position.copy(KEY).multiplyScalar(300); key.intensity = MathUtils.lerp(2.7, 0.16, night); key.color.set(0xfff0dc).lerp(tmpC.set(0x9fb4d8), night);
        back.intensity = MathUtils.lerp(0.5, 0.35, night);
        nightU.uNight.value = night;
        const d = MathUtils.lerp(1, 0.42, night);
        coneMat.color.setScalar(MathUtils.lerp(1, 0.3, night)); terrainMat.color.setRGB(1, 1, 1).lerp(tmpC.setRGB(0.2, 0.22, 0.28), night); roofMat.color.setScalar(d);
        for (const m of wallMats) m.color.setScalar(d);
        woods.leafMat.color.setScalar(MathUtils.lerp(1, 0.45, night)); woods.woodMat.color.setScalar(MathUtils.lerp(1, 0.45, night));
        stones.color.set(0x9a8f80).multiplyScalar(MathUtils.lerp(1, 0.4, night));
        water.color.copy(col.sky2).lerp(tmpC.set(0x56646a), 0.45);
        far.color.setRGB(0.62, 0.68, 0.78).multiplyScalar(MathUtils.lerp(1, 0.5, night));
      },
    };
  },
};
