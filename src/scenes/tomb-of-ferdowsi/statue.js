// The white marble statue of the poet in its lily pond beside the main walk: the seated figure carved as one surface
// (modelled in Blender from photos, blender/build.py), on its rough-pitched marble slab, on a low plinth of dark speckled
// granite standing in the water, the pond's coping just behind it. About 1.6 x life: 2.3 m from the slab to the
// turban's top. By night a small floodlight in the water in front lights it from below and to one side.
import { Vector3, BoxGeometry, Mesh, Group, MeshStandardMaterial, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { load, lod } from './models/load.js';
import { shared, nightHook } from './context.js';

export const meta = {
  id: 'tomb-of-ferdowsi/statue', name: { fa: 'مجسمهٔ شاعر', en: 'Statue of the poet' }, kind: 'statue', place: 'tomb-of-ferdowsi',
  made: 'blender', generator: 'blender/build.py', size: { w: 1.62, d: 2.1, h: 2.8 }, sources: ['NOTES.md'], budget: { tris: 38000 },
};

export const K = 1.6;   // scale over life size
// the model's file is asked for as soon as this module loads
const EARLY = typeof window !== 'undefined' ? load('statue') : null;

// weathering in world space (grey in the hollows and streaks, darker toward the base), and by night the small
// floodlight in the water in front of the statue, brightest low, on faces turned to it
function patch(m, U, key, lampPos, base, granite = false) {   // the marble's hollows come from the model's occlusion map
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, tNoise: { value: U.noise }, uSL: { value: lampPos } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWs; varying vec3 vNs;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWs = (modelMatrix * vec4(transformed, 1.0)).xyz; vNs = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform sampler2D tNoise; uniform vec3 uSL; varying vec3 vWs; varying vec3 vNs;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          vec4 nz = texture2D(tNoise, vec2(vWs.x + vWs.z, vWs.y) * 0.35);
          vec4 st = texture2D(tNoise, vec2((vWs.x - vWs.z) * 0.6, vWs.y * 0.3));
          ${granite ? `
          // dark grey granite: black and white grains, a faint warm cast, polished but dusty
          vec4 g1 = texture2D(tNoise, vec2(vWs.x + vWs.z * 0.7, vWs.y + vWs.z * 0.3) * 9.0);
          vec4 g2 = texture2D(tNoise, vec2(vWs.x * 0.8 - vWs.z, vWs.y * 1.1) * 23.0);
          float gr = 0.78 + 0.5 * (g1.r - 0.5) + 0.6 * (g2.g - 0.5);
          gr += smoothstep(0.72, 0.8, g2.b) * 0.5 - smoothstep(0.7, 0.78, g1.a) * 0.4;
          diffuseColor.rgb *= clamp(gr, 0.35, 1.5);
          ` : `
          // marble: grey settles in the hollows of the carving (the vertex colour) and in soft streaks down the faces
          float cav = 1.0 - texture2D(aoMap, vAoMapUv).r;
          float grey = smoothstep(0.5, 0.78, st.b) * 0.1 + smoothstep(0.55, 0.8, nz.g) * 0.05 + cav * 0.35;
          diffuseColor.rgb *= 1.0 - grey * vec3(0.95, 0.95, 0.9);
          diffuseColor.rgb *= 0.96 + 0.05 * nz.a;
          // top faces collect a little dust
          diffuseColor.rgb *= 1.0 - 0.05 * smoothstep(0.6, 0.95, vNs.y);
          `}
          diffuseColor.rgb *= mix(0.78, 1.0, smoothstep(${base.toFixed(2)}, ${(base + 0.6).toFixed(2)}, vWs.y));
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          vec3 Nw = ${granite ? 'vNs' : 'inverseTransformDirection(normal, viewMatrix)'}; float open = ${granite ? '1.0' : 'mix(0.35, 1.0, texture2D(aoMap, vAoMapUv).r)'};   // the carving's fine relief catches the lamp too
          vec3 Ls = uSL - vWs; float dl = length(Ls); Ls /= dl;
          float lam = max(dot(Nw, Ls), 0.0);
          float fall = 1.0 / (1.0 + 0.02 * dl * dl);
          // the main lamp, and the spill of the pond's other floods that leaves no face of the white stone quite dark (c6)
          float wrap = max(dot(Nw, normalize(vec3(0.0, 0.35, 0.0) + Ls)) * 0.5 + 0.5, 0.0);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.92, 0.8) * uLamp * open * (${granite ? '3.6' : '1.9'} * pow(lam, 1.1) * fall + 0.16 * wrap + 0.06);
        }`);
  };
  m.customProgramCacheKey = () => 'tf-statue-' + key;
}

// at (x, z) in the pond whose water is at wy, turned by yaw (0 faces +z)
export function statue(U, { x, z, wy, yaw, still = false }) {
  const group = new Group();
  const top = 0.36;   // the granite's top above the water
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const fwd = (a, b) => new Vector3(x + c * a + s * b, 0, z - s * a + c * b);   // (side, forward) in the statue's frame
  const lp = fwd(-0.9, 2.6); const lampPos = new Vector3(lp.x, wy + 0.25, lp.z);
  // the granite plinth: a plain block with a small chamfer, from under the water
  const bx = (w, d, y0, y1) => { const g = new BoxGeometry(w, y1 - y0, d); g.translate(0, (y0 + y1) / 2, 0); g.deleteAttribute('uv'); return g.toNonIndexed(); };
  const pg = mergeGeometries([bx(1.62, 2.1, wy - 0.5, wy + top - 0.02), bx(1.59, 2.07, wy + top - 0.02, wy + top)]);
  {
    // the waterline: darker and greenish up to ~8 cm over the water
    const p = pg.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const h = p.getY(i) - wy; const k = h < 0.02 ? 0.5 : h < 0.1 ? 0.6 + (h - 0.02) / 0.08 * 0.4 : 1; col[i * 3] = k * 0.96; col[i * 3 + 1] = k; col[i * 3 + 2] = k * 0.93; }
    pg.setAttribute('color', new Float32BufferAttribute(col, 3));
  }
  const pedMat = new MeshStandardMaterial({ color: 0x8a8985, roughness: 0.42, metalness: 0, vertexColors: true });
  patch(pedMat, U, 'granite', lampPos, wy, true);
  const pm = new Mesh(pg, pedMat); pm.castShadow = pm.receiveShadow = true;
  pm.position.set(x, 0, z); pm.rotation.y = yaw; group.add(pm);

  // the marble: the rough-pitched slab and the figure on it
  const y0 = wy + top;
  const mirror = { fine: null, coarse: null };
  let ready = false, shown = false;
  (EARLY || load('statue')).then(async (M) => {
    const src = await M.material('statue');
    const marble = new MeshStandardMaterial({ color: 0xe9e4da, roughness: 0.46, metalness: 0, normalMap: src.normalMap, aoMap: src.aoMap });
    marble.normalMap.anisotropy = marble.aoMap.anisotropy = 8;
    patch(marble, U, 'marble', lampPos, y0);
    // the full model within 14 m, the light one beyond (it carries the same normal map) and in the pond's soft mirror
    const l = lod(M.meshes.statue_lod0, M.meshes.statue_lod1, marble, 14);
    l.scale.setScalar(K); l.position.set(x, y0 + 0.1 * K, z); l.rotation.y = yaw; group.add(l); ready = true;
    if (still) document.dispatchEvent(new Event('visibilitychange'));   // reduced motion draws one picture: draw it again with the statue in it
  });
  // true once the statue stands (the scene then redraws its shadows)
  const step = () => { if (!ready || shown) return shown; shown = true; return true; };
  return { group, mirror, lampPos, height: y0 + 0.1 * K + 1.44 * K, step };
}

// the statue alone, for the part viewer
export function build(ctx) { const S = shared(ctx), ST = statue(S.U, { x: 0, z: 0, wy: 0, yaw: 0, still: !!ctx.STILL }); ST.group.userData.applyColors = nightHook(S); return ST.group; }
