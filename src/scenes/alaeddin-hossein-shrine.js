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
import { LIDS, LID_H, skipDark } from './alaeddin-hossein-shrine/light-skip.js';
import { TREES } from './alaeddin-hossein-shrine/grown.js';
import { OPEN } from './alaeddin-hossein-shrine/shapes.js';
import { LOG as WARM, USED, steps } from './alaeddin-hossein-shrine/warm.js';
import { begin, inTurn, ready } from './alaeddin-hossein-shrine/early.js';
import { EVEN, LOG, asItIs, even, lean } from './alaeddin-hossein-shrine/lean.js';
import { boxes, culler, named } from './alaeddin-hossein-shrine/cull.js';
import { framer } from './alaeddin-hossein-shrine/frame-cull.js';
import { build as hollows } from './alaeddin-hossein-shrine/hollows.js';
import { asker } from './alaeddin-hossein-shrine/ask-cull.js';
import { changed, emptyOut, hooksOf, stiller } from './alaeddin-hossein-shrine/idle.js';
import { UPPER, ZONES, arrivals } from './alaeddin-hossein-shrine/arrive.js';
import { barkOf } from '../lib/plants/barks.js';
import { atlas } from '../lib/plants/foliage/atlas.js';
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
  const put = (id) => { const L = buildParts(PARTS, { ctx }, [id]); Object.assign(P, L.out); Object.assign(B.times, L.times); }; if (!ALONE) begin(ctx, C.phone ? 1024 : 2048, C);
  if (ALONE) yield* steps(sel.want, sheets, put); else { yield* inTurn(first.filter((id) => id !== 'palms'), (ids) => steps(ids, sheets, put)); yield* ready(); yield* steps(['palms'], sheets, put); for (const id of first) { const o = P[id]; delete P[id]; P[id] = o; } }   // (put back in their own order, whoever came first)
  const calm = stiller(); asItIs(renderer); for (const o of Object.values(P)) { root.add(o); calm.keep(o); } skipDark(root); lean(root);
  let hooks = hooksOf(root), done = false, within = false; const moved = changed(), empty = emptyOut(), night = (col, n, sky) => { C.S.setNight(n, sky); hooks.applyColors(col, n, sky); C.S.dress(root, n); C.setLamps(C.U.uLamp.value); if (within || ALONE) inside(ctx).light(C.U.uLamp.value); };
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
  const dark = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide }), lids = LIDS.map(([x0, x1, z0, z1, flat]) => { const lid = new Mesh(flat ? new PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate(0, LID_H, (z0 + z1) / 2) : new BoxGeometry(x1 - x0, LID_H, z1 - z0).translate((x0 + x1) / 2, LID_H / 2, (z0 + z1) / 2), dark); lid.name = 'sun-lid'; lid.castShadow = true; lid.userData.noCollide = true; scene.add(lid); return lid; });
  // what is there only for the shadow or for the walking floor is left out of the picture itself: unseen, but each of these sheets went over the whole screen
  const unseen = (whole) => { for (const l of lids) l.visible = whole; base.visible = false; }, again = () => { for (const l of lids) l.visible = true; base.visible = true; };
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
  const AROUND = ['arcade', 'shops', 'lanes', 'court-things', 'tea-house', 'streets', 'traffic', 'east-court', 'east-yard', 'car-parks', 'back-grounds', 'yard-trees']; const POSTS = []; let frames = 0;
  // the rest comes in small steps (arrive.js, warm.js), some milliseconds a frame, so the page never stands still: what the eye is at first, then the nearest.
  // A part is hidden until its shaders are there, and the walking floors are told of it with its floors, walls and posts together
  const OUT = [...AROUND, 'city', 'gate'], wrap = { S: C.M, I: () => { within = true; return inside(ctx).M; } }, coming = new Set(), told = {}, EYES = { traffic: (o) => o, pilgrims: (o) => o, seminary: (o) => o.userData.garden };
  for (const [k, o] of Object.entries(P)) told[k] = o;
  const more = (id) => { if (!OUT.includes(id)) within = true; const L = buildParts(PARTS, { ctx }, [id]), o = L.out[id]; Object.assign(B.times, L.times); o.visible = false; coming.add(id); P[id] = o; root.add(o); calm.keep(o); skipDark(o); lean(o); if (EYES[id]) EYES[id](o).userData.eye = eye; hooks.add(o); delete root.userData.shrineMats; if (last_) night(...last_); };
  const HOLLOW = { ...hollows(ctx), 'side-iwans': P.sides.userData.shell }; for (const k of ['tomb', 'rooms']) root.add(HOLLOW[k]);   // plain closed boxes behind the openings one looks into, until the room itself is there
  let shadowDue = false, shadowAt = 0; const shown = (id) => { coming.delete(id); const o = P[id]; o.userData.noWarm = false; if (HELD.has(id)) letGo(id, false); cull.add(id, o); frame.add(id, o); HOLLOW[id]?.removeFromParent(); if (OUT.includes(id) || id === 'side-iwans') { if (id === 'yard-trees') shade(); shadowDue = true; } };
  const tell = (ids) => { for (const id of ids) { told[id] = P[id]; POSTS.push(...(P[id].userData.posts || [])); } const has = (L) => ids.some((id) => L.includes(id)); if (ids.some((id) => ZONES.some((z) => z.parts.includes(id)) || P[id].userData.posts)) EX.stale?.(); if (has(UPPER.u) && EX.levels[0].ready()) EX.levels[0].stale?.(); if (has(UPPER.r) && EX.levels[1].ready()) EX.levels[1].stale?.(); };
  let come = () => 0; ctx.later?.(new Promise((f) => { come = f; }), 'the rest of the shrine');
  (ctx.shown || Promise.resolve()).then(() => cull.more()).catch(() => {});
  const HOLD = DEBUG && q.get('hold')?.split(',');   // ?hold=tomb,gate: these never come, for the checks of the walk
  // A phone's card makes one shader after another, some 0.13 s each, and the loading page waits for them (30 Dec 2026: 31 s of 77 on the owner's phone). Those of rooms far from the way in are asked for
  // only when one comes within NEAR metres of them, wants to go there by the map, or stands still for a while; until then such a part is built, but hidden, and no other list of shaders takes it (noWarm)
  const REST = new Set(C.phone && !HOLD && !cam0 ? ['south-hall', 'pier-hall', 'nave', 'pilgrims', 'library', 'observatory', 'roof-plant'] : []), HELD = new Map(), NEAR = 26, STILL = 8; const HASTE = new Set(); let stood = 0, busy = null, rest = null; const lastEye = new Vector3();
  const shades = async (id, soon) => { even(P[id], C.S.env.day);
    if (!REST.has(id)) { if (veiled()) { const w = ctx.warm(P[id], true); if (await Promise.race([w.then(() => true), new Promise((f) => HASTE.add(f))])) return; w.drop?.(); } return ctx.warm(P[id], soon); }
    P[id].userData.noWarm = true; soon = await new Promise((f) => { HELD.set(id, f); arrived(); }); P[id].userData.noWarm = false; busy = id; await Promise.race([ctx.warm(P[id], soon), new Promise((f) => setTimeout(f, 8000))]); if (busy === id) busy = null; };
  // everything but those held back is there: the loading page need not wait longer
  // what is done once when all is built (hooks, light, shadows, the lists of what is seen): behind the loading page, not when the last hall held back is shown, for then somebody walks (0.24 and 0.38 s in one picture each on a slowed phone)
  let rounded = false; const round = () => { if (rounded) { if (eye.y > 10) shadowDue = true; return; } rounded = true; cull.ready(); for (const [k, o] of Object.entries(P)) frame.add(k, o); hooks = hooksOf(root); delete root.userData.shrineMats; shade(); renderer.shadowMap.needsUpdate = true; if (last_) night(...last_); };
  const arrived = () => { if (rounded || A.due || [...coming].some((id) => !HELD.has(id))) return; round(); come(); }, letGo = (id, soon) => { HELD.get(id)(soon); HELD.delete(id); };
  const release = (dt) => { if (!HELD.size) return; stood = eye.distanceToSquared(lastEye) < 1e-4 ? stood + dt : 0; lastEye.copy(eye); for (const id of [...HELD.keys()]) if (A.asks(id)) letGo(id, true); if (globalThis.__ld && globalThis.__ld.stage !== 'done') return; if (!rest) ctx.later?.(new Promise((f) => { rest = f; }), 'the halls');
    if (busy) return; let id = null, d0 = stood > STILL || document.hidden ? Infinity : NEAR; for (const k of HELD.keys()) { const d = A.far(k, eye); if (d < d0) { d0 = d; id = k; } } if (id) letGo(id, false); };
  const A = arrivals({ patience: HOLD ? 1e9 : (id) => (REST.has(id) ? 1e9 : 6000), late: LATER, held: (id) => OPEN.has(id) || (id === 'yard-trees' && ['city', ...TREES].some((k) => OPEN.has(k))), make: (id) => steps([id], wrap, more, (k) => { const s = PARTS.find((q) => q.meta.id === k)?.slow; return s && { ahead: () => s.ahead(ctx), drop: s.drop }; }), ready: (id, soon) => ((HOLD && HOLD.includes(id)) ? new Promise(() => {}) : shades(id, soon)).then(() => { shown(id); arrived(); }), told: tell, all: () => { if (done) return; done = true; come(); rest?.(); for (const id of [...coming]) shown(id); round(); } });
  const ensure = () => { if (!done) { A.must(); for (const id of [...coming]) shown(id); } };
  // a phone's tall opening view is taken from outside the street gate, which would hide the shrine: there it is left out, until one walks
  let tall = false; const walking = () => !tall || eye.distanceTo(PHONE) > 3, PHONE = new Vector3(-2, 3.2, 90);
  let last_ = null, inTomb = 0, deepIn = 0, indoor = 0, room = 0, yard = 0, gal = 0; const cull = culler(P), ask = q.has('noask') ? null : asker(renderer), frame = framer(ask); if (ask) scene.add(ask.speck); for (const [k, o] of Object.entries(P)) frame.add(k, o);
  // the walking grid reads only what is visible: what the floors know of is shown for that moment, and hidden again before the next picture is drawn
  let bare = false; const reveal = () => { bare = true; frame.back(); cull.all(); for (const o of Object.values(told)) { o.visible = true; for (const c of o.children) c.visible = true; } }, on = (k, v) => { const o = P[k]; if (o) o.visible = v && !coming.has(k); };
  const here = () => { if (eye.y < 4) { const ids = A.need(eye.toArray(), null, false, 0).filter((id) => !A.known.has(id)); if (ids.length) { A.must(ids); for (const id of ids) if (coming.has(id)) shown(id); } } reveal(); };   // (whoever got here without waiting)
  // the shadow map covers 116 m: it stands over the front court, and follows the eye in 24 m steps when that leaves it
  // from the air it reaches 150 m to each side and lies ahead of the eye, so the houses and the street trees keep their shadows
  let wide = false; const shade = () => P['yard-trees']?.userData.shadows(mid.x, mid.z, wide ? 150 : 58), follow = () => { const e = eye, high = e.y > 26, far = high || (walking() && (e.x > 34 || e.z < -34 || e.x < -46 || e.z > 84)), g = high ? Math.min(110, e.y * Math.hypot(gaze.x, gaze.z) / Math.max(0.2, -gaze.y)) / (Math.hypot(gaze.x, gaze.z) || 1) : 0, X = far ? Math.round((e.x + gaze.x * g) / 24) * 24 : 0, Z = far ? Math.round((e.z - 8 + gaze.z * g) / 24) * 24 : 12; if (X === mid.x && Z === mid.z && high === wide) return; if (high !== wide) { wide = high; const k = high ? 150 : 58; sc.left = sc.bottom = -k; sc.right = sc.top = k; sun.shadow.normalBias = high ? 0.11 : 0.045; sc.updateProjectionMatrix(); } mid.set(X, 6, Z); sun.position.copy(mid).addScaledVector(last.lengthSq() ? last : SUN_DIR, 220); sun.target.position.copy(mid); sun.target.updateMatrixWorld(); shade(); renderer.shadowMap.needsUpdate = true; };
  const show = () => { const e = eye, y = e.y < 12.6, tomb = y && Math.abs(e.x) < 9.1 && e.z < (Math.abs(e.x) < 2.9 ? 5.9 : 5.4) && e.z > -9, hall = y && inHall(e.x, e.z, -0.1), alley = y && Math.abs(e.x) < 13.2 && e.z < 11.4 && e.z > -9, near = Math.abs(e.x) < 40 && e.z < 40 && e.z > -40 && e.y < 22;
    indoor = tomb || hall ? 1 : alley ? 0.6 : 0; inTomb = tomb ? 1 : hall && e.z < -33 ? 0.95 - 0.95 * C.U.uLamp.value : 0; gal = e.y > 6.3 && e.y < 10 && Math.abs(e.x) < 10.6 && e.z > 7.6 && e.z < 12.4 ? 1 : 0; const deep = tomb || hall || alley || (y && Math.abs(e.x) < 9 && e.z < 30 && e.z > 0);
    on('porticos', near && !(hall && Math.abs(e.x) > 16)); for (const k of ['tomb', 'zarih', 'furnish']) on(k, deep); for (const k of ['inner-dome', 'crystal']) on(k, deep); on('south-hall', hall); for (const k of ['pier-hall', 'nave']) on(k, (tomb || hall || alley) && e.z > -58); on('pilgrims', deep);
    const out = !(tomb || hall); for (const k of ['city', 'square', 'palms', 'roofline', 'minarets', 'pigeons', 'visitors', 'buildings', 'dome', 'sides', 'side-iwans', 'hall']) on(k, out); on('gate', out && !(tall && !walking())); for (const k of ['front', 'kilim']) on(k, out || e.z > -4);
    for (const k of AROUND) on(k, out); // the set view sees none of these, on the widest screens either (measured part by part)
    for (const k of ['observatory', 'roof-plant']) on(k, out && !(e.z > 14 && e.y < 9)); on('rooms', true); on('library', true); on('stairs', Math.abs(e.x) < 14 && e.z > 3 && e.z < 40 && e.y < 24); on('seminary', out); const by = (o, r) => { const b = o.userData.box; o.visible = !!b && e.x > b[0] - r && e.x < b[1] + r && e.y < b[3] + 6 && e.z > b[4] - r && e.z < b[5] + r; }; for (const o of P.rooms?.children || []) { by(o, o.name === 'north-hall' ? (e.z < -38 ? 20 : 0) : 22); if (o.name !== 'north-hall' && !out) o.visible = false; } for (const o of P.library?.children || []) if (o.userData.box) by(o, 24);
    { const set = Math.abs(e.x + 4.2) < 1.4 && e.z > 76 && e.z < 78 && gaze.z < -0.97; if (set) for (const k of ['traffic', 'back-grounds', 'east-court', 'car-parks', 'yard-trees', 'streets', 'city', 'seminary', 'kilim', 'lanes']) on(k, false); for (const g of P.visitors.userData.away) g.visible = !set; } };
  // the tomb chamber, and by day the great hall, is far darker than the court, a camera's eye does not make up for it (int2015-1 from its own spot: middle tone 48, ours was 83; the great hall by day: int2015-2, 54 and 88, its windows near white; with its lamps lit it is bright, dh-hall-bays; the halls of piers are bright on all their pictures, dh-pierhall-1 to -10, os1972): its picture is taken with less light, only for the length of the drawing, for the sky's own exposure is reckoned from what stands there
  let bright = 0; scene.onAfterRender = () => { again(); if (bright) { renderer.toneMappingExposure = bright; bright = 0; } };
  // what cannot be seen from here, this way, is left out: settled with the eye of the very picture being drawn, so nothing comes a frame late
  const at = new Vector3(), way = new Vector3(), NOBOX = q.has('nobox'); scene.onBeforeRender = (r, s, c, target) => { if (target || !c.isPerspectiveCamera) return; if (deepIn > 0) { bright = renderer.toneMappingExposure; renderer.toneMappingExposure = bright * (1 - 0.33 * deepIn); } const whole = renderer.shadowMap.needsUpdate; unseen(whole); frame.back(); empty(P, whole); if (q.has('allseen')) return; at.setFromMatrixPosition(c.matrixWorld); c.getWorldDirection(way); if (bare) { bare = false; show(); } cull.see(at, whole, way, c, tall); if (!NOBOX) frame.see(c, whole); };
  const ms = Math.round(performance.now() - t0); if (DEBUG) { window.__alaeddin = { late: A, finish: ensure, get done() { return done; }, lean: LOG, even: EVEN, warm: WARM, used: USED, scene, P, times: B.times, ms, sun, C, cull, frame, ask, named, boxes, camera, rule: (e, t) => { eye.copy(e); if (t !== undefined) tall = !!t; follow(); show(); }, info: renderer.info, renderer, get mats() { return inside(ctx).M; }, probe: () => import('./alaeddin-hossein-shrine/room-probe.js') }; console.log('alaeddin-hossein-shrine build', ms, 'ms', JSON.stringify(B.times)); }
  // away from the front court the eye opens to the shade: there one looks at sides the sun does not reach (daylight pictures of the court and the town: v-v7203t2-155, v-vwb408k-105.2)
  const open = () => { const e = eye; return !indoor && walking() && (e.y > 18 || (e.x > 20 && e.z < 34) || (e.z < -10 && e.x > -36)) ? 1 : 0; }, hemi = () => { const k = C.U.uLamp.value; lights.hemi.intensity = MathUtils.lerp(1.05 + 0.95 * yard, 0.42, k) * (1 - 0.62 * room); };
  // what the walking floors are made of: only what they were told of (`told`), the ground of all else shut by plates (arrive.js)
  // while the loading page still stands before the scene and waits for what comes later (src/pages/loading.js, `behind`), nobody sees a picture stand still: all the time goes into building
  const veiled = () => { const L = globalThis.__ld; return !!L?.behind && L.stage !== 'done'; };
  const T = told, walls = (...ids) => ids.flatMap((k) => T[k]?.userData.walls || []), lying = () => [...floors, ...LATER.flatMap((k) => T[k]?.userData.floors || [])];
  const EX = {
    arriving: (pos, level) => A.at(pos, level), arriveMax: 180,
    bounds: [[-64, 37], [-52, 41], [-31, 82], [-35, 100], [-57, 110.8], [-64, 110.6], [-64, 131.2], [-31, 131.8], [-24, 131.6], [0, 120], [25, 119.3], [56, 122], [73, 124.4], [105, 130.8], [150, 139.6], [150, 121], [105, 112], [92, 109], [64, 101], [65.6, 40], [106, 34.6], [120.6, 22], [121, -86], [88, -108], [87, -134], [74, -134], [73, -104], [36, -119], [-52, -128], [-56, -60], [-54, -26], [-64, -26]],
    ground: () => { here(); return lying(); }, solids: () => { reveal(); return [T.front, T.sides, T['side-iwans'], T.hall, T.minarets, T.buildings, T.court.children[1], T.square, T.gate, T.palms, T.porticos, T.tomb, T.zarih, T.furnish, T['south-hall'], T['pier-hall'], T.nave, ...walls('stairs', ...AROUND, 'seminary', 'rooms', 'library'), A.plates()].filter(Boolean); },
    // the galleries behind the front's upper arches, and the roof; the stairs belong to both floors they join
    levels: [{ id: 'u', ready: () => UPPER.u.every((k) => T[k]), bounds: [[-11, 13], [11, 13], [11, 5], [-11, 5]], ground: () => { reveal(); return [...T.front.userData.upper, ...T.stairs.userData.upper]; }, solids: () => { reveal(); return [T.front, ...walls('stairs')]; } },
      { id: 'r', ready: () => UPPER.r.every((k) => T[k]), bounds: [[-13.2, 11.2], [13.2, 11.2], [13.2, -8.6], [24.4, -8.6], [24.4, -82.5], [16.5, -88], [-25, -87.2], [-25, -8.6], [-13.2, -8.6]], ground: () => { reveal(); return [...T.hall.userData.roof, ...T.stairs.userData.roof, T.observatory.userData.floor].filter(Boolean); }, solids: () => { reveal(); return [T.dome, T.hall, T.roofline, ...walls('observatory'), T['roof-plant'], ...walls('stairs')]; } }],
    posts: POSTS, eye: 1.6, step: 0.5, head: 2.0, fly: { maxY: 75, up: 18 }, debug: DEBUG,
  };
  for (const o of Object.values(P)) even(o, C.S.env.day); even(scene, C.S.env.day, false);
  return {
    camera: { pos: new Vector3(...VIEW.pos), look: new Vector3(...VIEW.look), fov: VIEW.fov },
    sky: { heading: NORTH, lim: 3.4, clouds: 'cirrus' }, flock: { yMin: 30, yMax: 44, zMin: -60, zMax: -20 },
    update(t, dt, cam) {
      release(dt);
      if (HASTE.size && !veiled()) { for (const f of HASTE) f(false); HASTE.clear(); }   // (behind the bar somebody waits for the shaders, so they come without a pause; what is left when it goes comes at leisure)
      if (cam0) { cam.position.set(cam0[0], cam0[1], cam0[2]); cam.lookAt(cam0[3], cam0[4], cam0[5]); if (cam0[6] && cam.fov !== cam0[6]) { cam.fov = cam0[6]; cam.updateProjectionMatrix(); } }
      tall = !cam0 && cam.aspect < 0.8 && !cam.userData.visitor; if (!cam0 && tall) { const d = [cam.position.x - VIEW.pos[0], cam.position.y - VIEW.pos[1], cam.position.z - VIEW.pos[2]]; cam.position.set(-2 + d[0], 3.2 + d[1], 90 + d[2]); cam.lookAt(-0.3, 13.4, 0); }   // a phone's tall frame: from the far side of the square, so that both minarets stand in it
      if (!done) { if (cam0) ensure(); else if (veiled()) A.work(120, eye, gaze); else if (++frames > 8 && (A.waited || frames % 2 === 0)) A.work(A.waited ? Math.min(100, Math.max(16, dt * 700)) : 6, eye, gaze); } if (shadowDue && t - shadowAt > 1.5) { shadowDue = false; shadowAt = t; renderer.shadowMap.needsUpdate = true; } if (cam0) { eye.copy(cam.position); cam.getWorldDirection(gaze); } follow(); show(); room = cam0 ? indoor : room + (indoor - room) * Math.min(1, dt * 2.5); deepIn = cam0 ? inTomb : Math.abs(inTomb - deepIn) < 0.004 ? inTomb : deepIn + (inTomb - deepIn) * Math.min(1, dt * 1.6); { const o = open(), y0 = yard; yard = cam0 ? o : yard + (o - yard) * Math.min(1, dt * 1.6); if (y0 !== yard) hemi(); }
      { const u = C.uGal.value; u.x = cam0 ? gal : u.x + (gal - u.x) * Math.min(1, dt * 3); }
      calm.next(); place(dt); hooks.update(t, dt, cam);
    },
    applyColors(col, n, sky) {
      last_ = [col, n, sky];
      if (sky?.sunDir) {   // the front looks away from the drawn sun (which the sky eases into the frame): the light keeps that sun's side and height, but falls on the front, as the true sun does here from morning to evening
        const d = n < 0.5 ? sky.sunDir : sky.moonDir; aim.set(MathUtils.clamp(d.x * 1.3, -0.75, 0.75), Math.max(0.3, d.y), 0.62).normalize(); if (aim.distanceTo(last) > 0.004) { last.copy(aim); sun.position.copy(mid).addScaledVector(aim, 220); renderer.shadowMap.needsUpdate = true; } }
      if (moved(col, n, sky, C.count + (within ? inside(ctx).count : 0))) night(col, n, sky); const k = C.U.uLamp.value; haze.copy(col.sky3).lerp(H.haze, 0.35 * (1 - n)); scene.fog.color.copy(haze);
      sun.color.copy(H.sun).lerp(H.moon, n); sun.intensity = MathUtils.lerp(3.35, 0.28, n); lights.hemi.color.copy(H.sky).lerp(H.skyN, k); lights.hemi.groundColor.copy(H.ground).lerp(H.groundN, k); hemi();
      for (const l of lamps) l.intensity = l.userData.k * k * dim * (1 - 0.9 * indoor);
    },
    explore: EX,
  };
}
export default {
  id: 'alaeddin-hossein-shrine', label: { province: 'فارس', city: 'شیراز', place: 'امامزاده سید علاءالدین حسین (ع)' }, build,
  sitemap: () => import('./alaeddin-hossein-shrine/sitemap.js'),
  sheets: (ctx, name) => (name.startsWith('in-') ? inside(ctx).M[name.slice(3)] : shared(ctx).M[name]),   // asks for one drawn sheet by its name (src/cooked)
};
