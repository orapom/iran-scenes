// A test bench for the birds library, outside the scenes: tools/birds-demo.mjs builds it into dist-birds/.
//   ?preset=city|shrine|sea|mountain|wetland|desert (default city)     &theme=day|night   &density=1
//   ?view=close&sp=<species>&pose=fly|rest|walk|glide&morph=<form>&yaw=<deg>   one bird, close, against a plain backdrop
//   ?view=lineup&pose=rest|fly                                          every species side by side at its real size
//   ?view=perf&n=300                                                    300 birds of mixed species at scene distances
//   &still=1 (no motion)   &lod=near|far (force)
import {
  Vector3, Color, Mesh, PlaneGeometry, BoxGeometry, CylinderGeometry, SphereGeometry, MeshStandardMaterial, CanvasTexture, RepeatWrapping,
  SRGBColorSpace, MathUtils, Fog, Group,
} from 'three';
import { mount } from '../../engine.js';
import { makeBirds, makeBirdPreset, SPECIES } from '../birds.js';

const q = new URLSearchParams(location.search);
const view = q.get('view') || 'preset', preset = q.get('preset') || 'city', still = q.get('still') === '1';
const lod = q.get('lod') ? { fixed: q.get('lod') } : undefined;

function tex(base, spots, n = 5000, rep = 30) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (let k = 0; k < n; k++) { x.fillStyle = spots[k % spots.length]; x.globalAlpha = 0.25; x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = SRGBColorSpace; return t;
}
const mat = (color, o = {}) => new MeshStandardMaterial({ color, roughness: 0.9, ...o });

const demo = {
  id: 'birds-demo',
  build(ctx) {
    const { scene, lights } = ctx;
    scene.fog = new Fog(new Color('#cfd6dc'), 120, 900);
    let cam, birds, flockBand = { yMin: 18, yMax: 30, zMin: -600, zMax: -500 };
    const add = (o) => { scene.add(o); return o; };
    const plane = (size, m, y = 0) => { const g = add(new Mesh(new PlaneGeometry(size, size), m)); g.rotation.x = -Math.PI / 2; g.position.y = y; return g; };

    if (view === 'close' || view === 'lineup') {
      add(new Mesh(new SphereGeometry(400, 32, 16), new MeshStandardMaterial({ color: '#c8cdd1', side: 1, roughness: 1 })));
      plane(60, mat('#ffffff', { map: tex('#9a9286', ['#7d766b', '#b3ab9e'], 6000, 8) }));
    }
    if (view === 'close') {
      const name = q.get('sp') || 'rockPigeon', S = SPECIES[name], pose = q.get('pose') || 'rest';
      const yaw = MathUtils.degToRad(+(q.get('yaw') ?? 35));
      const sp = { [name]: 1 };
      const L = Math.max(S.size.span, S.size.L * 1.6);
      const m = q.get('morph');
      if (m && S.morphs) for (const k of Object.keys(S.morphs)) S.morphs[k].weight = k === m ? 1 : 0;
      if (pose === 'fly' || pose === 'glide') {
        birds = makeBirds({ species: sp, mode: 'single', count: 1, seed: 3, area: { x: [-1, 1], y: [L * 0.6, L * 0.6], z: [-1, 1] }, lod: lod || { fixed: 'near' }, still, always: true });
        const b = birds.birds[0]; b.plan = 'hold'; b.holdWant = pose === 'glide' ? 'glide' : 'cruise'; b.target.set(0, L * 0.6 - b.hb, 0); b.p.copy(b.target);
        b.dir.set(Math.sin(yaw), 0, Math.cos(yaw)); b.v.copy(b.dir).multiplyScalar(b.speed); b.yaw = yaw; b.bank = 0; b.yawRate = 0;
        cam = { pos: new Vector3(0, L * 0.9, L * 1.9), look: new Vector3(0, L * 0.55, 0), fov: 35 };
        if (q.has('ph')) { b.ph = +q.get('ph') * Math.PI * 2; b.amp = pose === 'glide' ? 0 : b.F.amp; b.fold = 0; b.rest = 0; b.legs = 0; b.dih = pose === 'glide' ? b.F.dihedral : 0.1; }   // one moment of the beat (with still=1)
        if (q.has('el')) { const e = MathUtils.degToRad(+q.get('el')), d = L * (+(q.get('d') || 1.9)), y = Math.max(L * 0.6, d * Math.sin(-e) + 0.05); b.target.y = y - b.hb; b.p.y = y - b.hb; cam = { pos: new Vector3(0, y + d * Math.sin(e), d * Math.cos(e)), look: new Vector3(0, y, 0), fov: 35 }; }   // seen from so many degrees above (- below)
      } else {
        if (pose === 'walk') birds = makeBirds({ species: sp, mode: 'ground', count: 1, seed: 4, area: { center: [0, 0], r: S.size.L * 1.2 }, restless: 0, lod: lod || { fixed: 'near' }, still, always: true });
        else if (pose === 'swim') { birds = makeBirds({ species: sp, mode: 'swim', count: 1, seed: 4, area: { center: [0, 0], r: 0.02, y: [0.06, 0.06] }, water: 0.06, restless: 0, lod: lod || { fixed: 'near' }, still, always: true }); plane(60, mat('#6f8088', { roughness: 0.16, metalness: 0.1, transparent: true, opacity: 0.9 }), 0.06); birds.birds[0].p.x = birds.birds[0].p.z = 0; birds.birds[0].actT = 1e9; if (birds.birds[0].mood) birds.birds[0].mood.extra = q.has('dabble') ? 0 : 1; }
        else birds = makeBirds({ species: sp, mode: 'perch', perches: [{ x: 0, y: 0, z: 0, dir: yaw }], restless: 0, lod: lod || { fixed: 'near' }, still, always: true });
        const b = birds.birds[0]; b.dir.set(Math.sin(yaw), 0, Math.cos(yaw)); b.dirT = yaw;
        if (pose === 'walk') { b.act = 'walk'; b.actT = 1e9; }
        if (pose === 'feed') { b.act = S.ground?.style === 'wade' ? 'feed' : 'peck'; b.actT = 1e9; }
        const H = Math.max(S.size.L * 0.8, birds.birds[0].hb * 1.6);
        const M = b.mood, hold = +(q.get('gait') || 0) * Math.PI * 2;
        if (M) { if (pose === 'preen') M.preen = 1; if (pose === 'sleep') { M.sleep = 1; M.oneLeg = S.plan.oneLeg ? 1 : 0; } if (pose === 'feed') M.feed = 1; if (pose === 'walk') { M.walk = 1; b.gait = hold; } if (pose === 'extra') M.extra = 1; b.act = pose === 'preen' || pose === 'sleep' ? pose : b.act; b.actT = 1e9; }
        else if (pose === 'preen' || pose === 'sleep') { b.act = pose; b.actT = 1e9; }
        if (q.has('dabble')) { b.pitch = -1.35; M.feed = 1; b.act = 'dabble'; }
        if (pose === 'land') { b.fold = 0; b.rest = 0.1; b.legs = 0.6; b.pitch = 0.6; b.amp = 1; b.ph = +(q.get('ph') || 0) * Math.PI * 2; b.dih = 0.25; if (M) M.fan = 1; b.p.y = S.size.span * 0.5; }
        const near = +(q.get('d') || 1.6); const lk = q.has('look') ? q.get('look').split(',').map(Number) : null; cam = { pos: new Vector3(0, H * 0.7, L * near), look: new Vector3(0, H * 0.55, 0), fov: 28 };
        if (q.has('el')) { const e = MathUtils.degToRad(+q.get('el')), c = pose === 'land' ? b.p.y + b.hb : H * 0.55, D = L * near; cam = { pos: new Vector3(0, c + D * Math.sin(e), D * Math.cos(e)), look: new Vector3(0, c, 0), fov: 28 }; }
        if (q.has('m')) { const D = +q.get('m'), e = MathUtils.degToRad(+(q.get('el') || 12)), t = new Vector3(lk ? lk[0] : 0, lk ? lk[1] : H * 0.55, lk ? lk[2] : 0); cam = { pos: new Vector3(t.x, t.y + D * Math.sin(e), t.z + D * Math.cos(e)), look: t, fov: +(q.get('fov') || 28) }; }   // m: metres away; look: x,y,z
      }
    } else if (view === 'lineup') {
      const all = Object.keys(SPECIES), set = +(q.get('set') ?? 0), names = all.slice(set * 8, set * 8 + 8), pose = q.get('pose') || 'rest', g = new Group(); let x = 0; const parts = [];
      for (const n of names) {
        const S = SPECIES[n], w = pose === 'fly' ? S.size.span : Math.max(S.size.L * 0.7, 0.12);
        x += w / 2;
        const bb = pose === 'fly'
          ? makeBirds({ species: n, mode: 'single', count: 1, seed: 2, area: { x: [x, x], y: [1.2, 1.2], z: [0, 0] }, lod: { fixed: 'near' }, still: true, always: true })
          : makeBirds({ species: n, mode: 'perch', perches: [{ x, y: 0, z: 0, dir: 0.5 }], restless: 0, lod: { fixed: 'near' }, still: true, always: true });
        if (pose === 'fly') { const b = bb.birds[0]; b.p.set(x, 1.2, 0); b.dir.set(0, 0, 1); b.v.set(0, 0, 1); b.amp = 0; b.dih = 0.05; b.ph = 0; b.bank = 0; b.state = 'fly'; b.fold = 0; }
        x += w / 2 + 0.06; parts.push(bb); g.add(bb.group);
      }
      g.position.x = -x / 2; add(g);
      birds = { group: new Group(), update: (t, dt, c) => parts.forEach((p) => p.update(t, dt, c)), applyColors: (c, n) => parts.forEach((p) => p.applyColors(c, n)), stats: () => ({ birds: parts.length, draws: 0, tris: 0 }) };
      const D = x * 0.72 + 0.4;
      cam = pose === 'fly' ? { pos: new Vector3(0, 1.2 + D * 1.1, D * 0.55), look: new Vector3(0, 0.8, -0.1), fov: 50 } : { pos: new Vector3(0, D * 0.25, D * 1.3), look: new Vector3(0, D * 0.08, 0), fov: 40 };
    } else if (view === 'perf') {
      const N = +(q.get('n') || 300);
      plane(3000, mat('#a89e8a', { map: tex('#a89e8a', ['#8f8673', '#bdb39f'], 6000, 200) }));
      const parts = [
        makeBirds({ species: 'rockPigeon', mode: 'flock', count: Math.round(N * 0.4), seed: 1, area: { x: [-60, 60], y: [10, 30], z: [-120, -30] }, lod }),
        makeBirds({ species: 'rockPigeon', mode: 'ground', count: Math.round(N * 0.2), seed: 2, area: { x: [-14, 14], z: [-40, -8] }, lod }),
        makeBirds({ species: 'commonSwift', mode: 'single', count: Math.round(N * 0.2), seed: 3, area: { x: [-60, 60], y: [8, 40], z: [-120, -20] }, lod }),
        makeBirds({ species: 'gull', mode: 'single', count: Math.round(N * 0.1), seed: 4, area: { x: [-80, 80], y: [10, 40], z: [-150, -40] }, lod }),
        makeBirds({ species: 'greylagGoose', mode: 'flock', formation: 'v', path: 'loop', count: N - Math.round(N * 0.4) - Math.round(N * 0.2) * 2 - Math.round(N * 0.1), seed: 5, area: { x: [-100, 100], y: [30, 50], z: [-200, -80] }, lod }),
      ];
      const g = new Group(); parts.forEach((p) => g.add(p.group));
      birds = { group: g, parts, update: (t, dt, c) => parts.forEach((p) => p.update(t, dt, c)), applyColors: (c, n) => parts.forEach((p) => p.applyColors(c, n)), stats: () => parts.reduce((s, p) => { const x = p.stats(); s.birds += x.birds; s.draws += x.draws; s.tris += x.tris; return s; }, { birds: 0, draws: 0, tris: 0 }) };
      cam = { pos: new Vector3(0, 2, 6), look: new Vector3(0, 10, -60), fov: 42 };
    } else {
      // ---- one setting per preset: just enough ground, water and buildings to put the birds in
      const d = +(q.get('density') || 1);
      const o = { seed: 5, density: d, still, lod };
      if (preset === 'city' || preset === 'shrine') {
        const shrine = preset === 'shrine';
        plane(800, mat(shrine ? '#d9d4ca' : '#a9a397', { map: tex(shrine ? '#d9d4ca' : '#a9a397', ['#c4bfb4', '#ece7dc', '#9a958a'], 6000, 120) }));
        const wall = mat(shrine ? '#d8c8a8' : '#b8a690');
        const blds = shrine ? [[-30, -60, 40, 14, 8], [30, -60, 40, 14, 8], [0, -95, 70, 18, 10]] : [[-28, -50, 20, 16, 14], [26, -46, 18, 22, 12], [-4, -90, 36, 26, 14], [40, -100, 20, 30, 16]];
        const perches = [];
        for (const [x, z, w, hgt, dp] of blds) {
          const m = add(new Mesh(new BoxGeometry(w, hgt, dp), wall)); m.position.set(x, hgt / 2, z);
          const led = add(new Mesh(new BoxGeometry(w + 0.6, 0.25, dp + 0.6), mat('#cbbd9f'))); led.position.set(x, hgt + 0.12, z);
          perches.push({ a: [x - w / 2 + 0.5, hgt + 0.25, z + dp / 2 + 0.15], b: [x + w / 2 - 0.5, hgt + 0.25, z + dp / 2 + 0.15], dir: 0 });
        }
        if (shrine) {
          const drum = add(new Mesh(new CylinderGeometry(9, 9, 8, 40), mat('#3d7fa8'))); drum.position.set(0, 22, -95);
          const dome = add(new Mesh(new SphereGeometry(10.5, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e2b84a', { metalness: 0.8, roughness: 0.3 }))); dome.position.set(0, 26, -95); dome.scale.y = 1.25;
          for (const x of [-16, 16]) { const mn = add(new Mesh(new CylinderGeometry(1.4, 1.6, 38, 20), mat('#d8c8a8'))); mn.position.set(x, 19, -86); perches.push({ a: [x - 1.2, 30, -84.4], b: [x + 1.2, 30, -84.4], dir: 0 }); const bal = add(new Mesh(new CylinderGeometry(2.4, 2.4, 0.4, 20), mat('#cbbd9f'))); bal.position.set(x, 29.8, -86); }
        }
        Object.assign(o, { sky: { x: [-50, 50], y: [12, 36], z: [-110, -30] }, ground: { area: { x: [-12, 12], z: [-30, -4] }, y: () => 0 }, perches, around: shrine ? [[0, 30, -95], [-16, 34, -86], [16, 34, -86]] : [[-28, 16, -50], [26, 22, -46]] });
        cam = { pos: new Vector3(0, 1.7, 6), look: new Vector3(0, 6, -40), fov: 42 };
      } else if (preset === 'sea') {
        plane(3000, mat('#2f6378', { roughness: 0.25, metalness: 0.1 }), 0);
        const beach = add(new Mesh(new PlaneGeometry(400, 40), mat('#d6c7a4', { map: tex('#d6c7a4', ['#c3b38f', '#e3d6b6'], 6000, 40) }))); beach.rotation.x = -Math.PI / 2; beach.position.set(0, 0.05, 14);
        Object.assign(o, { sky: { x: [-60, 60], y: [6, 30], z: [-120, -15] }, water: { y: 0, area: { x: [-30, 30], z: [-60, -12] } } });
        cam = { pos: new Vector3(0, 3, 12), look: new Vector3(0, 4, -40), fov: 42 };
      } else if (preset === 'wetland') {
        plane(3000, mat('#8a8a70', { map: tex('#8a8a70', ['#77775e', '#9c9c80'], 6000, 300) }), -0.3);
        plane(400, mat('#7d97a3', { roughness: 0.15, metalness: 0.15, transparent: true, opacity: 0.92 }), 0);
        Object.assign(o, { sky: { x: [-80, 80], y: [10, 40], z: [-160, -30] }, water: { y: 0, area: { x: [-30, 30], z: [-70, -12] } } });
        cam = { pos: new Vector3(0, 2.2, 6), look: new Vector3(0, 3, -40), fov: 42 };
      } else if (preset === 'mountain') {
        const g = new PlaneGeometry(2000, 2000, 120, 120); g.rotateX(-Math.PI / 2);
        const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, Math.max(0, -z - 80) * 0.45 + 30 * Math.sin(x * 0.01) * Math.cos(z * 0.013) + 12 * Math.sin(x * 0.05 + z * 0.03)); }
        g.computeVertexNormals(); add(new Mesh(g, mat('#8b7d68', { map: tex('#8b7d68', ['#6f6454', '#a39581'], 6000, 120) })));
        Object.assign(o, { sky: { x: [-150, 150], y: [60, 140], z: [-400, -120] }, around: [[-60, 90, -260], [40, 110, -300]] });
        cam = { pos: new Vector3(0, 40, 40), look: new Vector3(0, 80, -200), fov: 45 };
      } else {   // desert
        plane(3000, mat('#cdb58c', { map: tex('#cdb58c', ['#b99f76', '#dcc59e'], 6000, 300) }));
        Object.assign(o, { sky: { x: [-60, 60], y: [8, 40], z: [-120, -20] }, ground: { area: { x: [-10, 10], z: [-25, -3] }, y: () => 0 } });
        cam = { pos: new Vector3(0, 1.6, 6), look: new Vector3(0, 4, -40), fov: 42 };
      }
      birds = makeBirdPreset(preset, { ...o, camera: cam.pos });
    }
    scene.add(birds.group);
    window.__birds = birds;
    const gDay = new Color('#8f8676'), gNight = new Color('#1a1712');
    return {
      camera: cam, flock: flockBand,
      update(t, dt, camera) { birds.update(t, dt, camera); },
      applyColors(col, night) {
        const { hemi, back, key } = lights;
        hemi.color.copy(col.sky2).lerp(new Color('#3a4a66'), night); hemi.groundColor.copy(gDay).lerp(gNight, night);
        hemi.intensity = MathUtils.lerp(1.15, 0.45, night);
        key.position.set(-30, 45, 25); key.color.set('#fff3e0').lerp(new Color('#9fb3d6'), night); key.intensity = MathUtils.lerp(3.0, 0.35, night);
        back.intensity = MathUtils.lerp(0.6, 0.1, night);
        if (view === 'preset' || view === 'perf') scene.fog.color.copy(col.sky3);
        birds.applyColors(col, night);
      },
    };
  },
};

const stage = document.getElementById('stage');
const v = mount(stage, demo, { theme: q.get('theme') === 'night' ? 'night' : 'day', still, preserve: true });
window.__view = v;
const info = () => { const s = window.__birds.stats(); document.getElementById('info').textContent = `${s.birds} birds · ${s.draws} draws · ${(s.tris / 1000).toFixed(0)}k tris`; };
info(); setInterval(info, 1000);
