// The palaces' own sun shadows: a picture of the depth of one place's meshes, seen from the sun (or the moon), which every material of that place reads (taShadow in tachara-stone.js and
// hundred-stone.js). The site's one shadow map covers the west front; each palace, tomb and quarter beyond it keeps such a picture of its own. It is drawn when the place is first seen, and again
// when the light has moved. The meshes stand in it once, in a small scene of their own that is kept (their shapes shared, one plain material), so a new picture costs its drawing alone.
// A light on the move (the clock dragged or running) would call for all of them at once: they take turns, one a frame (sunTurn(), called by the site before each frame), and until its turn a place
// keeps its last picture, half a degree old.
import { Scene, BufferGeometry, Mesh, InstancedMesh, MeshBasicMaterial, OrthographicCamera, WebGLRenderTarget, DepthTexture, DataTexture, UnsignedIntType, NearestFilter, DoubleSide, Vector3, Vector4, Matrix4, Color } from 'three';
import { lampU } from './stone.js';
import { castersOf, addCaster, onForget } from './casters.js';

const empty = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); empty.needsUpdate = true;
// the uniforms the shared light reads: the picture, how to look into it, the way to the light, the night, the hour's daylight (stone.js, DAY_GLSL), and n lamps
export const sunUniforms = (n, lamp) => ({
  taSh: { value: empty }, taM: { value: new Matrix4() }, taOn: { value: 0 }, taSun: { value: new Vector3(0, 1, 0) }, taNight: lampU.lampK, sunB: lampU.sunB, sideW: lampU.sideW, keyT: lampU.keyT,
  taLp: { value: Array.from({ length: n }, () => new Vector4(0, -999, 0, 0)) },    // world position, power
  taLd: { value: Array.from({ length: n }, () => new Vector4(0, 1, 0, 0.5)) },     // aim, cone (cos); cone < -1.5: a fire
  taLc: { value: new Color(...lamp) },
});
const SEND = 3e6, SENT = new WeakSet(), BORN = new WeakMap();   // bytes of new shapes a frame
// a shape for the shadow picture: its places alone (the same numbers on the card as the shape's own), so that a first picture does not send all the rest of it (normals, colours, patterns) at the same moment
const BARE = new WeakMap(), bare = (g) => { let b = BARE.get(g); if (!b || b.attributes.position !== g.attributes.position || b.index !== g.index) { b = new BufferGeometry(); b.setAttribute('position', g.attributes.position); b.setIndex(g.index); b.drawRange = g.drawRange; b.groups = g.groups; BARE.set(g, b); } return b; };
let free = true, when = 0, room = SEND, MAT = null; export const stats = { drawn: 0 };
export const sunTurn = (open = true) => { free = open; room = SEND; when = performance.now(); };   // open false: this frame already draws the site's own shadow map
const TO01 = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1), P = new Vector3();

// u: the uniforms above; size: the picture's side, texels; half: half of what it covers, metres; far: how deep it looks; centre: a function giving its middle, site metres
export function sunPicture({ u, size, half, far, centre }) {
  const casters = new Set(), dir = new Vector3(), last = new Vector3();
  let RT = null, cam = null, count = -1, key = null, seen = null, dirty = false, sc = null, twins = [], part = null;
  onForget((scene) => { if (seen === scene) { seen = key = sc = null; twins = []; part = null; count = -1; } });
  const gather = (scene) => {
    sc = new Scene(); sc.matrixWorldAutoUpdate = false; MAT ??= new MeshBasicMaterial({ side: DoubleSide });
    twins = castersOf(casters, scene).map((m) => { const q = m.isInstancedMesh ? new InstancedMesh(m.geometry, MAT, 0) : new Mesh(m.geometry, MAT); if (m.isInstancedMesh) q.instanceMatrix = m.instanceMatrix; q.matrixAutoUpdate = q.matrixWorldAutoUpdate = q.frustumCulled = false; sc.add(q); return [m, q]; });
    count = casters.size;
  };
  const draw = (renderer, scene) => {
    if (part) { some(renderer); return; }
    const fresh = seen !== scene;
    if (fresh) { seen = scene; key = null; scene.traverse((o) => { if (o.isDirectionalLight && o.castShadow && !key) key = o; }); }
    if (!key) return;
    dir.setFromMatrixPosition(key.matrixWorld).sub(P.setFromMatrixPosition(key.target.matrixWorld)).normalize();
    const more = fresh || dirty || count !== casters.size; if (!more && dir.dot(last) > 0.99998) return;
    if (!fresh && u.taOn.value) { if (!free && performance.now() - when < 200) return; free = false; }
    if (more) gather(scene);
    last.copy(dir); u.taSun.value.copy(dir); dirty = false; stats.drawn++;
    if (!RT) {
      const depth = new DepthTexture(size, size, UnsignedIntType); depth.minFilter = depth.magFilter = NearestFilter;
      RT = new WebGLRenderTarget(size, size, { depthTexture: depth, generateMipmaps: false }); cam = new OrthographicCamera(-half, half, half, -half, 1, far);
    }
    const c = centre(); cam.position.copy(c).addScaledVector(dir, far / 2); cam.lookAt(c); cam.updateMatrixWorld();
    for (const [m, q] of twins) { m.updateWorldMatrix(true, false); q.geometry = bare(m.userData.full || m.geometry); if (m.isInstancedMesh) { q.instanceMatrix = m.instanceMatrix; q.count = m.count; } q.matrix.copy(m.matrixWorld); q.matrixWorld.copy(m.matrixWorld); }
    u.taM.value.copy(TO01).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    // the first picture sends every shape of the place to the card (up to 30 MB): some at a time, a frame after the other, and it counts once it is whole; in the scene's own first pictures all at once
    part = { i: 0, all: !fresh || performance.now() - (BORN.get(scene) ?? BORN.set(scene, performance.now()).get(scene)) < 1500 }; if (fresh && !part.all) u.taOn.value = 0; some(renderer);
  };
  const some = (renderer) => {
    const from = part.i; if (!part.all && room <= 0) return; while (part.i < twins.length && (part.all || room > 0)) { const g = twins[part.i++][1].geometry; if (!SENT.has(g)) { SENT.add(g); if (g.index) room -= g.index.array.byteLength; for (const k in g.attributes) room -= g.attributes[k].array?.byteLength || 0; } }
    twins.forEach(([, q], i) => { q.visible = i >= from && i < part.i; });
    const old = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate, nu = renderer.shadowMap.needsUpdate, ac = renderer.autoClear; renderer.shadowMap.autoUpdate = renderer.shadowMap.needsUpdate = renderer.autoClear = false;
    renderer.setRenderTarget(RT); if (!from) renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(old); renderer.shadowMap.autoUpdate = au; renderer.shadowMap.needsUpdate = nu; renderer.autoClear = ac;
    if (part.i >= twins.length) { part = null; u.taSh.value = RT.depthTexture; u.taOn.value = 1; }
  };
  return {
    casts: (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; addCaster(casters, m); } }); return o; },
    also: (o) => { o?.traverse((m) => { if (m.isMesh && m.castShadow) addCaster(casters, m); }); },   // what belongs to another light but shades this one's things
    touch: () => { dirty = true; },   // a caster has changed its shape or shows itself
    // on a mesh that is in view whenever the place is: keeps the picture up to date
    hook: (mesh, also) => { mesh.onBeforeRender = (r, s, c) => { if (!RT || r.getRenderTarget() !== RT) draw(r, s); if (also) also(r, s, c); }; return mesh; },
  };
}
export const meta = {
  id: 'persepolis-site/sun-picture', name: { fa: 'سایهٔ آفتاب هر کاخ', en: 'Each palace\'s own sun shadow' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/README.md#how-the-light-works'],
};
