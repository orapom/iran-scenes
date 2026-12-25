// The shrine of Sayyid Ala al-Din Husayn in Shiraz (the Astaneh): the shrine with its tall glazed-brick dome and two
// tiled minarets, the great halls behind it, the court, the mosque and the clock tower, at true scale from solved
// photographs and OpenStreetMap. It opens on the classic view from the square, dead on to the front (photos bl07, nd22,
// court2007); from there one can walk or fly round it, and go in through the great iwan's gold doors to the mirrored tomb
// chamber, its corner rooms and the prayer halls, along the tiled porticos, up to the galleries and the roof, into the mosque, the library and the seminary's garden. What is not known is left plain. This file only assembles ./alaeddin-hossein-shrine/parts.js; the plan is in PLAN.md there.
import { BoxGeometry, BufferGeometry, Color, DirectionalLight, DoubleSide, Float32BufferAttribute, FogExp2, Group, MathUtils, Mesh, MeshBasicMaterial, PCFShadowMap, PlaneGeometry, PointLight, Vector3 } from 'three';
import { partsQuery, resolveParts, buildParts, checkParts, stage, partsPanel } from '../parts.js';
import { LATER, PARTS } from './alaeddin-hossein-shrine/parts.js';
import { inside } from './alaeddin-hossein-shrine/inside.js';
import { shared, SUN_DIR } from './alaeddin-hossein-shrine/context.js';
import { skipDark } from './alaeddin-hossein-shrine/light-skip.js';
import { LOG as WARM, steps } from './alaeddin-hossein-shrine/warm.js';
import { LOG, lean } from './alaeddin-hossein-shrine/lean.js';
import { boxes, culler, named } from './alaeddin-hossein-shrine/cull.js';
import { changed, emptyOut, hooksOf, stiller } from './alaeddin-hossein-shrine/idle.js';
import { barkOf } from './bagh-e-nazar/barks.js';
import { atlas } from './bagh-e-nazar/foliage/atlas.js';
import { NORTH, VIEW, inHall } from './alaeddin-hossein-shrine/plan.js';

function* build(ctx) {   // (a pause after each sheet and part: the engine opens the scene in slices)
  const t0 = performance.now(), { scene, renderer, camera, lights } = ctx, q = new URLSearchParams(location.search), DEBUG = q.get('debug') === '1';
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.00022); camera.near = 0.15; camera.far = 9000;
  const PQ = partsQuery(q), sel = PQ.ids ? resolveParts(PARTS, PQ.ids, PQ.solo) : null, ALONE = !!(sel && sel.main.length);
  if (DEBUG) { const bad = checkParts(PARTS); if (bad.length) console.warn('alaeddin-hossein-shrine parts:', bad); }
  const C = shared(ctx), root = new Group(); root.name = 'alaeddin-hossein-shrine'; scene.add(root);
  // the inside is built a moment after the first frames (or at once when one looks or walks in), so the opening view is quick
  // and the first step inside does not stall (built only on entry, it stopped the page for 4-10 s)
  const first = PARTS.map((p) => p.meta.id).filter((id) => !LATER.includes(id)), B = { out: {}, times: {} }, P = B.out, sheets = { S: C.M, I: () => inside(ctx).M }; yield;
  yield* steps(ALONE ? sel.want : first, sheets, (id) => { const L = buildParts(PARTS, { ctx }, [id]); Object.assign(P, L.out); Object.assign(B.times, L.times); }); const calm = stiller(); for (const o of Object.values(P)) { root.add(o); calm.keep(o); } skipDark(root); lean(root);
  let hooks = hooksOf(root), done = false; const moved = changed(), empty = emptyOut(), night = (col, n, sky) => { C.S.setNight(n, sky); hooks.applyColors(col, n, sky); C.S.dress(root, n); C.setLamps(C.U.uLamp.value); if (done || ALONE) inside(ctx).light(C.U.uLamp.value); };
  if (ALONE) {
    const metas = sel.main.map((id) => PARTS.find((p) => p.meta.id === id).meta), st = stage(ctx, { metas, groundY: -0.05, view: [0.5, 0.25], night: (col, n) => night(col, n) });
    partsPanel(PARTS, { shown: sel.main, solo: PQ.solo, canvas: renderer.domElement }); if (DEBUG) window.__parts = { times: B.times, built: P, stage: st, scene, renderer };
    return { camera: st.camera, flock: { yMin: -60, yMax: -50, zMin: -70, zMax: -20 }, update(t, dt, cam) { hooks.update(t, dt, cam); st.update(t, dt, cam); }, applyColors: st.applyColors };
  }
  // the leaf and bark pictures of the trees are drawn when the trees come; but the loading page holds back every draw between the build and the first frame: who starts elsewhere than in the set view needs all parts at once, so then they are made now
  if (q.has('cam') || q.has('explore')) { atlas(renderer); for (const k of ['broadleaf', 'pine']) barkOf(renderer, k); }
  // sun or moon, its shadow over the shrine and the court, drawn again only when the sky moves it
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const sun = new DirectionalLight(0xffffff, 3), mid = new Vector3(0, 6, 12), last = new Vector3(), aim = new Vector3(), sc = sun.shadow.camera; sun.position.copy(mid).addScaledVector(SUN_DIR, 220); sun.target.position.copy(mid); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(C.phone ? 2048 : 4096); sc.left = -58; sc.right = 58; sc.top = 58; sc.bottom = -58; sc.near = 40; sc.far = 900; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.045; scene.add(sun, sun.target);
  // plain sheets that only cast shadow stand inside the walls of the tomb and the halls, so the sun lights the porticos and no further
  const dark = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide }); for (const [x0, x1, z0, z1] of [[-9.25, 9.25, -9, 5.75], [-9.25, 9.25, 5.75, 7.7], [-25.3, 24.9, -82, -8.9], [-25.3, 16.4, -87.6, -82]]) { const lid = new Mesh(z1 === 7.7 ? new PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate(0, 11.8, (z0 + z1) / 2) : new BoxGeometry(x1 - x0, 11.8, z1 - z0).translate((x0 + x1) / 2, 5.9, (z0 + z1) / 2), dark); lid.name = 'sun-lid'; lid.castShadow = true; lid.userData.noCollide = true; scene.add(lid); }
  const cam0 = q.get('cam')?.split(',').map(Number);   // ?cam=x,y,z,lx,ly,lz[,fov]: a debug view of any spot
  // by night the lamps of the front light the paving before it, the masts the square
  const lamps = [[0, 4.6, 20, 20, '#eef2ff', 44], [-26, 8, 46, 30, '#fff0d4', 46], [16, 8, 46, 26, '#fff0d4', 46], [24, 8, 0, 26, '#ffe2b0', 46]].map(([x, y, z, k, c, d]) => { const l = new PointLight(c, 0, d, 1.4); l.position.set(x, y, z); l.userData.k = k; l.userData.home = [x, y, z, k, c, d]; scene.add(l); return l; });
  // the same four lamps serve where one walks: in the east court its own masts and the cold lamps on the tent's pole (dh-tent-8), in the street its lamps
  const COURT2 = [[57.4, 4.7, -22.4, 46, '#c4dcff', 26], [32.6, 9, -21, 40, '#ffae5e', 46], [47.4, 8.6, 2.4, 36, '#ffae5e', 44], [38, 9, -47.6, 38, '#ffb56c', 46]], COURT3 = [[46, 4.2, -52, 26, '#ffc88c', 26], [40.6, 9, -86, 44, '#ffb56c', 48], [38, 9, -47.6, 40, '#ffb56c', 46], [32.6, 9, -21, 28, '#ffae5e', 44]]; let lampAt = 0, dim = 1;
  const place = (dt) => { const e = eye, w = e.x > 27 && e.x < 64 && e.z < 19 && e.y < 24 ? (e.z < -52 ? 2 : 1) : 0; if (w !== lampAt) { dim = cam0 ? 0 : Math.max(0, dim - dt * 3); if (dim <= 0) { lampAt = w; lamps.forEach((l, i) => { const [x, y, z, k, c, d] = w ? [COURT2, COURT3][w - 1][i] : l.userData.home; l.position.set(x, y, z); l.color.set(c); l.distance = d; l.userData.k = k; }); if (cam0) dim = 1; } } else dim = Math.min(1, dim + dt * 3); const u = C.U.uLamp.value; for (const l of lamps) l.intensity = l.userData.k * u * dim * (1 - 0.9 * indoor); };
  lights.back.visible = lights.key.visible = false;   // never lit here: a dark light still costs every pixel
  const base = new Mesh(new PlaneGeometry(320, 280).rotateX(-Math.PI / 2).translate(20, -0.12, 0), new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); base.name = 'grid-base'; scene.add(base);   // for the walking grid only
  const floors = [base, ...Object.values(P).flatMap((o) => o.userData.floors || [])], H = { sun: new Color('#fff5e8'), moon: new Color('#8ea6d6'), sky: new Color('#c3d2e6'), ground: new Color('#cbb79a'), skyN: new Color('#5d6684'), groundN: new Color('#4a4034'), haze: new Color('#d8d4cc') }, haze = new Color();
  // the inside is drawn only for an eye near enough to see it; the real eye is read from a speck drawn every frame (explore mode moves the camera after update)
  const eye = new Vector3(...VIEW.pos), gaze = new Vector3(), speck = new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(new Float32Array(9), 3)), new MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  speck.frustumCulled = false; speck.userData.noCollide = true; speck.onBeforeRender = (r, s, c) => { if (c.isPerspectiveCamera) { eye.setFromMatrixPosition(c.matrixWorld); c.getWorldDirection(gaze); } }; scene.add(speck); if (P.visitors) P.visitors.userData.eye = eye;
  const AROUND = ['arcade', 'shops', 'court-things', 'streets', 'traffic', 'east-court', 'east-yard', 'car-parks', 'back-grounds', 'yard-trees']; const POSTS = []; let frames = 0; const more = (id) => { const L = buildParts(PARTS, { ctx }, [id]); Object.assign(P, L.out); Object.assign(B.times, L.times); for (const o of Object.values(L.out)) { o.visible = false; root.add(o); calm.keep(o); skipDark(o); lean(o); floors.push(...(o.userData.floors || [])); } };
  // in small steps (warm.js), some milliseconds a frame, so the page never stands still; who goes in meanwhile waits for them with the view going on (`arriving`)
  const work = steps(LATER, sheets, more), all = (ms) => { const t = performance.now(); do if (work.next().done) return true; while (performance.now() - t < ms); return false; }; let come; const arrived = new Promise((f) => { come = f; });
  const ensure = () => { if (done) return; all(Infinity); done = true; come(); cull.ready(); POSTS.push(...P.traffic.userData.posts, ...P['yard-trees'].userData.posts); P.traffic.userData.eye = P.pilgrims.userData.eye = P.seminary.userData.garden.userData.eye = eye; shade(); hooks = hooksOf(root); delete root.userData.shrineMats; renderer.shadowMap.needsUpdate = true; if (last_) night(...last_); };
  // a phone's tall opening view is taken from outside the street gate, which would hide the shrine: there it is left out, until one walks
  let tall = false; const walking = () => !tall || eye.distanceTo(PHONE) > 3, PHONE = new Vector3(-2, 3.2, 90);
  let last_ = null, indoor = 0, room = 0, yard = 0, gal = 0; const cull = culler(P), reveal = () => { ensure(); cull.all(); for (const o of Object.values(P)) { o.visible = true; for (const c of o.children) c.visible = true; } };   // the walking grid reads only what is visible; show() hides again on the next frame
  // the shadow map covers 116 m: it stands over the front court, and follows the eye in 24 m steps when that leaves it
  // from the air it reaches 150 m to each side and lies ahead of the eye, so the houses and the street trees keep their shadows
  let wide = false; const shade = () => P['yard-trees']?.userData.shadows(mid.x, mid.z, wide ? 150 : 58), follow = () => { const e = eye, high = done && e.y > 26, far = high || (done && (e.x > 34 || e.z < -34 || e.x < -46 || e.z > 84)), g = high ? Math.min(110, e.y * Math.hypot(gaze.x, gaze.z) / Math.max(0.2, -gaze.y)) / (Math.hypot(gaze.x, gaze.z) || 1) : 0, X = far ? Math.round((e.x + gaze.x * g) / 24) * 24 : 0, Z = far ? Math.round((e.z - 8 + gaze.z * g) / 24) * 24 : 12; if (X === mid.x && Z === mid.z && high === wide) return; if (high !== wide) { wide = high; const k = high ? 150 : 58; sc.left = sc.bottom = -k; sc.right = sc.top = k; sun.shadow.normalBias = high ? 0.11 : 0.045; sc.updateProjectionMatrix(); } mid.set(X, 6, Z); sun.position.copy(mid).addScaledVector(last.lengthSq() ? last : SUN_DIR, 220); sun.target.position.copy(mid); sun.target.updateMatrixWorld(); shade(); renderer.shadowMap.needsUpdate = true; };
  const show = () => { follow(); const e = eye, y = e.y < 12.6, tomb = y && Math.abs(e.x) < 9.1 && e.z < (Math.abs(e.x) < 2.9 ? 5.9 : 5.4) && e.z > -9, hall = y && inHall(e.x, e.z, -0.1), alley = y && Math.abs(e.x) < 13.2 && e.z < 11.4 && e.z > -9, near = Math.abs(e.x) < 40 && e.z < 40 && e.z > -40 && e.y < 22;
    indoor = tomb || hall ? 1 : alley ? 0.6 : 0; gal = e.y > 6.3 && e.y < 10 && Math.abs(e.x) < 10.6 && e.z > 7.6 && e.z < 12.4 ? 1 : 0; const deep = tomb || hall || alley || (y && Math.abs(e.x) < 9 && e.z < 30 && e.z > 0); if (!done) return;
    P.porticos.visible = near && !(hall && Math.abs(e.x) > 16); for (const k of ['tomb', 'zarih', 'furnish']) P[k].visible = deep; for (const k of ['inner-dome', 'crystal']) P[k].visible = deep; P['south-hall'].visible = hall; P['pier-hall'].visible = P.nave.visible = (tomb || hall || alley) && e.z > -58; P.pilgrims.visible = deep;
    const out = !(tomb || hall); for (const k of ['city', 'square', 'palms', 'roofline', 'minarets', 'pigeons', 'visitors', 'buildings', 'dome', 'sides', 'side-iwans', 'hall']) P[k].visible = out; P.gate.visible = out && !(tall && !walking()); P.front.visible = P.kilim.visible = out || e.z > -4;
    for (const k of AROUND) P[k].visible = out; // the set view sees none of these, on the widest screens either (measured part by part)
    P.observatory.visible = P['roof-plant'].visible = out && !(e.z > 14 && e.y < 9); P.rooms.visible = P.library.visible = true; P.stairs.visible = Math.abs(e.x) < 14 && e.z > 3 && e.z < 40 && e.y < 24; P.seminary.visible = out; const by = (o, r) => { const b = o.userData.box; o.visible = !!b && e.x > b[0] - r && e.x < b[1] + r && e.y < b[3] + 6 && e.z > b[4] - r && e.z < b[5] + r; }; for (const o of P.rooms.children) { by(o, o.name === 'north-hall' ? (e.z < -38 ? 20 : 0) : 22); if (o.name !== 'north-hall' && !out) o.visible = false; } for (const o of P.library.children) if (o.userData.box) by(o, 24);
    { const set = Math.abs(e.x + 4.2) < 1.4 && e.z > 76 && e.z < 78 && gaze.z < -0.97; if (set) for (const k of ['traffic', 'back-grounds', 'east-court', 'car-parks', 'yard-trees', 'streets', 'city', 'seminary', 'kilim']) P[k].visible = false; for (const g of P.visitors.userData.away) g.visible = !set; } };
  // what cannot be seen from here, this way, is left out: settled with the eye of the very picture being drawn, so nothing comes a frame late
  const at = new Vector3(), way = new Vector3(); scene.onBeforeRender = (r, s, c, target) => { if (target || !c.isPerspectiveCamera) return; const whole = renderer.shadowMap.needsUpdate; empty(P, whole); if (q.has('allseen')) return; at.setFromMatrixPosition(c.matrixWorld); c.getWorldDirection(way); cull.see(at, whole, way, c, tall); };
  const ms = Math.round(performance.now() - t0); if (DEBUG) { window.__alaeddin = { lean: LOG, warm: WARM, scene, P, times: B.times, ms, sun, C, cull, named, boxes, camera, rule: (e, t) => { eye.copy(e); if (t !== undefined) tall = !!t; show(); }, info: renderer.info, renderer, get mats() { return inside(ctx).M; }, probe: () => import('./alaeddin-hossein-shrine/room-probe.js') }; console.log('alaeddin-hossein-shrine build', ms, 'ms', JSON.stringify(B.times)); }
  // away from the front court the eye opens to the shade: there one looks at sides the sun does not reach (daylight pictures of the court and the town: v-v7203t2-155, v-vwb408k-105.2)
  const open = () => { const e = eye; return done && !indoor && (e.y > 18 || (e.x > 20 && e.z < 34) || (e.z < -10 && e.x > -36)) ? 1 : 0; }, hemi = () => { const k = C.U.uLamp.value; lights.hemi.intensity = MathUtils.lerp(1.05 + 0.95 * yard, 0.42, k) * (1 - 0.62 * room); };
  return {
    camera: { pos: new Vector3(...VIEW.pos), look: new Vector3(...VIEW.look), fov: VIEW.fov },
    sky: { heading: NORTH, lim: 3.4, clouds: 'cirrus' }, flock: { yMin: 30, yMax: 44, zMin: -60, zMax: -20 },
    update(t, dt, cam) {
      if (cam0) { cam.position.set(cam0[0], cam0[1], cam0[2]); cam.lookAt(cam0[3], cam0[4], cam0[5]); if (cam0[6] && cam.fov !== cam0[6]) { cam.fov = cam0[6]; cam.updateProjectionMatrix(); } }
      tall = !cam0 && cam.aspect < 0.8 && !cam.userData.visitor; if (!cam0 && tall) { const d = [cam.position.x - VIEW.pos[0], cam.position.y - VIEW.pos[1], cam.position.z - VIEW.pos[2]]; cam.position.set(-2 + d[0], 3.2 + d[1], 90 + d[2]); cam.lookAt(-0.3, 13.4, 0); }   // a phone's tall frame: from the far side of the square, so that both minarets stand in it
      if (!done && (cam0 || (++frames > 8 && frames % 2 === 0 && all(6)))) ensure(); if (cam0) { eye.copy(cam.position); cam.getWorldDirection(gaze); } show(); room = cam0 ? indoor : room + (indoor - room) * Math.min(1, dt * 2.5); { const o = open(), y0 = yard; yard = cam0 ? o : yard + (o - yard) * Math.min(1, dt * 1.6); if (y0 !== yard) hemi(); }
      { const u = C.uGal.value; u.x = cam0 ? gal : u.x + (gal - u.x) * Math.min(1, dt * 3); }
      calm.next(); if (done) place(dt); hooks.update(t, dt, cam);
    },
    applyColors(col, n, sky) {
      last_ = [col, n, sky];
      if (sky?.sunDir) {   // the front looks away from the drawn sun (which the sky eases into the frame): the light keeps that sun's side and height, but falls on the front, as the true sun does here from morning to evening
        const d = n < 0.5 ? sky.sunDir : sky.moonDir; aim.set(MathUtils.clamp(d.x * 1.3, -0.75, 0.75), Math.max(0.3, d.y), 0.62).normalize(); if (aim.distanceTo(last) > 0.004) { last.copy(aim); sun.position.copy(mid).addScaledVector(aim, 220); renderer.shadowMap.needsUpdate = true; } }
      if (moved(col, n, sky, C.count + (done ? inside(ctx).count : 0))) night(col, n, sky); const k = C.U.uLamp.value; haze.copy(col.sky3).lerp(H.haze, 0.35 * (1 - n)); scene.fog.color.copy(haze);
      sun.color.copy(H.sun).lerp(H.moon, n); sun.intensity = MathUtils.lerp(3.35, 0.28, n); lights.hemi.color.copy(H.sky).lerp(H.skyN, k); lights.hemi.groundColor.copy(H.ground).lerp(H.groundN, k); hemi();
      for (const l of lamps) l.intensity = l.userData.k * k * dim * (1 - 0.9 * indoor);
    },
    explore: {
      arriving: () => (done ? null : arrived), arriveMax: 180,
      bounds: [[-64, 37], [-52, 41], [-31, 82], [-35, 100], [-57, 122], [-57, 136], [-24, 131.6], [0, 120], [25, 119.3], [56, 122], [73, 124.4], [105, 130.8], [150, 139.6], [150, 121], [105, 112], [92, 109], [64, 101], [65.6, 40], [106, 34.6], [120.6, 22], [121, -86], [88, -108], [87, -134], [74, -134], [73, -104], [36, -119], [-52, -128], [-56, -60], [-54, -26], [-64, -26]],
      ground: () => { reveal(); return floors; }, solids: () => [reveal(), P.front, P.sides, P['side-iwans'], P.hall, P.minarets, P.buildings, P.court.children[1], P.square, P.gate, P.palms, P.porticos, P.tomb, P.zarih, P.furnish, P['south-hall'], P['pier-hall'], P.nave, P.stairs?.userData.walls, ...AROUND.flatMap((k) => P[k]?.userData.walls || []), ...(P.seminary?.userData.walls || []), ...(P.rooms?.userData.walls || []), ...(P.library?.userData.walls || [])].filter(Boolean),
      // the galleries behind the front's upper arches, and the roof; the stairs belong to both floors they join
      levels: [{ id: 'u', bounds: [[-11, 13], [11, 13], [11, 5], [-11, 5]], ground: () => { reveal(); return [...P.front.userData.upper, ...P.stairs.userData.upper]; }, solids: () => [reveal(), P.front, P.stairs.userData.walls].filter(Boolean) },
        { id: 'r', bounds: [[-13.2, 11.2], [13.2, 11.2], [13.2, -8.6], [24.4, -8.6], [24.4, -82.5], [16.5, -88], [-25, -87.2], [-25, -8.6], [-13.2, -8.6]], ground: () => { reveal(); return [...P.hall.userData.roof, ...P.stairs.userData.roof, P.observatory?.userData.floor].filter(Boolean); }, solids: () => [reveal(), P.dome, P.hall, P.roofline, ...(P.observatory?.userData.walls || []), P['roof-plant'], P.stairs.userData.walls].filter(Boolean) }],
      posts: POSTS, eye: 1.6, step: 0.5, head: 2.0, fly: { maxY: 75, up: 18 }, debug: DEBUG,
    },
  };
}
export default {
  id: 'alaeddin-hossein-shrine', label: { province: 'فارس', city: 'شیراز', place: 'امامزاده سید علاءالدین حسین (ع)' }, build,
  sitemap: () => import('./alaeddin-hossein-shrine/sitemap.js'),
};
