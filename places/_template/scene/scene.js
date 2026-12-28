// NAME_EN: one line on what stands here and from where the opening view looks.
// This file only puts the units together. How to keep it light: docs/PERFORMANCE.md; what is already done here: places/_template/scene/README.md.
import { FogExp2, Vector3 } from 'three';
import { partHooks } from '../lib/part.js';
import { nearPart } from '../parts.js';
import { surfaces } from './PLACE_ID/surfaces.js';
import { CAM, BOUNDS, HALL, away } from './PLACE_ID/plan.js';
import { boxes } from './PLACE_ID/box.js';
import { build as ground } from './PLACE_ID/ground.js';
import { build as court } from './PLACE_ID/court.js';
import { build as hall } from './PLACE_ID/hall.js';
import { build as shrubs } from './PLACE_ID/shrubs.js';
import { makeLight } from './PLACE_ID/light.js';

export default {
  id: 'PLACE_ID',
  label: { province: 'PROVINCE_FA', city: 'CITY_FA', place: 'NAME_FA' },
  far: true,                                             // on phones what is set up many times gets lighter shapes for afar (src/lib/far.js)
  sitemap: () => import('./PLACE_ID/sitemap.js'),
  *build(ctx) {                                          // a generator: the page lives on at every yield; no step over 0.5 s on a phone (8 ms at the desk)
    const { scene, camera } = ctx; camera.near = 0.1; camera.far = 4000; scene.fog = new FogExp2(0xffffff, 0.0004);
    const S = surfaces(ctx); yield;                      // all materials of the scene, once; their sheets are drawn by workers and kept on the device
    // 1. what the opening view shows, and nothing else
    const G = ground(S); yield; const C = yield* court(S); yield; const B = shrubs(S); yield;
    // 2. every other unit when somebody comes near it: made in short slices, not drawn from afar, and let go again after a minute away
    const H = nearPart(() => hall(S), (cam) => away(cam, HALL) < 24, { rest: 60 })(ctx);
    const dark = boxes([[0, 0, -9.3, 2, 3, 0.1, 0x14110d]], S.far, 'dark'); dark.userData.noCollide = true;   // what stands in the doorway until the hall is there: the light stand-in for afar
    const units = [G, C, B, H, dark], hooks = units.map(partHooks), light = makeLight(ctx); scene.add(...units);
    yield* S.ready();                                    // the opening's sheets: awaited here, so that the first picture is whole
    return {
      camera: { pos: new Vector3(...CAM.pos), look: new Vector3(...CAM.look), fov: CAM.fov }, flock: { yMin: 14, yMax: 30, zMin: 20, zMax: 80 },
      update(t, dt, cam) { for (const h of hooks) h.update(t, dt, cam); dark.visible = !(H.visible && H.children.length); },
      applyColors(col, night, sky) { light.apply(col, night, sky); S.lamp.value = night; for (const h of hooks) h.applyColors(col, night, sky); },
      explore: { bounds: BOUNDS, ground: [G], solids: () => [C, H], fly: { maxY: 120, up: 15 } },
    };
  },
};
