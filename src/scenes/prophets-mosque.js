// The Prophet's Mosque, Medina: the classic view from the southern courtyard, ~95 m from the qibla wall, looking
// north at the Ottoman south front: its portico of 25 lattice-screened arches under leaf merlons, the tan upper wall,
// the White Dome and the Green Dome behind it, the main minaret (al-Ra'isiyya, red-brown chevrons) by the Green Dome
// and the Bab as-Salam minaret with its green spire on the left, the Saudi minarets beyond, the folding barriers, the
// granite lamp columns and the polished white marble, with the great umbrellas over the courtyards either side
// (open by day, folded at dusk and night). By night the floodlit front glows warm, the minarets shine with green
// rings, the lanterns burn and the marble mirrors it all. Built as the whole precinct at true scale from the OSM
// plan, so it can be walked. Visitors are small and far; no person is shown up close. Modules: ./prophets-mosque/.
import { Vector3, Color, FogExp2, DirectionalLight, MathUtils, PCFShadowMap, PMREMGenerator, Scene, Mesh, SphereGeometry, ShaderMaterial, BackSide, MeshDepthMaterial, RGBADepthPacking } from 'three';
import { noiseTexture } from './prophets-mosque/noise.js';
import { surface } from './prophets-mosque/surface.js';
import { facade } from './prophets-mosque/facade.js';
import { greenDome } from './prophets-mosque/green-dome.js';
import { whiteDome } from './prophets-mosque/white-dome.js';
import { minarets } from './prophets-mosque/minarets.js';
import { wings } from './prophets-mosque/wings.js';
import { city } from './prophets-mosque/city.js';
import { floor } from './prophets-mosque/floor.js';
import { lamps } from './prophets-mosque/lamps.js';
import { umbrellas } from './prophets-mosque/umbrellas.js';
import { barriers } from './prophets-mosque/barriers.js';
import { life } from './prophets-mosque/life.js';
import { CAM as C0, HEADING, YARD } from './prophets-mosque/plan.js';

const CAM = { pos: new Vector3(...C0.pos), look: new Vector3(...C0.look), fov: C0.fov };

// a small sky-and-ground environment for the metals and polished stone: a pale Medina sky over sunlit marble by day,
// a dark sky over the lamp-lit paving by night
function environments(renderer) {
  const pm = new PMREMGenerator(renderer), make = (night) => {
    const sc = new Scene();
    sc.add(new Mesh(new SphereGeometry(10, 32, 16), new ShaderMaterial({
      side: BackSide, depthWrite: false, uniforms: { uN: { value: night } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uN; varying vec3 vD;
        void main(){ float y = vD.y; vec3 c;
          if (uN < 0.5) { c = mix(vec3(1.25, 1.22, 1.15), vec3(0.35, 0.55, 0.95), pow(max(y, 0.0), 0.6));
            if (y < 0.12) c = mix(vec3(0.95, 0.85, 0.7), c, smoothstep(-0.02, 0.12, y));
            if (y < -0.02) c = vec3(0.85, 0.83, 0.8);
          } else { c = mix(vec3(0.05, 0.06, 0.1), vec3(0.01, 0.015, 0.03), max(y, 0.0));
            float az = atan(vD.z, vD.x); c += vec3(1.6, 1.3, 0.9) * smoothstep(0.9, 0.99, sin(az * 9.0)) * smoothstep(0.12, 0.0, abs(y - 0.04));
            if (y < -0.02) c = vec3(0.4, 0.34, 0.27); }
          gl_FragColor = vec4(c, 1.0); }`,
    })));
    const t = pm.fromScene(sc, 0.02).texture; return t;
  };
  const env = { day: make(0), night: make(1) }; pm.dispose(); return env;
}

function build(ctx) {
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  ctx.camera.far = 3000;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0012);
  const U = { uNight: { value: 0 }, uLamp: { value: 0 }, uTime: { value: 0 }, uOpen: { value: 1 }, noise: noiseTexture(256) };
  U.mat = surface(U);
  const env = environments(renderer);
  scene.environment = env.day;

  U.lit = surface(U, { key: 'lit', lit: true });
  const F = facade(U.mat), GD = greenDome(U.mat), WD = whiteDome(U.mat), MN = minarets(U.lit), WG = wings(U.mat);
  const CT = city(U.mat), LP = lamps(U.mat), UM = umbrellas(U), BR = barriers(U.mat);
  scene.add(F, GD, WD, WG, LP, BR, ...MN, ...CT, ...UM);
  // the folded or open canopies cast their own shadows: a depth material that bends the sheet the same way
  const can = UM[1], dm = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  dm.onBeforeCompile = (sh) => {
    sh.uniforms.uOpen = U.uOpen;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uOpen;\n' + UMB_GLSL).replace('#include <begin_vertex>', 'vec3 transformed = umb(uv, uOpen);');
  };
  can.customDepthMaterial = dm;
  const FL = floor(renderer, U, (sc) => { const L = []; sc.traverse((o) => { if (o.isSprite || o.isBatchedMesh || o.userData.noReflect) L.push(o); }); return L; });
  scene.add(FL.mesh);
  const LF = life(scene, CAM.pos, ctx.STILL);

  // the sun: from its real place (sky.realSunDir), shadows drawn again only when it moves
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3), mid = new Vector3(5, 10, -10);
  const sunDir = new Vector3(-0.55, 0.62, 0.56).normalize(), lastDir = new Vector3();
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 130, bottom: -130, near: 50, far: 600 });
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.08; sun.shadow.radius = 2;
  scene.add(sun, sun.target);
  const aimSun = () => { sun.position.copy(mid).addScaledVector(sunDir, 250); sun.target.position.copy(mid); sun.target.updateMatrixWorld(); };
  aimSun();

  const Cc = { day: new Color('#fff4e6'), moon: new Color('#9fb2d8'), sky: new Color('#c6d4e6'), gnd: new Color('#d8d0c2'), skyN: new Color('#1c2640'), gndN: new Color('#3a3024') };
  let envN = -1, open = 1, openTo = 1, first = true;
  if (/[?&]debug=1/.test(location.search)) window.__pm = { scene, FL, U, sun, buildMs: () => Math.round(performance.now() - t0), tris: () => renderer.info.render.triangles, calls: () => renderer.info.render.calls };
  const buildMs = Math.round(performance.now() - t0);
  if (/[?&]debug=1/.test(location.search)) console.log('prophets-mosque build ms', buildMs);

  const solids = () => [F, GD, WD, WG, BR, LP, UM[0], ...MN, ...CT];
  return {
    camera: CAM,
    sky: { heading: HEADING, lim: 3.2 },
    flock: { yMin: 22, yMax: 48, zMin: -120, zMax: -30 },
    update(t, dt, camera) {
      U.uTime.value = t;
      if (camera.aspect < 0.8) {
        // a portrait phone: the classic upright photo (tasnim15, tasnim17): a little east and further back, aimed
        // between the White Dome and the main minaret so both domes and the minaret stand in the narrow frame
        camera.position.x += 16; camera.position.z += 18; camera.rotateY(-0.085); camera.rotateX(0.075);
        if (camera.fov !== 54) { camera.fov = 54; camera.updateProjectionMatrix(); }
      }
      // the umbrellas open and fold slowly (a few minutes in reality; ~20 s here)
      open += Math.sign(openTo - open) * Math.min(Math.abs(openTo - open), dt * 0.05);
      U.uOpen.value = open * open * (3 - 2 * open);
      if (Math.abs(openTo - open) > 1e-4) renderer.shadowMap.needsUpdate = true;
      FL.update(); LF.update(t, dt, camera);
    },
    applyColors(col, night, sky) {
      const lamp = sky && sky.sunAlt !== undefined ? MathUtils.smoothstep(-sky.sunAlt, -4, 4) : MathUtils.smoothstep(night, 0.3, 1.0);
      U.uNight.value = night; U.uLamp.value = lamp;
      // umbrellas: open once the sun is ~8 deg up, folded in the evening and through the night
      const alt = sky && sky.sunAlt !== undefined ? sky.sunAlt : (night > 0.5 ? -20 : 40);
      openTo = alt > 8 ? 1 : 0;
      if (ctx.STILL || first) { open = openTo; first = false; }
      if (sky && sky.realSunDir && sky.sunAlt > -2) sunDir.copy(sky.realSunDir);
      else if (sky && sky.moonDir && sky.moonAlt > 0) sunDir.copy(sky.moonDir);
      if (sunDir.y < 0.08) sunDir.y = 0.08;
      sunDir.normalize();
      if (lastDir.angleTo(sunDir) > 0.006) { lastDir.copy(sunDir); aimSun(); renderer.shadowMap.needsUpdate = true; }
      const isN = night > 0.5 ? 1 : 0;
      if (isN !== envN) { envN = isN; scene.environment = isN ? env.night : env.day; }
      scene.environmentIntensity = MathUtils.lerp(0.85, 0.5, night);
      if (scene.fog && scene.fog.isFogExp2) scene.fog.density = MathUtils.lerp(0.0011, 0.0009, night);
      sun.color.copy(Cc.day).lerp(Cc.moon, night); sun.intensity = MathUtils.lerp(2.7, 0.25, night);
      const { hemi, back, key } = lights;
      hemi.color.copy(Cc.sky).lerp(Cc.skyN, night); hemi.groundColor.copy(Cc.gnd).lerp(Cc.gndN, night);
      hemi.intensity = MathUtils.lerp(0.7, 0.3, night);
      back.intensity = 0; key.intensity = 0;
      LF.applyColors(col, night);
    },
    explore: {
      bounds: [[YARD.x0 + 2, YARD.z0 + 2], [YARD.x1 - 2, YARD.z0 + 2], [YARD.x1 - 2, YARD.z1 - 2], [YARD.x0 + 2, YARD.z1 - 2]],
      ground: [FL.mesh],
      solids,
      fly: { maxY: 140, up: 30 },
    },
  };
}

// the canopy's shape (the same function as in umbrellas.js' material), for the shadow pass
const UMB_GLSL = `
  vec3 umb(vec2 uv, float o){
    float a = uv.x * 6.28318, s = max(uv.y, 0.04);
    float sq = 12.75 / max(abs(cos(a)), abs(sin(a)));
    float sc = 1.0 - 0.07 * pow(abs(sin(a * 4.0)), 0.6);
    float rO = s * sq * sc, yO = 8.0 + 6.4 * pow(s, 1.25) - 0.9 * s * (1.0 - s) * 4.0 * pow(abs(sin(a * 4.0)), 2.0);
    float pleat = 0.55 + 0.45 * abs(cos(a * 4.0));
    float rC = (0.35 + 1.15 * sin(3.14159 * min(s * 1.05, 1.0)) * (1.0 - 0.55 * s)) * pleat, yC = 8.0 + 13.7 * s;
    return vec3(cos(a) * mix(rC, rO, o), mix(yC, yO, o), sin(a) * mix(rC, rO, o));
  }`;

export default { id: 'prophets-mosque', label: { city: 'مدینه', place: 'مسجدالنبی (ص)' }, build };
