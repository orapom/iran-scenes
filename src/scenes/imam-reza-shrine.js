// The shrine of Imam Reza, Mashhad: the whole complex at true scale, inside and out. It opens on the classic view across
// the Enghelab (Atiq) courtyard to the gold iwan, with the gold minaret behind it, the gold dome over the tomb to the
// left and the golden Saqqakhaneh; from there one can walk or fly through nine courtyards, the Goharshad Mosque, the
// porticos and the tomb chamber. Visitors are small and modest; no holy person is shown, and no inscription is written
// that is not confirmed (scrollwork stands in the bands).
// This file only assembles: the measured plan is ./imam-reza-shrine/plan.js (grades and sources in PLAN.md there), the
// hero parts of the Enghelab front are one file each, the rest is built from the plan by the kits in ./kit/.
import { BufferGeometry, Color, DirectionalLight, Float32BufferAttribute, FogExp2, Group, MathUtils, Mesh, MeshBasicMaterial, PCFShadowMap, PlaneGeometry, Vector3 } from 'three';
import { partHooks } from '../lib/part.js';
import { BOUNDS, COURTS, DOORS, HALLS, MINARETS, NORTH, VIEW } from './imam-reza-shrine/plan.js';
import { ROOMS } from './imam-reza-shrine/rooms.js';
import { mats } from './imam-reza-shrine/kit/mats.js';
import { goldTextures, marbleTextures } from './imam-reza-shrine/tex.js';
import { courtyard } from './imam-reza-shrine/kit/court.js';
import { hall } from './imam-reza-shrine/kit/hall.js';
import { nearLamps } from './imam-reza-shrine/kit/chandelier.js';
import { farCull } from './imam-reza-shrine/kit/far-cull.js';
import { minaretInto } from './imam-reza-shrine/kit/tower.js';
import { jomhouriMinaret } from './imam-reza-shrine/kit/jomhouri-minaret.js';
import * as domes from './imam-reza-shrine/kit/dome.js';
import * as lightStrings from './imam-reza-shrine/kit/light-strings.js';
import * as roofLamps from './imam-reza-shrine/kit/roof-lamps.js';
import * as fountain from './imam-reza-shrine/kit/fountain.js';
import * as fabric from './imam-reza-shrine/fabric.js';
import * as zarih from './imam-reza-shrine/zarih.js';
import * as arcades from './imam-reza-shrine/arcades.js';
import * as sillPlants from './imam-reza-shrine/sill-plants.js';
import * as tombWindow from './imam-reza-shrine/tomb-window.js';
import * as portal from './imam-reza-shrine/portal.js';
import * as iwan from './imam-reza-shrine/iwan.js';
import * as lamps from './imam-reza-shrine/lamps.js';
import * as goldDome from './imam-reza-shrine/dome.js';
import * as lantern from './imam-reza-shrine/lantern.js';
import * as roofRooms from './imam-reza-shrine/roof-rooms.js';
import * as minaret from './imam-reza-shrine/minaret.js';
import * as floodlights from './imam-reza-shrine/floodlights.js';
import * as saqqakhaneh from './imam-reza-shrine/saqqa.js';
import * as carpets from './imam-reza-shrine/carpets.js';
import * as visitors from './imam-reza-shrine/visitors.js';
import * as pilgrims from './imam-reza-shrine/pilgrims.js';
import * as pigeons from './imam-reza-shrine/pigeons.js';
import * as floor from './imam-reza-shrine/floor.js';
import { sunLight } from '../lib/sun-light.js';

const HERO = { arcades, sillPlants, tombWindow, portal, iwan, lamps, goldDome, lantern, roofRooms, minaret, floodlights, saqqakhaneh, carpets, visitors, pigeons, floor };
// a copy that shares geometry and materials (userData holds live objects, so it is set aside while three clones)
function twin(o) { const keep = []; o.traverse((c) => { keep.push([c, c.userData]); c.userData = {}; }); const t = o.clone(); for (const [c, u] of keep) c.userData = u; return t; }

// each hall's doors to the open: seen through from the court in front, so the hall is drawn from further off there
const onWall = (d, { rect: R }) => (d.ax === 'z' ? (Math.abs(d.x - R.x0) < 0.3 || Math.abs(d.x - R.x1) < 0.3) && d.z > R.z0 && d.z < R.z1 : (Math.abs(d.z - R.z0) < 0.3 || Math.abs(d.z - R.z1) < 0.3) && d.x > R.x0 && d.x < R.x1);
const GATES = HALLS.map((H) => DOORS.filter((d) => onWall(d, H) && HALLS.filter((o) => onWall(d, o)).length === 1).map((d) => ({ ...d, out: d.ax === 'z' ? Math.sign(d.x - (H.rect.x0 + H.rect.x1) / 2) : Math.sign(d.z - (H.rect.z0 + H.rect.z1) / 2) })));
const through = (i, e) => e.y < 14 && GATES[i].some((d) => { const a = (d.ax === 'z' ? e.x - d.x : e.z - d.z) * d.out, b = Math.abs(d.ax === 'z' ? e.z - d.z : e.x - d.x); return a > 0 && a < (d.far ? 80 : 20) && b < a * 0.6 + d.w; });
const HULL = { x0: -52, x1: 87, z0: -60, z1: -9 };      // the halls round the tomb, seen through one another's doors

function* build(ctx) {
  const t0 = performance.now(); yield; const { scene, renderer, camera, lights } = ctx; const q = new URLSearchParams(location.search); const DEBUG = q.get('debug') === '1'; const T = [];
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0011); camera.near = 0.12; camera.far = 5000;
  const K = mats(ctx), root = new Group(), P = {}, add = (k, f) => { const t = performance.now(), o = f(); root.add(o); T.push([k, Math.round(performance.now() - t)]); return o; }; yield; root.name = 'imam-reza-shrine'; scene.add(root);
  const hero = new Group(); hero.name = 'hero'; root.add(hero); yield* marbleTextures.ahead(1024); yield* goldTextures.ahead(1536);
  for (const [k, m] of Object.entries(HERO)) { P[k] = add(k, () => m.build(ctx)); hero.add(P[k]); yield; }
  root.add(P.goldDome, P.minaret, P.lantern, P.roofRooms);
  const courts = []; for (const C of COURTS) { courts.push(add(C.id, () => courtyard(ctx, C, { noPaving: C.id === 'enghelab' }))); yield; }
  const halls = []; for (const H of HALLS) { halls.push(add(H.id, () => hall(ctx, H))); yield; }
  P.zarih = add('zarih', () => zarih.build(ctx)); yield; P.domes = add('domes', () => domes.build(ctx)); yield; P.fabric = add('fabric', () => fabric.build(ctx)); yield; P.pilgrims = add('pilgrims', () => pilgrims.build(ctx)); yield;
  const towers = []; for (const m of MINARETS) { if (m.look === 'gold') { const t = twin(P.minaret); t.position.set(m.x, 0, m.z + 15); towers.push(t); root.add(t); } else { const t = (m.look === 'goldtile' ? jomhouriMinaret(K, m) : minaretInto(K, m)); t.position.set(m.x, 0, m.z); towers.push(t); root.add(t); } }

  ctx.unmirrored = [...halls, P.fabric, P.pilgrims, P.zarih, P.visitors];   // left out of the wet paving's reflection
  const hooks = partHooks(root);
  // the real sun, by night the moon (src/lib/sun-light.js): its shadow map covers 150 m round the eye, and is drawn again only when either has moved
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const sun = new DirectionalLight(0xffffff, 3), mid = new Vector3(0, 8, 10), phone = Math.min(innerWidth, innerHeight) < 600;
  sun.shadow.mapSize.setScalar(phone ? 2048 : 4096); sun.shadow.normalBias = 0.06; scene.add(sun, sun.target); let half = 72;
  const area = () => [[mid.x - half, -8, mid.z - half], [mid.x + half, 44, mid.z + half]], light = sunLight(ctx, sun, { north: NORTH, box: area(), dir: new Vector3(-0.45, 0.72, 0.4), bias: 0.27 });
  // the real eye, a frame late (explore mode moves the camera after update)
  let wasIn = false; const eye = new Vector3(...VIEW.pos), speck = new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(new Float32Array(9), 3)), new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); speck.frustumCulled = false; speck.userData.noCollide = true; speck.onBeforeRender = (r, s, c) => { if (c === camera) eye.setFromMatrixPosition(c.matrixWorld); }; scene.add(speck);
  let look = q.get('cam')?.split(',').map(Number);      // ?cam=x,y,z,tx,ty,tz[,fov]: a debug view of any spot
  const dist = (R, e) => Math.hypot(Math.max(R.x0 - e.x, 0, e.x - R.x1), Math.max(R.z0 - e.z, 0, e.z - R.z1));
  const base = new Mesh(new PlaneGeometry(560, 660).rotateX(-Math.PI / 2).translate(-4, -7, -87), new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); base.name = 'grid-base'; scene.add(base);
  const ROOFS = new Set([K.khomeiniTent, K.khomeiniPit, K.roofing, K.roofMetal, K.roof, K.brick, K.plaster, K.sheet, K.stone]);
  const showAll = () => { hero.visible = P.zarih.visible = true; for (const o of [...courts, ...halls]) { o.visible = true; for (const c of o.children) c.visible = true; } return true; };
  const cull = farCull([hero, ...courts, ...halls, ...towers, P.fabric, P.roofRooms, P.lantern, P.minaret]);
  const C = { sunDay: new Color('#fff1dc'), moon: new Color('#8ea6d6'), skyDay: new Color('#c6d2e2'), gDay: new Color('#cdc2ac'), skyNight: new Color('#5d6478'), gNight: new Color('#5a4630'), hazeDay: new Color('#d3dde8'), hazeNight: new Color('#121a2a'), haze: new Color() };
  if (DEBUG) { window.__irs = { look: (a) => { look = a; }, scene, P, T, sun, eye, K, courts, halls, info: renderer.info, buildMs: Math.round(performance.now() - t0) }; console.log('imam-reza-shrine build', window.__irs.buildMs, 'ms', JSON.stringify(T)); }
  return {
    camera: { pos: new Vector3(...VIEW.pos), look: new Vector3(...VIEW.look), fov: VIEW.fov },
    sky: { heading: NORTH, lim: 3, bortle: 4, rooms: ROOMS },
    flock: { yMin: -60, yMax: -50, zMin: -70, zMax: -20 },   // the shared flock out of sight: the shrine's own pigeons fly here
    update(t, dt, cam) {
      if (look) { cam.position.set(look[0], look[1], look[2]); cam.lookAt(look[3], look[4], look[5]); if (look[6] && cam.fov !== look[6]) { cam.fov = look[6]; cam.updateProjectionMatrix(); } eye.copy(cam.position); }
      else if (cam.aspect < 1 && !cam.userData.visitor) { cam.position.x += 6; cam.position.z += 9; cam.lookAt(-4.5, 17, 0); if (cam.fov !== 80) { cam.fov = 80; cam.updateProjectionMatrix(); } }
      // what is drawn: from the ground, the court the eye is in and its neighbours; from the air, all outsides, no insides
      const up = eye.y > 13, high = eye.y > 40, inEn = dist(COURTS[0].rect, eye) < 1; hero.visible = up || dist(COURTS[0].rect, eye) < 45; for (const k of ['visitors', 'pigeons', 'sillPlants', 'carpets', 'tombWindow']) P[k].visible = !high; P.floor.userData.mirror = inEn && eye.y < 12;
      courts.forEach((o, i) => { o.visible = up || dist(COURTS[i].rect, eye) < (inEn ? 1 : 42); });
      halls.forEach((o, i) => { const d = dist(HALLS[i].rect, eye), near = (d < 14 && eye.y < 14) || through(i, eye), shell = d < 42 && eye.y < 14 && dist(HULL, eye) < 14; for (const c of o.children) c.visible = near || (shell && c.isGroup) || (up && c === o.userData.top); const over = eye.y > 22; if (o.userData.over !== over && o.userData.top) { o.userData.over = over; for (const c of o.userData.top.children) c.visible = !over || ROOFS.has(c.material); } });   // from above only the roofs' skins, not the ceilings under them
      // inside a hall, away from its doors to the open, nothing of the outside is drawn but the courts next door
      const indoors = eye.y < 12 && HALLS.some((h) => dist(h.rect, eye) === 0); if (indoors) { nearLamps(eye); hero.visible = dist(COURTS[0].rect, eye) < 16; courts.forEach((o, i) => { o.visible = dist(COURTS[i].rect, eye) < 16; }); }
      for (const o of [P.goldDome, P.minaret, P.lantern, P.roofRooms, P.domes, P.fabric.userData.city, ...towers]) o.visible = !indoors;
      if (scene.fog) scene.fog.density = MathUtils.lerp(0.0011, 0.0007, MathUtils.clamp((eye.y - 15) / 60, 0, 1));
      if (eye.y < 6 && COURTS.slice(0, 5).some((c) => dist(c.rect, eye) === 0)) P.fabric.userData.city.visible = false;   // walls hide it there
      const nr = MathUtils.clamp(eye.y * 0.03, 0.12, 4); if (Math.abs(camera.near - nr) > 0.02) { camera.near = nr; camera.updateProjectionMatrix(); }
      P.zarih.visible = dist(HALLS[0].rect, eye) < 30 && eye.y < 14;
      cull(eye, high);
      hooks.update(t, dt, cam);
      const gx = Math.round(eye.x / 30) * 30, gz = Math.round((eye.z - 20) / 30) * 30;
      if (indoors !== wasIn || gx !== mid.x || gz !== mid.z || (eye.y > 40) !== (half > 200)) { wasIn = indoors; mid.set(gx, 8, gz); half = eye.y > 40 ? 260 : 72; light.fit(area()); }
    },
    applyColors(col, n, sky) {
      const lamp = K.S.setNight(n, sky) ?? K.U.uLamp.value, k = K.U.uLamp.value; void lamp; hooks.applyColors(col, n, sky); K.S.dress(root, n); K.night(k); lightStrings.setNight(k); roofLamps.setNight(k); fountain.setNight(k);
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.4 * (1 - n)).lerp(C.hazeNight, 0.7 * n); scene.fog.color.copy(C.haze);
      sun.color.copy(C.sunDay).lerp(C.moon, n); light.follow(sky, n); sun.intensity = MathUtils.lerp(3.2, 0.3, n) * light.k;
      lights.hemi.color.copy(C.skyDay).lerp(C.skyNight, k); lights.hemi.groundColor.copy(C.gDay).lerp(C.gNight, k); lights.hemi.intensity = MathUtils.lerp(1.55, 0.55, k) * light.open; lights.back.intensity = 0; lights.key.intensity = 0;
    },
    explore: {
      cell: matchMedia('(pointer: coarse)').matches ? 0.4 : 0.25, bounds: BOUNDS,
      // the grid reads only what is shown: show every court and hall while it does (update() hides them again next frame; showsAll: not drawn so in between)
      showsAll: true,
      ground: () => showAll() && [base, P.floor, ...courts.map((o) => o.userData.ground), ...halls.map((o) => o.userData.ground), P.fabric.userData.ground],
      solids: () => showAll() && [P.arcades, P.portal, P.iwan, P.saqqakhaneh, P.zarih, ...courts.flatMap((o) => o.userData.solids), ...halls.flatMap((o) => o.userData.solids), ...P.fabric.userData.solids].filter(Boolean),
      posts: [...courts.flatMap((o) => o.userData.posts), ...halls.flatMap((o) => o.userData.posts || []), ...P.fabric.userData.posts],
      eye: 1.6, step: 0.5, head: 2.0, fly: { maxY: 180, up: 25 }, debug: DEBUG,
    },
  };
}
export default { id: 'imam-reza-shrine', label: { province: 'خراسان رضوی', city: 'مشهد', place: 'حرم امام رضا (ع)' }, build, sitemap: () => import('./imam-reza-shrine/sitemap.js') };
