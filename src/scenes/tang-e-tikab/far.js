// The plain of Kazerun and the ridges round it, 0.5 to 15.5 km off, from the elevation model: a disc of bearings by
// distances (bake/make-dem.py). Green fields on the plain, bare blue-grey limestone with gullies on the ridges.
import { Group, Mesh, BufferGeometry, BufferAttribute, MeshLambertMaterial } from 'three';
import { FAR } from './far-dem.js';
import { Color } from 'three';
import { patch, shared } from './light.js';
import { pieces, bearing } from './sectors.js';

export const meta = {
  id: 'tang-e-tikab/far', name: { fa: 'دشت کازرون و کوه‌های روبه‌رو', en: 'Plain of Kazerun and the far ridges' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 31000, d: 31000, h: 1500 }, sources: ['src/scenes/tang-e-tikab/far-dem.js', 'places/tang-e-tikab/SOURCES.md'], budget: { tris: 130000 },
};
export function build(ctx) {
  shared(ctx);
  const { nb, nr, r0, r1 } = FAR, s = atob(FAR.b64), P = new Float32Array((nb + 1) * nr * 3), I = [];
  for (let b = 0; b <= nb; b++) for (let i = 0; i < nr; i++) {
    const k = ((b % nb) * nr + i) * 2; let v = s.charCodeAt(k) | (s.charCodeAt(k + 1) << 8); if (v > 32767) v -= 65536;
    const r = r0 * (r1 / r0) ** (i / (nr - 1)), a = b / nb * Math.PI * 2, o = (b * nr + i) * 3; P[o] = Math.sin(a) * r; P[o + 1] = v / 10 - r * r / 14.6e6 - (r < 750 ? 6 : 0); P[o + 2] = -Math.cos(a) * r;
    if (b < nb && i < nr - 1) { const p = b * nr + i, q = p + nr; I.push(p, q, p + 1, q, q + 1, p + 1); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const uAir = { value: new Color() }, near = new Color('#7f97b4'), m = new Mesh(g, patch(new MeshLambertMaterial({ color: 0xffffff, fog: false }), {
    key: 'far', uniforms: { uAir }, vHead: 'varying vec3 vN;', vert: 'vN = normal;', head: 'varying vec3 vN; uniform sampler2D uTile; uniform vec3 uAir; vec4 gT; float gM; vec2 gRib;',
    color: /* glsl */`{
      vec3 n = normalize(vN); gM = max(smoothstep(0.985, 0.94, n.y), smoothstep(45.0, 130.0, vWP.y)); gT = texture2D(uTile, vWP.xz * 0.00061); vec4 t2 = texture2D(uTile, vWP.xz * 0.0031);
      vec2 f = floor(vWP.xz * mat2(0.94, 0.34, -0.34, 0.94) / vec2(210.0, 130.0)); float id = fract(sin(dot(f, vec2(12.9, 78.2))) * 43758.5);
      vec3 field = mix(vec3(0.12, 0.185, 0.045), vec3(0.32, 0.28, 0.17), smoothstep(0.45, 0.75, id * 0.75 + gT.a * 0.3)); field *= 0.8 + 0.4 * t2.b;
      vec3 rock = mix(vec3(0.36, 0.33, 0.27), vec3(0.50, 0.46, 0.38), t2.a) * mix(0.7, 1.1, t2.b); 
      // gullies run straight down the ridges, sharp ribs between them, finer ones on the ribs; scrub only at the foot
      float hi = smoothstep(40.0, 160.0, vWP.y), al = dot(vWP.xz, vec2(0.7071)) + 160.0 * (gT.a - 0.5) + 60.0 * (t2.a - 0.5), dn = vWP.y * 0.00022;
      float r1 = abs(fract(al / 420.0 + 0.5 * texture2D(uTile, vec2(al * 0.00031, dn)).a) - 0.5) * 2.0, r2 = abs(fract(al / 131.0 + 0.8 * texture2D(uTile, vec2(al * 0.0011, dn * 2.0 + 0.3)).a) - 0.5) * 2.0; gRib = vec2(r1, r2) * hi;
      rock *= mix(1.0, mix(0.50, 1.16, smoothstep(0.05, 0.7, r1 * 0.6 + r2 * 0.4)), hi * 0.9); rock = mix(rock, vec3(0.19, 0.20, 0.12), 0.5 * smoothstep(0.42, 0.62, gT.a) * (1.0 - hi));
      diffuseColor.rgb = mix(field, rock, gM);
    }`,
    normal: '{ vec4 t2 = texture2D(uTile, vWP.xz * 0.0014); vec3 g = vec3(gT.r - 0.5, 0.0, gT.g - 0.5) * 2.0 + vec3(t2.r - 0.5, 0.0, t2.g - 0.5) * 2.0; g += vec3(0.7071, 0.0, 0.7071) * (dFdx(gRib.x * 0.7 + gRib.y * 0.3) > 0.0 ? 0.35 : -0.35) * step(0.001, gRib.x); wn = normalize(wn - g * gM); normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); }',
  }));
  // the air between: blue over ten kilometres, paling to the sky's own colour at the horizon
  const wrap = m.material.onBeforeCompile; m.material.onBeforeCompile = (sh, r) => { wrap(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, uAir, 1.0 - exp(-length(vViewPosition) / 13500.0));\n#include <opaque_fragment>'); };
  const G = new Group(); G.userData.applyColors = (col, night) => { uAir.value.copy(near).lerp(col.sky3, 0.25).lerp(col.sky3, night); };
  m.renderOrder = 1; G.add(...pieces(m, bearing(16))); return G;
}
