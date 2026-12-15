// The leaves are cut out with alpha-to-coverage, which also leaves their (partial) alpha in the drawing buffer. The
// canvas is shown as opaque, but on some GPUs the page compositor still blends those pixels with the page behind,
// so the crowns turned pale and speckled and the near foliage grainy (worst at device pixel ratio 1). One last
// full-screen triangle sets the buffer's alpha to 1 everywhere and leaves the colour untouched.
import { BufferGeometry, Float32BufferAttribute, Mesh, RawShaderMaterial, CustomBlending, AddEquation, ZeroFactor, OneFactor, GLSL3 } from 'three';

export function opaqueAlpha() {
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const m = new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: 'in vec3 position; void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'precision lowp float; out vec4 o; void main() { o = vec4(0.0, 0.0, 0.0, 1.0); }',
    transparent: true, depthTest: false, depthWrite: false,
    blending: CustomBlending, blendEquation: AddEquation, blendSrc: ZeroFactor, blendDst: OneFactor,
    blendEquationAlpha: AddEquation, blendSrcAlpha: OneFactor, blendDstAlpha: ZeroFactor,
  });
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 1e9;
  return mesh;
}
