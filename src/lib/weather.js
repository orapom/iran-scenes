// The shared weather: mist, fog, rain, snow, hail, wind, storm and dust, at levels, for every scene without editing
// any. It lives inside the real sky (src/lib/sky.js): the sky's clock holds the weather beside the date and time, and
// each mount's sky driver runs one weather driver. See src/lib/weather/README.md.
//
//   clock.set({ weather: 'heavy-rain' });          // a preset (presets.js: fair, clear, haze, mist, fog, dense-fog, drizzle,
//                                                  // light-rain, rain, heavy-rain, thunderstorm, hail, light-snow, snow,
//                                                  // blizzard, snow-lying, wet-after-rain, windy, dust-storm, real)
//   clock.set({ wx: { snowCover: 0.6, wind: 0.8 } }); // levels over the preset (0..1; windDir in degrees, FROM)
//   clock.set({ wx: null });                       // back to the preset's own levels
//   clock.get().weather → { name, levels, real }   // `real`: what "real for the date" drew
// The scene page keeps it in the address: ?weather=heavy-rain&cover=0.6&wind=0.8&wdir=270.
// A scene may give hints, returned from build: `weather: { snowLine, snowBlend, noSnow, wetFloor, mistBase, mistHeight }`
// (snowLine: the height in scene units above which snow lies; noSnow: never snow cover (an interior);
// wetFloor: 0..2 how much standing water its flat ground holds (1 default); mist base and thickness in scene units).
import { Vector2, Vector3, Color, Mesh, SphereGeometry, ShaderMaterial, BackSide, MathUtils, BufferGeometry, Float32BufferAttribute, MeshBasicMaterial, AdditiveBlending, DoubleSide, CustomBlending, AddEquation, ZeroFactor, OneFactor } from 'three';
import { LEVELS, ZERO, WX_PRESETS, PRESET_NAMES, URL_KEYS, levelsOf, skyOf, isClear } from './weather/presets.js';
import { realWeather, offered, clampLevels, hintsOf } from './weather/climate.js';
import { behind, sceneSkyRadius } from './sky/behind.js';
import { noiseTex } from './sky/clouds.js';
import { makeShelter } from './weather/shelter.js';
import { makeSurfaces } from './weather/surfaces.js';
import { makePrecip } from './weather/precip.js';
import { makeAhead } from './weather/ahead.js';

export { LEVELS, WX_PRESETS, PRESET_NAMES, URL_KEYS, levelsOf, isClear, realWeather, offered };
const smooth = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// the weather a clock's state stands for: { name, levels, sky, real }. presetOf: the place's sky region (sky/presets.js)
export function resolveWeather(place, date, w, region) {
  const can = offered(place, region), name = WX_PRESETS[w?.name] && can[w.name] ? w.name : 'fair';   // only what the place's climate can bring
  let base = name, real = null, extra = null;
  if (name === 'real') { real = realWeather(place, date, region); base = real.name; extra = real.levels; }
  const levels = Object.assign(levelsOf(base), extra || {}, w?.over || {});
  clampLevels(levels, can);
  for (const k of LEVELS) levels[k] = MathUtils.clamp(+levels[k] || 0, 0, 1);
  levels.windDir = ((+levels.windDir || 0) % 360 + 360) % 360;
  // the sky that goes with it: the preset's, or for "real" on a fair day the real seasonal draw
  const sky = name === 'real' ? (skyOf(base) || 'auto') : skyOf(name);
  return { name, base, levels, sky, real };
}

// from the address: ?weather=<preset>&mist=..&fog=..&rain=..&snow=..&hail=..&cover=..&wet=..&wind=..&wdir=..&storm=..&dust=..
export function weatherFromQuery(q) {
  const name = q.get('weather'); const over = {};
  for (const [k, u] of Object.entries(URL_KEYS)) { const v = q.get(u); if (v != null && v !== '' && !Number.isNaN(+v)) over[k] = +v; }
  if (!name && !Object.keys(over).length) return null;
  return { name: WX_PRESETS[name] ? name : 'fair', over };
}
export function weatherToQuery(u, w) {
  for (const k of ['weather', ...Object.values(URL_KEYS)]) u.searchParams.delete(k);
  if (!w || (w.name === 'fair' && !Object.keys(w.over || {}).length)) return;
  u.searchParams.set('weather', w.name);
  for (const [k, v] of Object.entries(w.over || {})) u.searchParams.set(URL_KEYS[k], String(Math.round(v * 100) / 100));
}

// ---------------------------------------------------------------- the air: a veil over the far land and the sky
function veilMaterial() {
  return new ShaderMaterial({
    side: BackSide, transparent: true, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { back: { value: 0.9999 }, col: { value: new Color() }, k: { value: 0 }, top: { value: 0 }, flash: { value: new Color(0, 0, 0) }, flashDir: { value: new Vector3(0, 0.3, -1) }, lid: { value: 0 }, deep: { value: 0.35 }, tN: { value: noiseTex() }, drift: { value: new Vector2() } },
    vertexShader: `uniform float back; varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); p.z = p.w * back; gl_Position = p; }`,
    fragmentShader: `uniform vec3 col, flash, flashDir; uniform float k, top, lid, deep; uniform sampler2D tN; uniform vec2 drift; varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir); float e = d.y;
        float a = k * (1.0 - smoothstep(-0.05, 0.12 + 0.55 * k, e)) + top * smoothstep(-0.1, 0.6, e);
        float fl = pow(max(dot(d, normalize(flashDir)), 0.0), 3.0) * 0.8 + 0.25;
        // over a scene's own painted sky: the whole grey lid, darker overhead, with broad soft swells of cloud
        vec2 q = d.xz / max(e + 0.12, 0.1) * 0.05 + drift;
        float sw = texture2D(tN, q).r * 0.6 + texture2D(tN, q * 2.7 + 0.3).r * 0.4;
        a = mix(a, 1.0, lid);
        vec3 c = col * (1.0 - lid * smoothstep(0.0, 0.8, e) * deep + lid * (sw - 0.5) * deep * smoothstep(0.02, 0.25, e)) + flash * fl;
        gl_FragColor = vec4(c, clamp(a + length(flash) * fl * 0.6, 0.0, 1.0));
        #include <colorspace_fragment>
      }`,
  });
}

// ---------------------------------------------------------------- lightning: a jagged bolt with branches, and its flash
function makeBolt(scene) {
  const mat = new MeshBasicMaterial({ color: 0xe8eeff, transparent: true, blending: AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, side: DoubleSide });
  const mesh = new Mesh(new BufferGeometry(), mat); mesh.visible = false; mesh.frustumCulled = false; mesh.renderOrder = -6; mesh.userData.noShelter = true;
  scene.add(mesh);
  // a ribbon through the points (x, y in the bolt's plane), widths w
  function build(r) {
    const pos = [];
    const ribbon = (pts, w) => { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w;
      pos.push(x0 - nx, y0 - ny, 0, x0 + nx, y0 + ny, 0, x1 + nx, y1 + ny, 0, x0 - nx, y0 - ny, 0, x1 + nx, y1 + ny, 0, x1 - nx, y1 - ny, 0); } };
    const walk = (x, y, to, steps, spread) => { const p = [[x, y]]; for (let i = 0; i < steps; i++) { x += (r() - 0.5) * spread; y -= (y - to) / (steps - i) * (0.6 + r() * 0.8); p.push([x, y]); } return p; };
    const main = walk(0, 1, 0, 26, 0.09); ribbon(main, 0.0042);
    for (let b = 0; b < 4; b++) { const s = main[2 + Math.floor(r() * 14)]; ribbon(walk(s[0], s[1], s[1] - 0.15 - r() * 0.25, 9, 0.07), 0.0022); }
    mesh.geometry.dispose(); mesh.geometry = new BufferGeometry(); mesh.geometry.setAttribute('position', new Float32BufferAttribute(pos, 3));
  }
  return { mesh, mat, build };
}

// ---------------------------------------------------------------- one mount's weather
// P: the sky driver's parts { scene, camera, renderer, lights, place, camBase, lookBase, STILL, compass(bearing, out) }
export function makeWeather(P, clock, region) {
  const { scene, camera, renderer } = P;
  const hints = Object.assign({ wetFloor: 1 }, hintsOf(clock.place), P.place.weather);
  const cur = Object.assign({}, ZERO), tgt = Object.assign({}, ZERO);
  let started = false, live = false, ownSky = 0, reach = hints.subject ?? MathUtils.clamp(P.camBase.distanceTo(P.lookBase), 40, 1500), reached = hints.subject != null, parts = null, first = true, key = '';
  let dry = 0; const props = (m) => renderer.properties.get(m);
  const wind = new Vector3(), windTo = new Vector3(), tmpC = new Color(), mistC = new Color(), fogC = new Color();
  const phone = Math.min(innerWidth, innerHeight) < 600 || matchMedia?.('(pointer: coarse)').matches;
  // the veil and the lightning are cheap and made at once; the rest when the weather first turns
  const veil = new Mesh(new SphereGeometry(780, 32, 16), veilMaterial()); veil.renderOrder = -7; veil.frustumCulled = false; veil.visible = false; veil.userData.noShelter = true; scene.add(veil);
  const bolt = makeBolt(scene);
  let flash = 0, flashT = 0, nextStrike = 4, strikes = [], boltDir = new Vector3(), rnd = mulberry(1234);
  const lightStash = new Map();
  // leaves cut out with alpha-to-coverage leave part-clear pixels in the canvas, and the page's dark ground shows through
  // them: unseen in dark leaves, black specks once fog or snow pales them. One last triangle makes every pixel opaque.
  const seal = new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), new ShaderMaterial({
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); }', fog: false, toneMapped: false,
    transparent: true, depthTest: false, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: ZeroFactor, blendDst: OneFactor, blendSrcAlpha: OneFactor, blendDstAlpha: ZeroFactor }));
  seal.frustumCulled = false; seal.renderOrder = 1e9; seal.visible = false; seal.userData.noShelter = true; scene.add(seal);

  // the first weather of a running view waits for its shaders (weather/ahead.js); till then the one before stays (`held`) and the
  // clock says so (get().waiting: the sign on the weather button). A view that opens in a weather has it at once.
  let coming = null, held = null, before = clock._st.weather;
  const plainState = (w) => ({ name: w.name, over: { ...w.over } }), wanted = () => held || clock._st.weather;
  const me = {}, waits = clock._st.waits ||= new Map();   // which views wait, and when each last said so (one put to sleep says no more)
  function tell(on) {
    const now = performance.now(), n = waits.size; if (on) waits.set(me, now); else waits.delete(me);
    for (const [k, t] of waits) if (now - t > 1000) waits.delete(k);
    if (!!n !== !!waits.size) clock.tell?.('weather-wait');
  }
  function* getReady() {
    make(false); yield; const { sh, surf, pr, ahead } = parts;
    pr.build(); yield;
    ahead.add(surf.find(scene, hints.waterline != null)); for (const o of [veil, seal, bolt.mesh, ...Object.values(pr.sys).map((s) => s.m)]) ahead.own(o); ahead.all(sh.mat); yield;
    const asks = ahead.look(); while (asks()) yield;
    while (!ahead.step(8) && !ahead.near()) yield;   // (on a phone what is in view is enough: the rest follows while it rains)
    for (let i = 0; i < 4; i++) { sh.update(scene, centre(), true); yield; }   // (the map the rain and the snow go by)
  }
  function make(rain = true) {
    if (parts) return;
    // a scene with a painted sky sphere of its own: the veil and the bolt go just in front of it and hide it
    ownSky = sceneSkyRadius(scene); if (ownSky) { const d = { value: ownSky * 0.97 }; behind(veil.material, d); behind(bolt.mat, d); }
    const sh = makeShelter(renderer, { span: 420 }); if (hints.waterline != null) sh.U.uHMapFloor.value = hints.waterline;
    const surf = makeSurfaces(sh.U);
    const pr = makePrecip(scene, sh.U, { phone, later: !rain });
    parts = { sh, surf, pr, ahead: makeAhead({ renderer, scene, camera, surf, phone }) };
  }
  function start() {   // at once: when the scene opens in a weather
    if (started) return; started = true; coming = null; held = null;
    make(); parts.ahead.finish(); parts.pr.build(); parts.surf.scan(scene, hints.waterline != null);
  }
  const look = new Vector3(), fwd = new Vector3();
  function centre() {   // the shelter map covers what the view sees: centred ahead of the camera
    fwd.copy(P.lookBase).sub(P.camBase); fwd.y = 0; if (fwd.lengthSq() < 1e-6) fwd.set(0, 0, -1); fwd.normalize();
    return look.copy(camera.position).addScaledVector(fwd, 420 * 0.3);
  }

  const api = {
    blows: windTo,   // the way the wind blows, in the scene (length 1): cloth reads it from scene.userData.weather (src/lib/cloth.js)
    get levels() { return cur; },
    get flash() { return flash; },
    // 0..1: how much the weather's lid hides the sun, moon and stars (a full grey sky, fog, dust, falling snow)
    get hide() { const l = cur, sk = api._lid || 0; return MathUtils.clamp(Math.max(sk, l.fog * 1.1, l.dust, l.rain * 0.9, l.snow * 1.2, l.storm, l.hail), 0, 1); },
    get active() { return live; },
    get parts() { return parts; },
    get reach() { return reach; },   // the distance of the view's subject (scene units): sets how thick the air is
    strike() { nextStrike = 0; },   // a lightning strike now (for checking by eye, ?debug=1)
    // the sky weather this weather wants (null: the clock's own cloud mode)
    sky() { return resolveWeather(clock.place, clock._st.date, wanted(), region).sky; },
    // how many times thicker the scene's fog gets (visibility)
    fogK() {   // (the scene's own aerial perspective; the weather's air is extinction() below)
      const l = cur; return 1 + l.fog * 0.5 + l.mist * 0.15 + l.rain * 0.3 + l.hail * 0.2 + l.snow * (0.2 + 0.4 * l.wind) + l.dust * 0.5;
    },
    // the weather's air, per scene unit, set by how much of the view's subject it hides (scenes differ in scale and in
    // how far their subject stands: a village across a valley must still show through rain, faintly through fog):
    // at the subject's distance, dense fog hides ~80% (~88% at night: lamps have their own rule, FRAG_GLOW in surfaces.js), a blizzard ~75%, a dust storm ~75%, heavy rain ~40%, snow ~35%
    extinction(night = 0) {
      const l = cur, D = reach;
      const keep = (1 - (0.8 + 0.08 * night * l.fog) * Math.pow(l.fog, 0.7)) * (1 - 0.4 * l.rain) * (1 - 0.25 * l.hail) * (1 - (0.3 + 0.45 * l.wind) * l.snow) * (1 - 0.75 * l.dust);
      return -Math.log(Math.max(0.02, keep)) / D;
    },
    // light under the weather: the grade (every lit material) darker under rain clouds, in a storm, in dust
    grade(air) {
      const l = cur, day = 1 - air.night;
      const k = 1 - day * (0.3 * l.storm + 0.14 * l.rain + 0.1 * l.snow + 0.12 * l.fog + 0.18 * l.dust);
      air.grade.multiplyScalar(k);
      if (l.dust > 0.01) air.grade.lerp(tmpC.setRGB(1.0, 0.84, 0.62).multiply(air.grade), 0.5 * l.dust * day);
      if (flash > 0.001) air.grade.addScalar(flash * 1.6);
    },
    // per frame, before the scene's colours
    tick(dt) {
      let w = resolveWeather(clock.place, clock._st.date, clock._st.weather, region);
      if (!started && !first && !P.STILL) {
        // (fair again before it came: nothing more is made. Till 27 Dec 2026 the rest was, 60 shaders on a phone, and the opening view stood at 13 pictures a second for it)
        const turns = !isClear(hints.noSnow ? { ...w.levels, snowCover: 0 } : w.levels);
        if (turns) coming ||= getReady(); if (!turns) held = null; else held ||= plainState(before);
        if (coming && turns && coming.next().done) { coming = null; started = true; held = null; }
        if (held) w = resolveWeather(clock.place, clock._st.date, held, region);
      }
      if (!held) before = plainState(clock._st.weather);
      if (held || waits.size) tell(!!held);
      api._lid = w.sky && ['overcast', 'nimbostratus', 'nimbostratus-dark', 'storm', 'snow-sky', 'fog', 'dust-storm'].includes(w.sky) ? 1 : 0;
      Object.assign(tgt, w.levels);
      if (hints.noSnow) tgt.snowCover = 0;
      // dry for some seconds: the materials get their own, lighter shaders back; the next weather waits the moment until they have its shaders again (surfaces.js)
      let k = first || P.STILL ? 1 : 1 - Math.exp(-dt * 1.2);
      if (started && !P.STILL) { const wet = !isClear(tgt) || live; dry = wet ? 0 : dry + dt; if (!wet) { if (dry > 3) parts.surf.wear(false, 2, props); } else if (!parts.surf.wear(true, 12, props)) k = 0; }
      for (const n of LEVELS) { cur[n] += (tgt[n] - cur[n]) * k; if (Math.abs(cur[n] - tgt[n]) < 1e-3) cur[n] = tgt[n]; }
      cur.windDir = tgt.windDir; first = false;
      live = !isClear(cur) || flash > 0;
      if (live) start();
      // the wind as a vector in the scene: blowing TO (bearing + 180), up to ~18 m/s
      P.compass(cur.windDir + 180, windTo); wind.copy(windTo).multiplyScalar(18 * cur.wind * cur.wind + 2 * cur.wind);
      // lightning: strikes come every few seconds in a storm, each a few flickers over half a second
      flash = 0;
      if (cur.storm > 0.05 && !P.STILL) {
        if ((nextStrike -= dt) <= 0) { nextStrike = (3 + rnd() * 10) / (0.4 + cur.storm); flashT = 0; strikes = [0, 0.07 + rnd() * 0.05, 0.18 + rnd() * 0.1, rnd() < 0.5 ? 0.34 + rnd() * 0.1 : 9];
          const rel = (rnd() - 0.5) * 70, dist = 0.45 + rnd() * 0.4; P.compass(P.heading() + rel, boltDir); boltDir.multiplyScalar(dist);
          bolt.build(rnd); flashT = 0.0001; api._near = rnd(); }
        if (flashT > 0) {
          flashT += dt; for (const s of strikes) { const a = flashT - s; if (a >= 0) flash += Math.exp(-a * 22) * (a < 0.012 ? a / 0.012 : 1); }
          flash *= 0.55 + 0.45 * (api._near || 0.5); flash = Math.min(1.2, flash) * cur.storm;
          if (flashT > 1.2) flashT = 0;
        }
      }
    },
    // after the scene's applyColors: fog colour and thickness are done by the sky; here the air's colour, the lights
    afterColors(air, col) {
      const l = cur, f = scene.fog;
      // the colour of the air: grey-white in fog and mist (lit by the sky), blue-grey in rain, tan in dust
      const sky = tmpC.copy(air.sky3).lerp(air.sky2, 0.3), dull = MathUtils.clamp(Math.max(l.rain * 1.3, l.snow, l.storm, l.hail), 0, 1) * (1 - l.fog) * (1 - l.dust);
      const lum = (sky.r * 0.3 + sky.g * 0.55 + sky.b * 0.15) * (1 - 0.36 * dull);   // under rain or snow clouds the horizon is duller: the far land fades into it
      const n = air.night; fogC.setRGB(lum * (1 - 0.14 * n), lum * (1.01 - 0.04 * n), lum * (1.04 + 0.16 * n));
      if (l.rain + l.storm > 0.01) fogC.lerp(tmpC.setRGB(lum * 0.86, lum * 0.92, lum * 1.0), Math.min(1, l.rain + l.storm) * 0.6);
      if (l.dust > 0.01) fogC.lerp(tmpC.setRGB(lum * 1.15, lum * 0.92, lum * 0.66), l.dust);
      const ak = MathUtils.clamp(l.fog * 0.95 + l.mist * 0.5 + l.rain * 0.55 + l.snow * 0.6 + l.dust * 0.95 + l.storm * 0.3, 0, 1);
      if (f && ak > 0.001) f.color.lerp(fogC, ak);
      mistC.copy(f ? f.color : fogC).lerp(fogC, 0.5);
      // under rain clouds, fog or dust the sun's direct light fades (softer shadows); the sky's light stays
      const over = MathUtils.clamp(Math.max(l.rain * 1.2, l.snow * 1.1, l.fog, l.storm, l.dust * 0.9, l.hail), 0, 1);
      if (over > 0.001 || lightStash.size) {
        if ((api._litT = (api._litT || 0) - 1) <= 0) { api._litT = 120; api._lights = []; scene.traverse((o) => { if (o.isDirectionalLight) api._lights.push(o); }); }
        for (const o of api._lights) {
          let s = lightStash.get(o); if (!s || Math.abs(o.intensity - s.set) > 1e-6) { s = { base: o.intensity }; lightStash.set(o, s); }
          s.set = o.intensity = s.base * (1 - 0.88 * over) + (o === P.lights.key || o === P.lights.back ? flash * 2.5 : 0); }
        P.lights.hemi.intensity *= 1 + 0.25 * over + flash * 2; if (flash) P.lights.hemi.intensity += flash * 0.6 * (!P.lights.key.visible + !P.lights.back.visible);   // (lamps taken out of the shaders, dark-lamps.js: their share of the lightning, a quarter of 2.5 as an even light)
      }
      // the veil: how much of the far land and the sky the air hides
      const vk = MathUtils.clamp(l.fog * 1.5 + l.dust * 0.85 + l.rain * 0.6 + l.storm * 0.3 + l.snow * (1.25 - 0.25 * l.wind) + l.mist * 0.2 + l.hail * 0.25, 0, 1);
      const top = MathUtils.clamp(l.fog * 0.85 + l.dust * 0.5 + l.snow * 0.2 + l.rain * 0.12 + l.storm * 0.15, 0, 0.96);
      const vm = veil.material.uniforms;
      vm.col.value.copy(f ? f.color : fogC); vm.k.value = vk; vm.top.value = top;
      vm.flash.value.setRGB(0.75, 0.8, 1.0).multiplyScalar(flash * 1.4); vm.flashDir.value.copy(boltDir).normalize();
      vm.deep.value = 0.35 * (1 - 0.9 * l.fog);
      vm.lid.value = ownSky ? 0.985 * Math.max(MathUtils.smoothstep(over, 0.02, 0.25), MathUtils.smoothstep(l.mist, 0.3, 0.6) * 0.5) : 0;
      api._over = over;
      veil.visible = vm.lid.value > 0.003 || vk > 0.003 || top > 0.003 || flash > 0.001;
    },
    update(t, dt, cam, air, col, bright) {   // bright: toward the sun, or the moon at night
      veil.position.copy(cam.position); seal.visible = live;
      // the bolt: a ribbon facing the camera, standing on the horizon in the strike's direction
      const bv = flash > 0.08 && flashT > 0 && flashT < 0.6;
      bolt.mesh.visible = bv;
      if (bv) { const D = 700, Hh = 260; bolt.mesh.position.copy(cam.position).addScaledVector(boltDir.clone().setY(0).normalize(), D); bolt.mesh.position.y = cam.position.y - 20;
        bolt.mesh.scale.set(Hh, Hh, 1); bolt.mesh.lookAt(cam.position.x, bolt.mesh.position.y, cam.position.z); bolt.mat.opacity = Math.min(1, flash * 1.5); }
      if (!started) return;
      const { sh, surf, pr, ahead } = parts;
      if (!live) { pr.hide(); const U = surf.U; U.uWx.value.set(0, 0, 0, 0); U.uWxWind.value.w = 0; U.uWx2.value.x = 0; return; }
      if (ahead.left) ahead.step(4);
      // materials a scene adds later get the weather too; the shelter map follows the camera (explore mode)
      let force = false;
      if ((api._scanT = (api._scanT || 0) - dt) <= 0) {
        api._scanT = 2; if (P.STILL) surf.scan(scene, hints.waterline != null); else ahead.add(surf.find(scene, hints.waterline != null));
        // a scene that loads parts later (terrain tiles, far buildings): the shelter map is drawn again
        let n = 0; scene.traverse((o) => { if (o.isMesh && o.visible) n++; });
        if (n !== api._meshes) { force = api._meshes != null; api._meshes = n; if (force) sh.reset(); }
      }
      sh.update(scene, centre(), force);
      if (!reached) { const D = sh.subject(cam); if (D != null) { reach = MathUtils.clamp(D, 40, 1500); reached = true; } }
      const l = cur, U = surf.U, n = air.night;
      cam.updateMatrixWorld(); U.uWxCam.value.copy(cam.matrixWorld);
      const frost = Math.max(l.snowCover * 0.55, l.snow * 0.4, l.hail * 0.3);
      U.uWx.value.set(l.wetness * (1 - 0.6 * l.snowCover), l.snowCover, frost, Math.max(l.mist * (1 - 0.6 * l.fog), l.fog * 0.3));
      const baseY = hints.mistBase ?? Math.min(P.lookBase.y, cam.position.y) - 6;
      U.uWx2.value.set(Math.max(l.rain, l.hail * 0.5), t, baseY, hints.mistHeight ?? 18 + 50 * l.mist);
      // mist reach: at the subject's distance a full mist (in the low ground, where it lies) hides about 60%
      const Dm = reach;
      U.uWx3.value.set(hints.snowLine ?? -1e5, hints.snowBlend ?? 30, hints.wetFloor, 0.9 / Dm);
      const wl = Math.hypot(windTo.x, windTo.z) || 1; U.uWxWind.value.set(windTo.x / wl, windTo.z / wl, 0, l.wind);
      U.uWxSkyT.value.copy(air.sky2).multiplyScalar(0.75); U.uWxSkyH.value.copy(air.sky3).multiplyScalar(0.8);
      if (flash > 0) { U.uWxSkyT.value.addScalar(flash * 0.8); U.uWxSkyH.value.addScalar(flash * 0.8); }
      U.uWxMist.value.copy(mistC);
      veil.material.uniforms.drift.value.set(windTo.x, windTo.z).multiplyScalar(t * 0.0006 * (0.3 + l.wind));
      U.uWxSnowLit.value.copy(air.sky2).lerp(tmpC.setRGB(1, 1, 1), 0.7).multiplyScalar(0.95 * (1 - 0.88 * n)).multiply(air.grade);
      // in falling snow the far mountains stay as pale shapes (a blizzard, fog and dust hide them)
      const hold = 0.36 * MathUtils.smoothstep(l.snow, 0, 0.3) * (1 - l.wind) * (1 - MathUtils.smoothstep(l.fog, 0.1, 0.4)) * (1 - l.dust), sl = Math.hypot(bright?.x || 0, bright?.z || 0) || 1;
      veil.material.uniforms.back.value = hold > 0.02 ? 1 : 0.9999;   // (the veil then lies on the sky alone: the land has its own air)
      U.uWxFar.value.set(1 - hold, l.fog, (bright?.x || 0) / sl, (bright?.z || 0) / sl);
      U.uWxAir.value.set(api.extinction(n), n, api._over || 0, hints.waterline ?? -1e5);
      const light = MathUtils.clamp(1 - n * 0.93 + flash, 0, 1.5);
      const sz = renderer.getDrawingBufferSize(tmpV2);
      pr.update(cam, sz.x, sz.y, l, wind, t, light);
    },
    // before the shaders of `o` are made ahead of need (src/warm.js): a part that comes while the weather is on, or a whole
    // view made while another one is shown, gets its weather first
    prepare(o) { if (P.STILL) return; if (o !== scene) { if (started && dry <= 3) parts.surf.scan(o, hints.waterline != null); } else if (first && !isClear(resolveWeather(clock.place, clock._st.date, clock._st.weather, region).levels)) { start(); parts.ahead.all(parts.sh.mat, true); } },
    dispose() {
      tell(false); coming = null;
      scene.remove(veil); veil.geometry.dispose(); veil.material.dispose(); scene.remove(bolt.mesh); scene.remove(seal); seal.geometry.dispose(); seal.material.dispose();
      if (parts) { parts.ahead.dispose(); parts.pr.dispose(); parts.sh.dispose(); }
    },
  };
  scene.userData.weather = api;
  return api;
}
const tmpV2 = new Vector2();
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
