// The night sky by date: the real bright stars and planets where they stand, a random field of faint stars (thickest
// along the galactic plane), and the Milky Way's glow with its dust lanes, all on one sphere in equatorial coordinates
// that turns with the sidereal time. How many show follows the darkness: twilight shows only the brightest, a full
// moon washes the Milky Way out, a dark night shows everything to magnitude ~6.3.
//
//   const st = makeStars(scene, rng);   st.update({ matrix, lim, vis, time, px, planets })   (matrix: equatorial → scene)
import { BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial, Mesh, SphereGeometry, BackSide, AdditiveBlending, Group, Matrix3 } from 'three';
import { BRIGHT } from './catalog.js';

const R = 800;
// galactic ← equatorial (J2000)
const T = [-0.0548755604, -0.8734370902, -0.4838350155, 0.4941094279, -0.4448296300, 0.7469822445, -0.8676661490, -0.1980763734, 0.4559837762];
const eq = (raDeg, decDeg) => { const a = raDeg * Math.PI / 180, d = decDeg * Math.PI / 180; return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)]; };
const galToEq = (l, b) => { const g = [Math.cos(b) * Math.cos(l), Math.cos(b) * Math.sin(l), Math.sin(b)]; return [T[0] * g[0] + T[3] * g[1] + T[6] * g[2], T[1] * g[0] + T[4] * g[1] + T[7] * g[2], T[2] * g[0] + T[5] * g[1] + T[8] * g[2]]; };
function bvRGB(bv) {   // star colour from B-V, gently saturated as the eye sees it
  const K = [[-0.3, 0.66, 0.75, 1], [0, 0.84, 0.9, 1], [0.4, 1, 0.98, 0.95], [0.8, 1, 0.91, 0.78], [1.2, 1, 0.83, 0.64], [1.7, 1, 0.74, 0.5]];
  if (bv <= K[0][0]) return K[0].slice(1);
  for (let i = 1; i < K.length; i++) if (bv <= K[i][0]) { const a = K[i - 1], b = K[i], k = (bv - a[0]) / (b[0] - a[0]); return [1, 2, 3].map((j) => a[j] + (b[j] - a[j]) * k); }
  return K[K.length - 1].slice(1);
}
const PLANET_BV = { mercury: 0.9, venus: 0.75, mars: 1.4, jupiter: 0.85, saturn: 1.05 };

export function makeStars(scene, rng) {
  const r = rng(77), group = new Group(); group.matrixAutoUpdate = false;
  const pos = [], tint = [], mag = [], seed = [];
  const add = (v, m, bv) => { pos.push(v[0] * R, v[1] * R, v[2] * R); tint.push(...bvRGB(bv)); mag.push(m); seed.push(r()); };
  // the five planets first (their places change with the date: update() rewrites them)
  for (let i = 0; i < 5; i++) add([0, 0, 1], 9, 0.8);
  for (const s of BRIGHT) add(eq(s[1] * 15, s[2]), s[3], s[4]);
  // field stars, magnitude 3.3-7.3: counts grow ~3x per magnitude; a third of the faint ones crowd toward the galactic plane
  const bvr = () => { const x = r(); return x < 0.15 ? -0.1 + r() * 0.2 : x < 0.55 ? 0.3 + r() * 0.5 : 0.8 + r() * 0.8; };
  for (let i = 0; i < 22000; i++) {
    const m = 3.3 + 4.0 * Math.pow(r(), 0.42);
    let v;
    if (r() < 0.12 + (m - 3.3) * 0.06) { const l = r() * Math.PI * 2, b = ((r() + r() + r() - 1.5) * 0.18) * (1 + 0.8 * Math.exp(-l * l)); v = galToEq(l, b); }
    else { const z = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - z * z); v = [s * Math.cos(a), s * Math.sin(a), z]; }
    add(v, m, bvr());
  }
  // the faint stars a camera catches under a dark desert or mountain sky (7.3-9.3; ~3x more per magnitude): only a dark
  // site's photo-like field (darkness.js `dense`) reaches them; half crowd toward the galactic plane
  for (let i = 0; i < 60000; i++) {
    const m = 7.3 + 2.0 * Math.pow(r(), 0.5);
    let v;
    if (r() < 0.5) { const l = r() * Math.PI * 2, b = ((r() + r() + r() - 1.5) * 0.16) * (1 + 0.9 * Math.exp(-l * l)); v = galToEq(l, b); }
    else { const z = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - z * z); v = [s * Math.cos(a), s * Math.sin(a), z]; }
    add(v, m, bvr());
  }
  // the unresolved crowd of the Milky Way: tiny, faint, many, toward the bulge
  for (let i = 0; i < 9000; i++) {
    const l = (r() * 2 - 1) * Math.PI, core = Math.exp(-l * l * 0.9), b = (r() + r() + r() + r() - 2) * 0.87 * (0.05 + 0.07 * core);
    add(galToEq(l, b), 6.0 + r() * 1.2, 0.4 + r() * 0.8);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('tint', new Float32BufferAttribute(tint, 3));
  g.setAttribute('mag', new Float32BufferAttribute(mag, 1));
  g.setAttribute('seed', new Float32BufferAttribute(seed, 1));
  const U = { time: { value: 0 }, lim: { value: 6.3 }, vis: { value: 0 }, px: { value: 1 }, boost: { value: 0 } };
  const starMat = new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: AdditiveBlending, uniforms: U,
    vertexShader: `attribute vec3 tint; attribute float mag, seed; uniform float time, px, lim, vis, boost; varying vec3 vC; varying float vA, vS;
      void main(){
        vec4 wp = modelMatrix * vec4(position, 1.0); vec3 d = normalize(wp.xyz - cameraPosition);
        vec4 mv = viewMatrix * wp; gl_Position = projectionMatrix * mv; gl_Position.z = gl_Position.w * 0.99995;
        float h = d.y, air = 1.0 / max(0.06, h + 0.025);                // airmass: stars dim and redden low down
        float m = mag + 0.22 * (air - 1.0);
        float twk = 1.0 + (0.12 + 0.4 * (1.0 - smoothstep(0.0, 0.5, h))) * sin(time * (2.0 + seed * 9.0) + seed * 40.0) * step(m, 3.5);
        float b = pow(10.0, -0.4 * (m - lim));                          // brightness against the faintest visible
        float a = (1.0 - smoothstep(lim - 0.4, lim + 0.9, m)) * clamp(0.42 + 0.3 * (lim - m), 0.42, 1.0) * vis * smoothstep(-0.01, 0.06, h) * twk;
        vC = mix(tint, vec3(1.0, 0.82, 0.6), clamp((air - 2.0) / 8.0, 0.0, 0.6)); vA = a * (1.0 + 0.6 * boost);
        gl_PointSize = px * clamp(1.15 + 1.05 * log(max(b, 1e-4)) / 2.3, 1.0, 6.5) * (1.0 + 0.55 * boost);   // boost: a denser, bolder star field (keep, dark sites)
        vS = gl_PointSize;
        if (a < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }`,
    // a point a few pixels wide is sampled at its pixel centres, off its peak: its profile is flattened so the faint
    // stars (2-3 device pixels) keep their light instead of fading to a quarter of it
    fragmentShader: `varying vec3 vC; varying float vA, vS;
      void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float d = dot(q, q); if (d > 1.0) discard;
        float sh = mix(0.9, 4.0, smoothstep(2.5, 6.0, vS));
        float k = exp(-d * sh) + 0.25 * exp(-d * 1.2); gl_FragColor = vec4(vC * vA * k * 1.15, 1.0); }`,
  });
  const stars = new Points(g, starMat); stars.frustumCulled = false; stars.renderOrder = -9.6;

  const MU = { vis: { value: 0 }, G: { value: new Matrix3().set(...T) } };
  const mwMat = new ShaderMaterial({
    side: BackSide, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: AdditiveBlending, uniforms: MU,
    vertexShader: `varying vec3 vEq; varying float vH;
      void main(){ vEq = normalize(position); vec4 wp = modelMatrix * vec4(position, 1.0); vH = normalize(wp.xyz - cameraPosition).y;
        vec4 p = projectionMatrix * viewMatrix * wp; p.z = p.w * 0.99996; gl_Position = p; }`,
    fragmentShader: `uniform float vis; uniform mat3 G; varying vec3 vEq; varying float vH;
      float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float fb(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 3; i++) { s += a * vn(p); p *= 2.03; a *= 0.5; } return s / 0.875; }
      void main(){
        if (vis < 0.003 || vH < -0.02) discard;
        vec3 g = G * normalize(vEq);                       // galactic: x to the centre, z to the galactic pole
        float l = atan(g.y, g.x), b = asin(clamp(g.z, -1.0, 1.0));
        float core = exp(-l * l / 0.3);                    // the bulge in Sagittarius and Scorpius
        float cyg = exp(-pow((l - 1.35) / 0.45, 2.0)), car = exp(-pow((l + 1.25) / 0.4, 2.0));
        float w = 0.075 + 0.11 * core;
        float band = exp(-b * b / (w * w)) + 0.35 * exp(-b * b / (w * w * 6.0));
        if (band < 0.012) discard;
        float lum = (0.32 + 0.9 * core + 0.4 * cyg + 0.3 * car) * (0.75 + 0.25 * cos(l));
        float cl = fb(vEq * 9.0);
        // the Great Rift: a thin, ragged dark lane along the band from Cygnus to Sagittarius, and mottled dust all along
        float lane = exp(-pow((b - 0.01 - 0.012 * (cl - 0.5)) / (0.012 + 0.01 * core), 2.0)) * smoothstep(-0.7, -0.2, l) * (1.0 - smoothstep(1.3, 1.9, l));
        float rift = lane * (0.5 + 0.5 * smoothstep(0.35, 0.6, fb(vEq * 22.0 + 3.0)));
        float mott = smoothstep(0.45, 0.75, 1.0 - cl);
        float v = band * lum * (0.5 + 0.7 * cl) * (1.0 - 0.45 * rift) * (1.0 - 0.2 * mott);
        v *= smoothstep(-0.01, 0.3, vH);
        vec3 c = mix(vec3(0.6, 0.66, 0.8), vec3(0.88, 0.82, 0.72), core) * v * 0.14 * vis;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const mw = new Mesh(new SphereGeometry(R + 20, 64, 32), mwMat); mw.frustumCulled = false; mw.renderOrder = -9.7;
  group.add(mw, stars); scene.add(group);
  const pa = g.attributes.position, ma = g.attributes.mag, ta = g.attributes.tint;

  return {
    group,
    setPlanets(list) {   // [{ name, ra, dec, mag }] from astro.planets()
      list.forEach((p, i) => { const v = eq(p.ra, p.dec); pa.setXYZ(i, v[0] * R, v[1] * R, v[2] * R); ma.setX(i, p.mag); ta.setXYZ(i, ...bvRGB(PLANET_BV[p.name])); });
      pa.needsUpdate = ma.needsUpdate = ta.needsUpdate = true;
    },
    // m: Matrix4 equatorial → scene (rotation), at the camera; lim: faintest magnitude seen; vis: 0..1; mwVis: the Milky Way
    update({ matrix, camera, lim, vis, mwVis, time, px, boost = 0 }) {
      group.matrix.copy(matrix).setPosition(camera.position); group.matrixWorldNeedsUpdate = true;
      U.time.value = time; U.lim.value = lim; U.vis.value = vis; U.px.value = px; U.boost.value = boost; MU.vis.value = mwVis * (1 + 1.4 * boost);
      stars.visible = vis > 0.003; mw.visible = mwVis > 0.003;
    },
  };
}
