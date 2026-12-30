// The JavaScript side of the comparison at /rust/: the prayer hall of the Nasir al-Mulk Mosque alone, made by the live scene's own modules and three.js, lit as
// ../scenes/nasir-al-mulk.js lights it. Nothing of the live scene is changed or copied here; only what puts its hall together is written again, without the
// court, the street, the sky, the visitors and the day clock, because the Rust side (rust/) has none of them either.
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Fog, Color, Vector3, DirectionalLight, HemisphereLight, NeutralToneMapping, SRGBColorSpace, PCFShadowMap, MathUtils } from 'three';
import { lightUniforms, bounceMap, SUN } from '../scenes/nasir-al-mulk/light.js';
import * as hall from '../scenes/nasir-al-mulk/hall.js';
import * as columns from '../scenes/nasir-al-mulk/columns.js';
import * as floor from '../scenes/nasir-al-mulk/floor.js';
import * as rugs from '../scenes/nasir-al-mulk/rugs.js';
import * as windows from '../scenes/nasir-al-mulk/windows.js';
import * as beams from '../scenes/nasir-al-mulk/beams.js';
import * as lamps from '../scenes/nasir-al-mulk/lamps.js';
import * as furnishings from '../scenes/nasir-al-mulk/hall-furnishings.js';
import { windowTextures } from '../scenes/nasir-al-mulk/tex/window.js';
import { beginDrawing, allDrawn } from '../scenes/nasir-al-mulk/tex/drawn.js';
import { sunLight } from '../lib/sun-light.js';
import { depthOnly } from '../fit.js';
import { BOX, CLEAR, isPhone } from './spots.js';
import { walker } from './walk.js';

const smooth = MathUtils.smoothstep, lerp = MathUtils.lerp;

// opts: { workers: the sheets drawn beside the page, as the live scene does (true), mark(name): called as each stage is done }
export async function twin(canvas, { workers = true, mark = () => {}, attributes = {}, keep = false, paint = null } = {}) {   // paint: the file of the Rust painter, when it is to draw the sheets (painted.js)
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', ...attributes });
  renderer.debug.checkShaderErrors = false; renderer.setPixelRatio(1);
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1; renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene(), camera = new PerspectiveCamera(62, 1, 0.05, 400); scene.fog = new Fog(0x000000, 200, 400); depthOnly(renderer, isPhone() ? scene : null);   // (the shadow picture without colours, 16 bits deep on phones, as on the live page)
  const hemi = new HemisphereLight(0xffffff, 0x888888, 1.6); scene.add(hemi);
  mark('renderer'); const P = paint ? await (await import('./painted.js')).painter(paint, renderer) : null;

  // the lights, and every shader asked for at once, made by the card side by side while the sheets are still being drawn (as the Rust side does; the live page asks for them later)
  let made = null, light, compiled;
  function lit() {
    const { U, colG, winG, beamM, lampG } = made, { inMat, outMat, haloMat, halo, blow } = winG.userData;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
    const sun = new DirectionalLight(0xfff1dc, 9); sun.shadow.mapSize.set(4096, 4096); sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
    sunLight({ renderer, STILL: true }, sun, { north: 142, box: BOX, dir: SUN.clone(), bias: 0.04 }); scene.add(sun, sun.target);
    const C = { skyDay: new Color('#b9bcc0'), gDay: new Color('#b3a08c'), skyNight: new Color('#a39d9f'), gNight: new Color('#86706c') };
    let night = -1, beamK = 0;
    light = (n) => {   // as applyColors() of the live scene, for the hour it was composed for (light.k = 1) and for a full night
      if (n === night) return; night = n; const day = 1 - n, lamp = smooth(n, 0.3, 1); U.uSunOn.value = n > 0.98 ? 0 : 1;
      const shade = 1 + 0.7 * (1 - smooth(-SUN.z, 0.3, 0.8));
      sun.intensity = 62 * day; U.uGlassK.value = 1; U.uBounceK.value = 17 * day; U.uFillK.value = 0.72 * day * shade; inMat.color.setRGB(1, 1, 1).multiplyScalar(lerp(3.7, 0.17, n));
      haloMat.opacity = 0.26 * day; blow.value = day; beamK = 0.0015 * day; U.uOutSun.value = 0.075; U.uSkyK.value = lerp(2.3, 0.1, n); U.uSkyCol.value.set(n > 0.5 ? '#7a86d0' : '#c8d4e4'); U.uFloodK.value = lamp;
      outMat.emissive.setRGB(1, 0.85, 0.7).multiplyScalar(0.9 * lamp); outMat.color.setScalar(1 - 0.75 * lamp);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, n); hemi.groundColor.copy(C.gDay).lerp(C.gNight, n); hemi.intensity = lerp(0.72, 0.8, n) * (1 + (shade - 1) * day);
      U.uLampK.value = 26 * lamp; lampG.userData.brass.emissive.setRGB(0.34, 0.12, 0.05).multiplyScalar(0.1 * lamp); lampG.userData.glow.color.setRGB(1, 0.98, 0.95).multiplyScalar(0.15 + 7 * lamp);
      beamM.material.uniforms.uBeamK.value = beamK; halo.visible = haloMat.opacity > 0.01; beamM.visible = beamK > 0; renderer.setClearColor(CLEAR[n > 0.5 ? 1 : 0]);
    };
    light(0); renderer.setSize(canvas.width, canvas.height, false); camera.position.set(0, 1.6, 0); camera.lookAt(1, 1.6, 0); compiled = renderer.compileAsync(scene, camera);
  }
  // made as the live page makes it: in steps, the page free in between, the sheets drawn by workers meanwhile
  const steps = (function* () {
    beginDrawing({ soon: workers && !P }); const glass = P ? P.glass() : windowTextures(); yield; const U = lightUniforms(true, glass); P?.lit(U); yield; mark('windows drawn');
    const pctx = { U }, IN = new Group(); scene.add(IN);
    const hallG = hall.build(pctx); yield; const colG = columns.build(pctx); yield; const floorG = floor.build(pctx); yield; const rugG = rugs.build(pctx); yield;
    const winG = windows.build(pctx); yield; const beamM = beams.build(pctx); yield; const lampG = lamps.build(pctx); yield; const furnG = furnishings.build(pctx); yield;
    IN.add(furnG, hallG, colG, floorG, rugG, winG, beamM, lampG);
    colG.traverse((m) => { m.renderOrder = -2; }); floorG.traverse((m) => { m.renderOrder = -1; }); hallG.getObjectByName('vault').renderOrder = 1;
    mark('shapes made'); made = { U, colG, winG, beamM, lampG }; lit(); yield; if (P) yield P.all(); else yield* allDrawn(); mark('sheets drawn');
  })();
  for (;;) { const t = performance.now(); let r; do r = steps.next(); while (!r.done && !r.value?.then && performance.now() - t < 8); if (r.done) break; if (r.value?.then) await r.value; else await new Promise((f) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); f(); }; c.port2.postMessage(0); }); }
  await compiled; mark('shaders ready'); const { U, colG } = made, fwd = new Vector3(), look = new Vector3(); let frames = 0;
  // what the page itself need not keep once the card has it: the numbers of the shapes, the drawn sheets (the Rust side lets go of them too)
  let kept = keep; function letGo() {
    kept = true; const seen = new Set(); scene.traverse((m) => { if (!m.isMesh) return; m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); for (const a of [...Object.values(m.geometry.attributes), m.geometry.index]) if (a && a.count > 100) a.array = new a.array.constructor(0);
      for (const v of [...Object.values(m.material), ...Object.values(m.material.uniforms || {}).map((u) => u.value)]) if (v?.isCanvasTexture) seen.add(v); });
    for (const u of Object.values(U)) if (u.value?.isCanvasTexture) seen.add(u.value); for (const t of seen) if (t.isDataTexture) t.image.data = null; else t.image.width = t.image.height = 1; const c = document.createElement('canvas'); c.width = c.height = 1; bounceMap(c);
  }
  return {
    walk: walker(), renderer, scene, camera, get memory() { return performance.memory?.usedJSHeapSize || 0; },
    // eye: [x, y, z]; dir: where it looks (a direction); w, h in points of the canvas
    frame(eye, dir, fov, w, h, n) {
      light(n); if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
      if (camera.fov !== fov || camera.aspect !== w / h) { camera.fov = fov; camera.aspect = w / h; camera.updateProjectionMatrix(); }
      camera.position.set(...eye); camera.lookAt(look.set(eye[0] + dir[0], eye[1] + dir[1], eye[2] + dir[2])); camera.updateMatrixWorld();
      colG.userData.lod(camera.position, ++frames > 3 ? camera.getWorldDirection(fwd) : null); if (frames === 1) { const all = []; scene.traverse((m) => { if (m.isMesh && m.frustumCulled) { m.frustumCulled = false; all.push(m); } }); renderer.render(scene, camera); for (const m of all) m.frustumCulled = true; } else renderer.render(scene, camera);   // (the first picture sends everything, seen or not, as the Rust side does)
      if (!kept && frames > 4) letGo();
    },
  };
}
