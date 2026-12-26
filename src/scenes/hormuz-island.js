// Hormuz Island (جزیره هرمز), Hormozgan: the whole island at its true plan and heights, opening on the red beach of its
// south shore. We stand on the red slope at the beach's western end and look east along it: the strand running half a
// kilometre ahead, the Persian Gulf on the right, its surf running red with the soil it washes off; on the left the slope
// of maroon soil, broken rock and white salt under a dark crag; ahead a hill of yellow ochre and, last, the headland with
// its lone pinnacle. By night the breaking waves glow blue with plankton and the ships at anchor show their lamps.
// Scene frame: metres, x = south, z = west (the opening view looks along -z, due east). Modules live in ./hormuz-island/.
import {
  Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap,
  BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial, AdditiveBlending, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace,
} from 'three';
import { makeTerrain } from './hormuz-island/terrain.js';
import { makeGeology } from './hormuz-island/geology.js';
import { landMaterial, makeLand, U } from './hormuz-island/land.js';
import { detailTextures } from './hormuz-island/textures.js';
import { sea, offshoreTextures } from './hormuz-island/sea.js';
import { rocks } from './hormuz-island/rocks.js';
import { build as pinnacle } from './hormuz-island/pinnacle.js';
import { build as ships, SHIPS } from './hormuz-island/ships.js';
import { visitors } from './hormuz-island/people.js';
import { settlements } from './hormuz-island/settlements.js';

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
  // e, n in metres east and north of the red beach. The mainland's port city lies 24 km to the north-west, behind the
  // island's hills from the beach (seen when you fly up); Qeshm's town 21 km west, Larak's village 20 km south-south-west
  const at = (e, n, y, c, z) => { pos.push(-n, y, -e); col.push(...c); size.push(z); ph.push(r() * 6.28); };
  const LAMP = [[1.0, 0.66, 0.32], [0.92, 0.95, 1.0], [1.0, 0.85, 0.6]];
  for (const [e0, n0, we, wn, n] of [[-18000, 16500, 5500, 1100, 420], [-9500, 18800, 3200, 500, 120], [-20500, -7800, 900, 2400, 110], [-9200, -17600, 700, 300, 18], [-1050, 6500, 360, 480, 220]])
    for (let i = 0; i < n; i++) { const g = () => (r() + r() + r()) / 1.5 - 1, k = r(); at(e0 + g() * we, n0 + g() * wn, 3 + r() * 10 + (r() < 0.1 ? r() * 40 : 0), LAMP[k < 0.55 ? 0 : k < 0.85 ? 1 : 2], (0.8 + Math.pow(r(), 3) * 3.2)); }
  // ships riding at anchor in the strait (ships.js draws their hulls): masthead lamps and a row of deck lights
  for (const [e, n, L] of SHIPS) for (let i = 0; i < 7; i++) at(e + (i / 6 - 0.5) * L * 0.9, n, i === 0 ? 34 : i === 6 ? 24 : 13 + r() * 4, i === 0 || i === 6 ? [1, 0.97, 0.9] : LAMP[2], i === 0 ? 3.2 : 1.5 + r());
  // fishing boats closer in: a white masthead lamp, some with a deck light
  for (const [e, n] of [[620, -520], [1500, -900], [260, -760], [2300, -1500], [-700, -900]]) { at(e, n, 3.2, [1.0, 0.95, 0.85], 4.5); at(e + 2, n, 1.4, [1.0, 0.75, 0.45], 3.5); }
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

const RAD = Math.PI / 180, DEEP = -0.01;
// the views, as metres east and north of the origin: by day the travel photo's (x62); by night down on the strand by the water
const DAY = { e: 78, n: -9, h: 2.2, yaw: 5, pitch: -13 }, NIGHT = { wide: { e: 92, n: -62, h: 1.9, yaw: 24, pitch: -11 }, narrow: { e: 92, n: -70, h: 1.8, yaw: 9, pitch: -14 } };

function* build(ctx) {
  const { scene, lights, renderer } = ctx; yield;
  const dbg = /[?&]debug=1/.test(location.search), t0 = performance.now(), times = {};
  const T = (k, f) => { const a = performance.now(), r = f(); times[k] = Math.round(performance.now() - a); return r; };
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0003);
  ctx.camera.near = 0.4; ctx.camera.far = 32000; ctx.camera.updateProjectionMatrix();   // the far shores' lamps stand 20 km off
  // (debug) ?cv=e,n,height,yaw,pitch overrides the day view
  const cv = (dbg && new URLSearchParams(location.search).get('cv') || '').split(',').map(Number);
  const V = cv.length === 5 ? { e: cv[0], n: cv[1], h: cv[2], yaw: cv[3], pitch: cv[4] } : DAY; V.x = -V.n; V.z = -V.e;

  const tex = T('tex', () => detailTextures()); yield;
  const K = T('terrain', () => makeTerrain()), paint = makeGeology();
  U.uDetail = { value: tex.detail };
  const land = makeLand(K, paint, landMaterial(tex));
  const water = T('sea', () => sea(tex, offshoreTextures(K))); yield;
  const stones = T('rocks', () => rocks(K, paint, U, V, tex)); yield;
  const lit = lamps(); const folk = T('people', () => visitors(ctx, K)); yield;
  const fleet = ships(), pin = pinnacle(); { const e = 1128, n = -34; let y = 1e9; for (let i = 0; i < 8; i++) y = Math.min(y, K.land(-n + 4 * Math.cos(i * 0.785), -e + 4 * Math.sin(i * 0.785))); pin.position.set(-n, y - 0.8, -e); }
  scene.add(land.group, water.mesh, ...stones, lit, folk.group, pin, fleet);

  const built = settlements(ctx, K, paint, U, tex); scene.add(built.group);

  // narrow (phone) screens turn a little so the strand, the surf, the hill and the pinnacle stay in the frame
  const narrow = innerWidth / Math.max(1, innerHeight) < 0.8, dYaw = narrow ? -1 : 0, dPitch = narrow ? 1 : 0;
  const camPos = new Vector3(V.x, 0, V.z); camPos.y = K.land(V.x, V.z) + V.h;
  const aim = (p, yaw, pitch, out) => out.set(p.x + Math.sin(yaw * RAD) * 100, p.y + Math.tan(pitch * RAD) * 100, p.z - Math.cos(yaw * RAD) * 100);
  const camLook = aim(camPos, V.yaw + dYaw, V.pitch + dPitch, new Vector3());
  // by night we walk down onto the strand, a few metres from the water, so the glowing surf fills the lower frame; the
  // camera glides there as the night eases in
  const nPos = new Vector3(), nOff = new Vector3(), dPos = new Vector3(), look = new Vector3(); let camK = 0;
  function nightView(camera) {
    if (camK < 0.001) return;
    const nv = camera.aspect < 0.8 ? NIGHT.narrow : NIGHT.wide, k = camK * camK * (3 - 2 * camK);
    nOff.copy(camera.position).sub(camPos);                                           // the pointer's sway and the slow bob
    nPos.set(-nv.n, K.land(-nv.n, -nv.e) + nv.h, -nv.e); dPos.copy(camPos).lerp(nPos, k).add(nOff);
    aim(dPos, MathUtils.lerp(V.yaw + dYaw, nv.yaw, k), MathUtils.lerp(V.pitch + dPitch, nv.pitch, k), look);
    camera.position.copy(dPos); camera.lookAt(look.x + nOff.x * 2.4, look.y + nOff.y * 3.4, look.z); camera.updateMatrixWorld();
  }

  // ---- the sun (by night the moon): a shadow map redrawn only when the light or the ground in it changes
  const sun = new DirectionalLight(0xffffff, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.12; sun.shadow.radius = 2;
  const sc = sun.shadow.camera; sc.near = 1; sc.far = 2400; scene.add(sun, sun.target);
  const litDir = new Vector3(0.6, 0.6, 0.3).normalize(), lastDir = new Vector3(), shC = new Vector3(1e9, 0, 0); let shR = 0, shT = 0, stale = true;
  function aimLight(eye, roam) {
    const R = roam ? 240 : 330, cx = roam ? eye.x : -10, cz = roam ? eye.z : -300;
    const moved = Math.hypot(cx - shC.x, cz - shC.z) > 50 || R !== shR;
    if (!moved && !stale && lastDir.distanceToSquared(litDir) < 2e-5) return;
    if (moved) { shC.set(cx, roam ? K.land(cx, cz) : 10, cz); shR = R; sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.updateProjectionMatrix(); }
    lastDir.copy(litDir); stale = false; sun.target.position.copy(shC); sun.position.copy(shC).addScaledVector(litDir, 1200);
    sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true;
  }

  // ---- the ground tiles follow the eye (explore moves the camera after our update: read it as the sea is drawn)
  const eye = new Vector3(), setEye = new Vector3(), seen = new Vector3(1e9, 0, 0), dir = new Vector3(); let eyeOn = false, seenYaw = 9, seenWide = null;
  water.mesh.onBeforeRender = (r, s, cam) => { if (cam.isPerspectiveCamera) { eye.copy(cam.position); eyeOn = true; } };
  const walker = { position: eye };   // (update()'s camera stands at the set view: the people are to see the visitor)
  function follow(camera, all) {
    setEye.copy(camera.position); if (!eyeOn || all) eye.copy(setEye);
    const roam = eye.distanceTo(setEye) > 3, p = roam ? eye : setEye;
    camera.getWorldDirection(dir); const yaw = Math.atan2(dir.x, -dir.z), half = Math.atan(Math.tan(camera.fov * RAD / 2) * camera.aspect) + 0.14;
    if (all || land.pending || p.distanceTo(seen) > (roam ? 3 : 1.2) || roam !== seenWide || (!roam && Math.abs(yaw - seenYaw) > 0.05)) {
      seen.copy(p); seenYaw = yaw; seenWide = roam;
      const v = roam ? null : [yaw, half];
      if (all) { let n = 0; while (land.choose(p.x, p.y, p.z, v) && n++ < 14) land.build(1e4); }
      else if (land.choose(p.x, p.y, p.z, v)) { const t = performance.now(); while (land.pending && performance.now() - t < (roam ? 7 : 5)) land.build(1); land.choose(p.x, p.y, p.z, v); if (!land.pending || ++shT % 40 === 0) stale = true; }
      land.prune();
    }
    return roam;
  }

  const P = {
    sunDay: new Color('#ffefdf'), moon: new Color('#b6c0d8'), skyDay: new Color('#bcd3ea'), gDay: new Color('#a2806f'), skyNight: new Color('#34425c'), gNight: new Color('#141110'),
    skyLoDay: new Color('#a9c3dc'), skyHiDay: new Color('#6f9cd0'),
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
      else if (o.isMesh && mt.isMeshBasicMaterial && mt.toneMapped === false && o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius < 40) { o.geometry.scale(0.6, 0.6, 0.6); glare.scale.setScalar(o.geometry.parameters.radius * 3.6); o.add(glare); }
    }
  }
  const hz = new Color(), lo = new Color(), hi = new Color(), sunCol = new Color(), moonDir = new Vector3(0.3, 0.5, -0.8).normalize();
  let first = true;
  if (dbg) window.__hormuz = { scene, K, built, land, water, sun, times, stones };

  return {
    camera: { pos: camPos, look: camLook, fov: 46 },
    sky: { heading: 90 + V.yaw + dYaw, ndc: [0.5, 0.72], clouds: 'clear' },
    flock: { yMin: 26, yMax: 52, zMin: -300, zMax: -150 },
    explore: {
      bounds: [[760, 700], [560, 2600], [-300, 3700], [-2200, 4350], [-4200, 4300], [-6100, 2900], [-7500, 1500], [-7560, 700], [-6300, -900], [-6200, -2300], [-4300, -3900], [-2300, -4050], [-500, -3100], [420, -1500]],
      // wading ends at 0.7 m; deeper water is flown over, not walked
      terrain: { height: (x, z) => { const y = built.height(x, z) ?? K.land(x, z); return y < -0.7 ? DEEP : y; }, blocked: (x, z, h) => h === DEEP || built.blocked(x, z, h) }, levels: built.levels,
      step: 0.55, fly: { maxY: 1400, up: 22, speed: 24 }, debug: dbg,
    },
    update(t, dt, camera) {
      U.uTime.value = t; water.update(t); nightView(camera);
      if (first) { first = false; T('land', () => follow(camera, true)); if (dbg) console.log('hormuz-island start-up', Math.round(performance.now() - t0), 'ms', JSON.stringify(times), JSON.stringify(land.stats())); }
      const roam = follow(camera, false); if (built.update(eye, roam, t, dt, camera)) stale = true; aimLight(eye, roam); folk.update(t, dt, roam ? walker : camera);
      if (!glareDone) dimGlare();
      lit.material.uniforms.uTime.value = t; lit.material.uniforms.uPx.value = renderer.getPixelRatio();
    },
    applyColors(col, night, sky) {
      camK = night; U.uNight.value = night; U.uGlow.value = Math.min(1, Math.max(0, (night - 0.55) / 0.35)) ** 2; glare.material.opacity = 1 - night;
      hz.copy(col.sky3); U.uHaze.value.copy(hz); U.uHazeK.value = MathUtils.lerp(0.00011, 0.00045, night); scene.fog.color.copy(hz);
      // the light on the land comes from where the sun really stands (the disc may be turned into the frame); by night the moon
      const alt = sky ? sky.sunAlt : 45, low = MathUtils.smoothstep(alt, -3, 9);
      if (sky) { if (alt > -4) { litDir.copy(sky.realSunDir); litDir.y = Math.max(litDir.y, 0.06); } else { litDir.copy(sky.moonDir); litDir.y = Math.max(litDir.y, 0.12); } litDir.normalize(); moonDir.copy(litDir); }
      U.uSunDir.value.copy(litDir);
      const moonK = sky && alt <= -4 ? 0.35 + 0.65 * (sky.moonlight ?? 1) : 1, { hemi, back, key } = lights;
      sun.color.copy(P.sunDay).lerp(P.moon, night); sun.intensity = MathUtils.lerp(3.1 * low, 1.9 * moonK, night);
      sunCol.copy(sun.color).multiplyScalar(MathUtils.lerp(low, 0.6 * moonK, night)); U.uSunCol.value.copy(sunCol);
      hemi.color.copy(P.skyDay).lerp(P.skyNight, night); hemi.groundColor.copy(P.gDay).lerp(P.gNight, night); hemi.intensity = MathUtils.lerp(1.15, 0.5, night);
      back.intensity = MathUtils.lerp(0.2, 0.1, night); key.intensity = 0;
      lo.copy(P.skyLoDay).lerp(col.sky3, 0.5).lerp(col.sky3, night); hi.copy(P.skyHiDay).lerp(col.sky1, 0.4).lerp(col.sky1, night);
      water.colors(night, hi, lo, hz, U.uHazeK.value, litDir, sunCol);
      scene.fog.density = MathUtils.lerp(0.0003, 0.0005, night); fleet.userData.applyColors(hz, night); folk.applyColors(col, night); built.applyColors(col, night); lit.material.uniforms.uNight.value = MathUtils.smoothstep(night, 0.4, 0.9);
    },
  };
}

export default { id: 'hormuz-island', label: { province: 'هرمزگان', city: 'هرمز', place: 'جزیره هرمز' }, build, sitemap: () => import('./hormuz-island/sitemap.js') };
