// A test bench for the animals library: tools/animals-demo.mjs builds it into dist-animals/.
//   ?view=close&sp=donkey|mule|camel&load=...&coat=...&yaw=<deg>&d=<distance factor>&h=<eye height>   one animal; &walk=1 &step=0..6.28
//   &hold=high|level|low|0..1: how the head is held (&head=1 looks at the head from near)
//   sp=sheep|goat: also &form=ewe|ram|doe|buck, &pose=stand|graze|lie; &m=<metres> the eye's distance, &life=0..1 another animal's marks
//   ?view=flock&sp=sheep&n=14&seed=3: a small flock, as they come
//   ?view=rest&seed=5: five at rest
//   ?view=lineup      every animal and load     ?view=court  a caravanserai's court      ?view=road  a caravan    ?view=perf&n=60
//   &theme=night  &still=1
import { Vector3, Color, Mesh, PlaneGeometry, BoxGeometry, MeshStandardMaterial, CanvasTexture, RepeatWrapping, SRGBColorSpace, MathUtils, Fog, PCFSoftShadowMap } from 'three';
import { mount } from '../../engine.js';
import { makeAnimals, caravan, SPECIES } from '../animals.js';
import { headGoes } from './coat.js';
const q = new URLSearchParams(location.search), view = q.get('view') || 'lineup', still = q.get('still') === '1', num = (k, d) => +(q.get(k) ?? d);
function tex() { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#b09c7e'; x.fillRect(0, 0, 512, 512); let a = 1; const R = () => (a = (a * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 16000; k++) { x.fillStyle = ['#8f7c60', '#c6b395', '#a08c6e'][k % 3]; x.globalAlpha = 0.3; const s = 1 + R() * 3; x.fillRect(R() * 512, R() * 512, s, s); } const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(60, 60); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; }
const demo = { id: 'animals-demo', build(ctx) {
  const { scene, lights } = ctx; ctx.renderer.shadowMap.enabled = true; ctx.renderer.shadowMap.type = PCFSoftShadowMap; scene.fog = new Fog(new Color('#cfd6dc'), 90, 700);
  const floor = new Mesh(new PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: tex(), roughness: 1 })); floor.receiveShadow = true; scene.add(floor);
  let A, cam;
  if (view === 'close') {
    const sp = q.get('sp') || 'donkey', S = SPECIES[sp], yaw = MathUtils.degToRad(num('yaw', 70)), D = S.foot[1] * num('d', 1.9);
    A = makeAnimals({ list: [{ species: sp, rot: yaw, load: q.get('load') || 'none', variant: num('variant', 0), coat: q.get('coat') || Object.keys(S.coats)[0], scale: 1, tone: 1, life: num('life', 0.3), form: q.get('form') || undefined, pose: q.get('pose') || 'stand', head: q.get('hold') ? (isNaN(q.get('hold')) ? q.get('hold') : +q.get('hold')) : 'high' }], still, lod: { fixed: q.get('lod') || 'close' } });
    if (q.get('walk')) { const b = A.animals[0]; b.go = 1; b.step = num('step', 0); const u = A.update; A.update = (t, dt, c) => { b.go = 1; u(t, 0, c); }; }
    const h = S.foot[1] * 0.62; cam = { pos: new Vector3(0, num('h', h), num('m', D)), look: new Vector3(num('lx', 0), num('ly', h * 0.74), 0), fov: num('fov', 32) };
    if (q.get('head') && S.pelt) { const b = A.animals[0], N = b.R.neck, F = b.R.head, m = b.R.muzzle * 0.45, [ey, ez] = headGoes(N, [F.p[0] - Math.sin(F.a) * m, F.p[1] + Math.cos(F.a) * m], [b.bend, b.up]).map((v) => v * b.scale), x = Math.sin(yaw) * ez, z = Math.cos(yaw) * ez; cam = { pos: new Vector3(x + num('lx', 0), num('h', ey + 0.05), z + num('d', b.R.muzzle * 3.4)), look: new Vector3(x, ey + num('ly', 0), z), fov: 30 }; }
    else if (q.get('head')) { const e = S.rig.eye.p, x = Math.sin(yaw) * e[2], z = Math.cos(yaw) * e[2]; cam = { pos: new Vector3(x + num('lx', 0), e[1] + 0.05, z + num('d', 1.1)), look: new Vector3(x, e[1] - 0.02, z), fov: 35 }; }
  } else if (view === 'flock') {   // no two alike
    const sp = (q.get('sp') || 'sheep').split(','), n = num('n', 14), g = 1.35; A = makeAnimals({ seed: num('seed', 3), still, pose: q.get('pose') || undefined, list: Array.from({ length: n }, (_, i) => { const c = Math.ceil(Math.sqrt(n * 1.6)), a = (i * 0.754877) % 1, b = (i * 0.569840) % 1; return { species: sp[i % sp.length], x: (i % c - (c - 1) / 2 + (a - 0.5) * 0.5) * g, z: -(Math.floor(i / c) + (b - 0.5) * 0.6) * g * 1.15, rot: 0.9 + (a - 0.5) * 2.6 + (b > 0.7 ? 3 : 0) }; }) }); cam = { pos: new Vector3(0, 1.6, num('m', 4.6)), look: new Vector3(0, 0.45, -1.2), fov: 46 };
  } else if (view === 'court') {
    const wall = new Mesh(new BoxGeometry(30, 5, 1), new MeshStandardMaterial({ color: '#b79a70', roughness: 1 })); wall.position.set(0, 2.5, -13); wall.castShadow = wall.receiveShadow = true; scene.add(wall);
    A = makeAnimals({ seed: 6, still, list: [['donkey', -3.6, -3, 0.9, 'panniers'], ['donkey', -1.7, -4.4, 0.3, 'none'], ['mule', 0.8, -4, -0.6, 'sacks'], ['donkey', 2.6, -1.8, -1.9, 'firewood'], ['camel', 4.6, -7, -1.2, 'bales'], ['camel', -5.4, -8, 1.1, 'none'], ['donkey', -0.6, -8.5, 2.6, 'jars'], ['mule', 7, -3.6, -2.4, 'saddle']].map(([species, x, z, rot, load]) => ({ species, x, z, rot, load })) });
    cam = { pos: new Vector3(0, 1.65, 5), look: new Vector3(0, 1.0, -5), fov: 46 };
  } else if (view === 'rest') {   // five at rest on a halt, heads and loads as they come
    A = makeAnimals({ seed: num('seed', 5), still, list: [['mule', -2.9, -1.2, 1.9], ['mule', -0.9, -2.6, 1.2], ['donkey', 0.7, -0.6, -1.3], ['mule', 2.5, -2.0, -1.8], ['donkey', 3.6, -0.2, -2.3]].map(([species, x, z, rot]) => ({ species, x, z, rot, load: true, coat: q.get('coat') || undefined })) }); cam = { pos: new Vector3(0, 1.6, 5.4), look: new Vector3(0.2, 0.85, -1), fov: 42 };
  } else if (view === 'road') { A = caravan({ species: q.get('sp') || 'camel', n: 6, path: [[-22, -9], [22, -9], [30, -20], [22, -30], [-22, -30], [-30, -20]], still, at: 22 }); cam = { pos: new Vector3(0, 1.65, 3), look: new Vector3(0, 1.4, -9), fov: 55 }; }
  else if (view === 'perf') { A = makeAnimals({ count: num('n', 60), species: q.get('sp') ? Object.fromEntries(q.get('sp').split(',').map((k) => [k, 1])) : { donkey: 3, mule: 1, camel: 2 }, area: { x: [-25, 25], z: [-60, -4] }, seed: 2, still }); cam = { pos: new Vector3(0, 1.7, 4), look: new Vector3(0, 1.2, -20), fov: 50 }; }
  else { const L = []; let x = 0; for (const [k, S] of Object.entries(SPECIES)) for (const load of S.loads) { x += S.foot[0] * 1.35; L.push({ species: k, x, z: 0, rot: 0.85, load }); x += S.foot[0] * 0.5; } L.forEach((e) => { e.x -= x / 2; }); A = makeAnimals({ list: L, still, lod: { fixed: 'close' } }); cam = { pos: new Vector3(0, 3, x * 0.62), look: new Vector3(0, 0.8, 0), fov: 50 }; }
  scene.add(A.group); window.__animals = A; const gD = new Color('#a08a6a'), gN = new Color('#1a1712'); ctx.later?.(A.ready, 'animals');
  return { camera: cam, flock: { yMin: 18, yMax: 30, zMin: -600, zMax: -500 }, update(t, dt, c) { A.update(t, dt, c); }, applyColors(col, night) {
    const { hemi, back, key } = lights; hemi.color.copy(col.sky2).lerp(new Color('#3a4a66'), night); hemi.groundColor.copy(gD).lerp(gN, night); hemi.intensity = MathUtils.lerp(1.5, 0.45, night); key.position.set(-12, 22, 14); key.color.set('#fff0d8').lerp(new Color('#9fb3d6'), night); key.intensity = MathUtils.lerp(3.2, 0.35, night); back.intensity = MathUtils.lerp(0.5, 0.1, night);
    if (!key.castShadow) { key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const c = key.shadow.camera; c.left = -16; c.right = 16; c.top = 16; c.bottom = -16; c.near = 1; c.far = 70; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.015; c.updateProjectionMatrix(); }
    A.applyColors(col, night); } };
} };
const v = mount(document.getElementById('stage'), demo, { theme: q.get('theme') === 'night' ? 'night' : 'day', still, preserve: true });
window.__animals.ready.then(() => { window.__view = v; });
