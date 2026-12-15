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
    const t0 = performance.now();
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
    const TUFF = ['#c9b89f', '#c2b29c', '#cfbfa6', '#bba996', '#c6b6a0', '#cbbca4', '#bdad99', '#d2c3ab'].map((h) => new Color(h));
    const cones = [];
    // the cones stand in clusters: one big blunt cone with smaller ones fused to its flanks, the clusters packed side
    // by side along the band with gaps where the houses climb up between them; a back row whose tops show against the
    // ash, and a few small lone cones down among the houses
    const band = (x) => smooth01(0.36, 0.56, fbm(cn, x * 0.012 + 3, 1.7, 3)) * (x < -120 ? 0.5 : 1) + (x > -70 && x < 150 ? 0.45 : 0);
    const addCone = (x, s, H, Rk, col, y0off = 0) => {
      const z = zOf(x, s), y0 = heightAt(x, z) - 2.4 + y0off;
      if (!inView(x, y0 + H * 0.5, z, 0.25)) return null;
      const c = { x, z, y0, H, R: H * Rk, blunt: R(0.28, 0.7), lean: [R(-0.05, 0.05), R(0.03, 0.12)], rng: rng(Math.floor(r() * 1e9)), col };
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
    const coneSys = makeCones(cones, (x, y) => fbm(vn, x, y, 3));
    const coneOwner = (i) => cones[Math.floor(i / coneSys.perCone)];
    bakeShadows(coneSys.geometry, coneSys.inside, KEY, 0.5, coneOwner);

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
    const BRICK = ['#8a7464', '#806c5e', '#8e786a', '#7a675a', '#857060'], STONEC = ['#9a8f80', '#8f8576', '#a39684', '#968b7d'], MUD = ['#a99680', '#a38f75', '#b3a189', '#9c8a74', '#bab2a4', '#c4beb2'];
    const ROOF = [[0.62, 0.58, 0.53], [0.7, 0.66, 0.6], [0.55, 0.52, 0.48], [0.74, 0.72, 0.68]];
    const nearCone = (x, z, m) => cones.some((c) => Math.hypot(c.x - x, c.z - z) < c.R * 0.95 + m);

    function house(xc, sc, w, D, floors) {
      const zc = zOf(xc, sc), sl = dwob(xc);
      const Rv = new Vector3(1, 0, sl).normalize(), Fv = new Vector3(-sl, 0, 1).normalize(), Uv = new Vector3(0, 1, 0);
      // the back sits on the slope; the front falls away, so the house shows a stone plinth storey in front
      const yBack = heightAt(xc, zc - D / 2), yFront = heightAt(xc, zc + D / 2);
      const O = new Vector3(xc, yBack, zc + D / 2);
      const H = floors * 3.0, top = H + 0.25, hw = w / 2, drop = Math.max(0.5, yBack - yFront + 0.6);
      if (!inView(xc, yBack + H / 2, zc, 0.1) && !inView(xc - hw, yBack + H, zc, 0.1) && !inView(xc + hw, yBack, zc, 0.1)) return null;
      if (nearCone(xc, zc, hw * 0.7)) return null;
      for (const G of [...wallG, roofs, wins]) G.setFrame(O, Rv, Uv, Fv);
      const kind = r() < 0.45 ? WALL.brick : r() < 0.5 ? WALL.stone : WALL.mud;
      const tint = new Color(pick(kind === WALL.brick ? BRICK : kind === WALL.stone ? STONEC : MUD)).multiplyScalar(R(0.9, 1.07));
      const uo = r() * 6;
      const wuv = (f, x, y, z) => [((f === 'f' ? x : z) + uo) / 6, y / 4];
      const ao = (f, y) => (f === 'f' ? 1 : 0.8) * (y < 0.4 ? 0.75 : 1) * (y > H - 0.6 ? 0.82 : 1);
      wallG[kind].box(-hw, hw, 0, H, -D, 0, 'flr', wuv, (f, x, y) => { const a = ao(f, y); return [tint.r * a, tint.g * a, tint.b * a]; });
      // the plinth below the back's ground line: rubble stone
      const st = new Color(pick(STONEC)).multiplyScalar(R(0.85, 1));
      wallG[WALL.stone].box(-hw - 0.1, hw + 0.1, -drop, 0.02, -D, 0.1, 'flr', wuv, (f) => { const a = f === 'f' ? 0.9 : 0.72; return [st.r * a, st.g * a, st.b * a]; });
      // the flat roof: packed earth or concrete on timber, a thin overhang; now and then a blue tarp or a hay pile
      const rt = pick(ROOF), o = R(0.15, 0.4);
      const ruv = (f, x, y, z) => [(O.x + x) / 6, (O.z + z) / 6];
      roofs.box(-hw - o, hw + o, H, top, -D - 0.1, o, 'flrt', ruv, (f) => f === 't' ? rt : [rt[0] * 0.7, rt[1] * 0.7, rt[2] * 0.7]);
      if (r() < 0.12) { const tx = R(-hw + 1, hw - 3), tz = -R(1, D - 3); roofs.box(tx, tx + R(1.5, 3), top, top + 0.15, tz - R(1.5, 2.5), tz, 'flrt', ruv, () => [0.16, 0.36, 0.62]); }
      if (r() < 0.12) { const tx = R(-hw + 1, hw - 2), tz = -R(1.5, D - 2); roofs.box(tx, tx + 1.6, top, top + R(0.8, 1.4), tz - 1.6, tz, 'flrt', ruv, () => [0.62, 0.52, 0.34]); }
      // windows, floor by floor; a door below
      const n = Math.max(1, Math.floor(w / R(2.2, 3.0))), cellW = pick([CELL.white, CELL.white, CELL.blue, CELL.wood, CELL.wood]);
      for (let f = 0; f < floors; f++) {
        const y0 = f * 3 + 0.9, ww = R(0.9, 1.25), wh = R(1.2, 1.5);
        for (let k = 0; k < n; k++) {
          const x = -hw + (k + 0.5) * w / n - ww / 2;
          if (f === 0 && k === 0 && r() < 0.7) { winQuad(r() < 0.6 ? CELL.door : CELL.bdoor, x, x + 1.0, 0.02, 2.1, 0.03, 0, 0); continue; }
          if (r() < 0.1) continue;
          const lit = r() < 0.38 ? 1 : 0, seed = r();
          winQuad(r() < 0.85 ? cellW : CELL.wood, x, x + ww, y0, y0 + wh, 0.03, lit, seed);
          if (lit) { const p = wins.w(x + ww / 2, y0 + wh / 2, 0.5); lights.push(p[0], p[1], p[2], seed); }
        }
      }
      // a wooden balcony on the top floor of some
      if (floors > 1 && r() < 0.28) {
        const fy = (floors - 1) * 3, bx = Math.min(hw - 0.3, R(1.5, 3)), cx = R(-hw + bx, hw - bx), bd = 1.0;
        const wood = [0.33, 0.24, 0.17];
        roofs.box(cx - bx, cx + bx, fy - 0.15, fy + 0.02, 0, bd, 'flrtd', ruv, () => wood);
        wins.quad([cx - bx, fy, bd], [cx + bx, fy, bd], [cx + bx, fy + 1.0, bd], [cx - bx, fy + 1.0, bd], [0, 0, 1], cellUV(CELL.rail), white, { aLit: 0, aSeed: 0 });
        for (const px of [cx - bx, cx + bx]) roofs.box(px - 0.06, px + 0.06, fy - 2.6, fy + 1.0, bd - 0.12, bd, 'flr', ruv, () => wood);
      }
      const rec = { xc, zc, w, D, yTop: yBack + top, yFront, O, Rv, Fv }; houses.push(rec); return rec;
    }

    // the rows of houses up the slope; the lowest rows along the road are denser and taller
    for (let s = 13; s < 92; s += R(5.5, 7.5)) {
      let x = -235 + R(0, 6);
      while (x < 235) {
        const w = R(5, 10.5), xc = x + w / 2, gap = fbm(vn, xc * 0.03 + 5, s * 0.05, 2);
        const keep = s < 70 ? 0.97 : 0.95 - (s - 70) / 30;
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
        const ww = door ? 1.0 : R(0.8, 1.15), wh = door ? 1.9 : R(1.0, 1.3), lit = cell !== CELL.door && cell !== CELL.bdoor && r() < 0.5 ? 1 : 0, seed = r();
        if (!inView(O.x, O.y, O.z, 0.05)) continue;
        winQuad(cell, -ww / 2, ww / 2, door ? -0.6 : 0, door ? 1.3 : wh, 0.25, lit, seed);
        if (lit) lights.push(O.x + Fv.x * 0.6, O.y + wh / 2, O.z + Fv.z * 0.6, seed);
        if (!door && r() < 0.18) { // a small wooden balcony under the window
          for (const G of [roofs]) G.setFrame(O, Rv, new Vector3(0, 1, 0), Fv);
          const ruv = (f, x, y, z) => [x / 3, y / 3];
          roofs.box(-ww, ww, -0.2, -0.05, 0, 1.0, 'flrtd', ruv, () => [0.32, 0.24, 0.17]);
          wins.quad([-ww, -0.05, 1.0], [ww, -0.05, 1.0], [ww, 0.85, 1.0], [-ww, 0.85, 1.0], [0, 0, 1], cellUV(CELL.rail), white, { aLit: 0, aSeed: 0 });
        }
      }
      // the floodlight at the cone's foot (most of the lower cones have one; their light washes up the rock)
      if (r() < 0.6) { const th = camAng(c) + R(-0.5, 0.5), p = coneSys.surf(c, th, 0.12, tmpV); lamps.push({ x: p.x + Math.cos(th) * 2.5, y: p.y + 0.5, z: p.z + Math.sin(th) * 2.5, I: R(0.9, 1.5), L: c.H * 0.45, c: r() < 0.08 ? WHITE : SODIUM, flood: true }); }
    }

    // street lamps on poles along the rows and the road
    for (const [x, s] of poles) { const z = zOf(x, s), y = heightAt(x, z); lamps.push({ x, y: y + 6.8, z, I: 1.0, L: 6, c: r() < 0.15 ? WHITE : SODIUM, post: [x, y, z] }); }
    for (let x = -220; x < 220; x += R(16, 24)) { const s = 11.5, z = zOf(x, s), y = heightAt(x, z); lamps.push({ x, y: y + 7.5, z, I: 1.1, L: 7, c: r() < 0.25 ? WHITE : SODIUM, post: [x, y, z] }); }
    for (const h of houses) if (r() < 0.55) { const p = h.O.clone().addScaledVector(h.Fv, 1.2).addScaledVector(h.Rv, R(-h.w / 2, h.w / 2)); lamps.push({ x: p.x, y: h.O.y + R(1.5, 3.5), z: p.z, I: 1.2, L: 6, c: r() < 0.12 ? WHITE : SODIUM }); }

    // ---------------------------------------------------------------- the terrain
    const xs = [], zs = [];
    for (let x = -700; x <= 700;) { xs.push(x); x += Math.abs(x) < 240 ? 1.6 : 8; }
    for (let z = -900; z <= 200;) { zs.push(z); z += z > -110 && z < 140 ? 1.6 : z > -400 ? 5 : 12; }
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
    { // colour: the green valley floor, the road, dusty lanes between the houses, pale bare ash around and above the
      // cones, the rounded hill of short grass with bare patches and stones
      const col = new Float32Array(NX * NZ * 3), c = new Color(), nrm = tg.attributes.normal;
      const meadow = new Color('#6e7f44'), road = new Color('#6f6b66'), lane = new Color('#a89a80'), ash = new Color('#e2d9c6'), ashD = new Color('#cbbfa8');
      const grass = new Color('#8a8e66'), dry = new Color('#a39b7c'), rock = new Color('#9b8f7c'), bank = new Color('#8b8a5a');
      for (let k = 0; k < NX * NZ; k++) {
        const x = tp[k * 3], z = tp[k * 3 + 2], s = sOf(x, z), ny = nrm.getY(k);
        const pn = fbm(vn, x * 0.02 + 3, z * 0.02, 3), pn2 = fbm(hn, x * 0.008, z * 0.008, 3);
        if (s < 0) c.copy(meadow).lerp(bank, smooth01(-10, -40, s) * 0.7).lerp(dry, smooth01(0.55, 0.7, pn) * 0.4);
        else if (s < 10) c.copy(meadow).lerp(bank, pn * 0.4);
        else if (s < 14) c.copy(road);
        else if (s < 70) c.copy(lane).lerp(ashD, pn * 0.5).lerp(bank, smooth01(0.6, 0.72, pn) * 0.5);
        else if (s < 200) c.copy(ashD).lerp(ash, smooth01(80, 150, s) * (0.6 + pn * 0.6)).lerp(grass, smooth01(0.62, 0.75, pn) * 0.45 * smooth01(120, 190, s));
        else c.copy(grass).lerp(dry, smooth01(0.4, 0.65, pn2)).lerp(ash, smooth01(0.66, 0.74, pn) * 0.5 * smooth01(320, 200, s));
        if (s > 190 && s < 230) c.lerp(ash, smooth01(190, 200, s) * smooth01(230, 210, s) * 0.5);
        if (ny < 0.8 && s > 14) c.lerp(rock, smooth01(0.8, 0.6, ny) * 0.5);
        col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
      }
      tg.setAttribute('color', new Float32BufferAttribute(col, 3));
    }
    bakeShadows(tg, coneSys.inside, KEY, 0.4);

    // ---------------------------------------------------------------- the trees: poplars and willows along the stream,
    // walnuts and willows on our side and between the houses
    const T = [];
    const greens = [[0.15, 0.21, 0.09], [0.13, 0.19, 0.08], [0.17, 0.23, 0.1], [0.12, 0.17, 0.08], [0.18, 0.22, 0.11]];
    const poplarG = [[0.2, 0.26, 0.1], [0.18, 0.24, 0.1], [0.22, 0.27, 0.12]];
    const tint = (k) => { const g = k === 'poplar' ? pick(poplarG) : pick(greens), m = R(0.85, 1.12); return [g[0] * m, g[1] * m, g[2] * m]; };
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

    // ---------------------------------------------------------------- materials, meshes and the night bake
    const coneG = coneSys.geometry;
    bakeLamps(coneG); bakeLamps(tg);
    const wallGeos = wallG.map((G) => G.build()), roofGeo = roofs.build();
    for (const g of [...wallGeos, roofGeo]) { bakeShadows(g, coneSys.inside, KEY, 0.4); bakeLamps(g); }
    const coneMat = nightPatch(new MeshStandardMaterial({ map: tuff.map, normalMap: tuff.normalMap, roughnessMap: tuff.roughnessMap, vertexColors: true, roughness: 1, metalness: 0 }), 1.5);
    coneMat.normalScale.set(1.3, 1.3);
    scene.add(new Mesh(coneG, coneMat));
    const terrainMat = nightPatch(new MeshStandardMaterial({ map: ground.map, normalMap: ground.normalMap, vertexColors: true, roughness: 0.97, metalness: 0 }), 1.3);
    scene.add(new Mesh(tg, terrainMat));
    const wallMats = wallGeos.map((g, k) => { const m = nightPatch(new MeshStandardMaterial({ map: walls3[k].map, normalMap: walls3[k].normalMap, vertexColors: true, roughness: 0.93, metalness: 0 }), 1.5); scene.add(new Mesh(g, m)); return m; });
    const roofMat = nightPatch(new MeshStandardMaterial({ map: ground.map, vertexColors: true, roughness: 0.95, metalness: 0 }), 1.4);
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

    // stones on the hill and the ash slope
    const stones = (() => {
      const g = new IcosahedronGeometry(1, 1), p = g.attributes.position, sn = noise2(2301, 32);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.7 + sn(x * 2 + 5, y * 2 + z) * 0.6; p.setXYZ(i, x * k, y * k * 0.55, z * k); }
      g.computeVertexNormals();
      const m = new MeshStandardMaterial({ color: 0x9a8f80, roughness: 0.95, map: tuff.map });
      const N = 260, inst = new InstancedMesh(g, m, N), o = new Object3D(); let n = 0;
      for (let i = 0; i < N * 3 && n < N; i++) {
        const x = R(-300, 300), s = R(140, 420), z = zOf(x, s), y = heightAt(x, z);
        if (!inView(x, y, z, 0.05)) continue;
        o.position.set(x, y, z); o.scale.setScalar(R(0.3, 1.1) * (s < 200 ? 1.4 : 1)); o.rotation.set(0, R(0, 6), 0); o.updateMatrix(); inst.setMatrixAt(n++, o.matrix);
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

    if (/[?&]debug=1/.test(location.search)) window.__kandovan = { buildMs: Math.round(performance.now() - t0), cones: cones.length, houses: houses.length, trees: T.length, treeInfo, lamps: lamps.length, lights: lights.length / 4, tris: () => renderer.info.render.triangles };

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
        coneMat.color.setScalar(d); terrainMat.color.setRGB(1, 1, 1).lerp(tmpC.setRGB(0.2, 0.22, 0.28), night); roofMat.color.setScalar(d);
        for (const m of wallMats) m.color.setScalar(d);
        woods.leafMat.color.setScalar(MathUtils.lerp(1, 0.45, night)); woods.woodMat.color.setScalar(MathUtils.lerp(1, 0.45, night));
        stones.color.set(0x9a8f80).multiplyScalar(MathUtils.lerp(1, 0.4, night));
        water.color.copy(col.sky2).lerp(tmpC.set(0x56646a), 0.45);
        far.color.setRGB(0.62, 0.68, 0.78).multiplyScalar(MathUtils.lerp(1, 0.5, night));
      },
    };
  },
};
