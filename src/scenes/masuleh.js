// Masuleh (ماسوله), Fuman, Gilan: the stepped village on a steep green slope where the flat earthen roofs of one row
// of houses are the street of the row above. Some seventeen tiers of clay-plastered houses, each a box or two turned to
// follow the contour (masuleh/houses.js), with uneven clusters on the crest and a string of outlying houses running left
// along their lane; the Imamzadeh's ribbed green dome and its two brick minarets left of the middle, the bazaar's
// tarpaulins over the middle rows; walnuts and alders in the green pockets between houses; the Hyrcanian forest on the
// flanks, and above the village the big slope of grass and wood with branching tracks, gullies and the long road cut.
// The houses throw shadows from one shadow map drawn once (masuleh/shadow.js).
// By night sodium lamps pool orange on the walls and lanes, the bazaar is white with tube light, the shrine green.
// Seen from one place only (the slope across the valley, about level with the middle rows, over the tree tops), so
// all the detail is spent on that one view: what falls outside it is not built.
import {
  Vector3, Color, Mesh, PlaneGeometry, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Points, ShaderMaterial,
  AdditiveBlending, PerspectiveCamera, LatheGeometry, CylinderGeometry, Vector2, MathUtils, IcosahedronGeometry, InstancedMesh, Object3D,
} from 'three';
import { plasterTextures, earthTextures, windowTextures, mistTexture, glowSprite, CELL } from './masuleh/textures.js';
import { mistSystem } from './masuleh/mist.js';
import { canopy } from './masuleh/canopy.js';
import { Geo } from './masuleh/geo.js';
import { trees3d } from './masuleh/trees3d.js';
import { opaqueAlpha } from './masuleh/opaque.js';
import { people } from './masuleh/people.js';
import { lampSystem } from './masuleh/lamps.js';
import { houseKit, wallShader } from './masuleh/houses.js';
import { staticShadow } from './masuleh/shadow.js';

// ------------------------------------------------------------------ the shape of the place (metres)
const DZ = 9, DY = 6.0, ROWS = 17, K = 0.0013;         // row spacing back, row rise, how much the rows curve toward us
const FLOOR = 2.8, PLINTH = 0.5, SLAB = 0.22;
const curve = (x) => K * x * x;
const tilt = (x) => 0.03 * x + 3.0 * Math.sin(x * 0.019 + 0.6);   // the rows climb a little toward the right
// seen from the slope across the valley, about level with the middle rows (as in the photos taken from there)
const CAM = { pos: new Vector3(10, 60, 250), look: new Vector3(4, 68.6, -80), fov: 44 };
const SUN_NDC = [0.6, 0.81];   // where the real sky shows the winter noon sun with the view's heading (20°)
const PHONE = { pos: new Vector3(-6, 3, 0), look: new Vector3(-36, 30, 0) };   // phone: the shrine and its terraces in the middle, a thinner band of foliage below
const camOut = { pos: CAM.pos.clone(), look: CAM.look.clone(), fov: CAM.fov };    // the sun (and the moon) in the corner of sky over the lower ridge on the right
const halfRow = (r) => 50 + 62 * Math.sin(Math.PI * (r + 3) / (ROWS + 4.5));   // the village is a rounded cluster: widest in its middle rows
const rowX0 = (r) => 10 * Math.sin(r * 0.9) + (r - 8) * 1.5;                    // and its middle wanders, drifting right as it climbs
const SHR = { r: 5, x: rowX0(5) - 44 };   // the shrine stands among the houses, left of the middle, a third of the way up
// its frame, and the ground inside it: the terrain is let down to its floor so that one can walk in
const SHF = (() => { const xc = SHR.x, z0 = curve(xc) - SHR.r * DZ + 0.5, yb = SHR.r * DY + tilt(xc) - 0.3, l = Math.hypot(1, 2 * K * xc); return { xc, z0, yb, rx: 1 / l, rz: 2 * K * xc / l }; })();
const inShrine = (x, z) => { const dx = x - SHF.xc, dz = z - SHF.z0, lx = dx * SHF.rx + dz * SHF.rz, lz = -dx * SHF.rz + dz * SHF.rx; return Math.abs(lx) < 6.2 && lz > -11 && lz < 1.6; };
const OUR = 0.265;              // the slope of our own side of the valley, where we stand
const OUTR = (x) => 9.2 - (x + 110) * 0.012;   // the row the outlying houses to the left stand on, along their lane
const roadA = (x) => 62 + 0.11 * (x + 250) + 9 * Math.sin(x * 0.012);          // the road cut across the slope above the village (metres above the top row, along the slope)

export default {
  id: 'masuleh',
  label: { province: 'گیلان', city: 'فومن', place: 'ماسوله' },
  build(ctx) {
    const { scene, rng, noise2, fbm, renderer } = ctx;
    const t0 = performance.now();
    scene.fog.near = 230; scene.fog.far = 1900;
    ctx.camera.near = 2; ctx.camera.far = 2600; ctx.camera.updateProjectionMatrix();
    const hn = noise2(1201, 256), vn = noise2(1202, 64);
    const smooth01 = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

    // ---------------------------------------------------------------- terrain: valley, stepped village, forest, ridge
    // s = distance back from row 0 along the curved rows (negative = uphill, away from us)
    const villageMask = (x, s) => {
      const t = -s / DZ; if (t < -0.6 || t > ROWS + 0.2) return 0;
      const r = MathUtils.clamp(t, 0, ROWS - 1), hw = halfRow(r) + (fbm(vn, r * 0.4, 3.3, 3) - 0.5) * 30;
      return smooth01(hw + 8, hw - 6, Math.abs(x - rowX0(r))) * smooth01(-0.6, -0.1, t) * smooth01(ROWS + 0.2, ROWS - 0.3, t);
    };
    const stepped = (s) => { const t = -s / DZ; if (t <= 0) return 0; const r = Math.floor(t), f = t - r; return (r + MathUtils.clamp((f - 0.1) / 0.65, 0, 1)) * DY; };   // a straight ramp: the stairs between houses lie on it
    const profile = (x, s) => {
      // the mean slope with its valley, the forest above and the ridge
      if (s > 0) { const v = -10.5 * smooth01(0, 13, s); return s > 22 ? v + (s - 22) * OUR : v; }
      const u = -s;
      if (u < ROWS * DZ) return u * (DY / DZ) + DY * 0.35;
      let a = u - ROWS * DZ; const top = ROWS * DY + DY * 0.35;
      const d = a - roadA(x); a -= MathUtils.clamp(d, -5, 5) + 5;          // the road: a level bench cut into the slope
      // one big slope climbing on above the village to a ridge that is high on the left and comes down to the right
      return top + 300 * (1 - Math.exp(-Math.max(a, -8) / 330)) * (1.45 - 0.98 * smooth01(-220, 330, x)) - Math.max(0, a - 420) * 0.3;
    };
    // how wooded the ground is, 0 grass and scrub … 1 closed forest: the flanks of the village and the high slope are forest,
    // the slope straight above the village is grass with patches of wood
    const woodAt = (x, s) => {
      const a = -s - ROWS * DZ, n = fbm(vn, x * 0.011 + 9, s * 0.015, 4) * 0.75 + fbm(hn, x * 0.05 + 3, s * 0.06, 3) * 0.25;
      const flank = smooth01(95, 190, Math.abs(x - 12) - (a > 0 ? a * 0.45 : 0)) * 0.3;
      const lane = x < -100 ? smooth01(22, 8, Math.abs(-s - OUTR(x) * DZ)) * smooth01(-100, -120, x) * smooth01(-245, -225, x) * 0.45 : 0;   // the outlying houses' clearing
      return smooth01(0.5, 0.57, n + flank + smooth01(300, 460, a) * 0.2 + (s > -4 ? 0.3 : 0) - lane);
    };
    // tracks on the slope above the village, as polylines in (x, metres up the slope above the top row): one climbing
    // from the top of the village to the road, branching, one going on up to the high pasture, a short one to the right
    const TRACKS = [[[-70, 2], [-20, 30], [40, 56], [70, 80]], [[-20, 30], [-90, 70], [-150, 120]], [[45, 70], [-30, 130], [-110, 190], [-170, 260]], [[10, 4], [70, 24], [130, 50]], [[-150, 120], [-215, 150]]];
    const trackD = (x, a) => { let best = 1e9; for (const T of TRACKS) for (let i = 0; i < T.length - 1; i++) { const [x0, a0] = T[i], [x1, a1] = T[i + 1], dx = x1 - x0, da = a1 - a0, t = MathUtils.clamp(((x - x0) * dx + (a - a0) * da) / (dx * dx + da * da), 0, 1); best = Math.min(best, Math.hypot(x - x0 - dx * t, a - a0 - da * t)); } return best; };
    // gullies running down the slope above, and the rock scarps high up
    const GULLY = [[-120, 7, 9], [-35, 5, 7], [95, 8, 10], [175, 6, 8]];
    const gullyAt = (x, a) => { if (a < 25) return 0; let g = 0; for (const [gx, dep, w] of GULLY) { const c = gx + 14 * Math.sin(a * 0.017 + gx); g += dep * Math.exp(-Math.pow((x - c) / w, 2)); } return g * smooth01(25, 70, a); };
    const heightAt = (x, z) => {
      const s = z - curve(x), m = villageMask(x, s);
      const ridges = (fbm(hn, x * 0.007 + 3, s * 0.006, 5) - 0.5) * 46 * smooth01(-ROWS * DZ - 20, -ROWS * DZ - 150, s);
      const rough = (fbm(hn, x * 0.05, s * 0.05, 3) - 0.5) * 3.2;
      const natural = profile(x, s) + tilt(x) + ridges + rough - gullyAt(x, -s - ROWS * DZ);
      const built = stepped(s) + tilt(x) + (s > 0 ? profile(x, s) : 0);
      const h = natural * (1 - m) + built * m;
      return inShrine(x, z) ? Math.min(h, SHF.yb - 0.1) : h;
    };

    // the view: everything is tested against a frustum a little wider than the widest screen, and a phone's tall one
    const viewCams = [new PerspectiveCamera(CAM.fov * 1.15, 2.5, 1, 3000), new PerspectiveCamera(CAM.fov * 1.3 * 1.12, 0.45, 1, 3000)];
    for (const c of viewCams) { c.position.copy(CAM.pos); c.lookAt(CAM.look); c.updateMatrixWorld(); c.updateProjectionMatrix(); }
    viewCams[1].position.add(PHONE.pos); viewCams[1].lookAt(CAM.look.clone().add(PHONE.look)); viewCams[1].updateMatrixWorld();
    const pv = new Vector3();
    const inView = (x, y, z, m = 0.05) => viewCams.some((c) => { pv.set(x, y, z).project(c); return pv.z < 1 && Math.abs(pv.x) < 1 + m && Math.abs(pv.y) < 1 + m; });

    // where the sun (by night the moon) stands, as a direction from the view: the key light comes from there
    const sunCam = new PerspectiveCamera(CAM.fov, 1.6, 1, 3000); sunCam.position.copy(CAM.pos); sunCam.lookAt(CAM.look); sunCam.updateMatrixWorld(); sunCam.updateProjectionMatrix();
    const SUN = new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(sunCam).sub(CAM.pos).normalize();
    const KEY = new Vector3(Math.sign(SUN.x) * 0.62, 0.62, 0.48).normalize();   // the sun stands on that side; its light is brought round a little so the fronts are lit, as in the photos
    const lamps = lampSystem();
    const mistTex = mistTexture();
    const mist = mistSystem(mistTex);
    const earth = earthTextures();
    const shadow = staticShadow(4096);

    // terrain grid: fine where the village is, coarse elsewhere
    const xs = [], zs = [];
    for (let x = -460; x <= 460;) { xs.push(x); x += Math.abs(x) < 190 ? 1.5 : 5; }
    for (let z = -620; z <= 270;) { zs.push(z); z += z > -180 && z < 36 ? 1.5 : z < -180 && z > -330 ? 3 : 5; }
    const NX = xs.length, NZ = zs.length;
    const tp = new Float32Array(NX * NZ * 3), tuv = new Float32Array(NX * NZ * 2), tm = new Float32Array(NX * NZ);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, x = xs[i], z = zs[j];
      tp[k * 3] = x; tp[k * 3 + 1] = heightAt(x, z); tp[k * 3 + 2] = z; tuv[k * 2] = x / 6; tuv[k * 2 + 1] = z / 6;
      tm[k] = villageMask(x, z - curve(x));
    }
    const tidx = [];
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; tidx.push(a, c, b, b, c, d); }
    const tg = new BufferGeometry();
    tg.setAttribute('position', new Float32BufferAttribute(tp, 3)); tg.setAttribute('uv', new Float32BufferAttribute(tuv, 2)); tg.setIndex(tidx);
    tg.computeVertexNormals();
    { // colour: earth streets and stone banks in the village; forest floor, clearings and rock outside
      const nrm = tg.attributes.normal, col = new Float32Array(NX * NZ * 3), c = new Color(), c2 = new Color();
      const street = new Color('#a39a86'), bank = new Color('#857c66'), floor = new Color('#3f4d2c'), grass = new Color('#6f7a4e'), dry = new Color('#8d8562'), rock = new Color('#8a8578'), riverbed = new Color('#8b877c'), cut = new Color('#dcc59a'), garden = new Color('#4c5a31'), under = new Color('#2c3d1c'), roadC = new Color('#d2c8b4'), scrub = new Color('#46562a'), trackC = roadC.clone().lerp(dry, 0.35);
      for (let k = 0; k < NX * NZ; k++) {
        const x = tp[k * 3], z = tp[k * 3 + 2], ny = nrm.getY(k), s = z - curve(x), a = -s - ROWS * DZ;
        // grass and scrub, drier in patches, under the trees a dark floor
        c.copy(grass).lerp(dry, smooth01(0.42, 0.62, fbm(hn, x * 0.021 + 2, s * 0.03, 4))).multiplyScalar(0.82 + 0.36 * fbm(vn, x * 0.11, s * 0.11, 3));
        c.lerp(floor, woodAt(x, s) * 0.85);
        if (a > 0 && ny < 0.72) c.lerp(rock, 0.4 * smooth01(0.72, 0.5, ny));
        if (a > 20) { const d = a - roadA(x), cw = 7 + 12 * fbm(vn, x * 0.05, 7.7, 3) + 20 * smooth01(-80, 60, x); if (d > -8 && d < 46) { c.lerp(cut, smooth01(cw, 5, d) * smooth01(3.5, 5.5, d) * 0.85); c.lerp(roadC, smooth01(-7, -5, d) * smooth01(6, 4, d)); } }
        if (a > -2) { const td = trackD(x, a); if (td < 1.6) c.lerp(trackC, smooth01(1.6, 0.5, td) * 0.6); }   // thin worn paths, not broad pale roads (page192, flickr063)
        if (a > 230 && a < 330) c.lerp(rock, smooth01(0.55, 0.65, fbm(hn, x * 0.03 + 1, a * 0.05, 3)) * smooth01(-150, -80, x) * smooth01(90, 20, x) * 0.9);
        if (x < -95 && a < -40 && a > -100) { const rd = Math.abs(-s - OUTR(x) * DZ + 2.5); if (rd < 2) c.lerp(roadC, smooth01(2, 1, rd) * 0.7); }
        if (s > 6 && s < 26) c.lerp(riverbed, smooth01(9, 15, s) * smooth01(26, 20, s));
        if (s > 20) c.lerp(under, smooth01(20, 30, s) * 0.9);   // our own side: dark undergrowth beneath the trees
        c2.copy(street).lerp(bank, smooth01(0.85, 0.55, ny)).lerp(scrub, smooth01(0.95, 0.8, ny) * (0.45 + 0.55 * fbm(hn, x * 0.15, s * 0.15, 2)));   // the steep banks between the lanes are tangled green
        if (tm[k] > 0) c2.lerp(garden, 0.85 * smooth01(0.5, 0.62, fbm(vn, x * 0.035 + 4, Math.round(-s / DZ) * 0.45, 2)));   // the pockets between the houses are gardens and trees
        c.lerp(c2, tm[k]);
        col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
      }
      tg.setAttribute('color', new Float32BufferAttribute(col, 3));
    }
    const terrainMat = mist.patch(shadow.patch(lamps.patch(new MeshStandardMaterial({ map: earth.map, normalMap: earth.normalMap, vertexColors: true, roughness: 0.97, metalness: 0 })), 0.3), { key: 'terrain' });
    terrainMat.normalScale.set(1.2, 1.2);
    const terrain = new Mesh(tg, terrainMat); scene.add(terrain);

    // the far mountains: big, rocky above the forest line, mostly hidden in haze and cloud
    const far = (() => {
      const g = new PlaneGeometry(2600, 700, 260, 70); g.rotateX(-Math.PI / 2);
      const p = g.attributes.position, col = new Float32Array(p.count * 3), forestC = new Color('#3d5240'), rockC = new Color('#77766e'), c = new Color();
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i) - 1250, t = (z + 1600) / 700;           // 0 back … 1 front
        const peaks = Math.pow(fbm(hn, x * 0.0016 + 11, 4.2, 3), 1.3) * 1700 + fbm(hn, x * 0.02, z * 0.02, 3) * 50;
        // the sun and the moon stand in front of these peaks on screen (the sky draws them 700 m out), so the range dips
        // where they are and they stay clear in the sky above it
        const ang = Math.atan2(x - CAM.pos.x, -(z - CAM.pos.z)) - Math.atan2(SUN.x, -SUN.z), dip = 1 - 0.6 * smooth01(0.22, 0.05, Math.abs(ang));
        // ridged rock: sharp crests and gullies running down the face, so it reads as a rocky range, not a smooth cone
        const rid = 1 - Math.abs(2 * fbm(hn, x * 0.006 + 31, z * 0.009 + 7, 4) - 1), gul = fbm(vn, x * 0.03 + 5, z * 0.012, 3);
        const y = (peaks + rid * rid * 110 - gul * 40) * dip * Math.sin(Math.min(1, t * 1.25) * Math.PI) * (0.65 + 0.35 * (1 - t)) - 60;
        p.setXYZ(i, x, y, z);
      }
      g.computeVertexNormals();
      // colour by height and slope: forest low down, grass and scree, grey rock on the steep faces, and in winter snow
      // lying in the gullies and on the gentler ledges of the high crest (page192: a snow-streaked rocky ridge)
      const nrm = g.attributes.normal, snowC = new Color('#e4e8ec'), screeC = new Color('#8f8676'), grassC = new Color('#6b6a4c');
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ny = nrm.getY(i), n1 = fbm(hn, x * 0.03, z * 0.03, 3), n2 = fbm(vn, x * 0.08 + 3, z * 0.05, 2);
        c.copy(forestC).lerp(grassC, smooth01(430, 560, y + n1 * 80)).lerp(rockC, smooth01(560, 700, y + n1 * 90));
        c.lerp(screeC, smooth01(0.8, 0.6, ny) * smooth01(450, 600, y) * 0.6).multiplyScalar(0.8 + 0.4 * n2);
        c.lerp(snowC, smooth01(760, 900, y + n2 * 160) * smooth01(0.55, 0.75, ny + (n1 - 0.5) * 0.5) * 0.9);
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      g.setAttribute('color', new Float32BufferAttribute(col, 3));
      const m = mist.patch(new MeshStandardMaterial({ vertexColors: true, roughness: 1, map: earth.map }), { key: 'far', fogK: 0.32, mistK: 0.07 });
      const mesh = new Mesh(g, m); scene.add(mesh); return { m };
    })();

    // ---------------------------------------------------------------- the village
    const plaster = plasterTextures(), win = windowTextures();
    const walls = new Geo({ aW: 4 }), roofs = new Geo(), wins = new Geo({ aLit: 1, aSeed: 1 });
    const r = rng(1301);
    const R = (a, b) => a + r() * (b - a), pick = (arr) => arr[Math.floor(r() * arr.length)];
        const lights = [];   // window glow points at night [x, y, z, seed]
    const trees = [];    // planted later
    const houses = [];
    const folk = [];     // people on the roofs and stairs
    const lampList = []; // street lamps [x, y, z, strength]
    const STONE = new Color('#8f8a80');
    const pad = 3 / 1024; // keep atlas samples off the neighbouring cells
    const cellUV = (cell, u0, v0, u1, v1) => { const [cu, cv] = win.cell(cell); const W = 0.25 - 2 * pad, H = 0.25 - 2 * pad; return [[cu + pad + u0 * W, cv + pad + v0 * H], [cu + pad + u1 * W, cv + pad + v0 * H], [cu + pad + u1 * W, cv + pad + v1 * H], [cu + pad + u0 * W, cv + pad + v1 * H]]; };

    const smokes = [];
    const kit = houseKit({ walls, roofs, wins, cellUV, CELL, r, R, pick, lights, lampList, folk, smokes, houses, inView, heightAt, cam: CAM.pos, DZ, DY, curve, tilt, K });
    const house = kit.house;
    // stone stairs climbing between two houses from one roof-street to the next (they lie on the terrain's ramp)
    function stairs(xc, r0, sw) {
      const z0 = curve(xc) - r0 * DZ, yb = r0 * DY + tilt(xc), slope = 2 * K * xc;
      const O = new Vector3(xc, yb, z0), Rv = new Vector3(1, 0, slope).normalize(), Fv = new Vector3(-slope, 0, 1).normalize();
      if (!inView(xc, yb + 3, z0, 0.1)) return;
      roofs.setFrame(O, Rv, new Vector3(0, 1, 0), Fv);
      const n = 22, run = DZ * 0.65, z1 = -DZ * 0.1, hw = sw / 2, tint = R(0.85, 1.05);
      const suv = (f, x, y, z) => f === 't' ? [(O.x + x) / 2, (O.z + z) / 2] : [(x + z) / 2, y / 2];
      for (let i = 0; i < n; i++) {
        const yt = (i + 1) * DY / n, zf = z1 - i * run / n, zb = zf - run / n, k = tint * (0.85 + r() * 0.2);
        roofs.box(-hw, hw, yt - 0.9, yt, zb - 0.02, zf, 'ft', suv, (f) => f === 't' ? [STONE.r * k, STONE.g * k, STONE.b * k] : [STONE.r * k * 0.7, STONE.g * k * 0.7, STONE.b * k * 0.7]);
      }
      // the landing at the foot, and people going up or down
      roofs.box(-hw, hw, -0.05, 0.02, z1, 0.6, 't', suv, () => [STONE.r * tint, STONE.g * tint, STONE.b * tint]);
      if (r() < 0.45) { const i = Math.floor(R(3, n - 3)), p = roofs.w(R(-hw * 0.5, hw * 0.5), (i + 1) * DY / n, z1 - (i + 0.5) * run / n); folk.push({ x: p[0], y: p[1], z: p[2] }); }
      if (r() < 0.75) { const p = roofs.w(hw - 0.15, DY * 0.5 + 2.6, z1 - run * 0.5); lampList.push([p[0], p[1], p[2], 0.9, 0]); }
    }
    // the bazaar's awnings: cloth and blue tarpaulin on poles over the shopfronts, clustered and overlapping
    function awnings(h) {
      roofs.setFrame(new Vector3(h.xc, h.yb, h.z0), h.Rv, new Vector3(0, 1, 0), h.Fv);
      for (let x = -h.w / 2 + R(0, 0.8); x < h.w / 2 - 1;) {
        const aw = Math.min(R(2, 4.5), h.w / 2 - x), y0 = R(2.5, 2.9), dp = R(1.8, 3.2), y1 = y0 - R(0.3, 0.7), ac = pick([[0.22, 0.4, 0.72], [0.28, 0.48, 0.78], [0.78, 0.78, 0.75], [0.33, 0.45, 0.66], [0.62, 0.6, 0.55], [0.2, 0.36, 0.62]]);
        if (r() < 0.95) {
          kit.quadN(roofs, [x, y0, 0.05], [x + aw, y0, 0.05], [x + aw, y1, dp], [x, y1, dp], [0, 0.97, 0.24], [[0, 0], [1, 0], [1, 1], [0, 1]], ac);
          kit.quadN(roofs, [x, y0 - 0.02, 0.05], [x + aw, y0 - 0.02, 0.05], [x + aw, y1 - 0.02, dp], [x, y1 - 0.02, dp], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], [ac[0] * 0.5, ac[1] * 0.5, ac[2] * 0.5]);
          for (const px of [x + 0.1, x + aw - 0.1]) roofs.box(px - 0.04, px + 0.04, 0, y1, dp - 0.1, dp - 0.02, 'flr', (f, a, b, c) => [a, b], () => [0.3, 0.28, 0.25]);
          const p = roofs.w(x + aw / 2, y1 - 0.3, dp * 0.5); if (r() < 0.7) lampList.push([p[0], p[1], p[2], R(0.45, 0.7), 1]);
        }
        x += aw + (r() < 0.8 ? -R(0, 0.5) : R(0.1, 0.6));   // one broad overlapping run of canvas over the shopfronts (page188)
      }
    }
    // the rows, from the bottom (the bazaar by the river) up
    for (let rr = 0; rr < ROWS; rr++) {
      const hw = halfRow(rr) + 16, x0 = rowX0(rr);
      let x = x0 - hw + R(0, 6);
      while (x < x0 + hw) {
        const wk = r(), w = wk < 0.15 ? R(4.5, 6) : wk < 0.65 ? R(6.5, 10) : R(10, 14), xc = x + w / 2;
        if (rr === SHR.r && Math.abs(xc - SHR.x) < 7 + w / 2) { x += w; continue; }
        const edge = Math.min(xc - (x0 - hw), x0 + hw - xc);
        const m = villageMask(xc, -rr * DZ);
        if (m < 0.5 || r() < 0.03 + 0.28 * smooth01(0.58, 0.7, fbm(vn, xc * 0.035 + 4, rr * 0.45, 2)) + (edge < 30 ? 0.2 : 0)) { // a gap: a pocket of walnuts and alders, a garden plot, or the stair between houses
          if (m > 0.5 && r() < 0.6 && !(Math.abs(rr - SHR.r - 0.5) < 1 && Math.abs(xc - SHR.x) < 6 + w / 2)) kit.retaining(xc, rr, w * R(0.6, 1.0));   // never one through the shrine
          if (m > 0.2) {
            const kinds = ['walnut', 'walnut', 'poplar', 'alder', 'bush', 'oak'], zz = curve(xc) - rr * DZ;
            trees.push({ x: xc + R(-1.5, 1.5), z: zz - R(1.5, 5), kind: pick(kinds), h: R(8, 14) });
            if (r() < 0.7) trees.push({ x: xc + R(-3.5, 3.5), z: zz + R(-3, 1.5), kind: pick(kinds), h: R(5, 9) });
            if (r() < 0.5) trees.push({ x: xc + R(-3.5, 3.5), z: zz + R(-6, 0), kind: 'bush', h: R(4, 7) });
          }
          x += w * R(0.6, 1.2); continue;
        }
        const floors = r() < 0.15 ? 1 : r() < 0.72 ? 2 : 3;
        // the bazaar: two rows of shops in the middle of the village, spilling onto the rows above and below
        const gapNext = r() < 0.25, baz = ((rr === 6 || rr === 7) && Math.abs(xc - x0 + 12) < 58) || ((rr === 5 || rr === 8) && Math.abs(xc - x0 + 18) < 30 && r() < 0.6);
        const hrec = house(xc, rr, w, DZ - R(0.4, 2.2), baz ? 2 : floors, { shop: baz || (rr < 1 && r() < 0.5), yaw: baz || (Math.abs(rr - SHR.r - 0.5) < 1 && Math.abs(xc - SHR.x) < 18 + w / 2) ? R(-0.1, 0.1) : undefined,   // the shrine's neighbours stand square, so no corner swings into it
           fwd: baz ? R(-0.6, 0.6) : rr === SHR.r + 1 && Math.abs(xc - SHR.x) < 6.5 + w / 2 ? -3.2 : undefined });   // the houses behind the shrine stand clear of its back wall and minarets
        if (hrec && baz) awnings(hrec);
        const gap = gapNext ? (r() < 0.6 ? R(1.6, 2.6) : R(0.6, 1.3)) : R(0, 0.25);
        if (gap > 1.5 && rr < ROWS - 1) stairs(x + w + gap / 2, rr, gap - 0.1);
        x += w + gap;
      }
    }

    // the crest: uneven clusters standing above the top rows, on the natural slope
    const extra = [];
    for (const [cx, n, r0] of [[rowX0(16) - 50, 4, ROWS - 0.4], [rowX0(16) - 8, 5, ROWS + 0.1], [rowX0(16) + 30, 3, ROWS - 0.2], [rowX0(16) + 64, 2, ROWS - 0.8]]) {
      let x = cx - n * 4;
      for (let k = 0; k < n; k++) { const w = R(5.5, 9), h = house(x + w / 2, r0 + R(-0.3, 1.0) + (k % 2) * 0.6, w, R(6, 8), r() < 0.5 ? 2 : 1, { ground: true }); if (h) extra.push(h); x += w + R(0.3, 3.5); }
    }
    // outlying houses running left along their lane, out of the village toward the road
    for (let x = -116; x > -232;) {
      const w = R(5.5, 10), xc = x - w / 2;
      if (r() < 0.8) { const h = house(xc, OUTR(xc) + R(-0.3, 0.3), w, R(6, 8.5), r() < 0.55 ? 2 : r() < 0.6 ? 1 : 3, { ground: true, fwd: R(-1.5, 1) }); if (h) extra.push(h); }
      if (r() < 0.5) { const zz = curve(xc) - OUTR(xc) * DZ; trees.push({ x: xc + R(-3, 3), z: zz + R(2, 5), kind: pick(['walnut', 'alder', 'poplar']), h: R(7, 13) }); }
      x -= w + R(0.5, 8);
    }
    // the one small pale building standing alone above the village, below the road
    { const h = house(28, ROWS + 4.4, 6.5, 5.5, 1, { ground: true, tint: [0.78, 0.75, 0.68], yaw: 0.15, ruin: false }); if (h) extra.push(h); }
    const nearExtra = (x, z, m) => extra.some((h) => Math.abs(h.xc - x) < h.w / 2 + m && z < h.z0 + m && z > h.z0 - h.D - m);

    const wallMat = mist.patch(shadow.patch(lamps.patch(wallShader(new MeshStandardMaterial({ map: plaster.map, normalMap: plaster.normalMap, vertexColors: true, roughness: 0.93, metalness: 0 }), mistTex))), { key: 'wall', steps: 2 });
    wallMat.normalScale.set(0.8, 0.8);
    const roofMat = mist.patch(shadow.patch(lamps.patch(new MeshStandardMaterial({ map: earth.map, normalMap: earth.normalMap, vertexColors: true, roughness: 0.96, metalness: 0 }))), { key: 'roof', steps: 2 });
    const winU = { uNight: { value: 0 }, uTime: { value: 0 } };
    const winMat = new MeshStandardMaterial({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, map: win.map, normalMap: win.normalMap, emissiveMap: win.glassMap, emissive: new Color('#ffe6c4'), alphaTest: 0.5, roughness: 0.55, metalness: 0 });
    winMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, winU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aLit, aSeed; varying float vLit; varying vec3 vTone; uniform float uTime;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float fl = aSeed > 0.86 ? 0.72 + 0.28 * sin(uTime * (7.0 + aSeed * 9.0)) * sin(uTime * (2.3 + aSeed * 3.0) + aSeed * 30.0) : 1.0;
          vLit = aLit * fl * (0.6 + 0.55 * fract(aSeed * 17.31));
          float tn = fract(aSeed * 7.73); vTone = tn > 0.35 ? vec3(0.8, 0.96, 1.32) : tn > 0.15 ? vec3(1.0) : vec3(1.0, 0.72, 0.42);   // most windows cool white (flickr040)`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLit; varying vec3 vTone; uniform float uNight;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vLit * uNight * 2.4 * vTone;');
    };
    mist.patch(shadow.patch(winMat, 0.05), { key: 'win', steps: 2 });

    // ---------------------------------------------------------------- the Imamzadeh (the village shrine)
    // As the photos show it: a plain pale plastered hall with a green door and a band of tile under its eave, a low drum
    // with small arched niches, a green-glazed ribbed dome a little swollen above the drum, and behind it two tall plain
    // cylindrical minarets of brown brick, each crowned with a band of coloured tile, a cornice and a small green cap.
    // clear the shrine's hall of anything the rows built into it (a neighbour's foot, a chimney), so its inside is clean
    { const inHall = (x, y, z) => { const dx = x - SHF.xc, dz = z - SHF.z0, lx = dx * SHF.rx + dz * SHF.rz, lz = -dx * SHF.rz + dz * SHF.rx; return Math.abs(lx) < 4.55 && lz > -9.45 && lz < -0.05 && y > SHF.yb - 0.5 && y < SHF.yb + 4.6; };
      for (const G of [walls, roofs, wins]) G.cull(inHall); }
    const shrine = (() => {
      const xc = SHR.x, z0 = curve(xc) - SHR.r * DZ + 0.5, yb = SHR.r * DY + tilt(xc) - 0.3;
      const Rv = new Vector3(1, 0, 2 * K * xc).normalize(), Fv = new Vector3(-2 * K * xc, 0, 1).normalize(), Uv = new Vector3(0, 1, 0), O = new Vector3(xc, yb, z0);
      for (const G of [walls, roofs, wins]) G.setFrame(O, Rv, Uv, Fv);
      const pale = new Color('#dcd4c0'), pc = [pale.r, pale.g, pale.b], wuv = (f, x, y, z) => [(f === 'f' ? x : z) / 6, y / 12], ruv = (f, x, y, z) => [x / 6, z / 6];
      const BH = 4.6, casters = [], shrineCaps = [];
      const wcol = (f, x, y) => { const a = y > BH - 0.6 ? 0.78 : y < 0.8 ? 0.85 : 1; return [pc[0] * a, pc[1] * a, pc[2] * a]; }, wex = { aW: [1.5, 1.5, 0.93, 1] };
      // the outer walls; the front is cut round the open doorway (DW wide, DH2 high), so one can walk in
      const DW = 0.85, DH2 = 2.5, WT = 0.3;
      walls.box(-4.6, 4.6, -6, BH, -9.5, 0, 'lrb', wuv, wcol, wex);
      walls.box(-4.6, -DW, -6, BH, -WT, 0, 'f', wuv, wcol, wex); walls.box(DW, 4.6, -6, BH, -WT, 0, 'f', wuv, wcol, wex);
      walls.box(-DW, DW, DH2, BH, -WT, 0, 'f', wuv, wcol, wex); walls.box(-DW, DW, -6, -0.02, -WT, 0, 'f', wuv, wcol, wex);
      // what is overhead (the eave, the tile band, the lintel, the ceiling) is kept out of the walking ground
      const sRoof = new Geo();
      sRoof.setFrame(O, Rv, Uv, Fv);
      sRoof.box(-4.8, 4.8, BH - 0.5, BH - 0.15, -9.6, 0.08, 'flr', ruv, () => [0.18, 0.42, 0.42]);           // the band of tile under the eave
      sRoof.box(-4.9, 4.9, BH, BH + 0.2, -9.6, 0.3, 'flrtd', ruv, (f) => f === 't' ? [0.62, 0.6, 0.55] : [0.25, 0.2, 0.15]);
      roofs.box(-1.15, -DW, 0, DH2 + 0.35, -0.1, 0.06, 'flrt', ruv, () => [0.82, 0.8, 0.74]);                // the pale door frame
      roofs.box(DW, 1.15, 0, DH2 + 0.35, -0.1, 0.06, 'flrt', ruv, () => [0.82, 0.8, 0.74]);
      sRoof.box(-1.15, 1.15, DH2, DH2 + 0.35, -0.1, 0.06, 'fdt', ruv, () => [0.82, 0.8, 0.74]);
      // the green door leaf stands open against the inside of the front wall
      kit.quadN(sRoof, [DW, 0, -WT - 0.04], [DW, 0, -WT - 0.04 - 1.65], [DW, DH2 - 0.05, -WT - 0.04 - 1.65], [DW, DH2 - 0.05, -WT - 0.04], [-1, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], [0.1, 0.34, 0.22]);
      kit.quadN(sRoof, [DW + 0.05, 0, -WT - 0.04], [DW + 0.05, 0, -WT - 0.04 - 1.65], [DW + 0.05, DH2 - 0.05, -WT - 0.04 - 1.65], [DW + 0.05, DH2 - 0.05, -WT - 0.04], [1, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], [0.08, 0.27, 0.18]);
      // ---- inside (begun; no interior photos found yet, so it is kept plain: no tile patterns or texts are invented):
      // whitewashed walls over a dado of plain turquoise tile, a carpeted floor, a painted timber ceiling on beams, and
      // in the middle the tomb under its grille cage (zarih), lit by one hanging lamp
      const IX = 4.6 - WT, IZ0 = -9.5 + WT, IZ1 = -WT, IH = BH - 0.15, sFloor = new Geo();
      sFloor.setFrame(O, Rv, Uv, Fv);
      const white = [0.86, 0.84, 0.79], iex = { aW: [1.5, 1.5, 0.1, 0.92] }, iuv = [[0, 0], [1.4, 0], [1.4, 0.4], [0, 0.4]];
      const ibuv = (f, x, y, z) => [(f === 'f' || f === 'b' ? x : z) / 6, y / 12], icol = () => white;
      walls.box(-IX, IX, 0, IH, IZ0 - 0.01, IZ0, 'f', ibuv, icol, iex);                 // back
      walls.box(-IX - 0.01, -IX, 0, IH, IZ0, IZ1, 'r', ibuv, icol, iex);                // left
      walls.box(IX, IX + 0.01, 0, IH, IZ0, IZ1, 'l', ibuv, icol, iex);                  // right
      for (const [a, b, y0, y1] of [[-IX, -DW, 0, IH], [DW, IX, 0, IH], [-DW, DW, DH2, IH]]) walls.box(a, b, y0, y1, IZ1, IZ1 + 0.01, 'b', ibuv, icol, iex);   // front, round the door
      for (const sx of [-DW, DW]) kit.quadN(walls, [sx, 0, 0], [sx, 0, IZ1], [sx, DH2, IZ1], [sx, DH2, 0], [-Math.sign(sx), 0, 0], iuv, white, iex);   // the doorway's reveals
      kit.quadN(sRoof, [-DW, DH2, 0], [DW, DH2, 0], [DW, DH2, IZ1], [-DW, DH2, IZ1], [0, -1, 0], iuv, white);
      const tile = [0.2, 0.46, 0.5], dado = 1.1, e = 0.02;
      kit.quadN(sRoof, [-IX + e, 0, IZ0 + e], [IX - e, 0, IZ0 + e], [IX - e, dado, IZ0 + e], [-IX + e, dado, IZ0 + e], [0, 0, 1], iuv, tile);
      kit.quadN(sRoof, [-IX + e, 0, IZ1 - e], [-IX + e, 0, IZ0 + e], [-IX + e, dado, IZ0 + e], [-IX + e, dado, IZ1 - e], [1, 0, 0], iuv, tile);
      kit.quadN(sRoof, [IX - e, 0, IZ0 + e], [IX - e, 0, IZ1 - e], [IX - e, dado, IZ1 - e], [IX - e, dado, IZ0 + e], [-1, 0, 0], iuv, tile);
      for (const [a, b] of [[-IX + e, -DW], [DW, IX - e]]) kit.quadN(sRoof, [a, 0, IZ1 - e], [b, 0, IZ1 - e], [b, dado, IZ1 - e], [a, dado, IZ1 - e], [0, 0, -1], iuv, tile);
      kit.quadN(sRoof, [-IX, IH, IZ1], [IX, IH, IZ1], [IX, IH, IZ0], [-IX, IH, IZ0], [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], [0.42, 0.3, 0.2]);   // the ceiling
      for (let bz = IZ0 + 0.8; bz < IZ1 - 0.4; bz += 1.1) sRoof.box(-IX, IX, IH - 0.18, IH, bz - 0.09, bz + 0.09, 'fbd', ruv, () => [0.3, 0.2, 0.13]);   // its beams
      // the floor: carpets laid side by side, each its own red
      sFloor.box(-IX, IX, -0.08, 0.0, IZ0, IZ1 + WT, 't', ruv, () => [0.36, 0.3, 0.24]);
      for (let k = 0; k < 4; k++) { const cz = IZ0 + 0.3 + k * 2.15, rc = [[0.42, 0.1, 0.09], [0.36, 0.12, 0.12], [0.46, 0.16, 0.1], [0.3, 0.1, 0.12]][k]; sFloor.box(-IX + 0.3, IX - 0.3, 0.0, 0.015, cz, cz + 1.95, 't', ruv, () => rc); }
      // the zarih: a plinth, a grille cage, a green cornice; and a lamp over it
      const ZC = -5.4, ZW = 1.25, ZD = 0.8, ZH = 2.05;
      sFloor.box(-ZW - 0.1, ZW + 0.1, 0, 0.25, ZC - ZD - 0.1, ZC + ZD + 0.1, 'flrbt', ruv, () => [0.55, 0.53, 0.5]);
      const guv = cellUV(CELL.grille, 0, 0, 1, 1);
      for (const [a, b, n] of [[[-ZW, ZC + ZD], [ZW, ZC + ZD], [0, 0, 1]], [[ZW, ZC - ZD], [-ZW, ZC - ZD], [0, 0, -1]], [[ZW, ZC + ZD], [ZW, ZC - ZD], [1, 0, 0]], [[-ZW, ZC - ZD], [-ZW, ZC + ZD], [-1, 0, 0]]]) {
        kit.quadN(wins, [a[0], 0.25, a[1]], [b[0], 0.25, b[1]], [b[0], ZH, b[1]], [a[0], ZH, a[1]], n, guv, [1, 1, 1], { aLit: 0, aSeed: 0 });
      }
      sRoof.box(-ZW - 0.08, ZW + 0.08, ZH, ZH + 0.25, ZC - ZD - 0.08, ZC + ZD + 0.08, 'flrbt', ruv, () => [0.12, 0.36, 0.26]);
      sRoof.box(-ZW + 0.3, ZW - 0.3, 0.25, 1.0, ZC - ZD + 0.3, ZC + ZD - 0.3, 'flrbt', ruv, () => [0.14, 0.3, 0.22]);   // the green cloth over the tomb inside
      sRoof.box(-0.03, 0.03, IH - 1.3, IH - 0.18, ZC - 0.03, ZC + 0.03, 'flrb', ruv, () => [0.2, 0.18, 0.15]);
      lampList.push([...walls.w(0, IH - 1.4, ZC), 0.5, 1]);
      const zarihPost = [...walls.w(0, 0, ZC)];
      for (const sx of [-3, 3]) { const F = { o: [sx - 0.45, 0, 0.012], ru: [1, 0, 0], n: [0, 0, 1] }; const uv = cellUV(CELL.arch, 0, 0, 1, 1); wins.quad([sx - 0.45, 1.2, 0.012], [sx + 0.45, 1.2, 0.012], [sx + 0.45, 2.9, 0.012], [sx - 0.45, 2.9, 0.012], [0, 0, 1], uv, [1, 1, 1], { aLit: 1, aSeed: 0.3 }); void F; }
      // the drum: sixteen sides, pale, with a small arched niche on each
      const DC = [0, BH + 0.2, -4.8], DR = 3.25, DH = 1.7, NS = 16;
      for (let i = 0; i < NS; i++) {
        const a0 = i / NS * Math.PI * 2, a1 = (i + 1) / NS * Math.PI * 2, am = (a0 + a1) / 2;
        const p = (a, y, rr = DR) => [DC[0] + Math.sin(a) * rr, DC[1] + y, DC[2] + Math.cos(a) * rr];
        walls.quad(p(a0, 0), p(a1, 0), p(a1, DH), p(a0, DH), [Math.sin(am), 0, Math.cos(am)], [[0, 0], [0.2, 0], [0.2, 0.14], [0, 0.14]], [pc[0] * 0.95, pc[1] * 0.93, pc[2] * 0.9], { aW: [1, 2, 0.93, 1] });
        const uv = cellUV(CELL.dark, 0, 0, 1, 1), w0 = am - 0.07, w1 = am + 0.07;
        wins.quad(p(w0, 0.35, DR + 0.01), p(w1, 0.35, DR + 0.01), p(w1, 1.35, DR + 0.01), p(w0, 1.35, DR + 0.01), [Math.sin(am), 0, Math.cos(am)], uv, [1, 1, 1], { aLit: 0, aSeed: 0 });
      }
      // the dome: green glaze, sixteen raised ribs, a little bulbous over the drum, and a finial
      const prof = [];
      for (let i = 0; i <= 28; i++) { const t = i / 28, rr = 3.35 * Math.sqrt(Math.max(0, 1 - Math.pow(t, 1.9))) * (1 + 0.08 * Math.sin(Math.min(1, t * 1.6) * Math.PI)); prof.push(new Vector2(Math.max(0.05, rr), t * 4.2)); }
      prof.unshift(new Vector2(3.05, -0.05));
      prof.push(new Vector2(0.16, 4.25), new Vector2(0.22, 4.5), new Vector2(0.08, 4.7), new Vector2(0.06, 5.5), new Vector2(0.0, 5.6));
      const tmpW = new Color(), dg = new LatheGeometry(prof, 96), dp = dg.attributes.position, dcol = new Float32Array(dp.count * 3), gA = new Color('#33604f'), gB = new Color('#4f806a'), cc = new Color();
      for (let i = 0; i < dp.count; i++) {
        const x = dp.getX(i), y = dp.getY(i), z = dp.getZ(i), th = Math.atan2(z, x), rib = Math.pow(Math.abs(Math.cos(th * 8)), 30) * (y < 4.0 ? 1 : 0);
        dp.setX(i, x * (1 + 0.035 * rib)); dp.setZ(i, z * (1 + 0.035 * rib));
        cc.copy(gA).lerp(gB, rib * 0.6 + (fbm(vn, th * 3, y * 0.8, 2) - 0.5) * 0.4); if (y > 4.2) cc.setRGB(0.55, 0.47, 0.25);
        dcol[i * 3] = cc.r; dcol[i * 3 + 1] = cc.g; dcol[i * 3 + 2] = cc.b;
      }
      dg.setAttribute('color', new Float32BufferAttribute(dcol, 3)); dg.computeVertexNormals();
      const domeMat = mist.patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.05 }), { key: 'dome' });
      const dome = new Mesh(dg, domeMat); dome.position.set(...walls.w(DC[0], DC[1] + DH, DC[2])); scene.add(dome); casters.push(dome);
      // the minarets: brown brick shafts, a crown of coloured tile, a cornice, a small green cap
      const minMat = mist.patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), { key: 'min' });
      const brick = new Color('#a6835a'), brick2 = new Color('#8f7050'), tiles = [new Color('#2f7f8c'), new Color('#1f4f8a'), new Color('#b8423a'), new Color('#e2d6a8'), new Color('#2f8a6a')];
      for (const dx of [-4.3, 4.3]) {
        const MH = 15.2, cg = new CylinderGeometry(0.78, 0.9, MH, 20, 40, false), p = cg.attributes.position, col = new Float32Array(p.count * 3);
        for (let i = 0; i < p.count; i++) {
          const y = p.getY(i) + MH / 2, band = y > MH - 1.0 ? tiles[Math.floor((y - (MH - 1.0)) / 0.25) % 4] : (Math.floor(y / 0.35) % 2 ? brick : brick2);
          cc.copy(band); if (y < MH - 1.0) cc.multiplyScalar(0.92 + 0.12 * fbm(vn, Math.atan2(p.getZ(i), p.getX(i)) * 2, y * 0.5, 2)); col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
        }
        cg.setAttribute('color', new Float32BufferAttribute(col, 3));
        const m = new Mesh(cg, minMat); m.position.set(...walls.w(dx, MH / 2 - 1, -10.4)); scene.add(m); casters.push(m);
        const T0 = new Vector3(...walls.w(dx, MH - 1, -10.4));
        const corn = new Mesh(new LatheGeometry([new Vector2(0.78, 0), new Vector2(1.02, 0.18), new Vector2(1.02, 0.36), new Vector2(0.7, 0.4)], 20), new MeshStandardMaterial({ color: new Color('#cfc3a0'), roughness: 0.8 }));
        corn.position.copy(T0); scene.add(corn);
        // the crown is a low lantern, not a spire (flickr068, r15): a short drum of coloured glazing under a rim, and a
        // flat little green cap with a short finial
        const capG = new LatheGeometry([new Vector2(0.001, 0), new Vector2(0.66, 0), new Vector2(0.66, 0.85), new Vector2(0.86, 0.9), new Vector2(0.86, 1.0), new Vector2(0.62, 1.2), new Vector2(0.3, 1.36), new Vector2(0.07, 1.42), new Vector2(0.05, 1.75), new Vector2(0, 1.78)], 24);
        const cp = capG.attributes.position, ccol = new Float32Array(cp.count * 3), glass = [new Color('#3a8fa8'), new Color('#c9b46a'), new Color('#2e6a9c'), new Color('#b8483e')];
        for (let i = 0; i < cp.count; i++) { const y = cp.getY(i), a = Math.atan2(cp.getZ(i), cp.getX(i)); cc.copy(y < 0.86 ? glass[Math.floor((a + Math.PI) / (Math.PI * 2) * 8) % 4] : y < 1.01 ? tmpW.set('#d8cfb4') : gA); ccol[i * 3] = cc.r; ccol[i * 3 + 1] = cc.g; ccol[i * 3 + 2] = cc.b; }
        capG.setAttribute('color', new Float32BufferAttribute(ccol, 3));
        const cap = new Mesh(capG, domeMat); cap.position.copy(T0).add(new Vector3(0, 0.38, 0)); scene.add(cap); shrineCaps.push(cap);
      }
      lampList.push([...walls.w(0, 7.5, 4), 3.0, 2], [...walls.w(-4.5, 3.5, 2.5), 2.2, 2], [...walls.w(4.5, 3.5, 2.5), 2.2, 2], [...walls.w(-9, 6, 1), 1.6, 2], [...walls.w(9, 7, 0), 1.6, 2], [...walls.w(0, 14, -8), 1.8, 2]);
      return { domeMat, minMat, casters, sRoof, sFloor, zarihPost: [zarihPost[0], zarihPost[2], 1.45] };
    })();
    const wallMesh = new Mesh(lamps.bake(walls.build(), lampList), wallMat), roofMesh = new Mesh(lamps.bake(roofs.build(), lampList), roofMat), winMesh = new Mesh(wins.build(), winMat);
    lamps.bake(tg, lampList, 0.8);
    const sRoofMesh = new Mesh(lamps.bake(shrine.sRoof.build(), lampList), roofMat), sFloorMesh = new Mesh(lamps.bake(shrine.sFloor.build(), lampList), roofMat);
    scene.add(wallMesh, roofMesh, winMesh, sRoofMesh, sFloorMesh);
    // sunlight (moonlight) with shadows: the village never moves and neither does the light, so the shadow map is drawn
    // once, fitted round the village: eaves, balconies and neighbours throw their shadows on the walls and lanes
    shadow.draw(renderer, scene, [wallMesh, roofMesh, sRoofMesh, ...shrine.casters], KEY, [[-270, -12, -205], [190, 135, 25]]);

    // ---------------------------------------------------------------- the stream and its boulders
    const streamNight = { value: 0 };
    const stream = (() => {
      const pts = [], idx = [], uvs = [];
      let n = 0;
      for (let x = -260; x <= 260; x += 3) {
        const s = 16.5 + Math.sin(x * 0.03) * 1.5, z = curve(x) + s, y = heightAt(x, z) + 0.35;
        const fwd = new Vector3(-2 * K * x, 0, 1).normalize();
        for (const side of [-2.4, 2.4]) { pts.push(x + fwd.x * side, y, z + fwd.z * side); uvs.push(x / 20, side > 0 ? 1 : 0); }
        if (n) { const a = (n - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } n++;
      }
      const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pts, 3)); g.setAttribute('uv', new Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
      // a mountain stream: fast, shallow and broken over stones, so streaks of white water run down it, more along the banks
      const wm = new MeshStandardMaterial({ color: 0x8a9a9c, roughness: 0.18, metalness: 0.2, normalMap: earth.normalMap });
      wm.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSUv;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvSUv = uv;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSUv; uniform sampler2D uMist; uniform float uMistTime;')
          .replace('#include <color_fragment>', `#include <color_fragment>
            float fa = texture2D(uMist, vec2(vSUv.x * 0.9 + uMistTime * 0.35, vSUv.y * 0.45 + 0.3)).r;
            float fb = texture2D(uMist, vec2(vSUv.x * 2.1 + uMistTime * 0.6, vSUv.y * 0.9 + 0.7)).g;
            float edge = pow(abs(vSUv.y - 0.5) * 2.0, 3.0);
            float foam = smoothstep(0.5, 0.78, fa * 0.6 + fb * 0.45 + edge * 0.35);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.88, 0.86) * (0.35 + 0.65 * (1.0 - uNightW)), foam * 0.85);`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.8, foam);')
          .replace('#include <common>', '#include <common>\nuniform float uNightW;');
        sh.uniforms.uNightW = streamNight;
      };
      const m = mist.patch(wm, { key: 'water' });
      m.normalScale.set(0.4, 0.4);
      scene.add(new Mesh(g, m));
      // boulders along the banks
      const bg = new IcosahedronGeometry(1, 1), bp = bg.attributes.position, bnz = noise2(1401, 32);
      for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), k = 0.75 + bnz(x * 2 + 5, y * 2 + z) * 0.5; bp.setXYZ(i, x * k, y * k * 0.6, z * k); }
      bg.computeVertexNormals();
      const bm = mist.patch(new MeshStandardMaterial({ color: 0x8c877d, roughness: 0.9, map: earth.map }), { key: 'rock' });
      const N = 160, inst = new InstancedMesh(bg, bm, N), o = new Object3D();
      for (let i = 0; i < N; i++) { const x = R(-200, 200), s = 16.5 + R(-5, 5), z = curve(x) + s; o.position.set(x, heightAt(x, z) + 0.1, z); o.scale.setScalar(R(0.4, 1.6)); o.rotation.set(R(0, 0.3), R(0, 6), 0); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); }
      scene.add(inst);
      return { m };
    })();

    // ---------------------------------------------------------------- the forest
    const woods = canopy(mist.patch);
    const T = [];
    const greens = [[0.13, 0.2, 0.065], [0.1, 0.17, 0.055], [0.15, 0.22, 0.08], [0.11, 0.18, 0.075], [0.16, 0.21, 0.065], [0.085, 0.15, 0.06], [0.13, 0.18, 0.085]];
    const autumn = [[0.4, 0.32, 0.08], [0.36, 0.22, 0.07], [0.3, 0.3, 0.09]];
    const tint = (au = 0) => { const g = r() < au ? pick(autumn) : pick(greens), k = R(0.82, 1.15); return [g[0] * k, g[1] * k, g[2] * k]; };
    const nearHouse = (x, z, m = 1.5) => houses.some((h) => Math.abs(h.xc - x) < h.w / 2 + m && z < h.z0 + m && z > h.z0 - h.D - m);
    const near3 = [];
    const FOREST = ['beech', 'beech', 'beech2', 'hornbeam', 'hornbeam', 'alder', 'oak'];
    // in the village's gaps: walnuts, poplars, alders and bushes
    for (const t of trees) {
      if (nearHouse(t.x, t.z, 0.3)) continue; const y = heightAt(t.x, t.z); if (!inView(t.x, y + 8, t.z, 0.1)) continue;
      { const g = tint(0), k = R(0.8, 1.15); near3.push({ kind: t.kind, x: t.x, y: y - 0.4, z: t.z, h: t.h, wk: R(0.8, 1.25), far: 1, tint: [g[0] * k, g[1] * k * R(0.95, 1.08), g[2] * k] }); }
    }
    // outside the village: a jittered grid, as dense as the ground is wooded there; on our own side of the valley the
    // trees stand right below us and fill the bottom of the view, never taller than the line of sight to the village's foot
    for (let gz = -600; gz < 246; gz += 5) for (let gx = -460; gx < 460; gx += 5) {
      const x = gx + R(0, 5), z = gz + R(0, 5), s = z - curve(x);
      const vm = villageMask(x, s);
      if (vm > 0.3 || (vm > 0.05 && r() < vm * 2.5)) continue;
      const y = heightAt(x, z);
      if (s > 22) {
        const sight = CAM.pos.y * z / CAM.pos.z - 1.5 + Math.max(0, Math.abs(x - CAM.pos.x) - 0.5 * (CAM.pos.z - z)) * 0.5, room = sight - y;
        if (room < 2.2 || r() < 0.08) continue;
        if (!inView(x, y + 3, z, 0.08)) continue;
        const h = Math.min(room, R(8, 17)), dc = Math.hypot(x - CAM.pos.x, z - CAM.pos.z);
        const t = { kind: h < 5 ? 'bush' : pick(FOREST), x, y: y - (h < 5 ? 0.3 : 1.2), z, h, tint: tint(0) };
        if (dc < 135) { if (r() < (dc < 70 ? 0.6 : 0.27)) near3.push(t); } else T.push(t);
        continue;
      }
      const wd = woodAt(x, s), a = -s - ROWS * DZ;
      if ((a > -2 && trackD(x, a) < 3) || nearExtra(x, z, 2.5)) continue;
      if (r() > wd * 0.92 + 0.035) continue;
      if (a > 20 && a - roadA(x) > -16 && a - roadA(x) < 6 + 11 * fbm(vn, x * 0.05, 7.7, 3)) continue;   // the road and its cut are bare
      if (!inView(x, y + 10, z, 0.06)) continue;
      const h = wd < 0.5 ? R(5, 9) : R(10, 17);
      T.push({ kind: pick(FOREST), x, y: y - 1.2, z, h, tint: tint(0) });
    }
    const farT = T;
    const nKids0 = scene.children.length;
    const woods3 = trees3d(mist.patch);
    const t3 = woods3.plant(scene, near3, KEY);
    const nKids1 = scene.children.length;
    const cn = woods.plant(scene, farT, CAM.pos, 300, 410);
    const nKids2 = scene.children.length;
    const treeCount = T.length;
    const folkSys = people(scene, folk, mist.patch);
    scene.add(opaqueAlpha());

    // ---------------------------------------------------------------- night lights: window glow, lamps
    const glowTex = glowSprite();
    const glowMat = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false,
      uniforms: { uTex: { value: glowTex }, uNight: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 }, uCol: { value: new Color('#ffb768') } },
      vertexShader: `attribute float aSeed; uniform float uTime, uPx; varying float vA;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
          float fl = aSeed > 0.86 ? 0.72 + 0.28 * sin(uTime * (7.0 + aSeed * 9.0)) * sin(uTime * (2.3 + aSeed * 3.0) + aSeed * 30.0) : 1.0;
          vA = fl * (0.6 + 0.4 * fract(aSeed * 17.31)) * clamp(1.0 - (-mv.z - 150.0) / 500.0, 0.25, 1.0);
          gl_PointSize = uPx * 900.0 / -mv.z * 3.2; }`,
      fragmentShader: `uniform sampler2D uTex; uniform float uNight; uniform vec3 uCol; varying float vA;
        void main(){ float a = texture2D(uTex, gl_PointCoord).a * vA * uNight * 0.5; gl_FragColor = vec4(uCol * a, a); }`,
    });
    const lg = new BufferGeometry(), lp = [], ls = [];
    for (let i = 0; i < lights.length; i += 4) { lp.push(lights[i], lights[i + 1], lights[i + 2]); ls.push(lights[i + 3]); }
    lg.setAttribute('position', new Float32BufferAttribute(lp, 3)); lg.setAttribute('aSeed', new Float32BufferAttribute(ls, 1));
    const glows = new Points(lg, glowMat); glows.renderOrder = 3; glows.frustumCulled = false; scene.add(glows);
    // the street lamps: a hot sodium-orange point with a soft halo around it, sized in metres so they read at any
    // distance (as in the night photos: bright orange points strung along the roof-streets and stairs)
    const lampMat = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false,
      uniforms: { uNight: glowMat.uniforms.uNight, uTime: glowMat.uniforms.uTime, uPx: glowMat.uniforms.uPx },
      vertexShader: `attribute float aSeed; uniform float uPx; varying float vA;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
          vA = 0.75 + 0.25 * fract(aSeed * 31.7);
          gl_PointSize = max(7.0 * uPx, uPx * 900.0 / -mv.z * 9.0); }`,
      fragmentShader: `uniform float uNight; varying float vA;
        void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard;
          float core = exp(-d * d * 90.0), halo = exp(-d * 5.5) * (1.0 - d);
          vec3 c = vec3(1.0, 0.86, 0.62) * core * 1.6 + vec3(1.0, 0.5, 0.16) * halo * 0.55;
          gl_FragColor = vec4(c * vA * uNight, 1.0); }`,
    });
    const lampG = new BufferGeometry(), lpp = [], lps = [];
    for (const l of lampList) { lpp.push(l[0], l[1], l[2]); lps.push(r()); }
    lampG.setAttribute('position', new Float32BufferAttribute(lpp, 3)); lampG.setAttribute('aSeed', new Float32BufferAttribute(lps, 1));
    const lampPts = new Points(lampG, lampMat); lampPts.renderOrder = 3; lampPts.frustumCulled = false; scene.add(lampPts);

    // ---------------------------------------------------------------- chimney smoke: slow wisps that rise, swell and thin out
    const smoke = (() => {
      const src = smokes.filter(() => r() < 0.6).slice(0, 40), P = 7, pos = [], seed = [];
      for (const v of src) { const s0 = r(); for (let k = 0; k < P; k++) { pos.push(v.x, v.y, v.z); seed.push(s0, k / P); } }
      const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aSeed', new Float32BufferAttribute(seed, 2));
      const m = new ShaderMaterial({
        transparent: true, depthWrite: false, fog: false,
        uniforms: { uTex: { value: glowTex }, uTime: { value: 0 }, uPx: { value: 1 }, uCol: { value: new Color(0xdedbd3) }, uOp: { value: 0.3 } },
        vertexShader: `attribute vec2 aSeed; uniform float uTime, uPx; varying float vA;
          void main(){ float ph = fract(aSeed.y + uTime * (0.045 + aSeed.x * 0.03));
            vec3 p = position + vec3(ph * ph * 7.0 + sin(uTime * 0.4 + aSeed.x * 20.0 + ph * 4.0) * 0.6, ph * 9.0, ph * 1.5);
            vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
            vA = smoothstep(0.0, 0.12, ph) * (1.0 - ph) * (1.0 - ph);
            gl_PointSize = uPx * 900.0 / -mv.z * (1.6 + ph * 5.0); }`,
        fragmentShader: `uniform sampler2D uTex; uniform vec3 uCol; uniform float uOp; varying float vA;
          void main(){ float a = texture2D(uTex, gl_PointCoord).a * vA * uOp; gl_FragColor = vec4(uCol, a);
          #include <colorspace_fragment>
          }`,
      });
      const pts = new Points(g, m); pts.frustumCulled = false; pts.renderOrder = 2; scene.add(pts);
      return m;
    })();

    // ---------------------------------------------------------------- mist sheets far out (against the sky)
    mist.sheet(scene, { x: 0, y: 170, z: -640, w: 2400, h: 90, opacity: 0.5, seed: 0.1 });
    mist.sheet(scene, { x: 60, y: 260, z: -1000, w: 3000, h: 120, opacity: 0.45, seed: 0.6 });

    if (/[?&]debug=1/.test(location.search)) window.__masuleh = { shrine: SHF, buildMs: Math.round(performance.now() - t0), houses: houses.length, trees: treeCount, trees3d: near3.length, t3, canopyTris: cn.tris, folk: folk.length, lamps: lampList.length, lights: lights.length / 4, tris: () => renderer.info.render.triangles, hide: (w) => { const k = scene.children; const set = { t3: k.slice(nKids0, nKids1), canopy: k.slice(nKids1, nKids2), village: [wallMesh, roofMesh, winMesh], terrain: [terrain] }[w]; for (const o of set) o.visible = false; } };

    // ---------------------------------------------------------------- colours, day and night
    const tmpC = new Color(), moonCol = new Color(), nightMist = new Color('#5b6b85');
    return {
      camera: camOut,
      // the houses face south across the valley, so the view looks a little east of north (about 20°): the noon sun of
      // winter stands behind us and the real sky turns it into the corner of sky over the lower ridge on the right
      sky: { ndc: SUN_NDC, heading: 20 },
      flock: { yMin: 70, yMax: 95, zMin: 90, zMax: 150 },
      // walk and fly: from our slope across the valley, over the stream, up the lanes and roof-streets of the village and
      // into the shrine. Only what can be seen from the set view is built so far (see the place's README: what is missing)
      explore: {
        bounds: [[-235, -175], [195, -175], [195, 245], [-235, 245]],
        ground: [terrain, roofMesh, shrine.sFloor && sFloorMesh],
        solids: () => [wallMesh, ...shrine.casters],
        posts: [shrine.zarihPost],
        cell: 0.15, fly: { maxY: 330, up: 30 }, debug: /[?&]debug=1/.test(location.search),
      },
      update(t, dt, camera) {
        // a phone (portrait) looks a little left and up: the shrine and the bazaar well inside, less foliage below
        // walking: the near plane comes in, so walls and doorways a step away are not cut off
        const nearV = camera.position.distanceToSquared(camOut.pos) > 400 ? 0.12 : 2; if (camera.near !== nearV) { camera.near = nearV; camera.updateProjectionMatrix(); }
        const ph = camera.aspect < 0.8 ? 1 : 0; camOut.pos.copy(CAM.pos).addScaledVector(PHONE.pos, ph); camOut.look.copy(CAM.look).addScaledVector(PHONE.look, ph);
        mist.U.uMistTime.value = t; woods.uniforms.uTime.value = t; woods3.uniforms.uTime.value = t; folkSys.update(t); winU.uTime.value = t; glowMat.uniforms.uTime.value = t; smoke.uniforms.uTime.value = t;
        glowMat.uniforms.uPx.value = smoke.uniforms.uPx.value = renderer.domElement.height / 900;
      },
      applyColors(col, night) {
        const { hemi, back, key } = ctx.lights;
        // overcast mountain light by day; moonlight by night
        hemi.intensity = MathUtils.lerp(1.5, 1.3, night);
        key.position.copy(KEY).multiplyScalar(300); key.intensity = MathUtils.lerp(3.0, 0.16, night); key.color.set(0xfff4e2).lerp(tmpC.set(0x9fb4d8), night);
        back.intensity = MathUtils.lerp(0.5, 0.5, night);
        moonCol.copy(col.moon).lerp(tmpC.set(0xffffff), 0.5);
        mist.U.uMistCol.value.copy(col.sky3).lerp(tmpC.set(0xffffff), 0.45 * (1 - night)).lerp(nightMist, night * 0.55);
        woods.mat.color.setRGB(1, 1, 1).lerp(tmpC.setRGB(0.75, 1.1, 1.35), night);
        winU.uNight.value = night; glowMat.uniforms.uNight.value = night; lamps.U.uLampOn.value = night;
        woods3.leafMat.color.setRGB(0.92, 0.9, 0.85).lerp(tmpC.setRGB(0.7, 1.0, 1.25), night);
        shrine.domeMat.emissive.setRGB(0.05, 0.6, 0.25).multiplyScalar(night * 0.28); shrine.minMat.emissive.setRGB(0.1, 0.5, 0.22).multiplyScalar(night * 0.06);
        smoke.uniforms.uCol.value.copy(mist.U.uMistCol.value); smoke.uniforms.uOp.value = MathUtils.lerp(0.32, 0.14, night);
        wallMat.color.setRGB(1.42, 1.25, 1.28).lerp(tmpC.setRGB(0.5, 0.6, 0.95), night); roofMat.color.setRGB(1.2, 1.2, 1.26).lerp(tmpC.setRGB(0.5, 0.6, 0.95), night);
        terrainMat.color.setRGB(1.05, 1.05, 1.15).lerp(tmpC.setRGB(0.75, 0.95, 1.3), night);
        stream.m.color.copy(col.sky2).lerp(tmpC.set(0x4d5853), 0.6); streamNight.value = night;
        far.m.color.setRGB(0.62, 0.68, 0.8).multiplyScalar(MathUtils.lerp(1, 0.09, night));   // by night the range is a dark shape under the moon
      },
    };
  },
};
