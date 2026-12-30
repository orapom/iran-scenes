// Masuleh (ماسوله), Fuman, Gilan: the stepped town on a green slope where the flat earthen roofs of one row of houses are
// the lane of the row above. Built on its true plan and its true heights: every house stands where the satellite view
// shows it (masuleh/plan.js), on real elevation data (masuleh/ground.js), its roof level with the lane behind it wherever
// the slope allows (masuleh/place.js). In the middle the two tiers of the bazaar, below it the Imamzadeh with its green
// dome and its two plastered minarets on the roof (masuleh/shrine.js), the river in its bed round the foot of the town,
// walnuts in the gardens, forest and pasture on the slopes, the gravel road cut across them, the ranges behind.
// The set view is the classic one, from the slope across the river: its place and lens were solved from two photos.
// By night amber lamps pool on the walls and lanes, the bazaar is white with tube light, the shrine green.
import { Vector2, Vector3, Vector4, Color, Mesh, Group, MeshStandardMaterial, PerspectiveCamera, MathUtils } from 'three';
import { glowSprite } from './masuleh/textures.js';
import { mistSystem } from './masuleh/mist.js';
import { canopy } from './masuleh/canopy.js';
import { trees3d } from './masuleh/trees3d.js';
import { opaqueAlpha } from './masuleh/opaque.js';
import { visitors } from './masuleh/visitors.js';
import { talarHouse } from './masuleh/talar-house.js';
import { teahouse } from './masuleh/teahouse.js';
import { lampSystem } from './masuleh/lamps.js';
import { staticShadow } from './masuleh/shadow.js';
import { textures, drawTextures, writers, materials } from './masuleh/context.js';
import { makeGround } from './masuleh/ground.js';
import { placeHouses, shapeGround } from './masuleh/place.js';
import { terrainMesh, farMesh } from './masuleh/terrain.js';
import { riverMesh } from './masuleh/river.js';
import { nightLights } from './masuleh/nightlights.js';
import { plantForest } from './masuleh/forest.js';
import { shrine as buildShrine } from './masuleh/shrine.js';
import { buildTown } from './masuleh/town.js';
import { meshInCells } from '../lib/cells.js';

const HEADING = 13, HR = HEADING * Math.PI / 180, FWD = new Vector3(Math.sin(HR), 0, -Math.cos(HR)), RIGHT = new Vector3(Math.cos(HR), 0, Math.sin(HR));
// solved from flickr042 and page192 (places/masuleh/NOTES.md, "The set view"): 65 m west and 412 m south of the town's middle, 1024 m up
const CAM = { pos: new Vector3(-65, 74, 412), look: new Vector3(-65, 76, 412).addScaledVector(FWD, 400), fov: 38 };
const PHONE = { look: new Vector3(-30, 6, 0) };   // a phone looks a little further left: the shrine and the bazaar in the middle
const SUN_NDC = [0.8, 0.85];

export default {
  id: 'masuleh',
  label: { province: 'گیلان', city: 'فومن', place: 'ماسوله' },
  sitemap: () => import('./masuleh/sitemap.js'),
  *build(ctx) {   // stops at each yield: the page goes on while the town is made
    const { scene, rng, renderer } = ctx, t0 = performance.now(), marks = [], mark = (k) => marks.push([k, Math.round(performance.now() - t0)]);
    scene.fog.near = 420; scene.fog.far = 7800;
    ctx.camera.near = 2; ctx.camera.far = 9000; ctx.camera.updateProjectionMatrix();
    const r = rng(1301), G = makeGround(ctx);
    const P = placeHouses(G, r), T = yield* shapeGround(G, P); mark('ground'); yield;

    const viewCams = [new PerspectiveCamera(CAM.fov * 1.12, 2.4, 1, 9000), new PerspectiveCamera(CAM.fov * 1.3 * 1.1, 0.5, 1, 9000)];
    for (const [i, c] of viewCams.entries()) { c.position.copy(CAM.pos); c.lookAt(CAM.look.clone().add(i ? PHONE.look : new Vector3())); c.updateMatrixWorld(); c.updateProjectionMatrix(); }
    const pv = new Vector3(), inView = (x, y, z, m = 0.05) => viewCams.some((c) => { pv.set(x, y, z).project(c); return pv.z < 1 && Math.abs(pv.x) < 1 + m && Math.abs(pv.y) < 1 + m; });
    // the sun stands on the right in the view; its light is brought round a little so the fronts are lit, as in the photos
    const KEY = new Vector3().addScaledVector(RIGHT, 0.62).addScaledVector(FWD, -0.5).add(new Vector3(0, 0.66, 0)).normalize();

    yield* drawTextures(); const tex = textures(), lamps = lampSystem(), mist = mistSystem(tex.mist), shadow = staticShadow(4096); mark('textures'); yield;
    const STEPS = { wall: 2, roof: 2, win: 2, timber: 2 }, wrap = (m, key) => mist.patch(m, { key, steps: STEPS[key] ?? 3 });
    const mats = materials({ wrap: (m, key) => wrap(key === 'win' ? shadow.patch(m, 0.05) : shadow.patch(lamps.patch(m)), key) });
    const terrainMat = wrap(shadow.patch(lamps.patch(new MeshStandardMaterial({ map: tex.earth.map, normalMap: tex.earth.normalMap, vertexColors: true, roughness: 0.97, metalness: 0 })), 0.3), 'terrain'); terrainMat.normalScale.set(1.1, 1.1);
    // the ground is not drawn inside the buildings one can enter
    const holes = P.list.filter((h) => h.kind === 'talar' || h.kind === 'shrine').map((h) => { const [x, z] = h.at(0, -h.D / 2); return { a: new Vector4(x, z, h.rx, h.rz), b: new Vector2(h.w / 2 - 0.1, h.D / 2 - 0.1) }; });
    { const prev = terrainMat.onBeforeCompile; terrainMat.onBeforeCompile = (sh, rr) => { prev(sh, rr); sh.uniforms.uHA = { value: holes.map((h) => h.a) }; sh.uniforms.uHB = { value: holes.map((h) => h.b) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vHole;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHole = position.xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vHole; uniform vec4 uHA[2]; uniform vec2 uHB[2];').replace('#include <map_fragment>', '#include <map_fragment>\nfor (int i = 0; i < 2; i++) { vec2 q = vHole - uHA[i].xy; if (abs(dot(q, uHA[i].zw)) < uHB[i].x && abs(dot(q, vec2(-uHA[i].w, uHA[i].z))) < uHB[i].y) discard; }'); }; }
    const farMat = mist.patch(new MeshStandardMaterial({ vertexColors: true, roughness: 1, map: tex.earth.map }), { key: 'far', fogK: 0.9, mistK: 0.35 });
    const terrain = yield* terrainMesh(G, T, P, terrainMat), far = farMesh(G, T, farMat); scene.add(terrain, far); mark('terrain'); yield;

    // ---- the town
    const env = writers(1307); env.r2 = r;
    const town = yield* buildTown(env, { G, T, P }); mark('houses'); yield;
    const bake = (g) => lamps.bake(g, env.lampList), bakeIn = (g) => lamps.bake(g, env.lampList.filter((l) => l[4] === 1));   // inside: no green or amber through the walls
    const shr = buildShrine(env, P.list.find((h) => h.kind === 'shrine'), { wrap, wallMat: mats.wall, roofMat: mats.roof, timberMat: mats.timber, bake: bakeIn });
    const inside = { wallMat: mats.wall, roofMat: mats.roof, timberMat: mats.timber, bake: bakeIn }, tal = talarHouse(env, P.list.find((h) => h.kind === 'talar'), inside), tea = teahouse(env, P.list.find((h) => h.opt.includes('e')), inside);
    const wallMesh = new Mesh(bake(env.walls.build()), mats.wall), roofMesh = new Mesh(bake(env.roofs.build()), mats.roof), winMesh = new Mesh(env.wins.build(), mats.win), overMesh = new Mesh(bake(town.over.build()), mats.timber);
    lamps.bake(terrain.geometry, env.lampList, 0.8);
    // drawn in cells: an upright phone sees a part of it
    const land = meshInCells(terrain, { cells: 32 }), ranges = meshInCells(far, { cells: 16 }); scene.remove(terrain, far); scene.add(land, ranges);
    const townG = new Group(); townG.add(wallMesh, roofMesh, winMesh, overMesh, ...shr.meshes, ...tal.meshes, ...tea.meshes); scene.add(townG); mark('meshes'); yield;
    // the town never moves and neither does this light, so its shadows are drawn once
    shadow.draw(renderer, scene, [wallMesh, roofMesh, overMesh, tea.roof, ...shr.casters], KEY, [[-265, -32, -235], [262, 138, 245]]);
    const walls = meshInCells(wallMesh, { cells: 32 }), roofs = meshInCells(roofMesh, { cells: 16 }); townG.remove(wallMesh, roofMesh); townG.add(walls, roofs);
    const riv = riverMesh(G, tex.earth, wrap, r); scene.add(riv.water, riv.stones); mark('river'); yield;

    // ---- the trees
    const woods = canopy(mist.patch), woods3 = trees3d(mist.patch), treeG = new Group(); scene.add(treeG);
    const forest = yield* plantForest({ G, T, P, r, woods, woods3, cam: CAM.pos, KEY, inView, group: treeG }); scene.add(forest.outer); mark('forest'); yield;
    const folk = yield* visitors({ T, folk: env.folk, seats: tea.seats, camera: CAM.pos, still: ctx.STILL }); scene.add(folk.group);
    scene.add(opaqueAlpha());
    const lights = nightLights(env, glowSprite(), r); scene.add(...lights.objects);
    mist.sheet(scene, { x: 500, y: 330, z: -2300, w: 4200, h: 190, opacity: 0.4, seed: 0.1 }); mist.sheet(scene, { x: 1600, y: 520, z: -3600, w: 5200, h: 240, opacity: 0.35, seed: 0.6 });
    mark('all');

    const camOut = { pos: CAM.pos.clone(), look: CAM.look.clone(), fov: CAM.fov }, debug = /[?&]debug=1/.test(location.search);
    if (debug) { window.__masuleh = { marks, houses: P.list.length, P, T, G, trees: { near: forest.near, far: forest.far, out: forest.out, t3: forest.t3, cn: forest.cn }, lamps: env.lampList.length, folk: env.folk.length, shr, tal, tea, groups: { townG, treeG, terrain, far, riv }, tris: () => renderer.info.render.triangles }; }

    const tmpC = new Color(), nightMist = new Color('#5b6b85'); let away = false;
    // is one walking? (the engine puts the camera at the set view before update, so it is asked where the frame is drawn from)
    for (const m of land.children) m.onBeforeRender = (rr, s, c) => { if (c === ctx.camera) away = c.position.distanceToSquared(camOut.pos) > 400; };
    return {
      camera: camOut,
      sky: { ndc: SUN_NDC, heading: HEADING, cloudFloor: 11 },
      flock: { yMin: 70, yMax: 100, zMin: 90, zMax: 150 },
      // walk the lanes, stairs and roofs of the whole town, go into the shrine, fly over the valley
      explore: {
        bounds: [[-300, -262], [250, -262], [250, 235], [110, 290], [-10, 420], [-120, 420], [-300, 300]],
        ground: [land, roofs],
        solids: () => [walls, tea.furn, ...shr.casters],
        posts: [[...shr.tomb.slice(0, 2), 3.6]], cell: 0.2, fly: { maxY: 330, up: 26, speed: 16 }, debug,
        levels: [{ id: 'shrine', ground: [shr.inFloor], solids: () => [walls, ...shr.solids], posts: [shr.tomb], bounds: shr.bounds, cell: 0.1 },
          { id: 'talar-0', ground: [tal.f0], solids: () => [walls, tal.iw, tal.ic], bounds: tal.b0, cell: 0.06 }, { id: 'talar-1', ground: [tal.f1], solids: () => [walls, tal.iw, tal.ic], bounds: tal.b1, cell: 0.06 }],
      },
      update(t, dt, camera) {
                if (camera.near !== (away ? 0.12 : 2)) { camera.near = away ? 0.12 : 2; camera.updateProjectionMatrix(); }
        if (!forest.ready && globalThis.__ld?.behind) { forest.ready = true; forest.plant(); }   // (while the loading page stands: at the first step away it stopped the walk for half a second)
        if (away !== forest.outer.visible) { if (away) forest.explore(); else forest.outer.visible = false; }
        const ph = camera.aspect < 0.8 ? 1 : 0; camOut.look.copy(CAM.look).addScaledVector(PHONE.look, ph);
        mist.U.uMistTime.value = t; woods.uniforms.uTime.value = t; woods3.uniforms.uTime.value = t; folk.update(t, dt, camera); mats.winU.uTime.value = t; lights.U.uTime.value = t;
        lights.U.uPx.value = renderer.domElement.height / 900;
      },
      applyColors(col, night) {
        const { hemi, back, key } = ctx.lights, L = MathUtils.lerp;
        hemi.intensity = L(1.75, 1.3, night);
        key.position.copy(KEY).multiplyScalar(300); key.intensity = L(3.5, 0.16, night); key.color.set(0xfff7ec).lerp(tmpC.set(0x9fb4d8), night);
        back.intensity = 0.5;
        mist.U.uMistCol.value.copy(col.sky3).lerp(tmpC.set(0xffffff), 0.45 * (1 - night)).lerp(nightMist, night * 0.55);
        woods.mat.color.setRGB(1.2, 1.28, 1.15).lerp(tmpC.setRGB(0.75, 1.1, 1.35), night); woods.leafMat.color.copy(woods.mat.color);
        mats.winU.uNight.value = night; lights.U.uNight.value = night; lamps.U.uLampOn.value = night;
        woods3.leafMat.color.setRGB(1.08, 1.12, 1.0).lerp(tmpC.setRGB(0.7, 1.0, 1.25), night);
        shr.glaze.emissive.setRGB(0.05, 0.6, 0.2).multiplyScalar(night * 0.42); shr.plast.emissive.setRGB(0.12, 0.42, 0.06).multiplyScalar(night * 0.3); shr.lantern.emissiveIntensity = night * 1.7;
        lights.smoke.uniforms.uCol.value.copy(mist.U.uMistCol.value); lights.smoke.uniforms.uOp.value = L(0.32, 0.14, night);
        mats.wall.color.setRGB(1.2, 1.17, 1.11).lerp(tmpC.setRGB(0.5, 0.6, 0.95), night); mats.roof.color.setRGB(1.16, 1.16, 1.16).lerp(tmpC.setRGB(0.5, 0.6, 0.95), night);
        terrainMat.color.setRGB(1.1, 1.15, 1.18).lerp(tmpC.setRGB(0.6, 0.78, 1.15), night);
        folk.applyColors(col, night);
        riv.mat.color.copy(col.sky2).lerp(tmpC.set(0x4d5853), 0.6); riv.night.value = night;
        farMat.color.setRGB(0.9, 0.95, 1.0).multiplyScalar(L(1, 0.16, night));
      },
    };
  },
};
