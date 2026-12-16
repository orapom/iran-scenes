// IMAGINARY: a carrier of the biggest American class, on fire and sinking in the open Sea of Oman (23.45 N, 59.85 E,
// some 500 km from the Strait of Hormuz). It never happened. No real ship is shown: no name, number, flag or emblem on
// the ship or her aircraft; no people, no attacker, no weapons being fired.
//
// A split view from the sea, as from a camera half under the surface: above the line the long swell, the burning ship
// down by the bow and listing towards us so her deck slopes to the viewer and shows its whole length, aircraft and gear
// sliding off and falling, black smoke leaning with the wind, a lenj far off for scale; below the line her sunk bow and
// red bottom in deep clear blue water fading to black, falling aircraft sinking with trails of bubbles.
import { Vector3, Fog, Color, MathUtils, Group, Matrix4, PerspectiveCamera, PointLight, Vector4 } from 'three';
import { noiseTexture } from './carrier-wreck/noise.js';
import { waterUniforms, seaSurface, meniscus, shafts, particles, backdrop, underwater, foamMap, NF } from './carrier-wreck/water.js';
import { buildHull, hb, L, DECK, DECK_UNDER, OUTLINE, HOLE, outlineZ } from './carrier-wreck/hull.js';
import { deckTexture } from './carrier-wreck/deck.js';
import { buildIsland } from './carrier-wreck/island.js';
import { buildCargo } from './carrier-wreck/cargo.js';
import { buildFire } from './carrier-wreck/fire.js';
import { buildLenj } from './carrier-wreck/lenj.js';
import { buildPours } from './carrier-wreck/pours.js';

const CAM = new Vector3(0, 0.75, 0);
const PITCH = MathUtils.degToRad(9);                 // looking a little up: the waterline sits about a quarter up the frame
// the ship's pose: midships keel at (x, -sink, z); yaw puts her bow to the left and away, stern near on the right
export const POSE = { x: -30, z: -330, yaw: MathUtils.degToRad(160), trim: MathUtils.degToRad(-8), list: MathUtils.degToRad(-11), cross: 255, mid: 168 };
const PHONE = { to: new Vector3(6, 0, -265), turn: 0 };   // a pure shift, so the sea's foam map stays aligned
const SKY = [-0.62, 0.74];
const WIND = new Vector3(0.82, 0, -0.57);              // the smoke's drift: to the right and away

const TOFF = (() => { try { return +new URLSearchParams(location.search).get('t0') || 0; } catch { return 0; } })();   // development: start the clock later
const DBG = (() => { try { const q = new URLSearchParams(location.search); if (!q.get('cam')) return null;
  const v = (k) => new Vector3(...q.get(k).split(',').map(Number)); return { pos: v('cam'), at: v('at'), fov: +q.get('fov') || 0 }; } catch { return null; } })();

export default {
  id: 'carrier-wreck',
  label: { province: 'هرمزگان', city: 'دریای عمان', place: 'ناو هواپیمابر در حال غرق شدن (خیالی)' },
  build(ctx) {
    const { scene, camera, lights, STILL, renderer } = ctx;
    scene.fog = new Fog(new Color(), 2000, 6000);
    camera.near = 0.1; camera.far = 3400;

    const noise = noiseTexture();
    const U = waterUniforms(noise);
    U.uSoot = { value: Array.from({ length: 4 }, () => new Vector4(0, 0, 0, 0)) };
    U.uHot = { value: 1 }; U.uWet = { value: new Vector4(200, 260, 30, 44) };

    // ------------------------------------------------------------ the ship, posed
    const world = new Group(); world.matrixAutoUpdate = false; scene.add(world);   // moved as one on a phone
    const pose = new Group(); world.add(pose);
    const body = new Group(); body.position.x = -POSE.mid; pose.add(body);
    pose.rotation.order = 'YZX';
    pose.rotation.set(POSE.list, POSE.yaw, POSE.trim);
    // sink her until the sea crosses the deck's centre line at x = cross
    pose.position.set(POSE.x, 0, POSE.z); pose.updateMatrixWorld(true);
    const probe = new Vector3(POSE.cross, DECK, 0).applyMatrix4(body.matrixWorld);
    pose.position.y = -probe.y; pose.updateMatrixWorld(true);
    const baseY = pose.position.y;

    const deck = deckTexture();
    const hull = buildHull(U, deck, underwater); body.add(hull.group);
    const island = buildIsland(U, underwater); body.add(island.group);

    // helpers between ship and world coordinates (with the world group at its desktop place)
    const toWorld = (x, y, z, out = new Vector3()) => out.set(x, y, z).applyMatrix4(body.matrixWorld);
    const inv = new Matrix4().copy(body.matrixWorld).invert();
    const toShip = (p, out = new Vector3()) => out.copy(p).applyMatrix4(inv);

    // where the hull meets the sea, for the foam map
    const inOutline = (x, z) => {
      let c = false;
      for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
        const [xi, zi] = OUTLINE[i], [xj, zj] = OUTLINE[j];
        if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
      }
      return c;
    };
    const tmpV = new Vector3(), tmpS = new Vector3();
    const atSurface = (x, z) => {
      toShip(tmpV.set(x, 0, z), tmpS);
      const lx = tmpS.x, ly = tmpS.y, lz = tmpS.z;
      let solid = false;
      if (ly < DECK_UNDER && ly > -1 && lx > 3 && lx < 334) solid = Math.abs(lz) < hb(lx, Math.max(0, ly));
      if (ly >= DECK_UNDER - 2.4 && ly <= DECK && inOutline(lx, lz)) solid = true;
      const deckDepth = (ly > DECK && inOutline(lx, lz)) ? (ly - DECK) : -1;
      return { hull: solid, deck: deckDepth };
    };
    const churn = (x, z) => {
      toShip(tmpV.set(x, 0, z), tmpS);
      return MathUtils.clamp((tmpS.x - 190) / 110, 0, 1) * 0.8 + Math.exp(-((tmpS.x - HOLE.x) ** 2) / 600) * 0.6 + (tmpS.z < 0 ? 0.15 : 0);
    };
    const holeW = toWorld(HOLE.x, 12, outlineZ(HOLE.x, -1) * 0.5);
    const slick = (x, z) => {
      // oil from the hole, spreading along her port side and drifting downwind
      const dx = x - holeW.x, dz = z - holeW.z;
      const along = dx * WIND.x + dz * WIND.z, across = -dx * WIND.z + dz * WIND.x;
      const n = Math.sin(x * 0.031 + z * 0.017) * 0.5 + Math.sin(x * 0.011 - z * 0.043) * 0.5;
      const oil = Math.max(0, 1 - Math.hypot(Math.max(0, along) / 330 + Math.max(0, -along) / 70, (across - 30) / (70 + along * 0.35))) * (0.75 + 0.35 * n);
      const fire = Math.max(0, oil - 0.5) * 2.4 * Math.max(0, 1 - Math.hypot(along - 25, across - 34) / 95) * (0.6 + 0.6 * n);
      return { oil: Math.min(1, oil * 1.2), fire: Math.min(1, fire) };
    };
    const rect = { x: POSE.x - 330, z: POSE.z - 200, w: 660, h: 330 };
    U.uFoam.value = foamMap(rect, { atSurface, churn }, slick);
    U.uFoamRect.value.set(rect.x, rect.z, rect.w, rect.h);

    // ------------------------------------------------------------ the sea
    const sea = seaSurface(U), lip = meniscus(U), rays = shafts(U), motes = particles(U), deep = backdrop(U);
    scene.add(sea, lip, rays, motes, deep);

    // ------------------------------------------------------------ what she carries, the fires, the far boat
    const ctxShip = { U, body, pose, world, toWorld, toShip, atSurface, WIND, STILL, underwater, island, hull, renderer, slick, holeW };
    const cargo = buildCargo(ctx, ctxShip); world.add(cargo.group);
    const fire = buildFire(ctx, ctxShip); world.add(fire.group);
    const lenj = buildLenj(ctx, U, underwater); scene.add(lenj.group);
    const pours = buildPours(ctx, ctxShip); world.add(...pours.objects);

    // fire light on the steel: a few flickering lamps at the biggest fires
    const fireLights = fire.lights.map((f) => { const l = new PointLight(0xff8a3a, 0, 420, 1.6); l.position.copy(f.pos); world.add(l); return l; });

    // ------------------------------------------------------------ layout: desktop, or the phone's narrow frame
    const phoneM = new Matrix4();
    { const st = toWorld(70, 30, 0);   // the stern's quarter, island and fire: brought into the middle of a phone's view
      phoneM.makeTranslation(PHONE.to.x, 0, PHONE.to.z).multiply(new Matrix4().makeRotationY(PHONE.turn))
        .multiply(new Matrix4().makeTranslation(-st.x, 0, -st.z)); }
    let phone = null;
    function layout(isPhone) {
      if (isPhone === phone) return; phone = isPhone;
      world.matrix.copy(isPhone ? phoneM : new Matrix4()); world.updateMatrixWorld(true);
      const m = world.matrix;
      const o = new Vector3(rect.x, 0, rect.z).applyMatrix4(m);
      U.uFoamRect.value.set(o.x, o.z, rect.w, rect.h);   // the phone layout only translates the map (its turn is small; the map follows the ship's middle)
      cargo.layout(m); fire.layout(m);
    }

    // where the sun (moon) stands
    const camProbe = new PerspectiveCamera(), sunDir = new Vector3(), look = new Vector3(0, CAM.y + Math.tan(PITCH) * 100, -100);
    let aspect = 0;
    function aim(cam) {
      if (cam.aspect === aspect && cam.fov === camProbe.fov) return;
      aspect = cam.aspect; camProbe.fov = cam.fov; camProbe.aspect = cam.aspect; camProbe.near = 0.1; camProbe.far = 1000; camProbe.updateProjectionMatrix();
      camProbe.position.copy(CAM); camProbe.lookAt(look); camProbe.updateMatrixWorld();
      sunDir.set(SKY[0], SKY[1], 0.5).unproject(camProbe).sub(camProbe.position).normalize();
      U.uSun.value.copy(sunDir);
      const Ld = sunDir.clone().negate(), eta = 1 / 1.333, ci = -Ld.y, k = 1 - eta * eta * (1 - ci * ci);
      U.uRefr.value.copy(Ld).multiplyScalar(eta).add(new Vector3(0, 1, 0).multiplyScalar(eta * ci - Math.sqrt(k))).normalize();
      lights.key.position.copy(sunDir).multiplyScalar(500);
      U.uGlass.value = cam.aspect < 0.8 ? -16.0 : -20.0;
      layout(cam.aspect < 0.8);
    }

    const sunDay = new Color(1.0, 0.93, 0.82), sunNight = new Color(0.42, 0.5, 0.68);
    const waterDay = new Color('#0d4e7e'), waterNight = new Color('#03101b');
    const tmp = new Color(); let nightNow = 0;
    return {
      camera: { pos: CAM.clone(), look: look.clone(), fov: 42 },
      sky: { ndc: SKY },
      flock: { yMin: 30, yMax: 60, zMin: -260, zMax: -120 },
      update(t, dt, cam) {
        aim(cam);
        if (cam.aspect < 0.8) cam.rotateX(-MathUtils.degToRad(1.5));
        if (DBG) { cam.position.copy(DBG.pos); cam.lookAt(DBG.at); if (DBG.fov) { cam.fov = DBG.fov; cam.updateProjectionMatrix(); } }
        const T = (STILL ? 4.2 : t) + TOFF;
        U.uTime.value = T; U.uCamX.value = cam.position.x;
        motes.material.uniforms.uPx.value = renderer.getPixelRatio() * (renderer.domElement.height / renderer.getPixelRatio() / 800);
        // the ship settles and rolls very slowly in the swell: periods that divide 240 s, so it loops without a jump
        const w = Math.PI * 2 / 240;
        pose.position.y = baseY + Math.sin(T * w * 20) * 0.18 + Math.sin(T * w * 3 + 1) * 0.25;
        pose.rotation.x = POSE.list + Math.sin(T * w * 16 + 0.5) * 0.004 + Math.sin(T * w * 2) * 0.006;
        pose.rotation.z = POSE.trim + Math.sin(T * w * 12 + 2) * 0.0025;
        pose.updateMatrixWorld(true);
        cargo.update(T, dt, cam); const fl = fire.update(T, dt, cam, nightNow); lenj.update(T); pours.update(T);
        fireLights.forEach((l, i) => { l.intensity = fl[i] * MathUtils.lerp(70, 900, nightNow); });
        island.update(T, nightNow);
      },
      applyColors(col, night) {
        nightNow = night;
        U.uNight.value = night;
        U.uSkyTop.value.copy(col.sky1); U.uSkyMid.value.copy(col.sky2); U.uSkyBot.value.copy(col.sky3);
        U.uSunCol.value.copy(sunDay).lerp(sunNight, night).multiplyScalar(MathUtils.lerp(1.8, 0.45, night));
        U.uWater.value.copy(waterDay).lerp(waterNight, Math.pow(night, 0.6));
        scene.fog.color.copy(col.sky3);
        lights.hemi.color.copy(col.sky1).lerp(tmp.set(0xffffff), 0.45);
        lights.hemi.groundColor.copy(U.uWater.value).multiplyScalar(0.8);
        lights.hemi.intensity = MathUtils.lerp(1.5, 0.35, night);
        lights.key.color.copy(sunDay).lerp(sunNight, night); lights.key.intensity = MathUtils.lerp(2.6, 0.35, night);
        lights.back.color.copy(col.sky3); lights.back.intensity = MathUtils.lerp(0.5, 0.08, night);
        lights.back.position.set(-60, 40, 300);
        cargo.applyColors(col, night); fire.applyColors(col, night); lenj.applyColors(col, night); island.applyColors(col, night);
      },
    };
  },
};
