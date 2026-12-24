// The statue's modelled parts (Blender, ../blender/), fetched only when asked for, each in a full and a light version
// (phones get the light one). The data modules beside this file are glTF binaries made by pack.py.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { LOD, Mesh } from 'three';
import { skin } from '../statue-skin.js';

const DATA = {
  today: [() => import('./today.js'), () => import('./today-light.js')],
  complete: [() => import('./complete.js'), () => import('./complete-light.js')],
  fragments: [() => import('./fragments.js'), () => import('./fragments-light.js')],
};
export const LIGHT = typeof window !== 'undefined' && (Math.min(screen.width, screen.height) < 700 || /[?&]light\b/.test(location.search));

const bytes = async (b64) => (await fetch('data:application/octet-stream;base64,' + b64)).arrayBuffer();
const cache = {};
// -> { meshes: { name: Mesh }, material: MeshStandardMaterial with colour, normal and occlusion maps }
export function load(kind, light = LIGHT) {
  return (cache[kind + light] ??= (async () => {
    const m = await DATA[kind][light ? 1 : 0](), g = await new GLTFLoader().parseAsync(await bytes(m.default), '');
    const meshes = {}; g.scene.updateMatrixWorld(true);
    g.scene.traverse((o) => { if (o.isMesh) meshes[o.name] = o; });
    const material = await g.parser.getDependency('material', 0);
    for (const t of [material.map, material.normalMap, material.aoMap]) t.anisotropy = 8;
    skin(material);
    return { meshes, material };
  })().catch((e) => { delete cache[kind + light]; throw e; }));   // a dropped connection may try again
}
// two versions of one mesh by distance (metres); near may be missing (the light version has only the far one)
export function lod(near, far, material, dist) {
  const l = new LOD();
  const one = (m, d) => { const q = new Mesh(m.geometry, material); q.position.copy(m.position); q.scale.copy(m.scale); q.quaternion.copy(m.quaternion); q.castShadow = q.receiveShadow = true; l.addLevel(q, d, 0.1); };
  if (near) one(near, 0);
  one(far, near ? dist : 0);
  return l;
}
// what every part does once its model is there: compile it before it is shown, then show it and ask for new shadows
export async function show(ctx, group, object) {
  object.visible = false; group.add(object);
  if (ctx?.warm) await ctx.warm(object);
  object.visible = true;
  if (ctx?.renderer?.shadowMap) ctx.renderer.shadowMap.needsUpdate = true;
  if (ctx?.STILL && typeof document !== 'undefined') document.dispatchEvent(new Event('visibilitychange'));   // reduced motion draws one picture: draw it again
}
