// The massif's finest relief, baked once on the graphics card: broken rock walls, runnels and blocks far smaller than
// the land grid can carry. A warped ridged noise is drawn as a height over the massif's ground plan, then turned into its
// slope (r, g: dh/dx, dh/dz) and how far a point stands out of its surroundings (a: ridge +, runnel -). The land's
// shader tilts its normals by it and lets the snow lie only where the ground is flat enough to hold it.
import { WebGLRenderTarget, HalfFloatType, RGBAFormat, LinearFilter, LinearMipmapLinearFilter, Scene, OrthographicCamera, Mesh, PlaneGeometry, ShaderMaterial, NoColorSpace, Vector4 } from 'three';

export const BOX = new Vector4(-660, -1160, 1320, 560); // x0, z0, width, depth of the baked ground

const VERT = 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const HEIGHT = /* glsl */`
  varying vec2 vU; uniform vec4 uBox;
  vec2 h2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return -1.0 + 2.0 * fract(sin(p) * 43758.5453); }
  float gn(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return 1.4 * mix(mix(dot(h2(i), f), dot(h2(i + vec2(1, 0)), f - vec2(1, 0)), u.x), mix(dot(h2(i + vec2(0, 1)), f - vec2(0, 1)), dot(h2(i + vec2(1, 1)), f - vec2(1, 1)), u.x), u.y); }
  void main() {
    vec2 p = uBox.xy + vU * uBox.zw;
    vec2 q = p + 9.0 * vec2(gn(p * 0.03), gn(p * 0.03 + 17.0)) + 3.0 * vec2(gn(p * 0.11 + 5.0), gn(p * 0.11 + 31.0));
    float h = 0.0, a = 6.5, w = 1.0; vec2 f = vec2(0.032, 0.025);
    for (int i = 0; i < 6; i++) {
      float v = 1.0 - abs(gn(q * f + float(i) * 13.7)); v *= v;
      h += v * a * w; w = min(1.0, v * 1.7); a *= 0.5; f *= 2.07;
      f.y = mix(f.y, f.x, 0.25);
    }
    gl_FragColor = vec4(h, 0.0, 0.0, 1.0);
  }`;
const SLOPE = /* glsl */`
  varying vec2 vU; uniform vec4 uBox; uniform sampler2D uH; uniform vec2 uPx;
  float H(vec2 d) { return texture2D(uH, vU + d * uPx).r; }
  void main() {
    vec2 m = uBox.zw * uPx;
    float c = H(vec2(0.0));
    vec2 s = vec2(H(vec2(1, 0)) - H(vec2(-1, 0)), H(vec2(0, 1)) - H(vec2(0, -1))) / (2.0 * m);
    float b = 0.0; for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854; b += H(vec2(cos(a), sin(a)) * 7.0); }
    gl_FragColor = vec4(s, c, c - b / 8.0);
  }`;

export function massifDetail(renderer, W = 2048, H = 1024) {
  const opt = { type: HalfFloatType, format: RGBAFormat, depthBuffer: false, colorSpace: NoColorSpace };
  const rtH = new WebGLRenderTarget(W, H, { ...opt, minFilter: LinearFilter, magFilter: LinearFilter });
  const rt = new WebGLRenderTarget(W, H, { ...opt, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, anisotropy: 8 });
  const scene = new Scene(), cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new PlaneGeometry(2, 2);
  const mk = (frag, uniforms) => new ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms: { uBox: { value: BOX }, ...uniforms }, depthTest: false, depthWrite: false, toneMapped: false });
  const a = mk(HEIGHT, {}), b = mk(SLOPE, { uH: { value: rtH.texture }, uPx: { value: [1 / W, 1 / H] } });
  const q = new Mesh(geo, a); q.frustumCulled = false; scene.add(q);
  const old = renderer.getRenderTarget();
  renderer.setRenderTarget(rtH); renderer.render(scene, cam);
  q.material = b; renderer.setRenderTarget(rt); renderer.render(scene, cam);
  renderer.setRenderTarget(old);
  rtH.dispose(); a.dispose(); b.dispose(); geo.dispose();
  return rt.texture;
}
