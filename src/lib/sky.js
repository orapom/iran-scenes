// A shared, real sky for every scene: the sun and moon where they really stand for the place and moment (local time),
// the moon's true phase with its lit side turned toward the sun and earthshine on a thin crescent, the stars and
// planets by date, the Milky Way, and clouds by region and season; the light on the land follows the time of day
// continuously (night, blue hour, dawn, golden hour, noon, sunset, dusk). See src/lib/sky/README.md.
//
//   import { forPlace } from '../lib/sky.js';
//   const sky = forPlace(byId('damavand'), { date: '2026-03-21', time: '17:40', clouds: 'fair' });
//   const view = mount(el, sceneModule, { sky });          // the engine's opt-in hook (src/engine.js, `opts.sky`)
//   sky.set({ time: '06:10' }); sky.play(); sky.pause(); sky.step(15); sky.jump('night'); sky.on((s) => ...);
//   sky.at() → { sun: { alt, az }, moon: { alt, az, illum, phase, age }, ... } (pure astronomy, no engine needed)
import { Vector3, Color, Matrix4, Quaternion, ShaderMaterial, MathUtils } from 'three';
import { bodies, localToUtc, utcToLocal, utcOffset, planets, daysJ2000, phaseName, sunDay } from './sky/astro.js';
import { airColors, newAir, skyMaterial, nightOf, moonlight } from './sky/atmosphere.js';
import { makeStars } from './sky/stars.js';
import { makeClouds, SHAPE } from './sky/clouds.js';
import { puffStep } from './sky/puffs.js';
import { weatherFor, mulberry, PRESETS, WEATHERS, presetOf, MODES } from './sky/presets.js';
import { makeGrade } from './sky/grade.js'; import { arrivals } from './sky/come.js';
import { roomField } from './sky/rooms.js';
import { HEADINGS } from './sky/headings.js';
import { darknessOf, nightSky, DARKNESS, BORTLE } from './sky/darkness.js';
import { makeWeather, resolveWeather } from './weather.js';
let rounds = 0;

export { bodies, localToUtc, utcToLocal, utcOffset, phaseName, sunDay, PRESETS, WEATHERS, presetOf, nightOf, MODES, darknessOf, DARKNESS, BORTLE };
const RAD = Math.PI / 180;
const pad = (n) => String(n).padStart(2, '0');
export const fmtTime = (m) => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
export const parseTime = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? Math.min(1439, +m[1] * 60 + +m[2]) : null; };
const addDays = (date, n) => { const t = new Date(date + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const smooth = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// for a scene's own lamps: 0 by day, 1 once the sun is 4° down (they come on as the sun sets)
export const lampsOn = (state) => smooth(4, -4, state?.sunAlt ?? 90);

// ================================================================= the clock (one per page; shared by every mount)
export function forPlace(place, opts = {}) {
  const country = place?.country || 'IR', lat = place?.lat ?? 32.4, lon = place?.lon ?? 53.7;
  const now = utcToLocal(Date.now(), country);
  const st = {
    date: /^\d{4}-\d{2}-\d{2}$/.test(opts.date || '') ? opts.date : now.date,
    minutes: parseTime(opts.time) ?? (typeof opts.minutes === 'number' ? opts.minutes : now.minutes),
    playing: false, speed: opts.speed || 15,          // minutes of sky per second while playing
    clouds: opts.clouds || 'fair', fair: opts.fair || null, exact: exactly(opts.exact), tween: null,
    // the weather (src/lib/weather.js): a preset name and levels over it
    weather: wxState(opts.weather),
  };
  const subs = new Set(), drivers = new Set();
  const emit = (why) => { for (const f of subs) f(api.get(), why); for (const d of drivers) d.kick(); };
  const api = {
    place, lat, lon, country,
    // waiting: a weather was chosen that is still being made ready (weather.js); 'weather-wait' says when that begins and ends
    tell(why) { const g = api.get(); for (const f of subs) f(g, why); },
    get() { const b = api.at(); return { waiting: !!st.waits?.size, date: st.date, minutes: st.minutes, time: fmtTime(st.minutes), playing: st.playing, speed: st.speed, clouds: st.clouds, exact: st.exact, sunAlt: b.sun.alt, moon: b.moon, night: nightOf(b.sun.alt), phase: phaseName(b.moon.phase), weather: api.weather() }; },
    // the weather now: { name, over, levels, base, sky, real } (real: what "real for the date" drew)
    weather() { return { over: { ...st.weather.over }, ...resolveWeather(place, st.date, st.weather, presetOf(place)) }; },
    utc() { return localToUtc(st.date, st.minutes, country); },
    at(ms = api.utc()) { return bodies(ms, lat, lon); },
    set(o = {}) {
      if (o.date && /^\d{4}-\d{2}-\d{2}$/.test(o.date)) st.date = o.date;
      const m = o.time != null ? parseTime(o.time) : o.minutes;
      if (m != null && !Number.isNaN(m)) st.minutes = MathUtils.clamp(m, 0, 1439.99);
      if (o.clouds) st.clouds = o.clouds;
      if (o.weather !== undefined) st.weather = wxState(o.weather);
      if (o.wx !== undefined) st.weather = { name: st.weather.name, over: o.wx ? { ...st.weather.over, ...o.wx } : {} };
      if (o.exact != null) st.exact = exactly(o.exact);
      if (!o.keepTween) st.tween = null;
      emit(o.why || 'set');
    },
    play(speed) { if (speed) st.speed = speed; st.playing = true; st.tween = null; emit('play'); },
    pause() { st.playing = false; emit('pause'); },
    toggle() { st.playing ? api.pause() : api.play(); },
    step(min) { st.tween = null; let m = st.minutes + min, d = st.date; while (m >= 1440) { m -= 1440; d = addDays(d, 1); } while (m < 0) { m += 1440; d = addDays(d, -1); } st.date = d; st.minutes = m; emit('step'); },
    stepDays(n) { st.date = addDays(st.date, n); emit('date'); },
    // the day/night button: run quickly forward to noon or to 22:00 (1.2 s), through dusk or dawn on the way
    jump(theme, animate = true) {
      const to = theme === 'night' ? 22 * 60 : 12 * 60;
      if (!animate) { st.minutes = to; st.tween = null; emit('jump'); return; }
      let span = to - st.minutes; if (span < 0) span += 1440;
      st.tween = { from: st.minutes, span, t: 0, dur: 1.2 }; st.playing = false; emit('jump');
    },
    on(f) { subs.add(f); return () => subs.delete(f); },
    // advance the clock (called by the engine's frame through a driver; once per frame across all mounts)
    tick(dt) {
      const now = performance.now(); if (now - (api._last || 0) < 4) return; api._last = now;   // two mounts (an era cross-fade): once a frame
      if (st.tween) {
        const tw = st.tween; tw.t = Math.min(tw.dur, tw.t + dt); const k = tw.t / tw.dur, e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        let m = tw.from + tw.span * e; if (m >= 1440) { m -= 1440; if (!tw.wrapped) { tw.wrapped = true; st.date = addDays(st.date, 1); } }
        st.minutes = m; if (k >= 1) st.tween = null;
        for (const f of subs) f(api.get(), st.tween ? 'tween' : 'tween-end');
      } else if (st.playing) {
        st.minutes += dt * st.speed;
        if (st.minutes >= 1440) { st.minutes -= 1440; st.date = addDays(st.date, 1); }
        for (const f of subs) f(api.get(), 'tick');
      }
    },
    get running() { return st.playing || !!st.tween; },
    _st: st,
    // the engine's hook: called once per mount with the engine's parts; returns the per-mount driver
    attach(parts) { const d = makeDriver(api, st, parts); drivers.add(d); d.onDispose = () => drivers.delete(d); return d; },
  };
  return api;
}

const exactly = (v) => v === 'sun' ? 'sun' : !!v;   // true: the sun and the moon at their true places; 'sun': only the drawn sun, in the set view
const wxState = (w) => typeof w === 'string' ? { name: w, over: {} } : w && typeof w === 'object' ? { name: w.name || 'fair', over: { ...(w.over || {}) } } : { name: 'fair', over: {} };

// ================================================================= one mount's sky
const MOON_TINT = [[-1, '#ff9a50'], [1, '#ffb070'], [4, '#ffd09a'], [9, '#ffe6c4'], [18, '#f6efe2'], [90, '#eeece4']].map(([a, c]) => [a, new Color(c)]);
const SUNC = [[-3, '#ff4a18'], [-1, '#ff6a2c'], [1, '#ff9450'], [3, '#ffb878'], [7, '#ffd6a4'], [15, '#ffecd0'], [30, '#fff4e4'], [90, '#fff8ec']].map(([a, c]) => [a, new Color(c)]);
const tab = (t, a, out) => { if (a <= t[0][0]) return out.copy(t[0][1]); for (let i = 1; i < t.length; i++) if (a <= t[i][0]) return out.copy(t[i - 1][1]).lerp(t[i][1], (a - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return out.copy(t[t.length - 1][1]); };

function moonMaterial(map) {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { map: { value: map }, L: { value: new Vector3(0, 0, 1) }, tint: { value: new Color(1, 1, 1) }, bright: { value: 1 }, earth: { value: 0 }, day: { value: 0 }, opacity: { value: 1 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN, vV; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 L, tint; uniform float bright, earth, day, opacity; varying vec2 vUv; varying vec3 vN, vV;
      void main(){
        vec3 n = normalize(vN), v = normalize(vV);
        float mu0 = dot(n, normalize(L)), mu = max(dot(n, v), 0.0);
        float lit = mu0 > 0.0 ? 2.0 * mu0 / (mu0 + mu + 0.05) : 0.0;        // Lommel-Seeliger: a full moon is bright to its edge
        lit *= smoothstep(-0.02, 0.06, mu0);                                 // the terminator, softened by the relief
        vec3 alb = texture2D(map, vUv).rgb;
        vec3 c = alb * tint * lit * bright * 0.82 + alb * vec3(0.5, 0.58, 0.75) * earth * (1.0 - smoothstep(-0.05, 0.1, mu0));
        float edge = smoothstep(0.0, 0.12, mu);                              // a soft rim, no hard pixel edge
        float a = mix(1.0, clamp(lit * 0.55, 0.0, 0.85), day) * edge * opacity;
        gl_FragColor = vec4(c * mix(1.0, 1.1, day), a);
        #include <colorspace_fragment>
      }`,
  });
}

function makeDriver(clock, st, P) {
  const { scene, camera, renderer, col, place, skyDome, lights, bodies: B } = P;
  const pl = clock.place || {}, opt = Object.assign({}, HEADINGS[pl.id], place.sky);
  // keep: the scene keeps its own hand-made look (the desert's): the engine's deep navy night with its dense stars and
  // Milky Way even under the moon, the old pale glow round the sun and moon, the old soft clouds on a clear day; the
  // sun, the moon, their phase, the hours between and the weather stay real.
  const keep = !!opt.keep;
  // how dark the place's sky is (Bortle class, src/lib/sky/darkness.js): star limit, Milky Way, moon wash, city glow, dry air
  const dk = darknessOf(pl, { bortle: opt.bortle, lim: opt.lim, dry: opt.dry });
  // over a lit city the sky is nearly black and hardly coloured (the night photos of six places, see README); a scene may choose the glow over the roofs itself
  const CITY3 = new Color('#141821'), CITY2 = new Color('#0a0d14'), CITY1 = new Color('#06080d'), CLOUDLIT = new Color('#5c4a3e'), cg = opt.cityGlow ?? {}, cityCol = new Color(cg.color ?? '#25221e').multiplyScalar(cg.k ?? 1);
  let hazeNow = 0;
  const air = newAir(), tmpC = new Color(), tmpC2 = new Color();
  const gradeU = { value: new Color(1, 1, 1) };
  const rooms = opt.rooms ? (opt.rooms.uniforms ? opt.rooms : roomField(opt.rooms)) : null;   // rooms the hour's colour hardly gets into (sky/rooms.js)
  const scan = makeGrade(gradeU, rooms), come = arrivals(scene); scan(scene); let scanT = 0;

  // the engine's sky dome gets the real sky's material; its four drifting clouds and old star sphere are hidden
  const sMat = skyMaterial(air); sMat.uniforms.cityCol.value.copy(cityCol); const oldSky = skyDome.material; skyDome.material = sMat;
  const oldClouds = (on) => { for (const c of P.clouds) c.visible = on; };
  oldClouds(false);
  const stars = makeStars(scene, P.rng), cl = makeClouds(scene);
  const oldMoonMat = B.moon.material, mMat = moonMaterial(B.moonMat.emissiveMap); B.moon.material = mMat;

  // ---------------------------------------------------------------- the view's compass
  const fwd = new Vector3(), hfwd = new Vector3(), right = new Vector3(), UP = new Vector3(0, 1, 0);
  let heading = 180, pitch = 0;
  function frame() {
    fwd.copy(P.lookBase).sub(P.camBase).normalize(); pitch = Math.asin(MathUtils.clamp(fwd.y, -1, 1)) / RAD;
    hfwd.set(fwd.x, 0, fwd.z).normalize(); right.set(-hfwd.z, 0, hfwd.x);
    if (opt.heading != null) heading = opt.heading;
    else if (opt.sunAt != null) {   // the scene's sun point (sky.ndc) is known to stand at this bearing
      const d = P.bodyDir, rel = Math.atan2(d.dot(right), d.dot(hfwd)) / RAD; heading = opt.sunAt - rel;
    } else heading = 180;
  }
  frame();
  const dirOf = (alt, rel, out) => { const a = alt * RAD, r = rel * RAD; return out.copy(hfwd).multiplyScalar(Math.cos(r) * Math.cos(a)).addScaledVector(right, Math.sin(r) * Math.cos(a)).addScaledVector(UP, Math.sin(a)); };
  const wrap = (x) => ((x + 540) % 360) - 180;
  // the weather (src/lib/weather.js): its own driver, run from this one's hooks
  const W = makeWeather({ scene, camera, renderer, lights, place, camBase: P.camBase, lookBase: P.lookBase, STILL: P.STILL,
    compass: (bearing, out) => dirOf(0, wrap(bearing - heading), out), heading: () => heading }, clock, presetOf(pl));
  const knee = (x, max) => { const s = Math.sign(x), a = Math.abs(x), k = 0.72 * max; return a <= k ? x : s * (k + (max - k) * Math.tanh((a - k) / (max - k))); };
  // The project's rule: the sun by day and the moon by night stay in the frame. A body whose real place is outside the
  // view keeps its real height but is turned into the frame: an azimuth behind the camera is mirrored to the front
  // (so it still rises on one side and sets on the other), then everything is eased into the view's width, and a body
  // higher than the top of the frame is eased down under it. A scene (or the clock) can ask for `exact` places instead.
  // This is only for the set view: while the visitor explores (`walk` 0 → 1) both go to their true places, or, where
  // the scene's own light comes from elsewhere, to the light's bearing (settle(), below).
  const both = () => st.exact === true || (!!opt.exact && opt.exact !== 'sun');
  const sunOnly = () => !both() && (st.exact === 'sun' || opt.exact === 'sun');
  let walk = 0;
  function shown(alt, az, margin, out, info) {
    const rel = wrap(az - heading);
    if (both() || walk === 1) { info.rel = rel; info.alt = alt; info.moved = false; return dirOf(alt, rel, out); }
    const vh = camera.fov / 2, hh = Math.atan(Math.tan(vh * RAD) * camera.aspect) / RAD;
    let r = Math.abs(rel) > 90 ? Math.sign(rel) * 180 - rel : rel;
    r = knee(r, Math.max(4, hh - margin * 2));   // further from the side edges, where a wide lens stretches a round body
    const top = Math.max(6, pitch + vh - margin);
    let a = alt <= 0 ? alt : (alt < 0.72 * top ? alt : knee(alt, top));
    if (walk) { const e = smooth(0, 1, walk); r += wrap(rel - r) * e; a += (alt - a) * e; }
    info.rel = r; info.alt = a; info.moved = Math.abs(r - rel) > 0.5 || Math.abs(a - alt) > 0.5;
    return dirOf(a, r, out);
  }
  function stepWalk(dt) {   // 1.2 s from the set view's places to the true ones and back (at once: another era's view takes over)
    const w = place.exploring?.() || 0, to = w ? 1 : 0; if (walk === to) return;
    walk = P.STILL || w === 2 ? to : MathUtils.clamp(walk + Math.sign(to - walk) * dt / 1.2, 0, 1);
  }
  // the bearing (° right of the view's centre) of the light that lights the scene: its strongest directional light, one that
  // casts shadows first; the engine's two fill lights count only once a scene has aimed them. null: none, or straight above
  const suns = [], lp = new Vector3(), lq = new Vector3(); let sunsT = 0;
  const FILL = [[P.lights.back, new Vector3(-20, 30, -80)], [P.lights.key, new Vector3(30, 40, 40)]];
  function lightRel(dt) {
    if ((sunsT -= dt) <= 0) { sunsT = 2; suns.length = 0; scene.traverse((o) => { if (o.isDirectionalLight) suns.push(o); }); }
    let best = null, most = 0.01;
    for (const o of suns) {
      if (FILL.some(([l, at]) => o === l && o.position.equals(at))) continue;
      let seen = true; for (let p = o; p; p = p.parent) if (!p.visible) seen = false;
      const k = o.intensity * (o.castShadow ? 10 : 1); if (seen && k > most) { most = k; best = o; }
    }
    if (!best) return null;
    best.updateWorldMatrix(true, false); best.target.updateWorldMatrix(true, false);
    lp.setFromMatrixPosition(best.matrixWorld).sub(lq.setFromMatrixPosition(best.target.matrixWorld)).normalize();
    return Math.hypot(lp.x, lp.z) < 0.05 ? null : Math.atan2(lp.dot(right), lp.dot(hfwd)) / RAD;
  }
  // where the bodies are drawn: as given to the scene (`sky.sunDir`, which the scene may have moved), but the sun at its
  // true place with `exact: 'sun'`, and on foot both where the light comes from, so that shadows fall away from them
  function settle(dt) {
    draw.sun.copy(show.sun); draw.moon.copy(show.moon); mDraw.rel = mInfo.rel; mDraw.alt = mInfo.alt;
    if (sunOnly()) draw.sun.copy(real.sun);
    if (!walk) return;
    const e = smooth(0, 1, walk), lit = lightRel(dt);
    const go = (d, body, share) => {   // share: how far this body is the one that lights the scene
      const r0 = Math.atan2(d.dot(right), d.dot(hfwd)) / RAD, a0 = Math.asin(MathUtils.clamp(d.y, -1, 1)) / RAD;
      let r1 = wrap(body.az - heading);
      if (lit != null) { const off = wrap(lit - r1); r1 += off * share * smooth(1, 3, Math.abs(off)); }   // (a scene's light may lag a little behind the sun)
      const r = r0 + wrap(r1 - r0) * e, a = a0 + (body.alt - a0) * e; dirOf(a, r, d); return [r, a];
    };
    go(draw.sun, b.sun, 1); [mDraw.rel, mDraw.alt] = go(draw.moon, b.moon, smooth(-3, -6, b.sun.alt));
  }

  // ---------------------------------------------------------------- weather
  let wx = null, wxKey = '', shapeList = [];
  function setWeather() {
    const wsky = W.sky();   // rain, snow, storm or dust bring their own sky; else the picker's cloud mode
    const key = `${st.date}|${st.clouds}|${wsky}`; if (key === wxKey) return; wxKey = key;
    // the scene's own fair sky (`sky: { clouds }` from build) stands for the default; the picker's other modes override it
    wx = weatherFor(pl, st.date, { clouds: wsky || (st.clouds === 'fair' ? opt.clouds || st.fair || 'fair' : st.clouds), preset: opt.preset });
    if (wsky && wsky !== 'auto') wx = { ...wx, morning: false, fog: Math.min(wx.fog || 1, 1.25) };   // the weather's fog stays all day; its thickness is the weather's own air (extinction)
    const r = mulberry(wx.seed ^ 0x9e37);
    const wdir = r() * Math.PI * 2, wsp = 0.004 + r() * 0.01;   // km per sky-second
    wx.wind = [Math.cos(wdir) * wsp, Math.sin(wdir) * wsp]; wx.off = [r() * 500, r() * 500];
    wx.hazeTint = new Color(wx.tint || '#d8dfe6');
    oldClouds(keep && !wx.layers && !wx.shapes && (wx.haze || 0) < 0.3);   // a clear day keeps the scene's old soft clouds
    for (let i = 0; i < 3; i++) { const l = wx.layers?.[i]; if (!l) cl.setLayer(i, 0, 1, 0, 0, 0, 0, 1, 0); }
    // the shaped clouds: directions and sizes from the seed; near ones are higher and bigger, far ones low and small
    shapeList = [];
    for (const s of wx.shapes || []) for (let i = 0; i < s.n; i++) {
      const far = s.far || [4, 40], dist = far[0] + Math.pow(r(), 0.7) * (far[1] - far[0]);
      const w = (s.w[0] + r() * (s.w[1] - s.w[0])) / dist, floor = opt.cloudFloor ?? 1.5;
      // over the scene's own skyline (cloudFloor°, for a view with mountains in it); a cap cloud sits over the peak (opt.cap)
      let el = floor + Math.atan2(s.base, dist) / RAD * (1 - floor / 25), rel0 = r() * 2 - 1, fixed = null;
      if (s.kind === 'lenticular' && opt.cap && i === 0) fixed = opt.cap;
      shapeList.push({ rel0, el, fixed, dist, w, hw: s.hw[0] + r() * (s.hw[1] - s.hw[0]), kind: SHAPE[s.kind], seed: Math.floor(r() * 997) + 1, gate: r(), dir: new Vector3() });
    }
    shapeList.sort((a, b) => b.dist - a.dist);
    P.STILL && P.kick();
  }

  // ---------------------------------------------------------------- per frame
  const lit = new Vector3(), real = { sun: new Vector3(), moon: new Vector3() }, show = { sun: new Vector3(), moon: new Vector3() };   // show: as given to the scene
  const draw = { sun: new Vector3(), moon: new Vector3() }, mDraw = { rel: 0, alt: 0 };   // draw: where they are drawn
  const sInfo = {}, mInfo = {}, q1 = new Quaternion(), q2 = new Quaternion(), ax = new Vector3(), Ld = new Vector3();
  const eqM = new Matrix4(), S = new Matrix4(), Rm = new Matrix4();
  let b = null, plKey = '', skyT = 0, fogStash = null, expStash = null, framedLog = '';
  const state = { t: 0, sunAlt: 0, sunAz: 0, moonAlt: 0, moonAz: 0, moonIllum: 0, moonPhase: 0, night: 0, moonlight: 0, sunDir: show.sun, moonDir: show.moon, realSunDir: real.sun, realMoonDir: real.moon, sunDrawn: draw.sun, moonDrawn: draw.moon, weather: '', date: '', minutes: 0, framed: { sun: false, moon: false } };

  function compute() {
    b = clock.at();
    setWeather();
    const pk = `${st.date}|${Math.floor(st.minutes / 120)}`;
    if (pk !== plKey) { plKey = pk; stars.setPlanets(planets(b.d)); }
    frame();
    dirOf(b.sun.alt, wrap(b.sun.az - heading), real.sun); dirOf(b.moon.alt, wrap(b.moon.az - heading), real.moon);
    shown(b.sun.alt, b.sun.az, 5, show.sun, sInfo); shown(b.moon.alt, b.moon.az, 5, show.moon, mInfo);
    // dry air (deserts, high mountains): the day's haze settles after dark, the night air is clear
    hazeNow = (wx.haze || 0) * (dk.dry ? MathUtils.lerp(1, 0.3, nightOf(b.sun.alt)) : 1);
    const haze = { tint: wx.hazeTint, k: hazeNow };
    airColors(b.sun, b.moon, air, haze, keep);
    // a city's night (Bortle 5-9): nearly black, hardly blue; the shader adds a low glow over the roofs
    const ck = dk.city * air.night;
    if (ck > 0) { const g = 0.94 * ck, m = 1 + 0.25 * air.moonlight; air.sky3.lerp(tmpC.copy(CITY3).multiplyScalar(m), g); air.sky2.lerp(tmpC.copy(CITY2).multiplyScalar(m), g); air.sky1.lerp(tmpC.copy(CITY1).multiplyScalar(m), g); }
    if (wx.dim) { air.grade.lerp(tmpC.setRGB(0.86, 0.88, 0.92), wx.dim * (1 - air.night)); }
    W.grade(air);
    Object.assign(state, { t: b.sun.alt, sunAlt: b.sun.alt, sunAz: b.sun.az, moonAlt: b.moon.alt, moonAz: b.moon.az, moonIllum: b.moon.illum, moonPhase: b.moon.phase, night: air.night, moonlight: air.moonlight, weather: wx.name, date: st.date, minutes: st.minutes });
    state.framed.sun = sInfo.moved && !sunOnly(); state.framed.moon = mInfo.moved;
    const fl = `${state.framed.sun ? 'sun' : ''}${mInfo.moved ? 'moon' : ''}`;
    if (P.debug && fl !== framedLog) { framedLog = fl; if (fl) console.info(`sky: real ${fl.replace('sunmoon', 'sun and moon')} outside the view → turned into the frame (heading ${heading.toFixed(0)}°). exact places: ?exact=1`); }
  }

  Object.defineProperty(state, 'parts', { value: { stars, clouds: cl, air, sky: sMat, darkness: dk, weather: W }, enumerable: false });   // for checking by eye (?debug=1)
  const drv = {
    state, clock, heading: () => heading,
    prepare: (o) => { scan(o); W.prepare(o); },   // the light of the hour in the materials of a part that has just come (before its shaders are made)
    came() { for (const o of come.take()) drv.prepare(o); },   // the same for all that was hung into the scene since (come.js): before each drawing
    kick() { P.kick(); },
    // instead of the engine's day/night ease: the palette and `night` from the clock
    colors(dt) {
      clock.tick(dt);
      W.tick(dt);
      stepWalk(dt);
      compute();
      col.sky1.copy(air.sky1); col.sky2.copy(air.sky2); col.sky3.copy(air.sky3);
      const n = air.night;
      col.hill1.set('#d3dcc6').lerp(tmpC.set('#0a111c'), n).multiply(air.grade); col.hill2.set('#c3cfb3').lerp(tmpC.set('#060a12'), n).multiply(air.grade);
      col.bird.set('#2b2a26').lerp(tmpC.set('#cfd8e6'), n); col.moon.set('#e4e6e0').lerp(tmpC.set('#e6e2cf'), n);
      return n;
    },
    // the engine's own lights, before the scene's applyColors (which may still override them)
    lights() {
      const n = air.night, low = smooth(25, 0, Math.max(0, b.sun.alt));
      tab(SUNC, b.sun.alt, tmpC2);
      lights.hemi.intensity = MathUtils.lerp(1.7, 0.9, n);
      lights.back.color.set(n > 0.5 ? 0xbcd0ff : 0xffe7c4).lerp(tmpC2, low * (1 - n) * 0.6);
      lights.back.intensity = MathUtils.lerp(1.5, 0.7, n) * (1 - 0.2 * low * (1 - n));
      lights.key.color.set(0xffffff).lerp(tmpC2, low * (1 - n) * 0.7);
      lights.key.intensity = MathUtils.lerp(0.9, 0.25 * (0.5 + air.moonlight), n);
    },
    // after the scene's applyColors: the grade, exposure, fog thickness, and a scene's opted-in sun light
    afterColors() {
      gradeU.value.copy(air.grade);
      // exposure and fog: the scene's own value (read back if it set one this frame) times the sky's
      if (expStash == null || Math.abs(renderer.toneMappingExposure - expStash.set) > 1e-6) expStash = { base: renderer.toneMappingExposure };
      expStash.set = renderer.toneMappingExposure = expStash.base * air.exposure;
      const f = scene.fog, fk = (1 + ((wx.fog || 1) - 1) * (wx.morning ? fogMorning() : 1)) * W.fogK();
      if (f) {
        const k = f.isFogExp2 ? 'density' : 'far';
        if (!fogStash || fogStash.fog !== f || Math.abs(f[k] - fogStash.set) > 1e-9) fogStash = { fog: f, k, base: f[k], near: f.near };
        fogStash.set = f[k] = f.isFogExp2 ? fogStash.base * fk : fogStash.base / fk;
        if (!f.isFogExp2 && fk > 1) f.near = fogStash.near / fk;
      }
      const sl = place.sky?.light;   // a scene may hand its sun light over: aimed from the shown sun (or moon) each frame
      if (sl) {
        const up = b.sun.alt > -4, dist = sl.position.distanceTo(sl.target.position) || 100, d = lit.copy(up ? show.sun : show.moon);
        // trueHeight: from the drawn body's side, but from as high as it really stands (it is drawn low to be in the picture)
        if (opt.trueHeight) { const y = (up ? real.sun : real.moon).y, h = Math.hypot(d.x, d.z); if (y > d.y && h > 1e-4) { const c = Math.sqrt(Math.max(0, 1 - y * y)) / h; d.set(d.x * c, y, d.z * c); } }
        sl.position.copy(sl.target.position).addScaledVector(d, dist);
      }
      B.moonHalo.material.color.copy(col.moon).multiplyScalar(0.6);
      W.afterColors(air, col);
    },
    // the sun, the moon, the stars and the clouds, placed and lit
    bodies() {
      const tele = Math.tan(MathUtils.degToRad(camera.fov / 2)) / Math.tan(MathUtils.degToRad(22)), lens = MathUtils.clamp(tele, 0.35, 1);
      const sunLens = sunOnly() ? MathUtils.clamp(tele, 0.05, 1) : lens;   // exact 'sun': the glow keeps its size on screen however long the lens
      const cp = camera.position, D = P.D;
      // sun: its colour and a flattened disc low down; under the horizon it is gone
      const sa = b.sun.alt, sunUp = smooth(-1.2, 0.6, sa) * (1 - (wx.dim || 0) * 0.5) * (1 - 0.95 * W.hide);   // the weather's lid hides it
      tab(SUNC, sa, tmpC);
      for (const o of [B.sunDisc, B.sunGlare, B.sunWide]) o.position.copy(draw.sun).multiplyScalar(D).add(cp);
      const flat = 1 - 0.18 * smooth(6, 0, sa);
      B.sunDisc.scale.set(sunLens, sunLens * flat, sunLens);
      B.sunDisc.material.color.copy(tmpC).lerp(tmpC2.setRGB(1, 0.99, 0.96), smooth(10, 40, sa)); B.sunDisc.material.opacity = sunUp;
      B.sunGlare.material.color.copy(tmpC); B.sunGlare.scale.setScalar(D * 0.05 * sunLens * (1 + 0.6 * smooth(8, 0, sa))); B.sunGlare.material.opacity = 0.9 * sunUp;
      B.sunWide.material.color.copy(tmpC).multiplyScalar(0.9); B.sunWide.scale.setScalar(D * 0.4 * sunLens); B.sunWide.material.opacity = (0.08 + 0.1 * smooth(10, 0, sa) + 0.03 * (wx.haze || 0)) * sunUp;
      B.sunDisc.visible = B.sunGlare.visible = B.sunWide.visible = sunUp > 0.01;
      // moon: phase from the real sun-moon geometry, turned with the moon when it is turned into the frame
      const ma = b.moon.alt, moonUp = smooth(-1.0, 0.8, ma);
      q1.setFromAxisAngle(UP, (mDraw.rel - wrap(b.moon.az - heading)) * RAD * -1);
      Ld.copy(real.sun).applyQuaternion(q1);
      const m1 = ax.copy(real.moon).applyQuaternion(q1); const axis = new Vector3().crossVectors(m1, UP).normalize();
      q2.setFromAxisAngle(axis, (mDraw.alt - ma) * RAD); Ld.applyQuaternion(q2);
      const mu = mMat.uniforms, day = 1 - air.night;
      mu.L.value.copy(Ld); tab(MOON_TINT, ma, mu.tint.value);
      mu.bright.value = MathUtils.lerp(1.0, 0.9, day); mu.day.value = day;
      mu.earth.value = 0.06 * Math.pow(1 - b.moon.illum, 3) * air.night;
      mu.opacity.value = moonUp * MathUtils.lerp(1, 0.75, day * smooth(-6, 10, sa)) * (1 - 0.95 * W.hide);
      const big = 1 + 0.15 * smooth(12, 0, ma);   // a low moon looks larger
      B.moon.position.copy(draw.moon).multiplyScalar(D).add(cp); B.moon.scale.setScalar(lens * big);
      B.moon.visible = moonUp > 0.01 && b.moon.illum > 0.004;
      B.moonHalo.renderOrder = -8.9;   // the glow lies in the air in front of the moon, over its dark side too
      B.moonHalo.position.copy(B.moon.position); B.moonHalo.scale.setScalar(D * 0.1 * lens * (1 + hazeNow));
      B.moonHalo.material.opacity = 0.32 * air.night * Math.pow(b.moon.illum, 1.5) * moonUp; B.moonHalo.visible = B.moon.visible && air.night > 0.05;
      // the dome's uniforms
      const U = sMat.uniforms;
      U.sunDir.value.copy(draw.sun); U.moonDir.value.copy(draw.moon); U.sunUp.value = sunUp * (1 - air.night);
      U.sunK.value = air.sunK; U.glowK.value = air.glowK; U.glowW.value = air.glowW; U.belt.value = air.belt; U.night.value = air.night; U.lens.value = sa > -4 ? sunLens : lens;
      U.moonK.value = air.night * Math.pow(b.moon.illum, 2) * moonUp; cl.DU.moonVis.value = air.night * b.moon.illum * moonUp * (1 - W.hide); cl.DU.lens.value = lens; U.hazeK.value = hazeNow; U.city.value = dk.city * air.night;
      U.keep.value = keep ? 1 : 0; if (keep) U.keepGlow.value.set(1, 0.945, 0.84).lerp(tmpC.copy(col.moon), air.night);
    },
    update(t, dt, cam) {
      if (rounds < 180) rounds++; else puffStep();   // (the billows of clouds, some seconds after the opening, before a change of weather or hour needs them)
      settle(dt);
      skyT += dt * (1 + (st.playing ? st.speed * 60 / 400 : 0));   // clouds drift faster while the time runs
      drv.came();                                                // what a scene adds later gets the grade before it is drawn (sky/come.js)
      if ((scanT -= dt) <= 0) { scanT = 2; scan(scene); }        // and so do new materials on what was there already
      // stars: equatorial → this view, through the local sidereal time and the latitude
      const th = b.lst * RAD, ph = clock.lat * RAD, H0 = heading * RAD;
      const E = new Vector3().copy(hfwd).multiplyScalar(Math.sin(H0)).addScaledVector(right, Math.cos(H0));
      const N = new Vector3().copy(hfwd).multiplyScalar(Math.cos(H0)).addScaledVector(right, -Math.sin(H0));
      S.makeBasis(E, N, UP);
      Rm.set(-Math.sin(th), Math.cos(th), 0, 0, -Math.sin(ph) * Math.cos(th), -Math.sin(ph) * Math.sin(th), Math.cos(ph), 0, Math.cos(ph) * Math.cos(th), Math.cos(ph) * Math.sin(th), Math.sin(ph), 0, 0, 0, 0, 1);
      eqM.multiplyMatrices(S, Rm);
      // the star limit and the Milky Way from the place's darkness, the moon's light and the haze (darkness.js)
      const dark = smooth(-4, -16, b.sun.alt), ml = air.moonlight * (keep ? 0.25 : 1);   // keep: the moon hardly dims the stars
      const ns = nightSky(dk, ml, hazeNow);
      const boost = keep ? 1 : 0.85 * ns.dense;   // keep: the scene's own dense, bold field; a dark site: toward a photo's
      const wl = W.levels, murk = Math.min(1, wl.fog + wl.rain + wl.snow + wl.dust + wl.mist * 0.4);
      const lim = MathUtils.lerp(0.5, ns.lim + 1.7 * ns.dense, dark) - (wx.dim || 0) * 2 - murk * 5;   // a photo's faint stars too
      stars.update({ matrix: eqM, camera: cam, lim, vis: smooth(-2, -7, b.sun.alt) * (1 - W.hide), mwVis: dark * ns.mw * (1 - W.hide), time: t, px: renderer.getPixelRatio(), boost });
      // old engine stars hidden; its shooting stars kept (only on a dark night at a dark site)
      P.oldStars?.update(t, dt, dark * (1 - ml) > 0.5 && dk.bortle < 6 ? 1 : 0, cam); if (P.oldStars?.parts) for (const o of P.oldStars.parts) o.visible = false;
      // clouds (keep: the scene's old soft ones drift as they used to)
      if (keep) for (const c of P.clouds) { c.position.x += c.userData.v * dt; if (c.position.x > 330) c.position.x = -330; }
      cl.place(cam);
      const sunH = (h) => b.sun.alt + Math.sqrt(2 * h / 6371) / RAD;   // a cloud at h km sees the sun longer than the ground
      const DU = cl.DU; DU.sunDir.value.copy(draw.sun); DU.moonDir.value.copy(draw.moon); DU.horizon.value.copy(air.sky3);
      DU.halo.value = wx.halo ? 1 : 0; DU.sunVis.value = smooth(-1, 4, b.sun.alt);
      const fm = wx.morning ? fogMorning() : 1;
      for (let i = 0; i < 3; i++) {
        const l = wx.layers?.[i]; if (!l) continue;
        const ox = wx.off[0] + wx.wind[0] * skyT * (1 + i * 0.6), oy = wx.off[1] + wx.wind[1] * skyT * (1 + i * 0.6);
        const cov = l.cov * (i === 0 && wx.morning ? fm : 1);
        cl.setLayer(i, l.kind, l.h, cov, l.den, ox, oy, l.sc, l.dark);
        cloudLight(sunH(l.h), DU['lit' + i].value, DU['amb' + i].value, l.dark);
        if (W.flash > 0) DU['amb' + i].value.addScalar(W.flash * 0.9);   // lightning inside the clouds
      }
      // the shaped clouds: grow in the late morning, tower in the afternoon, melt away in the evening (cumulus)
      if (shapeList.length) {
        const h = st.minutes / 60, f = wx.diurnal ? smooth(9, 13, h) * (1 - smooth(17.5, 20, h)) : 1;
        const vh = camera.fov / 2, hh = Math.atan(Math.tan(vh * RAD) * camera.aspect) / RAD + 12;
        const out = [];
        for (const s of shapeList) {
          const g = MathUtils.clamp((f - s.gate * 0.85) * 4, 0, 1); if (g <= 0) continue;
          if (s.fixed) dirOf(s.fixed[1], s.fixed[0], s.dir);   // standing still over the peak: lee-wave clouds do not drift
          else {
            const rel = s.rel0 * hh + (skyT * 0.02 * (wx.wind[0] > 0 ? 1 : -1)) % (2 * hh);
            const rr = ((rel + hh) % (2 * hh) + 2 * hh) % (2 * hh) - hh;
            dirOf(s.el, rr, s.dir);
          }
          out.push({ dir: s.dir, dist: s.dist, w: s.w * (0.55 + 0.45 * g), hw: s.hw * (0.6 + 0.4 * g), kind: s.kind, seed: s.seed });
        }
        cl.setShapes(out);
        const SU = cl.SU; SU.sunDir.value.copy(draw.sun); SU.horizon.value.copy(air.sky3); SU.time.value = t; SU.vis.value = 1;
        cloudLight(sunH(1.8), SU.lit.value, SU.amb.value, 0.4); SU.base.value.copy(SU.amb.value).multiplyScalar(0.8);
      } else cl.setShapes([]);
      W.update(t, dt, cam, air, col, b.sun.alt > -4 ? show.sun : show.moon);
    },
    jump(theme) { clock.jump(theme); },
    dispose() {
      come.stop(); skyDome.material = oldSky; B.moon.material = oldMoonMat; W.dispose(); rooms?.dispose(); drv.onDispose?.();
    },
  };
  // light on a cloud at a height that sees the sun at `alt`: direct sunlight (reddening low), sky light from around
  function cloudLight(alt, lit, amb, dark) {
    const su = smooth(-2.5, 3, alt), n = air.night;
    tab(SUNC, alt, lit).multiplyScalar(su * (0.95 - 0.25 * dark));
    lit.add(tmpC.setRGB(0.55, 0.6, 0.72).multiplyScalar(0.25 * air.moonlight * n));
    amb.copy(air.sky2).lerp(air.sky1, 0.4).multiplyScalar(0.35).add(tmpC.setRGB(0.08, 0.08, 0.085).multiplyScalar(1 - n));
    amb.add(tmpC.copy(air.sky3).multiplyScalar(0.15));
    amb.add(tmpC.copy(CLOUDLIT).multiplyScalar(0.22 * dk.city * n));   // city lights on the cloud base
  }
  function fogMorning() { const h = st.minutes / 60; return Math.max(1 - smooth(8, 11, h), 0.75 * smooth(20, 24, h)); }
  compute(); settle(0);
  return drv;
}
