// One plant alone, for the part viewer: its nearest level of detail as wood and leaves.
import { Group, Mesh, MeshLambertMaterial } from 'three';
import { patch, shared } from './light.js';
import { foliage } from './foliage.js';
import { levels } from './tree-kit.js';
const SETS = new WeakMap();
export function bark(ctx) {
  shared(ctx); let m = SETS.get(ctx); if (m) return m;
  m = patch(new MeshLambertMaterial({ color: 0xffffff, vertexColors: true }), { key: 'bark', fine: true, vHead: 'attribute float aSway; uniform float uTime, uWind; varying vec2 vU;', vert: 'vU = uv; transformed.xz += aSway * uWind * 0.06 * vec2(sin(uTime * 1.3 + position.y), cos(uTime * 1.1 + position.y));', head: 'uniform sampler2D uTile; varying vec2 vU; vec4 gG;', color: 'gG = texture2D(uTile, vU * vec2(1.0, 0.35)); diffuseColor.rgb *= 0.55 + 0.9 * gG.b;', normal: '{ vec3 t = normalize(cross(wn, vec3(0.02, 1.0, 0.03))); wn = normalize(wn - t * (gG.r - 0.5) * 2.2 - vec3(0.0, 1.0, 0.0) * (gG.g - 0.5)); normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); }' });
  SETS.set(ctx, m); return m;
}
export function alone(ctx, key, spec, seed) { const g = new Group(), L = levels(key, spec, seed)[0], w = new Mesh(L.wood, bark(ctx)), l = new Mesh(L.leaves, foliage(ctx)); w.castShadow = l.castShadow = l.receiveShadow = w.receiveShadow = true; g.add(w, l); return g; }
