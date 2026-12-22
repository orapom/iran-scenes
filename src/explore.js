// Explore mode: walk (or fly) freely through a scene that opts in, from the view it opens in and back again.
// A scene opts in by returning `explore` from build() (see src/scenes/README.md, "Explore"). view.js's show() wraps
// every scene with withExplore(); the view it returns then has `view.explore` (null for scenes that do not opt in):
//   view.explore.enter() / .exit() / .toggle()     go in (from the current view) / fly back to the scene's set view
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
//     count as they appear).
// Several floors (`levels`): each floor has these two grids of its own, made when it is first needed. A stair is given
// in the ground of both floors it joins; where the floor underfoot ends and another goes on within a step, the walk
// carries over to it.
// A land too wide for a grid (`terrain`, a whole island) gives its ground as a function instead: `terrain: { height(x, z),
// blocked(x, z, h) }`, true to the metre anywhere inside the bounds, no grid made; further `levels` may still have grids.
// A move is allowed when the ground under the body's ring rises or falls by less than `step` and nothing blocks it;
// otherwise it slides along the wall. No head bob; gentle damping on walking and looking.
import { Vector3, Quaternion, Euler, Matrix4, MathUtils, OrthographicCamera, WebGLRenderTarget, ShaderMaterial, DoubleSide, NearestFilter, Color, Box3, Raycaster } from 'three';
import { solidsOnGrid, levelOf } from './explore-solids.js';
import { skyline, nearAt } from './explore-near.js';

// view.js: wrap a scene so that its build() result, if it has `explore`, gets a controller (hook.ctl)
// Scenes that read the visitor's eye themselves as a frame is drawn, and compare it in update() with the set view the
// camera then stood at: they still get the set view, as `explore: { updateFrom: 'set' }` asks for.
const OWN_EYE = new Set(['masjid-al-haram', 'hormuz-island', 'sabalan']);

export function withExplore(def, hook) {
  return { ...def, build(ctx) {
    const r = def.build(ctx);
    if (!r || !r.explore) return r;
    const ctl = explorer(ctx, r.explore);
    ctl.updateFrom = r.explore.updateFrom ?? (OWN_EYE.has(def.id) ? 'set' : 'visitor');
    const up = r.update;
    // the engine has just put the camera at the set view: while exploring, the scene's update() gets it where the visitor
    // is (level of detail, near(), shadows that follow); whatever the scene then does to it does not move the visitor
    r.update = (t, dt, cam) => { if (ctl.updateFrom === 'visitor') ctl.put(cam); if (up) up(t, dt, cam); ctl.update(t, dt, cam); };
    hook.ctl = ctl;
    return r;
  } };
}

const LAYER = 31, TAU = Math.PI * 2;
const FA = {
  desk: ['برای نگاه کردن بکشید', 'با W A S D یا کلیدهای پیکان راه بروید، با Shift تندتر', 'با چرخ موس یا + و − جلو و عقب بروید', 'کلید F پرواز، کلید Esc بازگشت'],
  touch: ['با دستهٔ پایین چپ راه بروید', 'برای نگاه کردن جای دیگر را بکشید', 'با دو انگشت جلو و عقب بروید'],
};

export function explorer(ctx, cfg) {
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
  const LV = [{ id: cfg.levelId ?? 'g', ground: cfg.ground, solids: cfg.solids, posts: cfg.posts, bounds: cfg.bounds, cell: cfg.cell, terrain: cfg.terrain, G: null },
    ...(cfg.levels || []).map((l) => ({ bounds: cfg.bounds, cell: cfg.cell, ...l, G: null }))];
  const MANY = LV.length > 1;
  let G = null, cur = LV[0];
  const groundOf = (L) => (typeof L.ground === 'function' ? L.ground() : L.ground || []).filter(Boolean);
  const solidList = () => (typeof cur.solids === 'function' ? cur.solids() : cur.solids || []).filter(Boolean);
  const signature = () => { let n = 0; for (const o of solidList()) o.traverse((m) => { if (m.isMesh && m.geometry?.attributes.position) n += m.geometry.attributes.position.count * (m.count || 1) + 1; }); return n; };

  function buildGrid() {
    const t0 = performance.now();
    if (cur.terrain) { G = cur.G = { terrain: cur.terrain, B: cur.bounds, nx: 0, nz: 0, cell: 0, ms: 0, tris: 0, sig: signature(), checked: t0 }; return; }
    scene.updateMatrixWorld(true);
    const B = cur.bounds.map(([x, z]) => [x * C - z * S, x * S + z * C]);
    let cell = cur.cell ?? 0.125; const ground = groundOf(cur);
    const gx0 = Math.min(...B.map((p) => p[0])) - 1, gx1 = Math.max(...B.map((p) => p[0])) + 1;
    const gz0 = Math.min(...B.map((p) => p[1])) - 1, gz1 = Math.max(...B.map((p) => p[1])) + 1;
    const maxTex = Math.min(4096, renderer.capabilities.maxTextureSize);
    cell = Math.max(cell, (gx1 - gx0) / maxTex, (gz1 - gz0) / maxTex);
    const nx = Math.ceil((gx1 - gx0) / cell), nz = Math.ceil((gz1 - gz0) / cell), N = nx * nz;

    // the height field: the ground objects seen from straight above, their world height packed in 24 bits
    const box = new Box3(); for (const o of ground) box.expandByObject(o);
    const y0 = box.min.y - 2, y1 = box.max.y + 2;
    const w = nx * cell, h = nz * cell, cgx = gx0 + w / 2, cgz = gz0 + h / 2;
    const cam = new OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.5, y1 - y0 + 1);
    cam.position.set(cgx * C + cgz * S, y1 + 0.5, -cgx * S + cgz * C);
    cam.up.set(-S, 0, -C); cam.lookAt(cam.position.x, y0, cam.position.z); cam.layers.set(LAYER); cam.updateMatrixWorld();
    const mat = new ShaderMaterial({
      side: DoubleSide, uniforms: { y0: { value: y0 }, y1: { value: y1 } },
      vertexShader: `varying float vY; void main(){ vec4 p = vec4(position, 1.0);
        #ifdef USE_INSTANCING
        p = instanceMatrix * p;
        #endif
        vec4 w = modelMatrix * p; vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform float y0, y1; varying float vY; void main(){
        float v = floor(clamp((vY - y0) / (y1 - y0), 0.0, 1.0) * 16777215.0);
        float r = floor(v / 65536.0); float g = floor((v - r * 65536.0) / 256.0); float b = v - r * 65536.0 - g * 256.0;
        gl_FragColor = vec4(r / 255.0, g / 255.0, b / 255.0, 1.0); }`,
    });
    const rt = new WebGLRenderTarget(nx, nz, { minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: true });
    const marked = [], shown = [], lods = new Map(); for (const o of ground) o.traverse((m) => {
      if (m.isMesh || m.isInstancedMesh) { m.layers.enable(LAYER); marked.push(m); }
      if (m.isLOD) { const l = levelOf(m, lods, true); if (l) for (const c of m.children) { shown.push([c, c.visible]); c.visible = c === l; } }   // the same level every time
    });
    const prevRT = renderer.getRenderTarget(), prevOv = scene.overrideMaterial, prevCC = renderer.getClearColor(new Color()), prevCA = renderer.getClearAlpha();
    const prevSh = renderer.shadowMap.needsUpdate, prevAuto = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false;
    scene.overrideMaterial = mat; renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear();
    renderer.render(scene, cam);
    const px = new Uint8Array(N * 4); renderer.readRenderTargetPixels(rt, 0, 0, nx, nz, px);
    scene.overrideMaterial = prevOv; renderer.setRenderTarget(prevRT); renderer.setClearColor(prevCC, prevCA);
    renderer.shadowMap.autoUpdate = prevAuto; renderer.shadowMap.needsUpdate = prevSh;
    for (const m of marked) m.layers.disable(LAYER); for (const [c, v] of shown) c.visible = v;
    rt.dispose(); mat.dispose();
    // screen right is +gx, screen up is -gz: image row 0 (the bottom) is the largest gz
    const H = new Float32Array(N).fill(NaN), K = 16777215;
    for (let jr = 0; jr < nz; jr++) { const j = nz - 1 - jr; for (let i = 0; i < nx; i++) {
      const s = (jr * nx + i) * 4; if (px[s + 3] < 128) continue;
      H[j * nx + i] = y0 + ((px[s] * 65536 + px[s + 1] * 256 + px[s + 2]) / K) * (y1 - y0);
    } }
    const blk = new Uint8Array(N);   // 1 a solid, 2 outside the bounds
    // outside the bounds polygon (grid frame), row by row
    for (let j = 0; j < nz; j++) {
      const z = gz0 + (j + 0.5) * cell, xs = [];
      for (let a = 0, b = B.length - 1; a < B.length; b = a++) { const [xa, za] = B[b], [xb, zb] = B[a]; if ((za > z) !== (zb > z)) xs.push(xa + (xb - xa) * (z - za) / (zb - za)); }
      xs.sort((p, q) => p - q);
      for (let i = 0; i < nx; i++) { const x = gx0 + (i + 0.5) * cell; let inn = false; for (const v of xs) if (x > v) inn = !inn; if (!inn) blk[j * nx + i] = 2; }
    }
    G = cur.G = { nx, nz, cell, gx0, gz0, H, blk, sig: -1 };
    readSolids();
    G.ms = Math.round(performance.now() - t0);
    if (cfg.debug) console.log('explore grid', cur.id, nx, 'x', nz, 'cell', cell.toFixed(3), G.ms, 'ms');
  }

  // the solids: every triangle against the band above the ground under it
  function readSolids() {
    if (G.terrain) { G.sig = signature(); G.checked = performance.now(); return; }
    const { nx, nz, cell, gx0, gz0 } = G;
    if (!G.H0) G.H0 = G.H.slice(); else G.H.set(G.H0);
    for (let k = 0; k < G.blk.length; k++) if (G.blk[k] === 1) G.blk[k] = 0;
    const blk = G.blk, inv = 1 / cell;
    const mark = (i, j) => { if (i >= 0 && j >= 0 && i < nx && j < nz && blk[j * nx + i] === 0) blk[j * nx + i] = 1; };
    const tri = solidsOnGrid(G, { step: STEP, head: HEAD, upper: cur !== LV[0] });   // each triangle, cell by cell (explore-solids.js)
    const v = new Vector3(), mi = new Matrix4(), mw = new Matrix4();
    let tris = 0; const lods = new Map();
    for (const root of solidList()) root.traverse((o) => {
      if (!o.isMesh || !o.geometry?.attributes.position || o.userData.noCollide) return;
      // (of a LOD always the same level, whichever is drawn now; what is hidden otherwise is no obstacle)
      for (let p = o; p; p = p.parent) if (p.parent?.isLOD ? levelOf(p.parent, lods) !== p : !p.visible) return;
      const pos = o.geometry.attributes.position, idx = o.geometry.index, nv = pos.count;
      const inst = o.isInstancedMesh ? o.count : 1;
      for (let k = 0; k < inst; k++) {
        mw.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, mi); mw.multiply(mi); }
        const P = new Float32Array(nv * 3);   // grid i, y, grid j (fractional cells)
        for (let a = 0; a < nv; a++) { v.fromBufferAttribute(pos, a).applyMatrix4(mw); P[a * 3] = (v.x * C - v.z * S - gx0) * inv; P[a * 3 + 1] = v.y; P[a * 3 + 2] = (v.x * S + v.z * C - gz0) * inv; }
        const nt = idx ? idx.count / 3 : nv / 3;
        for (let t = 0; t < nt; t++) {
          const a = (idx ? idx.getX(t * 3) : t * 3) * 3, b = (idx ? idx.getX(t * 3 + 1) : t * 3 + 1) * 3, c = (idx ? idx.getX(t * 3 + 2) : t * 3 + 2) * 3;
          if (tri(P, a, b, c)) tris++;
        }
      }
    });
    for (const [x, z, r] of cur.posts || []) {   // posts and poles: a disc each
      const gi = (x * C - z * S - gx0) * inv, gj = (x * S + z * C - gz0) * inv, rr = r * inv;
      for (let j = Math.floor(gj - rr); j <= Math.ceil(gj + rr); j++) for (let i = Math.floor(gi - rr); i <= Math.ceil(gi + rr); i++) if (Math.hypot(i + 0.5 - gi, j + 0.5 - gj) <= rr + 0.5) mark(i, j);
    }
    G.sig = signature(); G.tris = tris; G.checked = performance.now();
  }

  // ------------------------------------------------------------------ lookups (world x, z)
  const cellOf = (x, z) => { const i = Math.floor((x * C - z * S - G.gx0) / G.cell), j = Math.floor((x * S + z * C - G.gz0) / G.cell); return i < 0 || j < 0 || i >= G.nx || j >= G.nz ? -1 : j * G.nx + i; };
  const inB = (x, z) => { const B = G.B; let c = false; for (let a = 0, b = B.length - 1; a < B.length; b = a++) if ((B[a][1] > z) !== (B[b][1] > z) && x < B[b][0] + (B[a][0] - B[b][0]) * (z - B[b][1]) / (B[a][1] - B[b][1])) c = !c; return c; };
  const hAt = (x, z) => { if (G.terrain) return inB(x, z) ? G.terrain.height(x, z) : NaN; const q = cellOf(x, z); return q < 0 ? NaN : G.H[q]; };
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
    else if (performance.now() - G.checked > 2000) { G.checked = performance.now(); if (signature() !== G.sig) readSolids(); }
  }
  const on = (L, fn) => { const c = cur; use(L); const r = fn(); cur = c; G = c.G; return r; };   // ask another floor, stay on this one
  // could floor L have ground near (x, z) between heights y0 and y1? (so no grid is made before it is needed)
  function near(L, x, z, y0, y1) {
    if (L.terrain) return true;
    if (!L.box) { scene.updateMatrixWorld(true); L.box = new Box3(); for (const o of groundOf(L)) L.box.expandByObject(o); }
    const b = L.box; return x > b.min.x - 1 && x < b.max.x + 1 && z > b.min.z - 1 && z < b.max.z + 1 && y1 > b.min.y && y0 < b.max.y;
  }
  // the floor to stand on at (x, z) for feet at height y: the highest ground not above them, else the lowest there is
  function levelBelow(x, z, y) {
    let best = null, bh = -Infinity, low = null, lh = Infinity;
    for (const L of LV) {
      if (L !== LV[0] && !near(L, x, z, -Infinity, y + 1)) continue;
      const h = on(L, () => hAt(x, z)); if (Number.isNaN(h)) continue;
      if (h <= y + 0.6 && h > bh) { bh = h; best = L; } if (h < lh) { lh = h; low = L; }
    }
    return best || low || LV[0];
  }
  function nearestFree(x, z, shut) {   // spiral out (0.25 m steps, up to 40 m) to the nearest place to stand
    for (let r = 0; r <= 40; r += 0.25) {
      const n = Math.max(1, Math.round(r * TAU / 0.3));
      for (let k = 0; k < n; k++) { const a = k / n * TAU, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, h = hAt(px, pz); if (!Number.isNaN(h) && free(px, pz, h) && !(shut && pocket(px, pz, h, shut))) return [px, pz]; }
    }
    return null;
  }

  // is (x, z), with the ground at h, in a pocket too small to walk in (under 40 m2 and no way out)? Its cells go into `shut`.
  function pocket(x, z, h, shut) {
    if (G.terrain) return false;
    if (shut.has(cellOf(x, z))) return true;
    const st = [[x, z]], seen = new Set([cellOf(x, z)]), most = 40 / (G.cell * G.cell);
    for (let n = 0; n < st.length; n++) {
      if (n > most) return false;
      const [px, pz] = st[n], from = hAt(px, pz);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {   // to the cell beside it (along the grid, which may be turned)
        const qx = px + (a * C + b * S) * G.cell, qz = pz + (b * C - a * S) * G.cell, c = cellOf(qx, qz);
        if (seen.has(c)) continue;
        if (free(qx, qz, from)) { seen.add(c); st.push([qx, qz]); }
        else if (MANY && LV.some((l) => l !== cur && near(l, qx, qz, from - STEP, from + STEP) && on(l, () => free(qx, qz, from)))) return false;   // a stair
      }
    }
    for (const c of seen) shut.add(c); return true;
  }
  // the near plane: the scene's own (which it may set anew each frame) on foot, raised in the air (explore-near.js)
  let line = null, making = null, lineT = -Infinity, ownNear = 0, setNear = -1;
  function seeAround() {   // what stands around, from above: when flying starts, and again if the scene has changed or grown
    const L = LV[0], sig = L.G?.sig;
    if (cfg.near === false || making || (line && line.sig === sig && performance.now() - lineT < 20000)) return;
    const all = LV.flatMap((l) => l.bounds), xs = all.map((p) => p[0]), zs = all.map((p) => p[1]), B = [Math.min(...xs) - 24, Math.min(...zs) - 24, Math.max(...xs) + 24, Math.max(...zs) + 24];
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
  // from the air at pos down to the ground at h: is something solid in the way (a boulder, a dome)?
  const under = (h) => new Raycaster(pos.clone(), new Vector3(0, -1, 0), 0, Math.max(0, pos.y - h - 0.3)).intersectObjects(solidList(), true).length > 0;

  // ------------------------------------------------------------------ the state
  const pos = new Vector3(), vel = new Vector3(), q = new Quaternion(), eul = new Euler(0, 0, 0, 'YXZ');
  let state = 'off', fly = false, yaw = 0, pitch = 0, tYaw = 0, tPitch = 0, floor = 0, push = 0, lift = 0, landing = false;
  let fovNow = 0, baseFov = 0, setFov = -1, enterT = 0, leave = null, checkT = 0, glide = null;
  const keys = new Set();
  const targetFov = () => (camera.aspect < 0.8 ? 74 : camera.aspect < 1.2 ? 64 : 56);

  const api = {
    get active() { return state !== 'off'; }, get fly() { return fly; }, get state() { return state; }, get camera() { return camera; }, get level() { return cur.id; },
    onchange: null,
    enter, exit, toggle() { if (state === 'on') exit(); else if (state === 'off' || state === 'leaving') enter(); },
    setFly(b) {
      if (state !== 'on' || fly === !!b) return; fly = !!b;
      if (fly) { seeAround(); lift = Math.max(0, Math.min(FLY_MAX - pos.y, floor + FLY_UP - pos.y)); }
      else {
        if (MANY) use(levelBelow(pos.x, pos.z, pos.y - 0.8));
        const h = hAt(pos.x, pos.z), shut = new Set();
        if (Number.isNaN(h) || !free(pos.x, pos.z, h) || (pocket(pos.x, pos.z, h, shut) && under(h))) {   // (not into a hollow rock)
          const p = nearestFree(pos.x, pos.z, shut) || nearestFree(pos.x, pos.z); if (p) { pos.x = p[0]; pos.z = p[1]; }
        }
        floor = floorAt(pos.x, pos.z); landing = true; lift = 0;
      }
      changed();
    },
    // for scripts and tests: where the eye is, and a direct look
    info: () => ({ state, fly, level: cur.id, pos: pos.toArray().map((x) => +x.toFixed(2)), floor: +floor.toFixed(2), yaw: +yaw.toFixed(3), pitch: +pitch.toFixed(3), grid: G && { nx: G.nx, nz: G.nz, cell: G.cell, ms: G.ms, tris: G.tris }, near: +camera.near.toFixed(3) }),
    around: () => line,   // what the near plane in the air goes by (explore-near.js)
    look(y, p) { tYaw = yaw = y; tPitch = pitch = p; },
    goto,
    at: () => ({ p: pos.clone(), yaw, pitch, fly: glide ? glide.fly : fly, level: cur.id, fov: fovNow }),
    // (what stands there now may differ: a floor at another height, or a wall where the visitor stood, then the nearest free place)
    stay(a) {
      enter(true); if (state !== 'on') return false;
      let { x, y, z } = a.p; fly = a.fly;
      if (MANY) use((!fly && LV.find((l) => l.id === a.level)) || levelBelow(x, z, y - 0.8));
      let h = hAt(x, z);
      if (!fly && (Number.isNaN(h) || !free(x, z, h))) { const f = nearestFree(x, z); if (f) { [x, z] = f; h = hAt(x, z); } else fly = true; }
      pos.set(x, fly ? (Number.isNaN(h) ? y : Math.max(y, h + EYE)) : h + EYE, z);
      floor = Number.isNaN(h) ? pos.y - EYE : floorAt(x, z); landing = false; lift = 0;
      yaw = tYaw = a.yaw; pitch = tPitch = a.pitch; if (a.fov) fovNow = a.fov;
      if (fly) seeAround();
      changed(); return true;
    },
    place(x, z, level) { if (!G) return false; const L = level != null && LV.find((l) => l.id === level); if (L) use(L); const h = hAt(x, z); if (Number.isNaN(h) || !free(x, z, h)) return false; pos.set(x, h + EYE, z); floor = floorAt(x, z); return true; },
    heightAt: (x, z) => (G ? hAt(x, z) : NaN), cellAt: (x, z) => { const c = G && !G.terrain ? cellOf(x, z) : -1; return c < 0 ? null : { h: G.H[c], h0: G.H0[c], blk: G.blk[c] }; }, freeAt: (x, z) => (G ? free(x, z, hAt(x, z)) : false),
    dispose,
  };
  const changed = () => { pad.classList.toggle('xp-fly', fly); if (api.onchange) api.onchange(api); };

  function enter(quiet) {   // quiet: no hint (the visitor was exploring already)
    if (state === 'on') return;
    if (state === 'off') { cur = LV[0]; G = cur.G; }
    if (!G) buildGrid(); else if (signature() !== G.sig) readSolids();
    if (state === 'off') {
      pos.copy(camera.position);
      const d = new Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      yaw = tYaw = Math.atan2(-d.x, -d.z); pitch = tPitch = MathUtils.clamp(Math.asin(MathUtils.clamp(d.y, -1, 1)), -1.2, 1.2);
      baseFov = fovNow = camera.fov;
    }
    // (from 'leaving': carry on from where the flight back has got to)
    leave = null; fly = false; lift = 0; push = 0; vel.set(0, 0, 0);
    if (MANY) use(LV.find((l) => l.id === cfg.startLevel) || levelBelow(pos.x, pos.z, pos.y - 0.8));
    let h = hAt(pos.x, pos.z);
    if (Number.isNaN(h) || !free(pos.x, pos.z, h)) { const p = nearestFree(pos.x, pos.z); if (p) { pos.x = p[0]; pos.z = p[1]; h = hAt(p[0], p[1]); } }
    floor = Number.isNaN(h) ? pos.y - EYE : floorAt(pos.x, pos.z); landing = Math.abs(pos.y - floor - EYE) > 1;
    ownNear = camera.near; setNear = -1;
    state = 'on'; enterT = 0; stillLoop();
    if (api.zoomReset) api.zoomReset();
    pad.hidden = false; restStick(); if (quiet !== true) showHint();   // (the stick's place needs the overlay's size, 0 while hidden)
    addEventListener('keydown', onKey, true); addEventListener('keyup', onKey, true); addEventListener('blur', onBlur);
    changed();
  }
  // a jump (the site map's click): fly in an arc to (x, z), turning to (y, p); y high above the ground there: fly mode
  // (on the floor `level` when given, else the one nearest below p's height; with no height, the first floor)
  function goto(p, y = yaw, pt = 0, o = {}) {
    if (typeof o === 'string') o = { level: o }; o = o || {};
    if (state !== 'on') enter();
    if (state !== 'on' || !G) return false;
    let [x, yy, z] = p;
    if (MANY) use(LV.find((l) => l.id === o.level) || (yy == null ? LV[0] : levelBelow(x, z, yy)));
    let h = hAt(x, z);
    const wantFly = o.fly ?? (yy != null && !Number.isNaN(h) && yy - h > EYE + 2.5);
    if (!wantFly && (Number.isNaN(h) || !free(x, z, h))) { const f = nearestFree(x, z); if (!f) return false; [x, z] = f; h = hAt(x, z); }
    if (Number.isNaN(h)) h = yy ?? pos.y;
    const to = new Vector3(x, wantFly ? Math.min(FLY_MAX, yy) : h + EYE, z);
    let dy = (y - yaw) % TAU; if (dy > Math.PI) dy -= TAU; if (dy < -Math.PI) dy += TAU;
    const d = pos.distanceTo(to);
    glide = { t: 0, p0: pos.clone(), p1: to, y0: yaw, y1: yaw + dy, q0: pitch, q1: MathUtils.clamp(pt, -1.35, 1.35), fly: wantFly,
      dur: ctx.STILL ? 0.01 : 0.9 + Math.min(1.6, d / 90), arc: ctx.STILL ? 0 : Math.min(30, d * 0.25) };
    if (wantFly) seeAround();
    keys.clear(); vel.set(0, 0, 0); push = 0; lift = 0;
    return true;
  }
  function glideStep(dt, cam) {
    const g = glide; g.t = Math.min(1, g.t + dt / g.dur);
    const e = g.t < 0.5 ? 4 * g.t ** 3 : 1 - (-2 * g.t + 2) ** 3 / 2;
    pos.lerpVectors(g.p0, g.p1, e); pos.y += Math.sin(Math.PI * e) * g.arc;
    yaw = tYaw = g.y0 + (g.y1 - g.y0) * e; pitch = tPitch = g.q0 + (g.q1 - g.q0) * e;
    if (g.t >= 1) { glide = null; fly = g.fly; floor = fly ? floor : floorAt(pos.x, pos.z); landing = false; changed(); }
    fovNow += (targetFov() - fovNow) * (1 - Math.exp(-dt * 3));
    pose(cam, pos, q.setFromEuler(eul.set(pitch, yaw, 0, 'YXZ')), fovNow, Math.max(0, pos.y - floor));
  }
  function exit() {
    if (state !== 'on') return;
    glide = null;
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
  pad.innerHTML = `<div class="xp-stick" aria-hidden="true"><i></i></div><div class="xp-hint" lang="fa" dir="rtl" role="status"></div>`;
  host.append(pad);
  const stickEl = pad.querySelector('.xp-stick'), knob = stickEl.firstElementChild, hint = pad.querySelector('.xp-hint');
  const stick = { on: false, id: -1, x: 0, y: 0, dx: 0, dy: 0 }, looks = new Map(); let pinch = null, hintTimer = 0;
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
    if (e.pointerType !== 'mouse' && !stick.on && x < b.width * 0.5 && y > b.height * 0.45) {
      stick.on = true; stick.id = e.pointerId; stick.dx = stick.dy = 0;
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
      push += (d - pinch) * 0.025; pinch = d; return;
    }
    tYaw += (x - px) * sens(); tPitch = MathUtils.clamp(tPitch + (y - py) * sens(), -1.35, 1.35);
  });
  const up = (e) => {
    if (stick.on && e.pointerId === stick.id) { stick.on = false; stick.dx = stick.dy = 0; restStick(); }
    looks.delete(e.pointerId); if (looks.size < 2) pinch = null; if (!looks.size) pad.style.cursor = 'grab';
  };
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('lostpointercapture', up);
  pad.addEventListener('wheel', (e) => { e.preventDefault(); if (state !== 'on') return; const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; push -= MathUtils.clamp(d, -120, 120) / 100 * (e.ctrlKey ? 0.5 : 1.4); }, { passive: false });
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
      if (e.code === 'Escape') { exit(); return; }
      if (e.code === 'KeyF') { api.setFly(!fly); return; }
      if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') push += 2;
      if (e.key === '-' || e.code === 'NumpadSubtract') push -= 2;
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
      let ok = false;
      for (const a of dirs) {   // straight on, then turned along the wall, a little shorter each time
        const c = Math.cos(a), sn = Math.sin(a), k = a === 0 ? 1 : Math.cos(a) * 0.9;
        const ex = (sx * c - sz * sn) * k, ez = (sx * sn + sz * c) * k;
        if (free(pos.x + ex, pos.z + ez, from)) { pos.x += ex; pos.z += ez; moved += Math.hypot(ex, ez); ok = true; break; }
        // this floor ends here: another one going on within a step (the top or the foot of a stair)?
        if (MANY && a === 0) {
          const nx = pos.x + ex, nz = pos.z + ez;
          const L = LV.find((l) => l !== cur && near(l, nx, nz, from - STEP, from + STEP) && on(l, () => free(nx, nz, from)));
          if (L) { use(L); pos.x = nx; pos.z = nz; moved += Math.hypot(ex, ez); ok = true; changed(); break; }
        }
      }
      if (!ok) { vel.multiplyScalar(0.5); break; }
    }
    return moved;
  }

  // the camera where the visitor is now (as last drawn); not in the set view, nor on the flight back to it
  function put(cam) {
    if (state !== 'on') return;
    cam.position.copy(pos); cam.quaternion.setFromEuler(eul.set(pitch, yaw, 0, 'YXZ')); cam.updateMatrixWorld();
  }
  function update(t, dt, cam) {
    if (state === 'off') return;
    put(cam);   // the scene's update() may have moved it
    if (cam.fov !== setFov) baseFov = cam.fov;   // the engine or the scene set its own (a resize, a phone)
    if (state === 'leaving') return flyBack(dt, cam);
    enterT += dt; if (making) lookOn();
    if (glide) return glideStep(dt, cam);
    if ((checkT += dt) > 2) { checkT = 0; if (signature() !== G.sig) { readSolids(); if (fly) seeAround(); } }
    // looking: eased toward where the pointer put it
    const kl = 1 - Math.exp(-dt * 22); yaw += (tYaw - yaw) * kl; pitch += (tPitch - pitch) * kl;
    // where the input wants to go
    const run = keys.has('ShiftLeft') || keys.has('ShiftRight');
    let f = 0, s = 0, u = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1; if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) s += 1; if (keys.has('KeyA') || keys.has('ArrowLeft')) s -= 1;
    if (keys.has('KeyE') || keys.has('Space') || keys.has('PageUp')) u += 1; if (keys.has('KeyQ') || keys.has('KeyC') || keys.has('PageDown')) u -= 1;
    if (stick.on) { const m = Math.hypot(stick.dx, stick.dy), g = m < 0.12 ? 0 : (m - 0.12) / 0.88 / m; f -= stick.dy * g; s += stick.dx * g; }
    const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; }
    const speed = (fly ? cfg.fly?.speed ?? 11 : 2.1) * (run ? 2.6 : stick.on && Math.hypot(stick.dx, stick.dy) > 0.97 ? 1.7 : 1);
    fwd.set(-Math.sin(yaw), 0, -Math.cos(yaw)); side.set(-fwd.z, 0, fwd.x);
    if (fly) { const cp = Math.cos(pitch); mv.set(fwd.x * cp * f, Math.sin(pitch) * f + u, fwd.z * cp * f).addScaledVector(side, s); }
    else mv.copy(fwd).multiplyScalar(f).addScaledVector(side, s);
    mv.multiplyScalar(speed);
    vel.lerp(mv, 1 - Math.exp(-dt * (mv.lengthSq() ? 7 : 9)));
    // the wheel, + / - and the pinch: a push forward or back, used up smoothly
    const pk = 1 - Math.exp(-dt * 6), pd = push * pk; push -= pd;
    const pdir = fly ? new Vector3(0, 0, -1).applyQuaternion(cam.quaternion) : fwd;
    if (fly) {
      const lk = lift * (1 - Math.exp(-dt * 2.2)); lift -= lk;
      pos.addScaledVector(vel, dt).addScaledVector(pdir, pd); pos.y += lk;
      // inside the bounds, above the ground (and its walls), under the ceiling
      const q0 = G.terrain ? 0 : cellOf(pos.x, pos.z);
      if (G.terrain ? !inB(pos.x, pos.z) : q0 < 0 || G.blk[q0] === 2) { pos.x -= vel.x * dt + pdir.x * pd; pos.z -= vel.z * dt + pdir.z * pd; vel.x = vel.z = 0; }
      if (MANY) { const L = levelBelow(pos.x, pos.z, pos.y - 0.8); if (L !== cur) { use(L); changed(); } }
      let g = -Infinity; for (let k = -1; k < 8; k++) { const hh = hAt(pos.x + (k < 0 ? 0 : RING[k][0] * 0.8), pos.z + (k < 0 ? 0 : RING[k][1] * 0.8)); if (hh > g) g = hh; }
      if (g > -Infinity && !(MANY && g > pos.y + 0.2)) { if (pos.y < g + 1.2) pos.y += (g + 1.2 - pos.y) * Math.min(1, dt * 10); floor = g; }
      if (pos.y > FLY_MAX) { pos.y = FLY_MAX; if (vel.y > 0) vel.y = 0; }
    } else {
      tryMove(vel.x * dt + fwd.x * pd, vel.z * dt + fwd.z * pd);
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
  function dispose() { exit(); state = 'off'; pad.remove(); removeEventListener('keydown', onKey, true); removeEventListener('keyup', onKey, true); removeEventListener('resize', onResize); }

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
@media (max-width:600px){.xp-hint{font-size:13px;padding:10px 14px;bottom:96px}}
@media (prefers-reduced-motion:reduce){.xp-hint,.xp-stick i{transition:none}}`;
  document.head.append(st);
}
