// The small lights of the night (window glow, the lamps' hot points with their halos) and the chimney smoke.
import { Points, BufferGeometry, Float32BufferAttribute, ShaderMaterial, AdditiveBlending, Color } from 'three';

export function nightLights(env, glowTex, r) {
  const U = { uNight: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 } }, pts = (g, m, o) => { const p = new Points(g, m); p.renderOrder = o; p.frustumCulled = false; return p; };
  const geo = (pos, seed, n = 1) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aSeed', new Float32BufferAttribute(seed, n)); return g; };
  const add = { transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false };
  const glow = new ShaderMaterial({ ...add, uniforms: { ...U, uTex: { value: glowTex }, uCol: { value: new Color('#ffb768') } },
    vertexShader: `attribute float aSeed; uniform float uPx; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        vA = (0.6 + 0.4 * fract(aSeed * 17.31)) * clamp(1.0 - (-mv.z - 250.0) / 700.0, 0.25, 1.0) * smoothstep(8.0, 60.0, -mv.z); gl_PointSize = uPx * 900.0 / -mv.z * 3.2; }`,
    fragmentShader: `uniform sampler2D uTex; uniform float uNight; uniform vec3 uCol; varying float vA; void main(){ float a = texture2D(uTex, gl_PointCoord).a * vA * uNight * 0.5; gl_FragColor = vec4(uCol * a, a); }` });
  const lp = [], ls = []; for (let i = 0; i < env.lights.length; i += 4) { lp.push(env.lights[i], env.lights[i + 1], env.lights[i + 2]); ls.push(env.lights[i + 3]); }
  // the lamps: a hot point and a soft halo, in metres, orange in the lanes, white in the bazaar, green on the shrine
  const lamp = new ShaderMaterial({ ...add, uniforms: U,
    vertexShader: `attribute float aSeed; attribute vec3 aCol; uniform float uPx; varying float vA; varying vec3 vC;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vA = (0.75 + 0.25 * fract(aSeed * 31.7)); vC = aCol; gl_PointSize = min(max(7.0 * uPx, uPx * 900.0 / -mv.z * 9.0), 260.0 * uPx); }`,
    fragmentShader: `uniform float uNight; varying float vA; varying vec3 vC;
      void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; float core = exp(-d * d * 90.0), halo = exp(-d * 5.5) * (1.0 - d);
        gl_FragColor = vec4((mix(vec3(1.0), vC, 0.35) * core * 1.6 + vC * halo * 0.5) * vA * uNight, 1.0); }` });
  const seen = env.lampList.filter((l) => l[4] !== 2 && !l[5]), lg = geo(seen.flatMap((l) => [l[0], l[1], l[2]]), seen.map(() => r()));
  lg.setAttribute('aCol', new Float32BufferAttribute(seen.flatMap((l) => l[4] === 1 ? [0.8, 0.88, 1.0] : [1, 0.5, 0.16]), 3));
  // slow wisps of smoke that rise, swell and thin out
  const src = env.smokes.filter(() => r() < 0.6).slice(0, 40), sp = [], ss = []; for (const v of src) { const s0 = r(); for (let k = 0; k < 7; k++) { sp.push(v.x, v.y, v.z); ss.push(s0, k / 7); } }
  const smoke = new ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uTex: { value: glowTex }, uTime: U.uTime, uPx: U.uPx, uCol: { value: new Color(0xdedbd3) }, uOp: { value: 0.3 } },
    vertexShader: `attribute vec2 aSeed; uniform float uTime, uPx; varying float vA;
      void main(){ float ph = fract(aSeed.y + uTime * (0.045 + aSeed.x * 0.03));
        vec3 p = position + vec3(ph * ph * 7.0 + sin(uTime * 0.4 + aSeed.x * 20.0 + ph * 4.0) * 0.6, ph * 9.0, ph * 1.5); vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        vA = smoothstep(0.0, 0.12, ph) * (1.0 - ph) * (1.0 - ph); gl_PointSize = uPx * 900.0 / -mv.z * (1.6 + ph * 5.0); }`,
    fragmentShader: `uniform sampler2D uTex; uniform vec3 uCol; uniform float uOp; varying float vA; void main(){ gl_FragColor = vec4(uCol, texture2D(uTex, gl_PointCoord).a * vA * uOp);
      #include <colorspace_fragment>
      }` });
  return { objects: [pts(geo(lp, ls), glow, 3), pts(lg, lamp, 3), pts(geo(sp, ss, 2), smoke, 2)], U, smoke };
}
