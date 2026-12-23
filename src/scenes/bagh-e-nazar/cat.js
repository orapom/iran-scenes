// A cat of the garden, as in commons-21: grey tabby above, white below, sitting on the ground beside the path with its tail laid out behind, its head
// turned to whoever comes by; 0.4 m high. One smooth body made like the statue (surface nets over a distance field), its coat drawn by the shader.
import { BufferGeometry, Group, Mesh } from 'three';
import { shared, matt } from './context.js';
import { cap, ell, net, smin } from './statue-form.js';
import { heightAt } from './ground.js';

export const meta = {
  id: 'bagh-e-nazar/cat', name: { fa: 'گربهٔ باغ', en: 'Cat of the garden' }, kind: 'animal', place: 'bagh-e-nazar', made: 'code',
  size: { w: 0.2, d: 0.55, h: 0.4 }, sources: ['places/bagh-e-nazar/NOTES.md#tree-beds'], budget: { tris: 30000 },
};
// facing +z; the head turned some 40 degrees towards +x
const ca = Math.cos(0.7), sa = Math.sin(0.7);
function field(x, y, z) {
  const X = Math.abs(x); let d = smin(ell(x, y, z, 0, 0.1, -0.07, 0.085, 0.1, 0.115), cap(x, y, z, 0, 0.12, -0.05, 0, 0.225, 0.045, 0.078, 0.052), 0.05);
  d = smin(d, ell(X, y, z, 0.062, 0.075, -0.045, 0.04, 0.075, 0.085), 0.02); d = smin(d, cap(X, y, z, 0.06, 0.016, -0.03, 0.062, 0.016, 0.055, 0.018, 0.016), 0.015);
  d = smin(d, cap(X, y, z, 0.034, 0.19, 0.062, 0.027, 0.02, 0.085, 0.03, 0.0155), 0.022); d = smin(d, ell(X, y, z, 0.027, 0.013, 0.1, 0.017, 0.014, 0.024), 0.01);
  for (const [a, b, c, e, f, g] of [[0.02, 0.03, -0.17, -0.02, 0.018, -0.25], [-0.02, 0.018, -0.25, -0.05, 0.017, -0.32], [-0.05, 0.017, -0.32, -0.04, 0.018, -0.39]]) d = smin(d, cap(x, y, z, a, b, c, e, f, g, 0.02, 0.018), 0.012);
  // head, in its own turned frame about the neck
  const hz = z - 0.062, u = x * ca - hz * sa, w = x * sa + hz * ca, U = Math.abs(u), v = y - 0.305; let h = ell(u, v, w, 0, 0, 0, 0.05, 0.045, 0.05); h = smin(h, ell(U, v, w, 0.012, -0.013, 0.043, 0.017, 0.013, 0.016), 0.012); h = smin(h, ell(U, v, w, 0.03, -0.012, 0.016, 0.024, 0.022, 0.024), 0.012); h = smin(h, ell(u, v, w, 0, -0.002, 0.054, 0.007, 0.005, 0.007), 0.008);
  const ear = Math.max(cap(U, v, w, 0.029, 0.025, -0.004, 0.039, 0.078, -0.008, 0.021, 0.003, 0.55), -ell(U, v, w, 0.033, 0.052, 0.011, 0.011, 0.024, 0.009)); h = smin(h, ear, 0.006); h = Math.max(h, -ell(U, v, w, 0.0215, 0.007, 0.0465, 0.0085, 0.007, 0.006)); h = Math.min(h, ell(U, v, w, 0.0205, 0.006, 0.0385, 0.0082, 0.0078, 0.0085));
  return smin(d, h, 0.028);
}
const coat = `{ vec3 q = (inverse(catM) * vec4(vWp, 1.0)).xyz; float hz = q.z - 0.062, u = q.x * 0.7648 - hz * 0.6442, w = q.x * 0.6442 + hz * 0.7648, v = q.y - 0.305; bool head = q.y > 0.262; float n = texture2D(uNoise, q.zy * 3.1 + q.x * 2.0).g, fine = texture2D(uNoise, vec2(q.x + q.z, q.y * 0.3) * 19.0).a;
  float str = head ? sin(abs(u) * 330.0 + v * 60.0) : sin(q.z * 95.0 + q.y * 48.0 + n * 5.0); vec3 fur = mix(vec3(0.075, 0.066, 0.056), vec3(0.19, 0.163, 0.13), smoothstep(-0.8, 1.0, str + (n - 0.5))); 
  float white = head ? smoothstep(0.0, 0.012, -v - 0.004 + w * 0.12 - abs(u) * 0.35) * step(0.0, w) : max(smoothstep(0.1, 0.12, q.z + (n - 0.5) * 0.05 + (0.14 - q.y) * 0.12) * step(q.y, 0.27), smoothstep(0.045, 0.03, q.y + (n - 0.5) * 0.02) * step(-0.05, q.z)); if (!head && q.z > 0.055 && q.y < 0.13) white = 1.0;
  vec3 c = mix(fur, vec3(0.66, 0.62, 0.55), clamp(white, 0.0, 1.0)); float e = length(vec3(abs(u) - 0.0205, v - 0.006, (w - 0.0385) * 0.8)); if (head && e < 0.0092) c = abs(abs(u) - 0.0215) < 0.0018 ? vec3(0.01) : vec3(0.3, 0.33, 0.08); if (head && length(vec3(u, v + 0.002, w - 0.058)) < 0.0062) c = vec3(0.42, 0.2, 0.17); if (head && v > 0.045 && w > 0.0) c = mix(c, vec3(0.45, 0.27, 0.22), 0.5);
  diffuseColor.rgb = c * vColor.rgb * (0.78 + 0.44 * fine); }`;
export const SPOT = { x: 41.6, z: -73.75, rot: 1.9 };
export function build(ctx) {
  const S = shared(ctx), G = new Group(), at = { value: null }, m = new Mesh(new BufferGeometry(), matt(S, 'cat', { grain: 0.05, size: 0.1, map: coat, head: 'uniform mat4 catM;', uniforms: { catM: at } })); m.name = 'cat'; m.castShadow = m.receiveShadow = true;
  if (!ctx.standalone) { m.position.set(SPOT.x, heightAt(SPOT.x, SPOT.z), SPOT.z); m.rotation.y = SPOT.rot; } m.updateMatrixWorld(); at.value = m.matrixWorld; G.add(m); const step = S.phone ? 0.0075 : 0.005, box = [[-0.13, -0.012, -0.43], [0.26, 0.41, 0.58]];
  // made when someone first comes near, a few milliseconds a frame
  const job = net(step, ...box, field), go = (ms) => { const t = performance.now(); let q; do q = job.next(); while (!q.done && performance.now() - t < ms); if (q.done) { m.geometry = q.value; S.shadowDirty = true; } return q.done; };
  if (ctx.standalone) go(1e9); else { let done = false; m.visible = false; G.userData.update = (_, __, c) => { const near = Math.hypot(c.position.x - SPOT.x, c.position.z - SPOT.z) < 22 && c.position.y < 6; if (near && !done) done = go(3); m.visible = done && near; }; } return G;
}
