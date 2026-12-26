// IMAGINARY: a carrier of the biggest American class, on fire and sinking in the open Sea of Oman (23.45 N, 59.85 E,
// some 500 km from the Strait of Hormuz). It never happened. No real ship is shown: no name, number, flag or emblem on
// the ship or her aircraft; no people, no attacker, no weapons being fired.
//
// Seen as most photos of these ships are taken: from a helicopter off her port bow quarter, looking down on the whole
// deck. She is going down by the stern: the blunt bow lifted ~24 m clear, its stem cutting the sea over the drowned bulb,
// the after third of the flight deck under water (the sea runs up it in white sheets; beyond, the deck shows
// blue-green for a few metres, then fades), the island's foot in the water, a 9 degree list towards us; aircraft packed along the deck edges, some
// burnt, some slid into a heap at the low port edge, others breaking loose, sliding, going over and into the sea; fires
// on the deck, in a hole torn just above the waterline and on a slick of oil drifting aft along her side; black smoke leaning away
// downwind; a lenj far off for scale.
import { Vector3, Fog, Color, MathUtils, Group, Matrix4, PerspectiveCamera, PointLight, DirectionalLight, Vector4, BufferGeometry, Float32BufferAttribute, ShaderMaterial, Points, AdditiveBlending } from 'three';
import { noiseTexture } from './carrier-wreck/noise.js';
import { waterUniforms, seaSurface, backdrop, underwater, foamMapSteps } from './carrier-wreck/water.js';
import { buildHull, hb, L, DECK, DECK_UNDER, OUTLINE, HOLE, ISLAND, outlineZ } from './carrier-wreck/hull.js';
import { deckTexture } from './carrier-wreck/deck.js';
import { buildIsland } from './carrier-wreck/island.js';
import { buildHole } from './carrier-wreck/hole.js';
import { buildCargo } from './carrier-wreck/cargo.js';
import { buildFire } from './carrier-wreck/fire.js';
import { buildLenj } from './carrier-wreck/lenj.js';
import { buildPours } from './carrier-wreck/pours.js';

// the ship's pose: midships keel at (x, -sink, z); yaw sets her heading in the world. She is going down by the STERN:
// trimmed 6.4 degrees bow-up so the sea crosses her deck's centre line `cross` metres from the transom (over a third of
// the flight deck under, the stern 14.5 m deep, the bow deck 24 m clear with the bulb wholly under the sea: its top
// 2.2 m below the mean level and ~1 m below the lowest trough), and listing 9 degrees to port, towards the camera
export const POSE = { x: -30, z: -300, yaw: MathUtils.degToRad(152), trim: MathUtils.degToRad(6.4), list: MathUtils.degToRad(-9), cross: 128, mid: 168 };
// the view, given in the ship's level frame (x from her transom towards the bow, y up from the sea, z to starboard):
// as most photos of these ships, from a helicopter ~310 m off her port bow quarter, 100 m up, on a long lens, the bow
// nearest and the deck running away to the island and the flooded stern; the horizon about an eighth of the way down.
// On a phone the camera stands higher and further round towards her bow so that the whole ship fits the tall frame.
const VIEW = {
  desk: { pos: new Vector3(455, 100, -185), look: new Vector3(222, 32, 4), fov: 32 },
  phone: { pos: new Vector3(550, 150, -110), look: new Vector3(172, 14, 17), fov: 37 },
};
const cY = Math.cos(POSE.yaw), sY = Math.sin(POSE.yaw);
const lvl = (v) => new Vector3(POSE.x + cY * (v.x - POSE.mid) + sY * v.z, v.y, POSE.z - sY * (v.x - POSE.mid) + cY * v.z);
const lvlDir = (x, z) => new Vector3(cY * x + sY * z, 0, -sY * x + cY * z).normalize();
const SKY_D = [-0.68, 0.86], SKY_P = [-0.12, 0.86];
// the smoke's drift: to starboard and a little aft, away from the camera, so its column rises clear of the tower and
// the flooded after deck instead of leaning across them
const WIND = lvlDir(-0.6, 0.8);
// the oil's drift on the sea: aft along her low port side and slowly outwards (current and the ship's own wash)
const DRIFT = lvlDir(-0.95, -0.3);

export default {
  id: 'carrier-wreck',
  label: { province: '', city: 'دریای عمان', place: 'ناو هواپیمابر در حال غرق شدن (خیالی)' },
  *build(ctx) {
    const { scene, camera, lights, STILL, renderer } = ctx; yield;
    scene.fog = new Fog(new Color(), 2000, 6000);
    camera.near = 1; camera.far = 30000;
    const isPhone0 = (() => { try { return innerWidth / innerHeight < 0.8; } catch { return false; } })();
    const V = isPhone0 ? VIEW.phone : VIEW.desk;
    const camPos = lvl(V.pos), camLook = lvl(V.look), sky = { ndc: (isPhone0 ? SKY_P : SKY_D).slice() };

    const noise = noiseTexture(); yield;
    const U = waterUniforms(noise);
    U.uSoot = { value: Array.from({ length: 4 }, () => new Vector4(0, 0, 0, 0)) };
    U.uHot = { value: 1 }; U.uWet = { value: new Vector4(POSE.cross + 5, POSE.cross + 60, 26, 40) };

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
    const deck = deckTexture(); yield;
    const hull = buildHull(U, deck, underwater); yield; body.add(hull.group);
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
      // the island standing in the sea: white water round its foot too
      if (ly > DECK - 0.5 && ly < DECK + 30 && lx > ISLAND.x0 - 0.5 && lx < ISLAND.x1 + 1.2 && lz > ISLAND.z0 - 1 && lz < ISLAND.z1) solid = true;
      const deckDepth = (ly > DECK && inOutline(lx, lz)) ? (ly - DECK) : -1;
      return { hull: solid, deck: deckDepth };
    };
    const churn = (x, z) => {
      toShip(tmpV.set(x, 0, z), tmpS);
      return MathUtils.clamp((110 - tmpS.x - tmpS.z) / 70 + 0.35, 0, 1) * 0.85 + (tmpS.z < 0 ? 0.2 : 0);
    };
    const holeW = toWorld(HOLE.x, 12, outlineZ(HOLE.x, -1) * 0.5);
    // burning oil: one slick, fed from the hole and drawn out aft along her low port side by the drift, widening and
    // swinging out from her as it goes; the fire on it is broken into tongues and islands with dark gaps between
    // (where the oil is thin or the waves have parted it), thinning out towards its far end
    const spine = [];
    for (let x = HOLE.x - 4; x >= 120; x -= 4) {
      const u = (HOLE.x - 4 - x) / (HOLE.x - 124);
      const off = 3 + u * 26 + u * u * 34 + Math.sin(x * 0.07) * 3 + Math.sin(x * 0.023 + 1) * 5;
      const w = toWorld(x, 14, -hb(x, 14) - off);
      spine.push({ x: w.x, z: w.z, w: 5 + u * 9, u });
    }
    const gapN = (x, z) => 0.5 + 0.5 * (Math.sin(x * 0.083 + z * 0.047) * 0.42 + Math.sin(x * 0.031 - z * 0.071 + 2) * 0.33 + Math.sin(x * 0.19 + z * 0.23 + 4) * 0.15 + Math.sin(x * 0.41 - z * 0.37) * 0.1);
    const slickFire = (x, z) => {
      let f = 0;
      for (let i = 0; i < spine.length - 1; i++) {
        const A = spine[i], B = spine[i + 1], bx = B.x - A.x, bz = B.z - A.z, L2 = bx * bx + bz * bz;
        const t = MathUtils.clamp(((x - A.x) * bx + (z - A.z) * bz) / L2, 0, 1);
        const d = Math.hypot(x - A.x - bx * t, z - A.z - bz * t), w = A.w + (B.w - A.w) * t, u = A.u + (B.u - A.u) * t;
        if (d > w * 1.6) continue;
        // ragged edge, and a fire that dies away towards the far end
        const edge = 1 - d / (w * (0.85 + 0.35 * gapN(z * 1.7, x * 1.3)));
        f = Math.max(f, edge * (1 - 0.55 * u) * (1 - MathUtils.smoothstep(u, 0.55, 0.8)));
      }
      return f;
    };
    // seed points for the flames: on the slick where it burns
    const patches = [];
    { const rp = ctx.rng(4141);
      for (let i = 0; i < 400 && patches.length < 26; i++) {
        const A = spine[Math.floor(rp() * (spine.length - 1))], a = rp() * Math.PI * 2, rr = Math.sqrt(rp()) * A.w;
        const x = A.x + Math.cos(a) * rr, z = A.z + Math.sin(a) * rr, f = slickFire(x, z) * MathUtils.smoothstep(gapN(x, z), 0.42, 0.6);
        if (f > 0.25) patches.push({ x, z, r: 3 + 3 * f });
      } }
    // the brightest, nearest the hole, first: it carries the slick's light
    patches.sort((a, b) => Math.hypot(a.x - holeW.x, a.z - holeW.z) - Math.hypot(b.x - holeW.x, b.z - holeW.z));
    const slick = (x, z) => {
      // oil from the hole, spreading along her port side and drifting aft
      const dx = x - holeW.x, dz = z - holeW.z;
      const along = dx * DRIFT.x + dz * DRIFT.z, across = -dx * DRIFT.z + dz * DRIFT.x;
      const n = Math.sin(x * 0.031 + z * 0.017) * 0.5 + Math.sin(x * 0.011 - z * 0.043) * 0.5;
      const oil = Math.max(0, 1 - Math.hypot(Math.max(0, along) / 330 + Math.max(0, -along) / 70, (across - 30) / (70 + along * 0.35))) * (0.75 + 0.35 * n);
      const sf = slickFire(x, z);
      const fire = sf > 0 ? sf * MathUtils.smoothstep(gapN(x, z), 0.4, 0.62) : 0;
      return { oil: Math.min(1, Math.max(oil * 1.2, sf > 0 ? 0.85 * Math.min(1, sf * 3) : 0)), fire: Math.min(1, Math.max(0, fire) * 1.8) };
    };
    // a fighter half sunk off her side, with white water round it
    const sunkJet = toWorld(250, 14, -hb(250, 14) - 30); sunkJet.y = 0;
    // and a collar of broken water round the island's foot, where the swell breaks against it
    const islC = toWorld((ISLAND.x0 + ISLAND.x1) / 2 + 0.5, DECK, (ISLAND.z0 + ISLAND.z1) / 2 - 0.5), islA = toWorld(ISLAND.x1, DECK, 25).sub(toWorld(ISLAND.x0, DECK, 25)).setY(0).normalize();
    const extra = (x, z) => {
      const d = Math.hypot(x - sunkJet.x, z - sunkJet.z);
      let e = d < 18 ? Math.exp(-((d - 4) ** 2) / 20) * 0.5 : 0;
      const dx = x - islC.x, dz = z - islC.z, al = dx * islA.x + dz * islA.z, ac = -dx * islA.z + dz * islA.x;
      const di = Math.hypot(Math.max(0, Math.abs(al) - 10.5), Math.max(0, Math.abs(ac) - 5.5));
      // (a thin broken collar, not a band: the island's join to the drowned deck must show through the shallows)
      if (di > 0) e = Math.max(e, Math.exp(-di / 2.2) * 0.6 * (0.55 + 0.45 * Math.sin(al * 0.9 + ac * 1.7) * Math.sin(al * 0.37 - 1.3)));
      return e;
    };
    // the map covers the whole ship and a wide margin of sea round her, whatever her pose
    const rect = (() => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (const [x, z] of OUTLINE) { const p = toWorld(x, DECK, z); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
      const m = 110, w = x1 - x0 + 2 * m, h = z1 - z0 + 2 * m, S = Math.max(w, h * 2);
      return { x: (x0 + x1) / 2 - S / 2, z: (z0 + z1) / 2 - S / 4, w: S, h: S / 2 }; })(); yield;
    U.uFoam.value = yield* foamMapSteps(rect, { atSurface, churn, extra }, slick, 640); yield;
    U.uFoamRect.value.set(rect.x, rect.z, rect.w, rect.h);

    // ------------------------------------------------------------ the sea
    const sea = seaSurface(U), deep = backdrop(U);
    scene.add(sea, deep);
    U.uGlass.value = 1e9;

    // ------------------------------------------------------------ what she carries, the fires, the far boat
    const ctxShip = { U, body, pose, world, toWorld, toShip, atSurface, WIND, STILL, underwater, island, hull, renderer, slick, holeW, patches, sunkJet };
    const cargo = buildCargo(ctx, ctxShip); world.add(cargo.group); yield;
    const fire = buildFire(ctx, ctxShip); world.add(fire.group);
    const lenj = buildLenj(ctx, U, underwater); scene.add(lenj.group);
    const pours = buildPours(ctx, ctxShip); world.add(...pours.objects);

    // fire light on the steel: a few flickering lamps at the biggest fires, each with a wide warm spill (150 m)
    const fireLights = fire.lights.map((f) => { const l = new PointLight(0xff7a2a, 0, 150, 2.0); l.position.copy(f.pos); world.add(l); return l; });
    // the burning oil along her port side lights that side from below: one lamp low over the slick, off the hull
    // the open sky and the bright sea behind the camera light the side of her that faces us (the sun stands beyond her):
    // a broad fill from over the camera's shoulder, cool moonlight by night, so hull and deck keep their form
    const fill = new DirectionalLight(0xffffff, 0); scene.add(fill); scene.add(fill.target);
    const sideLight = new PointLight(0xff6a20, 0, 55, 2.0); toWorld(185, 6, -outlineZ(185, 1) - 14, sideLight.position); world.add(sideLight);
    for (const l of [...fireLights, sideLight]) l.visible = false;
    const tmpL = new Vector3();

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
      // the fill: from behind and above the camera, a little to the side away from the sun
      const cd = camPos.clone().sub(camLook).setY(0).normalize();
      fill.position.copy(camLook).addScaledVector(cd, 400).add(new Vector3(-sunDir.x * 120, 320, -sunDir.z * 120)); fill.target.position.copy(camLook);
    }

    // the engine's few drifting clouds stand some 300-450 m off at 55-125 m up: here that is right over the wreck, and from
    // this height they lie flat along the horizon as a pale bar with hard edges. The sky over the open sea is clear.
    let cloudsHidden = false;
    const hideClouds = () => { for (const o of scene.children) if (o.isSprite && o.position.y >= 50 && o.position.y <= 130 && o.position.z <= -320) o.visible = false; cloudsHidden = true; };
    // the sky over the open sea on a clear dry-season day is a deeper blue than the engine's hazy inland gradient, and the
    // sun's own glow round it smaller: this scene keeps its own colours for the dome (and for the sea's reflections)
    const skyDome = scene.children.find((o) => o.material && o.material.uniforms && o.material.uniforms.glowDir);
    const SK = { top: new Color(), mid: new Color(), bot: new Color(), glow: new Color() };
    const SKD = { top: new Color('#2f68b4'), mid: new Color('#6f9dd0'), bot: new Color('#b9cde0') };
    if (skyDome) { const u = skyDome.material.uniforms; u.top.value = SK.top; u.mid.value = SK.mid; u.bot.value = SK.bot; u.glow.value = SK.glow; }
    // the sun: a real disc about half a degree across, its glare tight round it (the engine draws them; this scene scales them)
    let sunFound = false;
    const shrink = (o, k) => { o.onBeforeRender = () => { o.matrixWorld.scale(new Vector3(k, k, k)); }; };
    const findSun = () => {
      sunFound = true;
      for (const o of scene.children) {
        const m = o.material; if (!m || !m.color) continue;
        if (o.isMesh && m.isMeshBasicMaterial && o.geometry.parameters && Math.abs(o.geometry.parameters.radius - 700 * Math.tan(MathUtils.degToRad(0.6))) < 0.05) shrink(o, 0.55);
        else if (o.isSprite && m.blending === AdditiveBlending && m.color.getHex() === 0xfff0cf) shrink(o, 0.5);
        else if (o.isSprite && m.blending === AdditiveBlending && m.color.getHex() === 0xffe2b0) shrink(o, 0.45);
      }
    };
    const sunDay = new Color(1.0, 0.93, 0.82), sunNight = new Color(0.42, 0.5, 0.68);
    const waterDay = new Color('#0d4e7e'), waterNight = new Color('#03101b');
    const tmp = new Color(); let nightNow = 0;
    return {
      camera: { pos: camPos, look: camLook, fov: V.fov },
      sky,
      flock: { yMin: 60, yMax: 95, zMin: -200, zMax: -80 },
      update(t, dt, cam) {
        aim(cam);
        if (!cloudsHidden) hideClouds();
        if (!sunFound) findSun();
        const T = STILL ? 4.2 : t;
        U.uTime.value = T; U.uCamX.value = cam.position.x;
        lampPx.value = renderer.getPixelRatio() * (renderer.domElement.height / renderer.getPixelRatio() / 800);
        // the ship settles and rolls very slowly in the swell: periods that divide 240 s, so it loops without a jump
        const w = Math.PI * 2 / 240;
        pose.position.y = baseY + Math.sin(T * w * 20) * 0.12 + Math.sin(T * w * 3 + 1) * 0.12;
        pose.rotation.x = POSE.list + Math.sin(T * w * 16 + 0.5) * 0.004 + Math.sin(T * w * 2) * 0.006;
        pose.rotation.z = POSE.trim + Math.sin(T * w * 12 + 2) * 0.001;
        pose.updateMatrixWorld(true);
        cargo.update(T, dt, cam); const fl = fire.update(T, dt, cam, nightNow); lenj.update(T); pours.update(T);
        fireLights.forEach((l, i) => { l.intensity = fl[i] * MathUtils.lerp(300, 1700, nightNow) * (0.8 + 0.4 * Math.sin(T * (5.3 + i) + i * 2.1) * Math.sin(T * 2.9 + i)); });
        sideLight.intensity = fl[3] * MathUtils.lerp(80, 450, nightNow);
        // (the lights themselves stay hidden: the materials light themselves from these, see water.js uFL)
        [...fireLights, sideLight].forEach((l, i) => { l.getWorldPosition(tmpL); U.uFL.value[i].set(tmpL.x, tmpL.y, tmpL.z, l.intensity); U.uFLC.value[i].set(l.color.r, l.color.g, l.color.b, l.distance); });
        island.update(T, nightNow);
      },
      applyColors(col, night) {
        nightNow = night;
        U.uNight.value = night;
        const dayK = 1 - night;
        SK.top.copy(col.sky1).lerp(SKD.top, dayK); SK.mid.copy(col.sky2).lerp(SKD.mid, dayK); SK.bot.copy(col.sky3).lerp(SKD.bot, dayK);
        SK.glow.copy(col.moon).lerp(tmp.set('#f3eee0'), dayK);
        U.uSkyTop.value.copy(SK.top); U.uSkyMid.value.copy(SK.mid); U.uSkyBot.value.copy(SK.bot);
        U.uSunCol.value.copy(sunDay).lerp(sunNight, night).multiplyScalar(MathUtils.lerp(1.8, 0.45, night));
        U.uWater.value.copy(waterDay).lerp(waterNight, Math.pow(night, 0.6));
        scene.fog.color.copy(SK.bot);
        lights.hemi.color.copy(col.sky1).lerp(tmp.set(0xffffff), 0.45);
        lights.hemi.groundColor.copy(U.uWater.value).multiplyScalar(0.8);
        lights.hemi.intensity = MathUtils.lerp(1.5, 0.34, night);
        if (night > 0) lights.hemi.color.lerp(tmp.setRGB(0.45, 0.55, 0.8), night * 0.6);   // cool moonlit sky fill
        lights.key.color.copy(sunDay).lerp(sunNight, night); lights.key.intensity = MathUtils.lerp(2.6, 1.5, night);
        fill.color.setRGB(1.0, 0.97, 0.92).lerp(tmp.setRGB(0.55, 0.66, 0.9), night); fill.intensity = MathUtils.lerp(1.9, 0.85, night);   // moonlight strong enough to keep the bow's hull edge apart from the black sea
        lights.back.color.copy(col.sky3); lights.back.intensity = MathUtils.lerp(0.5, 0.08, night);
        lights.back.position.set(-60, 40, 300);
        cargo.applyColors(col, night); fire.applyColors(col, night); lenj.applyColors(col, night); island.applyColors(col, night);
      },
    };
  },
};
