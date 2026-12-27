// What is far off is drawn in fewer triangles, by itself, for a whole scene: Bishapur's far levels (src/scenes/bishapur/far/, its head says what they do), for any scene, on phones.
// Which scenes: FAR in src/view.js; ?far=1 turns it on for any phone and scene there, ?far=0 off, to compare. Not for sets whose shader moves the copies about (tiles that travel
// with the eye): `mesh.userData.far = true` leaves a thing out.
// Only things set up many times are taken, and only those whose shape carries nothing the lighter shapes would lose (a petal's mark: Damavand's far buttercups turned green as their stalks); large single
// meshes stay whole (the light on Soltaniyeh's near wall broke). Bishapur, whose parts were made for it, uses the far levels directly
// and lets 2.2 points go; here 1.3 (?give= tries another).
import { PerspectiveCamera } from 'three';
import { farLevels } from '../scenes/bishapur/far/index.js';

const CARRIED = new Set(['position', 'normal', 'uv', 'color', 'aT']);
const takes = (m) => m.isInstancedMesh && Object.keys(m.geometry.attributes).every((k) => CARRIED.has(k));

export function withFar(def) {
  return { ...def, *build(ctx) {
    let r = def.build(ctx); if (typeof r?.next === 'function') r = yield* r; if (!r) return r;
    let sun = null; const sort = (o) => { if (o.isMesh && !o.userData.far && !takes(o)) o.userData.far = true; };
    ctx.scene.traverse((o) => { sort(o); if (o.isDirectionalLight && o.castShadow) sun ||= o; });
    const add = ctx.scene.onBeforeRender; let n = 0; ctx.scene.onBeforeRender = function (...a) { if (n++ % 20 === 0) this.traverse(sort); add.apply(this, a); };   // (parts that come later; before the far levels look)
    const F = farLevels(ctx.scene, ctx.renderer, sun); F.give = +new URLSearchParams(location.search).get('give') || 1.3; const up = r.update, gone = r.gone, C = r.camera, W = innerWidth, H = innerHeight;
    const c = new PerspectiveCamera(C.fov || 42, W / H, ctx.camera.near, ctx.camera.far); c.position.copy(C.pos); c.lookAt(C.look);
    r.update = (...a) => { F.free(); up?.(...a); }; r.gone = () => { F.gone(); gone?.(); };
    if (new URLSearchParams(location.search).get('debug') === '1') window.__far = F;
    yield* F.first(c, H * Math.min(devicePixelRatio || 1, 2)); return r;
  } };
}
