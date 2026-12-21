// The night sky shared by every scene: a dark-sky field of stars (thousands, of different brightness and slight
// colour, denser along the Milky Way), the Milky Way's faint glow, gentle twinkle, fading into the haze near the
// horizon, and now and then a shooting star. Nothing here shows by day.
//
//   const sky = nightSky(scene, rng);  // adds its meshes to the scene
//   sky.update(t, dt, night, camera);  // every frame
//   sky.setPixelRatio(px);
import {
  BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial, Mesh, Vector3, AdditiveBlending, SphereGeometry, BackSide, DoubleSide,
} from 'three';

const R = 800;   // radius of the star sphere (inside the sky dome, outside every scene)

// The Milky Way's plane: a great circle tilted across the sky, its brightest part (the core) to one side.
const MW_N = new Vector3(0.7, 0.6, 0.24).normalize();             // normal of the band's plane
const MW_C = new Vector3(-0.55, 0.22, -0.8).normalize().projectOnPlane(MW_N).normalize(); // toward the core

// Star colours by temperature, from cool orange to hot blue-white; most are near white.
const TINTS = [[1.0, 0.78, 0.55], [1.0, 0.88, 0.72], [1.0, 0.96, 0.9], [0.97, 0.98, 1.0], [0.85, 0.9, 1.0], [0.72, 0.8, 1.0]];
const TINT_W = [0.06, 0.14, 0.3, 0.28, 0.16, 0.06];

export function nightSky(scene, rng) {
  const r = rng(41);
  const pick = () => { let x = r(); for (let i = 0; i < TINT_W.length; i++) { x -= TINT_W[i]; if (x <= 0) return TINTS[i]; } return TINTS[2]; };
  const gauss = () => (r() + r() + r() + r() - 2) * 0.87;   // roughly normal, sd ≈ 1

  // ---------------------------------------------------------------- stars
  const pos = [], colr = [], mag = [], seed = [];
  const tmp = new Vector3(), u = new Vector3(), w = new Vector3();
  u.copy(MW_C); w.crossVectors(MW_N, u).normalize();
  const add = (d, m) => {
    pos.push(d.x * R, d.y * R, d.z * R); const c = pick(); colr.push(c[0], c[1], c[2]); mag.push(m); seed.push(r());
  };
  // Field stars, all over the sky. Brightness follows a steep power law: a few bright ones, many faint ones.
  for (let i = 0; i < 22000; i++) {
    const z = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - z * z);
    tmp.set(s * Math.cos(a), z, s * Math.sin(a));
    if (tmp.y < -0.05) tmp.y = -tmp.y;                     // only the upper half is ever seen
    add(tmp, Math.pow(r(), 5.5));
  }
  // Milky Way stars: a dense cloud of faint ones close to the band, thickest toward the core.
  for (let i = 0; i < 11000; i++) {
    const a = (r() * 2 - 1) * Math.PI, core = Math.exp(-a * a * 0.9);
    const off = gauss() * (0.05 + 0.07 * core);
    tmp.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)).addScaledVector(MW_N, off).normalize();
    if (tmp.y < -0.05) continue;
    add(tmp, Math.pow(r(), 9) * 0.55);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('tint', new Float32BufferAttribute(colr, 3));
  g.setAttribute('mag', new Float32BufferAttribute(mag, 1));
  g.setAttribute('seed', new Float32BufferAttribute(seed, 1));
  const starMat = new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: AdditiveBlending,
    uniforms: { time: { value: 0 }, night: { value: 0 }, px: { value: 1 } },
    vertexShader: `attribute vec3 tint; attribute float mag, seed; uniform float time, px; varying vec3 vC; varying float vA;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_Position.z = gl_Position.w * 0.99995; // behind everything
        float h = normalize(position).y;
        float haze = smoothstep(0.0, 0.32, h);                               // dimmed by the air near the horizon
        float tw = 1.0 - (0.18 + 0.3 * (1.0 - haze)) * (0.5 + 0.5 * sin(time * (1.3 + seed * 3.1) + seed * 61.0))
                       * (0.5 + 0.5 * sin(time * (0.7 + seed * 1.7) + seed * 17.0));   // gentle, more so when low
        float b = 0.42 + mag * 1.9;
        vA = b * haze * tw; vC = tint;
        gl_PointSize = (1.5 + mag * 3.0) * max(px, 1.25); }`,
    fragmentShader: `uniform float night; varying vec3 vC; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = exp(-d * d * 3.5) * vA * night;
        if (a < 0.003) discard; gl_FragColor = vec4(vC * a, a); }`,
  });
  const stars = new Points(g, starMat); stars.frustumCulled = false; stars.renderOrder = -8;
  scene.add(stars);

  // ---------------------------------------------------------------- the Milky Way's glow
  // A faint, mottled band (unresolved stars and dark dust lanes), brighter toward the core, lost near the horizon.
  const mwMat = new ShaderMaterial({
    side: BackSide, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: AdditiveBlending,
    uniforms: { night: { value: 0 }, n: { value: MW_N }, c: { value: MW_C } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); p.z = p.w * 0.99996; gl_Position = p; }`,
    fragmentShader: `uniform float night; uniform vec3 n, c; varying vec3 vDir;
      float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float fb(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vn(p); p *= 2.03; a *= 0.5; } return s; }
      void main(){
        vec3 d = normalize(vDir);
        float off = dot(d, n), along = dot(d, c);
        float core = smoothstep(-0.3, 1.0, along);
        float width = 0.07 + 0.09 * core;
        float band = exp(-off * off / (width * width));
        float cloud = fb(d * 7.0);
        float dust = smoothstep(0.42, 0.7, fb(d * 13.0 + 4.0)) * exp(-pow(off / (width * 0.45), 2.0)); // the dark rift
        float v = band * (0.35 + 0.65 * cloud) * (0.45 + 0.75 * core) * (1.0 - 0.75 * dust);
        v *= smoothstep(0.03, 0.35, d.y);
        vec3 col = mix(vec3(0.62, 0.68, 0.82), vec3(0.85, 0.8, 0.72), core) * v * 0.15 * night;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const mw = new Mesh(new SphereGeometry(R + 20, 64, 32), mwMat); mw.renderOrder = -9; mw.frustumCulled = false;
  scene.add(mw);

  // ---------------------------------------------------------------- shooting stars
  // One thin ribbon, faced to the camera in its shader: a bright head and a tail that fades behind it. Every 6 to 25 s
  // at random (only at night) one crosses part of the sky in well under a second.
  const sg = new BufferGeometry(), sv = [], si = [];
  const SEG = 24;
  for (let i = 0; i <= SEG; i++) sv.push(i / SEG, -1, 0, i / SEG, 1, 0);
  for (let i = 0; i < SEG; i++) { const a = i * 2; si.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  sg.setAttribute('position', new Float32BufferAttribute(sv, 3));
  sg.setIndex(si);
  const shootMat = new ShaderMaterial({
    side: DoubleSide, transparent: true, depthWrite: false, depthTest: true, fog: false, toneMapped: false, blending: AdditiveBlending,
    uniforms: { head: { value: new Vector3() }, tail: { value: new Vector3() }, alpha: { value: 0 }, aspect: { value: 1 }, width: { value: 0.003 } },
    vertexShader: `uniform vec3 head, tail; uniform float aspect, width; varying float vAlong, vSide;
      void main(){
        float k = position.x, side = position.y; vAlong = k; vSide = side;
        vec4 ph = projectionMatrix * viewMatrix * vec4(head, 1.0), pt = projectionMatrix * viewMatrix * vec4(tail, 1.0);
        vec4 p = mix(pt, ph, k);
        vec2 sh = ph.xy / ph.w, st = pt.xy / pt.w, dir = sh - st; dir.x *= aspect;
        vec2 nrm = normalize(vec2(-dir.y, dir.x)); nrm.x /= aspect;
        p.xy += nrm * side * width * (0.25 + 0.75 * k) * p.w;
        p.z = p.w * 0.99994; gl_Position = p; }`,
    fragmentShader: `uniform float alpha; varying float vAlong, vSide;
      void main(){ float a = pow(vAlong, 1.6) * (1.0 - vSide * vSide) * alpha;
        vec3 c = mix(vec3(0.7, 0.8, 1.0), vec3(1.0, 0.98, 0.92), vAlong);
        gl_FragColor = vec4(c * a * 1.6, a); }`,
  });
  const streak = new Mesh(sg, shootMat); streak.frustumCulled = false; streak.renderOrder = -7; streak.visible = false;
  scene.add(streak);
  const rs = rng((Date.now() & 0xffff) ^ 0x51);
  const shot = { wait: 4 + rs() * 8, t: -1, dur: 0, a: new Vector3(), b: new Vector3() };
  const at = new Vector3(), bt = new Vector3();
  function launch(camera) {
    // Start somewhere in the upper part of the view and run down and across a part of it.
    const x = (rs() * 2 - 1) * 0.75, y = 0.2 + rs() * 0.7, ang = (rs() < 0.5 ? -1 : 1) * (0.2 + rs() * 0.9), len = 0.25 + rs() * 0.4;
    const dir = (nx, ny) => new Vector3(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
    shot.a.copy(dir(x, y));
    shot.b.copy(dir(x + Math.sign(ang) * Math.cos(Math.abs(ang)) * len, y - Math.sin(Math.abs(ang)) * len * camera.aspect * 0.6 - 0.05));
    shot.dur = 0.45 + rs() * 0.45; shot.t = 0;
    shootMat.uniforms.width.value = 0.0035 + rs() * 0.003;
  }

  return {
    parts: [stars, mw],   // for the shared real sky (src/lib/sky.js), which shows its own stars and keeps the shooting stars
    shootNow() { shot.wait = 0; },
    get state() { return { ...shot, visible: streak.visible, head: shootMat.uniforms.head.value.toArray(), alpha: shootMat.uniforms.alpha.value }; },   // for checking it by eye (?debug=1: __view.sky.shootNow())
    setPixelRatio(px) { starMat.uniforms.px.value = px; },
    update(t, dt, night, camera) {
      starMat.uniforms.time.value = t; starMat.uniforms.night.value = night; mwMat.uniforms.night.value = night;
      stars.position.copy(camera.position); mw.position.copy(camera.position);
      stars.visible = mw.visible = night > 0.01;
      shootMat.uniforms.aspect.value = camera.aspect;
      if (night < 0.9) { streak.visible = false; shot.t = -1; shot.wait = Math.max(shot.wait, 4); return; }
      if (shot.t < 0) { shot.wait -= dt; if (shot.wait <= 0) launch(camera); else { streak.visible = false; return; } }
      shot.t += dt;
      const k = shot.t / shot.dur;
      if (k >= 1) { shot.t = -1; shot.wait = 6 + rs() * 19; streak.visible = false; return; }
      const e = 1 - Math.pow(1 - k, 1.6);                            // slows a little as it burns out
      const headK = e, tailK = Math.max(0, e - 0.45);
      at.copy(shot.a).lerp(shot.b, headK).normalize().multiplyScalar(R - 30).add(camera.position);
      bt.copy(shot.a).lerp(shot.b, tailK).normalize().multiplyScalar(R - 30).add(camera.position);
      shootMat.uniforms.head.value.copy(at); shootMat.uniforms.tail.value.copy(bt);
      shootMat.uniforms.alpha.value = Math.min(1, k * 8) * (1 - Math.pow(k, 3)) * night;
      streak.visible = true;
    },
  };
}
