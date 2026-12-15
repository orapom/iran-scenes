// Masuleh (ماسوله), Fuman, Gilan: the stepped village on a steep green slope where the flat earthen roofs of one row
// of houses are the street of the row above. Ochre clay-plastered houses with dark wooden windows, balconies and
// eaves; the Imamzadeh's green dome and its two minarets low on the left; the Hyrcanian forest all around; mist
// drifting over the forest, among the rows and along the stream below. By night the windows are lit, a few flicker.
// Seen from one place only (across the valley, a little below the middle of the village), so all the detail is
// spent on that one view: what falls outside it is not built.
import {
  Vector3, Color, Mesh, PlaneGeometry, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Points, ShaderMaterial,
  AdditiveBlending, PerspectiveCamera, LatheGeometry, CylinderGeometry, Vector2, MathUtils, IcosahedronGeometry, InstancedMesh, Object3D,
} from 'three';
import { plasterTextures, earthTextures, windowTextures, mistTexture, glowSprite, CELL } from './masuleh/textures.js';
import { mistSystem } from './masuleh/mist.js';
import { canopy } from './masuleh/canopy.js';
import { Geo } from './masuleh/geo.js';
import { trees3d } from './masuleh/trees3d.js';
import { people } from './masuleh/people.js';
import { lampSystem } from './masuleh/lamps.js';

// ------------------------------------------------------------------ the shape of the place (metres)
const DZ = 10, DY = 6.4, ROWS = 12, K = 0.0017;        // row spacing back, row rise, how much the rows curve toward us
const FLOOR = 2.8, PLINTH = 0.5, SLAB = 0.3;
const curve = (x) => K * x * x;
const tilt = (x) => 0.045 * x + 3.5 * Math.sin(x * 0.019 + 0.6);   // the rows climb a little toward the right
const CAM = { pos: new Vector3(0, 56, 195), look: new Vector3(0, 54, -60), fov: 44 };
const SUN_NDC = [-0.3, 0.84];   // the sun (and the moon) high on the left, a little behind the village: the afternoon light
const halfRow = (r) => 150 - 6.5 * r;                    // each row's half width (the village narrows as it climbs)
const rowX0 = (r) => 6 * Math.sin(r * 1.3);              // and its middle wanders

export default {
  id: 'masuleh',
  label: { province: 'گیلان', city: 'فومن', place: 'ماسوله' },
  build(ctx) {
    const { scene, rng, noise2, fbm, renderer } = ctx;
    const t0 = performance.now();
    scene.fog.near = 90; scene.fog.far = 1700;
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
      if (s > 0) { const v = -10.5 * smooth01(0, 13, s); return s > 22 ? v + (s - 22) * 0.12 : v; }
      const u = -s;
      if (u < ROWS * DZ) return u * (DY / DZ) + DY * 0.35;
      const a = u - ROWS * DZ, top = ROWS * DY + DY * 0.35;
      return top + 58 * (1 - Math.exp(-a / 75)) + 0.0011 * x * x * Math.min(1, a / 120) - Math.max(0, a - 260) * 0.5;   // a rounded forested crest, higher to the sides, then it falls away
    };
    const heightAt = (x, z) => {
      const s = z - curve(x), m = villageMask(x, s);
      const ridges = (fbm(hn, x * 0.007 + 3, s * 0.006, 5) - 0.5) * 40 * smooth01(-90, -220, s);
      const rough = (fbm(hn, x * 0.05, s * 0.05, 3) - 0.5) * 3.2;
      const natural = profile(x, s) + tilt(x) + ridges + rough;
      const built = stepped(s) + tilt(x) + (s > 0 ? profile(x, s) : 0);
      return natural * (1 - m) + built * m;
    };

    // the view: everything is tested against a frustum a little wider than the widest screen, and a phone's tall one
    const viewCams = [new PerspectiveCamera(CAM.fov * 1.15, 2.5, 1, 3000), new PerspectiveCamera(CAM.fov * 1.3 * 1.12, 0.45, 1, 3000)];
    for (const c of viewCams) { c.position.copy(CAM.pos); c.lookAt(CAM.look); c.updateMatrixWorld(); c.updateProjectionMatrix(); }
    const pv = new Vector3();
    const inView = (x, y, z, m = 0.05) => viewCams.some((c) => { pv.set(x, y, z).project(c); return pv.z < 1 && Math.abs(pv.x) < 1 + m && Math.abs(pv.y) < 1 + m; });

    // where the sun (by night the moon) stands, as a direction from the view: the key light comes from there
    const sunCam = new PerspectiveCamera(CAM.fov, 1.6, 1, 3000); sunCam.position.copy(CAM.pos); sunCam.lookAt(CAM.look); sunCam.updateMatrixWorld(); sunCam.updateProjectionMatrix();
    const SUN = new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(sunCam).sub(CAM.pos).normalize();
    const lamps = lampSystem();
    const mistTex = mistTexture();
    const mist = mistSystem(mistTex);
    const earth = earthTextures();

    // terrain grid: fine where the village is, coarse elsewhere
    const xs = [], zs = [];
    for (let x = -460; x <= 460;) { xs.push(x); x += Math.abs(x) < 190 ? 1.5 : 5; }
    for (let z = -620; z <= 120;) { zs.push(z); z += z > -150 && z < 70 ? 1.5 : 5; }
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
      const street = new Color('#9d998f'), bank = new Color('#6f7552'), floor = new Color('#4a5a33'), meadow = new Color('#7d8f4f'), rock = new Color('#8a8578'), riverbed = new Color('#8b877c');
      for (let k = 0; k < NX * NZ; k++) {
        const x = tp[k * 3], y = tp[k * 3 + 1], z = tp[k * 3 + 2], ny = nrm.getY(k), s = z - curve(x);
        const clearing = smooth01(0.56, 0.66, fbm(vn, x * 0.012 + 9, s * 0.02, 4)) * smooth01(-100, -170, s);
        c.copy(floor).lerp(meadow, clearing);
        if (ny < 0.62) c.lerp(rock, 0.55 * smooth01(0.62, 0.35, ny) * (s > -2 && s < 12 ? 0.25 : 1));   // the bank under the village is green, not rock
        if (s > -2 && s < 11) c.lerp(meadow, 0.45 * smooth01(-2, 2, s) * smooth01(11, 8, s));
        if (s > 6 && s < 26) c.lerp(riverbed, smooth01(9, 15, s) * smooth01(26, 20, s));
        if (s > 22) c.lerp(meadow, smooth01(22, 32, s) * 0.85);   // our own side: a grassy bank
        c2.copy(street).lerp(bank, smooth01(0.85, 0.55, ny));
        c.lerp(c2, tm[k]);
        col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
      }
      tg.setAttribute('color', new Float32BufferAttribute(col, 3));
    }
    const terrainMat = mist.patch(new MeshStandardMaterial({ map: earth.map, normalMap: earth.normalMap, vertexColors: true, roughness: 0.97, metalness: 0 }), { key: 'terrain' });
    terrainMat.normalScale.set(1.2, 1.2);
    const terrain = new Mesh(tg, terrainMat); scene.add(terrain);

    // the far mountains: big, rocky above the forest line, mostly hidden in haze and cloud
    const far = (() => {
      const g = new PlaneGeometry(2600, 700, 260, 70); g.rotateX(-Math.PI / 2);
      const p = g.attributes.position, col = new Float32Array(p.count * 3), forestC = new Color('#3d5240'), rockC = new Color('#77766e'), c = new Color();
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i) - 1250, t = (z + 1600) / 700;           // 0 back … 1 front
        const peaks = Math.pow(fbm(hn, x * 0.0016 + 11, 4.2, 3), 1.3) * 1100 + fbm(hn, x * 0.02, z * 0.02, 3) * 50;
        // the sun and the moon stand in front of these peaks on screen (the sky draws them 700 m out), so the range dips
        // where they are and they stay clear in the sky above it
        const ang = Math.atan2(x - CAM.pos.x, -(z - CAM.pos.z)) - Math.atan2(SUN.x, -SUN.z), dip = 1 - 0.6 * smooth01(0.2, 0.08, Math.abs(ang));
        const y = peaks * dip * Math.sin(Math.min(1, t * 1.25) * Math.PI) * (0.65 + 0.35 * (1 - t)) - 60;
        p.setXYZ(i, x, y, z);
        c.copy(forestC).lerp(rockC, smooth01(560, 760, y + fbm(hn, x * 0.03, z * 0.03, 3) * 60)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.computeVertexNormals();
      const m = mist.patch(new MeshStandardMaterial({ vertexColors: true, roughness: 1, map: earth.map }), { key: 'far', fogK: 0.16, mistK: 0.12 });
      const mesh = new Mesh(g, m); scene.add(mesh); return { m };
    })();

    // ---------------------------------------------------------------- the village
    const plaster = plasterTextures(), win = windowTextures();
    const walls = new Geo(), roofs = new Geo(), wins = new Geo({ aLit: 1, aSeed: 1 });
    const r = rng(1301);
    const R = (a, b) => a + r() * (b - a), pick = (arr) => arr[Math.floor(r() * arr.length)];
    const OCHRE = ['#e2bd6a', '#dcb560', '#e6c67e', '#d4ac58', '#dfc078', '#d8b46a', '#e8cc8e', '#cfa865', '#ddb768', '#d0b072', '#e0bf72', '#d6b066', '#d8b56c', '#dcba6a', '#cdb07a', '#e0c27a', '#ddd2bb', '#bfa07c'].map((h) => new Color(h));
    for (const c of OCHRE) c.lerp(new Color('#b39a7c'), 0.72);   // the photos: a muted clay ochre, more tan than yellow
    const WHITE = ['#e6e2d8', '#dcd8cc', '#ebe6da'].map((h) => new Color(h)), GREYP = ['#b8b2a6', '#a9a49a', '#c4bdb0'].map((h) => new Color(h));
    const roofTintOf = () => { const k = R(0.78, 1.02); return r() < 0.22 ? [0.66 * k, 0.6 * k, 0.5 * k] : [0.7 * k, 0.69 * k, 0.66 * k]; };
    const WOOD = new Color('#4b3a2a'), WOODD = new Color('#33281e'), GREY = new Color('#bdb6a6');
    const lights = [];   // window glow points at night [x, y, z, seed]
    const trees = [];    // planted later
    const houses = [];
    const folk = [];     // people on the roofs and stairs
    const lampList = []; // street lamps [x, y, z, strength]
    const STONE = new Color('#8f8a80');
    const pad = 3 / 1024; // keep atlas samples off the neighbouring cells
    const cellUV = (cell, u0, v0, u1, v1) => { const [cu, cv] = win.cell(cell); const W = 0.25 - 2 * pad, H = 0.5 - 2 * pad; return [[cu + pad + u0 * W, cv + pad + v0 * H], [cu + pad + u1 * W, cv + pad + v0 * H], [cu + pad + u1 * W, cv + pad + v1 * H], [cu + pad + u0 * W, cv + pad + v1 * H]]; };
    const white = [1, 1, 1];
    const winQuad = (G, cell, x0, x1, y0, y1, z, lit, seed, face = 'f') => {
      const uv = cellUV(cell, 0, 0, 1, 1), ex = { aLit: lit, aSeed: seed };
      if (face === 'f') G.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1], uv, white, ex);
      else if (face === 'r') G.quad([z, y0, -x0], [z, y0, -x1], [z, y1, -x1], [z, y1, -x0], [1, 0, 0], uv, white, ex);   // x0..x1 measured back from the front
      else if (face === 'l') G.quad([z, y0, -x1], [z, y0, -x0], [z, y1, -x0], [z, y1, -x1], [-1, 0, 0], uv, white, ex);
    };

    // A house is never a clean box: storeys of a few volumes (the top one often juts out on timber joists over the
    // street, or steps back behind a terrace, or is narrower on one side), the whole a little out of plumb, storey
    // heights and window rhythm its own. Clay plaster in ochres and tans, now and then grey or whitewashed.
    function house(xc, r0, w, D, floors, opts = {}) {
      const s0 = -r0 * DZ + (opts.fwd ?? R(-0.9, 1.0));
      const z0 = curve(xc) + s0, yb = r0 * DY + tilt(xc) + (opts.dy ?? R(-0.35, 0.45));
      const slope = 2 * K * xc, Rv = new Vector3(1, 0, slope).normalize(), Fv = new Vector3(-slope, 0, 1).normalize();
      const Uv = new Vector3(0, 1, 0).addScaledVector(Rv, R(-0.022, 0.022)).addScaledVector(Fv, R(-0.012, 0.01)).normalize();   // out of plumb
      const O = new Vector3(xc, yb, z0);
      if (!inView(xc, yb + 4, z0, 0.12) && !inView(xc - w / 2, yb + 8, z0, 0.12) && !inView(xc + w / 2, yb, z0, 0.12)) return null;
      for (const G of [walls, roofs, wins]) G.setFrame(O, Rv, Uv, Fv);
      const FL = R(2.5, 3.05), H = PLINTH + floors * FL, top = H + SLAB, hw = w / 2, T = floors - 1;
      const ruvB = (f, x, y, z) => f === 't' || f === 'd' ? [(O.x + x) / 6, (O.z + z) / 6] : [(x + z) / 6, y / 6];
      const kindP = r(), base = kindP < 0.08 ? pick(WHITE) : kindP < 0.17 ? pick(GREYP) : pick(OCHRE);
      const tint = (opts.tint || base).clone().multiplyScalar(R(0.86, 1.05)), uo = r() * 6;
      // the storeys: each [x0, x1, front z, y0, y1]
      const seg = []; for (let f = 0; f < floors; f++) seg.push({ x0: -hw, x1: hw, zf: 0, y0: f === 0 ? -7 : PLINTH + f * FL, y1: PLINTH + (f + 1) * FL });
      const mode = floors < 2 ? 'plain' : (() => { const m = r(); return m < 0.34 ? 'jut' : m < 0.5 ? 'back' : m < 0.66 ? 'narrow' : 'plain'; })();
      const S = seg[T];
      if (mode === 'jut') { S.zf = R(0.55, 0.95); if (r() < 0.5) { S.x0 -= R(0, 0.4); S.x1 += R(0, 0.4); } }
      else if (mode === 'back') S.zf = -R(1.3, 2.4);
      else if (mode === 'narrow') { if (r() < 0.5) S.x0 += R(1.6, w * 0.38); else S.x1 -= R(1.6, w * 0.38); }
      if (floors >= 3 && r() < 0.3) seg[T - 1].zf = R(0.2, 0.5);   // a middle storey a little proud too
      const eave = (si) => si === T || seg[si + 1].zf > seg[si].zf + 0.2;
      const ao = (y, s, si) => y < 0 ? 0.55 : y < 1.1 ? MathUtils.lerp(0.72, 1, y / 1.1) : eave(si) && y > s.y1 - 1.0 ? MathUtils.lerp(1, 0.5, (y - (s.y1 - 1.0)) / 1.0) : 1;
      const wuv = (f, x, y, z) => [((f === 'f' || f === 'b' ? x : z) + uo) / 6, y / 12];
      seg.forEach((s, si) => {
        const cuts = [s.y0, ...[0, 1.1, s.y1 - 1.0].filter((y) => y > s.y0 + 0.05 && y < s.y1 - 0.05), s.y1];
        const stain = R(0.9, 1.04);
        for (let k = 0; k < cuts.length - 1; k++) walls.box(s.x0, s.x1, cuts[k], cuts[k + 1], -D, s.zf, 'flr', wuv, (f, x, y) => { const a = ao(y, s, si) * (f === 'f' ? 1 : 0.78) * stain; return [tint.r * a, tint.g * a, tint.b * a]; });
        // timber ring beam at the floor line, and joist ends where this storey juts out over the one below
        if (si > 0) {
          const y = s.y0;
          roofs.box(s.x0 - 0.04, s.x1 + 0.04, y - 0.18, y + 0.02, -D, s.zf + 0.05, 'fd', ruvB, () => [WOODD.r, WOODD.g, WOODD.b]);
          if (s.zf > seg[si - 1].zf + 0.2) for (let x = s.x0 + 0.25; x < s.x1 - 0.1; x += R(0.55, 0.75)) roofs.box(x - 0.07, x + 0.07, y - 0.36, y - 0.18, seg[si - 1].zf, s.zf + 0.08, 'fld', ruvB, () => [WOOD.r, WOOD.g, WOOD.b]);
          // a terrace where this storey steps back or in: an earthen slab with a wooden rail
          const p = seg[si - 1];
          if (s.zf < p.zf - 0.5) { roofs.box(p.x0 - 0.2, p.x1 + 0.2, y, y + 0.22, s.zf, p.zf + 0.3, 'ft', ruvB, (f) => f === 't' ? roofTintOf() : [WOOD.r, WOOD.g, WOOD.b]); winQuad(wins, CELL.rail, p.x0, p.x1, y + 0.22, y + 1.1, p.zf + 0.25, 0, 0); }
          if (s.x0 > p.x0 + 0.5) roofs.box(p.x0 - 0.2, s.x0, y, y + 0.22, -D, p.zf + 0.3, 'ftl', ruvB, (f) => f === 't' ? roofTintOf() : [WOOD.r, WOOD.g, WOOD.b]);
          if (s.x1 < p.x1 - 0.5) roofs.box(s.x1, p.x1 + 0.2, y, y + 0.22, -D, p.zf + 0.3, 'ftr', ruvB, (f) => f === 't' ? roofTintOf() : [WOOD.r, WOOD.g, WOOD.b]);
        }
      });
      // the roof: a slab of packed earth (grey when dry) on wooden joists, overhanging; it is the street of the row above
      const o = R(0.6, 0.95), rt = roofTintOf();
      roofs.box(S.x0 - o, S.x1 + o, H, top, -D, S.zf + o, 'flrtd', ruvB, (f) => f === 't' ? rt : f === 'd' ? [WOODD.r * 0.7, WOODD.g * 0.7, WOODD.b * 0.7] : [rt[0] * 0.62, rt[1] * 0.6, rt[2] * 0.58]);
      winQuad(wins, CELL.rafters, S.x0 - o, S.x1 + o, H - 0.32, H + 0.02, S.zf + o * 0.8, 0, 0);
      winQuad(wins, CELL.rafters, 0.2 - S.zf, D, H - 0.32, H + 0.02, S.x1 + o * 0.8, 0, 0, 'r');
      winQuad(wins, CELL.rafters, 0.2 - S.zf, D, H - 0.32, H + 0.02, S.x0 - o * 0.8, 0, 0, 'l');
      // a low kerb of earth along the roof's front edge on some, so it reads as a lane
      if (r() < 0.35) roofs.box(S.x0 - o, S.x1 + o, top, top + 0.18, S.zf + o - 0.35, S.zf + o, 'ft', ruvB, () => [rt[0] * 0.85, rt[1] * 0.85, rt[2] * 0.85]);
      if (r() < 0.75) {
        const cx = R(S.x0 + 0.8, S.x1 - 0.8), cz = R(-D + 0.8, -D * 0.5), ch = R(0.7, 1.5);
        walls.box(cx - 0.3, cx + 0.3, top, top + ch, cz - 0.3, cz + 0.3, 'fblr', wuv, () => [tint.r * 0.9, tint.g * 0.9, tint.b * 0.9]);
        roofs.box(cx - 0.45, cx + 0.45, top + ch, top + ch + 0.12, cz - 0.45, cz + 0.45, 'fblrt', ruvB, () => [WOOD.r, WOOD.g, WOOD.b]);
        if (r() < 0.5) smokes.push(new Vector3(...walls.w(cx, top + ch + 0.3, cz)));
      }
      // windows: a dark timber frame round every opening, the leaves inside; rhythm per house
      const litP = 0.3;
      const glow = (x, y, z) => { const p = walls.w(x, y, z); lights.push(p[0], p[1], p[2], r()); };
      const frame = (x0, x1, y0, y1, z) => {
        const t = 0.09, d = 0.07, c = () => [WOODD.r, WOODD.g, WOODD.b];
        roofs.box(x0 - t, x1 + t, y1, y1 + t, z - 0.02, z + d, 'fd', ruvB, c);
        roofs.box(x0 - t - 0.05, x1 + t + 0.05, y0 - t, y0, z - 0.02, z + d + 0.05, 'ft', ruvB, c);
        roofs.box(x0 - t, x0, y0, y1, z - 0.02, z + d, 'fr', ruvB, c); roofs.box(x1, x1 + t, y0, y1, z - 0.02, z + d, 'fl', ruvB, c);
      };
      const style = opts.style || (() => { const m = r(); return m < 0.4 ? 'band' : m < 0.62 ? 'pairs' : m < 0.82 ? 'mixed' : 'odd'; })();
      const shift = R(-0.18, 0.18) * w;
      for (let f = 0; f < floors; f++) {
        const s = seg[f], sw = s.x1 - s.x0, mx = (s.x0 + s.x1) / 2, zf = s.zf + 0.025, fy = PLINTH + f * FL;
        if (f === 0 && (opts.shop || r() < 0.35)) {
          const dx = R(s.x0 + 0.9, s.x1 - 2.0);
          winQuad(wins, CELL.door, dx, dx + 1.1, fy - 0.35, fy + 1.95, zf, 0, 0); frame(dx, dx + 1.1, fy - 0.35, fy + 1.95, s.zf);
          let x = s.x0 + 0.5;
          while (x < s.x1 - 2.2) { if (x + 2.3 > dx - 0.3 && x < dx + 1.4) { x = dx + 1.5; continue; } const ww = Math.min(R(1.8, 2.6), s.x1 - 0.4 - x); if (ww < 1.2) break; const open = opts.shop && r() < 0.5; const lit = open && r() < 0.8 ? 1 : 0; winQuad(wins, open ? CELL.sash : CELL.shop, x, x + ww, fy - 0.25, fy + 1.9, zf, lit, r()); if (lit) glow(x + ww / 2, fy + 0.8, s.zf + 0.5); x += ww + R(0.25, 0.6); }
          continue;
        }
        const st = f === T && (style === 'mixed' || mode === 'jut') ? 'band' : style;
        const y0 = fy + R(0.5, 0.75), y1 = Math.min(fy + FL - 0.35, y0 + R(1.55, 1.85));
        if (st === 'band') { // a long band of windows: orsi and sash leaves side by side, framed as one
          const bw = sw * R(0.6, 0.92), bx = MathUtils.clamp(mx + shift * 0.5, s.x0 + bw / 2 + 0.3, s.x1 - bw / 2 - 0.3);
          const n = Math.max(2, Math.round(bw / R(0.9, 1.3))), uw = bw / n, cell = r() < 0.5 ? CELL.orsi : r() < 0.55 ? CELL.lattice : CELL.sash;
          const lit = r() < litP ? 1 : 0, seed = r();
          frame(bx - bw / 2, bx + bw / 2, y0 - 0.15, y1 + 0.05, s.zf);
          for (let k = 0; k < n; k++) { const x = bx - bw / 2 + k * uw; winQuad(wins, r() < 0.1 ? CELL.shut : cell, x + 0.03, x + uw - 0.03, y0 - 0.15, y1 + 0.05, zf, lit, seed); if (k) roofs.box(x - 0.04, x + 0.04, y0 - 0.15, y1 + 0.05, s.zf, s.zf + 0.06, 'f', ruvB, () => [WOODD.r, WOODD.g, WOODD.b]); }
          if (lit) for (let k = 0; k < n; k += 2) glow(bx - bw / 2 + (k + 0.5) * uw, (y0 + y1) / 2, s.zf + 0.6);
          // a timber balcony in front of the band on many top storeys
          if (f > 0 && (f === T ? r() < 0.5 : r() < 0.15)) {
            const hx = bw / 2 + 0.3, bd = R(0.8, 1.1), z = s.zf, ex = (x) => bx + x;
            roofs.box(ex(-hx), ex(hx), fy - 0.2, fy, z, z + bd, 'flrtd', ruvB, () => [WOOD.r, WOOD.g, WOOD.b]);
            for (let x = -hx + 0.3; x < hx; x += 0.6) roofs.box(ex(x) - 0.05, ex(x) + 0.05, fy - 0.4, fy - 0.2, z, z + bd, 'fd', ruvB, () => [WOODD.r, WOODD.g, WOODD.b]);
            winQuad(wins, CELL.rail, ex(-hx), ex(hx), fy, fy + 0.95, z + bd, 0, 0);
            winQuad(wins, CELL.rail, -bd - z, -z, fy, fy + 0.95, ex(hx), 0, 0, 'r'); winQuad(wins, CELL.rail, -bd - z, -z, fy, fy + 0.95, ex(-hx), 0, 0, 'l');
            roofs.box(ex(-hx), ex(hx), fy + 0.92, fy + 1.0, z + bd - 0.06, z + bd + 0.02, 'ft', ruvB, () => [WOOD.r, WOOD.g, WOOD.b]);
            for (const px of [-hx, hx]) roofs.box(ex(px) - 0.07, ex(px) + 0.07, fy, s.y1, z + bd - 0.14, z + bd, 'flr', ruvB, () => [WOOD.r, WOOD.g, WOOD.b]);
          }
        } else { // separate windows, at their own spacing
          const n = st === 'odd' ? 1 + Math.floor(r() * 3) : sw > 7 ? 3 : 2, ww = R(0.95, 1.45);
          const gap = (sw - n * ww) / (n + 1), j = st === 'odd' ? 0.6 : 0.15;
          for (let k = 0; k < n; k++) {
            const x = MathUtils.clamp(s.x0 + gap + k * (ww + gap) + R(-j, j) * gap, s.x0 + 0.3, s.x1 - ww - 0.3), lit = r() < litP * 0.8 ? 1 : 0, cell = r() < 0.15 ? CELL.shut : r() < 0.35 ? CELL.lattice : CELL.sash;
            const yy1 = st === 'odd' && r() < 0.4 ? y1 - 0.5 : y1;
            winQuad(wins, cell, x, x + ww, y0, yy1, zf, cell === CELL.shut ? 0 : lit, r()); frame(x, x + ww, y0, yy1, s.zf);
            if (lit && cell !== CELL.shut) glow(x + ww / 2, (y0 + y1) / 2, s.zf + 0.6);
          }
        }
        if (opts.sides && r() < 0.6) { const zz = R(1.0, D - 2.2); winQuad(wins, CELL.sash, zz, zz + 1.0, y0, y1, s.x1 + 0.025, r() < 0.3 ? 1 : 0, r(), 'r'); }
        if (opts.sides && r() < 0.6) { const zz = R(1.0, D - 2.2); winQuad(wins, CELL.sash, zz, zz + 1.0, y0, y1, s.x0 - 0.025, r() < 0.3 ? 1 : 0, r(), 'l'); }
      }
      // the roof is a street: people on it, and now and then a lamp post at its front edge
      if (r() < 0.2) { const n = 1 + Math.floor(r() * 3), lx = R(S.x0 + 0.8, S.x1 - 0.8), lz = S.zf - R(0.5, D * 0.5);
        for (let k = 0; k < n; k++) { const p = walls.w(lx + k * R(0.5, 0.9), top, lz + R(-0.4, 0.4)); folk.push({ x: p[0], y: p[1], z: p[2], walk: r() < 0.5, dx: Rv.x, dz: Rv.z, range: R(1.5, 4) }); } }
      if (r() < 0.13) { const lx = r() < 0.5 ? S.x0 + 0.4 : S.x1 - 0.4, lz = S.zf - 0.6;
        roofs.box(lx - 0.06, lx + 0.06, top, top + 3.0, lz - 0.06, lz + 0.06, 'flrb', ruvB, () => [0.12, 0.12, 0.12]);
        roofs.box(lx - 0.06, lx + 0.06, top + 2.9, top + 3.0, lz, lz + 0.7, 'flrtd', ruvB, () => [0.12, 0.12, 0.12]);
        const p = walls.w(lx, top + 2.8, lz + 0.65); lampList.push([p[0], p[1], p[2], 1]); }
      const hrec = { xc, z0, yb, w, D, top: yb + top, Rv, Fv }; houses.push(hrec); return hrec;
    }

    const smokes = [];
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
      if (r() < 0.45) { const p = roofs.w(hw - 0.15, DY * 0.5 + 2.6, z1 - run * 0.5); lampList.push([p[0], p[1], p[2], 0.9]); }
    }
    // the rows, from the bottom (the bazaar by the river) up
    for (let rr = 0; rr < ROWS; rr++) {
      const hw = halfRow(rr), x0 = rowX0(rr);
      let x = x0 - hw + R(0, 6);
      while (x < x0 + hw) {
        const w = R(5.2, 9.5), xc = x + w / 2;
        const edge = Math.min(xc - (x0 - hw), x0 + hw - xc);
        const m = villageMask(xc, -rr * DZ);
        if (m < 0.5 || r() < 0.06 + 0.12 * smooth01(0.45, 0.7, fbm(vn, xc * 0.03 + 4, rr * 0.5, 2)) + (edge < 18 ? 0.25 : 0)) { // a gap: a walnut or alder, or the stair between houses
          if (m > 0.2) {
            const kinds = ['walnut', 'walnut', 'poplar', 'alder', 'bush', 'oak'], zz = curve(xc) - rr * DZ;
            trees.push({ x: xc + R(-1.5, 1.5), z: zz - R(1.5, 5), kind: pick(kinds), h: R(11, 18) });
            if (r() < 0.6) trees.push({ x: xc + R(-2.5, 2.5), z: zz + R(-1, 1.5), kind: 'bush', h: R(4, 7) });
          }
          x += w * R(0.6, 1.2); continue;
        }
        const floors = rr < 2 ? (r() < 0.6 ? 2 : 3) : r() < 0.1 ? 1 : r() < 0.68 ? 2 : 3;
        const gapNext = r() < 0.25;
        house(xc, rr, w, DZ - R(0.6, 2.4), floors, { shop: rr < 2 && r() < 0.8, sides: gapNext || r() < 0.3 });
        const gap = gapNext ? (r() < 0.6 ? R(1.6, 2.6) : R(0.6, 1.3)) : R(0, 0.25);
        if (gap > 1.5 && rr < ROWS - 1) stairs(x + w + gap / 2, rr, gap - 0.1);
        x += w + gap;
      }
    }

    const wallMat = mist.patch(lamps.patch(new MeshStandardMaterial({ map: plaster.map, normalMap: plaster.normalMap, vertexColors: true, roughness: 0.93, metalness: 0 })), { key: 'wall' });
    wallMat.normalScale.set(0.8, 0.8);
    const roofMat = mist.patch(lamps.patch(new MeshStandardMaterial({ map: earth.map, normalMap: earth.normalMap, vertexColors: true, roughness: 0.96, metalness: 0 })), { key: 'roof' });
    const winU = { uNight: { value: 0 }, uTime: { value: 0 } };
    const winMat = new MeshStandardMaterial({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, map: win.map, normalMap: win.normalMap, emissiveMap: win.glassMap, emissive: new Color('#ffb060'), alphaTest: 0.5, roughness: 0.55, metalness: 0 });
    winMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, winU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aLit, aSeed; varying float vLit; uniform float uTime;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float fl = aSeed > 0.86 ? 0.72 + 0.28 * sin(uTime * (7.0 + aSeed * 9.0)) * sin(uTime * (2.3 + aSeed * 3.0) + aSeed * 30.0) : 1.0;
          vLit = aLit * fl * (0.6 + 0.55 * fract(aSeed * 17.31));`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLit; uniform float uNight;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vLit * uNight * 2.4;');
    };
    mist.patch(winMat, { key: 'win' });

    // ---------------------------------------------------------------- the Imamzadeh (Aun ibn Ali): green dome, two minarets
    const shrine = (() => {
      const xc = -58, rr = 0, z0 = curve(xc) + 2, yb = tilt(xc);
      const g = new Geo(); g.setFrame(new Vector3(xc, yb, z0), new Vector3(1, 0, 2 * K * xc).normalize(), new Vector3(0, 1, 0), new Vector3(-2 * K * xc, 0, 1).normalize()); wins.setFrame(g.o, g.R, g.U, g.F);
      const pale = new Color('#d9cfb4'), wuv = (f, x, y, z) => [((f === 'f' ? x : z)) / 6, y / 12];
      g.box(-6, 6, -6, 6.2, -9, 0, 'flr', wuv, (f, x, y) => { const a = y > 5 ? 0.7 : 1; return [pale.r * a, pale.g * a, pale.b * a]; });
      g.box(-4.2, 4.2, 6.2, 7.6, -7.5, -1.2, 'flrb', wuv, () => [pale.r, pale.g, pale.b]); // the drum
      // the shrine's windows: tall arched panes as lattice
      for (const x of [-4.2, -1.6, 1, 3.6]) winQuad(wins, CELL.lattice, x - 0.1, x + 0.9, 1.6, 4.6, 0.03, 0, 0);
      const sm = new Mesh(g.build(), wallMat); scene.add(sm);
      // the dome: a slightly bulbous green-glazed cap on its drum, with a little finial
      const prof = []; for (let i = 0; i <= 24; i++) { const t = i / 24; prof.push(new Vector2(Math.max(0.04, 4.1 * Math.sqrt(Math.max(0, 1 - t * t)) * (1 + 0.1 * Math.sin(t * Math.PI))), t * 5.2)); }
      prof.push(new Vector2(0.18, 5.3), new Vector2(0.12, 6.4), new Vector2(0.02, 6.6));
      const domeMat = mist.patch(new MeshStandardMaterial({ color: new Color('#8fb79a'), roughness: 0.35, metalness: 0.05 }), { key: 'dome' });
      const dome = new Mesh(new LatheGeometry(prof, 40), domeMat);
      const c = new Vector3(xc, yb + 7.6, z0 - 4.3); dome.position.copy(c); scene.add(dome);
      const brick = new Color('#c8b768'), band = new Color('#9c9450'), tileG = new Color('#5f9a7c');
      const mins = [];
      const minMat = mist.patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), { key: 'min' });
      const lanternMat = mist.patch(new MeshStandardMaterial({ color: new Color('#cdbd6c'), roughness: 0.7 }), { key: 'lan' });
      const railMat = mist.patch(new MeshStandardMaterial({ color: new Color('#5a6a50'), roughness: 0.8, side: 2 }), { key: 'rail' });
      const coreMat = mist.patch(new MeshStandardMaterial({ color: new Color('#2a2a26'), roughness: 0.9 }), { key: 'core' });
      for (const dx of [-5.4, 5.4]) {
        const cg = new CylinderGeometry(0.75, 0.85, 15, 16, 12, true), p = cg.attributes.position, col = new Float32Array(p.count * 3);
        for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 7.5, cc = y < 2.2 ? pale : y > 13.6 ? tileG : (y > 12.9 && y < 13.2) ? band : brick; col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; }
        cg.setAttribute('color', new Float32BufferAttribute(col, 3));
        const m = new Mesh(cg, minMat);
        const p0 = new Vector3(xc, yb, z0).add(new Vector3(1, 0, 2 * K * xc).normalize().multiplyScalar(dx)).add(new Vector3(0, 7.5, 0.6));
        m.position.copy(p0); scene.add(m);
        // the lantern top, as on the real minarets: a green-tiled band, a corbelled balcony with its rail, an open lantern
        // of slender posts round a dark core, a cornice and a small green cap with a finial
        const T0 = p0.clone().add(new Vector3(0, 7.5, 0));
        const put = (geo, mat, y) => { const m2 = new Mesh(geo, mat); m2.position.copy(T0).add(new Vector3(0, y, 0)); scene.add(m2); return m2; };
        put(new LatheGeometry([new Vector2(0.75, 0), new Vector2(0.8, 0.25), new Vector2(1.05, 0.55), new Vector2(1.12, 0.62), new Vector2(1.12, 0.72), new Vector2(0.7, 0.74)], 20), lanternMat, 0);
        put(new CylinderGeometry(1.1, 1.1, 0.55, 20, 1, true), railMat, 0.98);
        put(new CylinderGeometry(0.5, 0.5, 1.7, 12), coreMat, 1.6);
        for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, pm = put(new CylinderGeometry(0.06, 0.07, 1.7, 6), lanternMat, 1.6); pm.position.x += Math.cos(a) * 0.68; pm.position.z += Math.sin(a) * 0.68; }
        put(new LatheGeometry([new Vector2(0.7, 0), new Vector2(0.95, 0.12), new Vector2(0.95, 0.26), new Vector2(0.4, 0.3)], 20), lanternMat, 2.45);
        const cap = put(new LatheGeometry([new Vector2(0.82, 0), new Vector2(0.86, 0.25), new Vector2(0.7, 0.7), new Vector2(0.38, 1.05), new Vector2(0.1, 1.3), new Vector2(0.04, 1.85), new Vector2(0.0, 1.9)], 16), domeMat, 2.72);
        mins.push(m, cap);
        lights.push(p0.x, p0.y + 7.0, p0.z + 1.0, 0.5);
      }
      return { domeMat, minMat };
    })();
    const wallMesh = new Mesh(walls.build(), wallMat), roofMesh = new Mesh(roofs.build(), roofMat), winMesh = new Mesh(wins.build(), winMat);
    scene.add(wallMesh, roofMesh, winMesh);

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
    const tint = (au = 0.035) => { const g = r() < au ? pick(autumn) : pick(greens), k = R(0.82, 1.15); return [g[0] * k, g[1] * k, g[2] * k]; };
    const nearHouse = (x, z, m = 1.5) => houses.some((h) => Math.abs(h.xc - x) < h.w / 2 + m && z < h.z0 + m && z > h.z0 - h.D - m);
    const FOREST = ['beech', 'beech', 'beech2', 'hornbeam', 'hornbeam', 'alder', 'oak'];
    // in the village's gaps: walnuts, poplars, alders and bushes
    for (const t of trees) {
      if (nearHouse(t.x, t.z, 0.5)) continue; const y = heightAt(t.x, t.z); if (!inView(t.x, y + 8, t.z, 0.1)) continue;
      T.push({ kind: t.kind, x: t.x, y: y - 0.4, z: t.z, h: t.h, tint: tint(0.08), v: 1 });
    }
    // everywhere outside the village: jittered grid, thinner in the clearings
    for (let gz = -600; gz < 100; gz += 6.5) for (let gx = -460; gx < 460; gx += 6.5) {
      const x = gx + R(0, 6.5), z = gz + R(0, 6.5), s = z - curve(x);
      const vm = villageMask(x, s);
      if (vm > 0.35 || (vm > 0.05 && r() < vm * 2.5)) continue;
      if (s > 9 && s < 24 && r() > 0.3) continue;              // the stream bed is open
      if (s > 28) { const y = heightAt(x, z); if (r() < 0.14 && Math.abs(x) > 20 && inView(x, y + 3, z, 0.05)) T.push({ kind: 'bush', x, y: y - 0.3, z, h: R(3, 6), tint: tint() }); continue; } // our own side: only bushes
      if (s > -4 && Math.abs(x) < 70 + s * 2.2 && r() < 0.85) { // keep the lowest rows and the shrine in sight: only low bushes on the bank
        if (s > 1 && s < 10 && r() < 0.5) { const y = heightAt(x, z); if (inView(x, y + 2, z, 0.05)) T.push({ kind: 'bush', x, y: y - 0.3, z, h: R(2.5, 4.5), tint: tint() }); }
        continue;
      }
      const y = heightAt(x, z);
      const clearing = fbm(vn, x * 0.012 + 9, s * 0.02, 4);
      if (clearing > 0.6 && s < -100 && r() < 0.9) continue;
      if (!inView(x, y + 10, z, 0.06)) continue;
      T.push({ kind: pick(FOREST), x, y: y - 1.5, z, h: s > -4 ? R(12, 20) : R(19, 30), tint: tint() });
    }
    // the near trees in 3D, the far forest as pictures
    const NEAR = 250, near3 = [], farT = [];
    for (const t of T) (t.v || Math.hypot(t.x - CAM.pos.x, t.z - CAM.pos.z) < NEAR ? near3 : farT).push(t);
    const woods3 = trees3d(mist.patch);
    const t3 = woods3.plant(scene, near3, SUN);
    const cn = woods.plant(scene, farT, CAM.pos);
    const treeCount = T.length;
    const folkSys = people(scene, folk, mist.patch);
    lamps.set(lampList);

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

    if (/[?&]debug=1/.test(location.search)) window.__masuleh = { buildMs: Math.round(performance.now() - t0), houses: houses.length, trees: treeCount, trees3d: near3.length, t3, canopyTris: cn.tris, folk: folk.length, lamps: lampList.length, lights: lights.length / 4, tris: () => renderer.info.render.triangles };

    // ---------------------------------------------------------------- colours, day and night
    const tmpC = new Color(), moonCol = new Color(), nightMist = new Color('#5b6b85');
    return {
      camera: { pos: CAM.pos.clone(), look: CAM.look.clone(), fov: CAM.fov },
      sky: { ndc: SUN_NDC },
      flock: { yMin: 60, yMax: 80, zMin: 80, zMax: 130 },
      update(t, dt, camera) {
        mist.U.uMistTime.value = t; woods.uniforms.uTime.value = t; woods3.uniforms.uTime.value = t; folkSys.update(t); winU.uTime.value = t; glowMat.uniforms.uTime.value = t; smoke.uniforms.uTime.value = t;
        glowMat.uniforms.uPx.value = smoke.uniforms.uPx.value = renderer.domElement.height / 900;
      },
      applyColors(col, night) {
        const { hemi, back, key } = ctx.lights;
        // overcast mountain light by day; moonlight by night
        hemi.intensity = MathUtils.lerp(1.65, 0.55, night);
        key.position.copy(SUN).multiplyScalar(300); key.intensity = MathUtils.lerp(1.15, 0.14, night); key.color.set(0xfff4e2).lerp(tmpC.set(0x9fb4d8), night);
        back.intensity = MathUtils.lerp(1.0, 0.55, night);
        moonCol.copy(col.moon).lerp(tmpC.set(0xffffff), 0.5);
        mist.U.uMistCol.value.copy(col.sky3).lerp(tmpC.set(0xffffff), 0.45 * (1 - night)).lerp(nightMist, night * 0.55);
        woods.mat.color.setScalar(MathUtils.lerp(1, 0.8, night));
        winU.uNight.value = night; glowMat.uniforms.uNight.value = night; lamps.U.uLampOn.value = night;
        woods3.leafMat.color.setScalar(MathUtils.lerp(1, 0.8, night));
        shrine.domeMat.emissive.setRGB(0.05, 0.6, 0.25).multiplyScalar(night * 0.28); shrine.minMat.emissive.setRGB(0.1, 0.5, 0.22).multiplyScalar(night * 0.06);
        smoke.uniforms.uCol.value.copy(mist.U.uMistCol.value); smoke.uniforms.uOp.value = MathUtils.lerp(0.32, 0.14, night);
        wallMat.color.setScalar(MathUtils.lerp(1.0, 0.5, night)); roofMat.color.setScalar(MathUtils.lerp(1, 0.55, night));
        terrainMat.color.setScalar(MathUtils.lerp(1, 0.8, night));
        stream.m.color.copy(col.sky2).lerp(tmpC.set(0x4d5853), 0.6); streamNight.value = night;
        far.m.color.setRGB(0.62, 0.72, 0.86).multiplyScalar(MathUtils.lerp(1, 0.6, night));
      },
    };
  },
};
