// The way to the mansion in 1891 as the print shows it (kitlv-81838): no road, a trodden earth track about a metre wide that winds a little, its edges lost in
// low weeds, and before the door a worn place where the pack animals stand. Painted into the ground's own shader (ground.js), so nothing lies on the
// earth; `wayAt` tells the grass and the weeds where feet go. The print gives width and look; the exact line between the photographer and the door is read by eye (C).
import { Group, Mesh, MeshLambertMaterial, PlaneGeometry } from 'three';
import { shared, dress } from './context.js';
import { AVENUE_1891, CROSS_LINE, distToLine } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/house-track', name: { fa: 'کوره‌راه خاکی تا کوشک', en: 'Trodden track to the mansion' }, kind: 'material', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.2, d: 56, h: 0.02 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-kushk-photographed-for-a-print-of-1891-kitlv-81838'], budget: { tris: 2 },
};
const Z0 = 82, Z1 = 138.6, YARD = [9.2, 130.6, 5.6, 2.9];   // the worn place before the door: middle, half axes
const step = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const trackX = (z) => 6.25 + 3.2 * step(88, 134, z) + 0.3 * Math.sin(z * 0.29 + 2.2) + 0.13 * Math.sin(z * 0.83);
export const halfAt = (z) => 0.5 + 0.09 * Math.sin(z * 0.41 + 1) + 0.05 * Math.sin(z * 1.27);
// metres from the edge of what is trodden, less than 0 on it
const yard = (x, z) => (Math.hypot((x - YARD[0]) / YARD[2], (z - YARD[1]) / YARD[3]) - 1) * 3.4;
export const trackAt = (x, z) => (z > Z0 && z < Z1 ? Math.min(Math.abs(x - trackX(z)) - halfAt(z), yard(x, z)) : 9);
export const avenuesAt = (x, z) => Math.min(distToLine(x, z, AVENUE_1891) - 1.7, distToLine(x, z, CROSS_LINE) - 1.5);
export const wayAt = (x, z) => Math.min(avenuesAt(x, z), trackAt(x, z));
// how thick the weeds stand at the track's edge, 0..1: over about a third of it, in runs, not the same on both sides
export const fringe = (x, z) => { const e = trackAt(x, z); if (e < -0.12 || e > 0.75) return 0; const s = x > trackX(z) ? 0 : 2.1; return Math.max(0, Math.sin(z * 0.9 + s * 3) * Math.sin(z * 0.37 + s) + 0.12) * Math.min(1, (0.75 - e) / 0.35); };
const f = (v) => v.toFixed(3);
// laid into the colour `v` at the place `g`
export const TRACK = (v, g) => `if (${g}.y > ${f(Z0)} && ${g}.y < ${f(Z1)} && ${g}.x > -1.0 && ${g}.x < 19.0) { vec2 h = ${g}; float cx = 6.25 + 3.2 * smoothstep(88.0, 134.0, h.y) + 0.3 * sin(h.y * 0.29 + 2.2) + 0.13 * sin(h.y * 0.83), hw = 0.5 + 0.09 * sin(h.y * 0.41 + 1.0) + 0.05 * sin(h.y * 1.27);
        vec4 k1 = texture2D(uNoise, h * 0.8), k2 = texture2D(uNoise, h * 3.7 + 0.2), k3 = texture2D(uNoise, h * 13.0), k4 = texture2D(uNoise, h * vec2(1.9, 0.5) + 0.6); float u = h.x - cx, way = abs(u) - hw, yd = (length((h - vec2(${f(YARD[0])}, ${f(YARD[1])})) / vec2(${f(YARD[2])}, ${f(YARD[3])})) - 1.0) * 3.4;
        float e = min(way, yd + 2.6 * smoothstep(0.5, 0.66, texture2D(uNoise, h * 0.31).b)) + (k1.r - 0.5) * 0.85 + (k2.g - 0.5) * 0.28, on = smoothstep(0.24, -0.16, e) * smoothstep(${f(Z0)}, ${f(Z0 + 2.5)}, h.y);
        vec3 soil = mix(vec3(0.285, 0.225, 0.155), vec3(0.42, 0.345, 0.25), smoothstep(0.3, 0.7, k1.g * 0.45 + k4.r * 0.35 + texture2D(uNoise, h * 0.23).r * 0.2)) * (0.94 + 0.12 * k3.g);
        soil *= 1.0 + 0.16 * (texture2D(uNoise, h * 3.7 + vec2(0.235, 0.212)).g - k2.g);                                     // unevenness, lit from one side
        soil *= 1.0 - 0.3 * smoothstep(0.62, 0.70, k2.a) * (0.4 + 0.6 * smoothstep(0.5, 0.0, abs(u)));                      // prints of hooves and heels
        soil = mix(soil, vec3(0.52, 0.46, 0.37) * (0.75 + 0.4 * k3.r), 0.6 * smoothstep(0.80, 0.84, k3.b) * smoothstep(0.45, 0.65, k1.b)); // small stones
        soil = mix(soil, vec3(0.27, 0.215, 0.14) * (0.7 + 0.6 * k2.r), 0.5 * smoothstep(0.36, 0.28, k4.g));                 // old leaves trodden in
        ${v} = mix(${v}, soil, 0.94 * on); ${v} *= 1.0 - 0.2 * smoothstep(0.2, 0.0, abs(e - 0.1)) * (0.4 + 0.9 * k2.b); }`;
export function build(ctx) {   // a piece of it for the parts viewer
  const S = shared(ctx), G = new Group(), g = new PlaneGeometry(4, 9); g.rotateX(-Math.PI / 2);
  const m = new Mesh(g, dress(S, new MeshLambertMaterial(), { key: 'house-track', map: `{ vec2 g = vWp.xz + vec2(${f(trackX(104))}, 104.0); vec3 c = vec3(0.3, 0.28, 0.16) * (0.7 + 0.6 * texture2D(uNoise, g * 2.0).r); ${TRACK('c', 'g')} diffuseColor.rgb = c; }` })); m.receiveShadow = true; G.add(m); return G;
}
