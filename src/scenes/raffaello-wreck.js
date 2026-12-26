// The wreck of the liner Raffaello (Trieste 1965) off Bushehr, sunk in the Iran-Iraq War in 1983, seen in a split
// view from the surface among the buoys that mark her: above the line the Gulf and its sky, the sun (the moon) low in
// the west and the lattice buoys; below it, in water made far clearer than the real Gulf so she can be seen, the great
// ship lying heeled 65 degrees onto her port side in the sand 34 m down, seen from her port quarter about 20 degrees
// off her axis (wider angles show only her deck plan, with the funnels pointing at the lens): the stepped decks of her
// stern with their rows of windows facing the viewer, her two lattice-caged funnels lying on their sides under their
// flat hoods, her hull running away into the blue; rust, growth, debris and fish. No source
// says how she lies (see the PROGRESS notes); her highest steel is about 7 m under the surface, as the newest reports say.
import { Vector3, Fog, Color, PerspectiveCamera, MathUtils, Group, Matrix4 } from 'three';
import { noiseTexture } from './raffaello-wreck/noise.js';
import { waterUniforms, seaSurface, meniscus, shafts, particles } from './raffaello-wreck/water.js';
import { buildShipSteps, FUNNELS } from './raffaello-wreck/ship.js';
import { seabed } from './raffaello-wreck/seabed.js';
import { buoys } from './raffaello-wreck/buoys.js';
import { life } from './raffaello-wreck/life.js';

const PITCH = MathUtils.degToRad(16), CAM = new Vector3(0, 0.6, 0);
// where she lies, seen from her port side (the side she fell to, so her decks face the viewer), from off her port
// quarter: stern to the right and nearest, bow away to the left. x, z: her keel amidships.
const LIE = { heel: 65, yaw: 110, x: -24, z: -172, top: -7, cam: CAM };
// on a phone, the same wreck turned and brought nearer so the funnels fill the narrow frame
const PHONE = { turn: MathUtils.degToRad(-24), to: new Vector3(-7, 0, -98), tilt: MathUtils.degToRad(4) };
const SKY = [-0.5, 0.78];   // nearer the middle than the corner, so the wide lens does not stretch the moon
export default {
  id: 'raffaello-wreck',
  label: { province: 'بوشهر', city: 'بوشهر', place: 'کشتی غرق‌شده رافائل' },
  *build(ctx) {
    const { scene, camera, lights, STILL, renderer } = ctx; yield;
    scene.fog = new Fog(new Color(), 300, 3200);
    camera.near = 0.05; camera.far = 3200;

    const noise = noiseTexture(); yield;
    const U = waterUniforms(noise);
    const sea = seaSurface(U), lip = meniscus(U), rays = shafts(U), motes = particles(U);
    scene.add(sea, lip, rays, motes);

    const world = new Group(); world.matrixAutoUpdate = false; scene.add(world); yield;
    const ship = yield* buildShipSteps(ctx, U, LIE); yield; world.add(ship.group);
    const bed = seabed(U, ship, CAM); yield; world.add(bed.group);
    const marks = buoys(ctx); scene.add(marks.group);
    const F = ship.world((FUNNELS[0] + FUNNELS[1]) / 2, 36, 0);
    const spots = {
      near: new Vector3(-3, -5.5, -17), funnels: ship.world(FUNNELS[0], 40, 0), stern: ship.world(14, 24, -6),
      bait: ship.world(118, 30, -10), hull: ship.world(150, 20, -16),
    };
    const fish = life(ctx, U, ship, spots); world.add(fish.group);
    const nearWorld = spots.near.clone();
    const phoneM = new Matrix4().makeTranslation(PHONE.to.x, 0, PHONE.to.z)
      .multiply(new Matrix4().makeRotationY(PHONE.turn)).multiply(new Matrix4().makeTranslation(-F.x, 0, -F.z));
    function layout(phone) {
      world.matrix.copy(phone ? phoneM : new Matrix4()); world.updateMatrixWorld(true);
      // the near school stays near the lens whichever way the wreck is turned
      spots.near.copy(nearWorld).applyMatrix4(world.matrix.clone().invert());
    }

    // where the sun (moon) stands: the same point on screen the engine puts it at, from the base view
    const probe = new PerspectiveCamera(), sunDir = new Vector3(), look = new Vector3(0, CAM.y - Math.tan(PITCH) * 100, -100);
    let aspect = 0;
    function aim(cam) {
      if (cam.aspect === aspect && cam.fov === probe.fov) return;
      aspect = cam.aspect; probe.fov = cam.fov; probe.aspect = cam.aspect; probe.near = 0.1; probe.far = 1000; probe.updateProjectionMatrix();
      probe.position.copy(CAM); probe.lookAt(look); probe.updateMatrixWorld();
      sunDir.set(SKY[0], SKY[1], 0.5).unproject(probe).sub(probe.position).normalize();
      U.uSun.value.copy(sunDir);
      // Snell: the light bends down as it enters the sea
      const L = sunDir.clone().negate(), eta = 1 / 1.333, ci = -L.y, k = 1 - eta * eta * (1 - ci * ci);
      U.uRefr.value.copy(L).multiplyScalar(eta).add(new Vector3(0, 1, 0).multiplyScalar(eta * ci - Math.sqrt(k))).normalize();
      lights.key.position.copy(U.uRefr.value).multiplyScalar(-100);
      // the glass: far enough out that the waterline sits just under the horizon
      U.uGlass.value = cam.aspect < 0.8 ? -14.0 : -16.0;
      layout(cam.aspect < 0.8);
    }

    const sunDay = new Color(1.0, 0.9, 0.76), sunNight = new Color(0.4, 0.5, 0.68);
    const waterDay = new Color('#2a7d84'), waterNight = new Color('#061c26');
    const waterFarDay = new Color('#1b6a8c'), waterFarNight = new Color('#051826');
    const tmp = new Color();
    return {
      camera: { pos: CAM.clone(), look: look.clone(), fov: 52 },
      sky: { ndc: SKY },
      flock: { yMin: 8, yMax: 22, zMin: -140, zMax: -50 },
      update(t, dt, cam) {
        aim(cam);
        if (cam.aspect < 0.8) cam.rotateX(-PHONE.tilt);   // a phone looks a little further down, so the waterline sits near a quarter of the way down
        U.uTime.value = STILL ? 4.2 : t; U.uCamX.value = cam.position.x;
        motes.material.uniforms.uPx.value = renderer.getPixelRatio() * (renderer.domElement.height / renderer.getPixelRatio() / 800);
        ship.update(t, dt); marks.update(t, dt, cam); fish.update(t, dt);
      },
      applyColors(col, night) {
        U.uNight.value = night;
        U.uSkyTop.value.copy(col.sky1); U.uSkyMid.value.copy(col.sky2); U.uSkyBot.value.copy(col.sky3);
        U.uSunCol.value.copy(sunDay).lerp(sunNight, night).multiplyScalar(MathUtils.lerp(1.9, 0.5, night));
        U.uWater.value.copy(waterDay).lerp(waterNight, Math.pow(night, 0.6));
        U.uWaterFar.value.copy(waterFarDay).lerp(waterFarNight, Math.pow(night, 0.6));
        U.uCausK.value = MathUtils.lerp(1.0, 1.2, night);
        // under water the light is the sea's: a blue-green sky, a dark floor, the sun's beam bent down steeply
        lights.hemi.color.copy(U.uWater.value).multiplyScalar(2.4).lerp(tmp.set(0xf4f2ea), 0.75);
        lights.hemi.groundColor.copy(U.uWater.value).multiplyScalar(1.1).lerp(tmp.set(0xd8d0b8), 0.3);   // light thrown back up by the pale sand
        lights.hemi.intensity = MathUtils.lerp(3.2, 1.1, night);
        lights.key.color.copy(sunDay).lerp(sunNight, night); lights.key.intensity = MathUtils.lerp(3.4, 1.1, night);
        lights.back.color.copy(U.uWater.value).lerp(tmp.set(0xffffff), 0.3); lights.back.intensity = MathUtils.lerp(0.5, 0.15, night);
        lights.back.position.set(30, -20, 40);
        marks.applyColors(col, night); ship.applyColors(col, night); fish.applyColors(col, night);
      },
    };
  },
};
