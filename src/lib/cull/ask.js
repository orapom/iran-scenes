// What stands wholly behind something else, found out by asking the graphics card while one stands and looks round (first made for the shrine of Alaeddin, ask-cull.js there). After the solid things of a picture
// are drawn, the box of a thing is held against their depth (an occlusion query, without colour or depth of its own); the answer is read some pictures later and never waited for.
// Nothing may come late, so a thing is left out only while that is sure:
//  - the box asked about is larger than the thing, by what an eye that moves KEEP can uncover behind an edge EDGE metres off;
//  - an answer holds for eyes at most KEEP from where it was asked, and only for what stood in that picture: one looks on exactly as then, or the box stood in it whole. Who walks gets everything;
//  - what comes into the picture, after a turn or a jump, is drawn until the card has said that it is hidden; and all is asked anew when something that stood in front has gone (forget()).
// Some thousand boxes are too many to ask about one by one: they stand in a tree, a branch hidden whole is asked about once, and only where a branch shows its twigs are.
import { Box3, BufferGeometry, Float32BufferAttribute, Frustum, LessEqualDepth, Mesh, MeshBasicMaterial, Matrix4, Vector3 } from 'three';

const KEEP = 0.04, EDGE = 1.2, SLOW = 0.012, STILL = 5e-4, MOST = 70, LESS = 24, AGAIN = 90, GRID = 0.75, WHOLE = 24;
// metres; metres; metres a picture: faster is walking; radians: a turn that counts as none (less than a point of the picture); questions a picture; while one turns; pictures until all is asked again though nobody moves; boxes are rounded out
// to this; branches larger than this are not asked about whole when nothing is known yet
const VERT = '#version 300 es\nuniform mat4 M; uniform vec3 lo, hi; const int id[36] = int[36](0,1,2,2,1,3,4,6,5,5,6,7,0,4,1,1,4,5,2,3,6,6,3,7,0,2,4,4,2,6,1,5,3,3,5,7); void main() { int c = id[gl_VertexID]; gl_Position = M * vec4(mix(lo, hi, vec3(c & 1, (c >> 1) & 1, (c >> 2) & 1)), 1.); }';
const FRAG = '#version 300 es\nprecision mediump float; out vec4 o; void main() { o = vec4(1.); }';

const node = (box) => ({ box, kids: null, hid: false, at: null, way: null, pv: null, lens: 0, full: null, epoch: -1, asked: -99, q: false, fail: -99, seen: -1, placed: false });
const more = (d) => 0.1 + d * KEEP / EDGE;   // how much larger the box is that is asked about, d metres off
// did this box, larger by g, stand whole in the picture with the matrix e?
const whole = (e, b, g) => { for (let i = 0; i < 8; i++) { const x = i & 1 ? b.max.x + g : b.min.x - g, y = i & 2 ? b.max.y + g : b.min.y - g, z = i & 4 ? b.max.z + g : b.min.z - g, w = e[3] * x + e[7] * y + e[11] * z + e[15]; if (w <= 0.2 || Math.abs(e[0] * x + e[4] * y + e[8] * z + e[12]) > w || Math.abs(e[1] * x + e[5] * y + e[9] * z + e[13]) > w || e[2] * x + e[6] * y + e[10] * z + e[14] < -w) return false; } return true; };
function tree(L) {   // halves along the longest way of their middles
  if (L.length === 1) return L[0]; const mid = (c, k) => c.box.min[k] + c.box.max[k], lo = { x: 1e9, y: 1e9, z: 1e9 }, hi = { x: -1e9, y: -1e9, z: -1e9 }, n = node(new Box3()); for (const c of L) { n.box.union(c.box); for (const k of ['x', 'y', 'z']) { const v = mid(c, k); if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } }
  const k = ['x', 'y', 'z'].sort((a, b) => hi[b] - lo[b] - hi[a] + lo[a])[0]; L.sort((a, b) => mid(a, k) - mid(b, k)); const h = L.length >> 1; n.kids = [tree(L.slice(0, h)), tree(L.slice(h))]; return n;
}

export function asker(renderer) {
  const gl = renderer.getContext(), sets = new Map(), eye = new Vector3(1e9, 0, 0), way = new Vector3(), F = new Frustum(), U = new Vector3(), lens = new Float64Array(6); let PV = new Matrix4(), root = null, n = 0, epoch = 0, wait = [], due = [], prog = null, vao = null, uM, uL, uH, dead = !gl.beginQuery, lost = 0, pace = 0, at = null, dir = null, shape = 0, fine = 0, near_ = 0.1, turning = false;
  // the set of all things with this box, rounded out: a leaf of the tree
  const setOf = (b) => { const v = [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z].map((q, i) => (i < 3 ? Math.floor(q / GRID) : Math.ceil(q / GRID))), k = v.join(); let c = sets.get(k); if (!c) sets.set(k, c = node(new Box3(new Vector3(v[0], v[1], v[2]).multiplyScalar(GRID), new Vector3(v[3], v[4], v[5]).multiplyScalar(GRID)))); return c; };
  const calm = () => gl.__waits?.calm() ?? true;   // while shaders are being linked every question would wait for them (src/shader-wait.js)
  const take = (c, o) => { c.hid = true; c.at = o.at; c.way = o.way; c.pv = o.pv; c.lens = o.lens; c.epoch = o.epoch; c.full = null; };
  function answers() {
    if (!wait.length || !calm()) return; const left = [];
    for (const w of wait) {
      const { c } = w; if (n - w.n < A.lag) { left.push(w); continue; } const there = gl.getQueryParameter(w.q, gl.QUERY_RESULT_AVAILABLE); if (!there && n - w.n <= 60) { left.push(w); continue; }
      const hid = there && !gl.getQueryParameter(w.q, gl.QUERY_RESULT); gl.deleteQuery(w.q); c.q = false; if (!there) { if (++lost > 200) dead = true; continue; } if (w.epoch !== epoch) continue;
      if (hid) { take(c, w); continue; } if (c.hid && c.kids && c.epoch === epoch) for (const k of c.kids) take(k, c);   // (what was known of the branch still holds for its twigs, for as long as it held)
      c.hid = false; c.fail = n; c.epoch = epoch; c.at = w.at; c.way = w.way; c.lens = w.lens;
    }
    wait = left;
  }
  function ready() {
    if (prog) { if (uM) return true; if (n - prog.n < 20 || !calm()) return false; if (!gl.getProgramParameter(prog.p, gl.LINK_STATUS)) { dead = true; return false; } uM = gl.getUniformLocation(prog.p, 'M'); uL = gl.getUniformLocation(prog.p, 'lo'); uH = gl.getUniformLocation(prog.p, 'hi'); return true; }
    const part = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram(); gl.attachShader(p, part(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, part(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); vao = gl.createVertexArray(); prog = { p, n }; return false;
  }
  const known = (c) => c.epoch === epoch && c.at !== null, off = (c) => c.at.distanceTo(eye), turned = (c) => (c.lens === shape ? c.way.distanceTo(way) : 9), want = (c, up = false, first = 1) => { if (!c.q && n - c.asked > 3) due.push({ c, up, first }); };
  const all = (c) => { if (!F.intersectsBox(c.box)) return; c.seen = n; if (c.kids) for (const k of c.kids) all(k); };
  // which leaves may show in this picture (`seen`), and what is to be asked in it. Gives 0: outside, 1: hidden, 2: may show
  function visit(c) {
    if (!F.intersectsBox(c.box)) return 0; const k = c.kids;
    if (known(c) && c.hid) {
      const d = off(c), w = turned(c); if (d < KEEP) { const full = c.full ??= whole(c.pv.elements, c.box, more(c.box.distanceToPoint(c.at))); if (full || w < STILL) { if (d > KEEP * 0.45 || (!full && w > STILL * 0.4) || n - c.asked > AGAIN) want(c, false, 3); return 1; } if (k) for (const q of k) take(q, c); }   // (turned: of what stood in that picture whole it is still known)
      c.hid = false; if (!k) c.at = null;
    }
    if (!k) { c.seen = n; if (!known(c)) want(c, false, 2); else if (off(c) > 0.5 || (turned(c) > 0.007 && n - c.asked > 25)) want(c, false, 0); return 2; }
    if (!known(c)) { const s = c.box.getSize(U), d = c.box.distanceToPoint(eye); if (Math.max(s.x, s.z) < Math.max(WHOLE, d * 0.35) && d > 1.5) { want(c, false, 2); all(c); return 2; } c.hid = false; c.epoch = epoch; c.at = at; c.way = dir; c.lens = shape; }
    c.seen = n; const a = visit(k[0]), b = visit(k[1]); if (a === 2 || b === 2) return 2; if (a && b && n - c.fail > 30) want(c, true, 1); return a || b;
  }
  const lo = new Float32Array(3), hi = new Float32Array(3);
  function ask() {
    if (dead || !due.length || gl.isContextLost() || !calm() || !ready()) return; due.sort((a, b) => b.first - a.first || a.c.asked - b.c.asked); const most = turning ? LESS : MOST; if (due.length > most) due.length = most;
    const S = renderer.state, was = gl.getParameter(gl.VERTEX_ARRAY_BINDING); S.useProgram(prog.p); gl.bindVertexArray(vao); S.buffers.depth.setTest(true); S.buffers.depth.setFunc(LessEqualDepth); S.buffers.depth.setMask(false); S.buffers.color.setMask(false); S.disable(gl.CULL_FACE); S.setPolygonOffset(false); gl.uniformMatrix4fv(uM, false, PV.elements);
    for (const { c } of due) {
      const { min: a, max: b } = c.box, d = c.box.distanceToPoint(eye), g = more(d); c.asked = n;
      if (d < g + Math.max(0.5, near_ * 3)) { c.hid = false; c.epoch = epoch; c.at = at; c.way = dir; c.lens = shape; c.fail = n; continue; }   // one stands in it, or so near that the picture's near end cuts it open
      lo[0] = a.x - g; lo[1] = a.y - g; lo[2] = a.z - g; hi[0] = b.x + g; hi[1] = b.y + g; hi[2] = b.z + g; gl.uniform3fv(uL, lo); gl.uniform3fv(uH, hi);
      const q = gl.createQuery(); gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, q); gl.drawArrays(gl.TRIANGLES, 0, 36); gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); c.q = true; A.asked++; wait.push({ c, q, n, epoch, at, way: dir, pv: PV, lens: shape });
    }
    gl.bindVertexArray(was);
  }
  // a speck drawn after all solid things (../cull.js sorts it there): the place in the picture where the card is asked
  const speck = new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(new Float32Array(9), 3)), new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); speck.name = 'ask'; speck.frustumCulled = false; Object.assign(speck.userData, { noCollide: true, noWarm: true, noReflect: true, far: true });
  let on = false; speck.onBeforeRender = (r, s, c) => { if (on && c.isPerspectiveCamera && !r.getRenderTarget()) { on = false; ask(); } };
  const A = {
    lag: 0, forgot: 0, asked: 0,   // (for the checks: answers held back for so many pictures; counts)
    speck, setOf, sets, get dead() { return dead; }, get root() { return root; }, get waiting() { return wait.length; },
    forget() { epoch++; A.forgot++; },   // something that may have stood in front has gone
    // the tree of just these leaves (what was known of a leaf stays)
    plant(leaves) { for (const c of sets.values()) c.placed = false; for (const c of leaves) c.placed = true; for (const [k, c] of sets) if (!c.placed) sets.delete(k); const L = [...sets.values()]; root = L.length ? tree(L) : null; },
    // before a picture; points: how many it has across. false: in this one nothing is known to hide
    begin(cam, points) {
      n++; on = false; if (dead || !root) return false; due = []; answers(); const p = cam.projectionMatrix.elements, m = cam.matrixWorld.elements, x = m[12], y = m[13], z = m[14], d = Math.hypot(x - eye.x, y - eye.y, z - eye.z); near_ = cam.near;
      for (const [i, k] of [0, 5, 8, 9, 10, 14].entries()) if (Math.abs(lens[i] - p[k]) > 1e-7) { lens[i] = p[k]; shape = n; }   // (another lens: what stood in the old picture whole is still known, nothing else)
      if (points > fine) A.forget(); fine = points;   // (a finer picture may show what fell between the points of the coarse one)
      pace = Math.max(Math.min(d, 1), pace * 0.8); eye.set(x, y, z); if (pace > SLOW) return false; PV = new Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); F.setFromProjectionMatrix(PV); U.copy(way); cam.getWorldDirection(way); turning = U.distanceTo(way) > 0.01; at = eye.clone(); dir = way.clone(); visit(root); on = true; return true;
    },
    // may this leaf show in this picture? (one not yet in the tree may)
    shows(c) { return c.seen === n || (!c.placed && F.intersectsBox(c.box)); },
    gone() { dead = true; for (const w of wait) gl.deleteQuery(w.q); wait = []; if (prog) { gl.deleteProgram(prog.p); gl.deleteVertexArray(vao); } speck.removeFromParent(); speck.geometry.dispose(); speck.material.dispose(); },
  };
  return A;
}
