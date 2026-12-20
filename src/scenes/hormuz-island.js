// Hormuz Island (جزیره هرمز), Hormozgan: the red beach on the island's west coast. We stand on the strand of red
// ochre sand and look north along it: the turquoise Persian Gulf on the left, its surf running red with the soil it
// washes off; on the right a wall of eroded cliffs in maroon, red, buff and salt-white; ahead the shore bends out to a
// higher headland that fades into the hot haze. The afternoon sun stands over the sea and lights the cliff faces.
// By night the moon lays a path on the water, a few fishing boats show their lamps, and the lights of the mainland
// coast lie low along the horizon. Modules live in ./hormuz-island/.
import {
  Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, PerspectiveCamera,
  BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial, AdditiveBlending, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace,
} from 'three';
import { makeCoast } from './hormuz-island/coast.js';
import { landMaterial, landMesh, U } from './hormuz-island/land.js';
import { detailTextures } from './hormuz-island/textures.js';
import { sea, offshoreTexture } from './hormuz-island/sea.js';
import { rocks } from './hormuz-island/rocks.js';
import { people } from './hormuz-island/people.js';

const SUN_NDC = [-0.62, 0.72];

// the sun's glare: bright right at the disc's rim (the disc covers the inner 22%), dropping steeply, then a faint bloom
function glareTexture() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), img = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const r = Math.hypot(x + 0.5 - S / 2, y + 0.5 - S / 2) / (S / 2);
    const a = Math.min(1, 0.6 * Math.exp(-Math.max(0, r - 0.22) / 0.035) + 0.2 * Math.exp(-r / 0.22)) * (1 - Math.min(1, r) ** 4);
    const i = (y * S + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = a * 255;
  }
  g.putImageData(img, 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

// lamps by night: the mainland coast low on the horizon, and a few boats
function lamps() {
  const pos = [], col = [], size = [], ph = [];
  let s = 7;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  // the far shore, 11-20 km off: the city's dense spread of sodium-orange and white, thinning along the coast road
  // into villages and dark gaps, the port's tall mast lights, red warning lamps on the hills behind
  const towns = [[-0.62, 0.06, 140, 13000], [-0.44, 0.1, 320, 15500], [-0.3, 0.05, 90, 17000], [-0.2, 0.025, 30, 18500], [-0.13, 0.03, 40, 19500], [-0.72, 0.03, 35, 12000]];
  for (const [a0, w, n, D0] of towns) {
    for (let i = 0; i < n; i++) {
      const g = (r() + r() + r()) / 3 - 0.5, a = a0 + g * 2 * w, D = D0 + (r() - 0.5) * 900;
      const x = Math.sin(a) * D, z = -Math.cos(a) * D;
      const hill = r() < 0.12 ? 15 + r() * 60 : 0;
      pos.push(x, 2 + r() * 10 + hill, z);
      const k = r();
      col.push(...(k < 0.55 ? [1.0, 0.66, 0.32] : k < 0.85 ? [0.92, 0.95, 1.0] : [1.0, 0.85, 0.6]));
      size.push((0.8 + Math.pow(r(), 3) * 3.4) * (n > 100 ? 1.1 : 0.9)); ph.push(r() * 6.28);
    }
  }
  // the coast road between them: sparse lamps in short runs
  for (let i = 0; i < 70; i++) {
    const a = -0.78 + r() * 0.7, D = 12000 + (a + 0.78) * 9000 + (r() - 0.5) * 400;
    if (Math.sin(a * 37.0) > 0.3) continue;
    pos.push(Math.sin(a) * D, 2 + r() * 4, -Math.cos(a) * D); col.push(1.0, 0.7, 0.36); size.push(0.9 + r() * 0.8); ph.push(r() * 6.28);
  }
  // port and tower lights: a few high white floods and red obstruction lamps
  for (const [a, D, h, c] of [[-0.47, 15200, 55, [1, 0.25, 0.18]], [-0.42, 15000, 40, [0.95, 0.97, 1]], [-0.4, 15100, 42, [0.95, 0.97, 1]], [-0.55, 14200, 140, [1, 0.25, 0.18]], [-0.33, 16800, 110, [1, 0.25, 0.18]]]) {
    pos.push(Math.sin(a) * D, h, -Math.cos(a) * D); col.push(...c); size.push(2.6); ph.push(r() * 6.28);
  }
  // boats at anchor or fishing: a white masthead lamp, some with a deck light
  for (const [x, z] of [[-120, -260], [-330, -620], [-90, -900], [-700, -1400], [-260, -2100]]) {
    pos.push(x, 3.2, z); col.push(1.0, 0.95, 0.85); size.push(4.5); ph.push(r() * 6.28);
    pos.push(x + 2, 1.4, z); col.push(1.0, 0.75, 0.45); size.push(3.5); ph.push(r() * 6.28);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setAttribute('size', new Float32BufferAttribute(size, 1));
  g.setAttribute('ph', new Float32BufferAttribute(ph, 1));
  const m = new ShaderMaterial({
    uniforms: { uNight: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 } },
    vertexShader: /* glsl */`
      attribute float size; attribute float ph; attribute vec3 color; varying vec3 vC; varying float vA;
      uniform float uTime, uPx;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 0.75 + 0.25 * sin(uTime * 2.3 + ph) * sin(uTime * 1.7 + ph * 3.0);   // shimmer through the warm air
        gl_PointSize = size * uPx * 2.2;
        vC = color; vA = tw;
      }`,
    fragmentShader: /* glsl */`
      uniform float uNight; varying vec3 vC; varying float vA;
      void main() {
        vec2 q = gl_PointCoord - 0.5; float d = length(q) * 2.0;
        float a = exp(-d * d * 5.0) * vA * uNight;
        gl_FragColor = vec4(vC * a * 1.6, a);
      }`,
    transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false,
  });
  const p = new Points(g, m); p.frustumCulled = false; p.renderOrder = 2;
  return p;
}

function build(ctx) {
  const { scene, lights, renderer } = ctx;
  const dbg = /[?&]debug=1/.test(location.search);
  const t0 = performance.now(), times = {};
  const T = (k, f) => { const a = performance.now(), r = f(); times[k] = Math.round(performance.now() - a); return r; };
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.001);

  // the far shore's lamps stand 11-17 km off: see that far (nothing comes nearer than the sand at our feet)
  ctx.camera.near = 0.5; ctx.camera.far = 25000; ctx.camera.updateProjectionMatrix();
  const tex = T('tex', () => detailTextures());
  const K = T('coast', () => makeCoast());
  U.uDetail = { value: tex.detail };
  // the viewpoint: (debug) ?cv=x,z,height,yaw,pitch overrides it
  const cv = (dbg && new URLSearchParams(location.search).get('cv') || '').split(',').map(Number);
  const V = cv.length === 5 ? { x: cv[0], z: cv[1], h: cv[2], yaw: cv[3], pitch: cv[4] } : { x: 26, z: 30, h: 2.5, yaw: -16, pitch: -12 };
  U.uBW.value = K.beachW(-V.z);
  const land = T('land', () => landMesh(K, landMaterial(tex), { cx: V.x, cz: V.z, A0: (V.yaw - 85) * Math.PI / 180, A1: (V.yaw + 70) * Math.PI / 180, nA: 540 }));
  const water = T('sea', () => sea(tex, offshoreTexture(K)));
  const stones = T('rocks', () => rocks(K, U, V, tex));
  const lit = lamps();
  const folk = people(K, U);
  scene.add(land, water.mesh, ...stones, lit, folk.mesh);

  // narrow (phone) screens turn a little left and down, toward the surf, so the waterline (and its glow by night), the strand and the slope all stay in the frame
  const narrow = (innerWidth / Math.max(1, innerHeight)) < 0.8, pan = (V.yaw + (narrow ? 3 : 0)) * Math.PI / 180, tilt = V.pitch + (narrow ? -2 : 0);
  const camPos = new Vector3(V.x, 0, V.z); camPos.y = K.land(camPos.x, camPos.z) + V.h;
  const camLook = new Vector3(camPos.x + Math.sin(pan) * 100, camPos.y + Math.tan(tilt * Math.PI / 180) * 100, camPos.z - Math.cos(pan) * 100);
  // by night we walk down off the slope onto the strand, a few metres from the water, and turn toward it, so the
  // glowing surf fills the lower frame; the camera glides there as the night eases in (the engine still aims the sun
  // and moon from the day view, so they stay put in the sky and the light agrees with them)
  const NV = { wide: { x: 1, z: 22, h: 2.0, yaw: -36, pitch: -13 }, narrow: { x: -2.5, z: 20, h: 1.8, yaw: -14, pitch: -15 } };
  const nPos = new Vector3(), nOff = new Vector3(), nDir = new Vector3(), dPos = new Vector3();
  let camK = 0;
  function nightView(camera) {
    if (camK < 0.001) return;
    const nv = camera.aspect < 0.8 ? NV.narrow : NV.wide, dn = camera.aspect < 0.8 ? 3 : 0, dt = camera.aspect < 0.8 ? -2 : 0;
    const k = camK * camK * (3 - 2 * camK);
    nOff.copy(camera.position).sub(camPos);                                           // the pointer's sway and the slow bob
    nPos.set(nv.x, 0, nv.z); nPos.y = K.land(nv.x, nv.z) + nv.h;
    dPos.copy(camPos).lerp(nPos, k).add(nOff);
    const yaw = MathUtils.lerp(V.yaw + dn, nv.yaw, k) * Math.PI / 180, pit = MathUtils.lerp(V.pitch + dt, nv.pitch, k) * Math.PI / 180;
    nDir.set(Math.sin(yaw), Math.tan(pit), -Math.cos(yaw));
    camera.position.copy(dPos); camera.lookAt(dPos.x + nDir.x * 100 + nOff.x * 2.4, dPos.y + nDir.y * 100 + nOff.y * 3.4, dPos.z + nDir.z * 100);
    camera.updateMatrixWorld();
  }

  // the sun (by night the moon) stands where the engine draws it, over the sea, so the cliffs are lit from the left
  const sun = new DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06; sun.shadow.radius = 2;
  const sc = sun.shadow.camera; sc.left = -380; sc.right = 380; sc.top = 380; sc.bottom = -380; sc.near = 1; sc.far = 1600;
  sun.target.position.set(0, 0, -330);
  scene.add(sun, sun.target);
  const probe = new PerspectiveCamera(), sunDir = new Vector3(0, 1, 0);
  let aimed = '';
  function aimSun(camera) {
    const k = camera.aspect.toFixed(3) + camera.fov;
    if (k === aimed) return; aimed = k;
    probe.fov = camera.fov; probe.aspect = camera.aspect; probe.near = 0.1; probe.far = 2000; probe.updateProjectionMatrix();
    probe.position.copy(camPos); probe.lookAt(camLook); probe.updateMatrixWorld();
    sunDir.set(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(probe).sub(probe.position).normalize();
    // by day the light comes from a high sun behind us and to the left (x62: deep blue sea, no broad glitter, the
    // slope lit from the sea side); the disc the engine draws keeps to the same side of the sky, up in the frame.
    // By night the light swings to the moon itself, so its path on the water and the shadows agree.
    const az = Math.atan2(sunDir.x, -sunDir.z) - 1.85, el = 42 * Math.PI / 180;
    dayDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    lastK = -1; aimLight(nightK);
  }
  const dayDir = new Vector3(0, 1, 0), litDir = new Vector3();
  let lastK = -1, nightK = 0;
  function aimLight(night) {
    nightK = night;
    const k = MathUtils.smoothstep(night, 0.3, 0.7);
    if (Math.abs(k - lastK) < 0.02 && !(k === 0 || k === 1) || k === lastK) return; lastK = k;
    litDir.copy(dayDir).lerp(sunDir, k).normalize();
    sun.position.copy(sun.target.position).addScaledVector(litDir, 700);
    sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
    U.uSunDir.value.copy(litDir);
    renderer.shadowMap.needsUpdate = true;
  }

  const P = {
    sunDay: new Color("#ffeedd"), moon: new Color('#b6c0d8'),
    skyDay: new Color('#bcd3ea'), gDay: new Color('#9c4c46'), skyNight: new Color('#34425c'), gNight: new Color('#141110'),
    hazeDay: new Color('#cfdbe4'), sky1D: new Color('#3d7bc6'), sky2D: new Color('#7aaad8'), sky3D: new Color('#c4d6e2'),
    sky1N: new Color('#05080f'), sky2N: new Color('#0b1424'), sky3N: new Color('#13233a'), skyLoDay: new Color("#a9c3dc"), skyHiDay: new Color('#7fa8d6'),
  };
  // the engine's sun glare burns a white plate a fifth of the sky wide: tone its glow sprites down and hang a tighter
  // glare on the disc instead (the hot haze still gives a soft bloom)
  let glareDone = false;
  const glare = new Sprite(new SpriteMaterial({ map: glareTexture(), color: 0xfff4e4, transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending, toneMapped: false }));
  glare.renderOrder = -9;
  function dimGlare() {
    glareDone = true;
    for (const o of scene.children) {
      const mt = o.material;
      if (o.isSprite && o !== glare && mt.blending === AdditiveBlending && mt.toneMapped === false) mt.color.multiplyScalar(mt.color.g > 0.82 ? 0.03 : 0.3);
      else if (o.isMesh && mt.isMeshBasicMaterial && mt.toneMapped === false && o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius < 40) { o.geometry.scale(0.5, 0.5, 0.5); glare.scale.setScalar(o.geometry.parameters.radius * 3.6); o.add(glare); }
    }
  }
  const hz = new Color(), lo = new Color(), hi = new Color(), sunCol = new Color();
  if (dbg) { window.__hormuz = { scene, K, land, water, sun, times }; console.log('hormuz-island start-up', Math.round(performance.now() - t0), 'ms', JSON.stringify(times)); }

  return {
    camera: { pos: camPos, look: camLook, fov: 46 },
    sky: { ndc: SUN_NDC },
    flock: { yMin: 22, yMax: 48, zMin: -200, zMax: -90 },
    update(t, dt, camera) {
      U.uTime.value = t; water.update(t); folk.update(t, camK); aimSun(camera); nightView(camera);
      if (!glareDone) dimGlare();
      lit.material.uniforms.uTime.value = t; lit.material.uniforms.uPx.value = renderer.getPixelRatio();
    },
    applyColors(col, night) {
      // a clear, deeper blue sky than the engine's default, paling only in the haze near the horizon (x62)
      col.sky1.copy(P.sky1D).lerp(P.sky1N, night); col.sky2.copy(P.sky2D).lerp(P.sky2N, night); col.sky3.copy(P.sky3D).lerp(P.sky3N, night);
      camK = night; U.uNight.value = night; U.uGlow.value = Math.min(1, Math.max(0, (night - 0.55) / 0.35)) ** 2; glare.material.opacity = 1 - night;
      hz.copy(col.sky3).lerp(P.hazeDay, 0.45 * (1 - night)); U.uHaze.value.copy(hz);
      U.uHazeK.value = MathUtils.lerp(0.00072, 0.0014, night);
      scene.fog.color.copy(hz);
      const { hemi, back, key } = lights;
      sun.color.copy(P.sunDay).lerp(P.moon, night); sun.intensity = MathUtils.lerp(2.7, 1.9, night);
      sunCol.copy(sun.color).multiplyScalar(MathUtils.lerp(1.0, 0.6, night)); U.uSunCol.value.copy(sunCol);
      hemi.color.copy(P.skyDay).lerp(P.skyNight, night); hemi.groundColor.copy(P.gDay).lerp(P.gNight, night);
      hemi.intensity = MathUtils.lerp(0.95, 0.5, night);
      back.intensity = MathUtils.lerp(0.25, 0.1, night); key.intensity = 0;
      lo.copy(P.skyLoDay).lerp(col.sky3, 0.5).lerp(col.sky3, night); hi.copy(P.skyHiDay).lerp(col.sky1, 0.4).lerp(col.sky1, night);
      aimLight(night);
      water.colors(night, hi, lo, hz, U.uHazeK.value, sunDir, sunCol);
      lit.material.uniforms.uNight.value = MathUtils.smoothstep(night, 0.4, 0.9);
    },
  };
}

export default { id: 'hormuz-island', label: { province: 'هرمزگان', city: 'هرمز', place: 'جزیره هرمز' }, build };
