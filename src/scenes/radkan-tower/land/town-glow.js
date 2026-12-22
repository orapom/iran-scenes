// The glow of far towns low over the south-eastern horizon at night: Mashhad 74 km away toward 136 degrees, Chenaran 17 km toward 151, and
// a trace of Quchan in the north-west (photos c50, c36, a06).
import { Mesh, BufferGeometry, Float32BufferAttribute, ShaderMaterial, AdditiveBlending, DoubleSide } from 'three';

export const meta = {
  id: 'radkan-tower/town-glow', name: { fa: 'روشنایی شهرهای دور', en: 'Glow of far towns' }, kind: 'sky', place: 'radkan-tower', made: 'code',
  sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photos c50, c36, a06'],
};
export function build() {
  const P = [], N = 120, I = []; for (let i = 0; i <= N; i++) { const a = i / N * 2 * Math.PI; for (const y of [-40, 300]) P.push(Math.sin(a) * 900, y, -Math.cos(a) * 900); if (i < N) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I);
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, fog: false, toneMapped: false, uniforms: { k: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = vec4(p.xy, p.w * 0.9999995, p.w); }',
    fragmentShader: `uniform float k; varying vec3 d; float g(float az, float w, float h, float e, float a){ float x = abs(mod(a - az + 540.0, 360.0) - 180.0) / w; return exp(-x * x) * exp(-max(e, 0.0) / h); }
      void main(){ float a = degrees(atan(d.x, -d.z)), e = degrees(atan(d.y, length(d.xz))); vec3 c = vec3(0.30, 0.175, 0.075) * g(136.0, 17.0, 4.2, e, a) + vec3(0.17, 0.115, 0.06) * g(151.0, 7.0, 2.2, e, a) + vec3(0.05, 0.034, 0.02) * g(311.0, 12.0, 2.5, e, a); c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5) - 0.5) / 255.0; gl_FragColor = vec4(max(c * k, 0.0), 1.0); }` });
  const o = new Mesh(g, m); o.name = 'town glow'; o.renderOrder = -8; o.frustumCulled = false; o.userData.lamps = (on, night) => { m.uniforms.k.value = night * night; o.visible = night > 0.05; }; return o;
}
