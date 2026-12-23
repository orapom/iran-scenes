// The lamps themselves as seen by night: a bright small heart and a soft halo that keeps its size near and never shrinks under two pixels far off.
import { AdditiveBlending, BufferGeometry, Color, Float32BufferAttribute, Points, ShaderMaterial } from 'three';
const c = new Color();
export function glows(lamps, { size = 0.5 } = {}) {
  const g = new BufferGeometry(), P = [], C = [], S = []; for (const l of lamps) { if (l.glow === 0) continue; c.set(l.colour || '#ffb469'); P.push(l.x, l.y, l.z); C.push(c.r, c.g, c.b); S.push((l.glow ?? 1) * size, l.flicker || 0); }
  g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setAttribute('aS', new Float32BufferAttribute(S, 2));
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uOn: { value: 0 }, uT: { value: 0 }, uH: { value: 800 } },
    vertexShader: `attribute vec2 aS; attribute vec3 color; uniform float uH, uT, uOn; varying vec3 vC; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); p.xyz *= 1.0 - min(0.25 / max(0.3, length(p.xyz)), 0.4); gl_Position = projectionMatrix * p; float s = aS.x * 2.0 * uH * projectionMatrix[1][1] * 0.5 / max(0.1, -p.z), k = 1.0 - aS.y * 0.22 * (0.5 + 0.5 * sin(uT * 11.0 + position.x * 9.0) * sin(uT * 6.3 + position.z * 7.0)); gl_PointSize = clamp(s, 3.0, 420.0); vC = color * k * uOn * min(1.0, 0.25 + s / 3.0 * 0.75); }`,
    fragmentShader: `varying vec3 vC; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; float h = pow(1.0 - r, 3.0) * 0.38, k = smoothstep(0.2, 0.09, r); gl_FragColor = vec4(vC * h + mix(vC, vec3(1.0), 0.72) * k, 1.0);\n#include <colorspace_fragment>\n}` });
  const o = new Points(g, m); o.name = 'lamp-glows'; o.frustumCulled = false; o.userData.noCollide = true; o.renderOrder = 5; o.raycast = () => {}; o.onBeforeRender = (r) => { m.uniforms.uH.value = r.domElement.height; }; return o;
}
