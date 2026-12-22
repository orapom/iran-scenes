// The land's own shadows, marched over the heights toward the sun (or the moon) into two textures: one for the
// mountain and the plain, one for the whole Alborz to the horizon. Made again when the light has turned.
import { WebGLRenderTarget, ShaderMaterial, GLSL3, Mesh, PlaneGeometry, Scene, OrthographicCamera, Vector2, Vector3, Vector4, LinearFilter, NoBlending } from 'three';
import { LAND_GLSL } from './heights.js';

export function makeShadows(renderer, H, small) {
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new Mesh(new PlaneGeometry(2, 2)), sc = new Scene(); quad.frustumCulled = false; sc.add(quad);
  const mk = (L, k) => new WebGLRenderTarget(Math.round(L.nx * k), Math.round(L.nz * k), { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false });
  const [F, C] = H.levels, tF = mk(F, 0.4), tC = mk(C, small ? 0.7 : 0.5), dir = new Vector3(0, -1, 0);
  const m = quad.material = new ShaderMaterial({ glslVersion: GLSL3, depthTest: false, depthWrite: false, blending: NoBlending,
    uniforms: { ...H.uniforms, uBox: { value: new Vector4() }, uSize: { value: new Vector2() }, uL: { value: new Vector3() }, uReach: { value: 1 }, uFirst: { value: 1 } },
    vertexShader: `out vec2 vP; uniform vec4 uBox; uniform vec2 uSize; void main() { vP = uBox.xy + (position.xy * 0.5 + 0.5) * uSize; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */`precision highp float; precision highp int; in vec2 vP; out vec4 o; uniform vec3 uL; uniform float uReach, uFirst; ${LAND_GLSL}
      float hh(vec2 p) { float w = smoothstep(20.0, 600.0, insetOf(uBC, uSC, p)); return w >= 1.0 ? hTex(uHC, uBC, p) : w <= 0.0 ? hTex(uHF, uBF, p) : mix(hTex(uHF, uBF, p), hTex(uHC, uBC, p), w); }
      void main() {
        float h = hh(vP) + uFirst * 0.12, lit = 1.0, t = uFirst; float run = length(uL.xz), rise = uL.y / max(run, 1e-3); vec2 d = uL.xz / max(run, 1e-3);
        for (int i = 0; i < 80; i++) {
          float y = h + rise * t; if (y > 3150.0 || t > uReach) break;
          lit = min(lit, (y - hh(vP + d * t)) / (t * 0.022 + 2.0) * 0.5 + 0.5); if (lit <= 0.0) break;   // the penumbra widens with the way to the ridge
          t *= 1.085; t += uFirst * 0.25;
        }
        o = vec4(vec3(clamp(lit, 0.0, 1.0)), 1.0);
      }` });
  function bake(L) {
    dir.copy(L); m.uniforms.uL.value.copy(L); const pt = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    for (const [l, t, first, reach] of [[F, tF, 60, 26000], [C, tC, 14, 16000]]) { m.uniforms.uBox.value.copy(l.box); m.uniforms.uSize.value.copy(l.size); m.uniforms.uFirst.value = first; m.uniforms.uReach.value = reach; renderer.setRenderTarget(t); renderer.render(sc, cam); }
    renderer.setRenderTarget(pt); renderer.shadowMap.autoUpdate = au;
  }
  return { uniforms: { uShF: { value: tF.texture }, uShC: { value: tC.texture } }, turn(L) { if (L.angleTo(dir) > 0.026) { bake(L); return true; } return false; } };
}
