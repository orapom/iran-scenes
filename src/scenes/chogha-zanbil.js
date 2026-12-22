// Chogha Zanbil (Dur-Untash), near Shush, Khuzestan: the Elamite ziggurat of the 13th century BC, seen as most
// photographs take it, from the plain inside the old enclosure at a corner and from far enough back that the stages
// stack up as they do through a long lens: the restored first stage of fired brick with its buttress panels and
// the arched gate in the middle of each side, the second, third and fourth stages stepping in with their facing
// standing in ragged stretches over heaps of broken brick, the tall surviving corner of the upper temple on the
// left and the pale, gullied mud-brick core slumped beside it. In front, the low outer wall at the foot, the paved
// court, then compacted, cracked clay with ruts, runnels and clumps of dry grass, and the low brick walls of the
// temple foundations in the foreground. By day a bright, hazy southern sun; by night separate lamps at the foot of
// the walls throw warm pools up the faces, and the upper stages and the mud fall dark under the moon.
import {
  Vector3, Color, Mesh, InstancedMesh, BoxGeometry, CylinderGeometry, Float32BufferAttribute, MeshStandardMaterial,
  DirectionalLight, FogExp2, PCFShadowMap, MathUtils, Object3D,
} from 'three';
import { makeLayout, wallMesh, mudMesh, rubbleMesh, brickMaterial, Builder, LV, P1, LAMP_D } from './chogha-zanbil/ziggurat.js';
import { detailTextures, crackTexture } from './chogha-zanbil/textures.js';
import { simplex2, fbm2 } from './chogha-zanbil/noise.js';
import { U } from './chogha-zanbil/shade.js';
import { makePeople } from '../lib/people.js';
import { groundMesh, plants, groundBits, groundHeight, ruinBanks } from './chogha-zanbil/ground.js';

const COURT = 66;      // the paved court reaches this far from the centre (half-width of its square)
const ENCL = 190;      // the ruined wall of the inner enclosure (half-width)

// the views: desktop from the plain at the south-east-ish corner, ~180 m from the centre, through a long lens;
// the phone a little closer and wider, so the ziggurat fills the narrow frame and the ruins fill its foot
const VIEW = {
  wide: { pos: new Vector3(155, 1.7, 177), look: new Vector3(-4, 13.5, -2), fov: 26 },
  tall: { pos: new Vector3(150, 1.6, 178), look: new Vector3(-31, 7.5, 28), fov: 31 },
};

// the temple foundations in the foreground: low walls of fired brick robbed to a ragged course or two
// [x0, z0, x1, z1, height]: world-axis boxes (the site is laid out square to the ziggurat)
const RUINS = [
  [91, 121.6, 112.5, 122.7, 0.6], [99.6, 103, 100.7, 121.6, 0.5], [100.7, 111.8, 108.5, 112.9, 0.4], [108.5, 106, 109.6, 118.4, 0.35],
  [112.5, 121.6, 113.6, 126.5, 0.45], [84, 104, 85.1, 121.6, 0.4], [85.1, 103, 99.6, 104.1, 0.3],
].map(([x0, z0, x1, z1, h]) => [x0 + 31, z0 + 36, x1 + 31, z1 + 36, h]).concat([
  // close in front, on the left: the corner of a room, as in the photographs taken over the temple foundations
  [134, 170.6, 147.2, 171.7, 0.55], [146.1, 161, 147.2, 170.6, 0.45], [128, 160.5, 129.1, 170.6, 0.3],
  // in front of the phone's view: another room of the same quarter
  [93, 122.4, 112.5, 123.5, 0.5], [104.6, 108, 105.7, 122.4, 0.42], [95, 113.5, 104.6, 114.6, 0.32],
]);

function build(ctx) {
  const t0 = performance.now(), times = {}, T = (k, f) => { const a = performance.now(), r = f(); times[k] = Math.round(performance.now() - a); return r; };
  const { scene, renderer, lights, rng } = ctx;
  const R = rng(1250);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0012);
  const shadowy = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };

  const tex = T('tex', () => detailTextures(512));
  const cracks = T('cracks', () => crackTexture(512, 14));
  const L = T('layout', () => makeLayout());
  const gn = simplex2(919), gn2 = simplex2(920);
  const gh = (x, z) => groundHeight(gn, gn2, COURT, x, z);
  const brick = brickMaterial(tex);

  // ------------------------------------------------------------------ the ziggurat
  const zig = T('zig', () => { const w = wallMesh(L, tex), mud = mudMesh(L, tex); scene.add(w.walls, w.over, mud); return { ...w, mud }; });

  // ------------------------------------------------------------------ the walls round it, the ruins, the altar
  const standing = [];   // low walls and the altar: walked on and round in explore mode
  T('ruins', () => {
    const b = new Builder();
    for (let k = 0; k < 4; k++) {
      // the inner enclosure wall: a broad brick wall robbed down to a ragged stump, standing higher in stretches
      const n = 46, P = (2 * ENCL) / n;
      for (let j = 0; j < n; j++) {
        const s0 = -ENCL + j * P, s1 = s0 + P + 0.05, sc = (s0 + s1) / 2;
        if (Math.abs(sc) < 7 || R() < 0.08) continue;                    // the gateways, breaches
        const h = Math.max(0.2, 0.45 + 1.0 * fbm2(gn, sc * 0.03 + k * 9, k * 3.1, 3) + (R() - 0.5) * 0.3);
        b.ragged(k, ENCL - 1.4, ENCL + 1.4, -0.3, h, s0, s1, R, 0.7);
      }
      // the low outer wall at the foot of the ziggurat (restored), in stretches of different heights
      let s = -LV[0].half - 3;
      while (s < LV[0].half + 3) {
        const w = 5 + R() * 6, s1 = Math.min(LV[0].half + 3, s + w);
        const lo = Math.max(s, -60), hi = s1;
        if (!(hi > -4.6 && lo < 4.6) && R() > 0.06) b.ragged(k, 57.4, 58.6, -0.2, 1.25 + R() * 0.55, lo, hi, R, 0.12);
        else if (hi > -4.6 && lo < 4.6) { if (lo < -4.6) b.ragged(k, 57.4, 58.6, -0.2, 1.5, lo, -4.6, R, 0.1); if (hi > 4.6) b.ragged(k, 57.4, 58.6, -0.2, 1.5, 4.6, hi, R, 0.1); }
        s = s1;
      }
      // the paved court's kerb and the paved ways out from the gates, lined by low kerbs
      b.box(k, COURT - 0.5, COURT + 0.4, -0.2, 0.22, -COURT - 0.4, COURT + 0.4, 1, 'ot');
      for (const sg of [-1, 1]) b.box(k, 58.6, COURT - 0.5, -0.2, 0.16, sg * 3.6 - 0.25, sg * 3.6 + 0.25, 1, 'otab');
    }
    // foundations of the temples and storerooms between the court and the enclosure (low wall stumps)
    const rooms = [[-95, -40, 30, 22], [-90, 20, 18, 26], [40, -100, 34, 18], [95, -60, 20, 30], [-30, -100, 26, 16]];
    for (const [cx, cz, w, d] of rooms) {
      const h = 0.5 + R() * 0.8, t = 1.2;
      b.ragged(0, cx - w / 2, cx + w / 2, -0.2, h, cz - d / 2, cz - d / 2 + t, R, 0.6);
      b.ragged(0, cx - w / 2, cx + w / 2, -0.2, h, cz + d / 2 - t, cz + d / 2, R, 0.6);
      b.ragged(0, cx - w / 2, cx - w / 2 + t, -0.2, h, cz - d / 2, cz + d / 2, R, 0.6);
      b.ragged(0, cx + w / 2 - t, cx + w / 2, -0.2, h, cz - d / 2, cz + d / 2, R, 0.6);
    }
    // the foreground: low brick walls, broken to ragged tops, as the excavated temple foundations stand
    for (const [x0, z0, x1, z1, h] of RUINS) {
      const along = x1 - x0 > z1 - z0, y0 = Math.min(gh(x0, z0), gh(x1, z1)) - 0.3;
      if (along) b.ragged(1, -z1, -z0, y0, (s) => gh(s, z0) + h * (0.8 + 0.6 * fbm2(gn, s * 0.15, z0, 2)), x0, x1, R, 0.55, 3, 0.4);
      else b.ragged(0, x0, x1, y0, (s) => gh(x0, s) + h * (0.8 + 0.6 * fbm2(gn, x0, s * 0.15, 2)), z0, z1, R, 0.55, 3, 0.4);
    }
    const rm = shadowy(new Mesh(b.geometry(), brick)); scene.add(rm); standing.push(rm);
    // the round altar before the gate on the left-hand face: stepped rings of brick
    const rings = [[3.6, 0.55], [3.1, 1.15], [2.7, 2.6]];
    let y = 0;
    for (const [r, top] of rings) {
      const g = new CylinderGeometry(r, r + 0.03, top - y, 48, 1); g.translate(0, (top + y) / 2, 0);
      g.setAttribute('aMat', new Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1));
      g.translate(-16, 0, LV[0].half + 7); const am = shadowy(new Mesh(g, brick)); scene.add(am); standing.push(am); y = top;
    }
  });

  // ------------------------------------------------------------------ the ground, plants, broken brick and pebbles
  const cams = [[VIEW.wide.pos.x, VIEW.wide.pos.z], [VIEW.tall.pos.x, VIEW.tall.pos.z]];
  const avoid = RUINS.map(([x0, z0, x1, z1]) => [x0 - 0.4, z0 - 0.4, x1 + 0.4, z1 + 0.4]);
  const grounds = T('ground', () => { const ms = groundMesh(tex, cracks, COURT, gn, gn2); for (const m of ms) scene.add(m); return ms; });
  const banks = T('banks', () => { const m = ruinBanks(grounds[0].material, RUINS, gh, gn); scene.add(m); return m; });
  T('plants', () => plants(scene, { R, gn, gn2, court: COURT, encl: ENCL, avoid, cams }));
  T('rubble', () => scene.add(rubbleMesh(L, groundBits(R, { gn, gn2, court: COURT, cams, ruins: RUINS }))));

  // ------------------------------------------------------------------ visitors: a few, as in the photographs
  // a family before the gate of the left-hand face, a pair on the footpath from the plain, one by the altar
  const spots = [[-2.5, 61.5, 2.9], [-1.4, 62.2, 3.1], [-0.6, 61.2, 3.0], [3.5, 63.5, 0.4], [-15, 64.5, 2.2],
    [118, 145, 3.8], [119, 145.8, 3.9], [70, 98, 0.7], [58.5, 20, 4.7], [60, 12, 1.6]]
    .map(([x, z, rot]) => ({ x, y: gh(x, z), z, rot }));
  const crowd = T('people', () => makePeople({ points: spots, palette: 'city', seed: 1250, camera: VIEW.wide.pos, move: false, still: ctx.STILL,
    mix: { manteau: 0.35, chador: 0.2, shirt: 0.2, jacket: 0.15, boy: 0.05, girl: 0.05 } }));
  scene.add(crowd.group);

  // ------------------------------------------------------------------ the lamps on the base course
  const lampMat = new MeshStandardMaterial({ color: 0x7a6650, roughness: 0.6, metalness: 0.3, emissive: 0x000000 });
  T('lamps', () => {
    const at = [];
    for (let k = 0; k < 4; k++) {
      for (let j = 0; j < 19; j++) { const s = -LV[1].half + (j + 0.5) * P1; if (Math.abs(s) > 8.5) at.push([k, LAMP_D, LV[0].top, s]); }
      // the terraces: a lamp at the foot of each upper stage, where its facing still stands
      for (let i = 2; i <= 4; i++) for (let s = -LV[i].half + P1 / 2; s < LV[i].half; s += P1) if (Math.abs(s) > 3.5 && L.eSide(i, k, s) < 0.5) {
        const [lx, lz] = [LV[i].half + 1.2, s]; const a = k * Math.PI / 2, ca = Math.round(Math.cos(a)), sa = Math.round(Math.sin(a));
        at.push([k, lx, L.H(lx * ca + lz * sa, -lx * sa + lz * ca) , s]);
      }
      for (const s of [-4.9, 4.9]) at.push([k, LAMP_D + 3.6, 0, s]);
    }
    const m = new InstancedMesh(new BoxGeometry(0.3, 0.18, 0.24), lampMat, at.length), o = new Object3D();
    at.forEach(([k, xo, y, s], i) => {
      const a = k * Math.PI / 2, ca = Math.round(Math.cos(a)), sa = Math.round(Math.sin(a));
      o.position.set(xo * ca + s * sa, y + 0.13, -xo * sa + s * ca); o.rotation.set(0, a, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    scene.add(m);
  });

  // ------------------------------------------------------------------ light: the sun (or the moon), shadow-mapped
  const sun = new DirectionalLight(0xffffff, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; sun.shadow.radius = 2;
  const sc = sun.shadow.camera; sc.left = -150; sc.right = 150; sc.top = 150; sc.bottom = -150; sc.near = 1; sc.far = 600;
  sun.target.position.set(40, 0, 45); scene.add(sun, sun.target);

  // the sun stands high on the left of the view, as in the classic late-morning photographs: the left-hand face is
  // in half-shadow and the right-hand one lit; the moon at night stands at the same place on screen
  const SUN_NDC = [-0.62, 0.74], KEY_AZ = 128, KEY_EL = 46;
  const sunDay = new Vector3(), sunNight = new Vector3(), sunNow = new Vector3(), sunLast = new Vector3();
  const camPos = VIEW.wide.pos.clone(), camLook = VIEW.wide.look.clone();
  let shadowFrames = 8, lastAspect = 0;

  if (/[?&]debug=1/.test(location.search)) window.__cz = { scene, sun, L, times: { ...times, total: Math.round(performance.now() - t0) } };
  const hazeDay = new Color(0xe6dccb), warm = new Color(0xffc680), black = new Color(0);

  return {
    camera: { pos: camPos, look: camLook, fov: VIEW.wide.fov },
    sky: { ndc: SUN_NDC },
    flock: { yMin: 34, yMax: 60, zMin: -60, zMax: 60 },
    // explore mode (src/explore.js): the whole inner enclosure at true scale: round the ziggurat on its paved court,
    // in through any of the four gates and up the vaulted stair to the first terrace, on up the open flight to the
    // second, over the slumped mud of the upper stages, and out among the temple foundations; or fly over it all.
    // Walked on: the plain, the court, the ziggurat's walls, steps and mud core, the low walls; the arches over the
    // doors and the stair vaults hang over hollows, so they are solids and the doorways stay open.
    explore: {
      bounds: [[-ENCL + 3, -ENCL + 3], [ENCL - 3, -ENCL + 3], [ENCL - 3, ENCL - 3], [-ENCL + 3, ENCL - 3]],
      ground: [...grounds, banks, zig.walls, zig.mud, ...standing],
      solids: () => [zig.over],
      eye: 1.6, step: 0.42, head: 2.0, radius: 0.3, cell: 0.2,
      fly: { maxY: 120, up: 25 },
      debug: /[?&]debug=1/.test(location.search),
    },
    update(t, dt, camera) {
      U.uTime.value = t;
      crowd.update(t, dt, camera);
      const a = camera.aspect, tall = a < 0.8, v = tall ? VIEW.tall : VIEW.wide;
      camPos.copy(v.pos); camLook.copy(v.look);
      if (camera.fov !== v.fov) { camera.fov = v.fov; camera.updateProjectionMatrix(); }
      if (a !== lastAspect) {
        lastAspect = a;
        const f = camLook.clone().sub(camPos).normalize(), r = new Vector3().crossVectors(f, new Vector3(0, 1, 0)).normalize(), u = new Vector3().crossVectors(r, f);
        const th = Math.tan(MathUtils.degToRad(v.fov / 2));
        sunNight.copy(f).addScaledVector(r, SUN_NDC[0] * th * a).addScaledVector(u, SUN_NDC[1] * th).normalize().multiplyScalar(200);
        const fh = new Vector3(f.x, 0, f.z).normalize(), rh = new Vector3(r.x, 0, r.z).normalize(), az = MathUtils.degToRad(KEY_AZ), el = MathUtils.degToRad(KEY_EL);
        sunDay.copy(fh).multiplyScalar(Math.cos(az) * Math.cos(el)).addScaledVector(rh, -Math.sin(az) * Math.cos(el)).add(new Vector3(0, Math.sin(el), 0)).normalize().multiplyScalar(250);
        shadowFrames = 3;
      }
      if (window.__cz?.cam) { camPos.fromArray(window.__cz.cam[0]); camLook.fromArray(window.__cz.cam[1]); }
    },
    applyColors(col, night) {
      U.uNight.value = night;
      crowd.applyColors(col, night);
      crowd.setFill(0.16 * night, 0.13 * night, 0.1 * night);
      lights.hemi.color.copy(col.sky1).lerp(new Color(0xfff4e6), MathUtils.lerp(0.55, 0.3, night));
      lights.hemi.groundColor.set(night > 0.5 ? 0x14100c : 0xc9a47c);
      lights.hemi.intensity = MathUtils.lerp(1.3, 0.22, night);
      lights.back.intensity = MathUtils.lerp(0.3, 0.06, night);
      lights.key.intensity = 0;
      sunNow.lerpVectors(sunDay, sunNight, night);
      sun.position.copy(sun.target.position).add(sunNow);
      sun.color.set(0xfff2df).lerp(new Color(0xb4c0d8), night);
      sun.intensity = MathUtils.lerp(4.0, 0.34, night);
      lampMat.emissive.copy(black).lerp(warm, night * night).multiplyScalar(1.3);
      if (sunLast.distanceToSquared(sunNow) > 1e-4 || shadowFrames > 0) { sunLast.copy(sunNow); renderer.shadowMap.needsUpdate = true; shadowFrames--; }
      // the bright, dusty air of Khuzestan: a pale warm haze by day, deep blue by night
      U.uHaze.value.copy(col.sky3).lerp(hazeDay, 0.55 * (1 - night));
      U.uHazeK.value = MathUtils.lerp(0.0019, 0.0016, night);
      scene.fog.density = MathUtils.lerp(0.0011, 0.0015, night);
    },
  };
}

export default { id: 'chogha-zanbil', label: { province: 'خوزستان', city: 'شوش', place: 'چغازنبیل' }, build };
