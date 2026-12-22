// The courtyard pool of the Nasir al-Mulk Mosque (16.5 x 4.5 m, NOTES.md#pool): a long shallow basin on the
// courtyard's north-south axis, its stone coping just above the paving, the water near the brim, green and still,
// mirroring the iwans and the hall's windows (r14, r17, r20, r23, r28, r36, r38); a small fountain bowl at its middle
// (r20, r38). The water is a planar mirror (drawn only when it is in view: the visitor is outside the hall), mixed
// with the water's own green-grey by the angle of view.
import { Group, Mesh, PlaneGeometry, CylinderGeometry, MeshBasicMaterial, Color, BufferGeometry, Float32BufferAttribute } from 'three';
import { triMat } from './mat/tri.js';
import { stoneTexture } from './tex.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { box, Parts } from './arch.js';
import * as stone from './mat/stone.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/pool', name: { fa: 'حوض حیاط', en: 'Courtyard pool' }, kind: 'water', place: 'nasir-al-mulk', made: 'code',
  size: { w: 16.5, d: 4.5, h: 0.8 }, sources: ['NOTES.md#pool', 'SOURCES.md r14 r17 r20 r23 r28 r36 r38'],
  budget: { tris: 300, passes: '1 mirror render (512 px) when outside' },
};

export const WATER_Y = SITE.CY.y + 0.16;   // near the kerb's brim (r14, r38)

let kerbM = null; const kerbMat = () => (kerbM ||= triMat(stoneTexture(), 0.9, { key: 'kerb', roughness: 0.85, color: 0xead9bd, sky: 1 }));
// the kerb's section swept round the basin: (out from the water's edge, up from the paving), its line a little uneven with wear
const SECTION = [[0, -0.3], [0, 0.19], [0.03, 0.25], [0.09, 0.29], [0.18, 0.3], [0.26, 0.285], [0.33, 0.24], [0.37, 0.16], [0.38, 0.06], [0.37, -0.06]];
function kerbGeo(hx, hz, rim) {
  const path = [], C = 0.05, n = 7; for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) { for (let k = 0; k <= n; k++) { const a = (a0 + k / n) * Math.PI / 2; path.push([sx * (hx - C), sz * (hz - C), Math.cos(a), Math.sin(a)]); }
    const [x, z, dx, dz] = path[path.length - 1], along = a0 % 2 ? [0, -sz] : [-sx, 0], L = a0 % 2 ? 2 * (hz - C) : 2 * (hx - C), m = Math.round(L / 0.5); for (let k = 1; k < m; k++) path.push([x + along[0] * L * k / m, z + along[1] * L * k / m, dx, dz]); }
  const pos = [], idx = [], N = path.length, K = SECTION.length; path.forEach(([x, z, dx, dz], i) => SECTION.forEach(([o, y], k) => { const wear = k > 1 && k < K - 1 ? 0.008 * Math.sin(i * 2.3 + k) + 0.007 * Math.sin(i * 0.71) : 0, q = C_OUT(o, rim) + 0.05; pos.push(x + dx * q, y + (k > 1 && k < 8 ? wear : 0), z + dz * q); }));
  for (let i = 0; i < N; i++) for (let k = 0; k < K - 1; k++) { const a = i * K + k, b = ((i + 1) % N) * K + k; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const C_OUT = (o, rim) => o * rim / 0.35;
export function build(ctx = {}) {
  const { len, w, rim } = SITE.POOL, cx = SITE.CY.xc, cz = SITE.CY.zc, y0 = SITE.CY.y, g = new Group(); g.name = 'pool';
  const P = new Parts(), mS = stone.build();
  // the kerb: one rounded, worn coping all round (r23, r38), its section a flat-topped half round, the corners softened
  P.add(kerbMat(), kerbGeo(len / 2, w / 2, rim).translate(cx, y0, cz));
  // the basin's walls and floor
  for (const s of [-1, 1]) { P.add(mS, box(len, 0.8, 0.05, cx, y0 - 0.85, cz + s * (w / 2 - 0.025)), box(0.05, 0.8, w, cx + s * (len / 2 - 0.025), y0 - 0.85, cz)); }
  P.add(mS, box(len, 0.05, w, cx, y0 - 0.9, cz));
  // the fountain: a low round bowl on a stem in the middle, its jet a thin rod of water
  P.add(mS, new CylinderGeometry(0.14, 0.2, 0.5, 14).translate(cx, y0 - 0.15, cz), new CylinderGeometry(0.42, 0.26, 0.14, 18).translate(cx, y0 + 0.2, cz));
  const body = P.build('pool-stone'); body.children[0].name = 'pool-stone';
  g.add(body);
  // the water: a mirror (half resolution of a 1024 target), tinted green-grey, more mirror at a grazing view
  const water = new Reflector(new PlaneGeometry(len, w), { textureWidth: 768, textureHeight: 256, color: 0x8a948a, clipBias: 0.003 });
  water.material.fragmentShader = `uniform vec3 color; uniform sampler2D tDiffuse; varying vec4 vUv; varying vec3 vWp;
    uniform vec3 uDeep; uniform float uNight;
    #include <logdepthbuf_pars_fragment>
    void main() {
      #include <logdepthbuf_fragment>
      vec4 base = texture2DProj(tDiffuse, vUv);
      vec3 v = normalize(cameraPosition - vWp); float fr = 0.25 + 0.75 * pow(1.0 - max(v.y, 0.0), 3.0);
      gl_FragColor = vec4(mix(uDeep, base.rgb * 0.92, fr), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  water.material.vertexShader = water.material.vertexShader.replace('varying vec4 vUv;', 'varying vec4 vUv; varying vec3 vWp;').replace('vUv = textureMatrix * vec4( position, 1.0 );', 'vUv = textureMatrix * vec4( position, 1.0 ); vWp = (modelMatrix * vec4(position, 1.0)).xyz;');
  water.material.uniforms.uDeep = { value: new Color(0.16, 0.22, 0.17) };
  water.material.uniforms.uNight = { value: 0 };
  water.rotation.x = -Math.PI / 2; water.position.set(cx, WATER_Y, cz); water.name = 'water'; water.userData.noCollide = true;
  g.add(water);
  // nobody walks into the water: an unseen block over the basin, for explore mode only
  const keep = new Mesh(box(len + rim, 1.6, w + rim, cx, y0, cz), new MeshBasicMaterial({ visible: false })); keep.name = 'pool-keep-out'; g.add(keep);
  // the jet: a thin bright column, rising 0.5 m
  const jet = new Mesh(new CylinderGeometry(0.012, 0.02, 0.5, 6).translate(cx, y0 + 0.2, cz), water.material.clone());
  jet.visible = false;
  g.userData = { water, floorMat: mS };
  return g;
}
