// Nothing stops while a building's inside is made: work cut into short slices, a little in every frame, and the finished part handed to the graphics card
// a mesh and a texture at a time before it is first shown. A part's builder is a generator that yields between its pieces (`steps`); `whole` runs one
// at once (the part viewer). `share()` says how many ms of a frame may be used: little while the visitor walks, more once they stand waiting for it.
import { Mesh, MeshBasicMaterial } from 'three';

export const whole = (gen) => { let r; do r = gen.next(); while (!r.done); return r.value; };
const frame = () => new Promise((ok) => { let f = 0; const t = setTimeout(() => { cancelAnimationFrame(f); ok(); }, 120); f = requestAnimationFrame(() => { clearTimeout(t); ok(); }); });   // (a hidden page has no frames: go on all the same)
export async function sliced(gen, share = () => 7) { for (;;) { const t0 = performance.now(), ms = share(); let r; do r = gen.next(); while (!r.done && r.value !== 'frame' && performance.now() - t0 < ms); if (r.done) return r.value; await frame(); } }
// a queue of rooms { id, steps }, made one after another by `make(room)`; the one `first()` names (where the visitor stands) goes before the rest
export function rooms(make, first) { const list = [], waits = []; let busy = false; const go = async () => { if (busy) return; busy = true; while (list.length) { const i = list.findIndex((r) => r.id === first()); await make(list.splice(Math.max(0, i), 1)[0]); } busy = false; for (const f of waits.splice(0)) f(); };
  return { push(l) { list.push(...l); go(); }, done: () => new Promise((ok) => { if (busy) waits.push(ok); else ok(); }) }; }
// geometry and textures of a hidden part sent ahead: each shape is drawn once, shrunk to nothing, in a frame of its own (small ones share one); shaders are left to src/warm.js
let speck = null;
export function* handOver(part, scene, renderer) {
  if (!scene || !renderer) return; if (!speck) speck = new MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false }); const seen = new Set(), tex = new Set(), shapes = [];
  part.traverse((o) => { if (!o.geometry || seen.has(o.geometry)) return; seen.add(o.geometry); shapes.push(o.geometry); for (const m of [].concat(o.material || [])) for (const v of [...Object.values(m), ...Object.values(m.uniforms || {}).map((u) => u?.value)]) if (v?.isTexture && v.image) tex.add(v); });
  for (const t of tex) { renderer.initTexture(t); yield 'frame'; }
  let load = 0, now = []; const done = () => { for (const m of now) scene.remove(m); now = []; load = 0; };
  try { for (const g of shapes) { const m = new Mesh(g, speck); m.scale.setScalar(0); m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.userData.noWarm = m.userData.noCollide = true; scene.add(m); now.push(m); load += g.attributes.position?.count || 0; if (load > 40000) { yield 'frame'; done(); } } if (now.length) yield 'frame'; } finally { done(); }
}
