// Falak-ol-Aflak (فلک‌الافلاک), Khorramabad, Lorestan: the Sasanian fortress on its steep rock in the middle of the city,
// seen from the classic spot in the park below its entrance side, at its true plan (falak-ol-aflak/plan.js): eight round
// towers and the walls between them, the great corner tower on its stepped skirt in the middle of the view, the tall
// slim tower and the long side wall to the left, the curtain, the gate and the broad gate tower on the right. Below them
// the planted slope, the long diagonal retaining wall of the road that climbs to the gate, hung with ivy, the
// conglomerate knob on the right, pines at the park's edge. Inside: the two courts, the vaulted halls and rooms round
// them, the passages and the roofs, built when explore mode first needs them (inside.js).
// By night the castle is floodlit gold from the foot of its walls against the dark sky, the hill black below it.
import {
  Vector3, Color, Mesh, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Points, ShaderMaterial,
  AdditiveBlending, PerspectiveCamera, MeshBasicMaterial, Uint32BufferAttribute, MathUtils, DoubleSide,
} from 'three';
import { brickTextures, stoneTextures, rockTextures, groundTextures, openingTextures, blockTextures, townTexture } from './falak-ol-aflak/textures.js';
import { make as buildShell } from './falak-ol-aflak/shell.js';
import { make as buildGate } from './falak-ol-aflak/gate.js';
import { makeLand, roadAt, roadPoint, ROAD_LEN, YARD_H } from './falak-ol-aflak/land.js';
import { G0, S, TOWERS, YARD, TURN, outDist } from './falak-ol-aflak/plan.js';
import { make as buildInside } from './falak-ol-aflak/inside.js';
import { Geo, flatPoly } from './falak-ol-aflak/geo.js';
import { parkFence } from './falak-ol-aflak/fence.js';
import { vegetation, vegMaterial } from './falak-ol-aflak/veg.js';
import { angularRock } from './falak-ol-aflak/rocks.js';

// x to the right along the classic photo, z toward its camera (the town), y up; the park is at y = 0, the first court at G0.
// The camera stands where the photo itto-ghaleye was taken from (solved against the plan), a little wider for the sky.
const CAM = { pos: new Vector3(1, 2.0, 99.3), look: new Vector3(3.2, 18.6, 0), fov: 30 };
const CAM_TALL = { pos: new Vector3(3, 2.0, 99.3), look: new Vector3(4.5, 24, 0), fov: 32 };
const SUN_NDC = [-0.72, 0.8];    // the sun (by night the moon) high on the left, clear of the slim tower
const smooth01 = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export default {
  id: 'falak-ol-aflak',
  sitemap: () => import('./falak-ol-aflak/sitemap.js'),   // the site map (src/lib/sitemap/README.md)
  label: { province: 'لرستان', city: 'خرم‌آباد', place: 'قلعه فلک‌الافلاک' },
  *build(ctx) {
    const { scene, rng, noise2, fbm, renderer } = ctx; yield;
    const t0 = performance.now(), TM = {}; let tl = t0; const mark = (k) => { const n = performance.now(); TM[k] = Math.round(n - tl); tl = n; };
    scene.fog.near = 150; scene.fog.far = 7000;
    ctx.camera.near = 0.3; ctx.camera.far = 9000; ctx.camera.updateProjectionMatrix();
    const hn = noise2(3101, 256), vn = noise2(3102, 64), cn = noise2(3103, 64);
    const r = rng(3201), R = (a, b) => a + r() * (b - a), pick = (a) => a[Math.floor(r() * a.length)];
    const { hillAt, heightAt, zoneAt, lineZ } = makeLand({ noise: hn, fbm });

    // the view, a little wider than the widest screen and a phone's tall one
    const viewCams = [new PerspectiveCamera(CAM.fov * 1.12, 2.6, 1, 3000), new PerspectiveCamera(CAM_TALL.fov * 1.3 * 1.1, 0.45, 1, 3000)];
    viewCams.forEach((c, i) => { const v = i ? CAM_TALL : CAM; c.position.copy(v.pos); c.lookAt(v.look); c.updateMatrixWorld(); c.updateProjectionMatrix(); });
    const pv = new Vector3();
    const inView = (x, y, z, m = 0.05) => viewCams.some((c) => { pv.set(x, y, z).project(c); return pv.z < 1 && Math.abs(pv.x) < 1 + m && Math.abs(pv.y) < 1 + m; });
    // the key light from the left and our side: the faces toward the town lit, the right flanks of the drums in shade
    const KEY = new Vector3(-0.62, 0.6, 0.5).normalize();

    const brickT = brickTextures(); yield; const stoneT = stoneTextures(); yield; const rockT = rockTextures(); yield; const groundT = groundTextures(); yield; const openT = openingTextures(); const blockT = blockTextures(); yield;

    mark('tex');
    // ---------------------------------------------------------------- the castle
    const castle = buildShell({ noise: (a, b) => fbm(vn, a, b, 2), rnd: r }); yield;
    buildGate({ brick: castle.brick, open: castle.open, dark: castle.dark, F: castle.gate.F, c: castle.gate.c });
    const insideCastle = castle.inside;
    const outD = outDist;
    const inside = insideCastle;

    // ---------------------------------------------------------------- the road up, its walls, the paved yard, lanterns
    const masonry = new Geo(), paving = new Geo(); let masonryFence = null;
    const lamps = [];
    {
      // a wall of the same limestone blocks. S: samples along it {x, z, top, nx, nz} (n: the outer face's direction)
      const lowWall = (Q, th = 0.45) => {
        let acc = 0; const al = Q.map((q, i) => (acc += i ? Math.hypot(q.x - Q[i - 1].x, q.z - Q[i - 1].z) : 0)), n = Q.length - 1;
        const rev = ((Q[1].x - Q[0].x) * Q[0].nz - (Q[1].z - Q[0].z) * Q[0].nx) < 0, at = (u) => Math.round((rev ? 1 - u : u) * n);   // front faces out whichever way it is listed
        const side = (o, v0, sgn, k) => masonry.grid(n, 5, (u, v) => {
          const i = sgn > 0 ? at(u) : at(1 - u), q = Q[i], x = q.x + q.nx * o, z = q.z + q.nz * o, bot = Math.min(q.top - 0.3, heightAt(x + q.nx * 0.9 * sgn, z + q.nz * 0.9 * sgn) - 0.7), y = bot + (q.top - bot) * v, s = (0.72 + 0.28 * v) * k;
          return { p: [x, y, z], n: [q.nx * sgn, 0, q.nz * sgn], uv: [al[i] / 4, y / 4], c: [s, s, s] };
        });
        side(0, 0, 1, 1); side(-th, 0, -1, 0.95);
        masonry.grid(n, 1, (u, v) => { const i = at(u), q = Q[i], o = 0.07 - v * (th + 0.14); return { p: [q.x + q.nx * o, q.top + 0.13, q.z + q.nz * o], n: [0, 1, 0], uv: [al[i] / 3, v * 0.2], c: [1.1, 1.06, 1.0] }; });
        for (const [o, sgn] of [[0.07, 1], [-th - 0.07, -1]]) masonry.grid(n, 1, (u, v) => { const i = sgn > 0 ? at(u) : at(1 - u), q = Q[i]; return { p: [q.x + q.nx * o, q.top + 0.13 * v, q.z + q.nz * o], n: [q.nx * sgn, 0, q.nz * sgn], uv: [al[i] / 3, v * 0.05], c: [1.05, 1.0, 0.95] }; });
      };
      const along = (s0, s1, off, up, sgn) => { const Q = [], n = Math.ceil((s1 - s0) / 0.8); for (let k = 0; k <= n; k++) { const [x, z, h, nx, nz] = roadPoint(s0 + (s1 - s0) * k / n, off); Q.push({ x, z, top: G0 + h + up, nx: nx * sgn, nz: nz * sgn }); } return Q; };
      const sHair = ROAD_LEN - 27;                      // where the road turns west under the gate tower
      lowWall(along(0, sHair, 1.12, 0.95, 1));           // the long retaining wall on the town's side, with its parapet
      lowWall(along(sHair + 6, ROAD_LEN - 1, -1.12, 0.8, -1));   // the low wall over the planted slope
      { const P = [[10, 10.4], [6.2, 10.6], [3.2, 13.6]], Q = []; for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), n = Math.ceil(l / 0.8); for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n, dx = (P[i + 1][0] - P[i][0]) / l, dz = (P[i + 1][1] - P[i][1]) / l; Q.push({ x: P[i][0] + (P[i + 1][0] - P[i][0]) * t, z: P[i][1] + (P[i + 1][1] - P[i][1]) * t, top: G0 + YARD_H + 0.8, nx: dz, nz: -dx }); } } lowWall(Q); }
      // the paving: a strip along the road, the yard
      const nS = Math.ceil(ROAD_LEN / 0.8), nW = 6;
      paving.grid(nS, nW, (u, v) => { const [x, z, h, nx, nz, w] = roadPoint(u * ROAD_LEN, 0), o = (1 - v * 2) * w * 1.08, k = 0.94 + (fbm(vn, x * 0.3, z * 0.3, 3) - 0.5) * 0.3; return { p: [x + nx * o, G0 + h + 0.06, z + nz * o], n: [0, 1, 0], uv: [u * ROAD_LEN / 3, o / 3], c: [k, k * 0.98, k * 0.94] }; });
      flatPoly(paving, YARD, G0 + YARD_H, { tile: 3, col: (x, z) => { const k = 0.94 + (fbm(vn, x * 0.3, z * 0.3, 3) - 0.5) * 0.2; return [k, k * 0.98, k * 0.94]; } });
      for (let s = 7; s < sHair; s += 13) { const [x, z, h] = roadPoint(s, 1.0); lamps.push({ x, y: G0 + h + 2.5, z, post: [x, G0 + h, z], I: 4, L: 6.5 }); }
      for (const s of [sHair + 9, sHair + 20]) { const [x, z, h] = roadPoint(s, -1.0); lamps.push({ x, y: G0 + h + 2.5, z, post: [x, G0 + h, z], I: 4, L: 6.5 }); }
    } yield;
    // the park: a path along the hill's foot with lanterns
    const parkZ = 84;
    for (let x = -130; x < 140; x += 17) if (Math.abs(x - CAM.pos.x) > 20) lamps.push({ x, y: heightAt(x, parkZ) + 3.6, z: parkZ, post: [x, heightAt(x, parkZ), parkZ], I: 4, L: 7 });

    mark('castle+rw');
    // ---------------------------------------------------------------- the terrain
    const xs = [], zs = [];
    for (let x = -700; x <= 700;) { xs.push(x); x += Math.abs(x) < 46 ? 1 : Math.abs(x) < 96 ? 1.8 : Math.abs(x) < 300 ? 5 : 14; }
    for (let z = -700; z <= 700;) { zs.push(z); z += z > 0 && z < 86 ? 1 : z > -112 && z < 110 ? 1.8 : z > -200 ? 5 : 14; }
    const NX = xs.length, NZ = zs.length;
    const tp = new Float32Array(NX * NZ * 3), tuv = new Float32Array(NX * NZ * 2);
    for (let j = 0; j < NZ; j++) { for (let i = 0; i < NX; i++) {
      const k = j * NX + i, x = xs[i], z = zs[j];
      tp[k * 3] = x; tp[k * 3 + 1] = heightAt(x, z); tp[k * 3 + 2] = z; tuv[k * 2] = x / 5; tuv[k * 2 + 1] = z / 5;
    } yield; }
    const tidx = new Uint32Array((NX - 1) * (NZ - 1) * 6); let ti = 0;
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; tidx[ti++] = a; tidx[ti++] = c; tidx[ti++] = b; tidx[ti++] = b; tidx[ti++] = c; tidx[ti++] = d; }
    const tg = new BufferGeometry();
    tg.setAttribute('position', new Float32BufferAttribute(tp, 3)); tg.setAttribute('uv', new Float32BufferAttribute(tuv, 2));
    tg.setIndex(new Uint32BufferAttribute(tidx, 1)); yield; tg.computeVertexNormals();
    mark('terrain');
    const normalAt = (x, z, e = 0.8) => new Vector3(heightAt(x - e, z) - heightAt(x + e, z), 2 * e, heightAt(x, z - e) - heightAt(x, z + e)).normalize(); yield;
    { // colour: soil, grey rock and dry grass under the walls; the dark ivy below the ramp; the pale ramp; the lawn
      const col = new Float32Array(NX * NZ * 3), c = new Color(), nrm = tg.attributes.normal;
      const rock = new Color('#8f877a'), rockD = new Color('#6e675c'), dry = new Color('#9a8a62'), soil = new Color('#7a6a52'), grassT = new Color('#5d6a35');
      const tmpTown = new Color(), ivy = new Color('#2e3d1d'), ivyL = new Color('#46582a'), pave = new Color('#bdb3a0'), lawn = new Color('#6f8a3c'), path = new Color('#b0a898');
      for (let k = 0; k < NX * NZ; k++) { if (!(k & 1023)) yield;
        const x = tp[k * 3], y = tp[k * 3 + 1], z = tp[k * 3 + 2], ny = nrm.getY(k), zone = zoneAt(x, z), d = outD(x, z);
        const pn = fbm(vn, x * 0.05 + 3, z * 0.05, 3), pn2 = fbm(cn, x * 0.012, z * 0.012, 3), fine = fbm(cn, x * 0.3, z * 0.3, 2);
        if (zone === 'court') c.copy(pave).lerp(soil, 0.3);
        else if (zone === 'pave') c.copy(pave).multiplyScalar(0.92 + pn * 0.12);
        else if (zone === 'dry') { c.copy(dry).lerp(grassT, smooth01(0.5, 0.75, pn2) * 0.5).lerp(soil, smooth01(0.5, 0.7, pn) * 0.4).lerp(pn > 0.5 ? rock : rockD, Math.max(smooth01(0.82, 0.6, ny), smooth01(9, 2, d) * 0.5)).multiplyScalar(0.85 + fine * 0.3); }
        else if (zone === 'top') {
          c.copy(soil).lerp(dry, smooth01(0.4, 0.65, pn2)).lerp(grassT, smooth01(0.5, 0.7, pn) * 0.6);
          const steep = smooth01(0.8, 0.55, ny);
          c.lerp(pn > 0.5 ? rock : rockD, Math.max(steep * 0.8, smooth01(10, 1, d) * 0.6));
          c.multiplyScalar(0.85 + fine * 0.3);
        } else if (zone === 'ivy') c.copy(ivy).lerp(ivyL, smooth01(0.45, 0.7, pn) * 0.8).lerp(soil, smooth01(0.62, 0.8, pn2) * 0.35).multiplyScalar(0.85 + fine * 0.3);
        else if (Math.abs(z - parkZ - 1.5) < 2.2) c.copy(path).multiplyScalar(0.94 + pn * 0.1);
        else c.copy(lawn).lerp(grassT, pn * 0.5).multiplyScalar(0.85 + fine * 0.3);
        { const q = smooth01(95, 150, Math.hypot(x + 8, z + 38)) * (z > 60 ? smooth01(60, 130, Math.abs(x)) : 1); if (q > 0) c.lerp(tmpTown.set(fbm(cn, x * 0.05, z * 0.05, 2) > 0.56 ? '#6f7d4a' : '#a39a8a').multiplyScalar(0.8 + pn * 0.3), q * 0.92); }   // the town's streets and yards
        col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
      }
      tg.setAttribute('color', new Float32BufferAttribute(col, 3));
    } yield;

    // ---------------------------------------------------------------- rock: the knob of pale conglomerate with its
    // cave at the foot of the ramp wall on the right, grey ledges of the hill's rock breaking through under the walls
    const rocks = new Geo();
    const rockArgs = { rnd: r, fbm, noise: noise2(3301, 32) };
    { // the knob of pale conglomerate with its shallow cave, at the foot of the bank on the right (itto-ghaleye)
      const kx = 11.6, kz = 70.5, ky = heightAt(kx, kz);
      angularRock(rocks, { ...rockArgs, x: kx, y: ky + 0.5, z: kz, sx: 3.6, sy: 2.1, sz: 2.8, seed: 1, cuts: 6, bed: 0.5, tint: [0.98, 0.9, 0.76], yaw: -0.3, detail: 4,
        cave: { x: 0.3, y: -0.7, z: 2.4, rx: 1.5, ry: 0.75, rz: 1.6, depth: 1.3, dir: [0, 0, 1] } });
      angularRock(rocks, { ...rockArgs, x: kx + 4.2, y: ky + 1.2, z: kz - 2.5, sx: 3.6, sy: 2.8, sz: 3, seed: 2, cuts: 5, bed: 0.55, tint: [0.95, 0.88, 0.75], yaw: 0.4, detail: 4 });
      angularRock(rocks, { ...rockArgs, x: kx - 3.4, y: ky + 0.1, z: kz + 1.4, sx: 1.5, sy: 0.8, sz: 1.2, seed: 3, cuts: 4, tint: [0.92, 0.85, 0.72] });
    }
    // boulders and ledges: a few pale ones in the planting under the great tower, grey crags on the hill's bare sides and
    // under the towers behind (itto-shapurkhast-citadel from the air)
    for (const [x, z, s] of [[-10.5, 24, 1.1], [-6, 18.6, 1.3], [-1.5, 17.2, 1.0], [7, 24, 1.2], [9, 25.5, 0.9], [-14, 14, 1.2], [-3.5, 30, 0.8]]) {
      const y = heightAt(x, z), n = normalAt(x, z); angularRock(rocks, { ...rockArgs, x, y, z, sx: s * 1.6, sy: s * 0.6, sz: s, seed: 40 + x, cuts: 5, bed: 0.45, tint: [0.95, 0.9, 0.8], yaw: Math.atan2(n.x, n.z) });
    } yield;
    for (let k = 0, tries = 0; k < 30 && tries < 900; tries++) {
      const x = R(-66, 58), z = R(-104, 22), d = outD(x, z); if (d < 0.5 || d > 20 || zoneAt(x, z) !== 'dry') continue;
      const y = hillAt(x, z), s = R(1.2, 3.4) * (d < 9 ? 1.35 : 0.8), n = normalAt(x, z);
      angularRock(rocks, { ...rockArgs, x, y: y - s * 0.1, z, sx: s * R(1.1, 1.9), sy: s * R(0.55, 1.0), sz: s * R(0.7, 1.1), seed: 70 + k, detail: 1, cuts: 4 + Math.floor(r() * 3), bed: R(0.3, 0.6), yaw: Math.atan2(n.x, n.z), tint: [0.8, 0.77, 0.72].map((q) => q * R(0.9, 1.08)) });
      k++;
    }

    mark('rocks');
    // ---------------------------------------------------------------- the plants
    const veg = vegetation();
    // tints over the atlas' own colours: greens, the grey-green of the lavender-like beds, reddish barberry
    const mulc = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const SHR = [[1, 1, 1], [0.9, 0.95, 0.85], [1.1, 1.06, 0.9], [1.35, 1.25, 1.15], [1.0, 0.9, 1.0], [1.25, 1.1, 0.75]];
    const FLW = [[1.15, 0.22, 0.16], [1.2, 0.5, 0.12], [1.2, 0.95, 0.2], [0.8, 0.45, 1.05], [1.1, 0.3, 0.45], [1.15, 0.6, 0.2]];
    const JUN = [[0.78, 0.8, 0.76], [0.7, 0.74, 0.7], [0.86, 0.86, 0.78]];
    const vis = (x, y, z, m = 0.08) => inView(x, y, z, m) || inView(x, y + 2, z, m);
    const ivyT = (k) => [0.78 * k, 0.84 * k, 0.46 * k], ORANGE = [[1.75, 0.72, 0.42], [1.6, 0.85, 0.4], [1.9, 0.6, 0.45]], RED = [[2.0, 0.42, 0.55], [1.7, 0.38, 0.6]], YEL = [[1.5, 1.45, 0.45], [1.35, 1.4, 0.5]]; yield;
    { // between the walls and the long wall (itto-ghaleye): connected masses of low planting, shrubs of many greens, with
      // spreading grey-green junipers, a few drifts of rusty and dark red ground cover under the great tower
      for (let x = -44; x < 40; x += 0.8) for (let z = 1; z < 56; z += 0.8) {
        const px = x + R(-0.4, 0.4), pz = z + R(-0.4, 0.4); if (zoneAt(px, pz) !== 'top') continue;
        const py = heightAt(px, pz); if (!vis(px, py, pz)) continue;
        const d = outD(px, pz); if (d < 0.7 || roadAt(px, pz)[0] < roadAt(px, pz)[2] + 0.8) continue;
        const M = fbm(vn, px * 0.07, pz * 0.07, 3), J = fbm(cn, px * 0.085 + 11, pz * 0.085, 3), P = fbm(cn, px * 0.06 + 7, pz * 0.06 + 2, 3);
        const n = normalAt(px, pz), q = r(), view = new Vector3(CAM.pos.x - px, CAM.pos.y - py, CAM.pos.z - pz).normalize();
        if (P > 0.53 && pz < 38) { if (q < 0.5) veg.shrub(px, py, pz, R(0.35, 0.75), pick(P > 0.63 ? RED : ORANGE).map((c) => c * R(0.8, 1.05)), false, KEY); else veg.ivyMat(px, py, pz, n, R(0.6, 0.9), [1.0, 0.72, 0.42], view); }
        else if (J > 0.6) { if (q < 0.3) veg.juniper(px, py, pz, n, R(0.9, 1.6), R(0.35, 0.65), pick(JUN).map((c) => c * R(0.85, 1.1))); else if (q < 0.6) veg.shrub(px, py, pz, R(0.4, 0.8), mulc([0.85, 0.95, 0.85], R(0.8, 1.05)), false, KEY); else veg.ivyMat(px, py, pz, n, R(0.7, 1.0), ivyT(0.85), view); }
        else if (M > 0.42) { veg.ivyMat(px, py, pz, n, R(0.7, 1.05), (P < 0.46 ? [1.25, 1.2, 0.5] : [0.85, 0.98, 0.62]).map((c) => c * (0.65 + M * 1.2)), view); if (q < 0.3) veg.shrub(px, py, pz, R(0.45, 1.0), mulc(r() < 0.35 ? pick(YEL) : pick(SHR), R(0.95, 1.3)), r() < 0.05, KEY); }
        else if (q < 0.35) veg.shrub(px, py, pz, R(0.4, 0.9), mulc(r() < 0.3 ? pick(YEL) : pick(SHR), R(0.85, 1.1)), r() < 0.08, KEY);
        else if (q < 0.62) veg.grass(px, py, pz, R(0.3, 0.6), r() < 0.55, [1, 1, 1]);
      }
      // small conifers and round-headed shrubs by the road and the yard (itto-falak-ol-aflak-citadel-2019, the aerial view)
      for (const [kind, x, z, h] of [['broad', 13.5, 13, 2.2], ['broad', 19, 11.5, 2.4], ['broad', 24, 10.5, 2.4], ['broad', 28.5, 10, 2.2], ['cypress', 21, 15.5, 2.6], ['pine', 40, 21, 5], ['broad', 9, 17, 2.0]]) {
        if (roadAt(x, z)[0] < roadAt(x, z)[2] + 1.4) continue;
        const y = heightAt(x, z); if (kind === 'pine') veg.pine(x, y, z, h, [0.95, 1, 0.95], KEY); else if (kind === 'cypress') veg.cypress(x, y, z, h, [0.85, 0.9, 0.85], KEY); else veg.broadleaf(x, y, z, h, [1.05, 1.15, 0.8], KEY);
      }
    } yield;
    { // below the long wall: dense ivy with the long arching branches of spreading junipers, silvery shrubs, bright grass at the right
      for (let x = -56; x < 28; x += 0.75) for (let z = 14; z < parkZ - 4; z += 0.75) {
        const px = x + R(-0.35, 0.35), pz = z + R(-0.35, 0.35); if (zoneAt(px, pz) !== 'ivy') continue;
        const py = heightAt(px, pz); if (py < 0.35 || !vis(px, py, pz, 0.06)) continue;
        const n = normalAt(px, pz), pn = fbm(vn, px * 0.09 + 3, pz * 0.09, 3), j = fbm(cn, px * 0.11 + 1, pz * 0.11 + 5, 3), gr = smooth01(6, 11, px - (pz - 60) * 0.25);
        const view = new Vector3(CAM.pos.x - px, CAM.pos.y - py, CAM.pos.z - pz).normalize();
        if (r() < gr) { veg.grass(px, py, pz, R(0.5, 1.0), r() < 0.12, [1.05, 1.25, 0.75]); if (r() < 0.6) veg.grass(px + 0.3, py, pz + 0.2, R(0.4, 0.8), false, [1.1, 1.25, 0.8]); continue; }
        veg.ivyMat(px, py, pz, n, R(0.75, 1.1), ivyT(0.7 + pn * 0.6), view);
        if (r() < 0.5) veg.ivyMat(px + R(-0.3, 0.3), py + 0.12, pz + R(-0.3, 0.3), n, R(0.55, 0.85), ivyT(0.95 + pn * 0.5), view);
        if (j > 0.53 && pz < 71 && r() < 0.2) veg.juniper(px, py, pz, n, R(1.0, 1.9), R(0.5, 0.9), [0.66 * R(0.85, 1.1), 0.84 * R(0.9, 1.1), 0.5]);
        else if (r() < 0.02) veg.shrub(px, py, pz, R(0.7, 1.4), mulc(r() < 0.5 ? [1.0, 1.05, 0.95] : pick(SHR), 0.95), false, KEY);
      }
    } yield;
    // ivy hanging over the long wall: whole curtains on its right half, single tongues on the left
    { const at = (s) => { const [x, z, h, nx, nz] = roadPoint(s, 1.12); return { x: x + nx * 0.08, z: z + nz * 0.08, top: G0 + h + 1.08, nx, nz }; };
      for (let s = 3; s < ROAD_LEN - 30; s += R(0.9, 2.2)) {
        const q = at(s), dens = smooth01(-10, 5, q.x); if (r() > 0.07 + dens * 0.75 || q.x > 12) continue;
        const f = new Vector3(q.nx, 0, q.nz), t = new Vector3(q.nz, 0, -q.nx), hgt = q.top - heightAt(q.x + q.nx * 1.0, q.z + q.nz * 1.0); if (hgt < 0.8 || !vis(q.x, q.top, q.z)) continue;
        veg.ivyCurtain(new Vector3(q.x, q.top + 0.1, q.z), f, t, R(1.4, 3), hgt * R(0.45, 1.0), [0.8, 0.9, 0.62].map((c) => c * R(0.85, 1.15)));
      }
    }
    // the park: pines and cypresses to the left as in the photos, broadleaf trees, shrubs by the path
    const trees = [
      ['pine', -9.2, 55, 9.5], ['pine', -6.8, 57.5, 8.6], ['pine', -11.6, 58, 7.6], ['pine', -17.5, 60, 11.5], ['pine', -21, 56, 10], ['cypress', -24.5, 60, 9], ['pine', -29, 63, 12], ['cypress', -14.5, 62.5, 6],
      ['broad', -2.9, 62.5, 2.7], ['pine', -36, 60, 11], ['pine', -46, 55, 12], ['pine', -55, 60, 13], ['cypress', -41, 66, 9], ['broad', -60, 48, 8], ['pine', -66, 36, 12],
      ['pine', 34, 66, 9], ['broad', 42, 60, 7], ['cypress', 48, 66, 8], ['pine', 56, 58, 11], ['broad', 66, 50, 8], ['pine', 72, 40, 11],
      ['broad', -66, -40, 9], ['broad', -72, -58, 10], ['broad', -58, -86, 9], ['pine', -40, -112, 10], ['broad', 10, -112, 9], ['broad', 44, -92, 8], ['pine', 66, -76, 11], ['broad', 72, -40, 9],
    ];
    const PG = [[1, 1, 1], [0.9, 0.95, 0.92], [1.08, 1.05, 1.0]];
    for (const [kind, x, z, h] of trees) {
      const y = heightAt(x, z); if ( Math.hypot(x - CAM.pos.x, z - CAM.pos.z) < 24) continue;
      if (kind === 'pine') veg.pine(x, y, z, h, pick(PG), KEY);
      else if (kind === 'cypress') veg.cypress(x, y, z, h, pick(PG).map((c) => c * 0.9), KEY);
      else veg.broadleaf(x, y, z, h, mulc(pick(SHR), 1.1), KEY);
    }
    for (let x = -140; x < 150; x += R(9, 16)) {   // along the park path, clear of the view of the castle
      const z = parkZ + R(5, 12), y = heightAt(x, z); if (Math.abs(x - CAM.pos.x) < 24) continue;
      const q = r(), h = R(7, 12);
      if (q < 0.35) veg.cypress(x, y, z, h, pick(PG), KEY); else if (q < 0.65) veg.pine(x, y, z, h, pick(PG), KEY); else veg.broadleaf(x, y, z, h * 0.8, mulc(pick(SHR), 1.1), KEY);
    }
    for (let x = -34; x < 34; x += R(0.7, 1.5)) {   // shrubs behind the fence
      const z = R(74.5, 76), y = heightAt(x, z); if (Math.abs(x - 11) < 4.5) continue;
      veg.shrub(x, y, z, R(0.5, 1.1), mulc(r() < 0.3 ? pick(RED) : pick(SHR), R(0.85, 1.1)), r() < 0.1, KEY);
    }
    { const f = parkFence({ z: 77.5, x0: -34, x1: 34, y: (x, z) => heightAt(x, z) }); masonryFence = f; for (const l of f.lamps) lamps.push(l); }
    mark('veg'); yield;
    const vegG = veg.build();
    // ---------------------------------------------------------------- lantern posts
    const posts = new Geo(), glass = new Geo(); if (masonryFence) glass.idx = masonryFence.glass.idx, glass.p = masonryFence.glass.p, glass.n = masonryFence.glass.n, glass.uv = masonryFence.glass.uv, glass.c = masonryFence.glass.c, glass.vc = masonryFence.glass.vc;
    for (const l of lamps) if (l.post) {
      const [x, y, z] = l.post; posts.setFrame(new Vector3(x, y, z), new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1));
      const pu = () => [0, 0], h = l.y - y, k = [0.12, 0.12, 0.12];
      posts.box(-0.08, 0.08, -0.3, 0.5, -0.08, 0.08, 'flrb', pu, () => k); posts.box(-0.035, 0.035, 0.5, h - 0.2, -0.035, 0.035, 'flrb', pu, () => k);
      glass.setFrame(new Vector3(x, y, z), new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)); glass.box(-0.1, 0.1, h - 0.18, h + 0.16, -0.1, 0.1, 'flrb', pu, () => [1, 0.9, 0.7]); posts.box(-0.15, 0.15, h + 0.16, h + 0.2, -0.15, 0.15, 'flrbtd', pu, () => k); posts.box(-0.08, 0.08, h + 0.2, h + 0.32, -0.08, 0.08, 'flrbt', pu, () => k); posts.box(-0.13, 0.13, h - 0.22, h - 0.18, -0.13, 0.13, 'flrbd', pu, () => k);
    }

    // ---------------------------------------------------------------- night: floodlights baked per vertex
    const GOLD = [1.0, 0.45, 0.13], SODIUM = [1.0, 0.6, 0.28], HOT = [1.0, 0.78, 0.35];
    // the floods: shorter reach so the light fades up the walls (the crowns darker), each lamp a little different in
    // strength and warmth
    const floods = [], hots = [];
    // the floodlights in the ground round the feet of the towers and along the walls, on the sides the town sees
    const GC = () => (r() < 0.5 ? GOLD : [1.0, 0.42 + r() * 0.12, 0.1 + r() * 0.06]);
    for (const t of TOWERS) {
      const [tx, tz] = S(...t.c), rr = t.r0 + 1.3, n = Math.round(rr * 1.35);
      for (let i = 0; i < n; i++) {
        const th = (i + R(0.2, 0.8)) / n * 6.283, x = tx + Math.cos(th) * rr, z = tz + Math.sin(th) * rr; if (outD(x, z) < 0.6 || z < -80 && Math.sin(th) < 0) continue;
        const y = heightAt(x, z) + 0.3; floods.push({ x, y, z, I: R(1.7, 2.9), L: R(4.6, 6.6), beam: R(3, 4.6), c: GC() });
        if (r() < 0.55) hots.push({ x, y, z, I: R(6, 10), L: 2.3, beam: 2.4, c: HOT, s: 1.6 });
      }
    }
    for (const id in castle.walls) for (const F of castle.walls[id]) for (let s = 2; s < F.len; s += 4.2) {
      const x = F.o[0] + F.r[0] * s + F.n[0] * 1.5, z = F.o[1] + F.r[1] * s + F.n[1] * 1.5; if (outD(x, z) < 0.5) continue;
      floods.push({ x, y: heightAt(x, z) + 0.3, z, I: R(1.3, 2.3), L: R(4.6, 6.2), beam: R(3, 4.6), c: GC() });
    }
    // the lamps on the step of the great tower (itto-night-view)
    { const [tx, tz] = S(...TOWERS[7].c); for (const a of [2.5, 1.95, 1.36, 0.8]) { const x = tx + Math.cos(a) * 7.7, z = tz + Math.sin(a) * 7.7; hots.push({ x, y: G0 - 0.7, z, I: 5.5, L: 2.3, beam: 2, c: HOT, s: 2.4 }); floods.push({ x, y: G0 - 0.7, z, I: 2, L: 4.2, beam: 2.6, c: GOLD }); } }
    // small cool-white lamps along both edges of the road
    const COOL = [0.82, 0.9, 1.0], bollards = [];
    for (let s = 2; s < ROAD_LEN; s += 4) for (const sd of [-0.92, 0.92]) { const [x, z, h] = roadPoint(s, sd); bollards.push({ x, y: G0 + h + 0.45, z, I: 2.0, L: 1.6, c: COOL, s: 1.2 }); }
    function bakeLamps(g, list, faceK = 0.65) {
      const p = g.attributes.position, n = g.attributes.normal, out = new Float32Array(p.count * 3);
      const CELLS = 24, grid = new Map();
      for (const l of list) {
        const ext = l.L * 4;
        for (let gx = Math.floor((l.x - ext) / CELLS); gx <= Math.floor((l.x + ext) / CELLS); gx++) for (let gz = Math.floor((l.z - ext) / CELLS); gz <= Math.floor((l.z + ext) / CELLS); gz++) {
          const k = gx * 10007 + gz; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(l);
        }
      }
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), cell = grid.get(Math.floor(x / CELLS) * 10007 + Math.floor(z / CELLS)); if (!cell) continue;
        let ar = 0, ag = 0, ab = 0;
        for (const l of cell) {
          const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2r = dx * dx + dy * dy + dz * dz;
          // a floodlight's beam is narrow sideways and long upward: weigh the distance so: pools and shafts of light
          // with dark between, not an even wash
          const d2 = l.beam ? (dx * dx + dz * dz) * l.beam + Math.max(0, -dy) * Math.max(0, -dy) / l.beam + Math.max(0, dy) * Math.max(0, dy) * 4 : d2r;
          if (d2 > l.L * l.L * 16) continue;
          const d = Math.sqrt(d2r) + 1e-3, nd = (n.getX(i) * dx + n.getY(i) * dy + n.getZ(i) * dz) / d;
          if (nd < -0.15) continue;
          const f = (Math.max(0, nd) * faceK + (1 - faceK)) * Math.min(1, (nd + 0.15) / 0.4);
          const a = l.I * f / (1 + d2 / (l.L * l.L)) * (1 - d2 / (l.L * l.L * 16));
          const c = l.c || GOLD; ar += a * c[0]; ag += a * c[1]; ab += a * c[2];
        }
        out[i * 3] = ar; out[i * 3 + 1] = ag; out[i * 3 + 2] = ab;
      }
      g.setAttribute('aLamp', new Float32BufferAttribute(out, 3));
    }
    const nightU = { uNight: { value: 0 } };
    // weathering, per pixel from the world position: rain streaks down from the merlons and the joints, damp and
    // soot-dark patches, paler lime-washed repairs, newer brick in square-edged patches, the foot darker
    const WEATHER = `
      float wh21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float wvn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(wh21(i), wh21(i + vec2(1.0, 0.0)), f.x), mix(wh21(i + vec2(0.0, 1.0)), wh21(i + 1.0), f.x), f.y); }
      vec3 weather(vec3 wp){
        float s = wp.x * 0.73 + wp.z * 0.69;
        float streak = wvn(vec2(s * 2.3, wp.y * 0.06)) * wvn(vec2(s * 0.7 + 4.0, wp.y * 0.11));
        float big = wvn(vec2(s * 0.09, wp.y * 0.07) + 7.0) * 0.6 + wvn(vec2(s * 0.3, wp.y * 0.25) + 3.0) * 0.4;
        float rep = smoothstep(0.62, 0.72, wvn(vec2(s * 0.22, wp.y * 0.35) + 17.0)); float band = smoothstep(0.55, 0.85, wvn(vec2(s * 0.05, wp.y * 1.9)));
        float k = 1.0 - 0.14 * band - 0.42 * smoothstep(0.3, 0.75, streak) - 0.18 * smoothstep(0.55, 0.8, big) + 0.1 * smoothstep(0.62, 0.78, wvn(vec2(s * 0.6, wp.y * 0.5) + 11.0));
        vec3 c = vec3(k, k * 0.985, k * 0.97);
        c *= mix(vec3(1.0), vec3(1.09, 1.02, 0.92), rep);
        return c;
      }`;
    const nightPatch = (m, k = 1.6, weather = false) => {
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, nightU);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLamp; varying vec3 vLamp; varying vec3 vWP;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLamp = aLamp; vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLamp; varying vec3 vWP; uniform float uNight;\n${weather ? WEATHER : ''}`)
          .replace('#include <map_fragment>', `#include <map_fragment>\n${weather ? 'diffuseColor.rgb *= weather(vWP);' : ''}`)
          .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nreflectedLight.directDiffuse += diffuseColor.rgb * min(vLamp, vec3(7.0)) * uNight * ${k.toFixed(2)};`);
      };
      return m;
    };
    // shadows from the sun, baked into the vertex colours; only points whose ray toward the sun can meet the castle
    const SB = { x0: -56, x1: 44, z0: -96, z1: 26, y1: G0 + 8 };
    if (KEY.x > 0) SB.x0 -= 30; else SB.x1 += 30;
    if (KEY.z > 0) SB.z0 -= 30; else SB.z1 += 30;
    function bakeShadows(g, strength) {
      const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        if (n.getX(i) * KEY.x + n.getY(i) * KEY.y + n.getZ(i) * KEY.z < -0.05) continue;
        if (x < SB.x0 || x > SB.x1 || z < SB.z0 || z > SB.z1 || y > SB.y1) continue;
        let lit = 1;
        for (let k = 0; k < 12; k++) {
          const d = 0.6 + k * k * 0.45 + k * 1.2;
          if (y + KEY.y * d > SB.y1) break;
          if (inside(x + KEY.x * d + n.getX(i) * 0.2, y + KEY.y * d + n.getY(i) * 0.2, z + KEY.z * d + n.getZ(i) * 0.2)) { lit = 0; break; }
        }
        if (!lit) { const s = 1 - strength; c.setXYZ(i, c.getX(i) * s, c.getY(i) * s, c.getZ(i) * s * 1.06); }
      }
      c.needsUpdate = true;
    }

    mark('posts');
    // ---------------------------------------------------------------- meshes and materials
    const brickG = castle.brick.build(), stoneG = castle.stone.build(), masonG = masonry.build(), rockG = rocks.build(), paveG = paving.build();
    const castleLights = [...floods, ...hots];
    for (const g of [brickG, stoneG, masonG, paveG]) { bakeShadows(g, 0.45); bakeLamps(g, castleLights); yield; }
    bakeShadows(tg, 0.4); yield; bakeShadows(rockG, 0.4);
    mark('bakeCastle');
    const lampList = [...lamps.map((l) => ({ x: l.x, y: l.y, z: l.z, I: l.I * 2.6, L: 4.2, c: SODIUM })), ...bollards];
    const groundLights = [...floods.map((f) => ({ ...f, beam: 0, I: f.I * 0.25, L: f.L * 0.4 })), ...hots.map((f) => ({ ...f, beam: 0, I: f.I * 0.6 })), ...lampList]; yield;
    bakeLamps(tg, groundLights, 0.8); yield;
    bakeLamps(paveG, groundLights, 0.8);
    bakeLamps(rockG, [...floods.map((f) => ({ ...f, I: f.I * 0.08, L: f.L * 0.4 })), ...lampList.map((l) => ({ ...l, I: l.I * 0.3 }))], 0.8); yield;
    bakeLamps(vegG.cards, groundLights, 0.5); yield; bakeLamps(vegG.wood, groundLights, 0.6);
    // the lantern light on the masonry too
    { const a = masonG.attributes.aLamp.array, tmp = masonG.clone(); bakeLamps(tmp, lampList, 0.8); const b = tmp.attributes.aLamp.array; for (let i = 0; i < a.length; i++) a[i] += b[i]; }

    mark('bakeRest');
    const brickMat = nightPatch(new MeshStandardMaterial({ map: brickT.map, normalMap: brickT.normalMap, roughnessMap: brickT.roughnessMap, vertexColors: true, roughness: 1, metalness: 0 }), 3.5, true);
    brickMat.normalScale.set(0.55, 0.55);
    const stoneMat = nightPatch(new MeshStandardMaterial({ map: stoneT.map, normalMap: stoneT.normalMap, roughnessMap: stoneT.roughnessMap, vertexColors: true, roughness: 1, metalness: 0 }), 3.5, true); stoneMat.roughnessMap = null; stoneMat.roughness = 0.97;
    stoneMat.normalScale.set(0.3, 0.3);
    const masonMat = nightPatch(new MeshStandardMaterial({ map: blockT.map, normalMap: blockT.normalMap, roughnessMap: blockT.roughnessMap, vertexColors: true, roughness: 1, metalness: 0 }), 1.6);
    masonMat.normalScale.set(0.7, 0.7);
    const terrainMat = nightPatch(new MeshStandardMaterial({ map: groundT.map, normalMap: groundT.normalMap, vertexColors: true, roughness: 0.97, metalness: 0 }), 1.4);
    const rockMat = nightPatch(new MeshStandardMaterial({ map: rockT.map, normalMap: rockT.normalMap, roughnessMap: rockT.roughnessMap, vertexColors: true, roughness: 1, metalness: 0 }), 1.4);
    rockMat.normalScale.set(1.5, 1.5);
    const brickMesh = new Mesh(brickG, brickMat), stoneMesh = new Mesh(stoneG, stoneMat), masonMesh = new Mesh(masonG, masonMat), terrainMesh = new Mesh(tg, terrainMat), rockMesh = new Mesh(rockG, rockMat);
    const paveMat = nightPatch(new MeshStandardMaterial({ map: blockT.map, normalMap: blockT.normalMap, vertexColors: true, roughness: 0.95, metalness: 0 }), 1.4); paveMat.normalScale.set(0.6, 0.6);
    const paveMesh = new Mesh(paveG, paveMat);
    scene.add(brickMesh, stoneMesh, masonMesh, terrainMesh, rockMesh, paveMesh);
    const openMat = new MeshStandardMaterial({ map: openT.map, alphaTest: 0.5, roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const openG = castle.open.build(); scene.add(new Mesh(openG, openMat));
    const darkMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.3 });
    scene.add(new Mesh(castle.dark.build(), darkMat));
    const postMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 });
    scene.add(new Mesh(posts.build(), postMat));
    const glassMat = new MeshBasicMaterial({ vertexColors: true }); scene.add(new Mesh(glass.build(), glassMat));
    if (masonryFence) { scene.add(new Mesh(masonryFence.iron.build(), postMat)); const g = masonryFence.brick.build(); bakeLamps(g, lampList, 0.7); scene.add(new Mesh(g, masonMat)); }
    const vegU = { uTime: { value: 0 }, uNight: nightU.uNight }; yield;
    const vegMat = vegMaterial(vegU); yield;
    const vegMesh = new Mesh(vegG.cards, vegMat); vegMesh.frustumCulled = false; scene.add(vegMesh);
    const woodMat = nightPatch(new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: DoubleSide }), 1.3);
    scene.add(new Mesh(vegG.wood, woodMat));

    // ---------------------------------------------------------------- the setting: the Zagros ridges round the town
    // (bare limestone, grey-buff, ribbed by gullies, hazy with distance) and the town's flat-roofed blocks at the
    // sides of the hill
    const far = (() => {
      const pos = [], col = [], idx = [];
      const ring = (dist, hgt, seed, c0, bump = 0, foot = 0.4) => {
        const NA = 900, NV = 18, base = pos.length / 3;
        for (let j = 0; j <= NV; j++) for (let i = 0; i <= NA; i++) {
          const a = -Math.PI + i / NA * 2 * Math.PI, v = j / NV;   // a: angle round the view (0 = straight ahead)
          const ca = Math.cos(a), sa = Math.sin(a), ridge = Math.pow(fbm(hn, ca * 2.2 + seed, sa * 2.2 + seed, 5), 1.6) * 1.9 + fbm(hn, ca * 8 + seed, sa * 8 + 4.4, 5) * 0.42;
          const gully = (fbm(hn, Math.abs(a) * 60 + seed + (a < 0 ? 31 : 0), v * 2, 4) - 0.5);
          const top = hgt * (ridge + bump * Math.exp(-Math.pow((a - 0.4) / 0.22, 2)));
          const y = top * Math.pow(Math.sin(v * Math.PI * 0.5), 0.8) + gully * top * 0.22 * Math.sin(v * Math.PI) - 6 * (1 - v);
          const d = dist * (1 - foot * Math.pow(1 - v, 1.4)) - gully * dist * 0.06 * Math.min(1, v * 3);   // spurs reach out, gullies cut back
          pos.push(CAM.pos.x + Math.sin(a) * d, y, CAM.pos.z - Math.cos(a) * d);
          const k = 0.8 + 0.2 * v + gully * 0.45;
          col.push(c0[0] * k, c0[1] * k, c0[2] * k);
        }
        for (let j = 0; j < NV; j++) for (let i = 0; i < NA; i++) { const q = base + j * (NA + 1) + i; idx.push(q, q + 1, q + NA + 1, q + 1, q + NA + 2, q + NA + 1); }
      };
      ring(2600, 300, 3.1, [0.86, 0.8, 0.72], 0.7, 0.78);
      ring(5200, 620, 7.7, [0.72, 0.74, 0.78]);
      const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
      g.setIndex(idx); g.computeVertexNormals();
      const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i));
      const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1, map: rockT.map, emissive: 0x8a96a8, emissiveIntensity: 0.4 });
      const mesh = new Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh); return m;
    })(); yield;
    const town = new Geo(), townLights = [];
    for (let k = 0; k < 900; k++) {   // blocks of 2-6 floors beyond the hill, either side
      const side = r() < 0.35 ? -1 : 1, x = side * R(80, 620) + 8, z = R(-620, 240), y = heightAt(x, z) - 0.5;
      if (outD(x, z) < 52 || z > 0 && Math.abs(x) < 110 || Math.hypot(x, z - 99) < 330 && (inView(x, y + 3, z, 0.12) || inView(x, y + 14, z, 0.12))) continue;
      const w = R(9, 22), dpt = R(9, 18), fl = 2 + Math.floor(r() * 5), h = fl * 3.2, yaw = R(-0.2, 0.2);
      town.setFrame(new Vector3(x, y, z), new Vector3(Math.cos(yaw), 0, Math.sin(yaw)), new Vector3(0, 1, 0), new Vector3(-Math.sin(yaw), 0, Math.cos(yaw)));
      const tone = pick([[0.86, 0.82, 0.74], [0.78, 0.72, 0.62], [0.9, 0.88, 0.84], [0.72, 0.62, 0.52], [0.8, 0.8, 0.78]]).map((c) => c * R(0.9, 1.05));
      town.box(-w / 2, w / 2, -1, h, -dpt / 2, dpt / 2, 'flrbt', (f, x, yy, zz) => f === 't' ? [0.02, 0.5] : [Math.round(((f === 'l' || f === 'r') ? zz * 2 / dpt : x * 2 / w) * Math.round(((f === 'l' || f === 'r') ? dpt : w) / 6.4)), Math.max(0, yy) / 3.2], (f) => f === 't' ? tone.map((c) => c * 0.9) : f === 'f' ? tone : tone.map((c) => c * 0.8));
      for (let f = 0; f < fl; f++) for (let wx = -w / 2 + 1.5; wx < w / 2 - 1; wx += 3.2) if (r() < 0.32) townLights.push(x + wx * Math.cos(yaw) - Math.sin(yaw) * (dpt / 2 + 0.2), y + f * 3.2 + 1.6, z + wx * Math.sin(yaw) + Math.cos(yaw) * (dpt / 2 + 0.2));
    }
    const townMat = new MeshStandardMaterial({ map: townTexture(), vertexColors: true, roughness: 0.95, metalness: 0 });
    scene.add(new Mesh(town.build(), townMat));

    mark('mats+setting');
    // ---------------------------------------------------------------- night lights: lanterns, the floods' hot spots
    const pxU = { value: 1 };
    const lampMat = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false,
      uniforms: { uNight: nightU.uNight, uPx: pxU },
      vertexShader: `attribute vec3 aCol; attribute float aSize; uniform float uPx; varying vec3 vC;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vC = aCol;
          gl_PointSize = max(2.5 * uPx, uPx * 900.0 / -mv.z * aSize); }`,
      fragmentShader: `uniform float uNight; varying vec3 vC;
        void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard;
          float core = exp(-d * d * 60.0), halo = exp(-d * 4.5) * (1.0 - d);
          vec3 c = mix(vec3(1.0), vC, 0.35) * core * 1.5 + vC * halo * 0.55;
          gl_FragColor = vec4(c * uNight, 1.0); }`,
    });
    const lampG = new BufferGeometry(), lpp = [], lpc = [], lps = [];
    for (const l of lamps) { lpp.push(l.x, l.y, l.z); lpc.push(...SODIUM); lps.push(5); }
    for (const f of [...hots, ...bollards]) { lpp.push(f.x, f.y, f.z); lpc.push(...f.c); lps.push(f.s); }
    for (let i = 0; i < townLights.length; i += 3) { lpp.push(townLights[i], townLights[i + 1], townLights[i + 2]); lpc.push(...pick([[1, 0.85, 0.6], [1, 0.95, 0.85], [0.85, 0.9, 1], [1, 0.7, 0.4]])); lps.push(1.2); }
    lampG.setAttribute('position', new Float32BufferAttribute(lpp, 3)); lampG.setAttribute('aCol', new Float32BufferAttribute(lpc, 3)); lampG.setAttribute('aSize', new Float32BufferAttribute(lps, 1));
    const lampPts = new Points(lampG, lampMat); lampPts.frustumCulled = false; lampPts.renderOrder = 3; scene.add(lampPts);

    if (/[?&]debug=1/.test(location.search)) window.__falak = { TM, buildMs: Math.round(performance.now() - t0), cards: vegG.count, floods: floods.length, hots: hots.length, lamps: lamps.length, tris: () => renderer.info.render.triangles };

    // ---------------------------------------------------------------- colours, day and night
    const tmpC = new Color();
    let ins = null;
    // the opening view, down in the park, never sees the inside (asked of the drawing camera, a frame behind)
    terrainMesh.onBeforeRender = (q, w, cam) => { if (ins && cam.isPerspectiveCamera) ins.show(cam.position.y > 10); };
    const outline = [[-52, 12], [36, 12], [36, -62], [16, -98], [-52, -98]];
    const within = () => { if (!ins) { ins = buildInside({ vegMat, woodMat, castle, bakeLamps, nightPatch, rnd: rng(3301), KEY, nightU }); scene.add(ins.group); if (window.__falak) window.__falak.insideMs = ins.ms; } ins.show(true); return ins; };   // shown while its floors are read; hidden again by the next frame down in the park
    const viewCam = { pos: CAM.pos.clone(), look: CAM.look.clone(), fov: CAM.fov };
    return {
      camera: viewCam,
      sky: { ndc: SUN_NDC, heading: 165 },
      flock: { yMin: 34, yMax: 56, zMin: -30, zMax: 30 },
      // explore mode (src/explore.js): the park, the slope, the ramp, the landing and the road round the bastion on foot;
      // the castle's walls and towers stand in the height field as cliffs
      // explore mode (src/explore.js): the park, the road, the gate, the courts, the rooms and the roofs on foot. The inside
      // is made when its floors are first asked for.
      explore: {
        bounds: [[-80, 108], [80, 108], [80, -124], [-80, -124]],
        turn: -TURN, cell: 0.16, radius: 0.28, head: 1.75, startLevel: 'g',
        ground: () => { const { M } = within(); return [terrainMesh, paveMesh, M.pave, M.floor, M.wayFloor, M.stair, M.steps]; },
        solids: () => { const { M } = within(); return [masonMesh, rockMesh, brickMesh, stoneMesh, M.wall, M.front, M.kerb, M.trim, M.wayIn, M.wayOut, M.wayStone, M.wayWood, M.cases, M.pane, M.trunk, M.roofBrick]; },
        levels: [{ id: 'roof', bounds: outline, cell: 0.14, ground: () => { const { M } = within(); return [M.roof, M.roofSteps, M.stair]; }, solids: () => { const { M } = within(); return [brickMesh, M.wayIn, M.roofBrick, M.roofWood]; } }],
        fly: { maxY: 100, up: 22 }, debug: /[?&]debug=1/.test(location.search),
      },
      update(t, dt, camera) {
        const v = camera.aspect < 0.8 ? CAM_TALL : CAM;
        if (viewCam.fov !== v.fov) {
          viewCam.pos.copy(v.pos); viewCam.look.copy(v.look); viewCam.fov = v.fov;
          camera.fov = v.fov * (camera.aspect < 0.8 ? 1.3 : 1); camera.updateProjectionMatrix();
        }
        vegU.uTime.value = t;
        pxU.value = renderer.domElement.height / 900;
      },
      applyColors(col, night) {
        const { hemi, back, key } = ctx.lights;
        hemi.intensity = MathUtils.lerp(1.0, 0.5, night);
        key.position.copy(KEY).multiplyScalar(300); key.intensity = MathUtils.lerp(3.1, 0.35, night); key.color.set(0xfff0dc).lerp(tmpC.set(0x9fb4d8), night);
        back.intensity = MathUtils.lerp(0.4, 0.25, night);
        nightU.uNight.value = night; if (ins) ins.colors(night); glassMat.color.setScalar(MathUtils.lerp(0.62, 1.25, night));
        const d = MathUtils.lerp(1, 0.13, night);
        brickMat.color.setRGB(2.0, 1.88, 1.7).multiplyScalar(d).lerp(tmpC.setScalar(d), night); stoneMat.color.setRGB(1.6, 1.52, 1.42).multiplyScalar(d).lerp(tmpC.setScalar(d), night); masonMat.color.setScalar(MathUtils.lerp(1, 0.45, night)); rockMat.color.setScalar(MathUtils.lerp(1, 0.22, night));
        paveMat.color.setScalar(MathUtils.lerp(1.15, 0.35, night)); terrainMat.color.setRGB(1, 1, 1).lerp(tmpC.setRGB(0.2, 0.22, 0.3), night);
        openMat.color.setScalar(MathUtils.lerp(1, 0.5, night)); darkMat.color.setScalar(MathUtils.lerp(1, 0.3, night));
        vegMat.color.setRGB(1, 1, 1).lerp(tmpC.setRGB(0.16, 0.18, 0.26), night); woodMat.color.setScalar(MathUtils.lerp(1, 0.35, night));
        far.color.setRGB(0.74, 0.76, 0.82).multiplyScalar(MathUtils.lerp(1, 0.2, night)); far.emissiveIntensity = MathUtils.lerp(0.4, 0.02, night);
        townMat.color.setScalar(MathUtils.lerp(1, 0.12, night));
      },
    };
  },
};
