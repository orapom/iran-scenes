// The sky over the river as in most photos of the bridge: a broken layer of soft grey-white cloud, thicker away from
// the sun, thinning to haze at the horizon, drifting slowly. A dome cap that follows the camera; by night a few dim
// moonlit wisps. The engine's own sprite clouds still drift in front of it.
import { Mesh, SphereGeometry, ShaderMaterial, BackSide, Color, Vector3 } from 'three';

export function cloudLayer(noiseTex, sunDir) {
  const mat = new ShaderMaterial({
    side: BackSide, transparent: true, depthWrite: false, fog: false,
    uniforms: { tNoise: { value: noiseTex }, uTime: { value: 0 }, uNight: { value: 0 }, uSun: { value: sunDir.clone() }, uLit: { value: new Color() }, uShade: { value: new Color() }, uHaze: { value: new Color() } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: /* glsl */`
      uniform sampler2D tNoise; uniform float uTime, uNight; uniform vec3 uSun, uLit, uShade, uHaze; varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        if (d.y < 0.0) discard;
        vec2 q = d.xz / (d.y + 0.12) * 0.22 + vec2(uTime * 0.0015, uTime * 0.0006);
        float f = texture2D(tNoise, q * 0.31).r * 0.55 + texture2D(tNoise, q * 0.93 + 0.3).g * 0.3 + texture2D(tNoise, q * 2.7 + 0.6).b * 0.15;
        float sunA = acos(clamp(dot(d, uSun), -1.0, 1.0));
        float cover = mix(0.5, 0.56, smoothstep(0.5, 0.05, sunA));          // thinner round the sun so it shows
        float a = smoothstep(cover, cover + 0.2, f);
        float thick = smoothstep(cover + 0.05, cover + 0.35, f);
        vec3 c = mix(uLit, uShade, thick * 0.75);
        c += uLit * 0.35 * pow(max(0.0, 1.0 - sunA / 0.9), 3.0) * (1.0 - thick) * (1.0 - uNight);   // silver edges near the sun
        float hor = smoothstep(0.0, 0.2, d.y);
        c = mix(uHaze, c, hor);
        a *= mix(0.25, 0.92, hor) * mix(1.0, 0.35, uNight);
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(new SphereGeometry(850, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat);
  mesh.renderOrder = -8; mesh.frustumCulled = false;
  const L = { dayLit: new Color('#f4f1ea'), dayShade: new Color('#9da3ab'), nightLit: new Color('#3a4560'), nightShade: new Color('#151b28') };
  return {
    mesh,
    update(t, cam) { mat.uniforms.uTime.value = t; mesh.position.copy(cam.position); },
    colors(night, haze) {
      const u = mat.uniforms; u.uNight.value = night; u.uHaze.value.copy(haze);
      u.uLit.value.copy(L.dayLit).lerp(L.nightLit, night); u.uShade.value.copy(L.dayShade).lerp(L.nightShade, night);
    },
  };
}
