// The shrine of Sayyid Ala al-Din Husayn in Shiraz (the Astaneh): the shrine with its tall glazed-brick dome and two
// tiled minarets, the great halls behind it, the court, the mosque and the clock tower, at true scale from solved
// photographs and OpenStreetMap. It opens on the classic view from the square, dead on to the front (photos bl07, nd22,
// court2007); from there one can walk or fly round it. The rooms inside come in the next pass; what is not known is
// left plain. This file only assembles ./alaeddin-hossein-shrine/parts.js; the plan is in PLAN.md there.
import { Color, DirectionalLight, FogExp2, Group, MathUtils, Mesh, MeshBasicMaterial, PCFShadowMap, PlaneGeometry, PointLight, Vector3 } from 'three';
import { partsQuery, resolveParts, buildParts, checkParts, stage, partsPanel } from '../parts.js';
import { partHooks } from '../lib/part.js';
import { PARTS } from './alaeddin-hossein-shrine/parts.js';
import { shared, SUN_DIR } from './alaeddin-hossein-shrine/context.js';
import { NORTH, VIEW } from './alaeddin-hossein-shrine/plan.js';

function build(ctx) {
  const t0 = performance.now(), { scene, renderer, camera, lights } = ctx, q = new URLSearchParams(location.search), DEBUG = q.get('debug') === '1';
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.00022); camera.near = 0.15; camera.far = 9000;
  const PQ = partsQuery(q), sel = PQ.ids ? resolveParts(PARTS, PQ.ids, PQ.solo) : null, ALONE = !!(sel && sel.main.length);
  if (DEBUG) { const bad = checkParts(PARTS); if (bad.length) console.warn('alaeddin-hossein-shrine parts:', bad); }
  const C = shared(ctx), root = new Group(); root.name = 'alaeddin-hossein-shrine'; scene.add(root);
  const B = buildParts(PARTS, { ctx }, ALONE ? sel.want : null), P = B.out; for (const o of Object.values(P)) root.add(o);
  const hooks = partHooks(root), night = (col, n, sky) => { C.S.setNight(n, sky); hooks.applyColors(col, n, sky); C.S.dress(root, n); C.setLamps(C.U.uLamp.value); };
  if (ALONE) {
    const metas = sel.main.map((id) => PARTS.find((p) => p.meta.id === id).meta), st = stage(ctx, { metas, groundY: -0.05, view: [0.5, 0.25], night: (col, n) => night(col, n) });
    partsPanel(PARTS, { shown: sel.main, solo: PQ.solo, canvas: renderer.domElement }); if (DEBUG) window.__parts = { times: B.times, built: P, stage: st, scene, renderer };
    return { camera: st.camera, flock: { yMin: -60, yMax: -50, zMin: -70, zMax: -20 }, update(t, dt, cam) { hooks.update(t, dt, cam); st.update(t, dt, cam); }, applyColors: st.applyColors };
  }
  // sun or moon, its shadow over the shrine and the court, drawn again only when the sky moves it
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const sun = new DirectionalLight(0xffffff, 3), mid = new Vector3(0, 6, 12), last = new Vector3(), aim = new Vector3(), sc = sun.shadow.camera; sun.position.copy(mid).addScaledVector(SUN_DIR, 220); sun.target.position.copy(mid); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(C.phone ? 2048 : 4096); sc.left = -58; sc.right = 58; sc.top = 58; sc.bottom = -58; sc.near = 40; sc.far = 900; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.045; scene.add(sun, sun.target);
  // by night the lamps of the front light the paving before it, the masts the square
  const lamps = [[0, 5.2, 20, 46, '#eef2ff', 60], [-26, 8, 46, 30, '#fff0d4', 46], [16, 8, 46, 26, '#fff0d4', 46], [24, 8, 0, 26, '#ffe2b0', 46]].map(([x, y, z, k, c, d]) => { const l = new PointLight(c, 0, d, 1.4); l.position.set(x, y, z); l.userData.k = k; scene.add(l); return l; });
  const base = new Mesh(new PlaneGeometry(260, 260).rotateX(-Math.PI / 2).translate(0, -0.04, 0), new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); base.name = 'grid-base'; scene.add(base);   // for the walking grid only
  const floors = [base, ...Object.values(P).flatMap((o) => o.userData.floors || [])], H = { sun: new Color('#fff0da'), moon: new Color('#8ea6d6'), sky: new Color('#c3d2e6'), ground: new Color('#cbb79a'), skyN: new Color('#5d6684'), groundN: new Color('#4a4034'), haze: new Color('#d8d4cc') }, haze = new Color();
  const cam0 = q.get('cam')?.split(',').map(Number);   // ?cam=x,y,z,lx,ly,lz[,fov]: a debug view of any spot
  const ms = Math.round(performance.now() - t0); if (DEBUG) { window.__alaeddin = { scene, P, times: B.times, ms, sun, C, info: renderer.info }; console.log('alaeddin-hossein-shrine build', ms, 'ms', JSON.stringify(B.times)); }
  return {
    camera: { pos: new Vector3(...VIEW.pos), look: new Vector3(...VIEW.look), fov: VIEW.fov },
    sky: { heading: NORTH, lim: 3.4 }, flock: { yMin: 30, yMax: 44, zMin: -60, zMax: -20 },
    update(t, dt, cam) {
      if (cam0) { cam.position.set(cam0[0], cam0[1], cam0[2]); cam.lookAt(cam0[3], cam0[4], cam0[5]); if (cam0[6] && cam.fov !== cam0[6]) { cam.fov = cam0[6]; cam.updateProjectionMatrix(); } }
      else if (cam.aspect < 0.8) { const d = [cam.position.x - VIEW.pos[0], cam.position.y - VIEW.pos[1], cam.position.z - VIEW.pos[2]]; cam.position.set(-2 + d[0], 3.2 + d[1], 84 + d[2]); cam.lookAt(-0.3, 13.4, 0); }   // a phone's tall frame: from the far side of the square, so that both minarets stand in it
      hooks.update(t, dt, cam);
    },
    applyColors(col, n, sky) {
      if (sky?.sunDir) {   // the front looks away from the drawn sun (which the sky eases into the frame): the light keeps that sun's side and height, but falls on the front, as the true sun does here from morning to evening
        const d = n < 0.5 ? sky.sunDir : sky.moonDir; aim.set(MathUtils.clamp(d.x * 1.3, -0.75, 0.75), Math.max(0.3, d.y), 0.62).normalize(); if (aim.distanceTo(last) > 0.004) { last.copy(aim); sun.position.copy(mid).addScaledVector(aim, 220); renderer.shadowMap.needsUpdate = true; } }
      night(col, n, sky); const k = C.U.uLamp.value; haze.copy(col.sky3).lerp(H.haze, 0.35 * (1 - n)); scene.fog.color.copy(haze);
      sun.color.copy(H.sun).lerp(H.moon, n); sun.intensity = MathUtils.lerp(3.2, 0.28, n); lights.hemi.color.copy(H.sky).lerp(H.skyN, k); lights.hemi.groundColor.copy(H.ground).lerp(H.groundN, k); lights.hemi.intensity = MathUtils.lerp(1.05, 0.42, k); lights.back.intensity = 0; lights.key.intensity = 0;
      for (const l of lamps) l.intensity = l.userData.k * k;
    },
    explore: {
      bounds: [[-64, 37], [-34, 37], [-29, 78], [-12, 98], [40, 98], [59, 40], [59, -103], [-33.5, -103], [-33.5, 25], [-64, 25]],
      ground: floors, solids: () => [P.front, P.sides, P.hall, P.minarets, P.buildings, P.court.children[1], P.palms].filter(Boolean),
      eye: 1.6, step: 0.45, head: 2.0, fly: { maxY: 75, up: 18 }, debug: DEBUG,
    },
  };
}
export default {
  id: 'alaeddin-hossein-shrine', label: { province: 'فارس', city: 'شیراز', place: 'امامزاده سید علاءالدین حسین (ع)' }, build,
  sitemap: () => import('./alaeddin-hossein-shrine/sitemap.js'),
};
