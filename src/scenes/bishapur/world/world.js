// One world with two addresses: Bishapur with Tang-e Chogan (/bishapur/) and Shapur Cave over it (/shapur-cave/), 5 km of one valley. Each address builds
// its own side at once, as it always did, and fetches the other when the visitor comes towards it, on foot, in the air or by a jump on the map; from then on both
// stand in one frame (frame.js) on one ground (valley.js), under one sun. The sides (../side.js, ../../shapur-cave/side.js) are left whole: each draws into a group
// of its own and says what light, haze and exposure it wants; here the two are mixed by where the eye is, and here the one sun and its shadow map are kept.
//   buildWorld(ctx, { home: 'city' | 'cave', side: its module, load: { city?, cave?, valley } , shared }) -> what a scene's build() returns
import { Color, DirectionalLight, FogExp2, Frustum, Group, MathUtils, Matrix4, PCFShadowMap, PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { GORGE, VALLEY } from './bounds.js';
import { MOUTH, toCave, toWorld, UP } from './frame.js';
import { EAST, REACH } from './seam.js';
import { roughFloor } from './rough-floor.js';
import { sign } from '../../../explore-wait.js';
import { openLand } from './open-land.js';
import { farLevels } from '../far/index.js';
import { fresh, hurry, warmBy } from '../share.js';
const WORDS = { cave: ['غار شاپور آماده می‌شود…', 'Shapur Cave is being prepared…'], city: ['بیشاپور آماده می‌شود…', 'Bishapur is being prepared…'], valley: ['دره آماده می‌شود…', 'The valley is being prepared…'], gorge: ['تنگ چوگان آماده می‌شود…', 'Tang-e Chogan is being prepared…'] };

const smooth = MathUtils.smoothstep, STEP = 40, GRID = 35 * Math.PI / 180, CITY = [[-70, -70], [-70, 60], [250, 60], [700, -110], [700, -325], [640, -345], [470, -350], [330, -335], [140, -230]];
// kept between the views of a page: the modules that have come, and where the last visitor was (a switch of era builds the new state round them)
const HAVE = {}, LAST = { t: -1e9, p: new Vector3(), q: new Quaternion(), away: false };
const box = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];

export function* buildWorld(ctx, { home, side, load, shared }) {
  const { scene, renderer, camera, lights } = ctx, whole = ctx.era === 'complete', fromCity = home === 'city'; HAVE[home] = side; if (ctx.warm) warmBy(renderer, ctx.warm);
  // ---- the one sun and its shadow map
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3), want = () => ({ sun: { color: new Color(), intensity: 0 }, hemi: { color: new Color(), groundColor: new Color(), intensity: 0 }, fog: new Color(), density: 0.00016, exposure: 1 });
  sun.castShadow = true; scene.add(sun, sun.target); const FAR = farLevels(scene, renderer, sun); scene.fog = new FogExp2(ctx.col.sky3.clone(), fromCity ? 0.00017 : 0.00016);
  const group = (n, on = true) => { const g = new Group(); g.name = n; g.visible = on; scene.add(g); return g; }, east = group('land-east'), valleyRoot = group('valley-root'), partsRoot = group('valley-parts', false); let parts = null, first = null, claimed = false;
  const stage = { far: FAR, sun, dir: new Vector3(0.933, 0.301, 0.198).normalize(), city: want(), cave: want(), land: group('city-land', fromCity), east, map(n) { const s = sun.shadow; if (s.mapSize.x === n) return; s.mapSize.set(n, n); s.map?.dispose(); s.map = null; renderer.shadowMap.needsUpdate = true; } };
  const roots = { city: group('city', fromCity), cave: group('cave', !fromCity) }, S = { city: null, cave: null }; let valley = null, joined = false;
  roots.city.userData.walk = stage.land.userData.walk = true;   // (hidden while one is in the cave, but the town's floor may be read just then: walk-tiles.js; without this it was read as empty, and a jump back to the town ended nowhere, 25 Dec 2026)
  const lens = (near, far) => { if (lens.near === near && lens.far === far) return; lens.near = near; lens.far = far; camera.near = near; camera.far = far; camera.updateProjectionMatrix(); };
  lens(fromCity ? 0.3 : 0.12, fromCity ? 16000 : 9000);

  // ---- the side one opens with
  const start = (k, m, c = ctx) => m.build(c, { ...stage, root: roots[k] });
  S[home] = yield* start(home, side); yield; const H = S[home], CAM = H.camera, base = CAM.pos.clone();

  // ---- the other side and the valley between: asked for when one comes near, built a few ms a frame, shown when its shaders are ready
  const other = fromCity ? 'cave' : 'city'; let asked = false, gen = null, made = null, last = null, failed = 0;
  function* rest() {      // (the modules are there)
    if (other === 'city') shared?.push(...HAVE.city.SHARED);
    const s = yield* start(other, HAVE[other], slow ? { ...ctx, warm: patient } : ctx); S[other] = s; if (other === 'city') { listen(); if (toGorge) s.gorge.fetch(); } if (last) s.applyColors(...last); yield;
    claimed = true; if (first) { let r; while (!(r = first.it.next()).done) yield; take(r.value); first.f(); first = null; }
    valley = yield* HAVE.valley.join({ ctx, city: S.city, cave: S.cave, root: valleyRoot, made: parts, far: FAR }); take(valley.parts);
  }
  const take = (q) => { if (parts === q) return; parts = q; partsRoot.add(q.group); if (last) q.applyColors(last[1], !S.city); };
  // from the cave's address the valley below is seen from the mouth: its villages, orchards and cliffs come first, by themselves
  if (!fromCity) (ctx.later || ((q) => q))(load.valley().then((m) => { HAVE.valley = m; return claimed ? null : new Promise((f) => { first = { it: m.parts({ whole, cave: S.cave, far: FAR }), f }; }); }), 'valley');
  const early = (ms) => { const t = performance.now(); let r; do r = first.it.next(); while (!r.done && performance.now() - t < ms); if (r.done) { take(r.value);  const f = first.f; first = null; Promise.race([ctx.warm(partsRoot, true), new Promise((q) => setTimeout(q, 6000))]).then(() => { partsRoot.userData.ready = true; f(); }); } };
  const ask = () => {
    if (asked) return; asked = true;
    ctx.later?.(new Promise((done) => { made = done; }), fromCity ? 'shapur-cave' : 'bishapur');
    Promise.all([HAVE[other] || load[other](), HAVE.valley || load.valley()]).then(([a, b]) => { HAVE[other] = a; HAVE.valley = b; truth?.(); gen = rest(); }, (e) => { console.warn('the other side:', e); made(); asked = ++failed > 3; const c = coming; coming = null; c?.no(e); });
  };
  let coming = null; const there = () => { if (!coming) { coming = {}; coming.p = new Promise((yes, no) => { coming.yes = yes; coming.no = no; }); coming.p.catch(() => {}); } ask(); return coming.p; };   // kept when both sides stand in one world
  const ready = () => { stage.land.visible = true; joined = true; made?.(); coming?.yes(); coming = null; lens.near = 0; hold = east.position.y = 0; partsRoot.userData.ready = true; show(near.cave); };
  const feed = (ms) => {
    if (first) return early(ms); if (!gen) return; const t = performance.now(); let r; do r = gen.next(); while (!r.done && performance.now() - t < ms); if (!r.done) return; gen = null;
    const g = roots[other], all = [g, valleyRoot, partsRoot, ...(other === 'city' ? [stage.land] : [])], w = slow ? [ctx.warm(inView(all), true)] : all.map((o) => ctx.warm(o, true));
    Promise.race([Promise.all(w), new Promise((f) => setTimeout(f, 9000))]).then(() => { for (const q of w) q.drop?.(); ready(); });   // (nobody waits any longer)
  };
  valleyRoot.visible = false;
  // from the city's side the cave's land takes over E of the seam only once one is well up the gorge: the set view keeps its own far hills
  const show = (b) => { east.visible = !joined || !b; valleyRoot.visible = joined && b; if (fromCity) roots.cave.visible = joined && b; };

  // ---- where the eye is
  const near = { cave: !fromCity, mouth: 1e9, moved: false }, p = new Vector3(), dirC = new Vector3();
  const share = () => (!S.cave || !roots.cave.visible ? 0 : !S.city || !joined ? 1 : smooth(p.x, 1500, 2700));
  // A phone's card makes one shader at a time and gives no picture meanwhile. After a jump to the other side all shaders of it and of the valley were asked for in a hurry, seen or not: 88 in 30 s, at 4 to 16
  // pictures a second (26 Dec 2026). Of the cave's 58 materials 8 are in the picture as one arrives. So the visitor waits for those alone; the rest is left out of the making ahead (src/warm.js) until CALM ms after,
  // then comes one in 1.2 s (../far/rest.js). What is turned to sooner is made at once, before all others (src/fit.js, holdBack).
  const CALM = 12000, slow = !!renderer.getContext().__waits, from = new Vector3(1e9, 0, 0), ROOTS = [roots.city, roots.cave, stage.land, east, valleyRoot, partsRoot]; let till = 0, eye = camera;
  const spare = () => {
    const now = performance.now(); if (from.distanceTo(p) > 25 || (asked && !joined)) till = now + CALM; from.copy(p); const on = near.moved && now < till; for (const o of ROOTS) o.userData.noWarm = on;
  };
  // the other side's own late parts (the statue, its pieces: some 20 shaders) are asked for as they come: at once when they stand in the picture, else once the visitor has had their CALM
  async function patient(o, soon) { while (near.moved && performance.now() < till && !inView([o], true).children.length) await new Promise((f) => setTimeout(f, 200)); return ctx.warm(o, soon); }
  function inView(all, one = false) {   // a list of what the picture will hold, as one thing for ctx.warm
    const list = new Group(), f = new Frustum(); eye.updateMatrixWorld(); if (!one && near.mouth < 900 && S.cave) S.cave.update(0, 0, eye); f.setFromProjectionMatrix(new Matrix4().multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse));
    const within = near.mouth < 900 && S.cave && !S.cave.sees.out;
    const go = (o, top) => { if (!top && !o.visible) return; if (o.material && (!o.frustumCulled || f.intersectsObject(o))) list.children.push(Object.create(o, { children: { value: [] } })); for (const c of o.children) go(c); };
    for (const o of all) if (one || !within || o === roots.cave) { o.updateWorldMatrix(true, false); o.updateMatrixWorld(true); go(o, true); } return list;
  }
  let laying = false, leads = '', fx = NaN, fz = NaN, k = fromCity ? 0 : 1; const lastDir = new Vector3();
  function shadows() {      // who aims the sun's shadow map: the city, the cave, or, in the valley between, this: a square round the visitor
    const w = S.city && p.x < 1700 && (joined || fromCity) ? 'city' : S.cave && (!joined || near.mouth < 520) ? 'cave' : 'valley';
    if (w !== leads) { S[leads]?.leave(); leads = w; if (S[w]) S[w].take(); else { stage.map(4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06; fx = NaN; } }
    if (w === 'city' && lastDir.distanceToSquared(stage.dir) > 1e-4) { lastDir.copy(stage.dir); S.city.stale(); }
    if (w !== 'valley') return; const x = Math.round(p.x / STEP) * STEP, z = Math.round(p.z / STEP) * STEP; if (x === fx && z === fz && lastDir.distanceToSquared(stage.dir) < 1e-4) return; fx = x; fz = z; lastDir.copy(stage.dir);
    const high = p.y - way.height(x, z) > 160, r = high ? 600 : 90, c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = high ? 2400 : 700; c.updateProjectionMatrix();
    sun.target.position.set(x, way.height(x, z), z); sun.position.copy(sun.target.position).addScaledVector(stage.dir, high ? 1200 : 320); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true;
  }

  // ---- explore mode: floors of both sides. Those of a side not there yet answer roughly, so that a jump lands; being asked for a place twice over fetches it
  let ax = NaN, az = NaN, hold = 0; const asks = (x, z) => { if (Math.abs(x - ax) < 1 && Math.abs(z - az) < 1) ask(); ax = x; az = z; };
  const caveFloor = { height: (x, z) => { const [a, b] = toCave(x, z); if (S.cave) return S.cave.walk.grid().height(a, b) + UP; asks(x, z); return roughFloor(a, b, whole) + UP; }, blocked: (x, z) => !!S.cave && S.cave.walk.grid().blocked(...toCave(x, z)) };
  const way = { height: (x, z) => { if (valley) return valley.height(x, z); if (fromCity) return S.city.groundY(x, z) + (x > EAST[0] ? hold : 0); const q = S.cave.slopeY(...toCave(x, z)); return Math.max(q == null ? -1e9 : q + UP, UP + S.cave.land.height(x, z)); }, blocked: (x, z) => !!valley && valley.blocked(x, z) };
  const CAVE = { id: 'cave', bounds: null, terrain: caveFloor }, WAY = { id: 'valley', bounds: VALLEY, terrain: { height: (x, z) => { const [a, b] = toCave(x, z); return b < 52 && b > -20 && a > -36 && a < 57 ? NaN : way.height(x, z); }, blocked: way.blocked } };      // (close under the mouth the cave's own floor alone holds one)
  CAVE.bounds = [[-22, -96], [21, -96], [22, -60], [24, -8], [56, -6], [58, 54], [-36, 54], [-34, 2], [-17, -2], [-19, -60]].map(([a, b]) => toWorld(a, b));
  let land = null; const LAND = (list) => land = openLand({ outlines: [...list, VALLEY, CAVE.bounds], height: (x, z) => { const l = S.city?.lift(x, z); return way.height(x, z) + (l ? l + 0.3 : 0); }, eye: p });
  const fly = { get speed() { return !near.moved || p.x < 1300 || near.mouth < 250 ? (near.mouth < 250 ? 9 : 11) : 11 + 34 * Math.min(smooth(p.x, 1300, 1800), smooth(near.mouth, 250, 700)); }, maxY: 760, up: fromCity ? 18 : 1.5 };
  const body = { arriveMax: 100, eye: 1.6, step: 0.5, head: 2.0, radius: 0.2, turn: GRID, fly, debug: /[?&]debug=1/.test(location.search) }; let explore, townFloor = null;
  // (a place in the town one is about to stand on: its squares of the floor are read first)
  // (a page opened anew with the visitor in the valley, as a phone does for the other state: until the valley has come the city's coarse land E of the seam is drawn there, up to 48 m off the true ground, and
  // one stood on that and dropped later. Now it is moved up or down as a whole, so that it lies under the feet where one stood: their height is known, nobody waits for anything. Who was flying low is put
  // right when the valley's module is there; the map's jumps carry no height and are left alone)
  let truth = null; const level0 = (x, y, z) => { const g = S.city.groundY(x, z), d = y - body.eye - g, set = (h) => { hold = east.position.y = h; }; if (d < -50 || d > 36) return; set(d); truth = () => { const h = HAVE.valley.bare(x, z) - g; if (!joined && Math.abs(h - d) > 8) set(h); }; if (HAVE.valley) truth(); };
  const floorOf = ([x, y, z], level) => (fromCity && level === 'valley' && Number.isFinite(y) && !near.moved && !joined && x > EAST[0] ? level0(x, y, z) || null : level === 'court' ? S.city?.walk.court.need(x, z) || null : level && level !== 'g' ? null : S.city?.walk.tiles.need(x, z) || null);
  // what a jump, a landing or a change of state has to wait for (src/explore-way.js: one flies and looks about meanwhile, and comes down when it is kept): the other side, the gorge, the squares of the town's floor
  const covered = () => !!document.getElementById('ld');   // the loading page's cover still lies over it
  let toGorge = false;   // (on the way into the gorge from the cave's page: its workers begin as soon as the city's side is there, not when both stand in one world)
  let due = 0; const until = async (p) => { due++; try { return await p; } finally { due--; } }, soon = (k, p) => ({ ready: until(p), fa: WORDS[k][0], en: WORDS[k][1] });
  const gorgeThere = async () => { const g = S.city.gorge, n = g.failed; g.fetch(); for (let t = performance.now(); !g.model?.parent && !g.lost && g.failed === n && performance.now() - t < 90000;) await new Promise((f) => setTimeout(f, 60)); g.forgo(); if (!g.model?.parent) console.warn('the gorge is not there: down on the land as seen from afar'); };
  // (a page opened anew with the visitor in the valley waits for nothing: floorOf)
  const arriving = (pos, level) => {
    const far = level === 'cave' ? !S.cave || (fromCity && !joined) : level === 'valley' ? !joined && !(fromCity && !near.moved && Number.isFinite(pos[1])) : level !== 'open' && !fromCity && !joined;
    if (far && level === 'gorge') toGorge = true;
    if (far) return soon(level === 'cave' ? 'cave' : level === 'valley' ? 'valley' : level === 'gorge' ? 'gorge' : 'city', there().then(() => (level === 'gorge' ? gorgeThere() : floorOf(pos, level))));
    if (level === 'gorge' && S.city && !S.city.gorge.model?.parent) { if (!covered()) return soon('gorge', gorgeThere()); S.city.gorge.fetch(); }   // (a page opened anew in the gorge does not keep its cover for it: 38 s instead of 10 on a slowed processor; its floor is worked out, one stands before the land as seen from afar until it comes)
    return floorOf(pos, level);
  };
  // (the square one stood on is read at last: explore mode looks again whether one can stand there; world/walk-tiles.js)
  const listen = () => { S.city.walk.tiles.came = () => townFloor?.stale?.(); };
  if (fromCity) { explore = townFloor = { ...body, ...H.walk, arriving, levels: [...H.walk.levels, WAY, CAVE, LAND([H.walk.bounds, ...H.walk.levels.filter((l) => l.id !== 'court').map((l) => l.bounds)])] }; listen(); }
  else {
    // the city's own floors: rough until it is there, then its true ones
    const late = (k, id, bounds, rough) => ({ id, bounds, terrain: { height: (x, z) => { const l = S.city?.[k]?.level; if (l) return l.terrain.height(x, z); asks(x, z); return rough(x, z); }, blocked: (x, z, h) => !!S.city?.[k]?.level.terrain.blocked(x, z, h) } });
    const field = (x, z) => 0.0105 * x - 0.006 * z;
    const G = { id: 'g', bounds: CITY, terrain: { height: (x, z) => { if (S.city && joined) return S.city.walk.terrain.height(x, z); if (S.city) return S.city.groundY(x, z); asks(x, z); return field(x, z); }, blocked: (x, z) => !!S.city && joined && S.city.walk.terrain.blocked(x, z) }, solids: () => (S.city && joined ? S.city.walk.solids() : []) };
    const others = [late('gorge', 'gorge', GORGE, (x) => 6.9 + (x - 560) * 0.0066), late('bank', 'bank', box(-830, 590, -700, 760), field)];
    // the temple's passages under the ground, there once the city is: without a floor of that name a jump into one of them found nowhere to stand and hung over the town until its three minutes were over (30 Dec 2026)
    const under = () => (joined && S.city ? S.city.walk.levels.find((l) => l.id === 'court') : null), C = { id: 'court', ready: () => !!under(), get bounds() { return under()?.bounds || CITY; }, terrain: { height: (x, z) => under()?.terrain.height(x, z) ?? NaN, blocked: (x, z, h) => !!under()?.terrain.blocked(x, z, h) } };
    townFloor = G; explore = { ...body, arriving, startLevel: 'cave', levelId: 'cave', bounds: CAVE.bounds, terrain: caveFloor, levels: [C, WAY, ...others, G, LAND([CITY, ...others.map((l) => l.bounds)])] };
  }

  // Is what the visitor stands before still on its way? Until 28 Dec 2026 a dark veil lay over the picture meanwhile (owner: "Suddenly we are in a loading and stand idle"); now a small sign at the edge says so, and one goes on
  // walking, looking and flying before what stands there from afar. The building behind it keeps to PACE ms a picture then (90 behind the veil)
  const PACE = 13; let sg = null; const waits = () => {
    if (!near.moved) return null; const c = S.city;
    if (near.mouth < 900 && !(S.cave && (!fromCity || joined))) return WORDS.cave;
    if (!fromCity && p.x < 1900 && !joined) return WORDS.city;
    if (c && p.x > 560 && p.x < 1412 && c.gorge.waits) return WORDS.gorge; return null;
  }, say = (w) => { const host = renderer.domElement.parentElement; if (!host) return; if (w && host.querySelectorAll('.xp-soon').length > (sg?.on ? 1 : 0)) w = null; if (w) (sg ||= sign(host)).show(w); else if (sg?.on) sg.hide(); };   // (explore mode's own sign goes first)

  // a switch of era with the visitor away from the opening view: what stands round them is made now, before the new state is shown
  const away = performance.now() - LAST.t < 5000 && LAST.away;
  if (away) {
    p.copy(LAST.p); const m = Math.hypot(p.x - MOUTH[0], p.z - MOUTH[1]);
    if (HAVE[other] && HAVE.valley && (fromCity ? p.x > 1100 : m > 700)) { asked = true; yield* rest(); joined = true; stage.land.visible = true; near.cave = true; lens.near = 0; partsRoot.userData.ready = true; show(true); if (p.x > 1300) parts.update(0, { position: p }, true, !S.city); }
    if (S.city && p.x > 500 && p.x < 1450) {      // (the gorge builds itself between frames: waited for while there are frames, not when the page wants everything at once)
      let turned = false; requestAnimationFrame(() => { turned = true; }); const e = camera.position.clone(), t = performance.now(); camera.position.copy(p); S.city.update(0, 0, camera, false); camera.position.copy(e);
      hurry(1); try { while (S.city.gorge.busy && performance.now() - t < 20000 && (turned || performance.now() - t < 60)) yield turned ? new Promise((f) => setTimeout(f, 4)) : undefined; }   // (a promise: the page is left alone meanwhile, instead of being asked without a rest)
      finally { hurry(-1); }
    }
  }
  if (body.debug) window.__world = { FAR, S, stage, near, roots, ask, height: (x, z) => way.height(x, z), floor: caveFloor, get busy() { return (asked && !joined) || !!first || (partsRoot.visible && !!parts?.busy) || !!S.city?.busy; }, get joined() { return joined; }, get k() { return k; }, get leads() { return leads; }, toWorld, toCave, get valley() { return valley; } };

  // the opening picture's levels of detail (the engine widens a tall page's view by 1.3)
  { const W = innerWidth, h = innerHeight, c = new PerspectiveCamera(CAM.fov * (W / h < 0.8 ? 1.3 : 1), W / h, lens.near, lens.far); c.position.copy(away ? LAST.p : CAM.pos); if (away) c.quaternion.copy(LAST.q); else c.lookAt(CAM.look); H.look?.(c); yield* FAR.first(c, h * Math.min(devicePixelRatio || 1, 2)); }

  return {
    camera: CAM, sky: H.sky, flock: H.flock, explore, gone() { sg?.hide(); FAR.gone(); S.city?.gone(); },
    update(t, dt, cam) {
      eye = cam; p.copy(cam.position); near.mouth = Math.hypot(p.x - MOUTH[0], p.y - UP, p.z - MOUTH[1]); near.moved = p.distanceTo(base) > 4 || base.distanceTo(CAM.pos) > 4;
      land.look(); LAST.p.copy(p); LAST.q.copy(cam.quaternion); LAST.away = near.moved; LAST.t = performance.now();
      if (!asked && (fromCity ? p.x > 1150 || (p.y > 160 && p.x > 600) || near.mouth < 1500 : near.mouth > 900)) ask();
      if (slow) spare(); const w = waits(), some = !!w || due > 0, cover = some && covered(); fresh(cover || !near.moved ? Infinity : S.city?.gorge.wanted ? 4 : some ? PACE : 8, some, !!S.city?.gorge.wanted); feed(cover ? 90 : some ? PACE : 6);   // (under the loading page's cover nobody walks yet)
      if (dt > 0 || !w) say(w);
      const far = p.x > (near.cave ? 1050 : 1150); if (fromCity && far !== near.cave) { near.cave = far; show(far); }
      if (S.city) { const on = (joined || fromCity) && Math.hypot(p.x - 500, p.z + 200) < 3000; roots.city.visible = on; if (on) S.city.update(t, dt, cam, leads === 'city', due > 0 && dt > 0); }
      if (S.cave && (roots.cave.visible || !fromCity)) { S.cave.update(t, dt, cam); if (near.mouth < 900 && (joined || !fromCity)) S.cave.walk.work(3); }
      const out = !S.cave || !roots.cave.visible || S.cave.sees.out; stage.land.visible = out && (fromCity || joined); valleyRoot.visible = joined && near.cave && out; east.visible = !(joined && near.cave);
      partsRoot.visible = !!parts && !!partsRoot.userData.ready && out && (fromCity ? joined && near.cave : true); if (partsRoot.visible) { parts.update(t, cam, false, !S.city); } else if (parts && near.moved && (near.cave || !fromCity)) parts.update(t, cam, false, !S.city); { const b = !!parts?.busy; if (laying && !b) fx = NaN; laying = b; }      // (laid out in slices while the rest is still coming)
      const inside = !!S.cave && near.mouth < 260 && roots.cave.visible; lens(inside ? 0.12 : 0.3, fromCity || joined ? 16000 : 9000);
      shadows();
    },
    applyColors(col, night, sky) {
      last = [col, night, sky]; k = share(); for (const s of ['city', 'cave']) S[s]?.applyColors(col, night, sky); parts?.applyColors(night, !S.city);
      const a = stage.city, b = stage.cave, { hemi, back, key } = lights, mix = MathUtils.lerp; back.intensity = key.intensity = 0;
      // (the cave's night is meant for its floodlit hall: out in the valley the moon lights the land as it does the city's)
      const l = S.city && S.cave ? k * (1 - 0.85 * night * smooth(near.mouth, 120, 700)) : k;
      sun.color.copy(a.sun.color).lerp(b.sun.color, l); sun.intensity = mix(a.sun.intensity, b.sun.intensity, l);
      hemi.color.copy(a.hemi.color).lerp(b.hemi.color, l); hemi.groundColor.copy(a.hemi.groundColor).lerp(b.hemi.groundColor, l); hemi.intensity = mix(a.hemi.intensity, b.hemi.intensity, l);
      scene.fog.color.copy(a.fog).lerp(b.fog, k); scene.fog.density = mix(a.density, b.density * (1 + 0.55 * smooth(near.mouth, 6, 60)), k); if (S.cave) renderer.toneMappingExposure = mix(1, b.exposure, k);
      if (S.city) stage.dir.set(0.933, 0.301, 0.198).normalize(); if (k > 0) { dirC.copy(S.cave.dir); if (S.city) stage.dir.lerp(dirC, k).normalize(); else stage.dir.copy(dirC); }
    },
  };
}
