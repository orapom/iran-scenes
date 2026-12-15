// Mount Damavand (قله دماوند) seen from the Lar plain in spring: the snow-streaked cone rising behind brown foothills,
// a green meadow full of poppies under the camera, the Lar river glinting across it, sheep grazing far off.
// The camera never moves far, so all the detail is spent on that one view. Modules live in ./damavand/.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils } from 'three';
import { U } from './damavand/shade.js';
import { detailTextures } from './damavand/textures.js';
import { makeLand, landMaterial, landMesh, damavandMesh, KNOLL } from './damavand/terrain.js';
import { grassField } from './damavand/grass.js';
import { flowerField } from './damavand/flowers.js';
import { riverMesh } from './damavand/water.js';
import { rocks, cushions, sheep } from './damavand/props.js';

function build(ctx) {
  const { scene, lights } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0009); // main.js recolours it each frame; our shaders use their own haze

  const tex = detailTextures();
  const L = makeLand();
  const mat = landMaterial(tex);
  scene.add(landMesh(L, mat));
  scene.add(damavandMesh(mat));
  const grass = grassField(L), flowers = flowerField(L);
  grass.renderOrder = flowers.renderOrder = -1; // drawn first, so the ground under them is skipped by the depth test
  scene.add(grass, flowers);
  const river = riverMesh(L, tex), herd = sheep(L);
  scene.add(river.mesh, rocks(L, tex), cushions(L), herd.mesh);
  if (/[?&]debug=1/.test(location.search)) window.__dmv = { scene, grass, flowers, L };

  // the sun from ahead and to the right, high (lights the cone's south-east flank and rims the meadow); by night the
  // same light is the moon, high and cold, from the same side
  const sun = new DirectionalLight(0xffffff, 3); sun.position.copy(U.uSunDir.value).multiplyScalar(100); scene.add(sun);
  const day = { sun: new Color('#fff3e2'), moon: new Color('#9fb6e8'), skyDay: new Color('#dfe7ef'), gDay: new Color('#6f6a4a'), skyNight: new Color('#33476e'), gNight: new Color('#0c121c') };
  const hz = new Color();

  return {
    camera: { pos: new Vector3(0, KNOLL + 1.65, 0), look: new Vector3(0, KNOLL + 4.3, -100), fov: 40 },
    sky: { ndc: [0.7, 0.8] },
    flock: { yMin: 12, yMax: 34, zMin: -140, zMax: -75 },
    update(t, dt, camera) {
      U.uTime.value = t; herd.place(t, dt);
      // narrow (phone) screens: turn a little toward the cone so its summit stays on screen, just right of the moon
      const pan = MathUtils.clamp((1.05 - camera.aspect) / 0.6, 0, 1) * 6.5 * Math.PI / 180;
      if (pan > 0) camera.rotateY(-pan);
    },
    applyColors(col, night) {
      U.uNight.value = night; river.colors(col);
      hz.copy(col.sky3).lerp(col.sky2, 0.3); U.uHaze.value.copy(hz);
      U.uHazeK.value = MathUtils.lerp(0.00085, 0.0006, night);
      const { hemi, back, key } = lights;
      sun.color.copy(day.sun).lerp(day.moon, night); sun.intensity = MathUtils.lerp(3.8, 1.0, night);
      hemi.color.copy(day.skyDay).lerp(day.skyNight, night); hemi.groundColor.copy(day.gDay).lerp(day.gNight, night);
      hemi.intensity = MathUtils.lerp(0.95, 0.4, night);
      back.intensity = MathUtils.lerp(0.5, 0.25, night); key.intensity = 0;
    },
  };
}

export default { id: 'damavand', label: { province: 'مازندران', city: 'آمل', place: 'قله دماوند' }, build };
