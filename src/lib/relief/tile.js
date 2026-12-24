// Flat ornament drawn after an original: tile mosaic (moarraq) and painted tile (haft-rang). A drawing is a text of a few KB (tile-draw.js tells its lines, drawn/ holds examples);
// tile-fire.js lays it pixel by pixel in the browser, so no picture is fetched. One call for a scene:
//   const R = loadTile({ drawing: () => import('./my-field.js'), w: 2.4, h: 1.6 }); scene.add(R); each frame: R.userData.update(t, dt, camera)
// or a material at once: tileMaterial(text, { px: 2048 }), uv 0..1 over the panel.
import { DataTexture, RGBAFormat, SRGBColorSpace, MeshStandardMaterial, LinearMipmapLinearFilter, LinearFilter, RepeatWrapping, Vector2, Vector3, Mesh, Group, PlaneGeometry } from 'three';
import { parseTile } from './tile-draw.js';
import { fireTile, firing } from './tile-fire.js';
export { parseTile } from './tile-draw.js';

const dress = (F, repeat) => { const [colour, form] = [F.colour, F.form].map((d, i) => { const t = new DataTexture(d, F.width, F.height, RGBAFormat); if (!i) t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = RepeatWrapping; t.needsUpdate = true; return t; }); return { colour, form }; };
export const tileTextures = (text, px = 2048) => dress(fireTile(text, px));
function material(X, { relief = 1, envMapIntensity = 1 } = {}) {
  const m = new MeshStandardMaterial({ map: X.colour, normalMap: X.form, normalScale: new Vector2(relief, relief), roughnessMap: X.form, roughness: 1, metalness: 0, envMapIntensity });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = texture2D(roughnessMap, vRoughnessMapUv).b;').replace('#include <normal_fragment_maps>', 'vec3 mapN = vec3(texture2D(normalMap, vNormalMapUv).xy * 2. - 1., 1.); mapN.xy *= normalScale; normal = normalize(tbn * normalize(mapN));'); };
  m.customProgramCacheKey = () => 'tile-1'; return m;
}
export function tileMaterial(text, { px = 2048, repeat = false, ...o } = {}) { const T = parseTile(text), m = material(dress(fireTile(T, px), repeat), o); m.userData.panel = T.panel; return m; }

// nothing is made until the camera is nearer than `from` metres: then a small picture (`far` px broad, about 30 ms), and within `close` metres the fine one, laid a few ms a frame while the scene runs.
// drawing: a text, or () => import(...) of a module whose default is one. geometry: any with uv 0..1 over the panel (else a flat w x h, its lower left corner at the origin).
export function loadTile({ drawing, w = 1, h = 1, geometry, from = 60, close = 9, far = 512, px = 2048, slice = 3, repeat = false, ...o }) {
  const G = new Group(), at = new Vector3(), c = new Vector3(), mat = material({ colour: null, form: null }, o), mesh = new Mesh(geometry || new PlaneGeometry(w, h).translate(w / 2, h / 2, 0), mat); mesh.receiveShadow = true; mesh.visible = false; G.add(mesh);
  let T = null, asked = null, level = 0, job = null; mesh.geometry.computeBoundingSphere(); const mid = mesh.geometry.boundingSphere.center, half = mesh.geometry.boundingSphere.radius;
  const wear = (F, l) => { const X = dress(F, repeat), old = [mat.map, mat.normalMap]; mat.map = X.colour; mat.normalMap = mat.roughnessMap = X.form; if (!old[0]) mat.needsUpdate = true; old.forEach((t) => t?.dispose()); mesh.visible = true; level = l; };
  const get = () => (asked ||= Promise.resolve(typeof drawing === 'function' ? drawing() : drawing).then((d) => { T = parseTile(d.default || d); }));
  G.userData.load = async (l = 'near') => { await get(); wear(fireTile(T, l === 'near' ? px : far), l === 'near' ? 2 : 1); return G; };
  G.userData.update = (t, dt, cam) => { if (!cam || level === 2) return; const d = G.localToWorld(at.copy(mid)).distanceTo(cam.getWorldPosition(c)) - half; if (d > from) return; if (!T) { get(); return; } if (!level) { wear(fireTile(T, far), 1); return; } if (d < close || job) { job ||= firing(T, px); const end = performance.now() + slice; do { const r = job.next(); if (r.done) { job = null; wear(r.value, 2); return; } } while (performance.now() < end); } };
  G.userData.material = mat; G.userData.dispose = () => { mat.map?.dispose(); mat.normalMap?.dispose(); mat.dispose(); mesh.geometry.dispose(); }; return G;
}
