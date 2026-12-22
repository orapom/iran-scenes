// Bayn al-Haramayn, Karbala: the plaza between the shrine of Imam Husayn (west) and the shrine of Abbas (east), at true
// scale. So far: ground, streets, the paved plaza with its palms, lamps, ribs and long roofs, both shrines' masses, fronts,
// domes and minarets, and the few surrounding buildings the map has. It opens on the plaza's middle axis looking at the Husayn
// shrine. Sizes, sources and what is assumed: ./bayn-al-haramayn/plan.js. Pilgrims and pigeons come from the shared libraries.
// Inside the Husayn shrine: three gate passages, the roofed court, the tarma, the gold iwan, the riwaqs and the
// tomb chamber with the zarih (./bayn-al-haramayn/husayn-inside/).
import { Color, DirectionalLight, FogExp2, Group, MathUtils, PCFShadowMap, Vector3 } from 'three';
import { lampsOn } from '../lib/sky.js';
import { materials } from './bayn-al-haramayn/mats.js';
import { VIEW } from './bayn-al-haramayn/plan.js';
import * as ground from './bayn-al-haramayn/ground.js';
import * as massing from './bayn-al-haramayn/massing.js';
import * as shell from './bayn-al-haramayn/shrine-shell.js';
import * as dome from './bayn-al-haramayn/dome.js';
import * as minaret from './bayn-al-haramayn/minaret.js';
import * as facade from './bayn-al-haramayn/facade.js';
import * as husaynFront from './bayn-al-haramayn/husayn-front.js';
import { platesMaterial } from './bayn-al-haramayn/plates.js';
import * as roofUnits from './bayn-al-haramayn/roof-units.js';
import * as canopy from './bayn-al-haramayn/canopy.js';
import * as rib from './bayn-al-haramayn/rib.js';
import * as lamp from './bayn-al-haramayn/lamp.js';
import * as palm from './bayn-al-haramayn/palm.js';
import * as roof from './bayn-al-haramayn/roof.js';
import * as edge from './bayn-al-haramayn/rows.js';
import * as ornament from './bayn-al-haramayn/ornament.js';
import * as people from './bayn-al-haramayn/people.js';
import * as birds from './bayn-al-haramayn/birds.js';
import * as roofWell from './bayn-al-haramayn/husayn-inside/roof-well.js';
import { inside } from './bayn-al-haramayn/husayn-inside/index.js';
import { FLY, barriers } from './bayn-al-haramayn/barriers.js';

// a phone held upright: a wider lens, but close on the gate, both minarets and the dome, which fill its width; looking level, so that the sky takes a third
const TALL = { look: [-174, -1, 39], fov: 33 };

function build(ctx) {
  const { scene, renderer, camera, lights } = ctx, DEBUG = new URLSearchParams(location.search).get('debug') === '1';
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0007); camera.near = 0.3; camera.far = 6000;
  const C = materials(ctx), plates = platesMaterial(ctx), root = new Group(), P = {}; root.name = 'bayn-al-haramayn'; scene.add(root);
  for (const [k, mod] of Object.entries({ ground, massing, shell, dome, minaret, facade, husaynFront, roofUnits, canopy, rib, lamp, palm, roof, ornament, edge, people, birds, roofWell })) root.add(P[k] = mod.build(ctx));
  const parts = Object.values(P), walls = barriers(P.massing.userData.bounds, [P.husaynFront, P.facade].flatMap((p) => p.userData.halls || [])); root.add(walls);
  // the inside of the Husayn shrine: its own light, built after the first frame; while one stands in it, what cannot be seen from there is not drawn
  const IN = inside(ctx), outside = [P.ground, P.massing, P.facade, P.husaynFront, P.canopy, P.rib, P.lamp, P.palm, P.roof, P.ornament, P.edge, P.people, P.birds, P.roofUnits]; root.add(IN.root, IN.crowd, IN.guests, IN.ghosts); let frames = 0;

  for (const m of [...P.minaret.children, ...P.dome.children]) if (/^husayn-band/.test(m.name)) m.material = P.husaynFront.userData.band;      // the scroll bands, from the front's tile set

  // the sun (or moon); its shadows are drawn again only when it moves
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3), mid = new Vector3(-10, 0, 0), last = new Vector3();
  sun.target.position.copy(mid); sun.position.set(-0.35, 0.7, 0.6).normalize().multiplyScalar(500).add(mid); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(Math.min(innerWidth, innerHeight) < 600 ? 2048 : 4096); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25;
  Object.assign(sun.shadow.camera, { left: -290, right: 290, top: 290, bottom: -290, near: 10, far: 1600 });
  scene.add(sun, sun.target);

  const tall = innerWidth / innerHeight < 0.8, pos = new Vector3(...VIEW.pos), look = new Vector3(...(tall ? TALL.look : VIEW.look)), WARM = new Color('#fff0da'), MOON = new Color('#8ea6d6'), haze = new Color(), HAZE = new Color('#d9d2c2'), DARK = new Color('#11141d');
  const SKY = new Color('#cdd6e2'), SKY_N = new Color('#3a4258'), GND = new Color('#cbbd9f'), GND_N = new Color('#4a3c2a');
  let own = new URLSearchParams(location.search).get('bhcam')?.split(',').map(Number);   // ?bhcam=x,y,z,lx,ly,lz[,fov]: a debug view of any spot
  if (DEBUG) window.__bh = { scene, P, IN, sun, info: renderer.info, view: (v) => { own = v; } };
  return {
    camera: { pos, look, get fov() { return camera.aspect < 0.8 ? TALL.fov / 1.3 : VIEW.fov; } },      // (the engine widens a phone's by 1.3)
    sky: { heading: (Math.atan2(look.x - pos.x, pos.z - look.z) * 180 / Math.PI + 360) % 360, light: sun, bortle: 5, exact: true },
    flock: { yMin: 60, yMax: 90, zMin: -160, zMax: -60 },
    update(t, dt, cam) {      // cam: the visitor's own while exploring
      if (own) { cam.position.set(own[0], own[1], own[2]); cam.lookAt(own[3], own[4], own[5]); if (own[6] && cam.fov !== own[6]) { cam.fov = own[6]; cam.updateProjectionMatrix(); } }
      if (!sun.position.equals(last)) { last.copy(sun.position); renderer.shadowMap.needsUpdate = true; }
      if (frames++ > 2) IN.run(5); const s = IN.update(t, dt, cam); for (const o of P.husaynFront.userData.doors) o(s.open); for (const p of outside) p.visible = s.out; P.roofWell.visible = (s.court && !s.hush) || cam.position.y > 9;
      for (const p of parts) if (p.visible) p.userData.update?.(t, dt, cam);
    },
    applyColors(col, night, sky) {
      const lamps = sky ? lampsOn(sky) : night; C.setNight(lamps); P.husaynFront.userData.setNight(lamps); plates.setNight(lamps); for (const p of parts) p.userData.applyColors?.(col, night, lamps); IN.applyColors(col, night, lamps);
      scene.fog.color.copy(haze.copy(col.sky3).lerp(HAZE, 0.4 * (1 - night)).lerp(DARK, 0.6 * night));
      sun.color.copy(WARM).lerp(MOON, night); sun.intensity = MathUtils.lerp(3.2, 0.2, night);
      lights.hemi.color.copy(SKY).lerp(SKY_N, night); lights.hemi.groundColor.copy(GND).lerp(GND_N, night); lights.hemi.intensity = MathUtils.lerp(2.7, 0.4, night); lights.back.intensity = 0; lights.key.intensity = 0;
    },
    explore: {
      bounds: FLY, ground: () => (outside.concat(P.roofWell).forEach((p) => { p.visible = true; }), [...P.ground.userData.floors, ...(P.massing.userData.floors || []), ...P.shell.children.filter((m) => /-(wall|court-roof)$/.test(m.name)), P.dome, P.minaret, ...P.roofWell.userData.floors]),      // the shrines count as ground, so one flies over them
      solids: () => [P.shell, walls, ...parts.flatMap((p) => p.userData.solids || [])], posts: parts.flatMap((p) => p.userData.posts || []),
      cell: 0.25, eye: 1.6, step: 0.5, head: 2.0, levels: [IN.level], fly: { maxY: 120, up: 25 }, debug: DEBUG,
    },
  };
}

export default { id: 'bayn-al-haramayn', label: { city: 'کربلا', place: 'بین‌الحرمین' }, sitemap: () => import('./bayn-al-haramayn/sitemap.js'), sky: { time: '08:30', exact: true }, build };
