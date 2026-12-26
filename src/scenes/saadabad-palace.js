// The Saadabad Palace Complex («مجموعهٔ فرهنگی‌تاریخی سعدآباد»), Tajrish, north Tehran: the whole complex, true to
// scale, built part by part (see saadabad-palace/PLAN.md for the frame, the order of the parts, the LOD scheme and
// the views; places/saadabad-palace/ for the evidence).
//
//   SITE FRAME (saadabad-palace/frame.js): metres, +x true east, +y up, -z true north; origin the centroid of the
//   White Palace footprint; y = height above sea level - 1670 m.
//
// Built so far: the ground of the whole complex and the land round it from the elevation data (the Alborz to the north,
// the city to the south), the roads, paths and steps, the river and the pools; the White Palace outside, complete
// (saadabad-palace/white-palace/), and inside its ground floor's hall, main stair and four great rooms and, on the first floor, its upper hall under the lantern, family, ceremonies and state dining halls, resting room and queen's bedroom; its forecourt, garden pool and
// the bronze boots; a first planting of the park; the Green Palace outside, with its terrace and pool, and inside its entrance hall, mirror hall, reception room, khatam room, small dark-papered room, mirror bedroom, dining room and, below, the columned hall and the red dining hall with their stairs (saadabad-palace/green-palace/). The
// other buildings are still marked flat on their pads (PLAN.md gives the order).
// The view opens where the classic photo of the White Palace is taken (PLAN.md#the-opening-view); explore mode walks
// and flies over the whole complex. ?part=terrain (etc.) shows one part alone, ?parts=1 lists them (src/parts.js).
import { Vector3, Color, FogExp2, PCFShadowMap, MathUtils, DirectionalLight } from 'three';
import { PARTS } from './saadabad-palace/parts.js';
import { groundMaterial } from './saadabad-palace/ground-material.js';
import { groundY } from './saadabad-palace/height.js';
import { BOUNDARY } from './saadabad-palace/layout.js';
import { dirOf } from './saadabad-palace/frame.js';
import { U as PALACE } from './saadabad-palace/white-palace/stone.js';
import { FLOOR_Y, toSite as palaceXZ } from './saadabad-palace/white-palace/plan.js';
import { BOUNDS as INSIDE } from './saadabad-palace/white-palace/interior.js';
import { BOUNDS as GREEN_IN, BOUNDS_LOW as GREEN_LOW } from './saadabad-palace/green-palace/interior.js';
import { lampsOn } from '../lib/sky.js';
import { partsQuery, resolveParts, partSteps, checkParts, placeOf, stage, partsPanel } from '../parts.js';

// the opening view (PLAN.md#the-opening-view): the classic photo of the White Palace, solved from the building's corners
// (NOTES.md#views): on the drive south-east of the entrance front, eye height, looking north-north-west (329°) at
// the front with its three arched windows, the great stair and the bronze boots by the stair's south cheek wall. The
// lens is a little wider than the photo's 30°, so the boots stay clear of the edge. Checked again once the front stands
const EYE = 1.6;
const CAM_XZ = palaceXZ(54, 19), AIM = { bearing: 329, up: 12 };
const from = (x, z) => [x, groundY(x, z) + EYE, z];
const toward = (p, deg, up) => { const d = dirOf(deg, up); return [p[0] + d[0] * 40, p[1] + d[1] * 40, p[2] + d[2] * 40]; };
const CAM = { pos: from(...CAM_XZ), look: toward(from(...CAM_XZ), AIM.bearing, AIM.up), fov: 34 };
// a phone: the same line of sight from further back, turned a little left, so that the boots and the lamp are in the picture
const PH = palaceXZ(60, 28), PHONE = { pos: from(...PH), look: toward(from(...PH), 326, AIM.up - 3) };
// the sun of a spring late morning (bearing 165°, 40° up) where there is no real sky (old pages, the viewer)
const SUN = new Vector3(...dirOf(165, 40));
// explore: the start points (PLAN.md#explore-and-fly)
export const STARTS = {
  'south-gate': [-131, 112], 'north-gate': [116, -701], 'white-palace': [52, 30], 'green-palace': [-150, -460],
  'ahmad-shahi': [-250, -620], 'museums-valley': [60, -200],
};

function* build(ctx) {
  const t0 = performance.now(); yield;
  const { scene, renderer, camera, lights } = ctx;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.00022);
  camera.near = 0.3; camera.far = 30000;
  const q = new URLSearchParams(location.search), DEBUG = q.get('debug') === '1';
  const PQ = partsQuery(q), sel = PQ.ids ? resolveParts(PARTS, PQ.ids, PQ.solo) : null, VIEW = !!(sel && sel.main.length);
  if (sel && sel.unknown.length) console.warn('saadabad-palace: no such part', sel.unknown.join(', '), '(the parts:', PARTS.map((p) => p.meta.id).join(', ') + ')');
  if (DEBUG) { const bad = checkParts(PARTS); if (bad.length) console.warn('saadabad-palace parts:', bad); }

  const env = { groundMat: groundMaterial(), SUN, STILL: ctx.STILL, scene, renderer, warm: ctx.warm, camPos: new Vector3(...CAM.pos) };
  const want = VIEW ? sel.want : PARTS.map((p) => p.meta.id);
  const B = yield* partSteps(PARTS, env, want); yield; const P = B.out; const times = { ...B.times };
  for (const id of want) if (P[id]) scene.add(P[id]);

  // the sun (or moon): shadows over the heart of the complex, drawn again when the light moves
  const SH = 95;   // half the shadow map's side (metres); it follows the camera (moveShadow)
  const sun = new DirectionalLight(0xfff1dc, 3);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -SH, right: SH, top: SH, bottom: -SH, near: 10, far: 1600 });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.06;
  const mid = new Vector3(12, 6, 2); sun.target.position.copy(mid); scene.add(sun, sun.target);
  const lightDir = SUN.clone();
  const aim = () => { sun.position.copy(mid).addScaledVector(lightDir, 700); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; };
  aim();

  const moveShadow = (cam) => {   // keep the map over what the eye is near: round the palace while it is within 60 m
    const hx = Math.hypot(cam.position.x - 12, cam.position.z - 2) < 70 ? 12 : cam.position.x, hz = hx === 12 ? 2 : cam.position.z;
    if (Math.hypot(mid.x - hx, mid.z - hz) > 40) { mid.set(hx, hx === 12 ? 6 : groundY(hx, hz), hz); sun.target.position.copy(mid); aim(); }
  };
  const warm = new Color(0xfff1dc), moonC = new Color(0x9fb4d8), skyDay = new Color(0xd6e0ec), skyNight = new Color(0x1c2a44), gDay = new Color(0xb5ada0), gNight = new Color(0x0b0b0d), haze = new Color(), hazeDay = new Color(0xc9d2da), hazeNight = new Color(0x141a28);
  const tmp = new Vector3();
  const hooks = want.map((id) => P[id]?.userData).filter((u) => u && (u.applyColors || u.update));
  function applyColors(col, night, sky) {
    PALACE.uNight.value = sky?.sunAlt != null ? lampsOn(sky) : night; PALACE.uSkyC.value.copy(col.sky2).multiplyScalar(1 - 0.85 * night);
    for (const u of hooks) u.applyColors?.(col, night, sky);
    if (sky) {
      tmp.copy(sky.sunAlt > -4 ? sky.realSunDir : sky.realMoonDir); if (tmp.y < 0.2) { tmp.y = 0.2; tmp.normalize(); }
      if (tmp.angleTo(lightDir) > 0.01) { lightDir.copy(tmp); aim(); }
    }
    sun.color.copy(warm).lerp(moonC, night); sun.intensity = MathUtils.lerp(3.3, 0.14, night);
    const { hemi, back, key } = lights;
    hemi.color.copy(skyDay).lerp(skyNight, night); hemi.groundColor.copy(gDay).lerp(gNight, night); hemi.intensity = MathUtils.lerp(2.1, 0.16, night);
    back.intensity = 0; key.intensity = 0;
    haze.copy(col.sky3).lerp(hazeDay, 0.4 * (1 - night)).lerp(hazeNight, night);
    scene.fog.color.copy(haze);
  }

  // ------------------------------------------------------------------ the part viewer
  if (VIEW) {
    const metas = sel.main.map((id) => PARTS.find((p) => p.meta.id === id).meta);
    const st = stage(ctx, { metas, groundY: -1e5, view: [-2.1, 0.38] });
    st.ground.visible = false;
    const panel = partsPanel(PARTS, { shown: sel.main, solo: PQ.solo, canvas: renderer.domElement });
    if (DEBUG) window.__parts = { times, built: P, want: sel.want, main: sel.main, stage: st, scene, renderer, place: placeOf(metas) };
    return {
      camera: st.camera, flock: { yMin: 60, yMax: 120, zMin: -600, zMax: -200 },
      update(t, dt, cam) { st.update(t, dt, cam); },
      applyColors(col, night, sky) { applyColors(col, night, sky); st.applyColors(col, night, sky); },
      dispose() { st.dispose(); panel.remove(); },
    };
  }
  if (PQ.list || sel) partsPanel(PARTS, { canvas: renderer.domElement });

  // ------------------------------------------------------------------ the set view
  const cpos = new Vector3(...CAM.pos), clook = new Vector3(...CAM.look);
  const skyDome = scene.children.find((o) => o.isMesh && o.renderOrder === -10);
  const vm = new Vector3(); let free = null;   // free: a debug camera in the palace's frame [x, y, z, lookx, looky, lookz, fov]
  // the eye as it was last drawn: the engine sets its camera back to the set view before every update, and explore mode (or the
  // debug camera) moves it afterwards, so the levels of detail, the shadows and the rooms follow this one instead
  const seen = camera.clone(); seen.position.copy(cpos); seen.lookAt(clook); const was = scene.onBeforeRender;
  scene.onBeforeRender = (r, sc, c, ...a) => { was?.call(scene, r, sc, c, ...a); if (c === camera) { seen.position.copy(c.position); seen.quaternion.copy(c.quaternion); seen.updateMatrixWorld(); } };
  const PARK = ['wood', 'spruce', 'terrain', 'paths', 'footprints', 'water', 'visitors', 'lamp-post', 'boots-statue', 'wp-pool', 'wp-roof']; let indoors = false, greenShut = false, greenOpen = false, below = false;   // left undrawn while the walker is inside and cannot see out
  function update(t, dt, cam) {
    moveShadow(seen);
    const gi = P['green-palace-interior']?.userData, gs = !!gi?.shut(seen), shut = gs || !!P['wp-interior']?.userData.shut(seen); if (gi && (gs !== greenShut || !!gi.open !== greenOpen)) { greenShut = gs; greenOpen = !!gi.open; P['green-palace']?.userData.indoors(gs, greenOpen); renderer.shadowMap.needsUpdate = true; } if (shut !== indoors) { indoors = shut; for (const id of PARK) if (P[id]) P[id].visible = !shut; if (!shut) renderer.shadowMap.needsUpdate = true; }
    // the low doors and stairs of the Green Palace: the eye passes close under their heads, so the near plane comes in
    const lw = !!gi?.low?.(seen); if (lw !== below) { below = lw; cam.near = lw ? 0.08 : 0.3; cam.updateProjectionMatrix(); }
    for (const u of hooks) if (u.update?.(t, dt, seen)) renderer.shadowMap.needsUpdate = true;   // true: something that throws a shadow has changed
    if (free) { const [x, y, z, a, b, c, f] = free, e = palaceXZ(x, z), l = palaceXZ(a, c); cam.position.set(e[0], y + FLOOR_Y, e[1]); cam.lookAt(l[0], b + FLOOR_Y, l[1]); if (f) { cam.fov = f; cam.updateProjectionMatrix(); } if (skyDome) skyDome.position.copy(cam.position); return; }
    if (cam.aspect < 0.8) { cam.position.set(...PHONE.pos); cam.lookAt(vm.set(...PHONE.look)); if (skyDome) skyDome.position.copy(cam.position); }
  }

  const ms = Math.round(performance.now() - t0);
  if (DEBUG) {
    window.__sad = { ready: () => P['wp-interior']?.userData.load(), free: (c) => { free = c; }, times, ms, scene, renderer, parts: P, sun, groundY,
      boxes: async () => { const { Box3 } = await import('three'); const o = {}; for (const id of want) { const b = new Box3().setFromObject(P[id]); o[id] = { centre: b.getCenter(new Vector3()).toArray().map(Math.round), size: b.getSize(new Vector3()).toArray().map(Math.round) }; } return o; },
      tris: () => renderer.info.render.triangles, calls: () => renderer.info.render.calls };
    console.log('saadabad-palace build', ms, 'ms', times);
  }
  const terrainNear = P.terrain?.userData.near;
  return {
    camera: { pos: cpos, look: clook, fov: +(q.get('fov') || CAM.fov) },
    // the sun and moon in their true places: the view looks north-north-west, where neither ever stands, and turned into the
    // frame they would light the entrance front from behind all day. (No sky.light: the lamp is aimed in applyColors.)
    sky: { heading: AIM.bearing, exact: true },
    flock: { yMin: 40, yMax: 90, zMin: -200, zMax: -60 },
    update, applyColors,
    // explore mode (src/explore.js): walk the whole complex inside its outline, or fly over it; the ground is the
    // terrain's 5 m mesh, the level pads and the White Palace's own ground, stairs, porch and lower loggia
    explore: {
      bounds: BOUNDARY.map(([x, z]) => [x, z]),
      ground: [terrainNear, P.footprints, ...want.flatMap((id) => P[id]?.userData.ground || [])].filter(Boolean),
      solids: () => [P['wp-walls'], P['wp-basement'], P['wp-porch'], P['wp-loggia'], P['wp-door'], P['wp-annex'], ...want.flatMap((id) => P[id]?.userData.solids || [])].filter(Boolean),
      posts: want.flatMap((id) => P[id]?.userData.posts || []),
      eye: EYE, step: 0.5, head: 2.0, cell: 0.35,
      // inside the White Palace: the ground floor with the main stair, and the first floor; inside the Green Palace: its built rooms
      levels: [...(P['wp-interior'] ? [
        { id: 'in', bounds: INSIDE, cell: 0.08, ground: () => [P['wp-interior'].userData.walk().floor, ...(P['wp-porch']?.userData.ground || [])], solids: () => [P['wp-interior'].userData.walk().walls], posts: [] },
        { id: 'f1', bounds: INSIDE, cell: 0.08, ground: () => [P['wp-interior'].userData.walk().upper], solids: () => [P['wp-interior'].userData.walk().wallsUp], posts: [] },
      ] : []), ...(P['green-palace-interior'] ? [{ id: 'gp', bounds: GREEN_IN, cell: 0.08, ground: () => [P['green-palace-interior'].userData.walk().floor], solids: () => [P['green-palace-interior'].userData.walk().walls], posts: [] },
        { id: 'gpl', bounds: GREEN_LOW, cell: 0.08, ground: () => [P['green-palace-interior'].userData.walk().lowFloor], solids: () => [P['green-palace-interior'].userData.walk().lowWalls], posts: [] }] : [])],
      fly: { maxY: 320, up: 30 },
      debug: DEBUG,
    },
  };
}

export default {
  id: 'saadabad-palace',
  label: { province: 'تهران', city: 'تهران', place: 'مجموعهٔ کاخ سعدآباد' },
  build,
  sitemap: () => import('./saadabad-palace/sitemap.js'),
};
