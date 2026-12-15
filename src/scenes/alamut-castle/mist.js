// Thin mist low in the valley: a few stacked horizontal sheets of soft drifting noise over the valley floor and the
// side valleys, each faint (so where one meets a slope the edge is lost), thinning toward the camera and upward.
import { Mesh, PlaneGeometry, ShaderMaterial, Color, DoubleSide } from 'three';

export function makeMist(scene, U, r) {
  const uCol = { value: new Color(1, 1, 1) }, uK = { value: 1 };
  const mat = new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, fog: false,
    uniforms: { uTime: U.time, uCol, uK },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uTime, uK; uniform vec3 uCol; varying vec3 vW;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * n(p); p *= 2.03; a *= 0.5; } return s; }
      void main(){
        vec2 p = vW.xz * 0.0024 + vec2(uTime * 0.004, uTime * 0.002);
        float m = smoothstep(0.42, 0.78, fb(p + fb(p * 1.7 + 3.0)));
        // the banks lie along the valley floor (far from the camera), not in front of the rock
        float d = length(vW.xz - cameraPosition.xz);
        m *= smoothstep(350.0, 900.0, d) * (1.0 - smoothstep(5000.0, 9000.0, d));
        gl_FragColor = vec4(uCol, m * 0.16 * uK);
      }`,
  });
  const sheets = [];
  for (const [y, k] of [[22, 1], [34, 0.8], [48, 0.6], [66, 0.4]]) {
    const g = new PlaneGeometry(9000, 9000, 1, 1); g.rotateX(-Math.PI / 2);
    const m = new Mesh(g, mat); m.position.set(0, y + r() * 4, -2500); m.renderOrder = 1; m.frustumCulled = false; scene.add(m); sheets.push(m);
  }
  return {
    update() {},
    applyColors(night) { uCol.value.setRGB(0.93, 0.95, 1.0).lerp(new Color(0.28, 0.32, 0.42), night); uK.value = 1 - 0.4 * night; },
  };
}
