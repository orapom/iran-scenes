// A test bench for the fish library, outside the scenes: tools/fish-demo.mjs builds it into dist-fish/.
//   ?preset=gulf-reef|gulf-open|caspian|river|wetland (default gulf-reef)   &view=above|under   &theme=day|night   &density=1
//   ?view=close&sp=<species>&yaw=<deg>&side=1    one animal close, against a plain backdrop (no water)
//   ?view=lineup&set=0|1|2                       the species side by side at their real sizes
//   ?view=perf&n=500[&sp=<species>]              500 fish of mixed species (or one), seen from above clear water
//   &rate=3 (leaps, rises and breaths more often)   &area={"x":[..],"z":[..]}
//   &still=1 (no motion)   &lod=near|far   &cam=x,y,z,lx,ly,lz (a camera)   &t=<s> (run the simulation first)
import { Vector3, Color, Mesh, PlaneGeometry, SphereGeometry, MeshStandardMaterial, ShaderMaterial, CanvasTexture, RepeatWrapping, SRGBColorSpace,
  MathUtils, Fog, Group, DoubleSide } from 'three';
import { mount } from '../../engine.js';
import { makeFish, makeFishPreset, makeSurface, SPECIES, WATERS } from '../fish.js';

const q = new URLSearchParams(location.search);
const view = q.get('view') || 'above', preset = q.get('preset') || 'gulf-reef', still = q.get('still') === '1';
const lod = q.get('lod') ? { fixed: q.get('lod') } : undefined;

// ---- the floor: sand ripples, rocks and coral heads (reef), mud (river, wetland); a function for the fish too
const H = (x, z) => Math.sin(x * 1.7 + Math.sin(z * 0.6) * 2) * 0.03 + Math.sin(x * 0.21 + z * 0.17) * 0.25 + Math.cos(z * 0.13 - x * 0.07) * 0.3;
function floorOf(kind) {
  const base = { 'gulf-reef': -4.5, 'gulf-open': -14, caspian: -9, river: -1.7, wetland: -1.3, perf: -8 }[kind] ?? -6;
  const heads = [];
  if (kind === 'gulf-reef') { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 26; k++) heads.push([r() * 36 - 18, r() * 30 - 26, 0.8 + r() * 2.2, 0.6 + r() * 1.8]); }
  const f = (x, z) => {
    let y = base + H(x, z) * (kind === 'river' || kind === 'wetland' ? 0.4 : 1);
    for (const [hx, hz, r, h] of heads) { const d = Math.hypot(x - hx, z - hz) / r; if (d < 1.4) y = Math.max(y, base + h * Math.exp(-d * d * 1.6) * (0.85 + 0.15 * Math.sin(x * 5 + z * 4))); }
    return y;
  };
  f.base = base; f.heads = heads; return f;
}
function floorMesh(f, kind, size = 500) {
  const g = new PlaneGeometry(size, size, 400, 400); g.rotateX(-Math.PI / 2);
  const P = g.attributes.position, C = new Float32Array(P.count * 3);
  const sand = new Color(kind === 'river' || kind === 'wetland' ? '#6b5f45' : kind === 'caspian' ? '#8f8670' : '#d9c9a0');
  const rock = new Color(kind === 'gulf-reef' ? '#8a7a62' : '#5d5648'), coral = [new Color('#a27a5a'), new Color('#7d8a5a'), new Color('#9a6a6a'), new Color('#c0a070')];
  const c = new Color();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), y = f(x, z); P.setY(i, y);
    const up = y - f.base;
    c.copy(sand).multiplyScalar(0.9 + 0.1 * Math.sin(x * 3.1 + z * 2.3) * Math.sin(x * 0.7));
    if (up > 0.35 && f.heads.length) { const k = Math.abs(Math.floor(x * 1.3 + z * 0.7)) % 4; c.copy(rock).lerp(coral[k], 0.5 + 0.3 * Math.sin(x * 9 + z * 7)); }
    C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new (P.constructor)(C, 3)); g.computeVertexNormals();
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  // the floor seen through the water: the same light loss as the fish (material.js)
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uExt = { value: new Vector3(...(WATERS[kind === 'perf' ? 'gulf' : kind === 'gulf-reef' ? 'gulf' : kind]?.ext || WATERS.gulf.ext)) };
    sh.uniforms.uWCol = { value: new Color(WATERS[kind === 'perf' || kind === 'gulf-reef' ? 'gulf' : kind]?.color || '#1a6f78') };
    m.userData.sh = sh;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec3 uExt; uniform vec3 uWCol;')
      .replace('#include <opaque_fragment>', `{ float dep = max(0.0, -vW.y), dist = length(cameraPosition - vW);
        float path = cameraPosition.y >= 0.0 ? dist * dep / max(1e-3, cameraPosition.y - vW.y) : dist;
        vec3 T = exp(-uExt * path);
        outgoingLight = outgoingLight * exp(-uExt * dep * 0.8) * T + uWCol * (1.0 - T); }
#include <opaque_fragment>`);
  };
  return new Mesh(g, m);
}

// ---- a demo water surface: clear straight down, mirror-like at grazing angles, small moving waves
function waterSurface(kind, size = 3000) {
  const g = new PlaneGeometry(size, size, 1, 1); g.rotateX(-Math.PI / 2);
  const m = new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide,
    uniforms: { uTime: { value: 0 }, uSky: { value: new Color('#bcd4e0') }, uDeep: { value: new Color(WATERS[kind === 'gulf-reef' || kind === 'perf' ? 'gulf' : kind]?.color || '#1a6f78') }, uSun: { value: new Vector3(0.4, 0.8, -0.45).normalize() }, uNight: { value: 0 } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vW; uniform float uTime; uniform vec3 uSky; uniform vec3 uDeep; uniform vec3 uSun; uniform float uNight;
      vec2 wv(vec2 p, float t) { return vec2(sin(p.x * 1.9 + t * 1.3 + sin(p.y * 0.7)) + sin(p.x * 3.7 - p.y * 2.1 + t * 2.1) * 0.5, cos(p.y * 2.3 - t * 1.1 + sin(p.x * 0.9)) + cos(p.y * 4.3 + p.x * 1.7 + t * 1.7) * 0.5); }
      void main() {
        vec3 V = normalize(cameraPosition - vW);
        vec2 s = wv(vW.xz, uTime) * 0.045 + wv(vW.xz * 3.1, uTime * 1.6) * 0.02;
        vec3 N = normalize(vec3(s.x, 1.0, s.y));
        if (cameraPosition.y < 0.0) {   // from below: the sky's window overhead, a mirror of the water outside it
          float c = abs(dot(V, N)); float win = smoothstep(0.62, 0.7, c);
          float far = 1.0 - exp(-length(cameraPosition - vW) / 18.0);
          gl_FragColor = vec4(mix(mix(uDeep * 1.5, uSky * 1.2, win), uDeep, far), mix(mix(0.85, 0.45, win), 1.0, far)); return; }
        float c = max(0.0, dot(V, N)), F = 0.02 + 0.98 * pow(1.0 - c, 5.0);
        vec3 R = reflect(-V, N); float g = pow(max(0.0, dot(R, uSun)), 300.0) * (1.0 - uNight) * 6.0;
        vec3 col = uSky * (0.7 + 0.3 * R.y) + g;
        float a = clamp(F * 1.1 + 0.06, 0.0, 1.0);
        gl_FragColor = vec4(col, a);
      }`,
  });
  const w = new Mesh(g, m); w.renderOrder = 5; return w;
}

function backdrop(scene) {
  scene.add(new Mesh(new SphereGeometry(300, 32, 16), new MeshStandardMaterial({ color: '#b8c4c8', side: 1, roughness: 1 })));
}

const demo = {
  id: 'fish-demo',
  build(ctx) {
    const { scene, lights } = ctx;
    let cam, life, water = null, floor = null, fl = null;
    const parts = [];
    if (view === 'close' || view === 'lineup') {
      backdrop(scene);
      scene.fog = new Fog(new Color('#b8c4c8'), 50, 400);
      if (view === 'close') {
        const name = q.get('sp') || 'grouper', S = SPECIES[name], yaw = MathUtils.degToRad(+(q.get('yaw') ?? 90));
        const f = makeFish({ species: name, count: 1, mode: S.life.mode === 'drift' ? 'drift' : 'single', water: false, area: { center: [0, 0], r: 0.01 }, depth: [0, 0], floor: -50, still, lod: lod || { fixed: 'near' }, size: 1 });
        const b = f.fish[0]; b.p.set(0, 0, 0); b.f.set(Math.sin(yaw), 0, Math.cos(yaw)); b.v.set(0, 0, 0); b.plan = 'hold'; b.amp = S.swim.amp * 0.8; b.yaw = yaw; b.sc = 1;
        b.hz = S.kind === 'jelly' ? S.swim.freq : S.kind === 'turtle' ? 0.4 : 1.2; b.famp = S.swim.pect; if (S.kind === 'turtle') b.amp = 0.55;
        f.fish.length = 1; const step = f.update;
        // hold it in place, swimming: only the phases move
        f.update = (t, dt, c) => { b.p.set(0, 0, 0); b.v.set(0, 0, 0); b.ph += Math.PI * 2 * b.hz * dt; b.fph += Math.PI * 2 * 1.5 * dt; b.bend = 0; b.roll = 0; b.pitchX = 0; b.f.set(Math.sin(yaw), 0, Math.cos(yaw)); step(t, 0, c); };
        parts.push(f);
        const L = S.L, top = q.get('top') === '1';
        cam = top ? { pos: new Vector3(0, L * 1.9, 0.001), look: new Vector3(0, 0, 0), fov: 35 } : { pos: new Vector3(0, L * 0.15, L * 1.7), look: new Vector3(0, 0, 0), fov: 35 };
      } else {
        const sets = [['parrotfish', 'butterflyfish', 'bannerfish', 'grouper', 'snapper', 'sardine', 'anchovy'], ['mullet', 'kilka', 'kutum', 'sturgeon', 'carp', 'barbel', 'capoeta', 'pike'], ['humpbackDolphin', 'bottlenoseDolphin', 'greenTurtle', 'moonJelly', 'crambionella']];
        const names = sets[+(q.get('set') ?? 0)]; let y = 0; const g = new Group();
        for (const n of names) {
          const S = SPECIES[n], hh = S.kind === 'jelly' ? S.L * 1.3 : S.kind === 'turtle' ? S.L * 0.5 : S.L * ((S.body.hd || 0.25) + 0.25);
          y -= hh / 2 + 0.04;
          const f = makeFish({ species: n, count: 1, mode: 'single', water: false, area: { center: [0, 0], r: 0.01 }, depth: [0, 0], floor: -50, still: true, lod: { fixed: 'near' } });
          const b = f.fish[0]; b.p.set(0, y, 0); b.f.set(1, 0, 0); b.v.set(0, 0, 0); b.amp = 0.02; b.bend = 0; b.roll = 0; b.sc = 1; b.famp = 0.2; b.yaw = Math.PI / 2;
          if (S.kind === 'turtle') { b.f.set(0.7, 0, 0.7); b.amp = 0.4; }
          const st = f.update; f.update = (t, dt, c) => { b.p.set(0, b.p.y, 0); st(t, 0, c); };
          y -= hh / 2; parts.push(f); g.add(f.group);
        }
        scene.add(g); const Hh = -y;
        g.position.y = Hh / 2;
        cam = { pos: new Vector3(0, 0, Hh * 1.35 + 0.5), look: new Vector3(0, 0, 0), fov: 40 };
      }
    } else {
      // ---- a piece of water: floor, surface, sky
      const kind = view === 'perf' ? 'perf' : preset;
      fl = floorOf(kind); floor = floorMesh(fl, kind); scene.add(floor);
      water = waterSurface(kind === 'perf' ? 'gulf-reef' : kind); scene.add(water);
      const big = kind === 'gulf-open' || kind === 'caspian';
      const area = q.get('area') ? JSON.parse(q.get('area')) : big ? { x: [-28, 28], z: [-50, 6] } : kind === 'river' || kind === 'wetland' ? { x: [-9, 9], z: [-16, 2] } : { x: [-16, 16], z: [-26, 4] };
      const o = { water: 0, area, floor: fl, seed: +(q.get('seed') || 3), density: +(q.get('density') || 1), rate: +(q.get('rate') || 1), still, lod, sun: new Vector3(0.4, 0.8, -0.45), current: kind === 'river' ? [0.25, 0.05] : null };
      if (view === 'perf') {
        const N = +(q.get('n') || 500), wy = { water: { type: 'gulf', y: 0 } };
        const surface = makeSurface({ y: 0, shadows: N + 10 }); const sg = new Group(); surface.group.forEach((m) => sg.add(m)); scene.add(sg);
        const mk = (species, frac, mode, depth, i) => makeFish({ ...wy, species, count: Math.round(N * frac), mode, depth, area, floor: fl, seed: i, still, lod, sun: o.sun, surface });
        if (q.get('sp')) parts.push(mk(q.get('sp'), 1, SPECIES[q.get('sp')].life.mode, null, 1)); else parts.push(mk('sardine', 0.5, 'school', [0.5, 3], 1), mk('anchovy', 0.2, 'school', [0.5, 3], 2), mk('mullet', 0.06, 'jump', [0.2, 2], 3), mk('snapper', 0.12, 'school', [1, 3.5], 4), mk({ parrotfish: 1, butterflyfish: 1, grouper: 1 }, 0.1, 'reef', [0.5, 6], 5), mk({ bottlenoseDolphin: 1 }, 0.01, 'pod', [0.8, 3], 6), mk('moonJelly', 0.01, 'drift', [0.5, 3], 7));
      } else parts.push(makeFishPreset(preset, o));
      const under = view === 'under';
      const cs = q.get('cam')?.split(',').map(Number);
      cam = cs ? { pos: new Vector3(cs[0], cs[1], cs[2]), look: new Vector3(cs[3], cs[4], cs[5]), fov: 45 }
        : under ? { pos: new Vector3(0, fl.base * 0.55, 6), look: new Vector3(0, fl.base * 0.5, -20), fov: 55 }
          : big ? { pos: new Vector3(0, 11, 16), look: new Vector3(0, -3, -16), fov: 48 }
            : kind === 'river' || kind === 'wetland' ? { pos: new Vector3(0, 3.2, 5), look: new Vector3(0, -1, -6), fov: 50 }
              : { pos: new Vector3(0, 5.5, 8), look: new Vector3(0, -3, -8), fov: 50 };
      if (under) {   // all round, beyond the fog: the water's own colour (no sky between the floor's and the surface's edges)
        const wc = new Color(WATERS[kind === 'gulf-reef' || kind === 'perf' ? 'gulf' : kind]?.color || '#1a6f78');
        const bg = new Mesh(new SphereGeometry(200, 24, 12), new MeshStandardMaterial({ color: 0x000000, emissive: wc, side: 1, fog: false }));
        bg.position.copy(cam.pos); bg.renderOrder = -1; scene.add(bg); window.__bg = bg;
      }
      scene.fog = under ? new Fog(new Color(WATERS[kind === 'gulf-reef' || kind === 'perf' ? 'gulf' : kind]?.color || '#1a6f78'), 1, { river: 4, wetland: 3, caspian: 14 }[kind] || 30) : new Fog(new Color('#cfd6dc'), 150, 900);
    }
    for (const p of parts) if (!p.group.parent) scene.add(p.group);
    life = { update: (t, dt, c) => parts.forEach((p) => p.update(t, dt, c)), applyColors: (c, n) => parts.forEach((p) => p.applyColors(c, n)),
      stats: () => parts.reduce((s, p) => { const x = p.stats(); s.fish += x.fish; s.draws += x.draws; s.tris += x.tris; return s; }, { fish: 0, draws: 0, tris: 0 }), parts, group: new Group() };
    // run the simulation forward a little (?t=seconds)
    const pre = +(q.get('t') || 0); for (let k = 0; k < pre * 30; k++) life.update(k / 30, 1 / 30, null);
    window.__fish = life;
    const gDay = new Color('#8f8676'), gNight = new Color('#1a1712');
    return {
      camera: cam, flock: { yMin: 30, yMax: 40, zMin: -600, zMax: -500 },
      sky: { ndc: [0.35, 0.7] },
      update(t, dt, camera) { life.update(t, dt, camera); if (water) water.material.uniforms.uTime.value = t; },
      applyColors(col, night) {
        const { hemi, back, key } = lights;
        hemi.color.copy(col.sky2).lerp(new Color('#3a4a66'), night); hemi.groundColor.copy(gDay).lerp(gNight, night);
        hemi.intensity = MathUtils.lerp(1.2, 0.35, night);
        key.position.set(...(view === 'close' || view === 'lineup' ? [20, 40, 60] : [40, 80, -45])); key.color.set('#fff3e0').lerp(new Color('#9fb3d6'), night); key.intensity = MathUtils.lerp(3.0, 0.3, night);
        back.intensity = MathUtils.lerp(0.6, 0.1, night);
        if (water) { water.material.uniforms.uSky.value.copy(col.sky3).lerp(col.sky1, 0.3); water.material.uniforms.uNight.value = night; }
        if (scene.fog && view !== 'under' && view !== 'close' && view !== 'lineup') scene.fog.color.copy(col.sky3);
        if (window.__bg) window.__bg.material.emissive.copy(new Color(WATERS[preset === 'gulf-reef' ? 'gulf' : preset]?.color || '#1a6f78')).multiplyScalar(1 - 0.9 * night);
        if (scene.fog && view === 'under') scene.fog.color.copy(new Color(WATERS[preset === 'gulf-reef' ? 'gulf' : preset]?.color || '#1a6f78')).multiplyScalar(1 - 0.9 * night);
        life.applyColors(col, night);
      },
    };
  },
};

const stage = document.getElementById('stage');
const v = mount(stage, demo, { theme: q.get('theme') === 'night' ? 'night' : 'day', still, preserve: true });
window.__view = v;
window.__lib = { makeFish, makeFishPreset, SPECIES };   // for robustness tests
const info = () => { const s = window.__fish.stats(); document.getElementById('info').textContent = `${s.fish} animals · ${s.draws} draws · ${(s.tris / 1000).toFixed(0)}k tris`; };
info(); setInterval(info, 1000);
