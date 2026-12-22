// Where everybody is at this moment, worked out once a frame for each person instead of at every corner of every figure:
// a tiny picture with one pixel a person, (x, z, heading, step), which all the crowd's materials read. The walkers'
// picture is drawn by the graphics card from the people's data (paths.js); people who stand still need it only once.
// step = 10 * whole part of (63 * how full the stride is) + the walk's phase (0..2 pi), tied to the ground covered.
import { WebGLRenderTarget, DataTexture, RGBAFormat, FloatType, NearestFilter, Scene, OrthographicCamera, Mesh, BufferGeometry, Float32BufferAttribute, RawShaderMaterial, GLSL3 } from 'three';
import { PATH_GLSL, pathAt } from './paths.js';

export const meta = {
  id: 'masjid-al-haram/crowd-standing', name: { fa: 'جای زائران', en: 'Where the pilgrims are' }, kind: 'material', place: 'masjid-al-haram', made: 'code',
  size: { w: 0, d: 0, h: 0 }, sources: ['places/masjid-al-haram/notes/crowd2.md'], budget: { tris: 1 },
};
const TAU = Math.PI * 2;

// D: the people's data, F floats a person, per: people a row; moving: does anyone walk?
export function standing(D, data, { n, F, per, rows, moving }) {
  const own = new Float32Array(per * rows * 4), v = [0, 0], w = [0, 0];
  const fill = (t) => { for (let i = 0; i < n; i++) { const o = i * F; pathAt(v, D, o, t); let yaw = D[o + 18], st = 0; if (D[o + 23] < 0.5) { pathAt(w, D, o, t + 0.4); yaw = Math.atan2(w[0] - v[0], w[1] - v[1]); st = 630 + (((D[o + 8] + D[o + 9] * t) % TAU) + TAU) % TAU; } own.set([v[0], v[1], yaw, st], i * 4); } };
  fill(0); const tex = new DataTexture(own, per, rows, RGBAFormat, FloatType); tex.needsUpdate = true;
  const place = { value: tex }; if (!moving) return { place, draw() {} };
  let rt = null, sc, cam, mat, slow = 0;
  const init = (r) => {
    if (!r.extensions.has('EXT_color_buffer_float')) { rt = false; return; }   // an old phone: worked out by hand, a few times a second
    rt = new WebGLRenderTarget(per, rows, { type: FloatType, format: RGBAFormat, minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: false, generateMipmaps: false });
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    mat = new RawShaderMaterial({ glslVersion: GLSL3, depthTest: false, depthWrite: false, uniforms: { uPD: { value: data }, uT: { value: 0 } },
      vertexShader: 'in vec3 position; void main() { gl_Position = vec4(position, 1.0); }',
      fragmentShader: `precision highp float; uniform highp sampler2D uPD; uniform float uT; out vec4 oP;
${PATH_GLSL}
        void main() {
          ivec2 at = ivec2(int(gl_FragCoord.x) * ${F / 4}, int(gl_FragCoord.y)); gA = texelFetch(uPD, at + ivec2(4, 0), 0); gB = texelFetch(uPD, at + ivec2(5, 0), 0); vec4 w = texelFetch(uPD, at + ivec2(2, 0), 0);
          vec2 p = cPath(uT); if (gB.w > 0.5) { oP = vec4(p, gA.z, 0.0); return; }
          vec2 d = cPath(uT + 0.4) - p; float go = uT, full = 1.0;
          if (abs(gA.z) < 1e-6) {   // in from a gate and out again: the steps follow the way walked, shorter where they turn
            float x = gB.y * uT + gB.z, k = floor(x / 3.14159265 + 0.5); go = (2.0 * k + (mod(k, 2.0) < 0.5 ? 1.0 : -1.0) * sin(x)) / gB.y; full = clamp(length(d) / 0.2, 0.0, 1.0);
          }
          oP = vec4(p, atan(d.x, d.y), 10.0 * floor(63.0 * full) + mod(w.x + w.y * go, 6.2831853));
        }` });
    const m = new Mesh(g, mat); m.frustumCulled = false; sc = new Scene(); sc.add(m); cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1); place.value = rt.texture;
  };
  return { place, draw(r, t) {
    if (rt === null) init(r);
    if (rt === false) { if (slow++ % 4 === 0) { fill(t); tex.needsUpdate = true; } return; }
    const was = r.getRenderTarget(), auto = r.autoClear, sh = r.shadowMap.autoUpdate; mat.uniforms.uT.value = t; r.autoClear = false; r.shadowMap.autoUpdate = false;
    r.setRenderTarget(rt); r.render(sc, cam); r.setRenderTarget(was); r.autoClear = auto; r.shadowMap.autoUpdate = sh;
  } };
}
