// Which things of the opening picture are hidden behind others altogether? Their shaders need not stand in the way of it (src/first-shaders.js): on a phone
// each one holds the card some 75 ms, and 11 to 32 of the 60 to 90 asked for before the first picture belonged to things nobody saw (seven scenes, 27 Dec 2026).
//   const hidden = await whoIsHidden({ renderer, scene, camera, draw, wait });  hidden(material, kind): true when nothing drawn so is seen; null: nobody can tell
// The scene is drawn once, depth alone, with one plain shader (a second one for sets of many): only what surely covers what is behind it. Then each surface is drawn against
// that depth, a little nearer, and the card is asked whether a single point of it passed. What cannot be judged (sprites, what moves its points in its shader, a scene's own shaders) counts as seen. A mistake costs little: such a thing comes a moment after the picture (fit.js, holdBack).
import { Frustum, Matrix4, Scene, MeshBasicMaterial, WebGLRenderTarget, BackSide, Material, Object3D, ShaderLib, UniformsUtils } from 'three';
import { kind } from './warm.js';

const WORTH = 24;   // asking takes 0.3 to 0.5 s of a phone's time with its two shaders; about one in three is hidden: under so many it gives nothing
const PLAIN = ['isMeshStandardMaterial', 'isMeshLambertMaterial', 'isMeshPhongMaterial', 'isMeshBasicMaterial', 'isMeshToonMaterial'];
const judged = (o) => o.isMesh && !o.isSkinnedMesh && !o.isBatchedMesh && !o.isReflector && o.frustumCulled && !Object.keys(o.geometry.morphAttributes).length && o.onBeforeRender === Object3D.prototype.onBeforeRender;
// what a scene writes into three's own shader is looked at beforehand: does it move the points (leaves, grass, cloth in the wind), does it cut holes?
const LIB = { MeshStandardMaterial: 'physical', MeshPhysicalMaterial: 'physical', MeshLambertMaterial: 'lambert', MeshPhongMaterial: 'phong', MeshBasicMaterial: 'basic', MeshToonMaterial: 'toon' }, NEEDS = ['begin_vertex', 'project_vertex', 'defaultnormal_vertex'];
const SETS = /\b(transformed|gl_Position|mvPosition|instanceMatrix)\b(\.\w+|\[[^\]]*\])*\s*[-+*/]?=(?!=)/, NONE = Material.prototype.onBeforeCompile;
function textOf(m, renderer) {
  if (m.onBeforeCompile === NONE) return { moves: false, cuts: false }; const lib = ShaderLib[LIB[m.type]]; if (!lib) return { moves: true, cuts: true };
  try {
    const t = { shaderID: LIB[m.type], shaderName: m.type, uniforms: UniformsUtils.clone(lib.uniforms), vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader, defines: m.defines }; m.onBeforeCompile(t, renderer);
    const had = new Set(lib.vertexShader.split('\n').map((l) => l.trim())), v = t.vertexShader.replace(/\/\/.*$/gm, '');
    return { moves: NEEDS.some((k) => lib.vertexShader.includes(`<${k}>`) && !v.includes(`<${k}>`)) || v.split(/[\n;]/).some((l) => !had.has(l.trim()) && SETS.test(l)), cuts: /\bdiscard\b|gl_FragDepth/.test(t.fragmentShader) };
  } catch { return { moves: true, cuts: true }; }
}
const plain = (m) => PLAIN.some((k) => m[k]) && !m.displacementMap && m.depthTest;
const covers = (m) => plain(m) && !m.transparent && !m.alphaTest && !m.alphaMap && !m.alphaHash && !m.alphaToCoverage && m.depthWrite && m.colorWrite && m.side !== BackSide && !m.wireframe && !m.clippingPlanes?.length;

async function hiddenThings({ renderer, camera, draw, things, wait }) {   // things: [{ o, m, k }] of the picture, every object; wait(): lets the page breathe, true: give up
  const gl = renderer.getContext(), size = { x: gl.drawingBufferWidth, y: gl.drawingBufferHeight }, none = new MeshBasicMaterial({ visible: false }), solid = new MeshBasicMaterial({ fog: false, toneMapped: false, colorWrite: false }), ask = solid.clone();
  ask.depthWrite = false; ask.polygonOffset = true; ask.polygonOffsetFactor = -1; ask.polygonOffsetUnits = -8;
  const into = new WebGLRenderTarget(size.x, size.y), one = new Scene(), Q = [], enable = gl.enable; one.matrixWorldAutoUpdate = false; let given = false;
  const texts = new Map(), text = (m) => { let t = texts.get(m); if (!t) texts.set(m, t = textOf(m, renderer)); return t; }, still = (m) => plain(m) && !text(m).moves, shuts = (m) => covers(m) && still(m) && !text(m).cuts;
  const as = (o, pick) => Object.create(o, { children: { value: [] }, instanceColor: { value: null }, castShadow: { value: false }, material: { value: Array.isArray(o.material) ? o.material.map(pick) : pick(o.material) } });
  const show = (list, clear) => {
    const was = renderer.getRenderTarget(), sm = renderer.shadowMap.enabled, ac = renderer.autoClear; renderer.shadowMap.enabled = false; renderer.autoClear = clear; one.children = list; renderer.setRenderTarget(into);
    try { draw.call(renderer, one, camera); } finally { renderer.setRenderTarget(was); renderer.shadowMap.enabled = sm; renderer.autoClear = ac; one.children = []; }
  };
  try {
    const groups = new Map(), whole = new Set(), sure = new Set();   // sure: seen, or nobody can tell
    for (const { o, m, k } of things) { if (!judged(o) || !still(m)) { sure.add(m); if (!judged(o)) continue; } whole.add(o); if (!still(m)) continue; let g = groups.get(m); if (!g) groups.set(m, g = new Map()); if (!g.has(k)) g.set(k, []); g.get(k).push(o); }
    let n = 0; for (const [m, g] of groups) if (!sure.has(m)) n += g.size; if (n < WORTH) return null;
    // the two shaders first, waited for without stopping the page
    const pair = [...whole].reduce((r, o) => (r[o.isInstancedMesh ? 1 : 0] ||= o, r), [null, null]).filter(Boolean).map((o) => as(o, () => solid));
    renderer.setRenderTarget(into); renderer.compile({ traverse: (f) => pair.forEach(f), traverseVisible() {} }, camera, one); renderer.setRenderTarget(null);
    const P = [...(renderer.properties.get(solid).programs?.values() || [])]; while (P.some((p) => !p.isReady())) if (await wait(true)) return null;
    show([...whole].filter((o) => [].concat(o.material).some((m) => m && shuts(m))).map((o) => as(o, (m) => (m && shuts(m) ? solid : none))), true); if (await wait()) return null;
    gl.enable = function (c) { if (c !== gl.CULL_FACE) enable.call(gl, c); };   // (both sides are asked about, with the one shader)
    for (const [m, g] of groups) if (!sure.has(m)) for (const [k, list] of g) {
      const q = gl.createQuery(); gl.disable(gl.CULL_FACE); gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, q); try { show(list.map((o) => as(o, (x) => (x === m ? ask : none))), false); } finally { gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); } Q.push([m, k, q]);
      if (performance.now() - (given || (given = performance.now())) > 12) { gl.enable = enable; renderer.resetState(); if (await wait()) return null; given = performance.now(); gl.enable = function (c) { if (c !== gl.CULL_FACE) enable.call(gl, c); }; }
    }
    gl.enable = enable; renderer.resetState(); gl.flush();
    const out = new Map(); for (const [m, k, q] of Q) { while (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) if (await wait(true)) return null; if (!gl.getQueryParameter(q, gl.QUERY_RESULT)) { if (!out.has(m)) out.set(m, new Set()); out.get(m).add(k); } }
    return (m, k) => !!out.get(m)?.has(k);
  } finally { if (gl.enable !== enable) { gl.enable = enable; renderer.resetState(); } for (const [, , q] of Q) gl.deleteQuery(q); for (const x of [none, solid, ask]) x.dispose(); into.dispose(); }
}

// what three.js is about to draw, thing by thing (r: a mirror shows it)
export const settled = (renderer, scene, camera, look) => {   // what the scene leaves out or puts in for the very eye that looks: three.js tells it before and after each drawing, and so must we (Bishapur's far shapes stand there only in between)
  try { scene.onBeforeRender(renderer, scene, camera, null); } catch { /* it needs a real drawing: then nobody is left out */ }
  try { look(); } finally { try { scene.onAfterRender(renderer, scene, camera, null); } catch { /* as above */ } }
};
function pictured(renderer, scene, camera, f) {
  scene.updateMatrixWorld(); if (!camera.parent) camera.updateMatrixWorld();
  const seen = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.coordinateSystem, camera.reversedDepth);
  settled(renderer, scene, camera, () => (function look(o) {
    if (!o.visible) return; if (o.isLOD && o.autoUpdate) o.update(camera);
    if (o.material && (o.isMesh || o.isLine || o.isPoints || o.isSprite) && o.layers.test(camera.layers) && (!o.frustumCulled || (o.isSprite ? seen.intersectsSprite(o) : seen.intersectsObject(o)))) for (const m of [].concat(o.material)) if (m && m.visible) f(o, m);
    for (const c of o.children) look(c);
  })(scene));
}
// the whole question, for what is in the picture now (also when rain is coming: lib/weather/ahead.js). draw: the renderer's own render()
export async function whoIsHidden({ renderer, scene, camera, draw = renderer.render, wait }) {
  const things = []; pictured(renderer, scene, camera, (o, m) => things.push({ o, m, k: kind(o) })); if (things.some(({ o }) => o.isReflector)) return null;   // (a mirror may show what is hidden from here)
  try { return await hiddenThings({ renderer, camera, draw, things, wait }); } catch (e) { console.warn('who is seen:', e); return null; }
}
