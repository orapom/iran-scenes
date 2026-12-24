// The green ground round the palace, seen while the eye is in the palace quarter: short bright grass over the mounds,
// worn to pale earth along the trodden paths and the walls (b105, b008, c034). A second coat on the landscape's own
// fine ground (the same triangles, so nothing floats or pokes through), fading out towards its edges and gone when the
// eye is far off, so the set view keeps the landscape's colours.
import { Group, Mesh, MeshStandardMaterial, PlaneGeometry, BufferGeometry } from 'three';
import { PALACE, ANAHITA, GRID } from '../site.js';
import { pathGLSL } from './paths.js';
import { toWorld } from './plan.js';

export const meta = {
  id: 'bishapur/palace-turf', name: { fa: 'علفزار پیرامون کاخ', en: 'The turf round the palace' },
  kind: 'terrain', place: 'bishapur', made: 'code',
  size: { w: 220, d: 140, h: 0 },
  sources: ['b105', 'b008', 'c034', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 60000 },
};

export function turfMat(ground, box = [440, 640, -236, -106], fade = 26, trodden = true, yard = '0.0') {   // trodden: today's paths and spoil; yard: where (0 to 1, GLSL) the bare ground is the museum's rolled gravel
  const uK = { value: 1 }, uN = { value: 0 }, m = new MeshStandardMaterial({ map: ground.map, roughness: 1, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  m.userData.k = uK; m.userData.night = uN;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uK = uK; sh.uniforms.uNight = uN;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform float uK, uNight;
      float th(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float tn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(th(i), th(i + vec2(1, 0)), f.x), mix(th(i + vec2(0, 1)), th(i + vec2(1, 1)), f.x), f.y); }
      float tf(vec2 p) { return tn(p) * 0.55 + tn(p * 2.3 + 7.0) * 0.28 + tn(p * 5.1 + 3.0) * 0.17; }
      ${pathGLSL(trodden)}`)
      .replace('#include <map_fragment>', `
        vec2 w = vW.xz; float gd = length(vViewPosition), a = tf(w * 0.055), b = tf(w * 0.31 + 11.0), c = tf(w * 2.1), nr = 1.0 - smoothstep(14.0, 60.0, gd), e = mix(0.5, tn(w * vec2(23.0, 19.0)) * 0.55 + tn(w * 7.0) * 0.45, nr);
        vec3 t1 = texture2D(map, w * 0.23).rgb;
        vec3 grass = mix(vec3(0.16, 0.26, 0.045), vec3(0.34, 0.39, 0.1), b) * (0.62 + 0.42 * c + 1.1 * (e - 0.5)) * (0.8 + 0.5 * t1.g), soil = vec3(0.54, 0.43, 0.3) * (0.62 + 0.55 * t1.g);
        { float m1 = tn(w * 3.1 + 4.0) * 0.6 + tn(w * 8.3) * 0.4, m2 = tn(w * 1.1 + 9.0), md = 1.0 - smoothstep(60.0, 190.0, gd); grass *= mix(1.0, 0.42 + 1.16 * smoothstep(0.22, 0.75, m1 * 0.62 + m2 * 0.38), md); soil *= mix(1.0, 0.72 + 0.56 * m1, md); grass = mix(grass, vec3(0.44, 0.38, 0.19), smoothstep(0.62, 0.8, tn(w * 5.3 + 21.0) * 0.6 + a * 0.4) * md * 0.6); }   // tussocks, dry blades among the green
        grass = mix(grass, vec3(0.36, 0.33, 0.15) * (0.6 + 0.8 * e), smoothstep(0.5, 0.72, tf(w * 0.13 + 31.0)) * 0.55);   // drier stretches
        // rank dark growth in the hollows, short bright grass on the crests (b105, c034)
        float hol = tf(w * 0.085 + 17.0) * 0.7 + tf(w * 0.36 + 2.0) * 0.3; grass *= mix(vec3(0.42, 0.47, 0.5), vec3(1.12, 1.1, 1.0), smoothstep(0.38, 0.54, hol));
        // the trodden paths (paths.js), the bare patches between, the ground round the spoil heaps SE of the palace
        float path = 1.0 - smoothstep(-0.15, 0.4, pathD(w) + (b - 0.5) * 1.5 + (c - 0.5) * 0.9), bare = smoothstep(0.51, 0.66, a * 0.45 + b * 0.4 + c * 0.15) * 0.85;
        float sp = length((w - vec2(${toWorld(-35, 45).map((v) => v.toFixed(1)).join()})) * vec2(1.0, 1.15)) + (b - 0.5) * 14.0; bare = max(bare, (1.0 - smoothstep(9.0, 17.0, sp)) * ${trodden ? '0.8' : '0.0'}); path = max(path, 0.0);
        diffuseColor.rgb = mix(mix(grass, soil, clamp(bare * (0.75 + 0.5 * c), 0.0, 1.0)), mix(vec3(0.86, 0.69, 0.49), vec3(0.93, 0.83, 0.68), ${yard}) * (0.66 + 0.5 * t1.g), path * 0.95);
        // the eye sees no green by moonlight
        diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)) * vec3(1.4, 1.0, 0.52) * 0.95, uNight * 0.9);
        // (the fortress's hill and the mountains are buff earth and stone, hardly any green on them: f232, f242)
        float edge = min(min(w.x - ${box[0].toFixed(1)}, ${box[1].toFixed(1)} - w.x), min(w.y - ${box[2].toFixed(1)}, ${box[3].toFixed(1)} - w.y));
        diffuseColor.a = uK * (1.0 - 0.85 * smoothstep(13.0, 24.0, vW.y)) * smoothstep(0.0, ${fade.toFixed(1)}, edge + (a - 0.5) * ${(fade * 0.85).toFixed(1)});${trodden ? '' : `
        { vec2 o = w - vec2(${PALACE.x.toFixed(1)}, ${PALACE.z.toFixed(1)}), l = vec2(${Math.cos(GRID).toFixed(5)} * o.x - ${Math.sin(GRID).toFixed(5)} * o.y, ${Math.sin(GRID).toFixed(5)} * o.x + ${Math.cos(GRID).toFixed(5)} * o.y), p1 = abs(l - vec2(-3.0, 7.0)) - vec2(62.0, 42.0), p2 = abs(l - vec2(-20.0, -46.4)) - vec2(12.0);   // 270: swept earth round the palace and the temple, grass only beyond (what grew or was paved there is not known)
          diffuseColor.a *= smoothstep(9.0, 20.0, min(length(max(p1, 0.0)), length(max(p2, 0.0))) + (b - 0.5) * 9.0 + (c - 0.5) * 3.0); }`}`)
      // hummocks and tussocks: the light plays on them though the ground's mesh is smooth (b105)
      .replace('#include <normal_fragment_maps>', `{ float hh = tn(vW.xz * 0.23) * 1.5 + tn(vW.xz * 0.8 + 5.0) * 0.4 + tn(vW.xz * 2.7) * 0.09 * (1.0 - smoothstep(20.0, 70.0, length(vViewPosition)));
        vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float dt = dot(px, r1); vec3 gr = sign(dt) * (dFdx(hh) * r1 + dFdy(hh) * r2); normal = normalize(abs(dt) * normal - gr * 0.5 * (1.0 - 0.8 * path * ${yard})); }`);   // (a rolled gravel yard has no hummocks: they turned its shade side slate blue)
  };
  m.customProgramCacheKey = () => 'bsp-turf3' + box + fade + trodden + yard; return m;
}
// the triangles of a ground mesh inside a box, sharing its points
function cut(g, b) {
  const p = g.attributes.position, I = g.index, o = [], n = I ? I.count : p.count, at = (i) => (I ? I.getX(i) : i);
  for (let i = 0; i < n; i += 3) { const a = at(i), x = p.getX(a), z = p.getZ(a); if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) o.push(a, at(i + 1), at(i + 2)); }
  const c = new BufferGeometry(); for (const k in g.attributes) c.setAttribute(k, g.attributes[k]); c.setIndex(o); return c;
}
// fine: the landscape's fine-ground meshes; wide: its coarser rings, for the plain round about (b105: green to the
// horizon), cut out the first time they are seen
const WIDE = [110, 1000, -420, 330];
// (the gravel from z -296 on: so that no seam shows where neighbours/gate.js's coat begins)
export function turf(fine, ground, wide = [], trodden = true) {
  const G = new Group(), m = turfMat(ground, WIDE, 90, trodden, '(1.0 - smoothstep(-316.0, -296.0, w.y))'); G.name = 'palace-turf';
  for (const f of fine) { const t = new Mesh(f.geometry, m); t.receiveShadow = true; t.renderOrder = 1; t.userData.noCollide = true; G.add(t); }
  G.userData.near = (cam) => { const d = Math.hypot(cam.position.x - (PALACE.x + ANAHITA.x) / 2, cam.position.z - (PALACE.z + ANAHITA.z) / 2), k = Math.min(1, Math.max(0, (330 - d) / 130)); if (k > 0.001 && wide.length) for (const w of wide.splice(0)) { const t = new Mesh(cut(w.geometry, WIDE), m); t.receiveShadow = true; t.renderOrder = 1; t.userData.noCollide = true; G.add(t); } m.userData.k.value = k; G.visible = k > 0.001; };
  G.userData.mat = m; return G;
}
export function build(ctx = {}) { return new Mesh(new PlaneGeometry(20, 20).rotateX(-Math.PI / 2), ctx.ground ? turfMat(ctx.ground, [-40, 40, -40, 40]) : ctx.mat); }
