// Explore mode: walk (or fly) freely through a scene that opts in, from the view it opens in and back again.
// A scene opts in by returning `explore` from build() (see src/scenes/README.md, "Explore"). view.js's show() wraps
// every scene with withExplore(); the view it returns then has `view.explore` (null for scenes that do not opt in):
//   view.explore.enter() / .exit() / .toggle()     go in (from the current view) / fly back to the scene's set view
//   view.explore.start()                            go in once the grid and the shaders are ready, the view going on meanwhile
//                                                   (a promise; `state` is 'starting' until then; toggle() uses it)
//   view.explore.setFly(true|false)                 an overview: a higher eye, free, below a ceiling
//   view.explore.active, .fly, .onchange = (ctl) => {}
//   view.explore.goto([x, y, z], yaw, pitch)      go there (entering first if need be): a short flight to the nearest
//                                                   place to stand at (x, z); y well above the ground there means fly;
//                                                   an optional 4th argument, a floor's id or { fly, level }
//   view.explore.stay(other.at())                  stand where another view's visitor stands: the same place in another era
//   view.explore.hold = true                        its keys wait (the full site map is open and takes them)
//   view.explore.level                              the id of the floor underfoot (cfg.levels; 'g' without them)
//   view.explore.camera                             the camera (where the eye is and where it looks, any time)
// Walking keeps the eye `eye` metres above what is underfoot, climbs steps, and is stopped by walls, columns, edges
// and the bounds. All of that is read once (on the first enter) into two grids over the bounds:
//   - a height field of the `ground` objects: one top-down orthographic render of their world height into a
//     texture (no per-triangle raycasts), so steps, landings, wall tops and edges are exact to a cell;
//   - the `solids`, cell by cell (explore-solids.js): where a triangle reaches into the body's band (from `step` to `head`
//     above the ground of that cell) the cell is blocked, where it is low and flat (a boardwalk, a plinth step) it raises
//     the ground, and where it is above the head (a lintel, an arch) it is ignored, so doorways stay open. Solids are
//     read from the scene graph as it is when exploring starts, and read again if they change (parts that build later
//     count as they appear) or if one hidden till then is shown near the visitor (shownLater).
// Several floors (`levels`): each floor has these two grids of its own, made when it is first needed. A stair is given
// in the ground of both floors it joins; where the floor underfoot ends and another goes on within a step, the walk
// carries over to it.
// A land too wide for a grid (`terrain`, a whole island) gives its ground as a function instead: `terrain: { height(x, z),
// blocked(x, z, h) }`, true to the metre anywhere inside the bounds, no grid made; further `levels` may still have grids.
// A world too large to be there all at once: a floor may arrive late (`ready: false` on it, until it is there) or change (`stale()`: its
// ground, solids, box and grid are read again, in slices, the old ones serving meanwhile), and `arriving(pos, level)` may give a
// promise for a place one jumps to that is still being fetched: one is on the way there at once, hovers before it and comes down when it is ready (explore-way.js,
// explore-wait.js). While somebody explores nothing ever covers the picture and no input is refused (owner, 27 Dec 2026).
// A move is allowed when the ground under the body's ring rises or falls by less than `step` and nothing blocks it;
// otherwise it slides along the wall. No head bob; gentle damping on walking and looking. Flying goes through everything (owner,
// 23 Dec 2026): walls, roofs and hills; only the ends of the world hold it: a little beyond the bounds, `fly.maxY`, the lowest ground.
import { Vector3, Quaternion, Euler, Matrix4, MathUtils, OrthographicCamera, WebGLRenderTarget, NearestFilter, Color, Box3, Raycaster, Sphere } from 'three';
import { solidsOnGrid, levelOf } from './explore-solids.js';
import { inMass } from './explore-mass.js';
import { asked, watch, sign, dip, COMING, FAILED, SLOWLY, BESIDE, ALOFT } from './explore-wait.js';
import { hover as hoverAt, onward, roofOver, topAt, toward } from './explore-way.js';
import { ease, pace, sight, zoomer } from './explore-zoom.js';
import { keyOf, postKey, NOT_YET } from './explore-ready.js';
import { floorsHere } from './cooked/floors.js';
import { skyline, nearAt, shadersOf, heights, heightOf, readBack, resting } from './explore-near.js';

// view.js: wrap a scene so that its build() result, if it has `explore`, gets a controller (hook.ctl)
// Scenes that read the visitor's eye themselves as a frame is drawn, and compare it in update() with the set view the
// camera then stood at: they still get the set view, as `explore: { updateFrom: 'set' }` asks for.
const OWN_EYE = new Set(['masjid-al-haram', 'hormuz-island', 'sabalan']);

export function withExplore(def, hook) {
  return { ...def, *build(ctx) {
    let r = def.build(ctx); if (typeof r?.next === 'function') r = yield* r;   // (a build that pauses between its parts: engine.js)
    if (!r || !r.explore) return r;
    const ctl = explorer(ctx, r.explore, def.id);
    ctl.updateFrom = r.explore.updateFrom ?? (OWN_EYE.has(def.id) ? 'set' : 'visitor');
    const up = r.update;
    // the engine has just put the camera at the set view: while exploring, the scene's update() gets it where the visitor
    // is (level of detail, near(), shadows that follow); whatever the scene then does to it does not move the visitor
    // (`cam.userData.visitor`: true then, so that a scene leaves its framing for tall screens to the set view)
    r.update = (t, dt, cam) => { ctl.afterPicture(); if (ctl.toPeek && ctx.peek) peek(t, cam); cam.userData.visitor = ctl.updateFrom === 'visitor' && ctl.state === 'on'; if (ctl.updateFrom === 'visitor') ctl.put(cam); if (up) up(t, dt, cam); ctl.update(t, dt, cam); };
    // the place one is on the way to, looked at from where one will stand there, before the picture of where one is: its shaders and pictures are asked for, and what still
    // lacks one is counted (engine.js, ctx.peek); one comes down when nothing does
    const eye = new Vector3(), turn = new Quaternion(); function peek(t, cam) {
      const { pos, yaw, pitch, fov } = ctl.toPeek, f = cam.fov, v = cam.userData.visitor, t0 = performance.now(); eye.copy(cam.position); turn.copy(cam.quaternion); let n = null;
      try { cam.position.copy(pos); cam.quaternion.setFromEuler(new Euler(pitch, yaw, 0, 'YXZ')); cam.fov = fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.userData.visitor = true;
        const own = () => { if (up && ctl.updateFrom === 'visitor') up(t, 0, cam); }; own(); ctx.peek(true); own(); n = ctx.peek(); }   // (twice: some scenes note the eye as a picture is drawn, and go by it in the next update())
      finally { cam.position.copy(eye); cam.quaternion.copy(turn); cam.fov = f; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.userData.visitor = v; ctl.put(cam); ctx.peek(true); ctl.peeked(n, performance.now() - t0); }
    }
    r.exploring = () => (ctl.state !== 'on' ? 0 : ctl.moved ? 2 : 1);   // the sky (src/lib/sky.js): on foot the sun and the moon at their true places; 2: at once
    r.aloft = () => ctl.state === 'on' && ctl.fly;   // (the engine draws the shadow map less often then)
    r.resting = () => resting(ctx.renderer);   // (the engine leaves this picture out: the card is to come to the end of its work, explore-near.js)
    hook.ctl = ctl;
    return r;
  } };
}

const LAYER = 31, TAU = Math.PI * 2;
const FA = {
  desk: ['برای نگاه کردن بکشید', 'با W A S D یا کلیدهای پیکان راه بروید، با Shift تندتر', 'با چرخ موس یا + و − جلو و عقب بروید', 'کلید F پرواز، کلید Esc بازگشت'],
  touch: ['با دستهٔ پایین چپ راه بروید', 'برای نگاه کردن جای دیگر را بکشید', 'با دو انگشت جلو و عقب بروید'],
};

export function explorer(ctx, cfg, id = null) {
  const { scene, camera, renderer } = ctx;
  const host = renderer.domElement.parentElement;
  const EYE = cfg.eye ?? 1.6, STEP = cfg.step ?? 0.5, HEAD = cfg.head ?? 2.0, R = cfg.radius ?? 0.35;
  const TURN = cfg.turn ?? 0, C = Math.cos(TURN), S = Math.sin(TURN);
  const FLY_MAX = cfg.fly?.maxY ?? Infinity, FLY_UP = cfg.fly?.up ?? 18;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const skyDome = scene.children.find((o) => o.isMesh && o.renderOrder === -10);

  // ------------------------------------------------------------------ the grids
  // grid frame: the world turned by TURN about y (gx = x C - z S, gz = x S + z C); cell (i, j) covers
  // gx0 + i*cell .. + cell, gz0 + j*cell .. + cell
  // G is the grid of the floor underfoot (cur); a scene without `levels` has just the one
  const LV = [{ id: cfg.levelId ?? 'g', ground: cfg.ground, solids: cfg.solids, posts: cfg.posts, bounds: cfg.bounds, cell: cfg.cell, terrain: cfg.terrain, src: cfg, G: null },
    ...(cfg.levels || []).map((l) => ({ bounds: cfg.bounds, cell: cfg.cell, ...l, src: l, G: null }))];
  // Floors that arrive late or change (the scene's own objects are `src`): `ready` there, a value or a function, is read again and again; while
  // it is false the floor does not exist. `stale()`, put on that object, says that what it lists has changed.
  const says = (L) => { const r = L.src.ready; return r == null || !!(typeof r === 'function' ? r.call(L.src) : r); };
  let air = null, low = null, lowOf = '', remade = false;
  const quit1 = (j) => { try { j?.it?.return?.(); } catch { /* it is running: it ends by itself */ } };   // a half-made grid given up lets go of its picture on the card
  function stale(L) {
    const { src } = L; for (const k of ['ground', 'solids', 'posts', 'terrain']) L[k] = src[k]; L.bounds = src.bounds ?? cfg.bounds; L.cell = src.cell ?? cfg.cell;
    L.ver++; quit1(L.job); quit1(L.near); L.job = L.near = null; air = null;   // (a half-made grid is of what was there before)
  }
  for (const L of LV) { L.ver = 0; L.late = false; L.here = says(L); L.stale = () => stale(L); if (Object.isExtensible(L.src)) L.src.stale = L.stale; }
  const isReady = (L) => {
    const r = says(L); if (r === L.here) return r; L.here = r;
    if (r) { L.late = state === 'on'; stale(L); } else { quit1(L.job); quit1(L.near); L.job = L.near = L.G = L.box = null; if (L === cur) remade = true; }
    return r;
  };
  // Floors made beforehand (explore-ready.js, cooked/floors.js: phones). Such a floor is the finished one. It is taken when all it was read from is listed now, or when what is still to
  // come is shut by a mesh called `not-yet` among the solids (a scene that has shut once goes on being believed: what it opens is true ground); what is listed and was not there then (that mesh, a thing that came later) is laid over it. Anything else: the floor is read as ever.
  const made = id && floorsHere(id, ctx.era), madeOf = (L) => made?.floors.find((f) => f.id === L.id && f.era === (ctx.era ?? null));
  function frameOf(L) {   // the cells of a floor: { B: its bounds in the grid's frame, cell, gx0, gz0, nx, nz }
    const B = L.bounds.map(([x, z]) => [x * C - z * S, x * S + z * C]), X = B.map((p) => p[0]), Z = B.map((p) => p[1]), gx0 = Math.min(...X) - 1, gx1 = Math.max(...X) + 1, gz0 = Math.min(...Z) - 1, gz1 = Math.max(...Z) + 1, most = Math.min(4096, renderer.capabilities.maxTextureSize);
    const cell = Math.max(L.cell ?? 0.125, (gx1 - gx0) / most, (gz1 - gz0) / most); return { B, cell, gx0, gz0, nx: Math.ceil((gx1 - gx0) / cell), nz: Math.ceil((gz1 - gz0) / cell) };
  }
  const meshes = (list, f) => { for (const o of list) o.traverse((m) => { if (m.isMesh && m.geometry?.attributes.position) f(m); }); };
  // does the floor made beforehand hold for what is there now? -> { f, extra: what is to be laid over it, posts, mark } or null (asked again when the floor's things have changed, `anew`)
  function ready(L, anew) {
    if (!made?.floors.length || L.terrain || !L.here) return null; if (!anew && L.madeVer === L.ver) return L.made; L.madeVer = L.ver; L.made = null; const f = madeOf(L); if (!f) return null; if (!f.grid) { if (!f.bad) { f.open(); L.madeVer = -1; } return null; }   // (unpacked beside the page: a moment)
    const F = frameOf(L), near0 = (a, b) => Math.abs(a - b) < 1e-3; if (F.nx !== f.nx || F.nz !== f.nz || !near0(F.gx0, f.gx0) || !near0(F.gz0, f.gz0)) return null;
    const ground = groundOf(L), had = L.G?.read, now = solidsNow(L, had?.made === f ? had : null), solids = solidList(L); scene.updateMatrixWorld(true); const G0 = new Set(), S0 = new Set(), extra = []; let odd = 0;
    meshes(ground, (m) => { const k = keyOf(m); if (f.ground.has(k)) G0.add(k); else if (!m.userData.noCollide && !hidden(m)) odd++; });
    meshes(solids, (m) => { if (m.name !== NOT_YET) { const k = keyOf(m); if (f.solids.has(k)) S0.add(k); } }); let shut = false, mark = 0;
    for (const m of now.all) { const k = keyOf(m), n = m.name === NOT_YET; shut ||= n; if (n || !f.solids.has(k)) { extra.push(m); mark = (Math.imul(mark, 31) + k) | 0; } }
    const posts = (L.posts || []).filter((q) => !f.posts.has(postKey(q))); for (const q of posts) mark = (Math.imul(mark, 31) + postKey(q)) | 0;
    L.madeSays = { ground: [G0.size, f.ground.size, odd], solids: [S0.size, f.solids.size, extra.length], shut }; L.shuts ||= shut; if (odd || (!L.shuts && (G0.size < f.ground.size || S0.size < f.solids.size))) return null;
    L.box = new Box3(new Vector3(...f.box.slice(0, 3)), new Vector3(...f.box.slice(3))); return (L.made = { f, F, extra, posts, mark, sig: now.sig });
  }
  function* readySteps(L, job, { f, F, extra, posts, mark, sig }) {
    const t0 = performance.now(), ver = L.ver, was = L.G, read = { made: f, has: (o) => (o.name !== NOT_YET && f.solids.has(keyOf(o))) || more.has(o) }, more = new WeakSet(extra); job.what = 'made beforehand';
    if (was?.read?.made === f && was.mark === mark) { was.ver = was.now = ver; was.sig = sig; was.read = read; was.checked = t0; return 'same'; }
    const { H, blk } = f.grid, g = { ver, now: ver, patch: null, nx: f.nx, nz: f.nz, cell: F.cell, gx0: F.gx0, gz0: F.gz0, H, blk, sig, mark, raised: null, low: f.low ?? Infinity, readMs: 0, tris: 0, checked: t0, get H0() { return drawn(this); } };
    if (extra.length || posts.length) yield* solidSteps({ ...L, posts, first: L === LV[0] }, g, job, { sig, all: extra }, true);
    g.read = read; g.ms = Math.round(performance.now() - t0); L.G = g;   // (what is laid over it goes into copies: the grid as it was made stays with `f`, and serves again)
    if (cfg.debug) console.log('explore grid', L.id, 'made beforehand', g.nx, 'x', g.nz, 'laid over it', extra.length, g.ms, 'ms');
  }
  const old = (L) => !!L.G && L.G.ver !== undefined && L.G.ver !== L.ver;
  // while one walks or flies (`moving`: within update()) a floor counts once its grid is there: the old one serves until then, the new one is made first of all,
  // in slices, and nothing stops. A jump, stepping in and landing need theirs at once.
  let moving = false, wanted = null;
  const there = (L) => isReady(L) && (!!L.G || (!L.late && !moving));   // (one that came while exploring counts once its grid is made, in slices)
  const want = (L) => { if (moving && !L.G && isReady(L)) wanted = L; };
  const first = () => (isReady(LV[0]) ? LV[0] : LV.find((l) => l.id === cfg.startLevel && isReady(l)) || LV.find(isReady) || LV[0]);
  const MANY = LV.length > 1;
  let G = null, cur = LV[0];
  // A scene asked for its floors and solids may show all it has, to hide it again in its next update(). Asked within update() that came to be drawn once: a shrine of nine courts and
  // sixteen halls was drawn whole behind its walls every 2 s, and all its sheets sent to the card (27 Dec 2026). With
  // `showsAll: true` what was shown before the asking is put back for that picture, and after it things are as the asking left them. Only for scenes that hide again in update(): one that does it as the picture is drawn, or keeps lists of what it hid (Alaeddin), does well by itself.
  let shown = null, turned = null, within = false;
  const ask = (f) => { if (cfg.showsAll && within && !shown) { shown = []; scene.traverse((o) => shown.push(o, o.visible)); } return f(); };
  function forPicture() { if (!shown) return; const T = []; for (let i = 0; i < shown.length; i += 2) { const o = shown[i], v = o.visible; if (v !== shown[i + 1]) { T.push(o, v); o.visible = !v; } } shown = null; if (T.length) turned = T; }
  function afterPicture() { if (!turned) return; for (let i = 0; i < turned.length; i += 2) turned[i].visible = turned[i + 1]; turned = null; }
  const groundOf = (L) => (typeof L.ground === 'function' ? ask(() => L.ground()) : L.ground || []).filter(Boolean);
  const solidList = (L = cur) => (typeof L.solids === 'function' ? ask(() => L.solids()) : L.solids || []).filter(Boolean);
  const signature = (L = cur) => { let n = 0; for (const o of solidList(L)) o.traverse((m) => { if (m.isMesh && m.geometry?.attributes.position) n += m.geometry.attributes.position.count * (m.count || 1) + 1; }); return n; };

  // A grid is made in bits, so that it can be made ahead while the view goes on (ahead() and start() below): `job` says when
  // to pause (job.until, ms) and job.rush that it is needed now, all at once. Nothing is changed until it is finished.
  const late = (job) => !job.rush && performance.now() > job.until;
  // work on floor L's grid (or on reading its solids again) for `ms`; true when it is done. No ms: finish it now.
  const claim = ctx.claim || (() => {});   // the scene's module-wide state is this view's (shared-state.js): its floors may ask which state of the place it is
  function work(L, ms = Infinity) {
    claim();
    if (L.job && !L.job.made && ready(L)) { quit1(L.job); L.job = null; }   // (begun before the ready one had come)
    const j = L.job || (L.job = { rush: false, until: 0, it: null }); if (!j.it) { const M = ready(L, true); j.whole = old(L); if (M) { j.made = true; j.it = readySteps(L, j, M); } else j.it = L.G && !j.whole ? solidSteps(L, L.G, j) : gridSteps(L, j); }
    j.rush = ms === Infinity; const t0 = performance.now(); j.until = t0 + ms;
    try { do { const q = j.it.next(); if (q.done) { if (L.job === j) L.job = null; if (L === cur) { G = L.G; if ((j.whole || j.had || j.made) && q.value !== 'same') remade = true; } return true; } } while (j.rush); } catch (e) { if (L.job === j) L.job = null; throw e; } finally { globalThis.__took?.(`floor ${L.id ?? 0} ${j.what || 'grid'}`, performance.now() - t0); }
    return false;
  }
  const buildGrid = () => work(cur);
  // A large floor is made in two steps: first a patch of it round where somebody is, or is going, then the whole of it while they walk (107 s before the
  // first step on a phone when the whole came first, 25 Dec 2026). A patch has the very cells of the whole grid; it counts as old (`ver` -1), so that the
  // whole one is made as after any change, a few ms a frame, and one patch follows another meanwhile, before its edge is reached.
  const HALF = 42, LARGE = 130, EDGE = 14;   // metres: half a patch's side, how wide a floor is made so, how near to its edge the next one is begun
  const large = (L) => { if (L.terrain || ready(L)) return false; if (L.wideOf !== L.bounds) { L.wideOf = L.bounds; const X = L.bounds.map((p) => p[0]), Z = L.bounds.map((p) => p[1]); L.wide = Math.max(Math.max(...X) - Math.min(...X), Math.max(...Z) - Math.min(...Z)) > LARGE; } return L.wide; };
  // is (x, z) on L's grid, `m` metres and more from an edge that is only the patch's?
  function covers(L, x, z, m = 3) {
    const g = L.G, P = g?.patch; if (!g) return false; if (!P) return true; const a = x * C - z * S - g.gx0, b = x * S + z * C - g.gz0;
    return (P.whole[0] || a >= m) && (P.whole[1] || a <= g.nx * g.cell - m) && (P.whole[2] || b >= m) && (P.whole[3] || b <= g.nz * g.cell - m);
  }
  const lacks = (L, x, z) => !L.G || !covers(L, x, z);
  // floor L round (x, z) for `ms` (no ms: now); true when one can stand there on what is true now. `again`: anew, though there is one (2: only its solids)
  function round(L, x, z, ms = Infinity, m = 3, again = 0) {
    claim(); if (!large(L)) return work(L, ms);
    if (!again && !L.near && L.G && (L.G.patch ? L.G.now === L.ver && covers(L, x, z, m) : !old(L))) return true;
    let j = L.near; if (j && (j.ver !== L.ver || Math.hypot(j.at[0] - x, j.at[1] - z) > HALF - m)) { quit1(j); j = null; }   // (things came, or they have gone elsewhere)
    if (!j) j = L.near = { at: [x, z], ver: L.ver, had: L.G?.patch && L.G.read, it: null, rush: false, until: 0 }; if (!j.it) { if (again === 2 && L.G?.patch && L.G.now === L.ver) j.had = L.G.read; j.it = again === 2 && L.G?.patch && L.G.now === L.ver ? solidSteps(L, L.G, j) : gridSteps(L, j); }
    const t0 = performance.now(); j.rush = ms === Infinity; j.until = t0 + ms;
    try {
      do { const q = j.it.next(); if (!q.done) continue; if (L.near === j) L.near = null; const was = L.G, g = q.value || was; if (was && !was.patch && !old(L)) return true;   // (the whole one was quicker)
        L.G = g; if (L === cur) { G = g; if (was && (was === g || was.sig !== g.sig || was.now !== g.now)) remade = true; } return true; } while (j.rush);
    } catch (e) { if (L.near === j) L.near = null; throw e; } finally { globalThis.__took?.(`floor ${L.id ?? 0} patch ${j.what || 'grid'}`, performance.now() - t0); }
    return false;
  }
  function readSolids() { quit1(cur.job); cur.job = null; work(cur); }   // (a half-read one may have begun before the change)

  // the ground of a grid as it was drawn, before solids raised some of it: all of it, or one cell
  function drawn(G) { if (!G.raised) return G.H; const h = G.H.slice(), { at, was } = G.raised; for (let i = 0; i < at.length; i++) h[at[i]] = was[i]; return h; }
  function drawnAt(G, q) { if (!G.raised) return G.H[q]; const { at, was } = G.raised; let a = 0, b = at.length; while (a < b) { const m = (a + b) >> 1; if (at[m] < q) a = m + 1; else b = m; } return at[a] === q ? was[a] : G.H[q]; }

  const soon = () => !!starting || (state === 'on' && !!trip);   // somebody stands waiting: before the first step, or on the way to a place not there yet
  function* gridSteps(L, job) {
    const t0 = performance.now(), ver = L.ver;
    if (L.terrain) { L.box = null; L.G = { ver, terrain: L.terrain, B: L.bounds, nx: 0, nz: 0, cell: 0, ms: 0, tris: 0, sig: signature(L), checked: t0 }; return; }
    let spent = 0, t1 = t0; const rest = () => { spent += performance.now() - t1; }, on = () => { t1 = performance.now(); };
    // (the sizes of its shapes a few at a time, three.js keeps them)
    if (!job.rush) { const all = []; for (const o of groundOf(L)) o.traverse((m) => { if (m.geometry?.attributes?.position) all.push(m); }); for (const m of all) { if (m.isInstancedMesh ? !m.boundingBox : !m.geometry.boundingBox) (m.isInstancedMesh ? m : m.geometry).computeBoundingBox(); if (late(job)) { rest(); yield; on(); } } }
    const ground = groundOf(L); scene.updateMatrixWorld(true);
    const B = L.bounds.map(([x, z]) => [x * C - z * S, x * S + z * C]);
    let cell = L.cell ?? 0.125;
    let gx0 = Math.min(...B.map((p) => p[0])) - 1, gx1 = Math.max(...B.map((p) => p[0])) + 1;
    let gz0 = Math.min(...B.map((p) => p[1])) - 1, gz1 = Math.max(...B.map((p) => p[1])) + 1;
    const maxTex = Math.min(4096, renderer.capabilities.maxTextureSize);
    cell = Math.max(cell, (gx1 - gx0) / maxTex, (gz1 - gz0) / maxTex);
    let nx = Math.ceil((gx1 - gx0) / cell), nz = Math.ceil((gz1 - gz0) / cell), patch = null;
    if (job.at) {   // only a patch of it, on the same cells
      const cut = (c, a, n) => { const k = MathUtils.clamp((c - a) / cell, 0, n), i0 = Math.max(0, Math.floor(k - HALF / cell)), i1 = Math.min(n, Math.ceil(k + HALF / cell)); return [i0, i1 - i0, i0 === 0, i1 === n]; };
      const a = cut(job.at[0] * C - job.at[1] * S, gx0, nx), b = cut(job.at[0] * S + job.at[1] * C, gz0, nz);
      patch = { whole: [a[2], a[3], b[2], b[3]] }; gx0 += a[0] * cell; gz0 += b[0] * cell; nx = a[1]; nz = b[1];
    }
    const N = nx * nz;

    // the height field: the ground objects seen from straight above, their world height packed in 24 bits
    const box = new Box3(); for (const o of ground) box.expandByObject(o);
    const none = box.isEmpty(), y0 = none ? -1 : box.min.y - 2, y1 = none ? 1 : box.max.y + 2;
    const w = nx * cell, h = nz * cell, cgx = gx0 + w / 2, cgz = gz0 + h / 2;
    const cam = new OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.5, y1 - y0 + 1);
    cam.position.set(cgx * C + cgz * S, y1 + 0.5, -cgx * S + cgz * C);
    cam.up.set(-S, 0, -C); cam.lookAt(cam.position.x, y0, cam.position.z); cam.layers.set(LAYER); cam.updateMatrixWorld();
    const mat = heights(renderer);   // (explore-near.js)
    const rt = new WebGLRenderTarget(nx, nz, { minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: true });
    // asking for the ground and the solids may build and show things, and a scene may show its insides to a camera that looks
    // straight down (scene.onBeforeRender), all to be hidden again in the next frame: what counts is noted here and now
    scene.onBeforeRender(renderer, scene, cam, rt);
    const what = solidsNow(L, job.at ? job.had || null : null), todo = [], lods = new Map(); for (const o of ground) o.traverse((m) => {
      if (!m.isMesh) return; const up = [];   // the mesh and all it hangs under, if it is to be seen (of a LOD the same level every time)
      for (let p = m; p; p = p.parent) { if (p.parent?.isLOD ? (levelOf(p.parent, lods, true) || p) !== p : !p.visible) return; up.push(p); }
      const mats = [].concat(m.material).filter((q) => q?.visible); if (!mats.length) return; up.push(...mats);   // (a scene may hide its insides by their materials: the frames between would hide them again)
      todo.push([m, up]);
    });
    job.what = 'drawing';
    const px = new Uint8Array(N * 4); let clear = true, n = 2;
    try {
      if (!job.rush) for (const _ of shadersOf(ctx, mat, cam, rt, soon)) { rest(); yield; on(); if (job.rush) break; }
      while (todo.length || clear) {   // a few of them at a time (their geometry may be going to the graphics card for the first time)
        const some = todo.splice(0, job.rush ? todo.length : n), t2 = performance.now(), hid = new Set(), hooks = [];
        for (const [m, up] of some) { m.layers.enable(LAYER);
          if (Object.getOwnPropertyDescriptor(m, 'onBeforeRender')?.writable) { hooks.push([m, m.onBeforeRender]); m.onBeforeRender = () => {}; }   // (reflections, levels of detail: not for this picture)
          for (const p of up) if (!p.visible) { hid.add(p); p.visible = true; } }
        const was = { rt: renderer.getRenderTarget(), ov: scene.overrideMaterial, bg: scene.background, cc: renderer.getClearColor(new Color()), ca: renderer.getClearAlpha(), ac: renderer.autoClear, need: renderer.shadowMap.needsUpdate, auto: renderer.shadowMap.autoUpdate };
        renderer.shadowMap.autoUpdate = renderer.shadowMap.needsUpdate = renderer.autoClear = false; mat.uniforms.y0.value = y0; mat.uniforms.y1.value = y1; scene.overrideMaterial = mat; scene.background = null;
        try { renderer.setRenderTarget(rt); if (clear) { renderer.setClearColor(0x000000, 0); renderer.clear(); clear = false; } renderer.render(scene, cam); }
        finally {
          scene.overrideMaterial = was.ov; scene.background = was.bg; renderer.setRenderTarget(was.rt); renderer.setClearColor(was.cc, was.ca); renderer.autoClear = was.ac; renderer.shadowMap.autoUpdate = was.auto; renderer.shadowMap.needsUpdate = was.need;
          for (const [m] of some) m.layers.disable(LAYER); for (const p of hid) p.visible = false; for (const [m, f] of hooks) m.onBeforeRender = f;
        }
        n = performance.now() - t2 < 2 ? Math.min(256, n * 2) : Math.max(1, n >> 1);
        if (late(job)) { rest(); yield; on(); }
      }
      job.what = 'heights';
      for (const _ of readBack(renderer, rt, nx, nz, px, () => job.rush, soon)) { rest(); yield; on(); }
    } finally { rt.dispose(); }
    // screen right is +gx, screen up is -gz: image row 0 (the bottom) is the largest gz
    const H = new Float32Array(N);
    for (let jr = 0; jr < nz; jr++) {
      const j = nz - 1 - jr; for (let i = 0; i < nx; i++) {
        const s = (jr * nx + i) * 4; H[j * nx + i] = px[s + 3] < 128 ? NaN : heightOf(px, s, y0, y1);
      }
      if (late(job)) { rest(); yield; on(); }
    }
    const blk = new Uint8Array(N);   // 1 a solid, 2 outside the bounds
    // outside the bounds polygon (grid frame), row by row
    for (let j = 0; j < nz; j++) {
      const z = gz0 + (j + 0.5) * cell, xs = [];
      for (let a = 0, b = B.length - 1; a < B.length; b = a++) { const [xa, za] = B[b], [xb, zb] = B[a]; if ((za > z) !== (zb > z)) xs.push(xa + (xb - xa) * (z - za) / (zb - za)); }
      xs.sort((p, q) => p - q);
      for (let i = 0; i < nx; i++) { const x = gx0 + (i + 0.5) * cell; let inn = false; for (const v of xs) if (x > v) inn = !inn; if (!inn) blk[j * nx + i] = 2; }
      if (late(job)) { rest(); yield; on(); }
    }
    const g = { ver: patch ? -1 : ver, now: ver, patch, nx, nz, cell, gx0, gz0, H, blk, sig: -1, raised: null, get H0() { return drawn(this); } }; rest();   // (H0: made on asking)
    yield* solidSteps(L, g, job, what);
    g.ms = Math.round(spent + g.readMs); L.box = box; if (!patch) L.G = g;
    if (cfg.debug) console.log('explore grid', L.id, patch ? 'patch' : '', nx, 'x', nz, 'cell', cell.toFixed(3), g.ms, 'ms', job.rush ? '' : `(ahead, in ${Math.round(performance.now() - t0)} ms)`);
    return g;
  }

  function solidsNow(L, had = null) {   // the meshes that count now (and those of `had`, a set, still listed, though hidden by now)
    const sig = signature(L), lods = new Map(), all = [];
    for (const root of solidList(L)) root.traverse((o) => {
      if (!o.isMesh || !o.geometry?.attributes.position || o.userData.noCollide) return;
      // (of a LOD always the same level, whichever is drawn now; what is hidden otherwise is no obstacle)
      if (!had?.has(o)) for (let p = o; p; p = p.parent) if (p.parent?.isLOD ? levelOf(p.parent, lods) !== p : !p.visible) return;
      all.push(o);
    });
    return { sig, all };
  }

  // What was hidden when the solids were read and is shown now (a building one has come near to), within NEAR metres of the visitor, and stands
  // where one could still walk: then they are read again, together with all that was read before, so that nothing hidden meanwhile is lost.
  // What lies flat on a wall or hangs over the head changes nothing and starts nothing.
  const NEAR = 30, lb = new Box3(), sv = new Vector3();
  function shownLater(L) {
    const { G } = L; if (!G?.read || G.terrain) return false;
    const { nx, nz, cell, gx0, gz0, blk } = G;
    for (const o of solidsNow(L).all) {
      if (G.read.has(o)) continue;
      if (o.isInstancedMesh) { if (!o.boundingBox) o.computeBoundingBox(); } else if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      o.updateWorldMatrix(true, false); lb.copy(o.isInstancedMesh ? o.boundingBox : o.geometry.boundingBox);
      if (lb.isEmpty()) continue;
      const { min, max } = lb; let i0 = Infinity, i1 = -Infinity, j0 = Infinity, j1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let c = 0; c < 8; c++) {
        sv.set(c & 1 ? max.x : min.x, c & 2 ? max.y : min.y, c & 4 ? max.z : min.z).applyMatrix4(o.matrixWorld); const i = (sv.x * C - sv.z * S - gx0) / cell, j = (sv.x * S + sv.z * C - gz0) / cell;
        i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); y0 = Math.min(y0, sv.y); y1 = Math.max(y1, sv.y);
      }
      const pi = (pos.x * C - pos.z * S - gx0) / cell, pj = (pos.x * S + pos.z * C - gz0) / cell;
      if (Math.hypot(Math.max(i0 - pi, 0, pi - i1), Math.max(j0 - pj, 0, pj - j1)) * cell > NEAR || y0 > pos.y + NEAR || y1 < pos.y - NEAR) continue;
      const a0 = Math.max(1, Math.floor(i0)), a1 = Math.min(nx - 2, Math.floor(i1)), b0 = Math.max(1, Math.floor(j0)), b1 = Math.min(nz - 2, Math.floor(j1)), da = Math.max(1, (a1 - a0) >> 5), db = Math.max(1, (b1 - b0) >> 5);
      for (let j = b0; j <= b1; j += db) for (let i = a0; i <= a1; i += da) {
        const q = j * nx + i, h = drawnAt(G, q); if (h !== h || blk[q] || y0 > h + HEAD || y1 < h + 0.05) continue;
        if (!(blk[q - 1] || blk[q + 1] || blk[q - nx] || blk[q + nx])) return true;
      }
    }
    return false;
  }
  const readLater = (L) => { L.job = { rush: false, until: 0, it: null, had: L.G.read }; };   // (work() goes on with it, a few ms a frame)

  // the solids: every triangle against the band above the ground under it (into copies, put in place at the end)
  function* solidSteps(L, G, job, { sig, all } = solidsNow(L, job.had), over = false) {   // (over: laid over what is blocked already)
    let spent = 0, t1 = performance.now(); const rest = () => { spent += performance.now() - t1; }, on = () => { t1 = performance.now(); };
    if (G.terrain) { G.sig = sig; G.checked = performance.now(); return; }
    job.what = 'solids';
    const { nx, nz, cell, gx0, gz0 } = G, H0 = drawn(G), H = new Float32Array(H0.length), blk = new Uint8Array(H0.length), inv = 1 / cell;
    for (let k = 0; k < blk.length; k += 1 << 15) { const e = k + (1 << 15); H.set(H0.subarray(k, e), k); for (let q = k, l = Math.min(e, blk.length); q < l; q++) if (G.blk[q] > (over ? 0 : 1)) blk[q] = G.blk[q]; if (late(job)) { rest(); yield; on(); } }
    const mark = (i, j) => { if (i >= 0 && j >= 0 && i < nx && j < nz && blk[j * nx + i] === 0) blk[j * nx + i] = 1; };
    // each triangle, cell by cell (explore-solids.js)
    const tri = solidsOnGrid({ nx, nz, cell, H0, H, blk }, { step: STEP, head: HEAD, upper: L !== LV[0] && !L.first }), plate = over && solidsOnGrid({ nx, nz, cell, H0, H, blk }, { step: -1e9, head: 1e9 });   // (plate: over the finished floor what is still to come is shut at any height, a stair's top too)
    const v = new Vector3(), mi = new Matrix4(), mw = new Matrix4(), ball = new Sphere(), P0 = G.patch;
    // does the ball round it (in the world of m) reach into the patch?
    const reaches = (o, m) => { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); ball.copy(o.geometry.boundingSphere).applyMatrix4(m); const { center: c, radius: r } = ball; if (!(r >= 0)) return true; const a = c.x * C - c.z * S - gx0, b = c.x * S + c.z * C - gz0; return a > -r && a < nx * cell + r && b > -r && b < nz * cell + r; };
    let tris = 0;
    // on a phone the corners of a shape may be on the card alone (fit/arrays.js): asked for ahead, some shapes together, and fetched without a stop
    const away = (o) => o.geometry.attributes.position.__away, here = (o) => !P0 || o.isInstancedMesh || reaches(o, o.matrixWorld); let turn = -1;
    for (const o of all) {
      turn++; if (!job.rush && away(o) && here(o)) {
        for (let q = turn, n = 0; q < all.length && n < 32; q++) if (away(all[q]) && here(all[q])) { away(all[q])(); n++; }
        const t = performance.now(); while (!job.rush && away(o) && !away(o)() && performance.now() - t < 3000) { rest(); yield; on(); }
      }
      const pos = o.geometry.attributes.position, idx = o.geometry.index, nv = pos.count; if (P0 && late(job)) { rest(); yield; on(); } if (P0 && !o.isInstancedMesh && !reaches(o, o.matrixWorld)) continue;
      const inst = o.isInstancedMesh ? o.count : 1, put = plate && o.name === NOT_YET ? plate : tri;
      for (let k = 0; k < inst; k++) {
        mw.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, mi); mw.multiply(mi); if (P0 && !reaches(o, mw)) { if ((k & 255) === 255 && late(job)) { rest(); yield; on(); } continue; } }
        const P = new Float32Array(nv * 3);   // grid i, y, grid j (fractional cells)
        for (let a = 0; a < nv; a++) {
          v.fromBufferAttribute(pos, a).applyMatrix4(mw); P[a * 3] = (v.x * C - v.z * S - gx0) * inv; P[a * 3 + 1] = v.y; P[a * 3 + 2] = (v.x * S + v.z * C - gz0) * inv;
          if ((a & 8191) === 8191 && late(job)) { rest(); yield; on(); }
        }
        const nt = idx ? idx.count / 3 : nv / 3;
        for (let t = 0; t < nt; t++) {
          const a = (idx ? idx.getX(t * 3) : t * 3) * 3, b = (idx ? idx.getX(t * 3 + 1) : t * 3 + 1) * 3, c = (idx ? idx.getX(t * 3 + 2) : t * 3 + 2) * 3;
          if (put(P, a, b, c)) tris++;
          if ((t & 1023) === 1023 && late(job)) { rest(); yield; on(); }
        }
        if (late(job)) { rest(); yield; on(); }
      }
    }
    for (const [x, z, r] of L.posts || []) {   // posts and poles: a disc each
      const gi = (x * C - z * S - gx0) * inv, gj = (x * S + z * C - gz0) * inv, rr = r * inv;
      for (let j = Math.floor(gj - rr); j <= Math.ceil(gj + rr); j++) for (let i = Math.floor(gi - rr); i <= Math.ceil(gi + rr); i++) if (Math.hypot(i + 0.5 - gi, j + 0.5 - gj) <= rr + 0.5) mark(i, j);
    }
    const some = []; for (let i = 0, n = H.length, d = Math.max(1, Math.floor(n / 20000)); i < n; i += d) { if (Number.isFinite(H[i])) some.push(H[i]); if ((i & 1023) < d && late(job)) { rest(); yield; on(); } }
    G.low = lowPart(some);   // (for lowest(), while it is at hand)
    // of the ground as it was drawn only the cells are kept that a solid has raised (two whole grids were 100 MB and more in a large place)
    let k = 0, room = 4096, at = new Uint32Array(room), old = new Float32Array(room);
    for (let q = 0, n = H.length; q < n; q++) { const a = H0[q], h = H[q]; if (a !== h && (a === a || h === h)) { if (k === room) { const x = new Uint32Array(room *= 2), y = new Float32Array(room); x.set(at); y.set(old); at = x; old = y; } at[k] = q; old[k++] = a; } if ((q & 65535) === 65535 && late(job)) { rest(); yield; on(); } }
    G.raised = { at: at.slice(0, k), was: old.slice(0, k) };
    rest(); G.readMs = spent; G.H = H; G.blk = blk; G.sig = sig; G.read = new WeakSet(all); G.tris = tris; G.checked = performance.now();
  }

  // ahead of need, while the set view is shown: the grid of the floor one would step onto, a few ms a frame, some seconds after
  // the scene opened, and its solids again if parts came later. Only where `ground` is a plain list: one given as a
  // function may build or show things when it is asked for (`ahead: true` in `explore` says that it may be asked, false: never).
  const plain = (o) => Array.isArray(Object.getOwnPropertyDescriptor(o, 'ground')?.value) || !!o.terrain;
  const AHEAD = cfg.ahead ?? (plain(cfg) && !ctx.STILL);
  // a floor without its grid that one would stand on, or soon will: near (x, z) and not over y
  // (from the set view not a floor of which the scene now hides something it lists, as not seen from there: that one waits until one gets to it)
  const hidden = (o) => { for (let p = o; p; p = p.parent) if (!p.visible && !p.parent?.isLOD) return true; return false; };
  const veiled = (l) => [l.ground, typeof l.solids === 'function' && plain(l) ? l.solids() : l.solids].some((q) => Array.isArray(q) && q.some((o) => o && hidden(o)));
  const partly = (l) => state === 'off' && veiled(l);
  const unmade = (x, z, y, ask, far = 0) => LV.find((l) => lacks(l, x, z) && isReady(l) && (l === first() || (first().G && ask(l) && !partly(l) && (l.id === cfg.startLevel || [[0, 0], [far, 0], [-far, 0], [0, far], [0, -far]].some(([a, b]) => near(l, x + a, z + b, -Infinity, y))))));
  // while exploring: the nearest floor without its grid within `far` metres, not over one's head (one of which the scene still hides something waits until one is there)
  function coming(far) {
    let best = null, bd = far; if (!first().G) return first();
    for (const l of LV) {
      if (l.G || !isReady(l)) continue; near(l, pos.x, pos.z, 0, 0); let x0, x1, z0, z1;   // (near() sees to its box)
      if (l.box) { const { min, max } = l.box; if (min.y >= pos.y + 6 || max.x < min.x) continue; x0 = min.x; x1 = max.x; z0 = min.z; z1 = max.z; } else { const X = l.bounds.map((p) => p[0]), Z = l.bounds.map((p) => p[1]); x0 = Math.min(...X); x1 = Math.max(...X); z0 = Math.min(...Z); z1 = Math.max(...Z); }
      const d = Math.hypot(Math.max(x0 - pos.x, 0, pos.x - x1), Math.max(z0 - pos.z, 0, pos.z - z1)); if (d <= bd && (d < 1 || !veiled(l))) { bd = d; best = l; }
    }
    return best;
  }
  let idleT = 0, looked = 0;
  function ahead(dt) {
    if (!AHEAD || starting || ctx.opened?.() === false || (idleT += dt) < 3) return;
    const L = LV.find((l) => isReady(l) && (l.job || old(l))) || unmade(camera.position.x, camera.position.z, camera.position.y + 1, (l) => cfg.ahead || plain(l));
    const ms = Math.min(12, Math.max(3, dt * 120));   // (a slow picture leaves room for more)
    if (L) { work(L, ms); return; }
    if (idleT > 6 && looked < 20) { idleT = 3; looked++; for (const l of LV) if (l.G && isReady(l) && signature(l) !== l.G.sig) { work(l, ms); return; } }
  }
  // the button's way in: the view goes on while the grid and the shaders are made ready (a few seconds at the very most),
  // then enter(). enter() itself goes in at once and finishes whatever is missing in one stop.
  let starting = null;
  // while somebody waits for it, the work gets as long as one picture takes, and half as long again: ten of 90 ms on a slow phone was a minute and more
  let bit = 10, seen = 0;
  const frame = () => new Promise((r) => requestAnimationFrame((n) => { if (seen && n > seen) bit = Math.min(80, Math.max(10, (n - seen - bit) * 1.5)); seen = n; r(); }));
  // the grids of the floors round at() and the shaders, a few ms a frame; false when `off()` says to give up
  // (`arriving`: a place still being fetched is waited for, as long as `arriveMax` says; asleep, the scene's update() is run for the place meanwhile)
  async function prepare(at, off, level, plain) {   // (plain: before the first picture, which asks for its own shaders all together)
    if (made) for (const t = performance.now(), wait = () => !made.done || [first(), LV.find((l) => l.id === cfg.startLevel)].some((l) => { const f = l && madeOf(l); if (f) f.open(); return f && !f.grid && !f.bad; }); wait() && performance.now() - t < 4000;) { await frame(); if (off()) return false; }   // (on its way since the page opened)
    ctx.hurry?.(); const spot = at(), ask = asked(cfg, [spot.x, spot.y, spot.z], typeof level === 'function' ? level() : level);
    if (ask) { const s = watch(ask.ready), t = performance.now(); while (!s.done && performance.now() - t < MOST) { await frame(); if (off()) return false; api.tick?.(at()); } }
    const t0 = performance.now(), L = first(); seen = 0; bit = 10;
    if (large(L) || !L.G || L.job || old(L) || signature(L) !== L.G.sig) while (!round(L, at().x, at().z, bit)) { await frame(); if (off()) return false; }
    for (let l; (l = unmade(at().x, at().z, at().y + 1, () => true));) while (!round(l, at().x, at().z, bit)) { await frame(); if (off()) return false; }
    for (const l of LV) if (isReady(l) && old(l) && near(l, at().x, at().z, -Infinity, at().y + 1)) while (!round(l, at().x, at().z, bit)) { await frame(); if (off()) return false; }
    globalThis.__took?.('way in: floors', performance.now() - t0);
    // (one shader after another on a card that cannot say when one is ready: what is still missing is left out for a moment there, fit.js holdBack, and comes by itself)
    if (ctx.warm && !plain) { let ok = false; const w = ctx.warm(scene, true); w.then(() => { ok = true; }); try { while (!ok && performance.now() - t0 < (ctx.renderer.getContext().__waits ? 2000 : 6000)) { await frame(); if (off()) return false; } } finally { w.drop?.(); } }
    return !off();
  }
  function start() {
    if (state === 'on') return Promise.resolve(true);
    if (state === 'leaving') { enter(); return Promise.resolve(true); }
    if (starting) return starting.p;
    const me = starting = { off: false };
    me.p = (async () => {
      changed(); await frame(); await frame();   // (the button shows it first)
      if (!await prepare(() => camera.position, () => me.off, cfg.startLevel)) return false;
      starting = null; enter(true); return true;
    })().catch((e) => { console.warn('explore:', e); if (!me.off) { starting = null; enter(); } return true; });
    return me.p;
  }
  const stopStart = () => { if (starting) { starting.off = true; starting = null; changed(); } };

  // ------------------------------------------------------------------ lookups (world x, z)
  const cellOf = (x, z) => { const i = Math.floor((x * C - z * S - G.gx0) / G.cell), j = Math.floor((x * S + z * C - G.gz0) / G.cell); return i < 0 || j < 0 || i >= G.nx || j >= G.nz ? -1 : j * G.nx + i; };
  const inB = (x, z) => { const B = G.B; let c = false; for (let a = 0, b = B.length - 1; a < B.length; b = a++) if ((B[a][1] > z) !== (B[b][1] > z) && x < B[b][0] + (B[a][0] - B[b][0]) * (z - B[b][1]) / (B[a][1] - B[b][1])) c = !c; return c; };
  const hAt = (x, z) => { if (G.terrain) return inB(x, z) ? G.terrain.height(x, z) ?? NaN : NaN; const q = cellOf(x, z); return q < 0 ? NaN : G.H[q]; };
  const RING = Array.from({ length: 8 }, (_, k) => [Math.cos(k / 8 * TAU), Math.sin(k / 8 * TAU)]);
  // can the body stand at (x, z), coming from ground height `from`? (also: inside the bounds and not in a solid)
  function free(x, z, from) {
    if (G.terrain) {
      for (let k = -1; k < 8; k++) {
        const sx = k < 0 ? x : x + RING[k][0] * R, sz = k < 0 ? z : z + RING[k][1] * R, hh = hAt(sx, sz);
        if (Number.isNaN(hh) || Math.abs(hh - from) > STEP + (k < 0 ? 0 : R * 0.6) || G.terrain.blocked?.(sx, sz, hh)) return false;
      }
      return true;
    }
    for (let k = -1; k < 8; k++) {
      const sx = k < 0 ? x : x + RING[k][0] * R, sz = k < 0 ? z : z + RING[k][1] * R, q = cellOf(sx, sz);
      if (q < 0 || G.blk[q]) return false;
      const hh = G.H[q]; if (Number.isNaN(hh) || Math.abs(hh - from) > STEP + (k < 0 ? 0 : R * 0.6)) return false;
    }
    return true;
  }
  // the ground for the eye: the cell under the centre, softened by the cells round it that are within a step
  function floorAt(x, z) {
    const h0 = hAt(x, z); if (Number.isNaN(h0)) return h0;
    let s = h0, n = 1;
    for (let k = 0; k < 8; k += 2) { const hh = hAt(x + RING[k][0] * 0.3, z + RING[k][1] * 0.3); if (Math.abs(hh - h0) < STEP) { s += hh; n++; } }
    return s / n;
  }
  // ------------------------------------------------------------------ floors
  function use(L) {   // make L the floor the lookups read (its grid made, or its solids read again, if need be)
    cur = L; G = L.G;
    if (!G) buildGrid();
    else if (performance.now() - G.checked > 2000) { G.checked = performance.now(); if (!L.job && (old(L) || signature() !== G.sig)) work(L, 4); }   // (a change is read in bits: see update)
  }
  const on = (L, fn) => { const c = cur; use(L); const r = fn(); cur = c; G = c.G; return r; };   // ask another floor, stay on this one
  // could floor L have ground near (x, z) between heights y0 and y1? (so no grid is made before it is needed)
  function near(L, x, z, y0, y1) {
    if (!isReady(L)) return false; if (L.G ? L.G.terrain : L.terrain) return true;
    if (!L.box && L.late) { const X = L.bounds.map((p) => p[0]), Z = L.bounds.map((p) => p[1]); return x > Math.min(...X) - 1 && x < Math.max(...X) + 1 && z > Math.min(...Z) - 1 && z < Math.max(...Z) + 1; }   // (its grid will tell more)
    if (!L.box) { scene.updateMatrixWorld(true); L.box = new Box3(); for (const o of groundOf(L)) L.box.expandByObject(o); }
    const b = L.box; return x > b.min.x - 1 && x < b.max.x + 1 && z > b.min.z - 1 && z < b.max.z + 1 && y1 > b.min.y && y0 < b.max.y;
  }
  // the floor to stand on at (x, z) for feet at height y: the highest ground not above them, else the lowest there is
  function levelBelow(x, z, y) {
    let best = null, bh = -Infinity, low = null, lh = Infinity;
    for (const L of LV) {
      if (L !== LV[0] && !near(L, x, z, -Infinity, y + 1)) continue; if (!there(L)) { want(L); continue; } if (L.G?.patch && !covers(L, x, z, 0)) continue;
      const h = on(L, () => hAt(x, z)); if (Number.isNaN(h)) continue;
      if (h <= y + 0.6 && h > bh) { bh = h; best = L; } if (h < lh) { lh = h; low = L; }
    }
    return best || low || first();
  }
  // is (x, z) in the middle of a wall? The grid blocks its faces only. First: is it shut in (under 400 m2 with no free cell beside)?
  // Then what stands round it is looked at (explore-mass.js). The answer holds for all the cells shut in with it, until the grid changes.
  const walls = new WeakMap();
  function walled(x, z) {
    if (G.terrain) return false; const c = cellOf(x, z); if (c < 0 || G.blk[c]) return false;
    let known = walls.get(G.blk); if (!known) walls.set(G.blk, known = new Map()); if (known.has(c)) return known.get(c);
    const { nx, nz, blk, H } = G, seen = new Set([c]), most = 400 / (G.cell * G.cell); let is = true;
    for (const q of seen) {   // (a Set grows while one goes through it)
      const i = q % nx, j = (q - i) / nx; if (seen.size > most || !i || !j || i === nx - 1 || j === nz - 1) { is = false; break; }
      for (const n of [q - 1, q + 1, q - nx, q + nx]) if (blk[n] === 2) { is = false; break; } else if (!blk[n] && !Number.isNaN(H[n])) seen.add(n);
      if (!is) break;
    }
    if (is) is = inMass(scene, x, G.H[c], z);
    for (const q of seen) known.set(q, is); return is;
  }
  function nearestFree(x, z, shut) {   // spiral out (0.25 m steps, up to 40 m) to the nearest place to stand
    for (let r = 0; r <= 40; r += 0.25) {
      const n = Math.max(1, Math.round(r * TAU / 0.3));
      for (let k = 0; k < n; k++) { const a = k / n * TAU, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, h = hAt(px, pz); if (!Number.isNaN(h) && free(px, pz, h) && !(shut && pocket(px, pz, h, shut)) && !walled(px, pz)) return [px, pz]; }
    }
    return null;
  }

  // is (x, z), with the ground at h, in a pocket too small to walk in (under 40 m2 and no way out)? Its cells go into `shut`.
  function pocket(x, z, h, shut, size = 40) {
    if (G.terrain) return false;
    if (shut.has(cellOf(x, z))) return true;
    const st = [[x, z]], seen = new Set([cellOf(x, z)]), most = size / (G.cell * G.cell);
    for (let n = 0; n < st.length; n++) {
      if (n > most) return false;
      const [px, pz] = st[n], from = hAt(px, pz);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {   // to the cell beside it (along the grid, which may be turned)
        const qx = px + (a * C + b * S) * G.cell, qz = pz + (b * C - a * S) * G.cell, c = cellOf(qx, qz);
        if (seen.has(c)) continue;
        if (free(qx, qz, from)) { seen.add(c); st.push([qx, qz]); }
        else if (MANY && LV.some((l) => l !== cur && there(l) && near(l, qx, qz, from - STEP, from + STEP) && on(l, () => free(qx, qz, from)))) return false;   // a stair
      }
    }
    for (const c of seen) shut.add(c); return true;
  }
  // the near plane: the scene's own (which it may set anew each frame) on foot, raised in the air (explore-near.js)
  let line = null, making = null, lineT = -Infinity, ownNear = 0, setNear = -1;
  function seeAround() {   // what stands around, from above: when flying starts, and again if the scene has changed or grown
    const L = first(), sig = L.G && `${L.G.sig}/${L.G.ver}`;
    if (cfg.near === false || making || (line && line.sig === sig && performance.now() - lineT < 20000)) return;
    const A = AIR(), B = [A[0] - 4, A[1] - 4, A[2] + 4, A[3] + 4];   // (all one can fly over, also the hills no floor reaches: a zoom has to know where they are)
    const box = new Box3(); for (const o of groundOf(L)) box.expandByObject(o);
    let lo = box.min.y, hi = box.max.y;
    if (L.terrain) for (let a = 0; a <= 40; a++) for (let b = 0; b <= 40; b++) { const h = L.terrain.height(B[0] + (B[2] - B[0]) * a / 40, B[1] + (B[3] - B[1]) * b / 40); if (h < lo) lo = h; if (h > hi) hi = h; }
    if (!(lo < Infinity)) return;
    hi = FLY_MAX < Infinity ? FLY_MAX + 10 : hi + 100; making = skyline(ctx, B, Math.min(lo, hi - 10) - 20, hi, LAYER, [skyDome]); making.sig = sig;
  }
  function lookOn() { const r = making.next(); if (!r.done) return; if (r.value) { line = r.value; line.sig = making.sig; lineT = performance.now(); } making = null; }   // a bit of it each frame
  function lens(cam, up) {   // up: metres above the ground, 0 on foot
    if (cfg.near === false) return;
    if (cam.near !== setNear) ownNear = cam.near;   // the scene's own, now
    const n = up > 0 && line ? Math.max(ownNear, nearAt(line, cam.position.x, cam.position.y, cam.position.z, up)) : ownNear;
    // down at once, up smoothly; small changes wait
    const to = n > cam.near ? Math.min(n, Math.max(cam.near, setNear, 0.02) * 1.06) : n;
    if (Math.abs(to - cam.near) > 0.01 * cam.near || (to !== cam.near && to === ownNear)) { cam.near = to; cam.updateProjectionMatrix(); }
    setNear = cam.near;
  }
  // where one may fly: the box round all bounds and a bit more; and the lowest ground (all but the lowest 0.5 % of it: pits, skirts)
  const AIR = () => { if (!air) { const P = LV.flatMap((l) => l.bounds), xs = P.map((p) => p[0]), zs = P.map((p) => p[1]), B = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], m = Math.max(25, 0.1 * Math.max(B[2] - B[0], B[3] - B[1])); air = [B[0] - m, B[1] - m, B[2] + m, B[3] + m]; } return air; };
  const lowPart = (h) => (h.length ? h.sort((p, q) => p - q)[Math.floor(h.length * 0.005)] : Infinity);
  function lowest() {
    const key = LV.map((l) => (l.G ? `${l.G.sig ?? 1}/${l.G.ver}/${l.G.patch ? `${l.G.gx0},${l.G.gz0}` : ''}` : 0)).join(); if (key === lowOf) return low;
    lowOf = key; low = Infinity; const B = AIR();
    for (const L of LV) {
      if (!L.G) continue; if (L.G.terrain && L.G.low === undefined) { const h = []; for (let a = 0; a <= 60; a++) for (let b = 0; b <= 60; b++) { const y = L.G.terrain.height(B[0] + (B[2] - B[0]) * a / 60, B[1] + (B[3] - B[1]) * b / 60); if (Number.isFinite(y)) h.push(y); } L.G.low = lowPart(h); }
      low = Math.min(low, L.G.low);
    }
    if (low === Infinity) low = -Infinity; return low;
  }
  // from the air at pos down to the ground at h: is something solid in the way (a boulder, a dome)?
  const under = (h) => new Raycaster(pos.clone(), new Vector3(0, -1, 0), 0, Math.max(0, pos.y - h - 0.3)).intersectObjects(solidList(), true).length > 0;

  // ------------------------------------------------------------------ the state
  const pos = new Vector3(), vel = new Vector3(), q = new Quaternion(), eul = new Euler(0, 0, 0, 'YXZ');
  let state = 'off', fly = false, yaw = 0, pitch = 0, tYaw = 0, tPitch = 0, floor = 0, push = 0, lift = 0, landing = false;
  let fovNow = 0, baseFov = 0, setFov = -1, enterT = 0, leave = null, checkT = 0, soonT = 0, glide = null, noFloor = 0;   // noFloor: since when a floor that is not there yet is waited for
  const keys = new Set(), zoom = zoomer(), paces = pace();   // (in the air the wheel, the pinch and + / - go to `zoom`, on foot to `push`)
  const targetFov = () => (camera.aspect < 0.8 ? 74 : camera.aspect < 1.2 ? 64 : 56);

  // the same for the people of the scene (src/lib/people/avoid.js), from the floors whose grids are made already, whether one explores or not
  scene.userData.walkAt = (x, z, y) => {
    let h = NaN, solid = false; const was = G;
    for (const L of LV) { if (!L.G || (L.job && !L.G.patch) || !L.here) continue; G = L.G; const c = G.terrain ? -1 : cellOf(x, z); if (!G.terrain && (c < 0 || G.blk[c] === 2)) continue; const q = G.terrain ? hAt(x, z) : G.H[c]; if (Number.isNaN(q) || (!Number.isNaN(h) && Math.abs(q - y) >= Math.abs(h - y))) continue; h = q; solid = G.terrain ? !!G.terrain.blocked?.(x, z, q) : G.blk[c] === 1; }
    G = was; return Number.isNaN(h) || Math.abs(h - y) > 1.5 ? null : { h, solid };
  };

  // the grid of a floor as a whole and what it was read from, for tools/cook/floors.mjs
  function whole1(L) {
    quit1(L.job); quit1(L.near); L.job = L.near = L.G = L.made = null; L.madeVer = L.ver; const { sig, all } = solidsNow(L), it = gridSteps(L, L.job = { rush: true, until: 0 }); while (!it.next().done); L.job = null; if (L === cur) G = L.G; const g = L.G, ground = []; if (g.terrain) return null;
    meshes(groundOf(L), (m) => { if (!hidden(m)) ground.push(keyOf(m)); }); return { id: L.id, main: L === first() || L.id === cfg.startLevel, era: ctx.era ?? null, nx: g.nx, nz: g.nz, cell: g.cell, gx0: g.gx0, gz0: g.gz0, H: g.H, blk: g.blk, ms: g.ms, low: g.low, box: [...L.box.min, ...L.box.max], sig, ground, solids: all.map(keyOf), names: all.map((o) => o.name || o.parent?.name || ''), posts: (L.posts || []).map(postKey) };
  }
  const api = {
    whole: whole1, made, turn: TURN,
    afterPicture,
    get active() { return state !== 'off'; }, get fly() { return fly; }, get state() { return starting ? 'starting' : state; }, get camera() { return camera; }, get level() { return cur.id; },
    levels: LV, get waiting() { return !!trip; },   // the floors, the first one first: levels.find((l) => l.id === 'roof').stale(); waiting: on the way to a place not there yet
    onchange: null, moved: false,   // moved: taken over from another view (stay), nothing eases in
    enter, exit, start, prepare, quit, toggle() { if (starting) stopStart(); else if (state === 'on') exit(); else start(); },
    setFly(b) {
      if (state !== 'on') return; if (glide && b) { glide = null; endTrip(); fly = true; seeAround(); changed(); return; }   // (stop here, in the air)
      if (trip?.land) { if (b) endTrip(); return; } const way = !!trip; if (fly === !!b && !way) return; endTrip();
      if (!b) { if (toLand()) return; land(); return; }
      if (fly) return; fly = true; noEdge(); seeAround(); lift = Math.max(0, Math.min(FLY_MAX - pos.y, floor + FLY_UP - pos.y)); changed();
    },
    expect,
    toPeek: null, peeked(n, ms) { api.toPeek = null; if (trip) { trip.lacks = n; trip.looks = (trip.looks || 0) + 1; trip.lookAt = performance.now() + Math.max(250, ms * 5); } },
    // for scripts and tests: where the eye is, and a direct look
    info: () => ({ state, fly, level: cur.id, pos: pos.toArray().map((x) => +x.toFixed(2)), floor: +floor.toFixed(2), above: +above().toFixed(2), yaw: +yaw.toFixed(3), pitch: +pitch.toFixed(3), grid: G && { nx: G.nx, nz: G.nz, cell: G.cell, ms: G.ms, tris: G.tris }, near: +camera.near.toFixed(3) }),
    around: () => line,   // what the near plane in the air goes by (explore-near.js)
    look(y, p) { tYaw = yaw = y; tPitch = pitch = p; },
    goto,
    at: () => ({ p: pos.clone(), yaw, pitch, fly: glide ? glide.fly : fly, level: cur.id, fov: fovNow }),
    // (what stands there now may differ: a floor at another height, or a wall where the visitor stood, then the nearest free place)
    stay(a, soft) {
      claim(); enter(soft, true, a.p); if (state !== 'on') return false; api.moved = true;
      let { x, y, z } = a.p; fly = a.fly;
      if (!fly && !LV.some((l) => isReady(l) && inside(l.bounds, x, z))) {   // this state of the place does not reach as far (Baqi's cemetery about 1910): to the nearest spot that is in it, on foot
        const L = first(), b = edgeOf(L.bounds, x, z); if (b) { [x, z] = b; if (large(L)) round(L, x, z); use(L); y = hAt(x, z); if (!Number.isFinite(y)) y = a.p.y; else y += EYE; }
      }
      if (MANY) use((!fly && LV.find((l) => l.id === a.level && isReady(l))) || levelBelow(x, z, y - 0.8));
      let h = hAt(x, z);
      if (!fly && (Number.isNaN(h) || !free(x, z, h) || walled(x, z))) { const f = nearestFree(x, z); if (f) { [x, z] = f; h = hAt(x, z); } else noFloor = performance.now(); }   // (no floor there yet, on a slow phone: one stands where one stood, and it is looked for again until it comes: awaited())
      pos.set(x, fly || noFloor || !Number.isFinite(h) ? y : h + EYE, z);
      floor = noFloor || !Number.isFinite(h) ? pos.y - EYE : floorAt(x, z); landing = false; lift = 0;
      yaw = tYaw = a.yaw; pitch = tPitch = a.pitch; if (a.fov) fovNow = a.fov;
      if (fly) seeAround();
      changed(); return true;
    },
    place(x, z, level) { if (!G) return false; const L = level != null && LV.find((l) => l.id === level && isReady(l)); if (L) use(L); const h = hAt(x, z); if (Number.isNaN(h) || !free(x, z, h) || walled(x, z)) return false; pos.set(x, h + EYE, z); floor = floorAt(x, z); return true; },
    walledAt: (x, z) => !!G && walled(x, z),   // in the middle of a wall?
    heightAt: (x, z) => (G ? hAt(x, z) : NaN), cellAt: (x, z) => { const c = G && !G.terrain ? cellOf(x, z) : -1; return c < 0 ? null : { h: G.H[c], h0: drawnAt(G, c), blk: G.blk[c] }; }, freeAt: (x, z) => (G ? free(x, z, hAt(x, z)) : false),
    // what is at (x, z) for someone whose feet are at height y, on whichever floor is nearest: { level, h: the ground there, solid } (tools/check-crowd.mjs)
    probe(x, z, y) {
      if (!G) return null; let best = null;
      for (const L of LV) { if (MANY && L !== cur && !(there(L) && near(L, x, z, y - 1, y + 1))) continue; const q = on(L, () => { const h = hAt(x, z), c = G.terrain ? -1 : cellOf(x, z); return { level: L.id, h, solid: G.terrain ? !!G.terrain.blocked?.(x, z, h) : c >= 0 && G.blk[c] === 1, out: c >= 0 && G.blk[c] === 2 }; }); if (q.out) continue; if (!Number.isNaN(q.h) && (!best || Math.abs(q.h - y) < Math.abs(best.h - y))) best = q; }
      return best;
    },
    dispose,
  };
  // no floor there (yet): one stays at the height one has, and the floor is waited for (awaited()); as no number it made the eye's own height none, for good, and the picture stayed empty (Bishapur, a real phone, 27 Dec 2026)
  const hover = () => { if (!fly && !Number.isFinite(floor)) { floor = pos.y - EYE; noFloor = performance.now(); landing = false; } };
  const changed = () => { pad.classList.toggle('xp-fly', fly); if (api.onchange) api.onchange(api); };

  function enter(soft, quiet, at = camera.position) {   // (soft: from start(), parts that came meanwhile are read in bits; quiet: no hint, the visitor was exploring already)
    if (state === 'on') return;
    if (starting) { starting.off = true; starting = null; }
    for (const l of LV) isReady(l);
    if (state === 'off') { cur = first(); G = cur.G; remade = false; }
    if (large(cur) && (!G || G.patch || old(cur))) { round(cur, at.x, at.z); G = cur.G; if (soft !== true) remade = false; } else if (!G) buildGrid(); else if (soft === true) { if (!cur.job && (old(cur) || signature() !== G.sig)) work(cur, 4); } else if (cur.job || old(cur) || signature() !== G.sig) readSolids();
    if (state === 'off') {
      pos.copy(camera.position);
      const d = new Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      yaw = tYaw = Math.atan2(-d.x, -d.z); pitch = tPitch = MathUtils.clamp(Math.asin(MathUtils.clamp(d.y, -1, 1)), -1.2, 1.2);
      baseFov = fovNow = camera.fov;
    }
    // (from 'leaving': carry on from where the flight back has got to)
    leave = null; noFloor = 0; fly = false; api.moved = false; lift = 0; push = 0; zoom.clear(); vel.set(0, 0, 0);
    if (MANY) use(LV.find((l) => l.id === cfg.startLevel && isReady(l)) || levelBelow(pos.x, pos.z, pos.y - 0.8));
    let h = hAt(pos.x, pos.z);
    if (Number.isNaN(h) || !free(pos.x, pos.z, h) || walled(pos.x, pos.z)) { const p = nearestFree(pos.x, pos.z); if (p) { pos.x = p[0]; pos.z = p[1]; h = hAt(p[0], p[1]); } }
    floor = Number.isNaN(h) ? pos.y - EYE : floorAt(pos.x, pos.z); landing = Math.abs(pos.y - floor - EYE) > 1;
    ownNear = camera.near; setNear = -1;
    state = 'on'; enterT = 0; stillLoop();
    if (api.zoomReset) api.zoomReset();
    pad.hidden = false; restStick(); if (!quiet) showHint();   // (the stick's place needs the overlay's size, 0 while hidden)
    addEventListener('keydown', onKey, true); addEventListener('keyup', onKey, true); addEventListener('blur', onBlur);
    changed();
  }
  // a jump (the site map's click): fly in an arc to (x, z), turning to (y, p); y high above the ground there: fly mode
  // (on the floor `level` when given, else the one nearest below p's height; with no height, the first floor)
  function goto(p, y = yaw, pt = 0, o = {}) {
    claim(); const v0 = trip && fly ? vel.clone() : null; endTrip(); noFloor = 0; hope = null;
    if (typeof o === 'string') o = { level: o }; o = o || {};
    if (state !== 'on') enter();
    if (state !== 'on' || !G) return false; if (v0) o = { ...o, v0 };
    if (o.fly && p[1] != null && first().G) { const was = moving; moving = true; try { if (jump(p, y, pt, o)) return true; } finally { moving = was; } }   // (into the air: no floor is needed)
    const L = LV.find((l) => l.id === o.level), ask = asked(cfg, [p[0], p[1] ?? null, p[2]], o.level);
    const need = () => (L && isReady(L) ? lacks(L, p[0], p[2]) && L : MANY && p[1] != null ? unmade(p[0], p[2], p[1] + 1, () => true) : large(first()) && lacks(first(), p[0], p[2]) && first());
    if (!ask && !(L && isReady(L) && !there(L)) && !need()) { if (jump(p, y, pt, o)) return true; if (!mayCome(p[0], p[2])) { pill.say(FAILED); return false; } }
    // still being fetched or built, or its floor's grid is missing: on the way at once (explore-way.js), and down when it is there
    keys.clear(); push = 0; zoom.clear(); lift = 0; glide = null; const T = trip = { p, y, pt, o, L, ask, need, t0: performance.now(), from: pos.clone(), flew: fly, at: null, it: null, looks: 0, lacks: null, lookAt: 0, input: 0 };
    T.it = arrive(T); T.fast = MathUtils.clamp(Math.hypot(p[0] - pos.x, p[2] - pos.z) / 3, 10, 70);
    if (!v0) vel.set(0, 0, 0); if (!ctx.STILL) { noEdge(); landing = false; fly = true; seeAround(); }
    if (!ctx.STILL && !T.flew && overAt?.top > pos.y && overAt.p.distanceTo(pos) < 3) { T.held = true; dip(host, () => { T.held = false; if (trip === T && !T.landing) { pos.y = Math.min(FLY_MAX - 2, overAt.top + 3); vel.set(0, 3, 0); } }); }   // out of a room: a short dip to dark, not up through its ceiling
    changed(); return true;
  }
  // The trip there, or down to the floor under one (`land`): a bit of the work each picture, until it is done, fails, is given up (the sign, Esc, another jump, flying elsewhere) or WISH is over
  const WISH = 180000, LONG = 45000, SLOW = 20000, pill = sign(host), MOST = (cfg.arriveMax ?? 20) * 1000;
  let trip = null, hope = null, took = 0;   // took: seconds the last picture took
  function endTrip(why) {
    const T = trip; if (!T) return false; trip = null; haste(false); api.toPeek = null; pill.hide(); quit1({ it: T.it }); if (why === 'failed') pill.say(FAILED); if (why === 'late') pill.say(ALOFT, 8000);
    if (why && !T.land && !T.flew && fly && !glide && pos.distanceTo(T.from) < 4) land(); else if (why && state === 'on' && !fly && !Number.isFinite(hAt(pos.x, pos.z))) noFloor = performance.now();
    if (why) changed(); return true;
  }
  const giveUp = () => endTrip('given up');
  // is there still something to come at (x, z)? A floor that is a function of its own (`terrain`) may have an answer later; a grid that is there has none.
  const mayCome = (x, z) => LV.some((l) => (isReady(l) ? !!l.terrain : true) && inside(l.bounds, x, z));
  // (yields true when it has used this picture's share of work; ends with false when it came to nothing)
  function* arrive(T) {
    const { p: [x, yy, z], L, ask, need } = T, over = () => performance.now() - T.t0 > MOST;
    if (ask) { const s = watch(ask.ready); while (!s.done && !over()) yield false; if (s.done && !s.ok) return false; }   // (time up: one goes there with what there is)
    const mark = (k) => { if (cfg.debug) T.said = `${T.said || ''} ${k} ${((performance.now() - T.t0) / 1000).toFixed(1)}`; }; mark('fetched'); const since = versions();
    while (L && !isReady(L) && !over()) yield false;
    for (;;) {
      if (over() && !T.late) { T.late = performance.now(); mark('late'); }
      if (L && isReady(L)) while ((lacks(L, x, z) || old(L)) && !round(L, x, z, share())) yield true;
      for (let l; (l = ask ? unmade(x, z, yy ?? Infinity, () => true) : need());) { while (!round(l, x, z, share())) yield true; yield true; } mark('grid');
      yield* anew(since, () => x, () => z, yy ?? Infinity);
      if (T.late && L && !isReady(L)) {   // its own floor does not come: down on the nearest there is, if one is near, and said so; else one goes on looking from the air for a while (travel(): LONG), then flies as one likes
        const q = beside(T); if (q) { T.at = q; T.less = true; while (performance.now() - T.input < 800) yield false; if (down(T)) return true; T.at = null; }
      } else if (!need()) {   // there is a floor: a place to stand on it, and what one will see there
        mark('floor'); const q = T.at = where(T.p, T.o); if (q) { if (!q.fly) { yield* whole(T, q); q.top = yield* roofOver(scene, q.to.x, q.to.y, q.to.z, share); } mark(`whole (${T.looks} looks, ${T.lacks} lacking)`); if (cfg.debug) console.log('explore: trip:', T.said); while (performance.now() - T.input < 800) yield false; if (down(T)) return true; }
        if (!mayCome(x, z)) return false;
      }
      for (const t = performance.now(); performance.now() - t < 500;) yield false;
    }
  }
  // a place to stand near (x, z) on any floor that is there, when the asked one is not: the nearest, within 40 m
  function beside(T) {
    const c0 = cur, [x, , z] = T.p; let best = null, bd = Infinity; const was = moving; moving = true;
    try { for (const l of LV) { if (!isReady(l) || !l.G || lacks(l, x, z)) continue; use(l); const f = nearestFree(x, z), h = f && hAt(...f); if (!f || !Number.isFinite(h)) continue; const d = Math.hypot(f[0] - x, f[1] - z); if (d < bd) { bd = d; best = { to: new Vector3(f[0], h + EYE, f[1]), L: l, fly: false }; } } } finally { cur = c0; G = c0.G; moving = was; }
    return best;
  }
  const haste = (b) => ctx.renderer.getContext().__waits?.hurry(b, 'jump');   // (shaders without a pause between two: only while one hovers and the picture below is all that is missing)
  function* whole(T, q) {   // nothing half there at eye level: down only when the picture there lacks nothing any more (10 s at most)
    const t0 = performance.now(), past = (ms) => performance.now() - t0 > ms; haste(true);
    if (ctx.peek && ctx.unseen?.() != null) for (const had = T.looks; !past(10000);) {
      if (T.looks !== had && !T.lacks) break;
      if (!api.toPeek && performance.now() > T.lookAt) api.toPeek = { pos: q.to, yaw: T.y, pitch: MathUtils.clamp(T.pt, -1.35, 1.35), fov: targetFov() }; yield false;
    } else if (ctx.warm) { let ok = false; const w = ctx.warm(scene, true); w.then(() => { ok = true; }); try { while (!ok && !past(4000)) yield false; } finally { w.drop?.(); } }
  }
  function down(T) {
    haste(false); const { p, y, pt, o, at } = T, roof = at.top > at.to.y; T.landing = true; pill.hide();
    if (!roof || ctx.STILL) { if (!jump(p, y, pt, { ...o, at, v0: vel.clone(), from: 'air' })) { T.landing = false; return false; } return true; }
    // through a roof: a short dip to dark, not a flight through beams and vaults
    dip(host, async () => { if (trip !== T || state !== 'on') return; if (!jump(p, y, pt, { ...o, at, cut: true })) { endTrip('failed'); return; } for (let i = 0; i < 4; i++) await frame(); }).catch((e) => console.warn('explore:', e)); return true;
  }
  // floors that are there, but of what stood there before (a part has come since, or a patch is left from an earlier visit): read anew first, or one would stand on the old ones
  // floors that are there, but of what stood there before `since` (their versions then: a part has come, or a patch is left from an earlier visit): read anew first, or one would stand on the old ones
  const versions = () => new Map(LV.map((l) => [l, l.ver])), share = () => MathUtils.clamp(took * 400, 8, 32);   // ms of a picture's time for the floor one waits for: more where the pictures are slow anyway
  function* anew(since, x, z, y) { for (const l of LV) while (isReady(l) && l.G && !l.G.terrain && (l.G.now ?? l.G.ver) < since.get(l) && near(l, x(), z(), -Infinity, y + 1)) { round(l, x(), z(), share()); yield true; } }
  function* landing1(T) {
    const { ask, need } = T; if (ask) { const s = watch(ask.ready); while (!s.done && performance.now() - T.t0 < MOST) yield false; if (s.done && !s.ok) return false; } const since = versions();
    for (let l; (l = need());) { while (!round(l, pos.x, pos.z, 8)) yield true; yield true; }
    yield* anew(since, () => pos.x, () => pos.z, pos.y); trip = null; pill.hide(); land(); return true;
  }
  // down from flight: true when the floor under one is still to come; one goes on flying until it is there
  function toLand() {
    const need = () => (MANY || large(LV[0])) && unmade(pos.x, pos.z, pos.y + 0.2, () => true); let L = first(), h = NaN; const was = moving, c = cur; moving = true;
    try { if (MANY) L = levelBelow(pos.x, pos.z, pos.y - 0.8); if (L.G) h = on(L, () => hAt(pos.x, pos.z)); } finally { moving = was; cur = c; G = c.G; }
    const ask = asked(cfg, [pos.x, Number.isFinite(h) ? h + EYE : null, pos.z], L.id); if (!ask && !need()) return false;
    trip = { land: true, ask, need, t0: performance.now(), input: 0 }; trip.it = landing1(trip); return true;
  }
  function land() {
    fly = false; noEdge(); if (MANY) use(levelBelow(pos.x, pos.z, pos.y - 0.8));
    const h = hAt(pos.x, pos.z), shut = new Set();
    if (Number.isNaN(h) || !free(pos.x, pos.z, h) || walled(pos.x, pos.z) || (pocket(pos.x, pos.z, h, shut) && under(h))) {   // (not into a hollow rock)
      const p = nearestFree(pos.x, pos.z, shut) || nearestFree(pos.x, pos.z); if (p) { pos.x = p[0]; pos.z = p[1]; }
    }
    const f = floorAt(pos.x, pos.z); if (Number.isFinite(f)) floor = f; else noFloor = performance.now(); landing = true; lift = 0; changed();
  }
  function travel() {   // the trip's share of this picture; true when it was used up
    const T = trip, now = performance.now(); if (T.landing) return false; if (now - T.t0 > WISH) { endTrip('failed'); return false; }
    ctx.press?.(); let r; try { r = T.it.next(); T.idle = !r.done && !r.value && !T.at; } catch (e) { console.warn('explore:', e); endTrip('failed'); return false; }
    if (r.done) { if (!r.value) endTrip('failed'); return true; }
    if (T.late && T.idle && now - T.t0 > Math.max(MOST + 1000, LONG)) { endTrip('late'); return false; }   // (45 s, or as long as the scene asked to wait, and nothing to stand on: free in the air, and told so)
    if (now - T.t0 > 1200 && trip === T) pill.show(now - T.t0 > SLOW && !T.at ? SLOWLY : [T.ask?.fa || COMING[0], T.ask?.en || COMING[1]], giveUp); return r.value;
  }
  // Somebody looks at this place on the map and may go there: what it needs is begun now (the scene's `arriving`, told that it is only ahead of need; its floor, when it is another one than underfoot)
  let over = null, overAt = null;   // is there a roof over the visitor now (roofOver), asked when a jump is near
  function expect(p, level) {
    if (trip || !p) return; if (state === 'on' && !fly && !over && !(overAt && overAt.p.distanceTo(pos) < 3)) over = { p: pos.clone(), it: roofOver(scene, pos.x, pos.y, pos.z, () => 5) }; if (hope && hope.level === level && Math.hypot(hope.p[0] - p[0], hope.p[2] - p[2]) < 1) return; hope = { p, level, t: performance.now() };
    claim(); try { asked(cfg, [p[0], p[1] ?? null, p[2]], level, true)?.ready.catch(() => {}); } catch (e) { console.warn('explore:', e); }
  }
  function overhead() { const r = over.it.next(); if (r.done) { overAt = { p: over.p, top: r.value }; over = null; } }
  function hoped() { const { p, level, t } = hope; if (performance.now() - t > 30000) { hope = null; return null; } const l = LV.find((q) => q.id === level); return l && l !== cur && isReady(l) && lacks(l, p[0], p[2]) ? l : null; }
  // where a jump ends: { to: the eye, L: its floor, fly }; null when there is nowhere to stand
  function where(p, o) {
    let [x, yy, z] = p; const c0 = cur; try {
      if (MANY) use(LV.find((l) => l.id === o.level && isReady(l)) || (yy == null ? first() : levelBelow(x, z, yy)));
      let h = hAt(x, z);
      const wantFly = o.fly ?? (yy != null && Number.isFinite(h) && yy - h > EYE + 2.5);
      if (!wantFly && (!Number.isFinite(h) || !free(x, z, h) || walled(x, z))) { const f = nearestFree(x, z); if (!f) return null; [x, z] = f; h = hAt(x, z); }
      if (!Number.isFinite(h)) h = yy ?? pos.y - EYE;   // (a floor may answer nothing at all: the place must not become no number for good)
      return { to: new Vector3(x, wantFly ? Math.min(FLY_MAX, yy) : h + EYE, z), L: cur, fly: wantFly };
    } finally { cur = c0; G = c0.G; }
  }
  function jump(p, y, pt, o) {   // (o.at: where() has been asked; o.v0: how one is moving now; o.from 'air': down from hovering before the place)
    const at = o.at || where(p, o); if (!at) return false; if (MANY) use(at.L); const { to, fly: wantFly } = at, d = pos.distanceTo(to), air = o.from === 'air';
    let dy = (y - yaw) % TAU; if (dy > Math.PI) dy -= TAU; if (dy < -Math.PI) dy += TAU;
    const arc = Math.min(30, d * 0.25); glide = { t: 0, p0: pos.clone(), p1: to, y0: yaw, y1: yaw + dy, q0: pitch, q1: MathUtils.clamp(pt, -1.35, 1.35), fly: wantFly, v0: o.v0 || null, swoop: air ? 1.7 : 0, oy: 0, op: 0,
      dur: ctx.STILL || o.cut ? 0.01 : air ? 0.8 + Math.min(1.4, d / 60) : 0.9 + Math.min(1.6, d / 90), arc: ctx.STILL || o.cut ? 0 : air ? Math.max(0, arc - Math.max(0, pos.y - to.y)) : arc };
    if (wantFly) seeAround();
    keys.clear(); vel.set(0, 0, 0); push = 0; zoom.clear(); lift = 0;
    return true;
  }
  const inside = (B, x, z) => { let c = false; for (let i = 0, j = B.length - 1; i < B.length; j = i++) if ((B[i][1] > z) !== (B[j][1] > z) && x < B[j][0] + (B[i][0] - B[j][0]) * (z - B[j][1]) / (B[i][1] - B[j][1])) c = !c; return c; };
  function edgeOf(B, x, z, inn = 4) {   // the point of a floor's outline nearest to (x, z), and `inn` metres into it
    let best = null, bd = Infinity; for (let i = 0, j = B.length - 1; i < B.length; j = i++) { const [ax, az] = B[j], dx = B[i][0] - ax, dz = B[i][1] - az, t = MathUtils.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; best = [px, pz]; } }
    if (!best) return null; const k = Math.atan2(best[1] - z, best[0] - x); for (const o of [0, 0.7, -0.7, 1.4, -1.4]) { const p = [best[0] + Math.cos(k + o) * inn, best[1] + Math.sin(k + o) * inn]; if (inside(B, ...p)) return p; } return best;
  }
  // who came into this state of the place before its floor was there (stay()): as soon as it is, they stand on it, or beside what stands there now; after WAITS they fly
  const WAITS = 20000;
  function awaited() {
    if (fly) { noFloor = 0; return; } if (MANY) use(levelBelow(pos.x, pos.z, pos.y - 0.8)); const h = hAt(pos.x, pos.z);
    if (Number.isFinite(h)) { noFloor = 0; settle(); if (!glide) { floor = floorAt(pos.x, pos.z); landing = Math.abs(h + EYE - pos.y) > 0.02; } } else if (performance.now() - noFloor > WAITS) { noFloor = 0; api.setFly(true); }
  }
  // the floor underfoot was made anew (stale) or has gone (ready: false): still a place to stand? else to the nearest one
  function settle() {
    remade = false; if (fly) return; const shut = new Set(), good = () => { const h = hAt(pos.x, pos.z); if (Number.isNaN(h) || !free(pos.x, pos.z, h) || pocket(pos.x, pos.z, h, shut, 2) || walled(pos.x, pos.z)) return false; landing ||= Math.abs(h + EYE - pos.y) > 1; return true; };
    if (isReady(cur) && good()) return;
    if (MANY) { use(levelBelow(pos.x, pos.z, pos.y - 0.8)); changed(); if (good()) return; }
    const f = nearestFree(pos.x, pos.z, shut); if (f) jump([f[0], null, f[1]], yaw, pitch, { fly: false, level: cur.id });   // (out of what has closed round one)
  }
  function glideStep(dt, cam) {
    const g = glide; g.t = Math.min(1, g.t + dt / g.dur);
    const e = g.t < 0.5 ? 4 * g.t ** 3 : 1 - (-2 * g.t + 2) ** 3 / 2;
    pos.lerpVectors(g.p0, g.p1, e); if (g.swoop) { const h = 1 - (1 - e) ** g.swoop; pos.x = MathUtils.lerp(g.p0.x, g.p1.x, h); pos.z = MathUtils.lerp(g.p0.z, g.p1.z, h); pos.y = MathUtils.lerp(g.p0.y, g.p1.y, e ** g.swoop); }   // (over the place first, then down)
    pos.y += Math.sin(Math.PI * e) * g.arc; if (g.v0) pos.addScaledVector(g.v0, g.dur * g.t * (1 - g.t) ** 2);   // (on from how one was moving)
    yaw = tYaw = g.y0 + (g.y1 - g.y0) * e + g.oy; pitch = tPitch = MathUtils.clamp(g.q0 + (g.q1 - g.q0) * e + g.op, -1.35, 1.35);   // (oy, op: the visitor's own looking round meanwhile)
    if (g.t >= 1) { glide = null; if (trip) { if (cfg.debug) console.log('explore: trip: there', ((performance.now() - trip.t0) / 1000).toFixed(1)); const less = trip.less; trip = null; pill.hide(); if (less) pill.say(BESIDE, 6000); } fly = g.fly; floor = fly ? floor : floorAt(pos.x, pos.z); landing = false; hover(); changed(); }
    fovNow += (targetFov() - fovNow) * (1 - Math.exp(-dt * 3));
    pose(cam, pos, q.setFromEuler(eul.set(pitch, yaw, 0, 'YXZ')), fovNow, Math.max(0, pos.y - floor));
  }
  function exit() {
    if (state !== 'on') return;
    glide = null; noEdge(); endTrip();
    state = 'leaving'; keys.clear(); stick.on = false; looks.clear(); pinch = null;
    pad.hidden = true; hint.classList.remove('xp-show');
    removeEventListener('keydown', onKey, true); removeEventListener('keyup', onKey, true); removeEventListener('blur', onBlur);
    leave = { t: 0, p: pos.clone(), q: new Quaternion().setFromEuler(eul.set(pitch, yaw, 0, 'YXZ')), fov: fovNow, d: 0 };
    changed();
  }

  // ------------------------------------------------------------------ input: an overlay over the canvas
  addStyle();
  const pad = document.createElement('div'); pad.className = 'xp-pad'; pad.hidden = true;
  pad.style.cssText = 'position:absolute;inset:0;z-index:1;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab';
  pad.innerHTML = `<div class="xp-stick" aria-hidden="true"><i></i></div><div class="xp-hint" lang="fa" dir="rtl" role="status"></div><button type="button" class="xp-edge" hidden></button>`;
  host.append(pad);
  const stickEl = pad.querySelector('.xp-stick'), knob = stickEl.firstElementChild, hint = pad.querySelector('.xp-hint'), edge = pad.querySelector('.xp-edge');
  edge.innerHTML = `<span lang="fa" dir="rtl">${coarse ? 'لبهٔ بام: برای پایین رفتن بزنید' : 'لبهٔ بام: برای پایین رفتن کلید C'}</span><small>${coarse ? 'The edge: tap to go down' : 'The edge: press C to go down'}</small>`;
  edge.addEventListener('pointerdown', (e) => e.stopPropagation()); edge.addEventListener('click', () => goDown());
  const stick = { on: false, id: -1, x: 0, y: 0, dx: 0, dy: 0 }, looks = new Map(); let pinch = null, hintTimer = 0, lastDown = -1e9;
  const SR = 52;   // the stick's reach, px
  function showHint() {
    hint.innerHTML = (coarse ? FA.touch : FA.desk).map((s) => `<span>${s}</span>`).join('');
    // shown only the first two times on this device, briefly, and gone at the first touch or key (owner: it stayed too long)
    let n = 0; try { n = +localStorage.getItem('xp-hint') || 0; localStorage.setItem('xp-hint', n + 1); } catch {}
    if (n >= 2) return;
    hint.classList.add('xp-show'); clearTimeout(hintTimer); hintTimer = setTimeout(() => hint.classList.remove('xp-show'), 3000);
  }
  const placeStick = (x, y) => { stickEl.style.left = `${x}px`; stickEl.style.top = `${y}px`; };
  const restStick = () => { const b = pad.getBoundingClientRect(); placeStick(Math.min(96, b.width * 0.22), b.height - Math.min(120, b.height * 0.16)); knob.style.transform = ''; stickEl.classList.remove('xp-on'); };
  const rel = (e) => { const b = pad.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const sens = () => 0.0032 * fovNow / 56;
  pad.addEventListener('pointerdown', (e) => {
    if (state !== 'on') return;
    e.preventDefault(); pad.setPointerCapture?.(e.pointerId);
    const [x, y] = rel(e), b = pad.getBoundingClientRect();
    // two fingers put down together in the air are a pinch, also where one of them lands on the stick's side
    const both = fly && e.pointerType !== 'mouse' && performance.now() - lastDown < 250; lastDown = performance.now();
    if (both && stick.on && Math.hypot(stick.dx, stick.dy) < 0.25 && !looks.size) { looks.set(stick.id, [stick.x0 + stick.dx * SR, stick.y0 + stick.dy * SR]); stick.on = false; stick.dx = stick.dy = 0; restStick(); }
    if (e.pointerType !== 'mouse' && !stick.on && !(both && looks.size === 1) && x < b.width * 0.5 && y > b.height * 0.45) {
      stick.on = true; stick.id = e.pointerId; stick.dx = stick.dy = 0; stick.x0 = x; stick.y0 = y;
      stick.x = MathUtils.clamp(x, SR + 8, b.width - SR - 8); stick.y = MathUtils.clamp(y, SR + 8, b.height - SR - 8);
      placeStick(stick.x, stick.y); stickEl.classList.add('xp-on'); hideHintSoon(); return;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    looks.set(e.pointerId, [x, y]); pad.style.cursor = 'grabbing'; hideHintSoon();
    if (looks.size === 2) { const [p, r] = [...looks.values()]; pinch = Math.hypot(p[0] - r[0], p[1] - r[1]); }
  });
  pad.addEventListener('pointermove', (e) => {
    if (state !== 'on') return;
    const [x, y] = rel(e);
    if (stick.on && e.pointerId === stick.id) {
      let dx = x - stick.x, dy = y - stick.y; const l = Math.hypot(dx, dy); if (l > SR) { dx *= SR / l; dy *= SR / l; }
      stick.dx = dx / SR; stick.dy = dy / SR; knob.style.transform = `translate(${dx}px,${dy}px)`; return;
    }
    if (!looks.has(e.pointerId)) return;
    const [px, py] = looks.get(e.pointerId); looks.set(e.pointerId, [x, y]);
    if (looks.size >= 2 && pinch !== null) {
      const [p, r] = [...looks.values()], d = Math.hypot(p[0] - r[0], p[1] - r[1]);
      if (fly) zoom.pinch(d - pinch, Math.log(Math.max(20, d) / Math.max(20, pinch)), [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2]); else push += (d - pinch) * 0.025; pinch = d; return;
    }
    if (glide) { glide.oy += (x - px) * sens(); glide.op += (y - py) * sens(); return; } if (trip) trip.looked = true;
    tYaw += (x - px) * sens(); tPitch = MathUtils.clamp(tPitch + (y - py) * sens(), -1.35, 1.35);
  });
  const up = (e) => {
    if (stick.on && e.pointerId === stick.id) { stick.on = false; stick.dx = stick.dy = 0; restStick(); }
    looks.delete(e.pointerId); if (looks.size < 2) pinch = null; if (!looks.size) pad.style.cursor = 'grab';
  };
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('lostpointercapture', up);
  pad.addEventListener('wheel', (e) => { e.preventDefault(); if (state !== 'on') return; if (fly) { zoom.wheel(e, e.clientX || e.clientY ? rel(e) : null); return; } const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; push -= MathUtils.clamp(d, -120, 120) / 100 * (e.ctrlKey ? 0.5 : 1.4); }, { passive: false });
  pad.addEventListener('contextmenu', (e) => e.preventDefault());
  pad.addEventListener('dblclick', (e) => e.preventDefault());
  const hideHintSoon = () => { clearTimeout(hintTimer); hint.classList.remove('xp-show'); };
  const MINE = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight', 'KeyQ', 'KeyE', 'KeyC', 'Space', 'KeyF', 'Escape', 'Equal', 'Minus', 'NumpadAdd', 'NumpadSubtract', 'Digit0', 'PageUp', 'PageDown']);
  function onKey(e) {
    if (state !== 'on' || api.hold || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (!MINE.has(e.code) && !['+', '-', '='].includes(e.key)) return;
    // the page's own keys (arrows go to the next place, + and - zoom) wait while exploring
    e.stopImmediatePropagation();
    if (e.code === 'Space' && e.target?.closest?.('button, a')) return;   // let a focused button take its Space
    e.preventDefault();
    if (e.type === 'keyup') { keys.delete(e.code); return; }
    if (!e.repeat) {
      if (e.code === 'Escape') { if (!giveUp()) exit(); return; }
      if (e.code === 'KeyC' && !fly && below) { goDown(); return; }
      if (e.code === 'KeyF') { api.setFly(!fly); return; }
      if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') { if (fly) zoom.key(2); else push += 2; }
      if (e.key === '-' || e.code === 'NumpadSubtract') { if (fly) zoom.key(-2); else push -= 2; }
    }
    keys.add(e.code); hideHintSoon();
  }
  const onBlur = () => keys.clear();

  // ------------------------------------------------------------------ moving
  const fwd = new Vector3(), side = new Vector3(), mv = new Vector3(), dirs = [0, 0.6, -0.6, 1.2, -1.2];
  function tryMove(dx, dz) {   // walk by (dx, dz), in short steps, sliding along whatever stops it
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.1)); let moved = 0;
    for (let s = 0; s < n; s++) {
      const sx = dx / n, sz = dz / n, from = hAt(pos.x, pos.z);
      let ok = false, soonHere = false;
      for (const a of dirs) {   // straight on, then turned along the wall, a little shorter each time
        const c = Math.cos(a), sn = Math.sin(a), k = a === 0 ? 1 : Math.cos(a) * 0.9;
        const ex = (sx * c - sz * sn) * k, ez = (sx * sn + sz * c) * k;
        if (free(pos.x + ex, pos.z + ez, from)) { pos.x += ex; pos.z += ez; moved += Math.hypot(ex, ez); ok = true; break; }
        // this floor ends here: another one going on within a step (the top or the foot of a stair)?
        if (MANY && a === 0) {
          const nx = pos.x + ex, nz = pos.z + ez;
          const L = LV.find((l) => l !== cur && there(l) && near(l, nx, nz, from - STEP, from + STEP) && on(l, () => free(nx, nz, from)));
          if (L) { use(L); pos.x = nx; pos.z = nz; moved += Math.hypot(ex, ez); ok = true; changed(); break; }
          const M = LV.find((l) => !l.G && isReady(l) && near(l, nx, nz, from - STEP, from + STEP)); if (M) { want(M); soonHere = true; }   // (it may go on there in a moment)
        }
      }
      if (!ok && soonHere) { vel.multiplyScalar(0.5); break; }
      if (!ok) { vel.multiplyScalar(0.5); atEdge(sx, sz, from); break; }
    }
    return moved;
  }

  // on foot at the edge of a roof or a terrace there is no way on but down: after half a second of pushing on, a pill says so, and the
  // key C (or a tap on it) takes one to the nearest place to stand below
  let edgeT = 0, edgeAt = 0, below = null;
  function atEdge(sx, sz, from) {
    const now = performance.now(), l = Math.hypot(sx, sz) || 1; if (now - edgeAt > 400) edgeT = now; edgeAt = now;
    if (now - edgeT < 500 || below) return;
    // (not at a wall, a rail or a parapet: only where the ground itself ends)
    for (let d = 0.15; d < 0.8; d += 0.1) { const x = pos.x + sx / l * d, z = pos.z + sz / l * d, q = G.terrain ? -1 : cellOf(x, z); if (G.terrain ? G.terrain.blocked?.(x, z, hAt(x, z)) : q < 0 || (G.blk[q] === 1 && !(G.H[q] < from - 1))) return; }   // (what is marked at the foot below is the wall one stands on)
    for (const d of [0.8, 1.4, 2.2, 3.2, 4.5]) {   // just over the edge, with nothing in the way: how deep is it?
      const x = pos.x + sx / l * d, z = pos.z + sz / l * d; let L = null, h = -Infinity;
      for (const c of LV) { if (!c.G) continue; const y = on(c, () => (free(x, z, hAt(x, z)) ? hAt(x, z) : NaN)); if (y > from - 1.5) return; if (y > h) { h = y; L = c; } }   // (ground goes on there: it is a wall or a rail that stops us)
      if (L) { below = { p: [x, h + EYE, z], level: L.id }; edge.hidden = false; return; }
    }
  }
  const goDown = () => { if (!below) return; const b = below; noEdge(); goto(b.p, yaw, pitch, { fly: false, level: b.level }); };
  const noEdge = () => { below = null; edge.hidden = true; edgeT = 0; };

  // what one looks at in the air (explore-zoom.js): the height of what stands at (x, z), from the look from above, or the ground where nothing stands on it
  const standing = (x, z) => { const t = topAt(line, x, z), h = G ? hAt(x, z) : NaN; return Number.isFinite(t) && !(t - h < 0.7) ? t : h; };
  // the ground under one, also where no floor reaches; and how high above it one is
  const bottom = () => { let h = G ? hAt(pos.x, pos.z) : NaN; if (Number.isFinite(h)) return Math.min(floor, pos.y); h = topAt(line, pos.x, pos.z); return Math.min(Number.isFinite(h) ? h : floor, pos.y); }, above = () => pos.y - bottom();
  const look = (d) => { const b = bottom(); return sight(standing, pos, d, b, pos.y - b); };
  function rayAt(at) {   // the direction through the point `at` (px) of the picture, its middle when null
    const d = new Vector3(0, 0, -1); if (at) { const b = pad.getBoundingClientRect(), t = Math.tan(fovNow * Math.PI / 360); d.x = (2 * at[0] / b.width - 1) * t * camera.aspect; d.y = (1 - 2 * at[1] / b.height) * t; }
    return d.normalize().applyQuaternion(q.setFromEuler(eul.set(pitch, yaw, 0, 'YXZ')));
  }
  // the ground no zoom goes under: the lowest floor there is at (x, z) (roofs are flown through), and where there is none what the look from above saw
  const deepest = (x, z) => { let g = NaN; for (const L of LV) { if (!L.G || !L.here) continue; const h = on(L, () => hAt(x, z)); if (!(h >= g)) g = Number.isNaN(h) ? g : h; } return Number.isNaN(g) ? topAt(line, x, z) : g; };
  function zoomed(dt) {
    const mvd = zoom.step(dt, pos, rayAt, look, above()); if (!mvd) return;
    const room = FLY_MAX - pos.y; if (mvd.y > 0 && room < Infinity) { const most = ease(room, dt); if (mvd.y > most) { mvd.multiplyScalar(most / mvd.y); if (room < 0.3) zoom.clear(); } }   // (at the ceiling one comes to rest, not on backward along it)
    const g0 = deepest(pos.x, pos.z) + 1.2, over = pos.y >= g0 - 1; if (over && mvd.y < 0) mvd.y = Math.max(mvd.y, -ease(pos.y - g0, dt, 10));
    pos.add(mvd); if (!over) return; const g = deepest(pos.x, pos.z) + 1.2; if (pos.y < g && g - g0 < 2.5) pos.y = Math.max(g - 0.9, pos.y + (g - pos.y) * (1 - Math.exp(-dt * 10)));   // (up along a slope; the side of a terrace is flown through as any wall)
  }

  // the camera where the visitor is now (as last drawn); not in the set view, nor on the flight back to it
  function put(cam) {
    if (state !== 'on') return;
    cam.position.copy(pos); cam.quaternion.setFromEuler(eul.set(pitch, yaw, 0, 'YXZ')); cam.updateMatrixWorld();
  }
  // while floors are there in patches only: the one whose patch is to be made anew now (its edge is near, or things came or are shown now that stand in the way)
  let patchT = 0, due = null; const LEAD = () => (fly ? 22 : 9);   // metres ahead of one it lies: in the air one is there sooner
  function patchDue(dt) {
    due = LV.find((q) => q.near && isReady(q)); if (due) return 1; due = LV.find((q) => q.G?.patch && isReady(q) && (q.G.now !== q.ver || !covers(q, pos.x, pos.z, EDGE)) && (q === cur || near(q, pos.x, pos.z, pos.y - 4, pos.y + 1))); if (due) return 1;
    if (!cur.G?.patch || (patchT += dt) < 2) return 0; patchT = 0; due = cur; return signature() !== cur.G.sig || (!fly && shownLater(cur)) ? 2 : 0;
  }
  function update(t, dt, cam) { moving = state === 'on'; within = true; try { step(t, dt, cam); } finally { moving = within = false; forPicture(); } }
  function step(t, dt, cam) {
    took = dt; if (state === 'off') { ahead(dt); return; }
    put(cam);   // the scene's update() may have moved it
    if (cam.fov !== setFov) baseFov = cam.fov;   // the engine or the scene set its own (a resize, a phone)
    if (state === 'leaving') return flyBack(dt, cam);
    enterT += dt; if (making && !(trip && !trip.at && !trip.land && !trip.idle)) lookOn();   // (the floor one is on the way to goes before the look from above: both read from the card; but while one only waits for the scene, one has to know what stands under the place: without it one hung at the height one had come from, inside Bishapur's hill)
    if (glide) return glideStep(dt, cam);
    for (const l of LV) isReady(l); if (remade && !trip) { settle(); if (glide) return glideStep(dt, cam); }
    if (noFloor && !trip) awaited();
    if (wanted && (wanted.G || !isReady(wanted))) wanted = null;
    const used = !!trip && travel(); if (glide) return glideStep(dt, cam);
    const next = trip ? 0 : patchDue(dt), busy = wanted || LV.find((l) => l.job) || LV.find(old), ahead1 = hope && !trip && hoped(); checkT += dt; soonT += dt;
    if (used) { /* the floor one is on the way to goes first */ }
    else if (next) round(due, pos.x + MathUtils.clamp(vel.x * 1.5, -LEAD(), LEAD()), pos.z + MathUtils.clamp(vel.z * 1.5, -LEAD(), LEAD()), 8, 3, next);
    else if (over) overhead();
    else if (ahead1) round(ahead1, hope.p[0], hope.p[2], 4);
    else if (busy && busy === wanted && large(busy)) { if (round(busy, pos.x, pos.z, 8) && fly) seeAround(); }
    else if (busy) { if (work(busy, busy === wanted ? 8 : 4) && fly) seeAround(); }   // parts that came or changed are read a bit each frame
    else if (checkT > 2) { checkT = 0; if (signature() !== G.sig) work(cur, 4); else if (!fly && shownLater(cur)) readLater(cur); }
    else if (MANY && soonT > 0.3) { soonT = 0; const l = coming(12 + Math.min(45, 1.5 * Math.hypot(vel.x, vel.z))); if (l) round(l, pos.x, pos.z, 4); }   // (so are floors one comes near)
    // looking: eased toward where the pointer put it
    const kl = 1 - Math.exp(-dt * 22); yaw += (tYaw - yaw) * kl; pitch += (tPitch - pitch) * kl;
    // where the input wants to go
    const run = keys.has('ShiftLeft') || keys.has('ShiftRight');
    let f = 0, s = 0, u = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1; if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) s += 1; if (keys.has('KeyA') || keys.has('ArrowLeft')) s -= 1;
    if (keys.has('KeyE') || keys.has('Space') || keys.has('PageUp')) u += 1; if (keys.has('KeyQ') || keys.has('KeyC') || keys.has('PageDown')) u -= 1;
    if (stick.on) { const m = Math.hypot(stick.dx, stick.dy), g = m < 0.12 ? 0 : (m - 0.12) / 0.88 / m; f -= stick.dy * g; s += stick.dx * g; }
    let led = false; if (trip && !trip.landing) {   // on the way: the visitor's own move takes over at once; far from the place it ends the trip, near it one flies about and still comes down when it is ready
      if (f || s || u || Math.abs(push) > 0.05 || zoom.on) { trip.input = performance.now(); if (!trip.land) { trip.mine = true; if (Math.hypot(pos.x - trip.p[0], pos.z - trip.p[2]) > 70) giveUp(); } }
      led = !!trip && !trip.land && !trip.mine && fly;
    }
    const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; }
    const plain = fly ? cfg.fly?.speed ?? 11 : 2.1, faster = (run ? 2.6 : stick.on && Math.hypot(stick.dx, stick.dy) > 0.97 ? 1.7 : 1);
    fwd.set(-Math.sin(yaw), 0, -Math.cos(yaw)); side.set(-fwd.z, 0, fwd.x);
    if (fly) { const cp = Math.cos(pitch); let v = { go: 0, side: 0, up: 0 }; if (f || s || u) v = paces.at(plain, faster, look(rayAt(null)), above(), dt); else if (vel.lengthSq() < 1) paces.rest();
      mv.set(fwd.x * cp * f * v.go, Math.sin(pitch) * f * v.go + u * v.up, fwd.z * cp * f * v.go).addScaledVector(side, s * v.side); }
    else mv.copy(fwd).multiplyScalar(f).addScaledVector(side, s).multiplyScalar(plain * faster);
    if (led) {
      const T = trip, gx = T.at ? T.at.to.x : T.p[0], gz = T.at ? T.at.to.z : T.p[2], gy = T.at ? T.at.to.y - EYE : T.p[1] != null ? T.p[1] - EYE : Math.max(...[T.from.y - (T.flew ? 0 : EYE), topAt(line, gx, gz)].filter(Number.isFinite));
      onward(pos, hoverAt(gx, gz, gy, T.y, line, AIR(), FLY_MAX), line, T.fast, FLY_MAX, mv); if (!T.looked) { const a = toward(pos, gx, gy + 1, gz, yaw, pitch, T.y, dt); yaw = tYaw = yaw + a.yaw; pitch = tPitch = pitch + a.pitch; }
      if (T.held) mv.set(0, 1.5, 0);   // (still under the ceiling)
    } else if (trip?.landing) mv.set(0, 0, 0);
    vel.lerp(mv, 1 - Math.exp(-dt * (led ? 2.6 : mv.lengthSq() ? 7 : 9)));
    // the wheel, + / - and the pinch: a push forward or back, used up smoothly
    if (fly) push = 0; else zoom.clear(); const pk = 1 - Math.exp(-dt * 6), pd = push * pk; push -= pd;
    if (fly) {
      const lk = lift * (1 - Math.exp(-dt * 2.2)); lift -= lk;
      const E = AIR(), to = (v, room, k) => (dt > 0 && v * dt > ease(room, dt, k) ? ease(room, dt, k) / dt : v);   // (fast up there: one comes to rest at the ends of the world)
      if (!led) { vel.x = vel.x > 0 ? to(vel.x, E[2] - pos.x, 5) : -to(-vel.x, pos.x - E[0], 5); vel.z = vel.z > 0 ? to(vel.z, E[3] - pos.z, 5) : -to(-vel.z, pos.z - E[1], 5); if (FLY_MAX < Infinity && vel.y > 0) vel.y = to(vel.y, FLY_MAX - pos.y, 6); }
      pos.addScaledVector(vel, dt); zoomed(dt); pos.y += lk;
      // through everything, walls, roofs and hills (owner, 23 Dec 2026): only the world's own ends hold one, a little beyond the bounds,
      // under the ceiling and not below the lowest ground; along them one slides
      const A = AIR(); pos.x = MathUtils.clamp(pos.x, A[0], A[2]); pos.z = MathUtils.clamp(pos.z, A[1], A[3]);
      if (MANY) { const L = levelBelow(pos.x, pos.z, pos.y - 0.8); if (L !== cur) { use(L); changed(); } }
      let g = -Infinity; for (let k = -1; k < 8; k++) { const hh = hAt(pos.x + (k < 0 ? 0 : RING[k][0] * 0.8), pos.z + (k < 0 ? 0 : RING[k][1] * 0.8)); if (hh > g) g = hh; }
      if (g > -Infinity) floor = Math.min(g, pos.y);
      const lo = lowest() + 1.2; if (pos.y < lo) { pos.y += (lo - pos.y) * Math.min(1, dt * 10); if (vel.y < 0) vel.y = 0; }
      if (pos.y > FLY_MAX) { pos.y = FLY_MAX; if (vel.y > 0) vel.y = 0; }
    } else {
      tryMove(vel.x * dt + fwd.x * pd, vel.z * dt + fwd.z * pd);
      if (below && performance.now() - edgeAt > 2500) noEdge();
      const fl = floorAt(pos.x, pos.z); if (!Number.isNaN(fl)) floor = fl;
      const want = floor + EYE, k = landing ? 3 : 9;
      pos.y += (want - pos.y) * (1 - Math.exp(-dt * k));
      if (landing && Math.abs(want - pos.y) < 0.05) landing = false;
    }
    // the lens: eased from the scene's to the wider walking one
    fovNow += (targetFov() - fovNow) * (1 - Math.exp(-dt * 3));
    pose(cam, pos, q.setFromEuler(eul.set(pitch, yaw, 0, 'YXZ')), fovNow, fly ? Math.max(0, pos.y - floor) : 0);
  }
  function flyBack(dt, cam) {
    // the scene's own view this frame (the engine and the scene have just set it): fly there in an arc
    const L = leave;
    if (!L.d) { L.d = L.p.distanceTo(cam.position); L.dur = ctx.STILL ? 0.5 : 1.3 + Math.min(1.4, L.d / 120); L.arc = ctx.STILL ? 0 : Math.min(28, L.d * 0.22); }
    L.t += dt / L.dur;
    if (L.t >= 1) { state = 'off'; setFov = -1; cam.fov = baseFov; lens(cam, 0); cam.updateProjectionMatrix(); changed(); return; }
    const e = L.t < 0.5 ? 4 * L.t ** 3 : 1 - (-2 * L.t + 2) ** 3 / 2;
    const p = new Vector3().lerpVectors(L.p, cam.position, e); p.y += Math.sin(Math.PI * e) * L.arc;
    const qq = L.q.clone().slerp(cam.quaternion, e);
    pos.copy(p); fovNow = MathUtils.lerp(L.fov, baseFov, e);
    eul.setFromQuaternion(qq, 'YXZ'); pitch = tPitch = eul.x; yaw = tYaw = eul.y;
    pose(cam, p, qq, fovNow);
  }
  function pose(cam, p, qq, fov, up = 0) {
    cam.position.copy(p); cam.quaternion.copy(qq); lens(cam, up);
    if (Math.abs(cam.fov - fov) > 1e-3) { cam.fov = fov; cam.updateProjectionMatrix(); }
    setFov = cam.fov; cam.updateMatrixWorld();
    if (skyDome) skyDome.position.copy(p);
  }
  // with reduced motion the engine draws only when something changes: while exploring, draw every frame ourselves
  function stillLoop() {
    if (!ctx.STILL || !api.frame || stillLoop.on) return; stillLoop.on = true;
    const step = () => { if (state === 'off') { stillLoop.on = false; return; } api.frame(); requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function quit() {   // out at once, no flight back: another view takes over
    stopStart(); if (state === 'off') return; exit(); state = 'off'; leave = null; setFov = -1; pad.hidden = true;
    camera.fov = baseFov; lens(camera, 0); camera.updateProjectionMatrix();
  }
  function dispose() { endTrip(); pill.hide(); stopStart(); exit(); state = 'off'; pad.remove(); removeEventListener('keydown', onKey, true); removeEventListener('keyup', onKey, true); removeEventListener('resize', onResize); }

  const onResize = () => { if (state === 'on' && !stick.on) restStick(); };
  addEventListener('resize', onResize);
  requestAnimationFrame(restStick);
  api.update = update; api.put = put;
  if (cfg.debug) window.__explore = api;
  return api;
}

// the overlay's own look (the scene may be shown in any page, so it brings its style with it)
function addStyle() {
  if (document.getElementById('xp-style')) return;
  const st = document.createElement('style'); st.id = 'xp-style';
  st.textContent = `
.xp-stick{position:absolute;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;pointer-events:none;
  background:radial-gradient(circle,rgba(255,255,255,.10) 0,rgba(255,255,255,.18) 62%,rgba(255,255,255,.04) 64%);
  border:1.5px solid rgba(255,255,255,.55);box-shadow:0 0 0 1px rgba(0,0,0,.18),0 2px 14px rgba(0,0,0,.18);opacity:.55;transition:opacity .2s}
.xp-stick i{position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;
  background:rgba(255,255,255,.78);box-shadow:0 1px 6px rgba(0,0,0,.3);transition:transform .12s ease-out}
.xp-stick.xp-on{opacity:.9}.xp-stick.xp-on i{transition:none}
@media (pointer:fine){.xp-stick:not(.xp-on){display:none}}
.xp-hint{position:absolute;left:50%;bottom:72px;transform:translateX(-50%);pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:4px;
  max-width:min(92vw,560px);padding:14px 20px;border-radius:16px;background:rgba(12,16,22,.52);color:#f3f1ea;
  font:500 15px/1.6 Vazirmatn,Vazir,Tahoma,"Geeza Pro",system-ui,sans-serif;text-align:center;pointer-events:none;
  backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;transition:opacity .9s ease}
.xp-hint.xp-show{opacity:1;transition:opacity .35s ease}
.xp-edge{position:absolute;left:50%;bottom:92px;transform:translateX(-50%);border:0;cursor:pointer;padding:8px 18px;border-radius:999px;background:rgba(12,16,22,.6);color:#f3f1ea;
  font:500 14px/1.5 Vazirmatn,Vazir,Tahoma,"Geeza Pro",system-ui,sans-serif;text-align:center;white-space:nowrap;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.xp-edge small{display:block;font-size:11px;opacity:.8}.xp-edge[hidden]{display:none}
@media (max-width:600px){.xp-edge{bottom:150px}}
@media (max-width:600px){.xp-hint{font-size:13px;padding:10px 14px;bottom:96px}}
@media (prefers-reduced-motion:reduce){.xp-hint,.xp-stick i{transition:none}}`;
  document.head.append(st);
}
