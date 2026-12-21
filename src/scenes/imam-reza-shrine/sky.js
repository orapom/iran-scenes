// The sky over the shrine, drawn by the scene in front of the shared one. By day a clear Mashhad sky sampled from the
// day photos (c2, itto day): a deep clean blue overhead (#5d8fd0), paler and a little milky toward the horizon
// (#a9c9ee), with a few soft real-looking clouds: thin cirrus streaks high up and two or three small flat-based
// cumulus far off over the roofs; the sun is the engine's disc, with only a tight glare, no haze blob. By night the
// sky over a lit city, as the night photos show it (itto night, c5): almost black overhead, dark blue-black lower,
// with the warm glow of the floodlit shrine on the haze just above the roofs, and only a few of the brightest stars
// (the city's light hides the rest; the shared star field and Milky Way stay behind this sphere).
//
// The sphere (radius 780) sits inside the shared star sphere (800) and outside the sun and moon (700), so it hides the
// shared stars and gradient but not the sun, the moon or the drifting clouds.
import { Mesh, SphereGeometry, ShaderMaterial, BackSide, Color, BufferGeometry, Float32BufferAttribute, Points } from 'three';
import { Group, Vector3 } from 'three';
import { rng } from '../../tex.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-reza-shrine/sky', name: { fa: 'آسمان مشهد', en: 'Sky over the shrine' },
  kind: 'sky', place: 'imam-reza-shrine', made: 'code',
  sources: ['reference photos c2, c5, itto day, itto night (SOURCES.md)'],
};

export function shrineSky(sunDir, glowDir, noiseTex) {
  const mat = new ShaderMaterial({
    side: BackSide, depthWrite: true, fog: false, toneMapped: false,
    uniforms: {
      tN: { value: noiseTex }, uNight: { value: 0 }, uSun: { value: sunDir.clone() }, uGlow: { value: glowDir.clone() }, uT: { value: 0 },
      uZen: { value: new Color('#5288d0') }, uHor: { value: new Color('#b2cdec') },
      uNZen: { value: new Color('#03061a') }, uNHor: { value: new Color('#0f1d3c') }, uCity: { value: new Color('#b0681e') },
    },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p; }',
    fragmentShader: `uniform sampler2D tN; uniform float uNight, uT; uniform vec3 uSun, uGlow, uZen, uHor, uNZen, uNHor, uCity; varying vec3 vD;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ vec4 a = texture2D(tN, p * 0.06); vec4 b = texture2D(tN, p * 0.017 + 0.37); return a.r * 0.45 + b.g * 0.3 + a.b * 0.15 + b.a * 0.1; }
      void main(){
        vec3 d = normalize(vD); float y = max(d.y, 0.0);
        // day: zenith to horizon, the last few degrees milky; brighter toward the sun's side
        float t = pow(1.0 - y, 3.2);
        vec3 day = mix(uZen, uHor, t);
        day = mix(day, vec3(0.86, 0.9, 0.95), pow(1.0 - y, 14.0) * 0.55);
        float s = max(dot(d, uSun), 0.0);
        day += vec3(1.0, 0.96, 0.88) * (pow(s, 20000.0) * 0.35 + pow(s, 1500.0) * 0.08 + pow(s, 60.0) * 0.025);
        // clouds on a plane high overhead: stretched cirrus wisps, and low flat-based cumulus near the horizon
        vec2 q = d.xz / max(d.y, 0.06);
        float ci = fbm(vec2(q.x * 0.9 + q.y * 0.35, q.y * 3.2) * 0.7 + vec2(uT * 0.004, 0.0));
        ci = smoothstep(0.58, 0.82, ci) * smoothstep(0.08, 0.3, y) * 0.5;
        float cu = 0.0;
        if (y < 0.2) { cu = fbm(q * 1.6 + vec2(3.0 + uT * 0.006, 1.0)) * smoothstep(0.02, 0.06, y) * (1.0 - smoothstep(0.08, 0.2, y)); cu = smoothstep(0.55, 0.75, cu); }
        vec3 cloudCol = mix(vec3(0.97, 0.98, 1.0), vec3(0.8, 0.84, 0.92), smoothstep(0.55, 0.8, ci * 2.0 + cu * 0.3));
        day = mix(day, cloudCol, max(ci, cu * 0.85));
        // night: black overhead, dark blue lower, the shrine's floodlight glow on the haze above the roofs
        // deep navy overhead (not black: the city's light), lighter blue lower down, the warm orange glow of the city
        // and the floodlit shrine on the haze rising some 25 degrees over the roofs, strongest over the shrine
        vec3 nt = mix(uNZen, uNHor, pow(1.0 - y, 2.6));
        float g = max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(uGlow.x, 0.0, uGlow.z))), 0.0);
        nt += uCity * (pow(1.0 - y, 7.0) * 0.55 + pow(1.0 - y, 22.0) * 0.5) * (0.45 + 0.55 * pow(g, 3.0));
        nt += vec3(0.16, 0.11, 0.06) * pow(g, 24.0) * pow(1.0 - y, 3.0) * 0.6;
        nt *= 0.9 + 0.2 * n(q * 0.8);   // faint uneven haze
        vec3 c = mix(day, nt, uNight);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(new SphereGeometry(780, 64, 32), mat);
  mesh.renderOrder = -9.5; mesh.frustumCulled = false;

  // a few bright stars, as many as a lit city lets through
  const r = rng(77), pos = [], mag = [];
  for (let i = 0; i < 260; i++) {
    const z = r() * 0.95 + 0.05, a = r() * Math.PI * 2, s = Math.sqrt(1 - z * z);
    pos.push(s * Math.cos(a) * 760, z * 760, s * Math.sin(a) * 760); mag.push(Math.pow(r(), 2.5));
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('mag', new Float32BufferAttribute(mag, 1));
  const smat = new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { uNight: { value: 0 }, uPx: { value: 1 }, uT: { value: 0 } },
    vertexShader: `attribute float mag; uniform float uPx, uT; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        float hgt = normalize(position).y;
        vA = (0.35 + 0.65 * mag) * smoothstep(0.12, 0.4, hgt) * (0.85 + 0.15 * sin(uT * 3.0 + position.x));
        gl_PointSize = (1.4 + 1.8 * mag) * uPx; }`,
    fragmentShader: `uniform float uNight; varying float vA;
      void main(){ vec2 c = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.1, length(c)); gl_FragColor = vec4(vec3(0.95, 0.96, 1.0), a * vA * uNight); }`,
  });
  const stars = new Points(g, smat); stars.frustumCulled = false; stars.renderOrder = -9.4;

  return {
    meshes: [mesh, stars],
    setSun(d) { mat.uniforms.uSun.value.copy(d); },
    update(t, camera, night, px) {
      mesh.position.copy(camera.position); stars.position.copy(camera.position);
      mat.uniforms.uT.value = t; mat.uniforms.uNight.value = night;
      smat.uniforms.uNight.value = night; smat.uniforms.uPx.value = px; smat.uniforms.uT.value = t;
    },
  };
}

// the part: the sphere and its few stars, following the camera; setSun(dir) moves the sun's glow
export function build(ctx) {
  const { U, sunDir } = shared(ctx);
  const SKY = shrineSky(sunDir, new Vector3(0, 0, -1), U.noise);
  const G = new Group(); G.name = meta.id; for (const m of SKY.meshes) G.add(m);
  G.userData.setSun = (d) => SKY.setSun(d);
  G.userData.update = (t, dt, camera) => SKY.update(t, camera, U.uNight.value, ctx.renderer.getPixelRatio());
  return G;
}
