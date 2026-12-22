// The tomb's modelled parts (Blender: the statue; sculta: the column, pier and cornice; MaterialCraft: the stone),
// fetched only when asked for, each in a full and a light version (phones get the light one). The data modules beside
// this file are glTF binaries made by pack.py.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { LOD, Mesh, RepeatWrapping } from 'three';

export const meta = {
  id: 'tomb-of-ferdowsi/models', name: { fa: 'قطعه‌های ساخته‌شده با ابزار', en: 'Modelled parts' }, kind: 'building-part', place: 'tomb-of-ferdowsi',
  made: 'blender', generator: ['../blender/build.py', '../sculta/gen-order.mjs', '../materialcraft/marble.mjs', 'pack.py'],
  size: { w: 1.79, d: 1.56, h: 10 }, budget: { tris: 38000 },
};

const DATA = {
  statue: [() => import('./statue.js'), () => import('./statue-light.js')],
  order: [() => import('./order.js'), () => import('./order-light.js')],
  marble: [() => import('./marble.js'), () => import('./marble-light.js')],
};
export const LIGHT = typeof window !== 'undefined' && (Math.min(screen.width, screen.height) < 700 || /[?&]light\b/.test(location.search));

const bytes = async (b64) => (await fetch('data:application/octet-stream;base64,' + b64)).arrayBuffer();
const cache = {};
// -> { meshes: {name: Mesh}, material(name): Promise<Material> }
export function load(kind, light = LIGHT) {
  return (cache[kind + light] ??= (async () => {
    const m = await DATA[kind][light ? 1 : 0](), g = await new GLTFLoader().parseAsync(await bytes(m.default), '');
    const meshes = {}; g.scene.updateMatrixWorld(true);
    g.scene.traverse((o) => { if (o.isMesh) meshes[o.name] = o; });
    const names = (g.parser.json.materials || []).map((x) => x.name);
    return { meshes, material: (n) => g.parser.getDependency('material', names.indexOf(n)) };
  })());
}
// repeating stone: textures that tile, `w` x `h` metres to the tile, for uv given in units of `unit` metres
export async function stoneMaps(name, w, h, unit = 1, aniso = 8) {
  // (clones share the picture on the graphics card; each has its own scale)
  const m = await (await load('marble')).material(name), c = (x) => { const y = x.clone(); y.wrapS = y.wrapT = RepeatWrapping; y.repeat.set(unit / w, unit / h); y.anisotropy = aniso; y.needsUpdate = true; return y; };
  const orm = c(m.roughnessMap), t = { map: c(m.map), normalMap: c(m.normalMap), roughnessMap: orm, aoMap: orm };
  return t;
}
// two versions of one mesh by distance (metres); shadows from the light one only
export function lod(near, far, material, dist) {
  const l = new LOD(), one = (m, d, cast) => { const q = new Mesh(m.geometry, material); q.position.copy(m.position); q.scale.copy(m.scale); q.quaternion.copy(m.quaternion); q.receiveShadow = true; q.castShadow = cast; l.addLevel(q, d, 0.1); return q; };
  if (near) one(near, 0, true); one(far, near ? dist : 0, true); return l;
}
