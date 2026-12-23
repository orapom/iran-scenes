// A test bench for the plants library: tools/plants-demo.mjs builds it into dist-plants/.
//   ?view=tree&sp=<species>&d=<metres>&kind=0&h=<eye height>&ly=<look height>&az=<deg the sun stands from behind the eye>   one tree
//   ?view=lineup     one of each species     ?view=garden   an avenue   ?view=perf&n=300    &date=2026-10-20  &theme=night  &wind=0..1  &snow=0..1  &still=1
import { Vector3, Color, Mesh, PlaneGeometry, MeshLambertMaterial, CanvasTexture, RepeatWrapping, SRGBColorSpace, MathUtils, Fog, PCFShadowMap } from 'three';
import { mount } from '../../engine.js';
import { makeTrees, TREES } from '../plants.js';
import { forPlace } from '../sky.js';
import { weatherFromQuery } from '../weather.js';
const q = new URLSearchParams(location.search), view = q.get('view') || 'lineup', still = q.get('still') === '1', num = (k, d) => +(q.get(k) ?? d);
function tex() { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#a8977a'; x.fillRect(0, 0, 512, 512); let a = 1; const R = () => (a = (a * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 16000; k++) { x.fillStyle = ['#8f7c60', '#c6b395', '#8b8a62'][k % 3]; x.globalAlpha = 0.25; const s = 1 + R() * 3; x.fillRect(R() * 512, R() * 512, s, s); } const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(120, 120); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; }
const demo = { id: 'plants-demo', build(ctx) {
  const { scene, lights } = ctx; ctx.renderer.shadowMap.enabled = true; ctx.renderer.shadowMap.type = PCFShadowMap; scene.fog = new Fog(new Color('#cfd6dc'), 120, 900);
  if (q.has('wind') || q.has('snow')) scene.userData.weather = { levels: { wind: num('wind', 0), snowCover: num('snow', 0) }, blows: { x: 0.8, z: 0.6 } };
  const floor = new Mesh(new PlaneGeometry(1200, 1200).rotateX(-Math.PI / 2), new MeshLambertMaterial({ map: tex() })); floor.receiveShadow = true; scene.add(floor);
  let trees = [], cam, lamps = []; const names = Object.keys(TREES);
  if (view === 'tree') { const sp = q.get('sp') || 'plane', d = num('d', 25); trees = [{ species: sp, x: 0, z: 0, kind: num('kind', 0), s: 1, rot: num('rot', 0), straight: true }]; cam = { pos: new Vector3(0, num('h', 1.6), d), look: new Vector3(0, num('ly', Math.min(6, 1 + d * 0.22)), 0), fov: num('fov', 45) }; lamps = [{ x: 3, z: 3, r: 9, k: 0.9 }]; }
  else if (view === 'garden') { let k = 0; for (let z = 0; z > -70; z -= 7) for (const s of [-1, 1]) { trees.push({ species: 'cypress', x: s * 5, z, h: 11 + (k % 3), kind: k % 2 }, { species: 'orange', x: s * 9.5, z: z - 3.5, kind: k++ % 4 }); if (k % 4 === 0) trees.push({ species: 'plane', x: s * 19, z, kind: k % 3 }, { species: 'palm', x: s * 14, z: z - 2, kind: k % 3 }); if (k % 5 === 0) trees.push({ species: 'pomegranate', x: s * 13, z: z - 5, kind: k % 3 }); lamps.push({ x: s * 3, z: z - 3, r: 7, k: 0.8 }); } cam = { pos: new Vector3(0, 1.65, 8), look: new Vector3(0, 3.2, -20), fov: 50 }; }
  else if (view === 'perf') { const n = num('n', 300); for (let i = 0; i < n; i++) { const a = i * 2.39996, d = 7 + 5.2 * Math.sqrt(i); trees.push({ species: names[i % 6], x: Math.cos(a) * d, z: Math.sin(a) * d }); } cam = { pos: new Vector3(0, 1.65, 0), look: new Vector3(0, 4, -30), fov: 50 }; }
  else { let x = 0; for (const sp of names) { const w = { plane: 13, cypress: 6, palm: 8, orange: 6, pomegranate: 5, pine: 9, broadleaf: 10, eucalyptus: 10 }[sp]; x += w / 2; trees.push({ species: sp, x, z: 0, kind: 0, s: 1 }); x += w / 2; } trees.forEach((t) => { t.x -= x / 2; }); cam = { pos: new Vector3(0, 1.7, 46), look: new Vector3(0, 6.4, 0), fov: 50 }; }
  const t0 = performance.now(), T = makeTrees(ctx, { trees, lamps, date: q.get('date') || '2026-10-20' }); scene.add(T.group); window.__trees = T; window.__ms = performance.now() - t0; const az = MathUtils.degToRad(num('az', 40)), sun = new Vector3(Math.sin(az) * 0.75, 0.75, Math.cos(az) * 0.75).normalize(); T.sunFrom(sun);
  const gD = new Color('#8f7f60'), gN = new Color('#1a1712');
  return { camera: cam, flock: { yMin: 38, yMax: 50, zMin: -600, zMax: -500 }, update(t, dt, c) { T.update(still ? num('t', 3) : t, dt, c); }, applyColors(col, night) {
    const { hemi, back, key } = lights; hemi.color.copy(col.sky2).lerp(new Color('#3a4a66'), night); hemi.groundColor.copy(gD).lerp(gN, night); hemi.intensity = MathUtils.lerp(1.25, 0.4, night); key.position.copy(sun).multiplyScalar(90); key.color.set('#fff0d8').lerp(new Color('#9fb3d6'), night); key.intensity = MathUtils.lerp(3.4, 0.35, night); back.intensity = MathUtils.lerp(0.2, 0.05, night);
    if (!key.castShadow) { key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const c = key.shadow.camera; c.left = c.bottom = -45; c.right = c.top = 45; c.near = 1; c.far = 220; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.05; c.updateProjectionMatrix(); }
    T.applyColors(col, night); } };
} };
// &weather=snow|windy|rain...: under the real sky of Shiraz with the shared weather
const clock = q.get('weather') ? forPlace({ id: 'plants-demo', lat: 29.62, lon: 52.55 }, { date: q.get('date') || '2026-10-20', time: q.get('time') || '11:00', weather: weatherFromQuery(q) }) : undefined;
window.__view = mount(document.getElementById('stage'), demo, { ...(clock ? { sky: clock } : {}), theme: q.get('theme') === 'night' ? 'night' : 'day', still, preserve: true });
