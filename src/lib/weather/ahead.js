// No stop when the weather first turns: every lit material needs another shader then (surfaces.js), and three.js would make
// them all in the next drawing, one waiting for the other (a village: 19 s on a busy computer). Here they are made beside
// the running view, before any material is touched: on a stand-in for each material (an object that takes everything from it
// but carries the weather's additions), a few at a time, on the graphics driver's own threads (KHR_parallel_shader_compile).
// When they are all there the materials themselves are changed, a few in each frame; three.js finds the finished shaders by
// their key. Until the weather's levels rise a changed material looks as it did, so nothing is seen of it.
// On a phone (one shader after another, each a tenth of a second and more of the card: 63 to 81 of them, rain not there after 20 s, 27 Dec 2026) the weather comes in
// as soon as what is in the picture has its shaders, `near()`; the others follow one by one, what one turns to first, and each thing is changed when its own are there.
//   const a = makeAhead({ renderer, scene, camera, surf }); a.add(surf.find(root)); each frame: a.step(ms) → true when all is done
import { WebGLRenderTarget, PerspectiveCamera, Vector3, Vector4, Frustum, Matrix4, Sphere } from 'three';
import { kind } from '../../warm.js'; import { whoIsHidden } from '../../who-is-seen.js';

const AT_ONCE = 8, LATER = 600, LAYER = 29;   // shaders in the making at a time; ms between two of what is not in the picture; a drawing layer nothing else uses
export function makeAhead({ renderer, scene, camera, surf, phone = false }) {
  const queue = [], making = [], swap = [], must = []; let rt = null, before = 0;
  const props = (m) => renderer.properties.get(m);
  const list = (o) => ({ traverse: (f) => f(o), traverseVisible() {} });
  // a material drawn into a texture (a mirror's picture) has another shader for that, without tone mapping: its key says so
  const ways = (m) => { const keys = [...(props(m).programs?.keys() || [])], t = keys.some((k) => String(k).includes(',srgb-linear,')); return t ? (keys.some((k) => !String(k).includes(',srgb-linear,')) ? [false, true] : [true]) : [false]; };
  let bare = null, mirrors = false;   // the scene without its fog, as the map from above is drawn; is anything drawn into a mirror?
  function ask(o, m, into, noFog) {   // have the shader of material m on object o made (not waited for)
    const was = renderer.getRenderTarget(); if (into) renderer.setRenderTarget(rt ||= new WebGLRenderTarget(1, 1));
    try { renderer.compile(list(Object.create(o, { material: { value: m } })), camera, noFog ? bare ||= Object.create(scene, { fog: { value: null } }) : scene); } finally { if (into) renderer.setRenderTarget(was); }
  }
  const standIn = (j) => {
    const s = Object.create(j.m, { _listeners: { value: undefined, writable: true }, version: { value: 0, writable: true }, side: { value: j.m.side, writable: true } });
    // (a scene's own additions may keep the uniforms they are handed, to move them later: so these are the ones in use now)
    surf.put(s, j.m, j.spec, () => props(j.m).uniforms); return s;
  };
  // The first drawing with a new shader costs the graphics card a tenth of a second and more, however well it was made ahead;
  // of things that come into view together, all at once. So each changed thing is drawn once here, where it stands, into one pixel of
  // the picture that the frame then clears: this runs at the start of a frame, before anything is drawn.
  // (not what is hidden: its shapes and pictures would all go to the graphics card)
  // (nor of what has never been drawn yet: a tomb behind the hill stopped the page half a second, 23 Dec 2026)
  const sent = (o) => !!o.geometry?._listeners?.dispose?.length;   // three.js listens to a geometry from when it has sent it to the card
  const shown = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const eye = new PerspectiveCamera(), port = new Vector4();
  function touch(objs) {
    eye.copy(camera, false); eye.layers.set(LAYER); eye.updateMatrixWorld();
    const back = [], set = (o, k, v) => { const own = Object.hasOwn(o, k), was = o[k]; if (was === v) return; o[k] = v; back.push(() => { if (own) o[k] = was; else delete o[k]; }); };
    scene.traverseVisible((o) => { if (o.isLight && o.layers.test(camera.layers)) o.layers.enable(LAYER); });   // (the shaders are for just these lights)
    const sm = renderer.shadowMap; renderer.getViewport(port); set(sm, 'autoUpdate', false); set(sm, 'needsUpdate', false); set(renderer, 'autoClear', false);
    for (const o of objs) {
      if (!o.layers.test(camera.layers)) continue;
      set(o, 'frustumCulled', false); if (o.isReflector) set(o, 'onBeforeRender', () => {}); o.layers.enable(LAYER); back.push(() => o.layers.disable(LAYER));
    }
    try { renderer.setViewport(0, 0, 1, 1); renderer.render(scene, eye); } finally { renderer.setViewport(port); while (back.length) back.pop()(); }
  }
  // phones: the materials in the picture just now, looked up once in a while; not those hidden behind other things altogether (who-is-seen.js, asked again when one has gone on)
  let view = null, looked = -1e9, begun = 0, dead = false, asking = false, asked = -1e9, hidden = null; const cone = new Frustum(), mat4 = new Matrix4(), ball = new Sphere(), at = new Vector3(), to = new Vector3(), at1 = new Vector3(), to1 = new Vector3();
  async function who() {
    asking = true; asked = performance.now(); at.setFromMatrixPosition(camera.matrixWorld); camera.getWorldDirection(to); const t0 = asked, from = camera.clone(false); camera.matrixWorld.decompose(from.position, from.quaternion, from.scale);
    try { hidden = await whoIsHidden({ renderer, scene, camera: from, wait: async () => { await new Promise((f) => requestAnimationFrame(f)); return dead || performance.now() - t0 > 4000; } }); } finally { asking = false; view = null; }
  }
  function inView() {
    const now = performance.now(); if (view && now - looked < 700) return view; looked = now; view = new Set(); cone.setFromProjectionMatrix(mat4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    if (hidden && !asking && now - asked > 2500 && (at1.setFromMatrixPosition(camera.matrixWorld).distanceTo(at) > 2 || camera.getWorldDirection(to1).dot(to) < 0.93)) who();
    scene.traverseVisible((o) => { if (!o.material) return; const s = o.frustumCulled && (o.isInstancedMesh || o.isBatchedMesh ? o.boundingSphere : o.geometry?.boundingSphere); if (s && !cone.intersectsSphere(ball.copy(s).applyMatrix4(o.matrixWorld))) return; for (const m of [].concat(o.material)) if (!view.has(m) && !hidden?.(m, kind(o))) view.add(m); });
    return view;
  }
  const first = ([j]) => !j || inView().has(j.m), made = (j) => !j.progs.some((p) => making.includes(p));
  const next = () => { if (!phone) return queue.shift(); let i = queue.findIndex(first); if (i < 0) { if (making.length || performance.now() - begun < LATER) return null; i = 0; } return queue.splice(i, 1)[0]; };
  const failed = (e) => console.warn('weather shaders:', e);
  return {
    add(found) {   // [{ m, spec, on: [objects, one for each way of drawing it] }]
      for (const j of found) { j.ways = ways(j.m); if (j.ways.includes(true)) mirrors = true; j.stand = null; j.left = 0; j.progs = []; queue.push(...j.on.flatMap((o) => j.ways.map((into) => { j.left++; return [j, o, into]; }))); }
    },
    // only a shader: of a thing of the weather's own, hidden as yet (rain, snow); after add()
    own(o) { queue.push([null, o, false, o.material]); if (mirrors) queue.push([null, o, true, o.material]); },
    // the same for a material that is drawn in place of all others, without fog, into a texture: once for each way of drawing there is (now: asked for at once, all together)
    all(m, now) { const seen = new Set(); scene.traverseVisible((o) => { if (!o.isMesh) return; const k = [!!o.isInstancedMesh, !!o.instanceColor, !!o.morphTexture, !!o.isBatchedMesh, !!o._colorsTexture, !!o.isSkinnedMesh, Object.keys(o.geometry.morphAttributes)].join(); if (!seen.has(k)) { seen.add(k); if (now) ask(o, m, true, true); else queue.push([null, o, true, m, true]); } }); },
    // is all there that the picture needs (phones; the weather's own things too)?
    look: () => { if (phone && queue.some((q) => q[0])) who(); return () => asking; },   // before the first step(): gives a function, true while the answer is awaited
    near: () => phone && !queue.some(first) && !must.some((p) => making.includes(p)) && !swap.some((j) => inView().has(j.m)),
    get left() { return queue.length + making.length + swap.length; },
    step(ms) {
      const t0 = performance.now(), late = () => performance.now() - t0 > ms;
      const gap = t0 - before, few = gap > 30 ? 1 : 2; before = t0;   // how many in this frame: one when frames get longer
      for (let i = making.length, n = few; i-- && n > 0;) { const p = making[i]; if (p.program && !p.isReady()) continue; making.splice(i, 1); if (p.program) { p.getUniforms(); p.getAttributes(); n--; } if (late()) return false; }
      for (let n = few; queue.length && making.length < AT_ONCE && n > 0;) {   // (the driver reads each new shader on the thread that also shows the frames)
        const q = next(); if (!q) break; const [j, o, into, only, noFog] = q, soon = phone && first(q);
        try {
          const m = j ? j.stand ||= standIn(j) : only; ask(o, m, into, noFog);
          for (const p of props(m).programs?.values() || []) { (j ? j.progs : must).push(p); if (!p.__warm) { p.__warm = true; making.push(p); n--; begun = performance.now(); if (soon && p.program) renderer.getContext().__waits?.want(p.program); } }
        } catch (e) { failed(e); }
        if (j && !--j.left) swap.push(j);
        if (late()) return false;
      }
      if (!phone && (queue.length || making.length)) return false;
      // then the materials themselves, again a few in a frame
      const seen = [];
      for (let n = few; swap.length && n > 0; n--) {
        const at = phone ? swap.findIndex(made) : 0; if (at < 0) break; const j = swap.splice(at, 1)[0]; surf.patch(j.m, j.spec);
        try { for (const o of j.on) for (const into of j.ways) ask(o, j.m, into); } catch (e) { failed(e); }
        j.stand?.dispose(); seen.push(...j.on.filter((o) => shown(o) && sent(o))); if (late()) break;
      }
      if (seen.length) try { touch(seen); } catch (e) { failed(e); }
      return !swap.length && !queue.length && !making.length;
    },
    finish() { for (const j of new Set([...queue.map((q) => q[0]).filter(Boolean), ...swap])) { surf.patch(j.m, j.spec); j.stand?.dispose(); } queue.length = making.length = swap.length = must.length = 0; },   // now, whatever it costs
    dispose() { dead = true; for (const j of new Set([...queue.map((q) => q[0]).filter(Boolean), ...swap])) j.stand?.dispose(); queue.length = making.length = swap.length = must.length = 0; rt?.dispose(); },
  };
}
