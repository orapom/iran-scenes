// What stands wholly behind something else is not sent to the card. The lists of `unseen.js` know that for ground cut into cells of some 10 m, for all that shows from anywhere in the cell: beside the side iwans 172 of
// 261 draws and 475k of 616k triangles still left no point in the picture (30 Dec 2026), and between the square and the porch a strip had no cell at all. Here the card itself is asked while one stands and looks round: after the solid
// things are drawn, the box of a thing is held against their depth (an occlusion query, without colour or depth of its own), and the answer is read some pictures later, never waited for.
// Nothing may come late, so a thing is left out only while that is sure:
//  - the box asked about is larger than the thing, by what the eye can uncover behind an edge 1.2 m off while the answer holds;
//  - the answer holds for eyes at most 4 cm from where it was asked, and only for what stood in that picture: who walks on gets all that the lists leave;
//  - whatever comes into the picture, after a jump, or when a part appears or goes, is drawn until the card has said that it is hidden.
// Some thousand boxes are far too many to ask about one by one: they stand in a tree, a branch that is hidden whole is asked about once, and only where a branch shows are its twigs asked about.
// Tried for walking too, with boxes larger by what eight steps uncover: 25 of 527 draws saved for 70 questions a picture, so not worth it.
// What moves by itself (people, cars, birds, leaves) is drawn after the asking (`last`), so it never counts as standing in front. `?noask` turns it off, for the checks.
import { Box3, BufferGeometry, Float32BufferAttribute, Frustum, LessEqualDepth, Mesh, MeshBasicMaterial, Matrix4, Vector3 } from 'three';

const KEEP = 0.04, SLOW = 0.012, EDGE = 1.2, STILL = Math.cos(0.4 * Math.PI / 180), MOST = 70, AGAIN = 90, GRID = 0.75, WHOLE = 24;   // metres; metres a picture: faster than this is walking; the nearest edge reckoned with; a turn that counts as none; questions a picture; pictures until all is asked again though nobody moves; boxes are rounded out to this; branches larger than this are not asked about whole when nothing is known yet
const REST = 1e5, last = (o) => o.traverse((q) => { if (q.isMesh && !q.material.transparent && q.renderOrder < REST) q.renderOrder += REST * 2; });
const VERT = '#version 300 es\nuniform mat4 M; uniform vec3 lo, hi; const int id[36] = int[36](0,1,2,2,1,3,4,6,5,5,6,7,0,4,1,1,4,5,2,3,6,6,3,7,0,2,4,4,2,6,1,5,3,3,5,7); void main() { int c = id[gl_VertexID]; gl_Position = M * vec4(mix(lo, hi, vec3(c & 1, (c >> 1) & 1, (c >> 2) & 1)), 1.); }';
const FRAG = '#version 300 es\nprecision mediump float; out vec4 o; void main() { o = vec4(1.); }';

const node = (box) => ({ box, kids: null, hid: false, at: null, way: null, pv: null, full: null, epoch: -1, asked: -99, q: false, fail: -99, seen: -1, placed: false });
// did this box stand whole in the picture with the matrix e?
const whole = (e, b) => { for (let i = 0; i < 8; i++) { const x = i & 1 ? b.max.x : b.min.x, y = i & 2 ? b.max.y : b.min.y, z = i & 4 ? b.max.z : b.min.z, w = e[3] * x + e[7] * y + e[11] * z + e[15]; if (w <= 0.2 || Math.abs(e[0] * x + e[4] * y + e[8] * z + e[12]) > w || Math.abs(e[1] * x + e[5] * y + e[9] * z + e[13]) > w) return false; } return true; };
function tree(L) {   // halves along the longest way of their middles
  if (L.length === 1) return L[0]; const mid = (c, k) => c.box.min[k] + c.box.max[k], lo = { x: 1e9, y: 1e9, z: 1e9 }, hi = { x: -1e9, y: -1e9, z: -1e9 }, n = node(new Box3()); for (const c of L) { n.box.union(c.box); for (const k of ['x', 'y', 'z']) { const v = mid(c, k); if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } }
  const k = ['x', 'y', 'z'].sort((a, b) => hi[b] - lo[b] - hi[a] + lo[a])[0]; L.sort((a, b) => mid(a, k) - mid(b, k)); const h = L.length >> 1; n.kids = [tree(L.slice(0, h)), tree(L.slice(h))]; return n;
}

export function asker(renderer) {
  const gl = renderer.getContext(), sets = new Map(), eye = new Vector3(1e9, 0, 0), way = new Vector3(), F = new Frustum(), U = new Vector3(); let PV = new Matrix4(), root = null, dirty = 0, n = 0, epoch = 0, wait = [], due = [], prog = null, vao = null, uM, uL, uH, dead = !gl.beginQuery, lost = 0, sign = '', pace = 0, at = null, dir = null;
  // the set of all things with this box, rounded out: a leaf of the tree
  const setOf = (box) => { const v = [box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z].map((q, i) => (i < 3 ? Math.floor(q / GRID) : Math.ceil(q / GRID))), k = v.join(); let c = sets.get(k); if (!c) { sets.set(k, c = node(new Box3(new Vector3(v[0], v[1], v[2]).multiplyScalar(GRID), new Vector3(v[3], v[4], v[5]).multiplyScalar(GRID)))); dirty ||= n + 1; } return c; };
  const forget = () => { epoch++; A.forgot++; };
  const calm = () => gl.__waits?.calm() ?? true;   // while shaders are being linked every question would wait for them (src/shader-wait.js)
  const take = (c, o) => { c.hid = true; c.at = o.at; c.way = o.way; c.pv = o.pv; c.epoch = o.epoch; c.full = null; };
  function answers() {
    if (!wait.length || !calm()) return; const left = []; for (const w of wait) { const { c } = w; if (n - w.n < A.lag) { left.push(w); continue; } const there = gl.getQueryParameter(w.q, gl.QUERY_RESULT_AVAILABLE); if (!there && n - w.n <= 60) { left.push(w); continue; }
      const hid = there && !gl.getQueryParameter(w.q, gl.QUERY_RESULT); gl.deleteQuery(w.q); c.q = false; if (!there) { if (++lost > 200) dead = true; continue; } if (w.epoch !== epoch) continue;
      if (hid) { take(c, w); continue; } if (c.hid && c.kids) for (const k of c.kids) take(k, c);   // (what was known of the branch still holds for its twigs, for as long as it held)
      c.hid = false; c.fail = n; c.epoch = epoch; c.at = w.at; c.way = w.way; } wait = left;
  }
  function ready() {
    if (prog) { if (uM) return true; if (n - prog.n < 20 || !calm()) return false; if (!gl.getProgramParameter(prog.p, gl.LINK_STATUS)) { dead = true; return false; } uM = gl.getUniformLocation(prog.p, 'M'); uL = gl.getUniformLocation(prog.p, 'lo'); uH = gl.getUniformLocation(prog.p, 'hi'); return true; }
    const part = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram(); gl.attachShader(p, part(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, part(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p); vao = gl.createVertexArray(); prog = { p, n }; return false;
  }
  const known = (c) => c.epoch === epoch && c.at !== null, near = (c) => c.at.distanceTo(eye), same = (c) => c.way.dot(way) > STILL, want = (c, up = false, first = 1) => { if (!c.q && n - c.asked > 3) due.push({ c, up, first }); };
  const all = (c) => { if (!F.intersectsBox(c.box)) return; c.seen = n; if (c.kids) for (const k of c.kids) all(k); };
  // which leaves may show in this picture (`seen`), and what is to be asked in it. Gives 0: outside, 1: hidden, 2: may show
  function visit(c) {
    if (!F.intersectsBox(c.box)) return 0; const k = c.kids;
    if (known(c) && c.hid) { const d = near(c); if (d < KEEP) { if (same(c) || (c.full ??= whole(c.pv.elements, c.box))) { if (d > KEEP * 0.45 || n - c.asked > AGAIN) want(c, false, 3); return 1; } if (k) for (const q of k) take(q, c); }   // (turned: what stood whole in that picture is still known)
      c.hid = false; if (!k) c.at = null; }
    if (!k) { c.seen = n; if (!known(c)) want(c, false, 2); else if (near(c) > 0.5 || (!same(c) && n - c.asked > 25)) want(c, false, 0); return 2; }
    if (!known(c)) { const s = c.box.getSize(U), d = c.box.distanceToPoint(eye); if (Math.max(s.x, s.z) < Math.max(WHOLE, d * 0.35) && d > 1.5) { want(c, false, 2); all(c); return 2; } c.hid = false; c.epoch = epoch; c.at = at; c.way = dir; }
    c.seen = n; const a = visit(k[0]), b = visit(k[1]); if (a === 2 || b === 2) return 2; if (a && b && n - c.fail > 30) want(c, true, 1); return a || b;
  }
  const lo = new Float32Array(3), hi = new Float32Array(3);
  function ask() {
    if (dead || !due.length || gl.isContextLost() || !calm() || !ready()) return; due.sort((a, b) => b.first - a.first || a.c.asked - b.c.asked); if (due.length > MOST) due.length = MOST;
    const S = renderer.state, was = gl.getParameter(gl.VERTEX_ARRAY_BINDING); S.useProgram(prog.p); gl.bindVertexArray(vao); S.buffers.depth.setTest(true); S.buffers.depth.setFunc(LessEqualDepth); S.buffers.depth.setMask(false); S.buffers.color.setMask(false); S.disable(gl.CULL_FACE); S.setPolygonOffset(false); gl.uniformMatrix4fv(uM, false, PV.elements);
    for (const { c, up } of due) {
      const { min: a, max: b } = c.box, d = c.box.distanceToPoint(eye), g = 0.1 + d * KEEP / EDGE, h = 0.1 + d * KEEP / 4; c.asked = n; if (d < g + 0.5) { c.hid = false; c.epoch = epoch; c.at ||= at; c.way ||= dir; c.fail = n; continue; }   // one stands in it, or nearly
      lo[0] = a.x - g; lo[1] = a.y - h; lo[2] = a.z - g; hi[0] = b.x + g; hi[1] = b.y + h; hi[2] = b.z + g; gl.uniform3fv(uL, lo); gl.uniform3fv(uH, hi);
      const q = gl.createQuery(); gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, q); gl.drawArrays(gl.TRIANGLES, 0, 36); gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); c.q = true; A.asked++; wait.push({ c, up, q, n, epoch, at, way: dir, pv: PV });
    }
    gl.bindVertexArray(was);
  }
  // a speck drawn after all solid things: the place in the picture where the card is asked
  const speck = new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(new Float32Array(9), 3)), new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); speck.name = 'ask'; speck.frustumCulled = false; speck.renderOrder = REST; speck.userData.noCollide = true; speck.userData.noWarm = true;
  let on = false; speck.onBeforeRender = (r, s, c) => { if (on && c.isPerspectiveCamera && !r.getRenderTarget()) { on = false; ask(); } };
  const A = {
    off: false, lag: 0, forgot: 0, asked: 0,   // (for the checks: nothing left out; answers held back for so many pictures; counts)
    speck, setOf, last, forget, get dead() { return dead; }, sets, get root() { return root; }, get waiting() { return wait.length; },
    // before a picture; parts: which of the scene's parts are shown: when that changes, what stood in front may be gone. false: nothing is known to hide in this one
    begin(cam, parts) {
      n++; on = false; if (dead || A.off) return false; due = []; if (dirty && (!root || n - dirty > 30)) { dirty = 0; const L = [...sets.values()]; for (const c of L) c.placed = true; root = tree(L); } if (!root) return false; answers(); PV = new Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); F.setFromProjectionMatrix(PV); const m = cam.matrixWorld.elements, x = m[12], y = m[13], z = m[14], d = Math.hypot(x - eye.x, y - eye.y, z - eye.z);
      pace = Math.max(Math.min(d, 1), pace * 0.8); eye.set(x, y, z); if (parts !== sign) forget(); sign = parts; if (pace > SLOW) return false; cam.getWorldDirection(way); at = eye.clone(); dir = way.clone(); visit(root); on = true; return true;
    },
    // may this set show in this picture? (one not yet in the tree may)
    shows(c) { return c.seen === n || !c.placed && F.intersectsBox(c.box); },
  };
  return A;
}
