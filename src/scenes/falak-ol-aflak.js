// Falak-ol-Aflak (فلک‌الافلاک), Khorramabad, Lorestan: the Sasanian fortress on its steep rock in the middle of the city,
// seen from the classic spot in the park below its entrance side. On the hill top, the castle of honey-buff brick over
// rubble-stone footings: the great two-tiered corner tower in the middle, the tall slim tower and a long receding wall
// to the left, then a lower curtain, the gate block with its two tall latticed windows, its arched door and plaque,
// and the big round tower on the right, all crowned with round-headed merlons. Below them the slope of grey rock,
// shrubs and flowers; the long diagonal retaining wall of the ramp that climbs to the gate, its foot hidden in ivy;
// a knob of pale conglomerate on the right; pines and cypresses at the park's edge; lanterns along the paths.
// By night the castle is floodlit gold from the foot of its walls against the dark sky, the hill black below it.
import {
  Vector3, Color, Mesh, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Points, ShaderMaterial,
  AdditiveBlending, PerspectiveCamera, Uint32BufferAttribute, MathUtils, DoubleSide,
} from 'three';
import { brickTextures, stoneTextures, rockTextures, groundTextures, openingTextures, blockTextures } from './falak-ol-aflak/textures.js';
import { buildCastle } from './falak-ol-aflak/castle.js';
import { Geo } from './falak-ol-aflak/geo.js';
import { vegetation, vegMaterial } from './falak-ol-aflak/veg.js';
import { angularRock } from './falak-ol-aflak/rocks.js';

// ------------------------------------------------------------------ the shape of the place (metres)
// x to the right along the entrance front, z toward the camera (the town), y up; the park is at y = 0.
const CAM = { pos: new Vector3(22, 5, 108), look: new Vector3(13, 29, 0), fov: 38 };
// a tall phone screen: a little further back and lower, aimed between the great tower and the gate, wider, so the
// great tower and the gate block stand together in the frame (the engine multiplies fov by 1.3 when portrait)
const CAM_TALL = { pos: new Vector3(16, 5, 108), look: new Vector3(15, 45, 0), fov: 46 };
const SUN_NDC = [-0.72, 0.84];   // the sun (by night the moon) high on the left, over the slim tower
const G0 = 32;                   // the hill top (the castle's courtyards) above the park
const smooth01 = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// the hill top: a rounded rectangle behind the entrance front; d = distance outside it
const plateauD = (x, z) => {
  const qx = Math.abs(x + 6) - 64 + 14, qz = Math.abs(z + 26) - 24 + 14;
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - 14;
};
// the retaining wall of the ramp: from low on the left to high on the right
const RW = { a: [-95, 64], b: [52, 21] };
const rwLen = Math.hypot(RW.b[0] - RW.a[0], RW.b[1] - RW.a[1]), rwR = [(RW.b[0] - RW.a[0]) / rwLen, (RW.b[1] - RW.a[1]) / rwLen];
const rwAt = (x, z) => { const dx = x - RW.a[0], dz = z - RW.a[1]; return [dx * rwR[0] + dz * rwR[1], -(dx * -rwR[1] + dz * rwR[0])]; };   // [along, uphill distance]

// the paved landing before the gate (itto-falakolaflak-shapurkhast-citadel) and the road that leaves it to the right,
// wraps the right bastion and comes down to the top of the long ramp wall
const LY = G0 + 0.2;
const LAND = { x0: 9, x1: 38, z0: -3, z1: 7.5 };
const landD = (x, z) => { const qx = Math.max(LAND.x0 - x, x - LAND.x1, 0), qz = Math.max(LAND.z0 - z, z - LAND.z1, 0); return Math.hypot(qx, qz) + Math.min(Math.max(LAND.x0 - x, x - LAND.x1, LAND.z0 - z, z - LAND.z1), 0); };

export default {
  id: 'falak-ol-aflak',
  sitemap: () => import('./falak-ol-aflak/sitemap.js'),   // the site map (src/lib/sitemap/README.md)
  label: { province: 'لرستان', city: 'خرم‌آباد', place: 'قلعه فلک‌الافلاک' },
  build(ctx) {
    const { scene, rng, noise2, fbm, renderer } = ctx;
    const t0 = performance.now(), TM = {}; let tl = t0; const mark = (k) => { const n = performance.now(); TM[k] = Math.round(n - tl); tl = n; };
    scene.fog.near = 150; scene.fog.far = 7000;
    ctx.camera.near = 1; ctx.camera.far = 9000; ctx.camera.updateProjectionMatrix();
    const hn = noise2(3101, 256), vn = noise2(3102, 64), cn = noise2(3103, 64);
    const r = rng(3201), R = (a, b) => a + r() * (b - a), pick = (a) => a[Math.floor(r() * a.length)];

    // the natural hill: steep and rocky under the walls, easing out to the park
    const hillAt = (x, z) => {
      const d = plateauD(x, z);
      const f = MathUtils.clamp(d / 66, 0, 1);
      let y = d <= 0 ? G0 + 0.6 : G0 * Math.pow(1 - f, 1.55);
      const rough = (fbm(hn, x * 0.05, z * 0.05, 4) - 0.5) * 2.6 * smooth01(-2, 6, d) * (1 - f);
      const lumps = (fbm(hn, x * 0.015 + 9, z * 0.015, 3) - 0.5) * 9 * Math.sin(Math.min(1, f * 1.4) * Math.PI);
      return y + rough + lumps;
    };
    // the retaining wall's top and the terrace (the ramp) behind it
    const rwTop = (along) => { const t = MathUtils.clamp(along / rwLen, 0, 1), x = RW.a[0] + rwR[0] * along, z = RW.a[1] + rwR[1] * along; return hillAt(x, z) + 2.8 + t * 0.6; };
    // the road from the landing: down to the right round the bastion's foot, then back to the ramp's high end
    const PATH = [[37, 4, LY - 0.1], [47, 9.5, LY - 3.2], [55.5, 14.5, LY - 7.5], [53.5, 18.6, rwTop(rwLen) - 0.3]];
    const pathAt = (x, z) => {   // [distance to the road's centre line, its height there, the segment's direction]
      let best = [1e9, 0, [1, 0]];
      for (let i = 0; i < PATH.length - 1; i++) {
        const [ax, az, ay] = PATH[i], [bx, bz, by] = PATH[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
        const t = MathUtils.clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
        if (d < best[0]) best = [d, ay + (by - ay) * t, [dx / Math.sqrt(L2), dz / Math.sqrt(L2)]];
      }
      return best;
    };
    const heightAt = (x, z) => {
      let y = hillAt(x, z);
      { // the landing, held up by its retaining wall; below the wall a bank
        const dl = landD(x, z);
        if (dl < 0.01) y = LY; else if (dl < 12 && z > LAND.z0) y = Math.max(y, LY - 1.5 - Math.pow(dl, 1.15) * 0.75);
        const [pd, py] = pathAt(x, z);
        if (pd < 2.4) y = py; else if (pd < 12) y = Math.max(y, py - 0.7 - Math.pow(pd - 2.4, 1.15) * 0.75);
      }
      const [al, up] = rwAt(x, z);
      if (al > -4 && al < rwLen + 4 && up > 0.3 && up < 16) {
        const top = rwTop(MathUtils.clamp(al, 0, rwLen)) - 0.35 + Math.max(0, up - 6) * 0.25;
        const k = smooth01(0.3, 0.9, up) * smooth01(16, 10, up) * smooth01(-4, 0, al) * smooth01(rwLen + 4, rwLen, al);
        y = Math.max(y, y + (top - y) * k);
      }
      // the park's level floor
      return z > 82 ? Math.min(y, 0.2 * smooth01(130, 82, z)) : y;
    };

    // the view, a little wider than the widest screen and a phone's tall one
    const viewCams = [new PerspectiveCamera(CAM.fov * 1.12, 2.6, 1, 3000), new PerspectiveCamera(CAM_TALL.fov * 1.3 * 1.1, 0.45, 1, 3000)];
    viewCams.forEach((c, i) => { const v = i ? CAM_TALL : CAM; c.position.copy(v.pos); c.lookAt(v.look); c.updateMatrixWorld(); c.updateProjectionMatrix(); });
    const pv = new Vector3();
    const inView = (x, y, z, m = 0.05) => viewCams.some((c) => { pv.set(x, y, z).project(c); return pv.z < 1 && Math.abs(pv.x) < 1 + m && Math.abs(pv.y) < 1 + m; });
    // the key light from the left and our side: the faces toward the town lit, the right flanks of the drums in shade
    const KEY = new Vector3(-0.62, 0.6, 0.5).normalize();

    const brickT = brickTextures(), stoneT = stoneTextures(), rockT = rockTextures(), groundT = groundTextures(), openT = openingTextures(), blockT = blockTextures();

    mark('tex');
    // ---------------------------------------------------------------- the castle
    const gAt = (x, z) => hillAt(x, z);
    const plan = {
      towers: [
        { x: -63, z: -27, r0: 4.7, r1: 3.6, h: 18, brackets: [1.6], stone: 7, ground: gAt(-63, -27), floodTh: [1.1, 2.0],
          openings: [{ th: 1.3, y: 12.5, w: 0.5, h: 1.5, cell: 0 }] },
        { x: -27, z: -7, r0: 5.7, r1: 4.25, h: 25, brackets: [1.2, 2.3], stone: 9, ground: gAt(-27, -7), floodTh: [0.9, 1.6, 2.3],
          openings: [{ th: 1.25, y: 15, w: 0.55, h: 1.6, cell: 0 }, { th: 1.8, y: 9, w: 0.5, h: 1.4, cell: 0 }, { th: 1.0, y: 20.5, w: 0.5, h: 1.3, cell: 0 }] },
        // the great corner tower: a skirt with a recessed course a third of the way up, the upper drum strongly tapered
        // but kept straight on its right flank where it meets the curtain (itto-ghaleye, itto-night-view)
        { x: 0, z: 6, r0: 10.8, r1: 6.4, h: 25, stone: 3.6, ground: gAt(0, 6), floodTh: [0.8, 1.25, 1.7, 2.2], floodI: 1.7, floodL: 16, brackets: [1.05, 2.25],
          tiers: [{ h0: 0, h1: 10.2, r0: 10.8, r1: 10.15 }, { h0: 10.2, h1: 25 - 2.4, r0: 8.1, r1: 6.4, ret: true }],
          ret: { th: -0.5, w: 0.75 }, ledge: { h: 3.6, hh: 0.55, depth: 0.3 },
          openings: [{ th: 1.75, y: 19, w: 0.55, h: 1.5, cell: 0 }] },
        // the right corner tower, broad and lower, the gate block set against its left flank
        { x: 42, z: -3, r0: 8.5, r1: 6.7, h: 17.5, brackets: [1.3], stone: 5, ground: gAt(42, -3), floodTh: [1.0, 1.5, 2.0, 2.5],
          openings: [{ th: 1.45, y: 11.2, w: 1.15, h: 2.1, cell: 5 }, { th: 0.7, y: 7.5, w: 0.95, h: 1.9, cell: 5 }, { th: 2.15, y: 6.5, w: 0.5, h: 1.3, cell: 0 }] },
        { x: 66, z: -19, r0: 6.2, r1: 4.9, h: 16, stone: 5, ground: gAt(66, -19), floodTh: [0.4, 1.1], brackets: [0.6],
          openings: [{ th: 0.5, y: 10, w: 0.5, h: 1.4, cell: 0 }] },
      ],
      walls: [
        { a: [-63, -27], b: [-27, -7], h: 17, stone: 6, ground: gAt(-45, -15), uo: 1.3,
          openings: [{ s: 9, y: 11, w: 0.6, h: 1.3, cell: 4 }, { s: 15, y: 11.2, w: 0.6, h: 1.3, cell: 4 }, { s: 22, y: 11, w: 0.6, h: 1.3, cell: 4 }, { s: 30, y: 11.1, w: 0.6, h: 1.3, cell: 4 }] },
        { a: [-27, -7], b: [0, -1.5], h: 22, stone: 7, ground: gAt(-13, -3), uo: 2.1 },
        // the curtain from the great tower to the gate, with the low blind arch near the gate
        { a: [0, -1.5], b: [29, -1.5], h: 15.2, stone: 3, ground: LY, uo: 0.7,
          openings: [{ s: 13, y: 8, w: 0.5, h: 1.3, cell: 0 }, { s: 21.5, y: 2.6, w: 3.6, h: 4.6, cell: 7 }] },
        // the gate block: narrow, barely proud of the curtain, butting into the right tower
        { a: [28.3, -0.7], b: [35.2, -0.7], h: 16.6, stone: 1.2, thick: 4, endA: true, ground: LY, uo: 3.3, floodStep: 3.4, floodI: 1.2, gate: true },
        { a: [42, -3], b: [66, -18], h: 15.5, stone: 5, ground: gAt(54, -10), uo: 0.4 },
        { a: [66, -19], b: [63, -54], h: 15, stone: 5, ground: gAt(65, -36), uo: 1.1, floodStep: 11 },
      ],
    };
    const castle = buildCastle({ heightAt, noise: (a, b) => fbm(vn, a, b, 2), plan, rnd: r });
    const insideCastle = castle.inside;
    const inside = (x, y, z) => insideCastle(x, y, z) || y < heightAt(x, z) - 0.3;

    // ---------------------------------------------------------------- the retaining wall of the ramp, and the low wall
    // along the park; lanterns on the ramp and the park path
    const masonry = new Geo();
    const lamps = [];
    {
      const N = Math.ceil(rwLen / 1.0), F = [-rwR[1], rwR[0]];   // F: toward the camera (downhill)
      const fx = rwR[1], fz = -rwR[0];   // the face's outward normal in plan: downhill (toward +z)
      // the face: from below the downhill ground up to the coping
      masonry.grid(N, 4, (u, v) => {
        const al = u * rwLen, x = RW.a[0] + rwR[0] * al, z = RW.a[1] + rwR[1] * al, top = rwTop(al), bot = hillAt(x - fx * 1.2, z - fz * 1.2) - 1.2;
        const y = bot + (top - bot) * v, ao = 0.72 + 0.28 * v;
        return { p: [x - fx * 0.35, y, z - fz * 0.35], n: [-fx, 0, -fz], uv: [al / 4, y / 4], c: [ao, ao, ao] };
      });
      // the coping: a pale cut-stone band on top
      masonry.grid(N, 1, (u, v) => {
        const al = u * rwLen, x = RW.a[0] + rwR[0] * al - fx * -0.0 + rwR[1] * 0, z = RW.a[1] + rwR[1] * al;
        const w = -0.4 + v * 1.0, top = rwTop(al) + 0.25;
        return { p: [x + fx * w, top, z + fz * w], n: [0, 1, 0], uv: [al / 3, v], c: [1.08, 1.04, 0.98] };
      });
      masonry.grid(N, 1, (u, v) => {
        const al = u * rwLen, x = RW.a[0] + rwR[0] * al, z = RW.a[1] + rwR[1] * al, top = rwTop(al);
        return { p: [x - fx * 0.4, top + 0.25 * v, z - fz * 0.4], n: [-fx, 0, -fz], uv: [al / 3, v * 0.1], c: [1.0, 0.97, 0.92] };
      });
      void F;
      // low walls of the same blocks: the landing's retaining wall with its parapet, and the parapet of the road
      // down round the bastion. S: samples along the wall {x, z, top, nx, nz} (n: the outer face's direction)
      const lowWall = (S) => {
        let acc = 0; const al = S.map((q, i) => (acc += i ? Math.hypot(q.x - S[i - 1].x, q.z - S[i - 1].z) : 0));
        const n = S.length - 1;
        masonry.grid(n, 3, (u, v) => {
          const q = S[Math.round(u * n)], bot = heightAt(q.x + q.nx * 1.2, q.z + q.nz * 1.2) - 0.8, y = bot + (q.top - bot) * v;
          return { p: [q.x + q.nx * 0.3, y, q.z + q.nz * 0.3], n: [q.nx, 0, q.nz], uv: [al[Math.round(u * n)] / 4, y / 4], c: [0.72 + 0.28 * v, 0.72 + 0.28 * v, 0.72 + 0.28 * v] };
        });
        masonry.grid(n, 1, (u, v) => {
          const q = S[Math.round(u * n)], o = 0.35 - v * 0.8;
          return { p: [q.x + q.nx * o, q.top + 0.12, q.z + q.nz * o], n: [0, 1, 0], uv: [al[Math.round(u * n)] / 3, v], c: [1.1, 1.06, 1.0] };
        });
        masonry.grid(n, 1, (u, v) => {
          const q = S[Math.round(u * n)];
          return { p: [q.x + q.nx * 0.35, q.top - 0.05 + 0.17 * v, q.z + q.nz * 0.35], n: [q.nx, 0, q.nz], uv: [al[Math.round(u * n)] / 3, v * 0.1], c: [1.05, 1.0, 0.95] };
        });
      };
      { const S = []; for (let x = 10.5; x <= 37.01; x += 0.75) S.push({ x, z: LAND.z1, top: LY + 0.85, nx: 0, nz: 1 }); lowWall(S); }
      { const S = [];
        for (let i = 0; i < PATH.length - 1; i++) {
          const [ax, az, ay] = PATH[i], [bx, bz, by] = PATH[i + 1], L = Math.hypot(bx - ax, bz - az), nS = Math.ceil(L / 0.75);
          for (let k = i ? 1 : 0; k <= nS; k++) {
            const t = k / nS, cx = ax + (bx - ax) * t, cz = az + (bz - az) * t;
            let nx = -(bz - az) / L, nz = (bx - ax) / L; if (nx * (cx - 42) + nz * (cz + 3) < 0) { nx = -nx; nz = -nz; }
            S.push({ x: cx + nx * 2.3, z: cz + nz * 2.3, top: ay + (by - ay) * t + 0.8, nx, nz });
          }
        }
        lowWall(S);
        for (const k of [5, 15, 25]) if (S[k]) lamps.push({ x: S[k].x, y: S[k].top + 2.6, z: S[k].z, post: [S[k].x, S[k].top - 0.6, S[k].z], I: 4, L: 6.5 });
      }
      for (let al = 6; al < rwLen; al += 15) {
        const x = RW.a[0] + rwR[0] * al + fx * 1.0, z = RW.a[1] + rwR[1] * al + fz * 1.0;
        lamps.push({ x, y: rwTop(al) + 3.4, z, post: [x, rwTop(al) - 0.2, z], I: 4, L: 6.5 });
      }
    }
    // the park: a path along the hill's foot with lanterns, a low brick wall with railings
    const parkZ = 84;
    for (let x = -130; x < 140; x += 17) if (Math.abs(x - CAM.pos.x) > 34) lamps.push({ x, y: heightAt(x, parkZ) + 3.6, z: parkZ, post: [x, heightAt(x, parkZ), parkZ], I: 4, L: 7 });

    mark('castle+rw');
    // ---------------------------------------------------------------- the terrain
    const xs = [], zs = [];
    for (let x = -700; x <= 700;) { xs.push(x); x += Math.abs(x - 5) < 125 ? 1.2 : Math.abs(x) < 300 ? 4 : 12; }
    for (let z = -700; z <= 150;) { zs.push(z); z += z > -45 && z < 120 ? 1.2 : z > -200 ? 5 : 14; }
    const NX = xs.length, NZ = zs.length;
    const tp = new Float32Array(NX * NZ * 3), tuv = new Float32Array(NX * NZ * 2);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, x = xs[i], z = zs[j];
      tp[k * 3] = x; tp[k * 3 + 1] = heightAt(x, z); tp[k * 3 + 2] = z; tuv[k * 2] = x / 5; tuv[k * 2 + 1] = z / 5;
    }
    const tidx = new Uint32Array((NX - 1) * (NZ - 1) * 6); let ti = 0;
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; tidx[ti++] = a; tidx[ti++] = c; tidx[ti++] = b; tidx[ti++] = b; tidx[ti++] = c; tidx[ti++] = d; }
    const tg = new BufferGeometry();
    tg.setAttribute('position', new Float32BufferAttribute(tp, 3)); tg.setAttribute('uv', new Float32BufferAttribute(tuv, 2));
    tg.setIndex(new Uint32BufferAttribute(tidx, 1)); tg.computeVertexNormals();
    mark('terrain');
    const normalAt = (x, z, e = 0.8) => new Vector3(heightAt(x - e, z) - heightAt(x + e, z), 2 * e, heightAt(x, z - e) - heightAt(x, z + e)).normalize();
    // zones: 'top' between the ramp and the walls (rock, soil, dry grass, shrubs and flower beds), 'ramp' the paved
    // terrace on the retaining wall, 'ivy' the slope below the wall (ivy and junipers), 'park' the lawn and path
    const zoneAt = (x, z) => {
      const d = plateauD(x, z), [al, up] = rwAt(x, z);
      if (d < 0) return 'court';
      if (landD(x, z) < 0.3 || pathAt(x, z)[0] < 2.4) return 'ramp';
      if (up > 0.3 && up < 5.5 && al > 0 && al < rwLen) return 'ramp';
      if (up >= 5.5) return 'top';
      if (z < parkZ - 3) return 'ivy';
      return 'park';
    };
    { // colour: soil, grey rock and dry grass under the walls; the dark ivy below the ramp; the pale ramp; the lawn
      const col = new Float32Array(NX * NZ * 3), c = new Color(), nrm = tg.attributes.normal;
      const rock = new Color('#8f877a'), rockD = new Color('#6e675c'), dry = new Color('#9a8a62'), soil = new Color('#7a6a52'), grassT = new Color('#5d6a35');
      const ivy = new Color('#26341c'), ivyL = new Color('#354626'), pave = new Color('#bdb3a0'), lawn = new Color('#55702f'), path = new Color('#b0a898');
      for (let k = 0; k < NX * NZ; k++) {
        const x = tp[k * 3], y = tp[k * 3 + 1], z = tp[k * 3 + 2], ny = nrm.getY(k), zone = zoneAt(x, z), d = plateauD(x, z);
        const pn = fbm(vn, x * 0.05 + 3, z * 0.05, 3), pn2 = fbm(cn, x * 0.012, z * 0.012, 3), fine = fbm(cn, x * 0.3, z * 0.3, 2);
        if (zone === 'court') c.copy(pave).lerp(soil, 0.3);
        else if (zone === 'ramp') c.copy(pave).multiplyScalar(0.92 + pn * 0.12);
        else if (zone === 'top') {
          c.copy(soil).lerp(dry, smooth01(0.4, 0.65, pn2)).lerp(grassT, smooth01(0.5, 0.7, pn) * 0.6);
          const steep = smooth01(0.8, 0.55, ny);
          c.lerp(pn > 0.5 ? rock : rockD, Math.max(steep * 0.8, smooth01(10, 1, d) * 0.6));
          c.multiplyScalar(0.85 + fine * 0.3);
        } else if (zone === 'ivy') c.copy(ivy).lerp(ivyL, smooth01(0.45, 0.7, pn) * 0.8).lerp(soil, smooth01(0.62, 0.8, pn2) * 0.35).multiplyScalar(0.85 + fine * 0.3);
        else if (Math.abs(z - parkZ - 1.5) < 2.2) c.copy(path).multiplyScalar(0.94 + pn * 0.1);
        else c.copy(lawn).lerp(grassT, pn * 0.5).multiplyScalar(0.85 + fine * 0.3);
        if (y < -5) c.copy(lawn);
        col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
      }
      tg.setAttribute('color', new Float32BufferAttribute(col, 3));
    }

    // ---------------------------------------------------------------- rock: the knob of pale conglomerate with its
    // cave at the foot of the ramp wall on the right, grey ledges of the hill's rock breaking through under the walls
    const rocks = new Geo();
    const rockArgs = { rnd: r, fbm, noise: noise2(3301, 32) };
    {
      const kx = 40, kz = 70, ky = heightAt(kx, kz);
      angularRock(rocks, { ...rockArgs, x: kx, y: ky + 1.6, z: kz, sx: 6.5, sy: 5, sz: 4.5, seed: 1, cuts: 6, bed: 0.5, tint: [0.98, 0.9, 0.76], yaw: -0.3, detail: 3,
        cave: { x: -1.8, y: -1.8, z: 3.9, rx: 2.0, ry: 1.3, rz: 2.3, depth: 1.8, dir: [0, 0, 1] } });
      angularRock(rocks, { ...rockArgs, x: kx + 6, y: ky + 3, z: kz - 6, sx: 5.5, sy: 5.5, sz: 4.5, seed: 2, cuts: 5, bed: 0.55, tint: [0.95, 0.88, 0.75], yaw: 0.4, detail: 3 });
      angularRock(rocks, { ...rockArgs, x: kx - 6, y: ky + 0.4, z: kz + 3, sx: 3.5, sy: 2.2, sz: 3, seed: 3, cuts: 4, tint: [0.92, 0.85, 0.72] });
    }
    for (let k = 0, tries = 0; k < 20 && tries < 400; tries++) {   // ledges and outcrops of the hill's rock under the walls
      const x = R(-85, 70), z = R(-4, 30), d = plateauD(x, z); if (d < 1 || zoneAt(x, z) !== 'top') continue;
      const y = hillAt(x, z), s = R(1.0, 2.6) * (d < 8 ? 1.3 : 1);
      if (!inView(x, y, z, 0.1)) continue;
      const n = normalAt(x, z), yaw = Math.atan2(n.x, n.z);
      angularRock(rocks, { ...rockArgs, x, y: y - s * 0.15, z, sx: s * R(1.2, 2.2), sy: s * R(0.45, 0.8), sz: s * R(0.6, 1.0), seed: 10 + k, cuts: 4 + Math.floor(r() * 3), bed: R(0.3, 0.6), yaw, tint: [0.76, 0.75, 0.72].map((q) => q * R(0.9, 1.08)) });
      k++;
    }
    // bedrock under the towers' feet, where the drums sit on the rock
    for (const [x, z, s] of [[-27, -1, 4], [-8, 14, 4.5], [9, 14, 4], [42, 5, 3.5], [-60, -20, 3], [-44, -9, 3]]) {
      const y = hillAt(x, z);
      angularRock(rocks, { ...rockArgs, x, y: y - 1.2, z, sx: s * 1.5, sy: s * 0.5, sz: s * 0.9, seed: 60 + x, cuts: 7, bed: 0.6, tint: [0.72, 0.71, 0.68], yaw: R(-0.5, 0.5) });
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
    { // under the walls (itto-ghaleye, pb-111040043, idn-2): the planted slope is in connected masses, not a scatter —
      // carpets of ivy, spreading junipers in dark overlapping mounds, rounded shrubs, a few beds of red barberry and
      // purple-leaved shrubs, dry grass and bare soil between, and a few conifers and small trees
      const RED = [[3.0, 0.28, 1.3], [2.6, 0.24, 1.0], [3.2, 0.4, 1.1]], PUR = [[2.2, 0.32, 3.3], [1.8, 0.3, 2.4]];
      for (let x = -95; x < 80; x += 1.1) for (let z = -6; z < 45; z += 1.1) {
        const px = x + R(-0.5, 0.5), pz = z + R(-0.5, 0.5); if (zoneAt(px, pz) !== 'top') continue;
        const py = heightAt(px, pz); if (!vis(px, py, pz)) continue;
        const d = plateauD(px, pz); if (insideCastle(px, py + 0.5, pz) || d < 0.8 || landD(px, pz) < 1.2) continue;
        const M = fbm(vn, px * 0.045, pz * 0.045, 3), J = fbm(cn, px * 0.06 + 11, pz * 0.06, 3), P = fbm(cn, px * 0.03 + 7, pz * 0.03 + 2, 3);
        const n = normalAt(px, pz), q = r();
        const view = new Vector3(CAM.pos.x - px, CAM.pos.y - py, CAM.pos.z - pz).normalize();
        if (P > 0.69 && q < 0.75) {   // a bed of coloured shrubs, close set
          veg.shrub(px, py, pz, R(0.9, 1.6), P > 0.735 ? pick(PUR) : pick(RED), false, KEY);
        } else if (J > 0.56) {          // spreading junipers, overlapping into one mass
          if (q < 0.55) veg.juniper(px, py, pz, n, R(1.4, 2.4), R(0.5, 0.9), pick(JUN).map((c) => c * 0.85));
          else veg.ivyMat(px, py, pz, n, R(1.0, 1.4), [0.6, 0.64, 0.5], view);
        } else if (M > 0.47) {          // the ivy carpet, now and then a shrub through it
          veg.ivyMat(px, py, pz, n, R(1.1, 1.5), [0.72, 0.76, 0.56].map((c) => c * (0.8 + M * 0.4)), view);
          if (r() < 0.5) veg.ivyMat(px + R(-0.4, 0.4), py + 0.12, pz + R(-0.4, 0.4), n, R(0.8, 1.1), [0.85, 0.88, 0.62], view);
          if (q < 0.06) veg.shrub(px, py, pz, R(1.0, 1.8), mulc(pick(SHR), R(0.85, 1.05)), false, KEY);
        } else if (M > 0.4) {           // the edge of the masses: rounded shrubs
          if (q < 0.45) veg.shrub(px, py, pz, R(0.8, 1.6), mulc(pick(SHR), R(0.85, 1.1)), r() < 0.1, KEY);
          else if (q < 0.7) veg.grass(px, py, pz, R(0.4, 0.8), r() < 0.6, [1, 1, 1]);
        } else if (q < 0.4) veg.grass(px, py, pz, R(0.35, 0.75), r() < 0.7, [1, 1, 1]);   // dry grass on soil and rock
      }
      // a few conifers and small round-headed trees on the slope and along the landing (itto-falak-ol-aflak-citadel-2019)
      for (const [kind, x, z, h] of [['cypress', -40, 6, 7], ['cypress', -46, 9, 6], ['pine', -70, 14, 8], ['cypress', 14, 10.5, 5], ['broad', 20, 10, 4.5], ['broad', 27, 10.5, 4.2],
        ['cypress', 33, 10, 5.5], ['broad', -15, 16, 5], ['cypress', 56, 21, 6], ['pine', -55, 22, 9], ['broad', 62, 28, 6]]) {
        const y = heightAt(x, z); if (!inView(x, y + h * 0.5, z, 0.2)) continue;
        if (kind === 'pine') veg.pine(x, y, z, h, [0.95, 1, 0.95], KEY); else if (kind === 'cypress') veg.cypress(x, y, z, h, [0.85, 0.9, 0.85], KEY); else veg.broadleaf(x, y, z, h, [1.05, 1.15, 0.8], KEY);
      }
      // a hedge of small shrubs along the ramp's edge, above the retaining wall
      for (let al = 3; al < rwLen; al += R(1.4, 2.6)) {
        const x = RW.a[0] + rwR[0] * al - rwR[1] * 0.0, z = RW.a[1] + rwR[1] * al, [ux, uz] = [rwR[1], -rwR[0]];
        const px = x - ux * 5.6, pz = z - uz * 5.6, py = heightAt(px, pz);
        if (vis(px, py, pz)) veg.shrub(px, py, pz, R(0.8, 1.5), mulc(pick(SHR), R(0.85, 1.05)), r() < 0.2, KEY);
      }
    }
    { // below the ramp wall: the ivy carpet with creeping junipers, tall grass at the right end
      for (let x = -120; x < 75; x += 0.95) for (let z = 10; z < parkZ; z += 0.95) {
        const px = x + R(-0.45, 0.45), pz = z + R(-0.45, 0.45); if (zoneAt(px, pz) !== 'ivy') continue;
        const py = heightAt(px, pz); if (!vis(px, py, pz, 0.06)) continue;
        const n = normalAt(px, pz), pn = fbm(vn, px * 0.05 + 3, pz * 0.05, 3), j = fbm(cn, px * 0.07 + 1, pz * 0.07 + 5, 3);
        const view = new Vector3(CAM.pos.x - px, CAM.pos.y - py, CAM.pos.z - pz).normalize();
        veg.ivyMat(px, py, pz, n, R(1.1, 1.6), [0.72, 0.76, 0.56].map((c) => c * (0.7 + pn * 0.6)), view);
        if (r() < 0.5) veg.ivyMat(px + R(-0.4, 0.4), py + 0.15, pz + R(-0.4, 0.4), n, R(0.8, 1.2), [0.88, 0.9, 0.64].map((c) => c * (0.8 + pn * 0.4)), view);
        if (j > 0.56 && r() < 0.16 * (pz > 70 ? 0.4 : 1)) veg.juniper(px, py, pz, n, R(1.4, 2.6), R(0.6, 1.1), pick(JUN).map((c) => c * 0.8));
        else if (px > 35 && r() < 0.25) veg.grass(px, py, pz, R(0.6, 1.2), r() < 0.2, [0.95, 1.05, 0.9]);
        else if (r() < 0.012) veg.shrub(px, py, pz, R(1.2, 2.4), mulc(pick(SHR), 0.9), false, KEY);
      }
    }
    // ivy hanging over the ramp wall in curtains
    for (let al = 2; al < rwLen - 2; al += R(2.5, 6)) {
      if (fbm(cn, al * 0.06, 3.3, 3) < 0.42) continue;
      const x = RW.a[0] + rwR[0] * al, z = RW.a[1] + rwR[1] * al, top = rwTop(al);
      const fx = rwR[1], fz = -rwR[0], f = new Vector3(-fx, 0, -fz), t = new Vector3(rwR[0], 0, rwR[1]);
      const hgt = top - (hillAt(x + f.x * 1.2, z + f.z * 1.2) - 1.2);
      if (!vis(x, top, z)) continue;
      veg.ivyCurtain(new Vector3(x - fx * 0.4, top + 0.25, z - fz * 0.4), f, t, R(2.5, 6), hgt * R(0.5, 1.0), [1, 1, 0.95]);
    }
    // the park: pines and cypresses to the left as in the photos, broadleaf trees, shrubs by the path
    const trees = [
      ['pine', -9, 62, 15], ['pine', -15, 55, 17], ['broad', -1, 70, 8], ['cypress', -4, 58, 11], ['pine', -22, 50, 13],
      ['pine', -30, 90, 17], ['pine', -40, 86, 14], ['cypress', -20, 92, 12], ['pine', -44, 70, 15], ['pine', -36, 76, 12], ['cypress', -52, 66, 13], ['pine', -62, 72, 16], ['cypress', -28, 79, 9],
      ['pine', -78, 62, 14], ['broad', -95, 70, 11], ['pine', -15, 82, 8], ['pine', 72, 66, 12],
      ['broad', 88, 60, 10], ['cypress', 80, 74, 11], ['pine', -110, 58, 15], ['broad', 105, 70, 11], ['broad', -5, 87, 7],
      ['cypress', -70, 30, 9], ['pine', -88, 36, 11], ['cypress', 66, 20, 8], ['pine', 18, 40, 6], ['broad', -52, 48, 7],
    ];
    const PG = [[1, 1, 1], [0.9, 0.95, 0.92], [1.08, 1.05, 1.0]];
    for (const [kind, x, z, h] of trees) {
      const y = heightAt(x, z); if (!inView(x, y + h * 0.5, z, 0.25) || Math.hypot(x - CAM.pos.x, z - CAM.pos.z) < 35) continue;
      if (kind === 'pine') veg.pine(x, y, z, h, pick(PG), KEY);
      else if (kind === 'cypress') veg.cypress(x, y, z, h, pick(PG).map((c) => c * 0.9), KEY);
      else veg.broadleaf(x, y, z, h, mulc(pick(SHR), 1.1), KEY);
    }
    for (let x = -140; x < 150; x += R(9, 16)) {   // along the park path
      const z = parkZ + R(5, 12), y = heightAt(x, z); if (Math.abs(x - 10) < 14) continue;
      const q = r(), h = R(7, 12); if (!inView(x, y + h * 0.5, z, 0.12) || Math.hypot(x - CAM.pos.x, z - CAM.pos.z) < 35) continue;
      if (q < 0.35) veg.cypress(x, y, z, h, pick(PG), KEY); else if (q < 0.65) veg.pine(x, y, z, h, pick(PG), KEY); else veg.broadleaf(x, y, z, h * 0.8, mulc(pick(SHR), 1.1), KEY);
    }
    for (let x = -120; x < 130; x += R(1.5, 3)) {   // low shrubs along the park's edge
      const z = parkZ - R(1, 3), y = heightAt(x, z); if (!vis(x, y, z)) continue;
      veg.shrub(x, y, z, R(0.7, 1.5), mulc(pick(SHR), R(0.9, 1.1)), r() < 0.25, KEY);
    }
    mark('veg');
    const vegG = veg.build();
    // ---------------------------------------------------------------- lantern posts
    const posts = new Geo();
    for (const l of lamps) if (l.post) {
      const [x, y, z] = l.post; posts.setFrame(new Vector3(x, y, z), new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1));
      const pu = () => [0, 0], h = l.y - y, k = [0.12, 0.12, 0.12];
      posts.box(-0.12, 0.12, -0.3, 0.6, -0.12, 0.12, 'flrb', pu, () => k);
      posts.box(-0.06, 0.06, 0.6, h - 0.35, -0.06, 0.06, 'flrb', pu, () => k);
      posts.box(-0.18, 0.18, h - 0.35, h + 0.3, -0.18, 0.18, 'flrbt', pu, () => [0.42, 0.4, 0.34]);
      posts.box(-0.26, 0.26, h + 0.35, h + 0.45, -0.26, 0.26, 'flrbt', pu, () => k);
    }

    // ---------------------------------------------------------------- night: floodlights baked per vertex
    const GOLD = [1.0, 0.45, 0.13], SODIUM = [1.0, 0.6, 0.28], HOT = [1.0, 0.78, 0.35];
    // the floods: shorter reach so the light fades up the walls (the crowns darker), each lamp a little different in
    // strength and warmth
    const floods = castle.floods.map((f) => ({ ...f, I: f.I * R(1.0, 2.0), L: f.L * R(0.36, 0.48), beam: R(3.5, 5.5), c: r() < 0.5 ? GOLD : [1.0, 0.42 + r() * 0.12, 0.1 + r() * 0.06] }));
    // the hot spots: lamps set right against the foot of the drums and on the big tower's step, as in the night photos
    // the uplights (a35-2): a ring of small lamps set in the ground round the foot of each drum on the town side, and
    // another along the big tower's step, each throwing a short narrow shaft up the wall
    const hots = [];
    for (const t of plan.towers) {
      const r0 = (t.tiers ? t.tiers[0].r0 : t.r0) + 0.8, n = Math.round(r0 * 2.75 / 2.3);
      for (let i = 0; i < n; i++) {
        const th = 0.2 + (i + 0.5) / n * 2.75 + R(-0.06, 0.06), x = t.x + Math.cos(th) * r0, z = t.z + Math.sin(th) * r0;
        if (r() < 0.12) continue;   // a few out
        hots.push({ x, y: heightAt(x, z) + 0.25, z, I: R(4, 6.5), L: 2.4, beam: 2.6, c: HOT, s: 2.2 });
      }
    }
    { const t = plan.towers[2], ti = t.tiers[1], rr = ti.r0 + 0.7;
      for (let i = 0; i < 11; i++) { const th = 0.25 + (i + 0.5) / 11 * 2.7; hots.push({ x: t.x + Math.cos(th) * rr, y: t.ground + ti.h0 + 0.5, z: t.z + Math.sin(th) * rr, I: 3.4, L: 2.6, beam: 2.4, c: HOT, s: 2.2 }); } }
    // the road's bollards: small cool-white lamps along both edges of the road down round the bastion and along the
    // ramp's terrace, lighting the paving and the parapet
    const COOL = [0.82, 0.9, 1.0], bollards = [];
    for (let i = 0; i < PATH.length - 1; i++) {
      const [ax, az, ay] = PATH[i], [bx, bz, by] = PATH[i + 1], L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L, nz = (bx - ax) / L;
      for (let t = 0; t < L; t += 3.6) for (const sd of [-1.9, 1.9]) { const x = ax + (bx - ax) * t / L + nx * sd, z = az + (bz - az) * t / L + nz * sd; bollards.push({ x, y: heightAt(x, z) + 0.55, z, I: 2.2, L: 1.8, c: COOL, s: 1.6 }); }
    }
    for (let al = 2; al < rwLen; al += 4.2) { const x = RW.a[0] + rwR[0] * al + rwR[1] * 1.0, z = RW.a[1] + rwR[1] * al - rwR[0] * 1.0; bollards.push({ x, y: heightAt(x, z) + 0.55, z, I: 2.2, L: 1.8, c: COOL, s: 1.6 }); }
    for (let x = LAND.x0 + 2; x < LAND.x1; x += 4) bollards.push({ x, y: LY + 0.5, z: LAND.z1 - 0.6, I: 2.2, L: 1.8, c: COOL, s: 1.6 });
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
          if (nd < -0.1) continue;
          const f = Math.max(0, nd) * faceK + (1 - faceK);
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
        vec2 cell = floor(vec2(s / 3.2, wp.y / 2.1)); float rep = step(0.86, wh21(cell + 17.0));
        float k = 1.0 - 0.28 * smoothstep(0.35, 0.8, streak) - 0.18 * smoothstep(0.55, 0.8, big) + 0.1 * smoothstep(0.62, 0.78, wvn(vec2(s * 0.6, wp.y * 0.5) + 11.0));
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
    const SB = { x0: -75, x1: 80, z0: -60, z1: 40, y1: G0 + 30 };
    if (KEY.x > 0) SB.x0 -= 70; else SB.x1 += 70;
    if (KEY.z > 0) SB.z0 -= 70; else SB.z1 += 70;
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
    const brickG = castle.brick.build(), stoneG = castle.stone.build(), masonG = masonry.build(), rockG = rocks.build();
    const castleLights = [...floods, ...hots];
    for (const g of [brickG, stoneG, masonG]) { bakeShadows(g, 0.45); bakeLamps(g, castleLights); }
    bakeShadows(tg, 0.4); bakeShadows(rockG, 0.4);
    mark('bakeCastle');
    const lampList = [...lamps.map((l) => ({ x: l.x, y: l.y, z: l.z, I: l.I * 2.6, L: 4.2, c: SODIUM })), ...bollards];
    const groundLights = [...floods.map((f) => ({ ...f, beam: 0, I: f.I * 0.25, L: f.L * 0.4 })), ...hots.map((f) => ({ ...f, beam: 0, I: f.I * 0.6 })), ...lampList];
    bakeLamps(tg, groundLights, 0.8);
    bakeLamps(rockG, [...floods.map((f) => ({ ...f, I: f.I * 0.08, L: f.L * 0.4 })), ...lampList], 0.8);
    bakeLamps(vegG.cards, groundLights, 0.5); bakeLamps(vegG.wood, groundLights, 0.6);
    // the lantern light on the masonry too
    { const a = masonG.attributes.aLamp.array, tmp = masonG.clone(); bakeLamps(tmp, lampList, 0.8); const b = tmp.attributes.aLamp.array; for (let i = 0; i < a.length; i++) a[i] += b[i]; }

    mark('bakeRest');
    const brickMat = nightPatch(new MeshStandardMaterial({ map: brickT.map, normalMap: brickT.normalMap, roughnessMap: brickT.roughnessMap, vertexColors: true, roughness: 1, metalness: 0 }), 3.5, true);
    brickMat.normalScale.set(0.55, 0.55);
    const stoneMat = nightPatch(new MeshStandardMaterial({ map: stoneT.map, normalMap: stoneT.normalMap, roughnessMap: stoneT.roughnessMap, vertexColors: true, roughness: 1, metalness: 0 }), 3.5, true); stoneMat.roughnessMap = null; stoneMat.roughness = 0.97;
    stoneMat.normalScale.set(0.8, 0.8);
    const masonMat = nightPatch(new MeshStandardMaterial({ map: blockT.map, normalMap: blockT.normalMap, roughnessMap: blockT.roughnessMap, vertexColors: true, roughness: 1, metalness: 0 }), 1.6);
    masonMat.normalScale.set(1.3, 1.3);
    const terrainMat = nightPatch(new MeshStandardMaterial({ map: groundT.map, normalMap: groundT.normalMap, vertexColors: true, roughness: 0.97, metalness: 0 }), 1.4);
    const rockMat = nightPatch(new MeshStandardMaterial({ map: rockT.map, normalMap: rockT.normalMap, roughnessMap: rockT.roughnessMap, vertexColors: true, roughness: 1, metalness: 0 }), 1.4);
    rockMat.normalScale.set(1.5, 1.5);
    const brickMesh = new Mesh(brickG, brickMat), stoneMesh = new Mesh(stoneG, stoneMat), masonMesh = new Mesh(masonG, masonMat), terrainMesh = new Mesh(tg, terrainMat), rockMesh = new Mesh(rockG, rockMat);
    scene.add(brickMesh, stoneMesh, masonMesh, terrainMesh, rockMesh);
    const openMat = new MeshStandardMaterial({ map: openT.map, alphaTest: 0.5, roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const openG = castle.open.build(); scene.add(new Mesh(openG, openMat));
    const darkMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.3 });
    scene.add(new Mesh(castle.dark.build(), darkMat));
    const postMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 });
    scene.add(new Mesh(posts.build(), postMat));
    const vegU = { uTime: { value: 0 }, uNight: nightU.uNight };
    const vegMat = vegMaterial(vegU);
    const vegMesh = new Mesh(vegG.cards, vegMat); vegMesh.frustumCulled = false; scene.add(vegMesh);
    const woodMat = nightPatch(new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: DoubleSide }), 1.3);
    scene.add(new Mesh(vegG.wood, woodMat));

    // ---------------------------------------------------------------- the setting: the Zagros ridges round the town
    // (bare limestone, grey-buff, ribbed by gullies, hazy with distance) and the town's flat-roofed blocks at the
    // sides of the hill
    const far = (() => {
      const pos = [], col = [], idx = [];
      const ring = (dist, hgt, seed, c0, bump = 0) => {
        const NA = 260, NV = 14, base = pos.length / 3;
        for (let j = 0; j <= NV; j++) for (let i = 0; i <= NA; i++) {
          const a = -2.2 + i / NA * 4.4, v = j / NV;   // a: angle round the view (0 = straight ahead)
          const ridge = Math.pow(fbm(hn, a * 2.2 + seed, 1.7 + seed, 5), 1.6) * 1.9 + fbm(hn, a * 9 + seed, 4.4, 3) * 0.25;
          const gully = (fbm(hn, a * 70 + seed, v * 2, 3) - 0.5);
          const top = hgt * (ridge + bump * Math.exp(-Math.pow((a - 0.4) / 0.22, 2)));
          const y = top * Math.pow(Math.sin(v * Math.PI * 0.5), 0.8) + gully * top * 0.22 * Math.sin(v * Math.PI) - 40;
          const d = dist + (1 - v) * dist * 0.25 - gully * dist * 0.06;   // spurs reach out, gullies cut back
          pos.push(CAM.pos.x + Math.sin(a) * d, y, CAM.pos.z - Math.cos(a) * d);
          const k = 0.86 + 0.18 * v + gully * 0.35;
          col.push(c0[0] * k, c0[1] * k, c0[2] * k);
        }
        for (let j = 0; j < NV; j++) for (let i = 0; i < NA; i++) { const q = base + j * (NA + 1) + i; idx.push(q, q + 1, q + NA + 1, q + 1, q + NA + 2, q + NA + 1); }
      };
      ring(2600, 560, 3.1, [0.86, 0.8, 0.72], 0.7);
      ring(5200, 900, 7.7, [0.72, 0.74, 0.78]);
      const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3));
      g.setIndex(idx); g.computeVertexNormals();
      const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i));
      const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1, map: rockT.map, emissive: 0x8a96a8, emissiveIntensity: 0.22 });
      const mesh = new Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh); return m;
    })();
    const town = new Geo(), townLights = [];
    for (let k = 0; k < 320; k++) {   // blocks of 2-6 floors beyond the hill, either side
      const side = r() < 0.35 ? -1 : 1, x = side * R(80, 520) + 8, z = R(-480, 30), y = heightAt(x, z) - 0.5;
      if (plateauD(x, z) < 42 || z > 0 && x < 110) continue;
      const w = R(9, 22), dpt = R(9, 18), fl = 2 + Math.floor(r() * 5), h = fl * 3.2, yaw = R(-0.2, 0.2);
      town.setFrame(new Vector3(x, y, z), new Vector3(Math.cos(yaw), 0, Math.sin(yaw)), new Vector3(0, 1, 0), new Vector3(-Math.sin(yaw), 0, Math.cos(yaw)));
      const tone = pick([[0.86, 0.82, 0.74], [0.78, 0.72, 0.62], [0.9, 0.88, 0.84], [0.72, 0.62, 0.52], [0.8, 0.8, 0.78]]).map((c) => c * R(0.9, 1.05));
      town.box(-w / 2, w / 2, -1, h, -dpt / 2, dpt / 2, 'flrbt', () => [0, 0], (f) => f === 't' ? tone.map((c) => c * 0.9) : f === 'f' ? tone : tone.map((c) => c * 0.8));
      for (let f = 0; f < fl; f++) for (let wx = -w / 2 + 1.5; wx < w / 2 - 1; wx += 3.2) if (r() < 0.32) townLights.push(x + wx * Math.cos(yaw) - Math.sin(yaw) * (dpt / 2 + 0.2), y + f * 3.2 + 1.6, z + wx * Math.sin(yaw) + Math.cos(yaw) * (dpt / 2 + 0.2));
    }
    const townMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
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
    const viewCam = { pos: CAM.pos.clone(), look: CAM.look.clone(), fov: CAM.fov };
    return {
      camera: viewCam,
      sky: { ndc: SUN_NDC },
      flock: { yMin: 70, yMax: 100, zMin: -10, zMax: 50 },
      // explore mode (src/explore.js): the park, the slope, the ramp, the landing and the road round the bastion on foot;
      // the castle's walls and towers stand in the height field as cliffs (their inside is not built yet: see sitemap.js)
      explore: {
        bounds: [[-125, 140], [125, 140], [125, -80], [-125, -80]],
        ground: [terrainMesh, masonMesh, rockMesh, brickMesh, stoneMesh], cell: 0.2,
        fly: { maxY: 120, up: 24 },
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
        hemi.intensity = MathUtils.lerp(0.75, 0.5, night);
        key.position.copy(KEY).multiplyScalar(300); key.intensity = MathUtils.lerp(3.1, 0.35, night); key.color.set(0xfff0dc).lerp(tmpC.set(0x9fb4d8), night);
        back.intensity = MathUtils.lerp(0.4, 0.25, night);
        nightU.uNight.value = night;
        const d = MathUtils.lerp(1, 0.13, night);
        brickMat.color.setRGB(1.55, 1.62, 2.15).multiplyScalar(d).lerp(tmpC.setScalar(d), night); stoneMat.color.setRGB(1.5, 1.52, 1.62).multiplyScalar(d).lerp(tmpC.setScalar(d), night); masonMat.color.setScalar(MathUtils.lerp(1, 0.45, night)); rockMat.color.setScalar(MathUtils.lerp(1, 0.22, night));
        terrainMat.color.setRGB(1, 1, 1).lerp(tmpC.setRGB(0.2, 0.22, 0.3), night);
        openMat.color.setScalar(MathUtils.lerp(1, 0.5, night)); darkMat.color.setScalar(MathUtils.lerp(1, 0.3, night));
        vegMat.color.setRGB(1, 1, 1).lerp(tmpC.setRGB(0.16, 0.18, 0.26), night); woodMat.color.setScalar(MathUtils.lerp(1, 0.35, night));
        far.color.setRGB(0.74, 0.76, 0.82).multiplyScalar(MathUtils.lerp(1, 0.2, night)); far.emissiveIntensity = MathUtils.lerp(0.22, 0.02, night);
        townMat.color.setScalar(MathUtils.lerp(1, 0.12, night));
      },
    };
  },
};
