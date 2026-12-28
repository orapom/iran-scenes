// The old bazaar of Kazerun, Fars: the whole bazaar as it stands (roofed lanes with their shops, the last pointed vaults, the
// coppersmiths' square) and, as the era `complete`, as it may have looked in the 1920s, before the wide streets cut it.
// The set view is koj-3's: from the coppersmiths' square into the vaulted mouth of the main lane. The plan is in
// ./kazerun-bazaar/layout.js, one thing per file beside it; this file only assembles and lights them.
import { Vector3, Color, DirectionalLight, FogExp2, Group, MathUtils, PCFShadowMap } from 'three';
import { Bufs } from './kazerun-bazaar/geo.js';
import { matsBySteps, DRAWN, LIGHT as light } from './kazerun-bazaar/mats.js';
import { COURT_TREES } from './kazerun-bazaar/hamzeh/court.js';
import { hzWorld } from './kazerun-bazaar/hamzeh/shrine.js';
import { mosallaAt } from './kazerun-bazaar/mosalla/mosalla.js';
import { LANES, setEra, roofFor, fronts, SQ, ROUND } from './kazerun-bazaar/layout.js';
import { vaultLane, portal } from './kazerun-bazaar/vault.js';
import { shedLane, boardLane, matLane } from './kazerun-bazaar/shed.js';
import { vaultLife, lifeMat } from './kazerun-bazaar/vault-life.js';
import { timberLane } from './kazerun-bazaar/timber.js';
import { shop, laneFloor, laneLight, joints } from './kazerun-bazaar/shops.js';
import { square, wares, mouth } from './kazerun-bazaar/square.js';
import { streets, posts } from './kazerun-bazaar/streets.js';
import { housesSteps, trees as treeSpots } from './kazerun-bazaar/blocks.js';
import { oldTown } from './kazerun-bazaar/old-town.js';
import { mallLane, mallsAt } from './kazerun-bazaar/mall.js';
import { balustradeAt } from './kazerun-bazaar/balustrade-house.js';
import { outline } from './kazerun-bazaar/telegraph.js';
import { land } from './kazerun-bazaar/land.js';
import { trees } from './kazerun-bazaar/trees.js';
import { goods } from './kazerun-bazaar/goods/index.js';
import { mosqueAt, MOSQUE } from './kazerun-bazaar/mosque.js';
import { GARDEN_TREES } from './kazerun-bazaar/garden.js';
import { BED_TREES } from './kazerun-bazaar/streets.js';
import { STREET_TREES } from './kazerun-bazaar/square-street.js';
import { marketAt } from './kazerun-bazaar/market.js';
import { shrineAt } from './kazerun-bazaar/mir-abdollah.js';
import { bazaarMosqueAt } from './kazerun-bazaar/bazaar-mosque.js';
import { abolfathAt } from './kazerun-bazaar/abolfath.js';
import { hosseiniyehAt } from './kazerun-bazaar/hosseiniyeh.js';
import { hoSquareAt, HO_TREES } from './kazerun-bazaar/hosseiniyeh-square.js';
import { northStreetAt, NORTH_TREES, ISLE_TREES } from './kazerun-bazaar/north-street.js';
import { berlianAt } from './kazerun-bazaar/berlian.js';
import { westCornerAt } from './kazerun-bazaar/west-corner.js';
import { carParkAt } from './kazerun-bazaar/car-park.js';
import { fleet, clearCars, carPosts } from './kazerun-bazaar/fleet.js';
import { traffic } from './kazerun-bazaar/traffic.js';
import { seminaryAt } from './kazerun-bazaar/seminary.js';
import { packAnimals, animalPosts } from './kazerun-bazaar/pack-animals.js';
import { uMove } from './bishapur/city/animal.js';
import { poleLane, blankWall, shafts } from './kazerun-bazaar/hamzeh/lane.js';
import { folk } from './kazerun-bazaar/folk.js';
import { crossing } from './kazerun-bazaar/crossing.js';
import { goodsBoxes } from './kazerun-bazaar/colliders.js';
import { lampsOn } from '../lib/sky.js';

const at = (x, y, z) => { const p = mouth(x, z); return new Vector3(p[0], y, p[1]); };
const HALL_SIDE = -1;   // the prayer hall's side of the Shah Hamzeh lane
const VIEW = { pos: at(1.75, 1.66, 8.3), look: at(0.05, 0.36, 0), fov: 50 };
const HEAD = (Math.atan2(VIEW.look.x - VIEW.pos.x, -(VIEW.look.z - VIEW.pos.z)) * 180 / Math.PI + 360) % 360;

function* steps(ctx) {   // stops at each yield, so that another era can be built while the visitor walks on
  const t0 = performance.now(), { scene, renderer, lights } = ctx, old = ctx.era === 'complete', root = new Group(), tick = {}, lap = (n) => { tick[n] = Math.round(performance.now() - t0); }, M = yield* matsBySteps(ctx), LIGHT = light; lap('mats'); yield;
  setEra(old); clearCars();
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0001); ctx.camera.near = 0.12; ctx.camera.far = 40000;
  // the lanes, each its own group so that what is out of sight is not drawn
  const F = fronts(old), open = [], lanes = new Group(); lanes.name = 'lanes';
  for (const l of LANES) {
    const B = new Bufs(), roof = roofFor(l, old), light = laneLight(roof, l.path.len), r = ctx.rng(l.id.length * 31 + l.pts.length), g = new Group(), q = l.path;
    if (!old && l.id === 'hamzeh-3') blankWall(B, l, HALL_SIDE, 5.05, light);
    for (const f of F) if (f.lane === l.id && !(!old && l.id === 'hamzeh-3' && f.side === HALL_SIDE)) { f.indoor = roof === 'flat'; const o = shop(B, f, roof, { old, sky: light((f.s0 + f.s1) / 2) }); if (o) open.push(o); }
    laneFloor(B, l, roof, old, light);
    if (roof.startsWith('vault')) {
      vaultLane(B, l, roof, { r, wires: !old });
      for (const [s, e] of [[0, -1], [q.len, 1]]) { const p = q.at(s, 0); if (['main-4', 'abafath-2'].includes(l.id) && e > 0 || l.id === 'hamzeh-1' && (e < 0 || old) || l.id === 'hamzeh-2' && e < 0 || l.id === 'east-1' || l.id === 'east-1b' && e < 0) continue; const h = l.w / 2 + 0.7, d = q.dir(s), a = [p[0] - d[1] * h * -e + d[0] * e * 0.02, p[1] + d[0] * h * -e + d[1] * e * 0.02], b = [p[0] + d[1] * h * -e + d[0] * e * 0.02, p[1] - d[0] * h * -e + d[1] * e * 0.02]; portal(B, b, a, roof, l.w, old ? 4.5 : 5.2, { sky: 0.55, th: 0.3 }); }
    } else if (roof === 'mats') matLane(B, l, { r }); else if (roof === 'boards') boardLane(B, l); else if (roof === 'poles') poleLane(B, l, { r }); else if (roof === 'flat') mallLane(B, l); else if (l.id === 'abafath') timberLane(B, l); else shedLane(B, l, { r });
    if (!old && l.id === 'main-2') { lifeMat(M); vaultLife(B, l); }
    B.meshes(M, g); g.name = l.id; lanes.add(g); yield;
  }
  const SH = shafts(old ? ['hamzeh-1', 'hamzeh-2'] : ['hamzeh-1'], roofFor, old); root.add(SH);
  lap('lanes'); yield; const SB = new Bufs(), SG = new Group(); SG.name = 'square'; crossing(SB, old); joints(SB, (l) => roofFor(l, old), old); open.push(...square(SB, old)); SB.meshes(M, SG);
  const TB = new Bufs(), TG = new Group(); TG.name = 'streets'; yield; open.push(...(yield* streets(TB, old))); yield; TB.meshes(M, TG, { tile: 70 });
  lap('streets'); yield; const H = yield* housesSteps(M, old); lap('houses'); yield; const L = land(M, old); lap('land'); yield; const W = wares(M, old); yield; const O = old ? oldTown(M) : null; yield; const PA = old ? packAnimals(M) : null, Mq = old ? null : mosqueAt(M, renderer); yield; const New = []; if (!old) for (const make of [() => marketAt(M), () => shrineAt(M), () => seminaryAt(M), () => bazaarMosqueAt(M), () => hosseiniyehAt(M), () => hoSquareAt(M), () => carParkAt(M), () => northStreetAt(M), () => westCornerAt(M), () => balustradeAt(M), () => mallsAt(M), () => berlianAt(M, open), () => mosallaAt(M, renderer, ctx), () => abolfathAt(M)]) { New.push(make()); yield; }
  const cars = old ? null : fleet(M), wheels = old ? [] : carPosts();
  if (old) { const b = open.filter((s) => s.f.lane === 'south').slice(0, 7); for (const s of b) s.trade = 'butcher'; }
  const spots = [...treeSpots, ...(old ? COURT_TREES.map(([a, b, ...k]) => [...hzWorld(a, b), ...k]) : [...GARDEN_TREES, ...BED_TREES, ...STREET_TREES, ...HO_TREES, ...NORTH_TREES, ...ISLE_TREES])];
  if (!old) for (const u of [-10.5, -6.6, 8.6]) { const c = Math.cos(MOSQUE.yaw), s = Math.sin(MOSQUE.yaw); spots.push([MOSQUE.x + u * c + 7.4 * s, MOSQUE.z - u * s + 7.4 * c, 'orange', 1.15]); }   // before the mosque
  const T = trees(M, spots); lap('trees'); yield; const GD = yield* goods(M, open, old); lap('goods'); yield; const box = goodsBoxes(open, old), people = yield* folk(ctx, open, old, VIEW.pos);
  let TR = null; root.add(lanes, SG, TG, H, L, W, T, GD.group, box); if (O) root.add(O, PA); if (Mq) root.add(Mq); if (New.length) { root.add(...New, cars); TR = traffic(M, { still: ctx.STILL }); TR.userData.update(0, VIEW.pos); root.add(TR); } scene.add(root, ...people.groups);

  lap('people'); yield; if (DRAWN.get(M).drawn) yield DRAWN.get(M).drawn; lap('sheets');   // the sheets drawn beside the page
  // the sun, its shadows drawn round the visitor and only when they have moved
  const RAD = 46, SM = ctx.quality === 'low' || matchMedia('(pointer: coarse)').matches ? 2048 : 4096, sun = new DirectionalLight(0xffffff, 3), dir = new Vector3(0.4, 0.8, 0.45).normalize(), mid = new Vector3(1e9, 0, 0), tmp = new Vector3(), aimed = new Vector3();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  sun.castShadow = true; sun.shadow.mapSize.set(SM, SM); Object.assign(sun.shadow.camera, { left: -RAD, right: RAD, top: RAD, bottom: -RAD, near: 20, far: 260 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035; scene.add(sun, sun.target);
  const follow = (p) => { mid.set(p.x, 0, p.z); sun.target.position.copy(mid); sun.position.copy(mid).addScaledVector(dir, 140); aimed.copy(dir); renderer.shadowMap.needsUpdate = true; };
  GD.place(VIEW.pos); T.userData.place(VIEW.pos); follow(VIEW.pos);
  let hid = false; const look = new Vector3(), looked = new Vector3(), seen = new Vector3().copy(VIEW.pos), C = { skyDay: new Color('#cfdcf0'), gDay: new Color('#b5a68e'), skyN: new Color('#2a3b60'), gN: new Color('#2a2620'), haze: new Color('#b9c3cc'), sunDay: new Color('#fff1da'), sunLow: new Color('#ffb066'), moon: new Color('#a9bce0'), glow0: new Color('#77736a'), glow1: new Color('#fff0cf'), oil: new Color('#ffcb93'), tube: new Color('#ffeeda'), eye: new Color('#eef3f2'), bounce: new Color(0.62, 0.605, 0.575) };
  LIGHT.uLampCol.value.copy(old ? C.oil : C.tube);
  if (/[?&]debug=1/.test(location.search)) window.__kz = { t: tick, ms: Math.round(performance.now() - t0), open: open.length, shops: F.length, sun, root, people, M, LIGHT, info: renderer.info };

  return {
    camera: VIEW, sky: { heading: HEAD, exact: true }, flock: { yMin: 16, yMax: 34, zMin: -90, zMax: -30 },
    explore: {
      bounds: [[-240, -186], [60, -345], [262, -345], [262, -110], [285, 60], [285, 255], [120, 255], [60, 175], [-40, 130], [-150, 105], [-240, 50]], ground: [L.children[0], ...[lanes, SG, TG, H, O, Mq, ...New].filter(Boolean).flatMap((g) => floors(g))], cell: 0.2, step: 0.5,
      solids: () => [lanes, SG, TG, H, W, box, O, Mq, ...New].filter(Boolean), posts: [...(old ? animalPosts() : [...posts, ...wheels]), ...spots.map((t) => [t[0], t[1], 0.25])], fly: { maxY: 220, up: 20, speed: 16 },
      ...(O ? { levels: [{ id: 'telegraph-up', ground: () => [...O.userData.up.floor.children, ...O.userData.up.stair.children], solids: () => [O.userData.up.walls], posts: [], bounds: outline(0.5), cell: 0.12 }] } : {}),
    },
    update(t, dt, camera) {
      const p = camera.position; people.update(t, dt, camera); GD.place(p); if (PA) { PA.userData.near(camera); if (!ctx.STILL) uMove.value = t; } if (Mq) Mq.userData.place(p); New[0]?.userData.place(p); New[3]?.userData.place(p); New[4]?.userData.place(p); New.at(-1)?.userData.place(p); const hallIn = New.at(-2)?.userData.place(p) ?? New.at(-2)?.userData.indoors ?? false; if (hallIn !== hid) { hid = hallIn; for (const o of [lanes, SG, H, T, GD.group, W, Mq, ...New.slice(0, -2), New.at(-1)]) if (o) o.visible = !hid; } cars?.userData.place(p); TR?.userData.update(dt, p);
      camera.getWorldDirection(look); const steep = Math.abs(look.y) > 0.75; if (seen.distanceToSquared(p) > 64 || look.dot(looked) < 0.985) { seen.copy(p); looked.copy(look); T.userData.place(p, steep ? null : look); }
      if (Math.hypot(p.x - mid.x, p.z - mid.z) > 9 || dir.angleTo(aimed) > 0.012) follow(p);
    },
    applyColors(col, night, sky) {
      const lamps = sky ? lampsOn(sky) : night, alt = sky ? sky.sunAlt : 50 - 80 * night;
      if (sky) { tmp.copy(alt > -4 ? sky.realSunDir : sky.realMoonDir); if (tmp.y < 0.17) { tmp.y = 0.17; tmp.normalize(); } dir.copy(tmp); }
      const day = MathUtils.smoothstep(alt, -5, 12), low = 1 - MathUtils.smoothstep(alt, 2, 24);
      sun.color.copy(C.sunDay).lerp(C.sunLow, low * 0.8).lerp(C.moon, 1 - MathUtils.smoothstep(alt, -6, -2)); sun.intensity = MathUtils.lerp(0.22, 3.7 - 1.3 * low, day);
      const { hemi, back, key } = lights; hemi.color.copy(C.skyN).lerp(C.skyDay, day); hemi.groundColor.copy(C.gN).lerp(C.gDay, day); hemi.intensity = MathUtils.lerp(0.75, 3.1 + 1.6 * low, day); back.intensity = 0; key.intensity = 0;   // towards evening the eye opens to the shade
      SH.userData.day(day); LIGHT.uLamp.value = lamps * (old ? 0.6 : 1.2); M.eye.color.set('#1a2230').lerp(C.eye, day); LIGHT.uBounce.value.copy(C.bounce).multiplyScalar(0.02 + 0.98 * day); M.metal.envMapIntensity = 0.12 + 0.88 * day; M.glass.envMapIntensity = 0.06 + 1.1 * day; M.wet.envMapIntensity = 0.08 + 1.3 * day; M.body.envMapIntensity = 0.02 + 0.45 * day; for (const k of ['terrazzo', 'petal']) M[k].envMapIntensity = 0.04 + 0.26 * day;
      LIGHT.uShop.value = (old ? 0.12 : 0.95) * (1 - lamps); if (!old) LIGHT.uShopCol.value.copy(C.tube); M.glow.color.copy(C.glow0).lerp(old ? C.oil : C.glow1, lamps); M.beam.opacity = 0.05 + 0.95 * day; M.steam.opacity = 0.25 + 0.75 * day; M.spill.color.copy(old ? C.oil : C.tube).multiplyScalar(old ? lamps * 0.1 : 0.07 + 0.13 * lamps);
      scene.fog.color.copy(col.sky3).lerp(C.haze, 0.35 * day); scene.fog.density = MathUtils.lerp(0.00009, 0.000075, day);
      people.applyColors(col, night, lamps); TR?.userData.light(col, night, lamps); void SQ;
    },
  };
}
// what is walked on in a group: its floor meshes
const floors = (g) => { const L = []; g.traverse((m) => { if (m.isMesh && m.parent.name !== 'telegraph-up' && ['terrazzo', 'petal', 'scallop', 'octa', 'pave', 'ogee', 'earth', 'asphalt', 'sill', 'lawn', 'walk'].includes(m.name)) L.push(m); }); return L; };

export default { id: 'kazerun-bazaar', eras: ['today', 'complete'], shared: [], eraNames: { complete: { fa: 'حدود ۱۹۲۷', en: 'c. 1927' } }, sitemap: () => import('./kazerun-bazaar/sitemap.js'), label: { province: 'فارس', city: 'کازرون', place: 'بازار قدیم' }, build: steps };
