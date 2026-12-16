// IMAGINARY: a carrier of the biggest American class, on fire and sinking in the open Sea of Oman (23.45 N, 59.85 E,
// some 500 km from the Strait of Hormuz). It never happened. No real ship is shown: no name, number, flag or emblem on
// the ship or her aircraft; no people, no attacker, no weapons being fired.
//
// Seen as most photos of these ships are taken: from a helicopter off her port bow quarter, looking down on the whole
// deck. She is going down by the stern: the blunt bow lifted ~30 m clear with its forefoot in the sea, the after deck
// and the island's foot awash in white water, a 5 degree list towards us; aircraft packed along the deck edges, some
// burnt, some slid into a heap at the low port edge, others breaking loose, sliding, going over and into the sea; fires
// on the deck, in a hole torn at the hangar's level and on oil drifting aft along her side; black smoke leaning away
// downwind; a lenj far off for scale.
import { Vector3, Fog, Color, MathUtils, Group, Matrix4, PerspectiveCamera, PointLight, Vector4, BufferGeometry, Float32BufferAttribute, ShaderMaterial, Points, AdditiveBlending } from 'three';
import { noiseTexture } from './carrier-wreck/noise.js';
import { waterUniforms, seaSurface, backdrop, underwater, foamMap } from './carrier-wreck/water.js';
import { buildHull, hb, L, DECK, DECK_UNDER, OUTLINE, HOLE, outlineZ } from './carrier-wreck/hull.js';
import { deckTexture } from './carrier-wreck/deck.js';
import { buildIsland } from './carrier-wreck/island.js';
import { buildHole } from './carrier-wreck/hole.js';
import { buildCargo } from './carrier-wreck/cargo.js';
import { buildFire } from './carrier-wreck/fire.js';
import { buildLenj } from './carrier-wreck/lenj.js';
import { buildPours } from './carrier-wreck/pours.js';

const Q = new URLSearchParams(location.search);
const qv = (k, d) => (Q.get(k) ? new Vector3(...Q.get(k).split(',').map(Number)) : d);
// the ship's pose: midships keel at (x, -sink, z); yaw sets her heading in the world. She is going down by the STERN:
// trimmed bow-up so the sea crosses her deck's centre line `cross` metres from the transom (after deck awash, the bow
// lifted ~30 m clear, its forefoot just in the sea), and listing ~5 degrees to port, towards the camera
export const POSE = { x: -30, z: +(Q.get('pz') || -300), yaw: MathUtils.degToRad(+(Q.get('yaw') || 152)), trim: MathUtils.degToRad(+(Q.get('trim') || 4.4)), list: MathUtils.degToRad(+(Q.get('list') || -5)), cross: +(Q.get('cross') || 34), mid: 168 };
// the view, given in the ship's level frame (x from her transom towards the bow, y up from the sea, z to starboard):
// as owner-1 and most photos of these ships, from a helicopter ~330 m off her port bow quarter, ~95 m up, on a long lens, the bow nearest
// and the deck running away to the island and the sunk stern; the horizon about a fifth of the way down the frame.
// On a phone the camera stands further round towards her bow so that her length runs up the tall frame.
const VIEW = {
  desk: { pos: qv('cp', new Vector3(440, 95, -180)), look: qv('cl', new Vector3(168, 30, 5)), fov: +(Q.get('fov') || 34) },
  phone: { pos: qv('pp', new Vector3(470, 110, -70)), look: qv('pl', new Vector3(180, 22, 8)), fov: +(Q.get('fov') || 34) },
};
const cY = Math.cos(POSE.yaw), sY = Math.sin(POSE.yaw);
const lvl = (v) => new Vector3(POSE.x + cY * (v.x - POSE.mid) + sY * v.z, v.y, POSE.z - sY * (v.x - POSE.mid) + cY * v.z);
const lvlDir = (x, z) => new Vector3(cY * x + sY * z, 0, -sY * x + cY * z).normalize();
const SKY_D = [-0.68, 0.8], SKY_P = [-0.5, 0.88];
// the smoke's drift: aft and to starboard, straight away from the camera, so it never stands between us and the deck
const WIND = lvlDir(-0.72, 0.69);

const TOFF = (() => { try { return +new URLSearchParams(location.search).get('t0') || 0; } catch { return 0; } })();   // development: start the clock later
const DBG = (() => { try { const q = new URLSearchParams(location.search); if (!q.get('cam')) return null;
  const v = (k) => new Vector3(...q.get(k).split(',').map(Number)); return { pos: v('cam'), at: v('at'), fov: +q.get('fov') || 0 }; } catch { return null; } })();

export default {
  id: 'carrier-wreck',
  label: { province: '', city: 'دریای عمان', place: 'ناو هواپیمابر در حال غرق شدن (خیالی)' },
  build(ctx) {
    const { scene, camera, lights, STILL, renderer } = ctx;
    scene.fog = new Fog(new Color(), 2000, 6000);
    camera.near = 1; camera.far = 30000;
    const isPhone0 = (() => { try { return innerWidth / innerHeight < 0.8; } catch { return false; } })();
    const V = isPhone0 ? VIEW.phone : VIEW.desk;
    const camPos = lvl(V.pos), camLook = lvl(V.look), sky = { ndc: (isPhone0 ? SKY_P : SKY_D).slice() };

    const noise = noiseTexture();
    const U = waterUniforms(noise);
    U.uSoot = { value: Array.from({ length: 4 }, () => new Vector4(0, 0, 0, 0)) };
    U.uHot = { value: 1 }; U.uWet = { value: new Vector4(70, 125, 30, 44) };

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

    let lampPx = null;
    const deck = deckTexture();
    const hull = buildHull(U, deck, underwater); body.add(hull.group);
    const island = buildIsland(U, underwater); body.add(island.group);
    body.add(buildHole(U, underwater).group);

    // the deck-edge lamps: a row of small lights round the flight deck's edge, most still burning on the emergency
    // supply, some dead, a few failing and flickering; under the sea they drown
    {
      const pts = [], sd = [];
      const r = ctx.rng(515);
      for (let i = 0; i < OUTLINE.length; i++) {
        const [x0, z0] = OUTLINE[i], [x1, z1] = OUTLINE[(i + 1) % OUTLINE.length], n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 11));
        for (let k = 0; k < n; k++) {
          const u = k / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, alive = r();
          if (alive < 0.3) continue;
          pts.push(x, DECK + 0.25, z * 0.985); sd.push(r(), alive < 0.42 ? 1 : 0);
        }
      }
      const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pts, 3)); g.setAttribute('aS', new Float32BufferAttribute(sd, 2));
      const lampMat = new ShaderMaterial({
        uniforms: { uNight: U.uNight, uTime: U.uTime, uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: AdditiveBlending,
        vertexShader: /* glsl */`attribute vec2 aS; uniform float uTime, uPx, uNight; varying float vB;
          void main() { vec4 w = modelMatrix * vec4(position, 1.0); vec4 mv = viewMatrix * w;
            float fl = aS.y > 0.5 ? step(0.45, fract(sin(floor(uTime * (3.0 + aS.x * 5.0)) * 43.7 + aS.x * 91.0) * 1e4)) : 1.0;
            vB = fl * (0.6 + 0.4 * aS.x) * smoothstep(-0.3, 0.4, w.y) * uNight;
            gl_PointSize = uPx * 1700.0 / max(1.0, -mv.z); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: /* glsl */`varying float vB; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r2 = dot(q, q); if (r2 > 1.0 || vB < 0.01) discard;
            gl_FragColor = vec4(vec3(1.0, 0.82, 0.55) * vB * (exp(-r2 * 9.0) * 1.6 + (1.0 - r2) * 0.15), 1.0); }`,
      });
      const lamps = new Points(g, lampMat); lamps.frustumCulled = false; lamps.renderOrder = 9; body.add(lamps);
      lampPx = lampMat.uniforms.uPx;
    }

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
      return MathUtils.clamp((110 - tmpS.x) / 90, 0, 1) * 0.85 + (tmpS.z < 0 ? 0.2 : 0);
    };
    const holeW = toWorld(HOLE.x, 12, outlineZ(HOLE.x, -1) * 0.5);
    // burning oil: separate patches off her port side, from the hole downwind, each ragged (ship x, metres out from her
    // side at the waterline, radius)
    const patches = [[214, 5, 6], [190, 16, 9], [160, 9, 5.5], [128, 26, 8], [98, 13, 6.5], [70, 34, 5], [46, 18, 7.5], [176, 42, 3.5], [112, 50, 3]]
      .map(([x, off, rr]) => { const w = toWorld(x, 14, -hb(x, 14) - off); return { x: w.x, z: w.z, r: rr * 1.5 }; });
    const slick = (x, z) => {
      // oil from the hole, spreading along her port side and drifting downwind
      const dx = x - holeW.x, dz = z - holeW.z;
      const along = dx * WIND.x + dz * WIND.z, across = -dx * WIND.z + dz * WIND.x;
      const n = Math.sin(x * 0.031 + z * 0.017) * 0.5 + Math.sin(x * 0.011 - z * 0.043) * 0.5;
      const oil = Math.max(0, 1 - Math.hypot(Math.max(0, along) / 330 + Math.max(0, -along) / 70, (across - 30) / (70 + along * 0.35))) * (0.75 + 0.35 * n);
      let fire = 0;
      for (const P of patches) {   // ragged sheets, drawn out downwind, their edges torn by noise at two scales
        const dx2 = x - P.x, dz2 = z - P.z, al = dx2 * WIND.x + dz2 * WIND.z, ac = -dx2 * WIND.z + dz2 * WIND.x;
        const a = Math.atan2(ac, al), rr = P.r * (1 + 0.3 * Math.sin(a * 3 + P.x) + 0.18 * Math.sin(a * 7 + P.z) + 0.1 * Math.sin(a * 13 + P.x * 0.3))
          * (1 + 0.25 * Math.sin(x * 0.7 + z * 0.4) * Math.sin(z * 0.9 - x * 0.3));
        fire = Math.max(fire, 1 - Math.hypot(al / (al > 0 ? 2.1 : 1.0), ac / 0.85) / (rr * 1.1));
      }
      return { oil: Math.min(1, Math.max(oil * 1.2, fire > 0 ? 0.8 : 0)), fire: Math.min(1, Math.max(0, fire) * 1.6) };
    };
    // a fighter half sunk off her side, with white water round it
    const sunkJet = toWorld(250, 14, -hb(250, 14) - 30); sunkJet.y = 0;
    const extra = (x, z) => { const d = Math.hypot(x - sunkJet.x, z - sunkJet.z); return d < 18 ? Math.exp(-((d - 4) ** 2) / 20) * 0.5 : 0; };
    const rect = { x: POSE.x - 330, z: POSE.z - 200, w: 660, h: 330 };
    U.uFoam.value = foamMap(rect, { atSurface, churn, extra }, slick);
    U.uFoamRect.value.set(rect.x, rect.z, rect.w, rect.h);

    // ------------------------------------------------------------ the sea
    const sea = seaSurface(U), deep = backdrop(U);
    scene.add(sea, deep);
    U.uGlass.value = 1e9;

    // ------------------------------------------------------------ what she carries, the fires, the far boat
    const ctxShip = { U, body, pose, world, toWorld, toShip, atSurface, WIND, STILL, underwater, island, hull, renderer, slick, holeW, patches, sunkJet };
    const cargo = buildCargo(ctx, ctxShip); world.add(cargo.group);
    const fire = buildFire(ctx, ctxShip); world.add(fire.group);
    const lenj = buildLenj(ctx, U, underwater); scene.add(lenj.group);
    const pours = buildPours(ctx, ctxShip); world.add(...pours.objects);

    // fire light on the steel: a few flickering lamps at the biggest fires
    const fireLights = fire.lights.map((f) => { const l = new PointLight(0xff7a2a, 0, 110, 2.0); l.position.copy(f.pos); world.add(l); return l; });
    // the burning oil along her port side lights that side from below: one lamp low over the slick, off the hull
    const sideLight = new PointLight(0xff6a20, 0, 55, 2.0); toWorld(185, 6, -outlineZ(185, 1) - 14, sideLight.position); world.add(sideLight);

    // ------------------------------------------------------------ layout: the ship stays put; only the camera changes
    world.updateMatrixWorld(true); cargo.layout(world.matrix); fire.layout(world.matrix);

    // where the sun (moon) stands
    const camProbe = new PerspectiveCamera(), sunDir = new Vector3();
    let aspect = 0;
    function aim(cam) {
      const ph = cam.aspect < 0.8;
      if (cam.aspect === aspect && cam.fov === camProbe.fov) return;
      if (ph !== isPhone0 || aspect === 0) {   // turned or resized across the phone line: move the view (the engine reads these vectors each frame)
        const v = ph ? VIEW.phone : VIEW.desk; camPos.copy(lvl(v.pos)); camLook.copy(lvl(v.look)); sky.ndc.splice(0, 2, ...(ph ? SKY_P : SKY_D));
      }
      aspect = cam.aspect; camProbe.fov = cam.fov; camProbe.aspect = cam.aspect; camProbe.near = 1; camProbe.far = 1000; camProbe.updateProjectionMatrix();
      camProbe.position.copy(camPos); camProbe.lookAt(camLook); camProbe.updateMatrixWorld();
      sunDir.set(sky.ndc[0], sky.ndc[1], 0.5).unproject(camProbe).sub(camProbe.position).normalize();
      U.uSun.value.copy(sunDir);
      const Ld = sunDir.clone().negate(), eta = 1 / 1.333, ci = -Ld.y, k = 1 - eta * eta * (1 - ci * ci);
      U.uRefr.value.copy(Ld).multiplyScalar(eta).add(new Vector3(0, 1, 0).multiplyScalar(eta * ci - Math.sqrt(k))).normalize();
      // the key light from the sun's side, but higher than the low disc itself, so the deck is not lit only at a graze
      const kd = sunDir.clone(); kd.y = Math.max(kd.y, 0.45); kd.normalize();
      lights.key.position.copy(kd).multiplyScalar(500);
    }

    const sunDay = new Color(1.0, 0.93, 0.82), sunNight = new Color(0.42, 0.5, 0.68);
    const waterDay = new Color('#0d4e7e'), waterNight = new Color('#03101b');
    const tmp = new Color(); let nightNow = 0;
    return {
      camera: { pos: camPos, look: camLook, fov: V.fov },
      sky,
      flock: { yMin: 60, yMax: 95, zMin: -200, zMax: -80 },
      update(t, dt, cam) {
        aim(cam);
        if (DBG) { cam.position.copy(DBG.pos); cam.lookAt(DBG.at); if (DBG.fov) { cam.fov = DBG.fov; cam.updateProjectionMatrix(); } }
        const T = (STILL ? 4.2 : t) + TOFF;
        U.uTime.value = T; U.uCamX.value = cam.position.x;
        lampPx.value = renderer.getPixelRatio() * (renderer.domElement.height / renderer.getPixelRatio() / 800);
        // the ship settles and rolls very slowly in the swell: periods that divide 240 s, so it loops without a jump
        const w = Math.PI * 2 / 240;
        pose.position.y = baseY + Math.sin(T * w * 20) * 0.18 + Math.sin(T * w * 3 + 1) * 0.25;
        pose.rotation.x = POSE.list + Math.sin(T * w * 16 + 0.5) * 0.004 + Math.sin(T * w * 2) * 0.006;
        pose.rotation.z = POSE.trim + Math.sin(T * w * 12 + 2) * 0.0025;
        pose.updateMatrixWorld(true);
        cargo.update(T, dt, cam); const fl = fire.update(T, dt, cam, nightNow); lenj.update(T); pours.update(T);
        fireLights.forEach((l, i) => { l.intensity = fl[i] * MathUtils.lerp(300, 1700, nightNow) * (0.8 + 0.4 * Math.sin(T * (5.3 + i) + i * 2.1) * Math.sin(T * 2.9 + i)); });
        sideLight.intensity = fl[3] * MathUtils.lerp(80, 450, nightNow);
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
        lights.hemi.intensity = MathUtils.lerp(1.5, 0.34, night);
        if (night > 0) lights.hemi.color.lerp(tmp.setRGB(0.45, 0.55, 0.8), night * 0.6);   // cool moonlit sky fill
        lights.key.color.copy(sunDay).lerp(sunNight, night); lights.key.intensity = MathUtils.lerp(2.6, 1.5, night);
        lights.back.color.copy(col.sky3); lights.back.intensity = MathUtils.lerp(0.5, 0.08, night);
        lights.back.position.set(-60, 40, 300);
        cargo.applyColors(col, night); fire.applyColors(col, night); lenj.applyColors(col, night); island.applyColors(col, night);
      },
    };
  },
};
