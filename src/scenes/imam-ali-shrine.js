// The shrine of Imam Ali, Najaf (Sahn al-Haydari): the whole courtyard and the shrine in it, inside and out, at true
// scale. It opens on the classic raised view from the clock tower's side, dead on to the gold iwan between its two gold
// minarets with the gold dome behind (photo a08); from there one can walk or fly through the courtyard, up to the
// platform, through the iwan, round the riwaqs and into the tomb chamber. Visitors are small and modest; no holy person
// is shown, and no inscription is written that is not confirmed (written are Quran 62:9-10 on the minarets, two
// lines on the clock tower, 67:28-30 over one gallery and the verses of the tomb chamber and the zarih, see NOTES.md; plain scrolls stand in the others).
// This file only assembles the parts of ./imam-ali-shrine/parts.js; the plan and its sources are in PLAN.md there.
import { BoxGeometry, Color, DirectionalLight, DoubleSide, FogExp2, Group, MathUtils, Mesh, BufferGeometry, Float32BufferAttribute, MeshBasicMaterial, PCFShadowMap, PlaneGeometry, Vector3 } from 'three';
import { partsQuery, resolveParts, partSteps, checkParts, stage, partsPanel } from '../parts.js';
import { partHooks } from '../lib/part.js';
import { PARTS } from './imam-ali-shrine/parts.js';
import { shared, SUN_DIR } from './imam-ali-shrine/context.js';
import { COURT, BLOCK, TURN, VIEW, ARC_D, RAWDA, RIWAQ } from './imam-ali-shrine/plan.js';
import { ENTRIES } from './imam-ali-shrine/entries.js';
import { sunLight } from '../lib/sun-light.js';

function* build(ctx) {   // stops at each yield: the page goes on while the shrine is made
  const t0 = performance.now(), { scene, renderer, camera, lights } = ctx, q = new URLSearchParams(location.search), DEBUG = q.get('debug') === '1';
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0016);
  camera.near = 0.1; camera.far = 4000;
  const PQ = partsQuery(q), sel = PQ.ids ? resolveParts(PARTS, PQ.ids, PQ.solo) : null, ALONE = !!(sel && sel.main.length);
  if (DEBUG) { const bad = checkParts(PARTS); if (bad.length) console.warn('imam-ali-shrine parts:', bad); }
  const C = shared(ctx), root = new Group(); root.name = 'imam-ali-shrine'; scene.add(root);
  // the insides are built a moment after the first frames (or at once when one looks or walks in), so the opening view is quick
  const LATER = ['north-halls', 'mosque-in', 'riwaq', 'rawda', 'zarih'], first = PARTS.map((p) => p.meta.id).filter((id) => !LATER.includes(id));
  yield; const B = yield* partSteps(PARTS, { ctx }, ALONE ? sel.want : first), P = B.out; for (const o of Object.values(P)) root.add(o);
  const hooks = partHooks(root), H = { sunDay: new Color('#fff1dc'), moon: new Color('#8ea6d6'), skyDay: new Color('#c6d2e2'), gDay: new Color('#cdbf9f'), skyNight: new Color('#8a806c'), gNight: new Color('#5a4630'), hazeDay: new Color('#dcd6c8'), hazeNight: new Color('#10141f') };
  // the roof slabs of the gold front end in the very plane of its sheets, and the two flicker there at night: draw them in a little
  P.front?.traverse((o) => { if (o.isMesh && o.material === C.M.roof) { o.position.z = -0.03; o.scale.x = 0.997; } });
  const night = (col, n, sky) => { C.S.setNight(n, sky); hooks.applyColors(col, n, sky); C.S.dress(root, n); };

  if (ALONE) {
    const metas = sel.main.map((id) => PARTS.find((p) => p.meta.id === id).meta), st = stage(ctx, { metas, groundY: -0.05, view: [1.2, 0.3], night: (col, n) => night(col, n) });
    partsPanel(PARTS, { shown: sel.main, solo: PQ.solo, canvas: renderer.domElement });
    if (DEBUG) window.__parts = { times: B.times, built: P, stage: st, scene, renderer };
    return { camera: st.camera, flock: { yMin: -60, yMax: -50, zMin: -70, zMax: -20 }, update(t, dt, cam) { hooks.update(t, dt, cam); st.update(t, dt, cam); }, applyColors: st.applyColors };
  }

  // the sun (or moon) with shadows over the courtyard, drawn again only when the sky moves it
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const sun = new DirectionalLight(0xffffff, 3);
  const phone = Math.min(innerWidth, innerHeight) < 600; sun.shadow.mapSize.setScalar(phone ? 2048 : 4096);
  sun.shadow.normalBias = 0.05; const light = sunLight(ctx, sun, { north: 360 - TURN * 180 / Math.PI, box: [[-56, -1, -64], [72, 38, 64]], dir: SUN_DIR, bias: 0.3 });   // the real sun, by night the moon (src/lib/sun-light.js)
  scene.add(sun, sun.target);

  // the inside is drawn only when the eye is near enough to see it: read the real eye (explore mode moves the camera
  // after update) from a speck that is drawn every frame, one frame late
  const inside = [...(P.visitors?.userData.inside || [])], eye = new Vector3(...VIEW.pos); if (P.visitors) P.visitors.userData.eye = eye;
  const speck = new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(new Float32Array(9), 3)), new MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  speck.frustumCulled = false; speck.userData.noCollide = true; speck.onBeforeRender = (r, s, c) => { if (c.isPerspectiveCamera) eye.setFromMatrixPosition(c.matrixWorld); }; scene.add(speck);
  const COURTS = ['arcades', 'gates', 'clock', 'lamps', 'umbrellas', 'furniture'];
  let adapt = -1, done = false, frames = 0; const mosqueIn = [], fine = [];   // fine: the riwaqs' cornices, shafts and chandeliers, too small to see from across the court
  const late = partSteps(PARTS, { ctx }, LATER), ensure = (all = true) => { if (done) return; let q; do q = late.next(); while (all && !q.done); if (!q.done) return; done = true; const L = q.value; Object.assign(P, L.out); Object.assign(B.times, L.times); for (const o of Object.values(L.out)) { root.add(o); floors.push(...(o.userData.floors || [])); } inside.push(P.riwaq, P.rawda, P.zarih); fine.push(...(P.riwaq?.userData.fine || [])); mosqueIn.push(...(P['mosque-in'] ? [P['mosque-in']] : [])); adapt = -1; renderer.shadowMap.needsUpdate = true; };
  const indoors = () => { const e = eye, B = BLOCK; if (e.y > 11) return 0; if (e.x > B.x0 && e.x < 17.6 && Math.abs(e.z) < 19.5) return 1; if (e.x < B.x0 && e.x > -44.2 && Math.abs(e.z) < 20) return 1; if (e.z < COURT.z0 - 3 && e.z > -68) return 1; if (e.y < 4.4 && e.x > 17.8 && e.x < 30.2 && Math.abs(e.z) > 15.4 && Math.abs(e.z) < 20.5) return 1; if (e.x > COURT.x1 + 2.8 || e.x < COURT.x0 - 2.8 || e.z > COURT.z1 + 2.8) return e.x < COURT.x1 + 8 && e.z < COURT.z1 + 8 ? 1 : 0; return e.x > 17.6 && e.x < 20 && Math.abs(e.z) < 2 ? 0.5 : 0; };
  const near = () => { const e = eye, B = BLOCK; return e.x > B.x0 - 1 && e.x < 58 && Math.abs(e.z) < 34 && e.y < 26; }, deep = () => eye.x < 34 && Math.abs(eye.z) < 30 && eye.y < 14;   // deep: near enough to see past the riwaq
  // can the eye look out (or in) through the doorways in a row? walls: [distance along the axis, half width, centres]; each
  // opening leaves a fan of directions, and only where the fans of all walls between eye and far side overlap is there a view
  const fan = (a, o, walls, sign = 1) => {
    let list = [[-1e9, 1e9]];
    for (const [d, h, at] of walls) { const k = (d - a) * sign; if (k < 0.4) continue; const next = []; for (const c of at) { const p = (c - h - 0.3 - o) / k, q = (c + h + 0.3 - o) / k; for (const [l, m] of list) if (Math.max(l, p) < Math.min(m, q)) next.push([Math.max(l, p), Math.min(m, q)]); } list = next; }
    return list.length > 0;
  };
  const T0 = RAWDA.half + RAWDA.recess, T1 = RAWDA.outer, tomb = [[T0, 1.25, [0]], [T1, 1.25, [0]]];
  const views = (core) => { const e = eye, t = core ? tomb : []; return { door: fan(e.x, e.z, [...t, [RIWAQ.x1, 1.4, [0]]]), east: fan(e.x, e.z, [...t, [RIWAQ.x1, 1.4, [0]], [BLOCK.x1, 1.4, [0]]]), side: fan(-e.z, e.x, [...t, [-RIWAQ.z0, 1.3, ENTRIES], [-BLOCK.z0, 1.3, ENTRIES]]) || fan(e.z, e.x, [...t, [RIWAQ.z1, 1.3, ENTRIES], [BLOCK.z1, 1.3, ENTRIES]]), west: !core && fan(-e.x, e.z, [[-RIWAQ.x0, 1.25, [0]], [-BLOCK.x0, 1.25, [0]]]) }; };
  let shut = false, stale = false;   // shut: no doorway shows the courts; stale: the sun's shadows were drawn without them
  const look = q.get('alicam')?.split(',').map(Number); if (DEBUG && look) window.__set = (v) => v.forEach((x, i) => { look[i] = x; });     // ?alicam=x,y,z,lx,ly,lz[,fov]: a debug view of any spot

  if (DEBUG) { window.__ali = { scene, P, times: B.times, buildMs: Math.round(performance.now() - t0), sun, eye, C, info: renderer.info }; console.log('imam-ali-shrine build', window.__ali.buildMs, 'ms', JSON.stringify(B.times)); }
  // for the walking grid only: ground under everything (also under walls and piers), so roofs are never taken for floors
  const base = new Mesh(new PlaneGeometry(150, 170).rotateX(-Math.PI / 2).translate(12, -0.04, -8), new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); base.name = 'grid-base'; scene.add(base);
  // the rooms' own walls cast no shadow (they are many and fine): plain sheets that only cast one stand inside the tomb
  // chamber's walls and under the roof, so a low sun lights the riwaqs through their doorways and no further
  const dark = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide }), core = 2 * (RAWDA.outer - 0.6);
  for (const g of [new PlaneGeometry(BLOCK.x1 - BLOCK.x0 - 1, BLOCK.z1 - BLOCK.z0 - 1).rotateX(-Math.PI / 2).translate((BLOCK.x0 + BLOCK.x1) / 2, BLOCK.h - 0.3, 0), new BoxGeometry(core, BLOCK.h - 0.4, core).translate(0, BLOCK.h / 2 - 0.2, 0)]) { const lid = new Mesh(g, dark); lid.name = 'sun-lid'; lid.castShadow = true; lid.userData.noCollide = true; scene.add(lid); }
  const floors = [base, ...Object.values(P).flatMap((o) => o.userData.floors || []).filter(Boolean)], haze = new Color();
  return {
    camera: { pos: new Vector3(...VIEW.pos), look: new Vector3(...VIEW.look), fov: VIEW.fov },
    sky: { heading: 270 - TURN * 180 / Math.PI, lim: 3, bortle: 6 },
    flock: { yMin: -60, yMax: -50, zMin: -70, zMax: -20 },     // the shared flock out of sight: the shrine's own pigeons fly here
    update(t, dt, cam) {
      if (look) { cam.position.set(look[0], look[1], look[2]); cam.lookAt(look[3], look[4], look[5]); if (look[6] && cam.fov !== look[6]) { cam.fov = look[6]; cam.updateProjectionMatrix(); } eye.copy(cam.position); }
      else if (cam.aspect < 0.8 && !cam.userData.visitor) {   // a phone's tall frame: the raised view from the north-east corner instead (photos a07, n13), so both minarets and the dome stand in it
        const dx = cam.position.x - VIEW.pos[0], dy = cam.position.y - VIEW.pos[1], dz = cam.position.z - VIEW.pos[2];
        cam.position.set(49.5 + dx * 0.5, 20 + dy, -33 + dz); cam.lookAt(13.5, 14.5, -1);
      }
      if (!done && (look || (++frames > 6 && frames % 3 === 0))) ensure(!!look);   // one part at a time, some pictures between
      const on = near(); for (const o of inside) o.visible = on;
      { const d = on && deep(); if (P.rawda) P.rawda.visible = d; if (P.zarih) P.zarih.visible = d; if (P['north-halls']) for (const o of P['north-halls'].userData.inside) o.visible = eye.z < -20 && eye.y < 14; }
      { const r = P.riwaq?.getObjectByName('riwaq-reflection'), e = eye, inR = e.y < 9 && e.x > -17 && e.x < 20 && Math.abs(e.z) < 19, core = e.y < 11 && Math.max(Math.abs(e.x), Math.abs(e.z)) < 9; if (r) r.visible = inR && !core; for (const o of fine) o.visible = deep(); for (const g of P.visitors?.userData.outside || []) g.visible = !core; for (const k of ['city', 'canopies', 'sahn-fatimah', 'side-halls', 'gate-outer', 'block', 'pigeons', 'mosque', 'roofs']) if (P[k]) P[k].visible = !core; if (inR && e.x < 15) for (const k of ['city', 'canopies', 'sahn-fatimah', 'pigeons', 'roofs']) if (P[k]) P[k].visible = false; }   // the floor's mirror image only for one who stands on it; from the tomb chamber the courts are out of sight
      {   // well inside, what no doorway shows is not drawn: the courts, and the gold front and the dome above
        const e = eye, inR = e.y < 9 && e.x > RIWAQ.x0 && e.x < RIWAQ.x1 && e.z > RIWAQ.z0 && e.z < RIWAQ.z1, core = e.y < 11 && Math.max(Math.abs(e.x), Math.abs(e.z)) < 9, v = inR || core ? views(core) : null;
        shut = !!v && !v.east && !v.side && !v.west;
        for (const k of COURTS) if (P[k]) P[k].visible = !shut; if (shut) for (const k of ['side-halls', 'gate-outer', 'mosque', 'roofs']) if (P[k]) P[k].visible = false;
        if (inR && !core && !shut) for (const k of ['city', 'canopies', 'sahn-fatimah', 'roofs']) if (P[k]) P[k].visible = true;   // through the riwaq's doors: the shades on the arcades' roofs and, through the gates, the street
        for (const g of P.visitors?.userData.outside || []) g.visible = !shut && (!core || v.east || v.side);
        if (P.dome) P.dome.visible = !v; if (P.front) P.front.visible = !v || v.door;
        if (stale && !shut) { stale = false; renderer.shadowMap.needsUpdate = true; }
      }
      for (const o of mosqueIn) o.visible = indoors() > 0;
      { const want = Math.max(indoors(), 0.75 * C.U.uLamp.value, 0.22), k = adapt < 0 || look ? want : adapt + (want - adapt) * Math.min(1, dt * 2.5); if (Math.abs(k - adapt) > 0.004) C.adapt(adapt = k); }   // the eye grows used to the lamplight as one walks in
      hooks.update(t, dt, cam);
      if (shut && renderer.shadowMap.needsUpdate) stale = true;
    },
    applyColors(col, n, sky) {
      night(col, n, sky);
      for (const [id, k] of [['court', 0.5], ['canopies', 0.3]]) { const seen = new Set(); P[id]?.traverse((o) => { const m = o.material; if (m?.emissiveMap || (id === 'canopies' && m?.emissive)) if (!seen.has(m)) { seen.add(m); m.emissiveIntensity *= k; } }); }   // carpets and tents get only what spills from the floodlit walls (n02, a08)
      const k = C.U.uLamp.value;
      haze.copy(col.sky3).lerp(H.hazeDay, 0.4 * (1 - n)).lerp(H.hazeNight, 0.6 * n); scene.fog.color.copy(haze);
      sun.color.copy(H.sunDay).lerp(H.moon, n); light.follow(sky, n); sun.intensity = MathUtils.lerp(3.3, 0.22, n) * light.k;
      lights.hemi.color.copy(H.skyDay).lerp(H.skyNight, k); lights.hemi.groundColor.copy(H.gDay).lerp(H.gNight, k); lights.hemi.intensity = MathUtils.lerp(1.15, 0.5, k) * light.open;
      lights.back.intensity = 0; lights.key.intensity = 0;
    },
    explore: {
      // the enclosure with its northern halls and mosque, and a strip of street 9 m wide outside its walls and gates
      bounds: [[-45.5, -78], [71, -78], [71, -49.5], [COURT.x1 + ARC_D + 9, -49.5], [COURT.x1 + ARC_D + 9, COURT.z1 + ARC_D + 9], [COURT.x0 - ARC_D - 9, COURT.z1 + ARC_D + 9], [COURT.x0 - ARC_D - 9, 21.5], [-45.5, 21.5]],
      get ground() { ensure(); return floors; },
      solids: () => [ensure(), P.arcades, P.gates, P.block, P['side-halls'], P['gate-outer'], P['north-halls'], P.front, P.riwaq, P.rawda, P.zarih, P.mosque, P['mosque-in']].filter(Boolean),
      posts: [...(P.umbrellas?.userData.posts || []), ...(P.furniture?.userData.posts || [])],
      eye: 1.6, step: 0.5, head: 2.0, fly: { maxY: 60, up: 14 }, debug: DEBUG,
    },
  };
}

export default {
  id: 'imam-ali-shrine', label: { city: 'نجف', place: 'حرم امام علی (ع)' }, build,
  sitemap: () => import('./imam-ali-shrine/sitemap.js'),
};
