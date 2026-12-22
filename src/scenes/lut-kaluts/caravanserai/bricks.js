// Mud bricks, one by one: a bag of them that becomes one instanced mesh, each with its own wear, tilt and shade; and the
// mud they are laid in. `brickMaterial` is shared by everything of the caravanserai and by the fallen stones.
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, Matrix4, Vector3, Color, MeshLambertMaterial, Mesh, DoubleSide } from 'three';
import { U } from '../material.js';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'lut-kaluts/mud-brick', name: { fa: 'خشت', en: 'Mud brick' }, kind: 'material', place: 'lut-kaluts', made: 'code',
  size: { w: 0.29, d: 0.12, h: 0.1 }, sources: ['places/lut-kaluts/NOTES.md#the-caravanserai'], budget: { tris: 18 },
};

let unit = null;
function geometry() {   // a unit brick, its outer face (+z) worn round; no back face
  if (unit) return unit; const p = [], n = [], b = 0.2, bz = 0.3, F = [[-0.5 + b * 0.55, -0.5 + b, 0.5], [0.5 - b * 0.55, -0.5 + b, 0.5], [0.5 - b * 0.55, 0.5 - b, 0.5], [-0.5 + b * 0.55, 0.5 - b, 0.5]], G = [[-0.5, -0.5, 0.5 - bz], [0.5, -0.5, 0.5 - bz], [0.5, 0.5, 0.5 - bz], [-0.5, 0.5, 0.5 - bz]], K = G.map(([x, y]) => [x, y, -0.5]), N = [[0, -1, 0], [1, 0, 0], [0, 1, 0], [-1, 0, 0]];
  const q = (a, c, d, e, na, nc, nd, ne) => { p.push(...a, ...c, ...d, ...a, ...d, ...e); n.push(...na, ...nc, ...nd, ...na, ...nd, ...ne); };
  const z = [0, 0, 1], m = (a) => { const l = Math.hypot(a[0], a[1], 0.7); return [a[0] / l, a[1] / l, 0.7 / l]; };
  q(F[0], F[1], F[2], F[3], z, z, z, z);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; q(G[i], G[j], F[j], F[i], m(N[i]), m(N[i]), z, z); q(K[i], K[j], G[j], G[i], N[i], N[i], N[i], N[i]); }
  unit = new BufferGeometry(); unit.setAttribute('position', new Float32BufferAttribute(p, 3)); unit.setAttribute('normal', new Float32BufferAttribute(n, 3)); return unit;
}

// gain: { value } lights it more, for the eye grown used to the dark of the room
export function brickMaterial(gain = null, core = false) {
  const m = new MeshLambertMaterial({ color: 0xffffff, vertexColors: core, side: core ? DoubleSide : 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { uGain: gain || { value: 1 } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 w = vec4(position, 1.0);
      #ifdef USE_INSTANCING
        w = instanceMatrix * w;
      #endif
      vW = (modelMatrix * w).xyz; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec3 uHaze; uniform float uHazeK, uNight, uGain; varying vec3 vW;
      float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + 1.0), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 q = vW + vec3(1326.0, 51.0, -2109.0); float d = length(vW - cameraPosition), a = n3(q * 1.3), fine = 1.0 - smoothstep(3.0, 14.0, d), nr = 1.0 - smoothstep(12.0, 50.0, d);
        float b = nr > 0.0 ? n3(q * 9.0) : 0.5, c = fine > 0.0 ? n3(q * 42.0) * 0.6 + n3(q * 110.0) * 0.4 : 0.5;
        diffuseColor.rgb *= 0.86 + 0.28 * a; diffuseColor.rgb *= 0.90 + 0.20 * mix(0.5, b, nr); diffuseColor.rgb *= 0.74 + 0.52 * mix(0.5, c, fine);
        float lum = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum), 0.45 * uNight); diffuseColor.rgb *= uGain; }`)
      .replace('#include <fog_fragment>', `
      #ifdef USE_FOG
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, 1.0 - exp(-uHazeK * vFogDepth));
      #endif`);
  };
  m.customProgramCacheKey = () => 'lut-brick-' + core;
  return m;
}
export const MUD = new Color().setRGB(178 / 255, 143 / 255, 117 / 255, 'srgb');

export class Bricks {
  constructor(seed = 1) { this.m = []; this.c = []; this.r = rng(seed); }
  // middle of the outer face p; X along, Y up the course, Z out (unit vectors); size; shade; ao
  put(p, X, Y, Z, w, h, d, shade = 1, ao = 1, wear = 1) {
    if (X[0] * (Y[1] * Z[2] - Y[2] * Z[1]) + X[1] * (Y[2] * Z[0] - Y[0] * Z[2]) + X[2] * (Y[0] * Z[1] - Y[1] * Z[0]) < 0) X = [-X[0], -X[1], -X[2]];   // always a right-handed frame
    const r = this.r, a = (r() - 0.5) * 0.09 * wear, t = (r() - 0.5) * 0.12 * wear, o = (r() - 0.6) * 0.034 * wear, k = [0, 1, 2].map((i) => X[i] + Y[i] * a + Z[i] * t), y = [0, 1, 2].map((i) => Y[i] - X[i] * a), z = [0, 1, 2].map((i) => Z[i] - X[i] * t);
    w *= 1 - r() * 0.13 * wear; h *= 1.03 - r() * 0.2 * wear;
    this.m.push(k[0] * w, k[1] * w, k[2] * w, 0, y[0] * h, y[1] * h, y[2] * h, 0, z[0] * d, z[1] * d, z[2] * d, 0, p[0] + z[0] * (o - d / 2), p[1] + z[1] * (o - d / 2), p[2] + z[2] * (o - d / 2), 1);
    const s = shade * ao * (0.86 + r() * 0.28), q = (r() - 0.5) * 0.06; this.c.push(MUD.r * s * (1 + q), MUD.g * s, MUD.b * s * (1 - q));
  }
  mesh(mat, name) {
    const n = this.m.length / 16, g = new InstancedMesh(geometry(), mat, n), M = new Matrix4(), c = new Color();
    for (let i = 0; i < n; i++) { g.setMatrixAt(i, M.fromArray(this.m, i * 16)); g.setColorAt(i, c.setRGB(this.c[i * 3], this.c[i * 3 + 1], this.c[i * 3 + 2])); }
    g.name = name; g.castShadow = g.receiveShadow = true; g.computeBoundingSphere(); return g;
  }
}

// the mud behind the bricks: quads with a shade at every corner
export class Core {
  constructor() { this.p = []; this.c = []; }
  quad(a, b, c, d, s = [1, 1, 1, 1]) { const v = [a, b, c, d]; for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(...v[i]); this.c.push(MUD.r * s[i], MUD.g * s[i], MUD.b * s[i]); } }
  mesh(mat, name) { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); const m = new Mesh(g, mat); m.name = name; m.castShadow = m.receiveShadow = true; return m; }
}

export function build() { const b = new Bricks(3); for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) b.put([(i + (j % 2) / 2 - 3) * 0.3, 0.06 + j * 0.113, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], 0.285, 0.1, 0.12); return b.mesh(brickMaterial(), 'bricks'); }
