// Radkan Tower (Mil-e Radkan East, 13th century) in the plain of Chenaran, Razavi Khorasan, at sunrise on the first day of winter: the
// sun stands on the line through both doors. The opening view is photo c12's: outside the north-west door, looking along the doors' axis
// (120 degrees). The camera, the doors and the sun are all where they really are, so the sun shines through by geometry alone.
// This file only puts the scene together: the tower (radkan-tower/tower/), the land (radkan-tower/land/), the people, the light.
import { FogExp2, Vector3 } from 'three';
import { DOOR_AZ, WALL, at } from './radkan-tower/frame.js';
import { buildSteps as towerSteps } from './radkan-tower/tower/index.js';
import { buildSteps as landSteps } from './radkan-tower/land/index.js';
import { build as visitors } from './radkan-tower/land/visitors.js';
import { build as glare } from './radkan-tower/land/glare.js';
import { makeLight } from './radkan-tower/land/light.js';

// The eye is 1.3 m up, as of someone kneeling behind the people who sit: from a standing eye at this distance the far door's head hides
// the sun's middle at 06:49 (NOTES.md, "The opening view")
const DIST = 37, EYE = 1.3, PITCH = innerWidth < innerHeight ? 8.5 : 14.1, FOV = 47;   // (upright phones look lower, so that the sun stands above the name card)

export default {
  id: 'radkan-tower',
  label: { province: 'خراسان رضوی', city: 'چناران', place: 'برج رادکان' },
  sitemap: () => import('./radkan-tower/sitemap.js'),
  // (Midsummer: at 18:51, not at 18:53 when the sun stands exactly on the line: by then the west wall's shadow has climbed to the doors' heads)
  sky: { date: '2026-12-22', time: '06:49', moments: [
    { id: 'winter-sunrise', fa: 'طلوع اول زمستان', en: 'Winter solstice sunrise', date: '2026-12-22', time: '06:49' },
    { id: 'equinox', fa: 'صبح نوروز', en: 'Equinox morning', date: '2027-03-21', time: '08:38' },
    { id: 'summer-sunset', fa: 'غروب اول تابستان', en: 'Summer solstice sunset', date: '2027-06-21', time: '18:51' }] },
  *build(ctx) {
    const { scene, camera } = ctx; yield; const [cx, cz] = at(DOOR_AZ + 180, DIST); const t0 = performance.now();
    camera.near = 0.1; camera.far = 140000; scene.fog = new FogExp2(0xffffff, 0.0000155);
    const T = yield* towerSteps(ctx); yield; const t1 = performance.now(); const L = yield* landSteps(ctx); yield; const t2 = performance.now(); const V = visitors(ctx); const G = glare(ctx); const light = makeLight(ctx);
    scene.add(T, L, V, G); V.userData.onchange(() => light.refresh());
    if (/[?&]debug=1/.test(location.search)) window.__radkan = { T, L, V, G, light, ms: { tower: t1 - t0, land: t2 - t1, ...L.userData.ms } };
    const edge = [[72, -40], [52, -48.5], [14, -66.8], [-14, -76], [-26, -79], [-25, -66]], hooks = [T.userData, L.userData, V.userData];
    return {
      camera: { pos: new Vector3(cx, EYE, cz), look: new Vector3(0, EYE + DIST * Math.tan(PITCH * Math.PI / 180), 0), fov: FOV },
      sky: { heading: DOOR_AZ, exact: true, bortle: 4, light: light.sun, clouds: 'clear' },
      flock: { yMin: 16, yMax: 34, zMin: 20, zMax: 75 },
      update(t, dt, cam) { for (const h of hooks) h.update(t, dt, cam); G.userData.update(t, dt, cam, V.userData.people()); },
      applyColors(col, night, sky) { const lamps = light.apply(col, night, sky); L.userData.applyColors(col, night, sky, lamps); T.userData.applyColors(col, night, sky); V.userData.applyColors(col, night, sky); G.userData.applyColors(col, night, sky); },
      explore: {
        bounds: [...WALL.slice(1), ...edge], ground: [...L.userData.ground, ...T.userData.ground], solids: () => [...L.userData.solids, ...T.userData.solids], posts: L.userData.posts,
        levels: T.userData.levels, fly: { maxY: 60, up: 20 }, cell: 0.125,
      },
    };
  },
};
