// Pishkuh (پیشکوه), Torbat-e Heydarieh, Razavi Khorasan: the forest and mountain park on the slopes of Se-Qolleh,
// seen as most photographs show it: from the knoll high on the slope west of the memorial of the unknown martyrs,
// looking east-north-east over the park (the rocky slope, planted pines and cypresses, the roads and their lamps,
// the memorial's gilded dome on its walled terrace) to the whole city spread on its plain below, its street grid of
// low beige houses, the tall blocks of the north-west, the green of its gardens, and the bare ranges beyond.
// By night the city's lights in their real pattern (the main streets orange), the park's lamps, stars and moon.
// Terrain from SRTM; the city's layout from satellite imagery, read by hand (places/pishkuh/NOTES.md). Parts live in
// ./pishkuh/.
import { Vector3, Color, Fog, DirectionalLight, MeshStandardMaterial, MathUtils, PCFShadowMap, RepeatWrapping } from 'three';
import { land } from './pishkuh/land.js';
import { groundY } from './pishkuh/land.js';
import { city } from './pishkuh/city.js';
import { park } from './pishkuh/park.js';
import { trees3d } from './pishkuh/trees.js';
import { soilDetail, rockDetail, asphaltDetail, wallDetail } from './pishkuh/tex.js';
import { lampsOn } from '../lib/sky.js';

const HEADING = 63.3;           // compass bearing of the view's centre (ENE): the memorial a little right, the city ahead
const FOV = 19;               // vertical: long-lens like the classic photographs, but tall enough above the horizon for the sun and moon (the engine keeps them ≥ 6° up)

function build(ctx) {
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  scene.fog = new Fog(new Color('#c9c6bd'), 400, 52000);
  ctx.camera.near = 0.4; ctx.camera.far = 120000; ctx.camera.updateProjectionMatrix();
  const U = { uNight: { value: 0 }, uLamps: { value: 0 }, uPx: { value: Math.min(2, renderer.getPixelRatio()) }, uHaze: { value: 0.00006 } };
  const patch = (m) => m;
  const TM = {}; let tl = performance.now(); const mark = (k) => { const n = performance.now(); TM[k] = Math.round(n - tl); tl = n; };

  const soil = soilDetail(512), rock = rockDetail(512), asph = asphaltDetail(256), wall = wallDetail(256); mark('tex');
  const std = (o) => new MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o });
  const M = {
    pier: std({ color: '#86888a', roughness: 0.6 }),
    white: std({ color: '#efeee9', roughness: 0.45 }),
    seam: std({ color: '#8a8c90', roughness: 0.5 }),
    gold: std({ color: '#d9b44a', roughness: 0.32, metalness: 0.55, emissive: new Color('#3a2a08') }),
    shadow: std({ color: '#2a2826' }),
    paving: std({ color: '#c9c5bc', roughness: 0.85 }),
    wall: std({ color: '#b9b2a6', map: wall.map, normalMap: wall.normalMap }),
    hedge: std({ color: '#3d4c2b', roughness: 1 }),
    metal: std({ color: '#707276', roughness: 0.5, metalness: 0.4 }),
    stone: std({ color: '#b3aa9b', map: wall.map }),
    roofWhite: std({ color: '#e4dfd4', roughness: 0.7 }),
    asphalt: std({ side: 2, color: '#6b6a67', map: asph.map, normalMap: asph.normalMap, roughness: 0.95 }),
    kerb: std({ side: 2, color: '#d6d1c7' }),
    lawn: std({ color: '#6e7d3c', roughness: 1 }),
    lampHead: std({ color: '#8d8f92', emissive: new Color('#ffd9a0'), emissiveIntensity: 0 }),
    water: std({ color: '#33423b', roughness: 0.75, metalness: 0.0 }),
    foam: std({ color: '#f2f4f2', roughness: 0.6, transparent: true, opacity: 0.8 }),
    rock: std({ color: '#9a9c90', map: rock.map, normalMap: rock.normalMap, roughness: 0.95 }),
  };
  
  const LD = land(soil, rock, patch); for (const m of LD.meshes) scene.add(m); mark('land');
  const CT = city(LD.cells, patch, U); for (const m of CT.meshes) scene.add(m); mark('city');
  const PK = park(M, U, patch); scene.add(PK.group); mark('park');
  const sunDir = new Vector3(0.75, 0.55, -0.35).normalize();
  const T1 = trees3d(patch, true), T2 = trees3d(patch, false);
  const needle = PK.trees.filter((t) => t.kind === 'pine' || t.kind === 'cypress' || t.kind === 'juniper');
  const n1 = T1.plant(scene, needle, sunDir, 41);
  const n2 = T2.plant(scene, [...PK.trees.filter((t) => !needle.includes(t)), ...PK.shrubs], sunDir, 42);
  mark('trees');

  // the sun (or the moon) with shadows over the park; the sky aims it from where it is drawn
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xfff2dc, 3.0), mid = new Vector3(200, -40, -90);
  sun.position.copy(mid).addScaledVector(sunDir, 600); sun.target.position.copy(mid);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -330; sc.right = 330; sc.top = 330; sc.bottom = -330; sc.near = 50; sc.far = 1400;
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.08;
  scene.add(sun, sun.target);

  // the eye: 1.7 m over the knoll's top, a step out to its north-east edge
  const ex = 4, ez = -2, ey = groundY(ex, ez) + 1.7, hb = HEADING * Math.PI / 180, pitch = -2.0 * Math.PI / 180;
  const CAM = { pos: new Vector3(ex, ey, ez), look: new Vector3(ex + Math.sin(hb) * 1000, ey + Math.tan(pitch) * 1000, ez - Math.cos(hb) * 1000), fov: FOV };
  mark('rest');
  const dbg = /[?&]debug=1/.test(location.search);
  if (dbg) window.__pk = { scene, CAM, TM, buildMs: Math.round(performance.now() - t0), counts: CT.count, lamps: PK.lamps, trees: PK.trees.length, plant: [n1, n2], sun, tris: () => renderer.info.render.triangles };

  const K = { hazeDay: new Color('#cfccc2'), hazeNight: new Color('#1a2030'), sunDay: new Color('#fff0da'), moon: new Color('#9fb3dc'), flood: new Color('#ffe2b8'), h: new Color() };
  let shadowT = 0;
  return {
    camera: CAM,
    sky: { ndc: [0.42, 0.74], heading: HEADING, light: sun, lim: 3.5 },
    flock: { yMin: 40, yMax: 120, zMin: -500, zMax: -150 },
    update(t, dt) {
      T1.uniforms.uTime.value = t; T2.uniforms.uTime.value = t;
      U.uPx.value = Math.min(2, renderer.getPixelRatio());
      shadowT += dt; if (shadowT > 3) { shadowT = 0; renderer.shadowMap.needsUpdate = true; }
    },
    applyColors(col, night, sky) {
      const lamps = sky ? lampsOn(sky) : night;
      U.uNight.value = night; U.uLamps.value = lamps;
      K.h.copy(col.sky3).lerp(K.hazeDay, 0.5 * (1 - night)).lerp(K.hazeNight, night * 0.85);
      scene.fog.color.copy(K.h); scene.fog.near = MathUtils.lerp(400, 600, night); scene.fog.far = MathUtils.lerp(52000, 70000, night);
      M.lampHead.emissiveIntensity = 2.5 * lamps;
      sun.color.copy(K.sunDay).lerp(K.moon, night); sun.intensity = MathUtils.lerp(3.0, 0.22, night);
      if (lights) { const k = 1 - 0.75 * night; if (lights.hemi) lights.hemi.intensity *= k; if (lights.back) lights.back.intensity *= k; if (lights.key) lights.key.intensity *= k; }
      // the memorial floodlit by night: warm white shells, the gilded dome glowing (night photos)
      M.white.emissive.copy(K.flood); M.white.emissiveIntensity = 0.55 * lamps; M.pier.emissive.copy(K.flood); M.pier.emissiveIntensity = 0.3 * lamps;
      M.paving.emissive.copy(K.flood); M.paving.emissiveIntensity = 0.12 * lamps; M.gold.emissiveIntensity = 1 + 9 * lamps;
    },
  };
}

export default { id: 'pishkuh', label: { province: 'خراسان رضوی', city: 'تربت حیدریه', place: 'پیشکوه' }, build };
