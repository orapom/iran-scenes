// The land from the elevation data (dem.js): the plain round the field, its neighbouring plots, and the bare dry hills
// 5-7 km off. Nothing is raised or added; only colour (soil, stubble, violet rows too far to draw) is painted on.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
import { demAt } from './dem.js';
import { FIELD, SKEW, TRACK, XS, ZS, PICKED, HOME, DONE } from './plan.js';
import { AREA, aroundTexture } from './around.js';
import { U, smooth, vnoise } from './shade.js';

export const meta = {
  id: 'saffron-fields/hills', name: { fa: 'دشت و تپه‌ها', en: 'Plain and hills' }, kind: 'terrain', place: 'saffron-fields',
  made: 'code', size: { w: 16000, d: 12000, h: 563 }, sources: ['SOURCES.md', 'NOTES.md'], budget: { tris: 100000 },
};
const base = demAt(0, 0);
export const land = (x, z) => demAt(x, z) - base;

// the plan's picked plots, as shader code: 1 picked, 0 in flower
const f = (n) => n.toFixed(2), inside = (j, i) => `(xs > ${f(XS[i])} && xs < ${f(XS[i + 1])} && z > ${f(ZS[j])} && z < ${f(ZS[j + 1])})`;
const PICKED_GLSL = `float pickedAt(float xs, float z){
  ${PICKED.flatMap((row, j) => row.map((v, i) => (v ? `if ${inside(j, i)} return 1.0;` : ''))).join(' ')}
  if (${inside(...HOME)}) { float e = -1000.0; ${DONE.slice(1).map(([b, q], i) => `if (xs > ${f(DONE[i][0])}) e = mix(${f(DONE[i][1])}, ${f(q)}, min(1.0, (xs - ${f(DONE[i][0])}) / ${f(b - DONE[i][0])}));`).join(' ')} return z < e ? 1.0 : 0.0; }
  return 0.0; }`;

export function build() {
  const n = 80, side = 2 * n + 1, P = [], C = [], ix = [];
  const off = (i, max) => { const t = i / n, a = Math.abs(t); return Math.sign(t) * (a * 60 + (max - 60) * a ** 3); };
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const x = off(i, 7950), z = j < 0 ? off(j, 8950) : off(j, 2950), y = land(x, z), d = Math.hypot(x, z);
    P.push(x, y - 0.03, z);
    const e = 60, s = Math.hypot(land(x + e, z) - land(x - e, z), land(x, z + e) - land(x, z - e)) / (2 * e), h = smooth(0.05, 0.3, s) * smooth(1500, 4000, d), q = 0.9 + 0.2 * vnoise(x / 300, z / 300, 21);
    C.push((0.40 - 0.10 * h) * q, (0.295 - 0.08 * h) * q, (0.195 - 0.05 * h) * q);
  }
  for (let j = 0; j < side - 1; j++) for (let i = 0; i < side - 1; i++) { const a = j * side + i; ix.push(a, a + side, a + 1, a + 1, a + side, a + side + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = new MeshLambertMaterial({ vertexColors: true }); m.name = 'plain-and-hills';
  const around = { value: aroundTexture() };
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = U.uNight; s.uniforms.uSoil = U.uSoil; s.uniforms.uAround = around;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform sampler2D uAround; uniform float uNight; uniform vec3 uSoil;
      float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
      ${PICKED_GLSL}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (max(abs(vW.x - uSoil.x), abs(vW.z - uSoil.y)) < uSoil.z) discard;   // the fine soil lies here
        float xs = vW.x + ${SKEW.k} * (${SKEW.z0}.0 - vW.z), dist = length(vW - cameraPosition), flatK = 1.0 - smoothstep(1800.0, 3500.0, length(vW.xz));
        diffuseColor.rgb *= 0.86 + 0.18 * vn(vW.xz * 1.7) + 0.12 * vn(vW.xz * 0.13);
        vec2 strip = vec2(floor((xs + 13.0 * h2(vec2(floor(vW.z / 260.0), 3.0))) / 78.0), floor(vW.z / 260.0)); float kind = h2(strip);
        vec3 plotCol = kind < 0.4 ? vec3(0.42, 0.33, 0.20) : kind < 0.75 ? vec3(0.27, 0.185, 0.115) : vec3(0.17, 0.19, 0.075);
        vec2 au = (vW.xz + 3.0 * (vec2(vn(vW.xz * 0.3)) - 0.5) * vec2(1.0, -1.0) - vec2(${AREA.x.toFixed(1)}, ${AREA.z.toFixed(1)})) / ${AREA.size.toFixed(1)} + 0.5; vec3 ac = texture2D(uAround, au).rgb; float aIn = smoothstep(0.5, 0.47, max(abs(au.x - 0.5), abs(au.y - 0.5)));   // the mapped neighbours
        plotCol = mix(plotCol, ac * ac, aIn);
        vec2 rag = 1.5 * (vec2(vn(vW.xz * 0.6), vn(vW.zx * 0.6 + 40.0)) - 0.5); float zs = vW.z + 1.5 * rag.y, xr = xs; xs += 1.5 * rag.x;   // no plot ends in a ruled line
        bool inF = xs > ${FIELD.x[0]}.0 && xs < ${FIELD.x[1]}.0 && vW.z > ${FIELD.z[0]}.0 && vW.z < ${FIELD.z[1]}.0;
        if (!inF) diffuseColor.rgb = mix(diffuseColor.rgb, plotCol * (0.8 + 0.4 * vn(vW.xz * vec2(0.9, 0.12))), mix(0.75, 0.95, aIn) * flatK);
        else {
          // rows of clumps too far to draw: broken along the row as well as across it, softened to a tone where too small to see
          float w = fwidth(xr) / 0.25, wz = fwidth(vW.z) / 0.7, row = mix(smoothstep(0.1, 0.8, 0.5 + 0.5 * cos(xr * 25.1327)), 0.5, clamp(w * 1.5, 0.0, 1.0));
          float tuft = mix(smoothstep(0.3, 0.6, vn(vec2(floor(xr * 4.0) * 7.3, vW.z * 1.4))), 0.6, clamp(wz * 1.2, 0.0, 1.0));
          float cover = row * tuft * smoothstep(0.1, 0.6, vn(vW.xz * 0.5) * 0.6 + vn(vW.xz * 0.12) * 0.4) * mix(1.6, 2.3, smoothstep(40.0, 160.0, dist));
          float pk = pickedAt(xs, zs);
          cover *= 0.72 + 0.56 * vn(vec2(xr * 1.1, vW.z * 0.05 + 7.0));   // whole rows thick or thin, seen from afar as streaks along the plot
          vec3 crop = mix(vec3(0.215, 0.105, 0.47), vec3(0.135, 0.165, 0.062), pk); cover *= 1.0 - 0.3 * pk;
          diffuseColor.rgb = mix(diffuseColor.rgb * 1.15, crop * (0.8 + 0.4 * vn(vW.xz * vec2(2.0, 0.6))), min(0.85, 0.06 + cover) * smoothstep(24.0, 52.0, dist));
        }
        // the dirt track along the field's edge: pale packed earth, two ruts, dry weeds between and beside them
        float tr = vW.x + ${SKEW.k} * (${SKEW.z0}.0 - vW.z) - ${TRACK.x}.0, tw = abs(tr + 0.35 * (vn(vec2(vW.z * 0.11, 2.0)) - 0.5));
        if (vW.z > -420.0 && vW.z < 120.0) {
          float rut = smoothstep(0.42, 0.15, abs(tw - 0.8)), bed = smoothstep(2.1, 1.5, tw + 0.5 * vn(vW.xz * 1.3));
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.40, 0.31, 0.19), vec3(0.60, 0.46, 0.32), rut) * (0.85 + 0.3 * vn(vW.xz * 3.0)), bed);
        }
        diffuseColor.rgb *= vec3(1.30, 1.27, 1.25);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.95, 1.1) * dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)), 0.75 * uNight);`);
  };
  const mesh = new Mesh(g, m); mesh.name = 'land'; mesh.receiveShadow = false; return mesh;
}
