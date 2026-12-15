// Alamut Castle (قلعه الموت), Gazor Khan, Qazvin: the stronghold on its crag in the Alamut valley of the Alborz. Seen
// from the classic spot, the car park and the cherry orchards of Gazor Khan below its south-west face: the huge
// isolated slab of red-brown and mauve-grey conglomerate rising out of the orchards, its blunt west end a sheer cliff,
// its face ribbed by the steeply dipping beds and cut by deep joints; on its crest the low ruined walls, the railing,
// the sheet roof and scaffolding over the dig, a flag. Below it the orchards climb the slope with tall poplars along
// the lanes; the village's houses with their painted tin roofs stand among them; to the west bare pink badland hills,
// to the east terraced fields; far off the high Alborz ridges with snow on their tops. By night the rock is a dark
// mass under a sky full of stars, and the village's lamps glow warm below it.
import {
  Vector3, Color, Mesh, MeshStandardMaterial, MeshBasicMaterial, Points, ShaderMaterial, AdditiveBlending, PerspectiveCamera,
  MathUtils, BufferGeometry, Float32BufferAttribute, LineSegments, LineBasicMaterial, IcosahedronGeometry, InstancedMesh, Object3D,
} from 'three';
import { rockTextures, groundTextures, wallTextures, glowSprite } from './alamut-castle/textures.js';
import { ROCK, rockGeometry } from './alamut-castle/rock.js';
import { makeLand } from './alamut-castle/land.js';
import { trees3d } from './alamut-castle/trees3d.js';
import { Geo } from './alamut-castle/geo.js';
import { makeFore } from './alamut-castle/fore.js';

// two views from the same side: the desktop from the car park, the phone from further back up the village slope so
// the whole slab fits its narrow frame. The phone's fov is the engine's (1.3 x), so the sun and moon land where meant.
// (heights above the ground; set on the land in build)
const VIEW = {
  wide: { pos: new Vector3(18, 1.6, -175), look: new Vector3(-2, 118, -640), yaw: -0.04, grass: 7000,
    lanes: [[[20, -160], [17, -195], [5, -226], [-17, -256], [-30, -275]]],
    walls: [[[23.5, -166], [21, -196], [9.5, -229], [-12, -259]], [[13, -180], [-6, -186], [-40, -192], [-70, -194]]] },
  tall: { pos: new Vector3(-40, 1.6, 120), look: new Vector3(-78, 118, -640), yaw: -0.05, grass: 5000,
    lanes: [[[-38, 132], [-40, 95], [-49, 62], [-66, 32], [-80, 10]]],
    walls: [[[-34, 128], [-35, 96], [-43, 63], [-58, 36]], [[-44, 104], [-70, 100], [-110, 98]]] },
};
const FOV = 32;
const SUN_NDC = [-0.66, 0.74];
// the key light: from the upper left (the sun's side), a little from our side, so the face and its ribs read as in
// the afternoon photographs
const KEY = new Vector3(-0.72, 0.62, 0.34).normalize();

export default {
  id: 'alamut-castle',
  label: { province: 'قزوین', city: 'الموت', place: 'قلعه الموت' },
  build(ctx) {
    const { scene, rng, noise2, fbm, renderer } = ctx;
    const t0 = performance.now(), MK = {}; let tl = t0; const mk = (n) => { const t = performance.now(); MK[n] = Math.round(t - tl); tl = t; };
    scene.fog.near = 400; scene.fog.far = 16000;
    ctx.camera.near = 1; ctx.camera.far = 12000; ctx.camera.updateProjectionMatrix();
    // the engine's few clouds drift in front of the crag at its height; lift them into the sky above it
    scene.traverse((o) => { if (o.isSprite && o.userData.v) { o.position.y += 120; o.position.z -= 120; } });
    const r = rng(3301), R = (a, b) => a + r() * (b - a), pick = (a) => a[Math.floor(r() * a.length)];

    const land = makeLand(noise2, fbm);
    for (const v of Object.values(VIEW)) v.pos.y += land.heightAt(v.pos.x, v.pos.z);
    // the views, a little wider than the widest screen and the phone's tall one, to cull what is never seen
    const viewCams = [
      Object.assign(new PerspectiveCamera(FOV * 1.12, 2.6, 1, 12000), { userData: VIEW.wide }),
      Object.assign(new PerspectiveCamera(FOV * 1.3 * 1.1, 0.45, 1, 12000), { userData: VIEW.tall }),
    ];
    for (const c of viewCams) { c.position.copy(c.userData.pos); c.lookAt(c.userData.look); c.updateMatrixWorld(); c.updateProjectionMatrix(); }
    const pv = new Vector3();
    const inView = (x, y, z, m = 0.05) => viewCams.some((c) => { pv.set(x, y, z).project(c); return pv.z < 1 && Math.abs(pv.x) < 1 + m && Math.abs(pv.y) < 1 + m; });
    const distTo = (x, y, z) => Math.min(...viewCams.map((c) => c.position.distanceTo(pv.set(x, y, z))));

    const rockTex = rockTextures(), ground = groundTextures(), walls = wallTextures();
    const nightU = { uNight: { value: 0 } };
    mk('tex');
    const fore = makeFore({ scene, land, r: rng(3401), noise2, fbm, views: Object.values(VIEW), inView, stoneMap: rockTex.map, stoneNormal: rockTex.normalMap });
    land.setLanes(fore.laneD);
    mk('fore');

    // ---------------------------------------------------------------- the rock
    const palette = { mauve: new Color('#c9b5af'), pink: new Color('#cfaaa1'), brown: new Color('#a88b7e'), pale: new Color('#e4d9d0'),
      lichen: new Color('#d2d0c2'), stain: new Color('#5a4844'), grass: new Color('#7a7c52') };
    const rock = rockGeometry({ noise2, fbm, key: KEY, palette });
    mk('rock');
    const rockMat = new MeshStandardMaterial({ map: rockTex.map, normalMap: rockTex.normalMap, roughnessMap: rockTex.roughnessMap, vertexColors: true, roughness: 1, metalness: 0 });
    rockMat.normalScale.set(1.4, 1.4);
    rockMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSh; varying float vSh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSh = aSh;');
      sh.uniforms.uNight = nightU.uNight;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSh; uniform float uNight;')
        // two scales of the texture, so it does not repeat across the face
        .replace('#include <map_fragment>', `vec4 t1 = texture2D(map, vMapUv); vec4 t2 = texture2D(map, vMapUv * 0.173 + vec2(0.31, 0.57));
          diffuseColor.rgb *= t1.rgb * (0.55 + 0.6 * t2.rgb);
          // by moonlight the eye loses the colour: the pink rock turns to a cool grey
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))), 0.95 * uNight);`)
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse *= vSh; reflectedLight.directSpecular *= vSh;');
    };
    scene.add(new Mesh(rock.geometry, rockMat));

    // ---------------------------------------------------------------- the land
    const terrainGeo = land.terrainGeometry();
    mk('terrain');
    const terrainMat = new MeshStandardMaterial({ map: ground.map, normalMap: ground.normalMap, vertexColors: true, roughness: 0.97, metalness: 0 });
    scene.add(new Mesh(terrainGeo, terrainMat));
    const mtnMat = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, map: ground.map });
    scene.add(new Mesh(land.mountainGeometry(), mtnMat));
    mk('mountains');

    // ---------------------------------------------------------------- the trees
    const T = [];
    const cherryG = [[0.16, 0.25, 0.08], [0.14, 0.22, 0.07], [0.18, 0.26, 0.09], [0.15, 0.21, 0.08], [0.2, 0.27, 0.1]];
    const poplarG = [[0.2, 0.27, 0.12], [0.18, 0.25, 0.11], [0.22, 0.28, 0.13]];
    const walnutG = [[0.14, 0.2, 0.08], [0.16, 0.22, 0.09]];
    const tint = (g) => { const c = pick(g), m = R(0.85, 1.12); return [c[0] * m, c[1] * m, c[2] * m]; };
    // the cherry orchards: rows along the contours, trees 6-7 m apart, gaps where a field or a lane is
    for (let z = 500; z > -650; z -= R(5.2, 6.4)) {
      if (z < 90 && z > -60) continue;
      for (let x = -360 + R(0, 5); x < 400; x += R(4.8, 6.2)) {
        const o = land.orchardAt(x, z); if (o < 0.3 || r() > o) continue;
        if (Math.hypot(x - VIEW.wide.pos.x, z - VIEW.wide.pos.z) < 40) continue;
        const y = land.heightAt(x, z), h = R(4.2, 6.4);
        if (!inView(x, y + h * 0.6, z, 0.06)) continue;
        const d = distTo(x, y, z);
        T.push({ kind: d > (z > 90 ? 90 : 170) ? 'cherryFar' : 'cherry', x: x + R(-1.4, 1.4), y: y - 0.2, z: z + R(-1.4, 1.4), h, tint: tint(cherryG) });
      }
    }
    // orchards on the terraces of the east hills, sparser
    for (let k = 0; k < 900; k++) {
      const x = R(280, 900), z = R(-150, -900), y = land.heightAt(x, z), h = R(4, 6);
      if (fbm(noise2(8301, 64), x * 0.006, z * 0.006, 2) < 0.52 || !inView(x, y + 3, z, 0.04)) continue;
      T.push({ kind: 'cherryFar', x, y: y - 0.2, z, h, tint: tint(cherryG) });
    }
    // poplars: tall columns in lines along the lanes and the field edges, and a stand by the car park
    const poplarLine = (x0, z0, x1, z1, step) => {
      const n = Math.floor(Math.hypot(x1 - x0, z1 - z0) / step);
      for (let k = 0; k <= n; k++) {
        if (r() < 0.15) continue;
        const x = x0 + (x1 - x0) * k / n + R(-1, 1), z = z0 + (z1 - z0) * k / n + R(-1, 1), y = land.heightAt(x, z), h = R(17, 25);
        if (inView(x, y + h * 0.6, z, 0.08)) T.push({ kind: 'poplar', x, y: y - 0.3, z, h, tint: tint(poplarG) });
      }
    };
    poplarLine(-170, -58, -80, -70, 3.2); poplarLine(-300, -150, -210, -330, 4); poplarLine(70, -110, 200, -150, 4.5);
    poplarLine(-120, -260, -40, -300, 5); poplarLine(150, -330, 250, -420, 5); poplarLine(-60, 120, 90, 140, 4);
    poplarLine(-200, 260, -40, 300, 4); poplarLine(60, 330, 200, 300, 4.5);
    for (let k = 0; k < 18; k++) { const x = R(-135, -95), z = R(-45, -10), y = land.heightAt(x, z), h = R(16, 23); T.push({ kind: 'poplar', x, y: y - 0.3, z, h, tint: tint(poplarG) }); }
    // walnuts and willows round the houses and along the stream behind us (seen from the phone's view)
    const bigTree = (x, z) => { const y = land.heightAt(x, z), h = R(9, 15); if (inView(x, y + h * 0.6, z, 0.06)) T.push({ kind: r() < 0.6 ? 'walnut' : 'willow', x, y: y - 0.3, z, h, tint: tint(walnutG) }); };
    for (let k = 0; k < 70; k++) { const x = R(-320, 320), z = R(120, 480); bigTree(x, z); }
    // wild shrubs and briars in the scree at the rock's foot, where the orchards stop
    const shrubG = [[0.2, 0.26, 0.12], [0.26, 0.3, 0.15], [0.32, 0.33, 0.18]];
    for (let k = 0; k < 700; k++) {
      const x = R(ROCK.x0 - 30, ROCK.x0 + ROCK.L + 20), z = R(-655, -585), y = land.heightAt(x, z);
      if (!inView(x, y + 1, z, 0.04)) continue;
      T.push({ kind: 'bush', x, y: y - 0.2, z, h: R(1.5, 4), tint: tint(shrubG) });
    }
    // the near trees at the village edge: a willow by the wall, walnuts, a line of poplars where the lane turns
    for (const [k, x, z, h] of [['willow', 44, -200, 12], ['walnut', -36, -206, 11], ['willow', -6, 88, 11], ['walnut', -96, 70, 12], ['walnut', 30, 60, 13]]) T.push({ kind: k, x, y: land.heightAt(x, z) - 0.3, z, h, tint: tint(walnutG) });
    poplarLine(-62, -258, -110, -268, 3.4);
    // ---------------------------------------------------------------- the village houses: walls of plastered brick,
    // rubble stone or mud, low pitched roofs of painted sheet metal (red, green, blue, grey), a few flat ones
    const wallG = new Geo(), roofG = new Geo(), lights = [], lamps = [];
    const WALLC = ['#c9bfae', '#bfae98', '#d6d0c4', '#a89784', '#b59f86', '#e0dbd0', '#9e8f7e'];
    const ROOFC = ['#8e3a2e', '#a0473a', '#9a3a30', '#4a6e4f', '#3e6a52', '#3f5f80', '#35577a', '#8a8f94', '#7a4a35', '#5d7a8a'];
    const houses = [];
    const plainG = new Geo(), plainG2 = new Geo();
    const PLASTER = ['#c8b8a0', '#bfae94', '#d2c6b2', '#b7a68e', '#cbbfad', '#ab987f'];
    const FRAME = [[0.86, 0.85, 0.82], [0.3, 0.45, 0.6], [0.38, 0.26, 0.18], [0.25, 0.42, 0.38]];
    const house = (xc, zc, w, D, H, ang) => {
      const y = land.heightAt(xc, zc);
      if (fore.laneD(xc, zc) < D / 2 + 3 || Object.values(VIEW).some((v) => Math.hypot(v.pos.x - xc, v.pos.z - zc) < 30)) return;
      if (!inView(xc, y + H / 2, zc, 0.06)) return;
      if (land.roadD(xc, zc) < D / 2 + 5) return;
      if (houses.some((h) => Math.hypot(h[0] - xc, h[1] - zc) < (h[2] + w) * 0.6)) return;
      houses.push([xc, zc, w]);
      const Rv = new Vector3(Math.cos(ang), 0, -Math.sin(ang)), Fv = new Vector3(Math.sin(ang), 0, Math.cos(ang)), Uv = new Vector3(0, 1, 0);
      const O = new Vector3(xc, y - 1.2, zc);
      for (const g of [wallG, roofG, plainG]) g.setFrame(O, Rv, Uv, Fv);
      const hw = w / 2, hd = D / 2, base = 1.2, top = H + base, plinth = base + R(0.6, 1.1);
      const wuv = (f, x, yy, z) => [((f === 'f' || f === 'b') ? x : z) / 4, yy / 4];
      const shadeF = (f) => (f === 'f' ? 1 : f === 'b' ? 0.7 : 0.84);
      // the plinth of rubble stone, then mud-plastered walls (or bare stone on the poorer ones)
      const sc = new Color(pick(WALLC)).multiplyScalar(R(0.8, 0.95));
      wallG.box(-hw - 0.08, hw + 0.08, 0, plinth, -hd - 0.08, hd + 0.08, 'fblr', wuv, (f) => [sc.r * shadeF(f), sc.g * shadeF(f), sc.b * shadeF(f)]);
      const plastered = r() < 0.65, pc = new Color(plastered ? pick(PLASTER) : pick(WALLC)).multiplyScalar(R(0.9, 1.05));
      const G = plastered ? plainG : wallG;
      // plaster: dirtier low down, streaked under the eaves
      G.box(-hw, hw, plinth, top, -hd, hd, 'fblr', wuv, (f, x, yy) => { const a = shadeF(f) * (yy < plinth + 0.6 ? 0.86 : 1) * (yy > top - 0.3 ? 0.88 : 1) * (0.95 + 0.1 * Math.sin(x * 3.1 + yy)); return [pc.r * a, pc.g * a, pc.b * a]; });
      // the roof: low gable of painted sheet, wide eaves with a fascia board, a ridge cap, a stove pipe
      const rc = new Color(pick(ROOFC)).multiplyScalar(R(0.85, 1.05)), o = R(0.6, 0.9), ridge = top + R(1.0, 1.8);
      const rr = [rc.r, rc.g, rc.b], rd = [rc.r * 0.62, rc.g * 0.62, rc.b * 0.62];
      roofG.quad([-hw - o, top - 0.25, hd + o], [hw + o, top - 0.25, hd + o], [hw + o, ridge, 0], [-hw - o, ridge, 0], [0, (hd + o) / (ridge - top), 1], [[0, 0], [1, 0], [1, 1], [0, 1]], rr);
      roofG.quad([hw + o, top - 0.25, -hd - o], [-hw - o, top - 0.25, -hd - o], [-hw - o, ridge, 0], [hw + o, ridge, 0], [0, (hd + o) / (ridge - top), -1], [[0, 0], [1, 0], [1, 1], [0, 1]], rd);
      roofG.box(-hw - o, hw + o, ridge - 0.05, ridge + 0.12, -0.18, 0.18, 'flrt', () => [0, 0], () => [rc.r * 0.8, rc.g * 0.8, rc.b * 0.8]);
      plainG.box(-hw - o, hw + o, top - 0.45, top - 0.2, hd + o - 0.05, hd + o, 'fd', () => [0, 0], () => [0.32, 0.25, 0.2]);
      for (const sx of [-1, 1]) { const xg = sx * hw; G.quad(sx > 0 ? [xg, top, hd] : [xg, top, -hd], sx > 0 ? [xg, top, -hd] : [xg, top, hd], [xg, ridge, 0], [xg, ridge, 0], [sx, 0, 0], [[0, 0], [1, 0], [0.5, 0.4], [0.5, 0.4]], [pc.r * 0.78, pc.g * 0.78, pc.b * 0.78]); }
      { const px = R(-hw * 0.6, hw * 0.6); plainG.box(px - 0.1, px + 0.1, top, ridge + 1.0, -0.5, -0.3, 'fblr', () => [0, 0], () => [0.22, 0.22, 0.22]); }
      // the front: a door and windows, framed and painted; a veranda on wooden posts on many
      const fc = pick(FRAME), nw = Math.max(1, Math.round(w / 3.2)), doorAt = Math.floor(r() * (nw + 1));
      let k = 0;
      for (let i = 0; i <= nw; i++) {
        const x = -hw + (i + 0.5) * w / (nw + 1);
        if (i === doorAt) {
          plainG.box(x - 0.6, x + 0.6, plinth - 0.4, plinth + 2.1, hd, hd + 0.06, 'flrt', () => [0, 0], () => fc.map((v) => v * 0.8));
          plainG.box(x - 0.48, x + 0.48, plinth - 0.4, plinth + 1.98, hd + 0.02, hd + 0.08, 'f', () => [0, 0], () => r() < 0.5 ? [0.42, 0.3, 0.2] : [0.32, 0.42, 0.48]);
          wallG.box(x - 0.9, x + 0.9, plinth - 0.6, plinth - 0.35, hd, hd + 0.7, 'ft', wuv, () => [0.55, 0.5, 0.45]);   // the step
          if (r() < 0.5) { const p = plainG.w(x, plinth + 2.4, hd + 0.3); lamps.push(p[0], p[1], p[2], 1); }   // a bulb over the door
        } else {
          const y0 = plinth + 0.7;
          plainG.box(x - 0.6, x + 0.6, y0 - 0.06, y0 + 1.26, hd, hd + 0.05, 'flrtd', () => [0, 0], () => fc);
          plainG.box(x - 0.5, x + 0.5, y0, y0 + 1.2, hd + 0.02, hd + 0.07, 'f', () => [0, 0], () => [0.08, 0.09, 0.1]);
          plainG.box(x - 0.04, x + 0.04, y0, y0 + 1.2, hd + 0.05, hd + 0.09, 'f', () => [0, 0], () => fc);
          plainG.box(x - 0.7, x + 0.7, y0 - 0.14, y0 - 0.04, hd, hd + 0.18, 'ft', () => [0, 0], () => [0.6, 0.57, 0.52]);
          if (r() < 0.65) { const p = plainG.w(x, y0 + 0.6, hd + 0.3); lights.push(p[0], p[1], p[2], r()); k++; }
        }
      }
      if (r() < 0.55) {   // the veranda: a raised stone floor, posts, a lean-to roof of the same sheet
        const pd = R(1.8, 2.6);
        wallG.box(-hw, hw, 0, plinth - 0.35, hd, hd + pd, 'flrt', wuv, (f) => f === 't' ? [0.5, 0.47, 0.43] : [sc.r * 0.9, sc.g * 0.9, sc.b * 0.9]);
        const np = Math.max(2, Math.round(w / 2.6));
        for (let i = 0; i <= np; i++) { const x = -hw + 0.15 + (w - 0.3) * i / np; plainG.box(x - 0.08, x + 0.08, plinth - 0.35, top - 0.55, hd + pd - 0.2, hd + pd - 0.04, 'flrb', () => [0, 0], () => [0.36, 0.27, 0.2]); }
        roofG.quad([-hw - 0.2, top - 0.75, hd + pd + 0.3], [hw + 0.2, top - 0.75, hd + pd + 0.3], [hw + 0.2, top - 0.25, hd + o], [-hw - 0.2, top - 0.25, hd + o], [0, 1, 0.3], [[0, 0], [1, 0], [1, 1], [0, 1]], rr.map((v) => v * 0.95));
        plainG.box(-hw, hw, plinth + 0.5, plinth + 0.58, hd + pd - 0.2, hd + pd - 0.1, 'ft', () => [0, 0], () => [0.36, 0.27, 0.2]);   // the rail
      }
      // the yard: a woodpile, a hay heap or a blue barrel, a low stone wall with a gap for the gate
      const side = r() < 0.5 ? -1 : 1;
      if (r() < 0.6) { const x0 = side * (hw + 0.4); for (let i = 0; i < 4; i++) plainG.box(x0 - 0.1 * side, x0 + side * 1.3, base + i * 0.22, base + (i + 1) * 0.22, -hd * 0.6 + i * 0.05, hd * 0.6, 'flrbt', () => [0, 0], () => [0.42 - i * 0.02, 0.32, 0.22].map((v) => v * R(0.85, 1.1))); }
      if (r() < 0.35) { const x0 = -side * (hw + 0.9); plainG.box(x0 - 0.3, x0 + 0.3, base - 0.3, base + 0.6, hd - 0.4, hd + 0.2, 'flrbt', () => [0, 0], () => [0.15, 0.3, 0.55]); }
      if (r() < 0.6) {
        const yd = R(4, 7), wl = (x0, z0, x1, z1) => wallG.box(Math.min(x0, x1) - 0.25, Math.max(x0, x1) + 0.25, 0.6, base + R(0.6, 1.0), Math.min(z0, z1) - 0.25, Math.max(z0, z1) + 0.25, 'fblrt', wuv, (f) => [sc.r * shadeF(f), sc.g * shadeF(f), sc.b * shadeF(f)]);
        wl(-hw - 1, hd, -hw - 1, hd + yd); wl(hw + 1, hd, hw + 1, hd + yd); wl(-hw - 1, hd + yd, -1.2, hd + yd); wl(1.6, hd + yd, hw + 1, hd + yd);
      }
    };
    const cluster = (cx, cz, rad, n) => { for (let k = 0; k < n; k++) { const a = R(0, 6.28), d = Math.sqrt(r()) * rad; house(cx + Math.cos(a) * d, cz + Math.sin(a) * d * 0.7, R(7, 11), R(5.5, 8), R(2.8, 4.2), R(-0.25, 0.25) + 0.05); } };
    // the village: its houses close together along the lanes below the orchards, more on the slope behind
    for (const [x, z, w, a] of [[40, -236, 9, 0.1], [-34, -246, 8, -0.15], [58, -262, 10, 0.05], [-52, -280, 9, 0.2]]) house(x, z, w, R(6, 7.5), R(3, 3.8), a);
    cluster(30, -300, 50, 12); cluster(95, -235, 55, 16); cluster(-115, -225, 45, 12); cluster(175, -300, 60, 10); cluster(-200, -300, 50, 8);
    cluster(-250, -180, 70, 14); cluster(210, -190, 70, 12); cluster(300, -330, 60, 8);
    cluster(-150, -90, 45, 9); cluster(130, -80, 40, 8); cluster(-20, -110, 50, 8); cluster(60, -20, 50, 6);
    const wallGeo = wallG.build(), roofGeo = roofG.build();
    const wallMat = new MeshStandardMaterial({ map: walls.map, normalMap: walls.normalMap, vertexColors: true, roughness: 0.92, metalness: 0 });
    const roofMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.35 });
    const plainMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
    scene.add(new Mesh(wallGeo, wallMat), new Mesh(roofGeo, roofMat), new Mesh(plainG.build(), plainMat));
    // the trees, less those standing where a house was put
    const T2 = T.filter((t) => !houses.some((h) => Math.hypot(h[0] - t.x, h[1] - t.z) < h[2] * 0.9 + (t.kind === 'poplar' ? 2 : 4.5)));
    const woods = trees3d();
    const treeInfo = woods.plant(scene, T2, KEY);
    woods.leafMat.roughness = 1;   // no sheen off the leaf cards against the light
    mk('houses+trees');

    // street lamps along the road and up the lane to the castle path
    for (let x = -300; x < 320; x += R(34, 50)) { const z = -28 + x * 0.12 + 12 * Math.sin(x * 0.01) - 6, y = land.heightAt(x, z); lamps.push(x, y + 7, z, 0); }
    for (let x = -260; x < 260; x += R(40, 60)) { const z = R(180, 320), y = land.heightAt(x, z); lamps.push(x, y + 6.5, z, 0); }

    // ---------------------------------------------------------------- on the crest: the ruins, the dig and its roofs.
    // From the photographs: rubble-stone walls with mud caps standing a few metres proud along the upper (west) crest,
    // a squat block of the upper castle near its west end, the pale sheet roofs on steel posts over the dig, scaffolding
    // of tubes and planks against the walls, and the visitors' stepped path with its railing down the east slope.
    const crestG = new Geo(), lineP = [];
    const at = (u) => rock.crest(u * ROCK.L);
    const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
    const wuv = (f, x, y, z) => [((f === 'f' || f === 'b') ? x : z) / 4, y / 4];
    const stoneC = (k) => [0.56 * k, 0.5 * k, 0.45 * k];
    const box = (p, x0, x1, y0, y1, z0, z1, colf, faces = 'fblrt') => { crestG.setFrame(p, X, Y, Z); crestG.box(x0, x1, y0, y1, z0, z1, faces, wuv, colf); };
    // ruined walls: an outer wall near the front edge of the crest and inner cross walls, broken into lengths
    for (let u = 0.04; u < 0.47; u += R(0.012, 0.024)) {
      if (r() < 0.4) continue;
      const p = at(u), q = at(u + 0.016), len = q.x - p.x + R(0.3, 1.5), h = R(0.6, 2.6), k = R(0.85, 1.12);
      const cf = (f) => f === 't' ? [0.62 * k, 0.56 * k, 0.48 * k] : stoneC(k * (f === 'f' ? 1 : 0.72));
      box(new Vector3(p.x, Math.min(p.y, q.y) - 2.2, p.z + R(-1.5, 1)), 0, len * R(0.5, 1), 0, h + 1.4, -0.7, 0.7, cf);
      if (r() < 0.35) box(new Vector3(p.x + R(0, len), p.y - 1.4, p.z - 6), -0.6, 0.6, 0, R(1.5, 3.5), 0, 7, cf);   // a cross wall
      if (r() < 0.4) box(new Vector3(p.x, p.y - 1.4, p.z - 6.5), 0, len, 0, R(1.2, 2.6), -0.6, 0.6, cf);            // the back wall
    }
    // the squat block of the upper castle's tower at the west end
    { const p = at(0.1); box(new Vector3(p.x, p.y - 2, p.z - 2), -3.5, 3.5, 0, 7.5, -3.5, 3.5, (f) => f === 't' ? [0.6, 0.55, 0.47] : stoneC(f === 'f' ? 1 : 0.72)); }
    // the sheet roofs over the dig: pale corrugated sheet on a dark steel frame, on posts
    const shelter = (u, w, d, h, tilt) => {
      const p = at(u), y0 = p.y - 1;
      crestG.setFrame(new Vector3(p.x, y0, p.z - 3), X, Y, Z);
      crestG.quad([-w / 2, h + tilt, d / 2], [w / 2, h, d / 2], [w / 2, h + 0.8, -d / 2], [-w / 2, h + tilt + 0.8, -d / 2], [0, 1, 0.1], [[0, 0], [0, 0], [0, 0], [0, 0]], [0.78, 0.78, 0.76]);
      crestG.quad([-w / 2, h + tilt + 0.8, -d / 2], [w / 2, h + 0.8, -d / 2], [w / 2, h, d / 2], [-w / 2, h + tilt, d / 2], [0, -1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], [0.52, 0.51, 0.5]);   // its underside, seen from below
      crestG.box(-w / 2, w / 2, h - 0.6, h, d / 2 - 0.3, d / 2, 'fd', () => [0, 0], () => [0.2, 0.2, 0.21]);   // the front beam
      for (let x = -w / 2; x <= w / 2 + 0.1; x += w / Math.round(w / 5)) for (const z of [-d / 2 + 0.3, d / 2 - 0.3]) crestG.box(x - 0.2, x + 0.2, -1, h, z - 0.2, z + 0.2, 'fblr', () => [0, 0], () => [0.22, 0.22, 0.23]);
    };
    shelter(0.27, 30, 14, 5.5, 0.6); shelter(0.47, 20, 10, 4.5, -0.4); shelter(0.13, 12, 8, 4, 0.3);
    // scaffolding against the upper walls: tubes and plank decks
    for (const [u0, u1, H] of [[0.15, 0.2, 7], [0.4, 0.44, 6], [0.58, 0.6, 5]]) {
      const p0 = at(u0), p1 = at(u1), y0 = Math.min(p0.y, p1.y) - 2, z = (p0.z + p1.z) / 2 + 2.5;
      for (let x = p0.x; x <= p1.x; x += 2.2) box(new Vector3(x, y0, z), -0.12, 0.12, 0, H, -0.12, 0.12, () => [0.42, 0.33, 0.26], 'fblr');
      for (let y = 2; y <= H; y += 2) { box(new Vector3(p0.x, y0 + y, z), 0, p1.x - p0.x, -0.1, 0.1, -0.12, 0.12, () => [0.42, 0.33, 0.26], 'fd'); box(new Vector3(p0.x, y0 + y, z - 1.2), 0, p1.x - p0.x, 0, 0.12, -0.5, 0.5, () => [0.55, 0.45, 0.32], 'ft'); }
      for (let x = p0.x; x + 2.2 <= p1.x; x += 4.4) { const a = new Vector3(x, y0, z + 0.15), b = new Vector3(x + 2.2, y0 + H, z + 0.15); lineP.push(a.x, a.y, a.z, b.x, b.y, b.z); }
    }
    // the visitors' path down the east slope: pale steps and a railing on the crest's front edge
    for (let u = 0.5; u < 0.985; u += 0.006) {
      const p = at(u), q = at(u + 0.006), y = Math.min(p.y, q.y);
      box(new Vector3(p.x, y - 1.2, p.z + 1.5), 0, q.x - p.x + 0.3, 0, Math.abs(p.y - q.y) * 0.5 + 0.9, -0.7, 0.7, () => [0.62, 0.58, 0.53], 'flrt');
      box(new Vector3(p.x, p.y - 0.4, p.z + 2.2), -0.06, 0.06, 0, 1.2, -0.06, 0.06, () => [0.25, 0.25, 0.26], 'fl');
      lineP.push(p.x, p.y + 0.8, p.z + 2.2, q.x, q.y + 0.8, q.z + 2.2);
    }
    // the flag
    const fp = at(0.3); box(new Vector3(fp.x, fp.y + 4.5, fp.z - 3), -0.08, 0.08, 0, 8, -0.08, 0.08, () => [0.7, 0.7, 0.7], 'fl');
    for (const [c, k] of [[[0.14, 0.5, 0.25], 0], [[0.95, 0.95, 0.93], 1], [[0.75, 0.12, 0.12], 2]]) box(new Vector3(fp.x, fp.y + 4.5 + 8 - 0.7 * (k + 1), fp.z - 3), 0, 3.2, 0, 0.7, -0.02, 0.02, () => c, 'fb');
    const crestMat = new MeshStandardMaterial({ map: walls.map, vertexColors: true, roughness: 0.9, metalness: 0 });
    scene.add(new Mesh(crestG.build(), crestMat));
    const lg = new BufferGeometry(); lg.setAttribute('position', new Float32BufferAttribute(lineP, 3));
    const lineMat = new LineBasicMaterial({ color: 0x3a3532, transparent: true, opacity: 0.55 });
    scene.add(new LineSegments(lg, lineMat));

    // ---------------------------------------------------------------- stones and boulders: fallen from the rock on the
    // slope, and loose on the ground by the car park
    const stoneMat = new MeshStandardMaterial({ color: 0x8f7a70, roughness: 0.95, map: rockTex.map, normalMap: rockTex.normalMap });
    {
      const g = new IcosahedronGeometry(1, 2), p = g.attributes.position, sn = noise2(8401, 32);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.75 + sn(x * 2 + 5, y * 2 + z) * 0.5; p.setXYZ(i, x * k, y * k * 0.7, z * k); }
      g.computeVertexNormals();
      const N = 900, inst = new InstancedMesh(g, stoneMat, N), o = new Object3D(), cc = new Color(); let n = 0;
      const put = (x, z, s) => { const y = land.heightAt(x, z); if (n >= N || !inView(x, y, z, 0.05)) return; o.position.set(x, y - s * 0.25, z); o.scale.set(s * R(0.8, 1.3), s * R(0.6, 1.1), s * R(0.8, 1.3)); o.rotation.set(R(-0.3, 0.3), R(0, 6), R(-0.3, 0.3)); o.updateMatrix(); inst.setMatrixAt(n, o.matrix); inst.setColorAt(n++, cc.setScalar(R(0.75, 1.15))); };
      for (let k = 0; k < 300; k++) put(R(ROCK.x0 - 40, ROCK.x0 + ROCK.L), R(-560, -630), R(1.2, 5));
      inst.count = n; scene.add(inst);
    }
    mk('crest');

    // ---------------------------------------------------------------- night: lamp points and window glows
    const glowTex = glowSprite();
    const pxU = { value: 1 };
    const pointMat = (size, col, gain) => new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false,
      uniforms: { uTex: { value: glowTex }, uNight: nightU.uNight, uPx: pxU, uCol: { value: new Color(col) } },
      vertexShader: `attribute float aSeed; uniform float uPx; varying float vA;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
          vA = 0.6 + 0.4 * fract(aSeed * 17.31);
          gl_PointSize = max(${(size * 0.35).toFixed(2)} * uPx, uPx * 900.0 / -mv.z * ${size.toFixed(2)}); }`,
      fragmentShader: `uniform sampler2D uTex; uniform float uNight; uniform vec3 uCol; varying float vA;
        void main(){ vec4 t = texture2D(uTex, gl_PointCoord); float d = length(gl_PointCoord - 0.5) * 2.0;
          float core = exp(-d * d * 60.0);
          vec3 c = uCol * t.a * vA * ${gain.toFixed(2)} + vec3(1.0, 0.92, 0.8) * core * 0.9;
          gl_FragColor = vec4(c * uNight, 1.0); }`,
    });
    const pts = (arr, mat) => {
      const g = new BufferGeometry(), p = [], s = [];
      for (let i = 0; i < arr.length; i += 4) { p.push(arr[i], arr[i + 1], arr[i + 2]); s.push(arr[i + 3]); }
      g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('aSeed', new Float32BufferAttribute(s, 1));
      const m = new Points(g, mat); m.frustumCulled = false; m.renderOrder = 3; scene.add(m); return m;
    };
    // lamps on posts along the lane and between the houses near us
    for (const [x, z] of [[-12, -252], [40, -262], [-40, -276], [62, -248], [-66, -262], [20, -300], [-2, 64], [-104, 50]]) {
      const y = land.heightAt(x, z); plainG2.setFrame(new Vector3(x, y, z), new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1));
      plainG2.box(-0.07, 0.07, 0, 5.2, -0.07, 0.07, 'fblr', () => [0, 0], () => [0.3, 0.3, 0.3]); plainG2.box(-0.07, 0.07, 5.1, 5.2, 0, 0.9, 'fbt', () => [0, 0], () => [0.3, 0.3, 0.3]);
      lamps.push(x, y + 5.05, z + 0.9, 0);
    }
    { const m = new Mesh(plainG2.build(), plainMat); scene.add(m); }
    // warm pools of light on the ground under the lamps and before the lit windows
    {
      const P = [], C = [], UV = [], idx = [];
      const pool = (x, y0, z, rad, k) => {
        const n = 6, base = P.length / 3;
        for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
          const px = x + (i / n * 2 - 1) * rad, pz = z + (j / n * 2 - 1) * rad;
          P.push(px, Math.max(land.heightAt(px, pz), y0 - 8) + 0.25, pz); UV.push(i / n * 2 - 1, j / n * 2 - 1); C.push(k, k, k);
          if (i < n && j < n) { const a = base + j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
        }
      };
      for (let i = 0; i < lamps.length; i += 4) { const x = lamps[i], z = lamps[i + 2]; if (distTo(x, lamps[i + 1], z) < 700) pool(x, lamps[i + 1], z, lamps[i + 3] ? 5 : 9, 1); }
      for (let i = 0; i < lights.length; i += 4) { const x = lights[i], z = lights[i + 2]; if (distTo(x, lights[i + 1], z) < 400) pool(x, lights[i + 1], z + 1.5, 3.2, 0.55); }
      const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(UV, 2)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(idx);
      const m = new Mesh(g, new ShaderMaterial({
        transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uNight: nightU.uNight },
        vertexShader: 'attribute vec3 color; varying vec2 vUv; varying float vK; void main(){ vUv = uv; vK = color.r; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform float uNight; varying vec2 vUv; varying float vK; void main(){ float d = length(vUv); float a = exp(-d * d * 4.0) * smoothstep(1.0, 0.8, d); gl_FragColor = vec4(vec3(1.0, 0.62, 0.3) * a * vK * 0.55 * uNight, 1.0); }',
      }));
      m.renderOrder = 2; scene.add(m);
    }
    pts(lights, pointMat(5, '#ffb066', 1.0));
    pts(lamps, pointMat(4.2, '#ffa04a', 0.9));

    // ---------------------------------------------------------------- per view: the camera, and the sun and the
    // moon placed by the engine through the same screen point
    const camPos = VIEW.wide.pos.clone(), camLook = VIEW.wide.look.clone();
    if (/[?&]debug=1/.test(location.search)) window.__alamut = { buildMs: Math.round(performance.now() - t0), MK, trees: T.length, treeInfo, houses: houses.length, tris: () => renderer.info.render.triangles };

    const tmpC = new Color();
    return {
      camera: { pos: camPos, look: camLook, fov: FOV },
      sky: { ndc: SUN_NDC },
      flock: { yMin: 60, yMax: 120, zMin: -300, zMax: -120 },
      update(t, dt, camera) {
        const v = camera.aspect < 0.8 ? VIEW.tall : VIEW.wide;
        camPos.copy(v.pos); camLook.copy(v.look);
        woods.uniforms.uTime.value = t; fore.uniforms.uTime.value = t;
        pxU.value = renderer.domElement.height / 900;
      },
      applyColors(col, night) {
        const { hemi, back, key } = ctx.lights;
        hemi.intensity = MathUtils.lerp(0.6, 0.5, night);
        key.position.copy(KEY).multiplyScalar(500); key.intensity = MathUtils.lerp(4.0, 1.5, night); key.color.set(0xfff0dc).lerp(tmpC.set(0xa9bde2), night);
        back.intensity = MathUtils.lerp(0.35, 0.04, night);
        nightU.uNight.value = night;
        rockMat.color.setRGB(1, 1, 1).lerp(tmpC.setRGB(0.66, 0.7, 0.8), night);
        terrainMat.color.setScalar(1).lerp(tmpC.setRGB(0.3, 0.32, 0.4), night);
        const d = MathUtils.lerp(1, 0.4, night);
        wallMat.color.setScalar(d); plainMat.color.setScalar(d); roofMat.color.setScalar(d); crestMat.color.setScalar(d); stoneMat.color.set(0x8f7a70).multiplyScalar(d); fore.stoneMat.color.setScalar(d); fore.grassMat.color.setScalar(MathUtils.lerp(1, 0.35, night));
        woods.leafMat.color.setScalar(MathUtils.lerp(1, 0.32, night)); woods.woodMat.color.setScalar(MathUtils.lerp(1, 0.4, night));
        mtnMat.color.setRGB(0.95, 0.97, 1.02).multiplyScalar(MathUtils.lerp(1, 0.35, night));
        lineMat.color.set(0x3a3532).lerp(tmpC.set(0x05070a), night);
      },
    };
  },
};
