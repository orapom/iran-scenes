// The mataf: the open floor round the Kaaba, polished white marble laid in rings round the Kaaba, each ring's slabs about
// 1.1 m long and 0.6 m deep with their joints on the radii, and a thin grey line at every second ring, the rows of prayer
// (arcades-14, -15, -21); past the arcades the slabs run in straight courses. Polished: it mirrors the sky and, at night,
// the lit arcades (env map); duller where the crowd walks most. At night it is bright under the masts, dimmer toward the
// arcade's foot, with the lamps' warm light under the vaults.
import { Group, Mesh, PlaneGeometry, MeshStandardMaterial } from 'three';
import { MARBLE_M } from './tex.js';
import { COURT, OTTO, RING } from './plan.js';

export const meta = {
  id: 'masjid-al-haram/mataf', name: { fa: 'مطاف', en: 'The mataf floor' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 700, d: 700, h: 0 }, sources: ['places/masjid-al-haram/NOTES.md#mataf', 'places/masjid-al-haram/notes/arcades.md#mataf-floor'], budget: { tris: 2 },
};

export function build(M) {
  const G = new Group(); G.name = 'mataf';
  const mat = new MeshStandardMaterial({ color: 0xf6f2ea, roughness: 0.2, map: M.marbleTex.map, envMap: M.env.day, envMapIntensity: 0.5 });
  const E = (OTTO.depth + RING.gap).toFixed(2), O = OTTO.depth.toFixed(2);
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = M.U.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position.xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uLamp; varying vec2 vQ; float mR, mEdge;
        float mh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        // metres outside the court's edge (negative inside)
        float court(vec2 p){ vec2 q = abs(p - vec2(0.0, ${COURT.cz.toFixed(1)})) - vec2(${(COURT.hx - COURT.r).toFixed(1)}, ${(COURT.hz - COURT.r).toFixed(1)}); return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - ${COURT.r.toFixed(1)}; }
        float joint(float d, float w, float px){ return clamp((w + px - d) / px, 0.0, 1.0) * min(1.0, 2.0 * w / px + 0.12); }`)
      .replace('#include <map_fragment>', `
        mEdge = court(vQ); float r = length(vQ), px = max(length(fwidth(vQ)), 0.002); vec2 id, f, uvS; float ringLine = 0.0;
        if (mEdge < ${O}) {
          float row = floor(r / 0.6), n = floor(6.28318 * (row + 0.5) * 0.6 / 1.1), a = (atan(vQ.y, vQ.x) / 6.28318 + 0.5) * n + 0.5 * mod(row, 2.0);
          id = vec2(row, floor(a)); f = vec2(abs(fract(a) - 0.5), abs(r / 0.6 - row - 0.5)); f = (0.5 - f) * vec2(6.28318 * r / n, 0.6); uvS = vec2(fract(a) * 1.1, r - row * 0.6);
          ringLine = joint(abs(mod(r + 0.6, 1.2) - 0.6), 0.02, px);
        } else { vec2 g = vQ / vec2(1.2, 0.6); g.x += 0.5 * mod(floor(g.y), 2.0); id = floor(g) + 900.0; f = (0.5 - abs(fract(g) - 0.5)) * vec2(1.2, 0.6); uvS = fract(g) * vec2(1.2, 0.6); }
        float hs = mh(id), ha = mh(id + 17.0);
        // inside one of the sheet's own slabs, so that its joints never show
        vec2 g1 = dFdx(vQ), g2 = dFdy(vQ); vec2 at = (floor(vec2(hs * 4.0, ha * 4.0)) * vec2(1.2, 1.2) + vec2(0.05, 0.05) + clamp(uvS * vec2(1.0, 0.86), 0.02, 1.08)) / ${MARBLE_M.toFixed(1)};
        vec4 sT = textureGrad(map, at, g1 / ${MARBLE_M.toFixed(1)}, g2 / ${MARBLE_M.toFixed(1)});
        float j = max(joint(f.x, 0.003, px), joint(f.y, 0.003, px));
        diffuseColor.rgb *= sT.rgb * (0.93 + 0.08 * hs) * mix(vec3(1.0), vec3(0.985, 1.0, 0.99), ha);
        diffuseColor.rgb *= 1.0 - 0.38 * j - 0.24 * ringLine * step(mEdge, 0.0);
        // under the arcades little of the sky reaches the floor
        float roofed = smoothstep(-0.6, 3.0, mEdge) * (1.0 - smoothstep(30.0, 46.0, mEdge)); vec3 slabC = diffuseColor.rgb; diffuseColor.rgb *= 1.0 - 0.42 * roofed;
        mR = sT.a + 0.25 * j;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * (0.7 + 1.6 * mR + 0.8 * exp(-pow((r - 16.0) / 9.0, 2.0)));')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { // night: broad pools from the masts, a fall toward the arcade's foot, warm light under the vaults, plain light beyond
          float an = atan(vQ.y, vQ.x), pool = 0.88 + 0.12 * cos(an * 20.0) * smoothstep(24.0, 58.0, r);
          vec3 open = vec3(0.62, 0.635, 0.63) * pool * mix(1.0, 0.5, smoothstep(-13.0, 0.5, mEdge));
          vec3 warm = vec3(0.46, 0.38, 0.26) * (0.75 + 0.35 * cos(mEdge * 1.4 - 3.4));
          vec3 far = vec3(0.5, 0.49, 0.47);
          totalEmissiveRadiance += uLamp * slabC * mix(mix(open, warm, smoothstep(-0.8, 1.2, mEdge)), far, smoothstep(${O}, ${E} + 8.0, mEdge)); }`);
  };
  mat.customProgramCacheKey = () => 'mah-mataf-3';
  const floor = new Mesh(new PlaneGeometry(700, 700, 1, 1).rotateX(-Math.PI / 2), mat);
  floor.receiveShadow = true; floor.name = 'floor'; G.add(floor);
  M.envMats.push(mat);
  return { group: G, floor, mat };
}
