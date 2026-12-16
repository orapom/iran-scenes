// A little ground mist on winter nights: thin, soft banks lying in the hollows of the field and along the konar
// band, drifting slowly with the valley air. Each bank is a camera-facing sheet of soft noise, faded at its edges and
// near the ground line so it never shows a hard border; invisible by day.
import { Mesh, PlaneGeometry, ShaderMaterial, Group, Color, CanvasTexture, LinearFilter, Float32BufferAttribute } from 'three';
import { rng } from '../../tex.js';
import { U } from './shade.js';

function mistTexture() {
  const W = 256, H = 64, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(515);
  g.clearRect(0, 0, W, H);
  for (let k = 0; k < 90; k++) {
    const x = r() * W, y = H * (0.35 + r() * 0.4), rad = 10 + r() * 26;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(255,255,255,${0.10 + r() * 0.12})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const t = new CanvasTexture(c); t.minFilter = LinearFilter; return t;
}

export function groundMist(L) {
  const group = new Group(), tex = mistTexture(), r = rng(616);
  const mat = new ShaderMaterial({
    uniforms: { map: { value: tex }, uNight: U.uNight, uTime: U.uTime, uCol: { value: new Color('#7d8eac') } },
    transparent: true, depthWrite: false,
    vertexShader: /* glsl */`
      attribute float aSeed; varying vec2 vUv; varying float vSeed;
      void main() { vUv = uv; vSeed = aSeed; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform sampler2D map; uniform float uNight, uTime; uniform vec3 uCol; varying vec2 vUv; varying float vSeed;
      void main() {
        vec2 uv = vec2(vUv.x + uTime * 0.004 * (0.5 + vSeed), vUv.y);
        float a = texture2D(map, uv).a * texture2D(map, uv * vec2(0.6, 1.0) + 0.37).a * 4.0;
        a *= smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x) * smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.5, vUv.y);
        gl_FragColor = vec4(uCol, clamp(a, 0.0, 1.0) * (0.16 + 0.34 * fract(vSeed * 7.3)) * uNight);
        #include <colorspace_fragment>
      }`,
  });
  for (let k = 0; k < 10; k++) {
    const az = (-45 + 90 * r()) * Math.PI / 180, d = 7 + Math.pow(r(), 1.3) * 50, w = 8 + d * 0.35 + r() * 10;
    const geo = new PlaneGeometry(w, 0.7 + d * 0.012);
    geo.setAttribute('aSeed', new Float32BufferAttribute(new Float32Array(4).fill(r()), 1));
    const m = new Mesh(geo, mat);
    const x = Math.sin(az) * d, z = -Math.cos(az) * d;
    m.position.set(x, L.height(x, z) + 0.15 + geo.parameters.height * 0.35, z); m.lookAt(0, m.position.y, 0);
    m.renderOrder = 5; group.add(m);
  }
  return group;
}
