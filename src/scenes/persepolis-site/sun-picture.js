// The palaces' own sun shadows: a picture of the depth of one place's meshes, seen from the sun (or the moon), which every material of that place reads (taShadow in tachara-stone.js and
// hundred-stone.js). The site's one shadow map covers the west front; each palace, tomb and quarter beyond it keeps such a picture of its own. It is drawn when the place is first seen, and again
// when the light has moved. The meshes stand in it once, in a small scene of their own that is kept (their shapes shared, one plain material), so a new picture costs its drawing alone.
// A light on the move (the clock dragged or running) would call for all of them at once: they take turns, one a frame (sunTurn(), called by the site before each frame), and until its turn a place
// keeps its last picture, half a degree old.
import { Scene, BufferGeometry, Mesh, InstancedMesh, MeshBasicMaterial, OrthographicCamera, WebGLRenderTarget, DepthTexture, DataTexture, UnsignedIntType, UnsignedShortType, NearestFilter, DoubleSide, Vector3, Vector4, Matrix4, Color } from 'three';
import { lampU } from './stone.js';
import { castersOf, addCaster, onForget, stood } from './casters.js';
import { fieldUniforms, lightField } from './light-field.js';
import { phone } from './sheet-size.js';

const empty = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); empty.needsUpdate = true;
// the uniforms the shared light reads: the picture, how to look into it, the way to the light, the night, the hour's daylight (stone.js, DAY_GLSL), and n lamps
export const sunUniforms = (n, lamp) => ({
  taSh: { value: empty }, taM: { value: new Matrix4() }, taOn: { value: 0 }, taSun: { value: new Vector3(0, 1, 0) }, taNight: lampU.lampK, sunB: lampU.sunB, sideW: lampU.sideW, keyT: lampU.keyT,
  taLp: { value: Array.from({ length: n }, () => new Vector4(0, -999, 0, 0)) },    // world position, power
  taLd: { value: Array.from({ length: n }, () => new Vector4(0, 1, 0, 0.5)) },     // aim, cone (cos); cone < -1.5: a fire
  taLc: { value: new Color(...lamp) },
  ...fieldUniforms(),   // the daylight inside (light-field.js), where the place asks for it
});
const SEND = 3e6, SENT = new WeakSet(), BORN = new WeakMap();   // bytes of new shapes a frame
// a shape for the shadow picture: its places alone (the same numbers on the card as the shape's own), so that a first picture does not send all the rest of it (normals, colours, patterns) at the same moment
const BARE = new WeakMap(), bare = (g) => { let b = BARE.get(g); if (!b || b.attributes.position !== g.attributes.position || b.index !== g.index) { b = new BufferGeometry(); b.setAttribute('position', g.attributes.position); b.setIndex(g.index); b.drawRange = g.drawRange; b.groups = g.groups; BARE.set(g, b); } return b; };
let free = true, when = 0, room = SEND, MAT = null; export const stats = { drawn: 0 };
// On a phone the pictures are 16 bits deep (steps of 2 to 7 mm) and only the three places the visitor stands deepest in, or nearest to, keep theirs whole: the others' are half as wide (8 for 32 MB), drawn anew when that changes. The shaders ask the picture for its
// size there (sunSize), and lift the point off the wall by as much more as a point of the picture is larger.
const PICS = [], stand = new Vector3(); let sorted = 0, moved = 0; const nearest = (cam) => { const now = performance.now(); if (stand.distanceToSquared(cam.position) > 0.01) { stand.copy(cam.position); moved = now; } if (now - sorted < 500 || (cam.near > 2.2 && now - moved < 600)) return; /* (more than about 75 m up, by the near plane the flight sets: nothing is drawn anew for being passed over, only once the eye has stood still for a moment: a half-size picture leaves false dark patches on low walls) */ sorted = now; for (const p of PICS) p.d = p.live() ? p.away(cam) : 1e9; PICS.sort((a, b) => a.d - b.d).forEach((p, i) => { const w = i < 3 && p.d < 160 ? 1 : 2; if (w !== p.part && (w === 2 || p.d < 120)) p.part = w; }); };
export const sunSize = (size) => (phone ? { side: 'float(textureSize(taSh, 0).x)', one: '(1.0 / float(textureSize(taSh, 0).x))', more: ` * (${size.toFixed(1)} / float(textureSize(taSh, 0).x))` } : { side: size.toFixed(1), one: (1 / size).toFixed(7), more: '' });
const FIELDS = []; export const fieldTurn = (cam) => { if (phone) nearest(cam); for (const f of FIELDS) f(cam); }, addField = (f, of) => { FIELDS.push(f); if (of) onForget((scene) => { let p = of; while (p.parent) p = p.parent; if (p === scene) FIELDS.splice(FIELDS.indexOf(f) >>> 0, 1); }); };   // each palace's daylight inside: once a frame, from where the visitor stands
export const sunTurn = (open = true) => { free = open; room = SEND; when = performance.now(); };   // open false: this frame already draws the site's own shadow map
const TO01 = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1), P = new Vector3();

// u: the uniforms above; size: the picture's side, texels; half: half of what it covers, metres; far: how deep it looks; centre: a function giving its middle, site metres
// field: the place's daylight inside (light-field.js: its box, floor and so on), or none
export function sunPicture({ u, size, half, far, centre, field = null }) {
  const LFS = field ? [field].flat().map((f) => lightField(u, f)) : []; let LF = null; const now3 = new Vector3(); let hemi = null, litIn = null;
  const lum = (c) => 0.3 * c.r + 0.55 * c.g + 0.15 * c.b, light = (scene) => { if (litIn !== scene) { litIn = scene; hemi = null; scene.traverse((o) => { if (o.isHemisphereLight && !hemi) hemi = o; }); } if (!key || !hemi || u.taNight.value > 0.9 || !sc) return;
    now3.setFromMatrixPosition(key.matrixWorld).sub(P.setFromMatrixPosition(key.target.matrixWorld)).normalize(); LF.tick(scene, twins.length + more9.size, () => [...twins, ...castersOf(more9, scene).map((m) => [m])].map(([m]) => { m.updateWorldMatrix(true, false); const M = m.isInstancedMesh ? new Float32Array(m.count * 16) : new Float32Array(m.matrixWorld.elements); if (m.isInstancedMesh) { const a = new Matrix4(); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, a); a.premultiply(m.matrixWorld).toArray(M, i * 16); } } const g = m.userData.full || m.geometry; return [{ position: g.attributes.position, index: g.index?.array ?? null }, M]; }), now3, key.intensity * lum(key.color) / Math.max(0.05, hemi.intensity * lum(hemi.color))); };
  const casters = new Set(), more9 = new Set(), dir = new Vector3(), last = new Vector3();
  const my = { part: 2, d: 0, live: () => !!RT && !!seen, away: (c) => P.copy(centre()).distanceTo(c.position) - half }; if (phone) PICS.push(my); let prior = null;
  let mark = 0, RT = null, cam = null, count = -1, key = null, seen = null, dirty = false, sc = null, twins = [], part = null;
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
    if (mark !== stood.n) { mark = stood.n; if (!fresh && castersOf(casters, scene).length !== twins.length) dirty = true; }   // (some of this place's things were hung in since)
    dir.setFromMatrixPosition(key.matrixWorld).sub(P.setFromMatrixPosition(key.target.matrixWorld)).normalize();
    const again = phone && RT && RT.width !== size / my.part, more = fresh || dirty || again || count !== casters.size; if (!more && dir.dot(last) > 0.99998) return;
    if (!fresh && u.taOn.value) { if (!free && performance.now() - when < 200) return; free = false; }
    if (more) gather(scene);
    last.copy(dir); u.taSun.value.copy(dir); dirty = false; stats.drawn++;
    if (!RT || again) {
      if (again) { prior?.dispose(); prior = RT; } const side = phone ? size / my.part : size, depth = new DepthTexture(side, side, phone ? UnsignedShortType : UnsignedIntType); depth.minFilter = depth.magFilter = NearestFilter;
      RT = new WebGLRenderTarget(side, side, { depthTexture: depth, generateMipmaps: false }); RT.userData = { depthOnly: true }; cam = new OrthographicCamera(-half, half, half, -half, 1, far);
    }
    const c = centre(); cam.position.copy(c).addScaledVector(dir, far / 2); cam.lookAt(c); cam.updateMatrixWorld();
    for (const [m, q] of twins) { m.updateWorldMatrix(true, false); q.geometry = bare(m.userData.full || m.geometry); if (m.isInstancedMesh) { q.instanceMatrix = m.instanceMatrix; q.count = m.count; } q.matrix.copy(m.matrixWorld); q.matrixWorld.copy(m.matrixWorld); }
    u.taM.value.copy(TO01).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    // the first picture sends every shape of the place to the card (up to 30 MB): some at a time, a frame after the other, and it counts once it is whole; in the scene's own first pictures all at once
    part = { i: 0, all: (!fresh && !again) || performance.now() - (BORN.get(scene) ?? BORN.set(scene, performance.now()).get(scene)) < 1500 }; if (fresh && !part.all) u.taOn.value = 0; some(renderer);
  };
  const some = (renderer) => {
    const from = part.i; if (!part.all && room <= 0) return; while (part.i < twins.length && (part.all || room > 0)) { const g = twins[part.i++][1].geometry; if (!SENT.has(g)) { SENT.add(g); if (g.index) room -= g.index.array.byteLength; for (const k in g.attributes) room -= g.attributes[k].array?.byteLength || 0; } }
    twins.forEach(([, q], i) => { q.visible = i >= from && i < part.i; });
    const old = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate, nu = renderer.shadowMap.needsUpdate, ac = renderer.autoClear; renderer.shadowMap.autoUpdate = renderer.shadowMap.needsUpdate = renderer.autoClear = false;
    renderer.setRenderTarget(RT); if (!from) renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(old); renderer.shadowMap.autoUpdate = au; renderer.shadowMap.needsUpdate = nu; renderer.autoClear = ac;
    if (part.i >= twins.length) { part = null; u.taSh.value = RT.depthTexture; u.taOn.value = 1; prior?.dispose(); prior = null; }
  };
  if (LFS.length) FIELDS.push((cam) => { if (!seen || !sc || part) return; let best = null, d = 45; for (const f of LFS) { const a = f.away(cam) + (f === LF ? 0 : 1); if (a < d) { d = a; best = f; } } if (best && best !== LF) { LF = best; LF.use(); } if (!LF) return; if (best) light(seen); LF.see(cam); });
  return {
    casts: (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; addCaster(casters, m); } }); return o; },
    also: (o) => { o?.traverse((m) => { if (m.isMesh && m.castShadow) addCaster(casters, m); }); },   // what belongs to another light but shades this one's things
    walls: (o) => { o.traverse((m) => { if (m.isMesh) addCaster(more9, m); }); return o; },   // known to the daylight inside alone, not drawn into the sun's picture (a cave's own walls: the mountain over it throws the shade)
    touch: () => { dirty = true; },   // a caster has changed its shape or shows itself
    // on a mesh that is in view whenever the place is: keeps the picture up to date
    hook: (mesh, also) => { mesh.onBeforeRender = (r, s, c) => { if (!RT || r.getRenderTarget() !== RT) { draw(r, s); } if (also) also(r, s, c); }; return mesh; },
  };
}
export const meta = {
  id: 'persepolis-site/sun-picture', name: { fa: 'سایهٔ آفتاب هر کاخ', en: 'Each palace\'s own sun shadow' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/README.md#how-the-light-works'],
};
