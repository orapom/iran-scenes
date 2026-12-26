// Alamut Castle (قلعه الموت), Gazor Khan, Qazvin: the stronghold on its crag in the Alamut valley of the Alborz.
// Two states, seen from the same point in the air off the rock's south-east shoulder, a little below the castle:
//  - complete: the castle in its prime, about 1200 under the Nizari Ismailis: the curtain wall of rubble stone in gypsum
//    mortar and brick following the crest's edges with round and half-round towers, the taller upper castle on the
//    high west crest, a detached round tower lower on the ridge, the gate and the long stepped path up the ridge
//    (alamut-castle/complete.js);
//  - today: the ruin as it stands, the high curved rubble wall of the upper castle and the lower walls and rooms of the
//    dig, with its sheet roofs, scaffolding, railings and visitors (alamut-castle/today.js).
// Shared: the slab of red-brown and mauve-grey conglomerate with its long dipping beds and grassy ledges, the deep
// valley with Gazor Khan's orchards and houses far below, the bare folded hills and the snowy Alborz ranges, thin mist
// low in the valley. By night: moonlight on the stone, torches and oil lamps (complete) or the few lamps of the site and
// the village (today), under the Milky Way.
import {
  Vector3, Color, Mesh, MeshStandardMaterial, Points, ShaderMaterial, AdditiveBlending, PerspectiveCamera,
  MathUtils, BufferGeometry, Float32BufferAttribute, IcosahedronGeometry, InstancedMesh, Object3D, Vector4, PlaneGeometry,
} from 'three';
import { rockTextures, groundTextures, wallTextures, glowSprite } from './alamut-castle/textures.js';
import { ROCK, rockGeometry } from './alamut-castle/rock.js';
import { makeLand } from './alamut-castle/land.js';
import { trees3d } from './alamut-castle/trees3d.js';
import { Geo } from './alamut-castle/geo.js';
import { rockTop } from './alamut-castle/top.js';
import { masonryTextures, masonryMaterial, MAXLIGHTS, warmLightGLSL } from './alamut-castle/masonry.js';
import { buildComplete } from './alamut-castle/complete.js';
import { buildToday } from './alamut-castle/today.js';
import { makeMist } from './alamut-castle/mist.js';
import { staticShadow } from './alamut-castle/shadow.js';

// The view: from the air off the green spur below the castle's east end, a little below the walls' foot and to the
// south-east: the castle along the crest, the stepped path climbing the spur on the right to the gate, the rock's
// south face falling away on the left to the valley. The phone stands further back on the same line so the whole
// castle spans its narrow frame. (absolute world positions)
const TARGET = new Vector3(-75, 189, -668), DIR = new Vector3(0.8, 0, 0.6).normalize();
// the ruin is smaller than the castle was: today's view stands closer, a little further round to the south, so it fills
// the frame as much
const VIEWS = {
  complete: {
    wide: { pos: TARGET.clone().addScaledVector(DIR, 268).setY(172), look: TARGET.clone().setY(188).add(new Vector3(14, 0, 4)) },
    tall: { pos: TARGET.clone().addScaledVector(DIR, 300).setY(180), look: new Vector3(-80, 198, -668) },
  },
  today: {
    wide: { pos: new Vector3(34, 181, -518), look: new Vector3(-90, 193, -664) },
    tall: { pos: new Vector3(74, 178, -470), look: new Vector3(-86, 189, -664) },
  },
};
const FOV = 32;
const SUN_NDC = [-0.7, 0.72];
// the key light: from the left (the sun's side, the south-west, where it stands in the frame), high: the south walls
// lit, the east faces toward us in half shade, the towers modelled round, their shadows falling to the right
const KEY = new Vector3(-0.62, 0.6, 0.5).normalize();

export default {
  id: 'alamut-castle',
  eras: ['today', 'complete'], shared: [],
  label: { province: 'قزوین', city: 'الموت', place: 'قلعه الموت' },
  sitemap: () => import('./alamut-castle/sitemap.js'),
  *build(ctx) {   // (pauses between its parts, so that the other era can be made beside the one shown)
    const { scene, rng, noise2, fbm, renderer } = ctx;
    const era = ctx.era || 'today', complete = era === 'complete', VIEW = VIEWS[complete ? 'complete' : 'today'];
    const t0 = performance.now(), MK = {}; let tl = t0; const mk = (n) => { const t = performance.now(); MK[n] = Math.round(t - tl); tl = t; };
    scene.fog.near = 400; scene.fog.far = 14000;
    ctx.camera.near = 2; ctx.camera.far = 12000; ctx.camera.updateProjectionMatrix();
    // the engine's few clouds: kept in this view's sky (they are placed near the origin for other scenes): each drifts
    // slowly across a band of sky far beyond the castle, larger to match the distance
    const clouds = []; scene.traverse((o) => { if (o.isSprite && o.userData.v) clouds.push(o); });
    clouds.forEach((c, i) => { c.userData.ph = i / clouds.length + 0.13 * i; c.userData.el = 0.17 + 0.09 * ((i * 0.618) % 1); c.scale.multiplyScalar(9); });
    const r = rng(3301), R = (a, b) => a + r() * (b - a), pick = (a) => a[Math.floor(r() * a.length)];

    const land = makeLand(noise2, fbm);
    land.setLanes(() => 1e9);
    // the views, a little wider than the widest screen and the phone's tall one, to cull what is never seen
    const viewCams = [
      Object.assign(new PerspectiveCamera(FOV * 1.12, 2.6, 1, 12000), { userData: VIEW.wide }),
      Object.assign(new PerspectiveCamera(FOV * 1.3 * 1.1, 0.45, 1, 12000), { userData: VIEW.tall }),
    ];
    for (const c of viewCams) { c.position.copy(c.userData.pos); c.lookAt(c.userData.look); c.updateMatrixWorld(); c.updateProjectionMatrix(); }
    const pv = new Vector3();
    const inView = (x, y, z, m = 0.05) => viewCams.some((c) => { pv.set(x, y, z).project(c); return pv.z < 1 && Math.abs(pv.x) < 1 + m && Math.abs(pv.y) < 1 + m; });

    const rockTex = yield* rockTextures(); yield; const ground = groundTextures(), walls = wallTextures(); yield; const mason = masonryTextures();
    const U = { night: { value: 0 }, time: { value: 0 }, lights: { value: Array.from({ length: MAXLIGHTS }, () => new Vector4(0, 0, 0, 0)) } };
    const nightU = { uNight: U.night };
    mk('tex'); yield;

    // ---------------------------------------------------------------- the rock
    const palette = { mauve: new Color('#b8a596'), pink: new Color('#bb8f75'), brown: new Color('#987460'), pale: new Color('#d8ccbe'),
      lichen: new Color('#cbc8b6'), stain: new Color('#4f4239'), grass: new Color('#7a7c52') };
    const rock = yield* rockGeometry({ noise2, fbm, key: KEY, palette });
    // grass and low scrub hold on the ledges and the gentler slopes (green in early summer, as in the photographs),
    // thickest on the crest's shoulders and the east ridge, none on the steep faces
    {
      const g = rock.geometry, n = g.attributes.normal, p = g.attributes.position, c = g.attributes.color, gn = noise2(3311, 64);
      const G1 = new Color('#6f7145'), G2 = new Color('#8f8759'), tmp = new Color();
      for (let i = 0; i < n.count; i++) {
        const ny = n.getY(i), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const k = MathUtils.smoothstep(ny, 0.5, 0.78) * MathUtils.smoothstep(fbm(gn, x * 0.05, z * 0.05 + y * 0.03, 3), 0.38, 0.55) * (0.35 + 0.65 * fbm(gn, x * 0.6 + 40, z * 0.6, 2));
        if (k <= 0) continue;
        tmp.copy(G1).lerp(G2, fbm(gn, x * 0.2 + 9, y * 0.2, 2));
        c.setXYZ(i, MathUtils.lerp(c.getX(i), tmp.r, k * 0.9), MathUtils.lerp(c.getY(i), tmp.g, k * 0.9), MathUtils.lerp(c.getZ(i), tmp.b, k * 0.9));
      }
    }
    const top = rockTop(rock.geometry, land.groundY);
    mk('rock'); yield;
    const rockMat = new MeshStandardMaterial({ map: rockTex.map, normalMap: rockTex.normalMap, roughnessMap: rockTex.roughnessMap, vertexColors: true, roughness: 1, metalness: 0 });
    rockMat.normalScale.set(0.9, 0.9);
    rockMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSh; varying float vSh; varying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSh = aSh; vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      Object.assign(sh.uniforms, { uNight: nightU.uNight, uLights: U.lights, uTime: U.time });
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vSh; varying vec3 vWP; uniform float uNight, uTime; uniform vec4 uLights[${MAXLIGHTS}];`)
        // two scales of the texture, so it does not repeat across the face
        .replace('#include <map_fragment>', `vec4 t1 = texture2D(map, vMapUv); vec4 t2 = texture2D(map, vMapUv * 0.173 + vec2(0.31, 0.57));
          diffuseColor.rgb *= t1.rgb * (0.55 + 0.6 * t2.rgb);
          { // underfoot: pebbles and grit of the conglomerate, at the size they have (only within some 30 m)
            float nk = 1.0 - smoothstep(8.0, 32.0, vViewPosition.z);
            if (nk > 0.0) { vec3 gn = abs(normalize(cross(dFdx(vWP), dFdy(vWP)))); vec2 q = gn.y > 0.6 ? vWP.xz : gn.x > gn.z ? vWP.zy : vWP.xy;
              vec3 d1 = texture2D(map, q * 0.45).rgb, d2 = texture2D(map, q * 1.7 + 0.3).rgb; float l1 = dot(d1, vec3(0.33)), l2 = dot(d2, vec3(0.33));
              diffuseColor.rgb *= mix(vec3(1.0), clamp(vec3((0.35 + 1.1 * l1) * (0.35 + 1.1 * l2)) * 1.25, 0.45, 1.6), nk); } }`)
        // by moonlight the eye loses the colour (after the vertex colours, so the grass goes grey too)
        .replace('#include <color_fragment>', `#include <color_fragment>
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))), 0.95 * uNight);`)
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse *= vSh; reflectedLight.directSpecular *= vSh;\n// light thrown back from the sunlit rock round about into the clefts and shaded sides\nreflectedLight.indirectDiffuse *= vec3(1.55, 1.38, 1.25) * mix(1.0, 0.75, uNight);\n' + warmLightGLSL);
    };
    const rockMesh = new Mesh(rock.geometry, rockMat);
    scene.add(rockMesh);

    // ---------------------------------------------------------------- the land
    const terrainGeo = yield* land.terrainGeometry();
    mk('terrain'); yield;
    const terrainMat = new MeshStandardMaterial({ map: ground.map, normalMap: ground.normalMap, vertexColors: true, roughness: 0.97, metalness: 0 });
    // by moonlight the colours fade: the meadow, the hills and the far mountains go to a cool grey
    const nightGrey = (m, k) => { m.onBeforeCompile = (sh) => { sh.uniforms.uNight = U.night; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))), ${k.toFixed(2)} * uNight);`); }; };
    // the bare hills get their fine relief in the shader: knife-edged rills and gullies too small for the mesh, the
    // beds of marl showing as thin bands, dark dots of thorn scrub; all fading out with distance so nothing sparkles
    terrainMat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uNight: U.night, uLights: U.lights, uTime: U.time });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aBare; varying float vBare; varying vec3 vWP;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBare = aBare; vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uNight, uTime; uniform vec4 uLights[${MAXLIGHTS}]; varying float vBare; varying vec3 vWP;
        float th(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float tn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(th(i), th(i + vec2(1.0, 0.0)), f.x), mix(th(i + vec2(0.0, 1.0)), th(i + vec2(1.0, 1.0)), f.x), f.y); }
        float rid(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 3; i++) { s += a * (1.0 - abs(tn(p) * 2.0 - 1.0)); p = p * 2.07 + 3.1; a *= 0.5; } return s; }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float bareK = vBare, fwT = length(fwidth(vWP.xz));
        float rillH = 0.0;
        if (bareK > 0.01) {
          vec2 q = vWP.xz * 0.03 + vec2(tn(vWP.xz * 0.008) * 3.0, tn(vWP.xz * 0.008 + 5.0) * 3.0);
          float rr = rid(q); rillH = pow(rr, 2.0) * 3.5 * bareK * (1.0 - smoothstep(0.7, 2.4, fwT));
          float band = sin(vWP.y * 1.3 + tn(vWP.xz * 0.02) * 4.0);
          diffuseColor.rgb *= 1.0 + bareK * (0.03 * band - 0.18 * (1.0 - rr)) * (1.0 - smoothstep(3.0, 10.0, fwT));
          float scrub = smoothstep(0.78, 0.86, tn(vWP.xz * 0.35)) * (1.0 - smoothstep(0.6, 1.6, fwT)) * smoothstep(0.4, 0.7, rr);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.22, 0.22, 0.13), scrub * bareK * 0.6);
        }
        // the meadows: mottled, never one flat green: patches of lush and dry grass at several sizes, dark clumps
        // and tussocks close up, bare trodden earth here and there
        if (bareK < 0.99) {
          float m1 = tn(vWP.xz * 0.06), m2 = tn(vWP.xz * 0.23 + 7.0), m3 = tn(vWP.xz * 1.1 + 3.0);
          float near = 1.0 - smoothstep(0.25, 1.0, fwT);
          vec3 g = diffuseColor.rgb * (0.84 + 0.3 * m1) * (0.9 + 0.2 * m2);
          g = mix(g, g * vec3(1.18, 1.08, 0.78), smoothstep(0.62, 0.8, m1 * 0.6 + m2 * 0.4) * 0.6);   // dry yellowed grass
          g *= 1.0 - 0.3 * smoothstep(0.55, 0.8, m3) * near;                                          // clumps and tussocks
          // loose stones and gravel on the dry ground: pale grey chips with a dark shadow side, in drifts
          float nearer = 1.0 - smoothstep(0.08, 0.4, fwT), drift = smoothstep(0.45, 0.7, tn(vWP.xz * 0.09 + 11.0));
          float st1 = smoothstep(0.82, 0.9, tn(vWP.xz * 2.7 + 5.0)), st2 = smoothstep(0.8, 0.9, tn(vWP.xz * 2.7 + vec2(5.25, 5.3)));
          g = mix(g, vec3(0.4, 0.36, 0.32) * (0.9 + 0.3 * m2), st1 * drift * nearer * 0.6);
          g *= 1.0 - 0.35 * st2 * (1.0 - st1) * drift * nearer;
          diffuseColor.rgb = mix(diffuseColor.rgb, g, 1.0 - bareK);
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))), 0.85 * uNight);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (rillH > 0.0) { vec3 sp = -vViewPosition, sx = dFdx(sp), sy = dFdy(sp);
          vec3 R1 = cross(sy, normal), R2 = cross(normal, sx); float fDet = dot(sx, R1);
          normal = normalize(abs(fDet) * normal - sign(fDet) * (dFdx(rillH) * R1 + dFdy(rillH) * R2)); }`)
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + warmLightGLSL);
    };
    const terrainMesh = new Mesh(terrainGeo, terrainMat); scene.add(terrainMesh);
    const mtnMat = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, map: ground.map });
    // aerial perspective on the far ranges: the air between thins their colour toward the sky's haze with distance
    mtnMat.onBeforeCompile = (sh) => {
      sh.uniforms.uNight = U.night; sh.uniforms.uHaze = { value: scene.fog.color };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vDist;').replace('#include <project_vertex>', '#include <project_vertex>\nvDist = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; uniform vec3 uHaze; varying float vDist;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))), 0.8 * uNight);')
        .replace('#include <fog_fragment>', '#include <fog_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, (1.0 - exp(-max(0.0, vDist - 2500.0) / 7000.0)) * mix(0.75, 0.5, uNight));');
    };
    scene.add(new Mesh(land.mountainGeometry(), mtnMat)); yield;
    const mist = makeMist(scene, U, rng(3321));
    mk('mountains'); yield;

    // ---------------------------------------------------------------- the castle, in the state asked for
    const masonMat = masonryMaterial(mason, U);
    const parts = { scene, camera: ctx.camera, rock, top, ROCK, land, rng, noise2, fbm, masonMat, U, KEY, wallTex: walls, inView };
    const castle = complete ? buildComplete(parts) : buildToday(parts);
    mk('castle'); yield;

    const smoothstep = (a, b, x) => MathUtils.smoothstep(x, a, b);
    // ---------------------------------------------------------------- the trees, far below
    const T = [], later = { trees: [], houses: [] };   // later: what the set views never see, built when exploring starts
    const cherryG = [[0.16, 0.25, 0.08], [0.14, 0.22, 0.07], [0.18, 0.26, 0.09], [0.15, 0.21, 0.08], [0.2, 0.27, 0.1]];
    const poplarG = [[0.2, 0.27, 0.12], [0.18, 0.25, 0.11], [0.22, 0.28, 0.13]];
    const walnutG = [[0.14, 0.2, 0.08], [0.16, 0.22, 0.09]];
    const tint = (g) => { const c = pick(g), m = R(0.85, 1.12); return [c[0] * m, c[1] * m, c[2] * m]; };
    // the orchards (in 1200 fewer: walnut and fruit gardens round the village, fields between)
    const orchK = complete ? 0.45 : 1;
    let rows = 0;
    for (let z = 500; z > -650; z -= R(5.2, 6.4)) {
      if (++rows % 60 === 0) yield;
      for (let x = -360 + R(0, 5); x < 400; x += R(4.8, 6.2)) {
        const o = land.orchardAt(x, z) * orchK; if (o < 0.3 || r() > o) continue;
        const y = land.heightAt(x, z), h = R(4.2, 6.4);
        const seen = inView(x, y + h * 0.6, z, 0.06); if (!seen && (x + z) % 1 > 0.5) continue;
        (seen ? T : later.trees).push({ kind: 'cherryFar', x: x + R(-1.4, 1.4), y: y - 0.2, z: z + R(-1.4, 1.4), h, tint: tint(cherryG) });
      }
    }
    yield;
    for (let k = 0; k < 900; k++) {
      const x = R(280, 900), z = R(-150, -900), y = land.heightAt(x, z), h = R(4, 6);
      if (fbm(noise2(8301, 64), x * 0.006, z * 0.006, 2) < (complete ? 0.6 : 0.52) || !inView(x, y + 3, z, 0.04)) continue;
      T.push({ kind: 'cherryFar', x, y: y - 0.2, z, h, tint: tint(cherryG) });
    }
    const poplarLine = (x0, z0, x1, z1, step) => {
      const n = Math.floor(Math.hypot(x1 - x0, z1 - z0) / step);
      for (let k = 0; k <= n; k++) {
        if (r() < 0.15) continue;
        const x = x0 + (x1 - x0) * k / n + R(-1, 1), z = z0 + (z1 - z0) * k / n + R(-1, 1), y = land.heightAt(x, z), h = R(17, 25);
        (inView(x, y + h * 0.6, z, 0.08) ? T : later.trees).push({ kind: 'poplar', x, y: y - 0.3, z, h, tint: tint(poplarG) });
      }
    };
    poplarLine(-170, -58, -80, -70, 3.2); poplarLine(-300, -150, -210, -330, 4); poplarLine(70, -110, 200, -150, 4.5);
    poplarLine(-120, -260, -40, -300, 5); poplarLine(150, -330, 250, -420, 5);
    const bigTree = (x, z) => { const y = land.heightAt(x, z), h = R(9, 15); (inView(x, y + h * 0.6, z, 0.06) ? T : later.trees).push({ kind: r() < 0.6 ? 'walnut' : 'willow', x, y: y - 0.3, z, h, tint: tint(walnutG) }); };
    for (let k = 0; k < 40; k++) bigTree(R(-320, 320), R(-300, -40));
    // shrubs and tufts rooted in the ruin's joints and ledges (today)
    for (const b of castle.bushes || []) T.push({ kind: 'bush', x: b.x, y: b.y, z: b.z, h: b.h, tint: tint([[0.2, 0.24, 0.1], [0.28, 0.3, 0.14]]) });
    yield;
    // wild shrubs and briars in the scree at the rock's foot
    // (on the dry spur only a few low thorn cushions and dry briars, in the hollows, of varied size and tone)
    const shrubG = [[0.2, 0.26, 0.12], [0.26, 0.3, 0.15], [0.32, 0.33, 0.18]], dryG = [[0.34, 0.3, 0.19], [0.38, 0.32, 0.21], [0.29, 0.27, 0.16], [0.42, 0.36, 0.25]];
    const hollow = noise2(8405, 64);
    for (let k = 0; k < 700; k++) {
      const x = R(ROCK.x0 - 30, ROCK.x0 + ROCK.L + 20), z = R(-655, -585), y = land.heightAt(x, z);
      if (!inView(x, y + 1, z, 0.04)) continue;
      const onSpur = land.spurH(x, z) > y - 2;
      if (onSpur && (fbm(hollow, x * 0.04, z * 0.04, 2) < 0.62 || r() < 0.5)) continue;
      T.push({ kind: 'bush', x, y: y - 0.3, z, h: onSpur ? Math.pow(r(), 1.6) * 1.6 + 0.4 : R(1.2, 3.5), tint: tint(onSpur ? dryG : shrubG) });
    }

    // ---------------------------------------------------------------- the village houses far below. Today: plastered
    // or rubble walls under low roofs of painted sheet; in 1200: flat roofs of beams and rolled earth, mud walls.
    let wallG = new Geo(), roofG = new Geo(), plainG = new Geo(); const lights = [], lamps = [], houses = [];
    const WALLC = ['#c9bfae', '#bfae98', '#d6d0c4', '#a89784', '#b59f86', '#e0dbd0', '#9e8f7e'];
    const ROOFC = ['#8e3a2e', '#a0473a', '#9a3a30', '#4a6e4f', '#3e6a52', '#3f5f80', '#35577a', '#8a8f94', '#7a4a35', '#5d7a8a'];
    const MUD = ['#a89276', '#9c8569', '#b29c7e', '#94806a'];
    const house = (xc, zc, w, D, H, ang, all) => {
      const y = land.heightAt(xc, zc);
      if (land.roadD(xc, zc) < D / 2 + 5) return;
      if (!all && !inView(xc, y + H / 2, zc, 0.06)) { later.houses.push([xc, zc, w, D, H, ang]); return; }
      if (houses.some((h) => Math.hypot(h[0] - xc, h[1] - zc) < (h[2] + w) * 0.6)) return;
      houses.push([xc, zc, w]);
      const Rv = new Vector3(Math.cos(ang), 0, -Math.sin(ang)), Fv = new Vector3(Math.sin(ang), 0, Math.cos(ang)), Uv = new Vector3(0, 1, 0);
      for (const g of [wallG, roofG, plainG]) g.setFrame(new Vector3(xc, y - 1.2, zc), Rv, Uv, Fv);
      const hw = w / 2, hd = D / 2, top = H + 1.2, wuv = (f, x, yy, z) => [((f === 'f' || f === 'b') ? x : z) / 4, yy / 4];
      const sh = (f) => (f === 'f' ? 1 : f === 'b' ? 0.7 : f === 't' ? 1.1 : 0.84);
      const pc = new Color(complete ? pick(MUD) : pick(WALLC)).multiplyScalar(R(0.88, 1.04));
      (complete ? plainG : wallG).box(-hw, hw, 0, top, -hd, hd, 'fblr', wuv, (f) => [pc.r * sh(f), pc.g * sh(f), pc.b * sh(f)]);
      if (complete) {
        // flat roof of earth with a low lip, a dark doorway, sometimes a lit lamp inside
        plainG.box(-hw - 0.3, hw + 0.3, top, top + 0.45, -hd - 0.3, hd + 0.3, 'fblrt', () => [0, 0], (f) => [pc.r * 0.9 * sh(f), pc.g * 0.88 * sh(f), pc.b * 0.85 * sh(f)]);
        const dx = R(-hw * 0.5, hw * 0.5);
        plainG.box(dx - 0.5, dx + 0.5, 1.2, 3.1, hd, hd + 0.05, 'f', () => [0, 0], () => [0.1, 0.08, 0.06]);
        if (r() < 0.35) { const p = plainG.w(dx, 2.2, hd + 0.3); lights.push(p[0], p[1], p[2], r()); }
      } else {
        const rc = new Color(pick(ROOFC)).multiplyScalar(R(0.85, 1.05)), o = R(0.6, 0.9), ridge = top + R(1.0, 1.8);
        roofG.quad([-hw - o, top - 0.25, hd + o], [hw + o, top - 0.25, hd + o], [hw + o, ridge, 0], [-hw - o, ridge, 0], [0, (hd + o) / (ridge - top), 1], [[0, 0], [1, 0], [1, 1], [0, 1]], [rc.r, rc.g, rc.b]);
        roofG.quad([hw + o, top - 0.25, -hd - o], [-hw - o, top - 0.25, -hd - o], [-hw - o, ridge, 0], [hw + o, ridge, 0], [0, (hd + o) / (ridge - top), -1], [[0, 0], [1, 0], [1, 1], [0, 1]], [rc.r * 0.62, rc.g * 0.62, rc.b * 0.62]);
        for (const sx of [-1, 1]) { const xg = sx * hw; plainG.quad(sx > 0 ? [xg, top, hd] : [xg, top, -hd], sx > 0 ? [xg, top, -hd] : [xg, top, hd], [xg, ridge, 0], [xg, ridge, 0], [sx, 0, 0], [[0, 0], [1, 0], [0.5, 0.4], [0.5, 0.4]], [pc.r * 0.78, pc.g * 0.78, pc.b * 0.78]); }
        const nw = Math.max(1, Math.round(w / 3.2));
        for (let i = 0; i < nw; i++) {
          const x = -hw + (i + 0.5) * w / nw;
          plainG.box(x - 0.55, x + 0.55, 2.0, 3.2, hd, hd + 0.06, 'f', () => [0, 0], () => [0.1, 0.11, 0.12]);
          if (r() < 0.55) { const p = plainG.w(x, 2.6, hd + 0.3); lights.push(p[0], p[1], p[2], r()); }
        }
      }
    };
    const cluster = (cx, cz, rad, n) => { for (let k = 0; k < n; k++) { const a = R(0, 6.28), d = Math.sqrt(r()) * rad; house(cx + Math.cos(a) * d, cz + Math.sin(a) * d * 0.7, R(7, 11), R(5.5, 8), R(2.8, 4.2), R(-0.25, 0.25) + 0.05); } };
    // Gazor Khan: today a large village along the road; in 1200 a smaller cluster of flat-roofed houses below the rock
    if (complete) { cluster(30, -250, 60, 16); cluster(-120, -210, 45, 10); cluster(120, -120, 50, 8); cluster(-40, -90, 40, 8); }
    else {
      cluster(30, -300, 50, 12); cluster(95, -235, 55, 16); cluster(-115, -225, 45, 12); cluster(175, -300, 60, 10); cluster(-200, -300, 50, 8);
      cluster(-250, -180, 70, 14); cluster(210, -190, 70, 12); cluster(300, -330, 60, 8);
      cluster(-150, -90, 45, 9); cluster(130, -80, 40, 8); cluster(-20, -110, 50, 8); cluster(60, -20, 50, 6);
    }
    const wallMat = new MeshStandardMaterial({ map: walls.map, normalMap: walls.normalMap, vertexColors: true, roughness: 0.92, metalness: 0 });
    const roofMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.35 });
    const plainMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
    const addHouses = () => { for (const [g, m] of [[wallG, wallMat], [roofG, roofMat], [plainG, plainMat]]) if (g.vc) { const o = new Mesh(g.build(), m); scene.add(o); } };
    addHouses(); yield;
    const spots = Object.values(VIEW).map((v) => v.pos);   // (no crown right in the face where one lands from the set view)
    const clear = (L) => L.filter((t) => !spots.some((p) => Math.hypot(p.x - t.x, p.z - t.z) < 20) && !houses.some((h) => Math.hypot(h[0] - t.x, h[1] - t.z) < h[2] * 0.9 + (t.kind === 'poplar' ? 2 : 4.5))), T2 = clear(T);
    const woods = trees3d();
    const treeInfo = woods.plant(scene, T2, KEY);
    woods.leafMat.roughness = 1; yield;
    if (!complete) {   // street lamps along the road
      for (let x = -300; x < 320; x += R(34, 50)) { const z = -28 + x * 0.12 + 12 * Math.sin(x * 0.01) - 6, y = land.heightAt(x, z); lamps.push(x, y + 7, z, 0); }
    }
    mk('houses+trees'); yield;


    // ---------------------------------------------------------------- the crag's rock left standing under the walls and
    // towers where the crest falls away: ledges and knobs of the same conglomerate, so the castle grows out of the rock
    let ledgeMat = null;
    if (castle.skirt && castle.skirt.idx.length) {
      // the skirts under walls and towers: the rock's own material, coloured like the slab's face (mauve-brown and grey,
      // pale on the bed noses, dark streaks), so they read as one with the cliff
      const S = castle.skirt, g = new BufferGeometry(), np = S.p.length / 3, C = new Float32Array(np * 3), UV = new Float32Array(np * 2), SH = new Float32Array(np).fill(1);
      const kn = noise2(8421, 64), cc = new Color();
      for (let i = 0; i < np; i++) {
        const x = S.p[i * 3], y = S.p[i * 3 + 1], z = S.p[i * 3 + 2];
        cc.copy(palette.mauve).lerp(palette.brown, smoothstep(0.45, 0.7, fbm(kn, x * 0.03, y * 0.03 + z * 0.02, 3)) * 0.6)
          .lerp(palette.pale, smoothstep(0.55, 0.75, fbm(kn, x * 0.09 + 7, y * 0.09, 2)) * 0.35)
          .lerp(palette.stain, smoothstep(0.6, 0.75, fbm(kn, x * 0.25 + 3, y * 0.02, 2)) * 0.35);
        C[i * 3] = cc.r; C[i * 3 + 1] = cc.g; C[i * 3 + 2] = cc.b;
        UV[i * 2] = (x + z * 0.3) / 14; UV[i * 2 + 1] = y / 14;
      }
      g.setAttribute('position', new Float32BufferAttribute(S.p, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3));
      g.setAttribute('uv', new Float32BufferAttribute(UV, 2)); g.setAttribute('aSh', new Float32BufferAttribute(SH, 1));
      g.setIndex(S.idx); g.computeVertexNormals();
      const m = new Mesh(g, rockMat); scene.add(m); (castle.casters ||= []).push(m); castle.skirtMesh = m;
    }
    if (castle.blobs && castle.blobs.length) {
      // broken, faceted blocks of the conglomerate, taller than wide, their faces the planes of old fractures
      const g = new IcosahedronGeometry(1, 1), p = g.attributes.position, bn = noise2(8411, 32);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const k = 0.75 + 0.5 * fbm(bn, Math.round(x * 3) * 0.7 + 3, Math.round(y * 3) * 0.7 + Math.round(z * 3) * 0.5, 2);
        p.setXYZ(i, x * k, Math.min(y * k * 1.4, 0.8), z * k);
      }
      g.computeVertexNormals();
      ledgeMat = new MeshStandardMaterial({ color: 0xc09a84, roughness: 0.96, map: rockTex.map, normalMap: rockTex.normalMap, roughnessMap: rockTex.roughnessMap, flatShading: true });
      nightGrey(ledgeMat, 0.6);
      const B = castle.blobs, inst = new InstancedMesh(g, ledgeMat, B.length), o = new Object3D(), cc = new Color();
      B.forEach(([x, y, z, s], i) => {
        o.position.set(x, y - s * 0.25, z); o.scale.set(s * R(1.2, 1.7), s * R(0.7, 1.0), s * R(1.1, 1.6)); o.rotation.set(R(-0.15, 0.15), R(0, 6.28), R(-0.15, 0.15)); o.updateMatrix();
        inst.setMatrixAt(i, o.matrix); inst.setColorAt(i, cc.setRGB(1, R(0.9, 1.0), R(0.88, 1.0)).multiplyScalar(R(0.78, 1.08)));
      });
      scene.add(inst);
    }

    // ---------------------------------------------------------------- stones fallen from the rock at its foot
    const stoneMat = new MeshStandardMaterial({ color: 0x8f7a70, roughness: 0.95, map: rockTex.map, normalMap: rockTex.normalMap });
    nightGrey(stoneMat, 0.9);
    {
      const g = new IcosahedronGeometry(1, 2), p = g.attributes.position, sn = noise2(8401, 32);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.75 + sn(x * 2 + 5, y * 2 + z) * 0.5; p.setXYZ(i, x * k, y * k * 0.7, z * k); }
      g.computeVertexNormals();
      const N = 600, inst = new InstancedMesh(g, stoneMat, N), o = new Object3D(), cc = new Color(); let n = 0;
      for (let k = 0; k < N; k++) {
        const x = R(ROCK.x0 - 40, ROCK.x0 + ROCK.L), z = R(-560, -630), s = R(1.2, 5), y = land.heightAt(x, z);
        if (!inView(x, y, z, 0.05) || land.spurH(x, z) > y - 3) continue;
        o.position.set(x, y - s * 0.25, z); o.scale.set(s * R(0.8, 1.3), s * R(0.6, 1.1), s * R(0.8, 1.3)); o.rotation.set(R(-0.3, 0.3), R(0, 6), R(-0.3, 0.3)); o.updateMatrix();
        inst.setMatrixAt(n, o.matrix); inst.setColorAt(n++, cc.setScalar(R(0.75, 1.15)));
      }
      inst.count = n; scene.add(inst);
    }
    // the spur's ground: ledges of the conglomerate breaking through in bands across the slope (the beds' edges, long
    // along the contour, low, mostly buried), and loose angular stones in drifts below them (stan_image020, c10)
    {
      const g = new IcosahedronGeometry(1, 0), p = g.attributes.position, sn = noise2(8403, 32);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.8 + sn(x * 1.7 + 3, y * 1.7 + z) * 0.4; p.setXYZ(i, x * k, y * k * 0.6, z * k); }
      g.computeVertexNormals();
      const N = 2600, inst = new InstancedMesh(g, stoneMat, N), o = new Object3D(), cc = new Color(); let n = 0;
      const gr = noise2(8402, 64), band = (t, d) => Math.sin((t + d * 0.35) * 0.11 + fbm(gr, t * 0.02, d * 0.02, 2) * 4);
      // the ledges: rows of long low slabs, a few metres wide, end to end along a bed with gaps
      for (let k = 0; k < 900 && n < 360; k++) {
        const t = Math.pow(r(), 1.2) * 330, d = R(-70, 70), x = 20 + 0.69 * t - 0.72 * d, z = -668 + 0.72 * t + 0.69 * d;
        const y = land.heightAt(x, z); if (land.spurH(x, z) < y - 0.5 || (complete && x < 31 && z < -652) || band(t, d) < 0.82 || !inView(x, y, z, 0.05)) continue;
        const s = R(1.0, 2.4);
        o.position.set(x, top.y(x, z) - s * 0.45, z); o.scale.set(s * R(1.8, 3.6), s * R(0.9, 1.3), s * R(1.0, 1.5));
        o.rotation.set(R(-0.12, 0.12), Math.atan2(0.69, 0.72) + Math.PI / 2 + R(-0.35, 0.35), R(-0.25, 0.1)); o.updateMatrix();
        inst.setMatrixAt(n, o.matrix); inst.setColorAt(n++, cc.setRGB(1.06, 1.02, 1.0).multiplyScalar(R(0.8, 1.05)));
      }
      // loose stones: many small, a few large, in drifts below the ledges, more where the ground is steep and bare
      const dn = noise2(8404, 64);
      for (let k = 0; k < 9000 && n < N; k++) {
        const t = Math.pow(r(), 1.5) * 300, d = R(-75, 75), x = 20 + 0.69 * t - 0.72 * d, z = -668 + 0.72 * t + 0.69 * d;
        const y = land.heightAt(x, z); if (land.spurH(x, z) < y - 0.5 || (complete && x < 31 && z < -652) || fbm(dn, x * 0.05, z * 0.05, 2) + 0.25 * band(t, d) < 0.55 || !inView(x, y, z, 0.03)) continue;
        const s = Math.pow(r(), 2.2) * 0.9 + 0.12;
        o.position.set(x, top.y(x, z) - s * 0.15, z); o.scale.set(s * R(0.8, 1.5), s * R(0.5, 1.0), s * R(0.7, 1.3)); o.rotation.set(R(-0.4, 0.4), R(0, 6.28), R(-0.4, 0.4)); o.updateMatrix();
        inst.setMatrixAt(n, o.matrix); inst.setColorAt(n++, r() < 0.5 ? cc.setRGB(1.1, 1.06, 1.04).multiplyScalar(R(0.7, 1.15)) : cc.setRGB(1.2, 0.98, 0.86).multiplyScalar(R(0.75, 1.1)));
      }
      inst.count = n; scene.add(inst);
    }

    // ---------------------------------------------------------------- cast shadows: the walls, towers, scaffolds and the
    // crag's own knobs on the rock, the slope and each other; drawn once from the sun (by night the moon, same side)
    const shadow = staticShadow(4096);
    shadow.draw(renderer, scene, [rockMesh, ...(castle.casters || [])], KEY, [[-215, 120, -712], [60, 236, -560]]);
    shadow.patch(rockMat, 0.35); shadow.patch(terrainMat, 0.3); shadow.patch(masonMat, 0.12);
    if (castle.plainMat) shadow.patch(castle.plainMat, 0.05);

    // ---------------------------------------------------------------- night: lamp points, window glows, torches
    const glowTex = glowSprite();
    const pxU = { value: 1 };
    const pointMat = (size, col, gain, flicker) => new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false,
      uniforms: { uTex: { value: glowTex }, uNight: U.night, uPx: pxU, uCol: { value: new Color(col) }, uTime: U.time },
      vertexShader: `attribute float aSeed; uniform float uPx, uTime; varying float vA;
        void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
          vA = 0.6 + 0.4 * fract(aSeed * 17.31);
          ${flicker ? 'vA *= 0.78 + 0.12 * sin(uTime * (8.0 + aSeed * 7.0) + aSeed * 40.0) + 0.1 * sin(uTime * 19.0 + aSeed * 13.0);' : ''}
          gl_PointSize = max(${(size * 0.35).toFixed(2)} * uPx, uPx * 900.0 / -mv.z * ${size.toFixed(2)}); }`,
      fragmentShader: `uniform sampler2D uTex; uniform float uNight; uniform vec3 uCol; varying float vA;
        void main(){ vec4 t = texture2D(uTex, gl_PointCoord); float d = length(gl_PointCoord - 0.5) * 2.0;
          float core = exp(-d * d * 60.0);
          vec3 c = uCol * t.a * vA * ${gain.toFixed(2)} + vec3(1.0, 0.92, 0.8) * core * 0.9 * vA;
          gl_FragColor = vec4(c * uNight, 1.0); }`,
    });
    const pts = (arr, mat) => {
      if (!arr.length) return null;
      const g = new BufferGeometry(), p = [], s = [];
      for (let i = 0; i < arr.length; i += 4) { p.push(arr[i], arr[i + 1], arr[i + 2]); s.push(arr[i + 3]); }
      g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('aSeed', new Float32BufferAttribute(s, 1));
      const m = new Points(g, mat); m.frustumCulled = false; m.renderOrder = 3; scene.add(m); return m;
    };
    pts(lights, pointMat(3, '#ffb066', 0.9, complete));
    pts(lamps, pointMat(3.4, '#ffa04a', 0.9, false));
    pts(castle.torches || [], pointMat(4.2, '#ff9a40', 1.4, true));
    pts(castle.lamps || [], pointMat(3.4, '#ffc890', 1.25, !!castle.lampsFlicker));
    // the strongest lights near the castle light its stone (the masonry material's own warm lights)
    {
      const L = castle.stoneLights || [];
      for (let i = 0; i < Math.min(MAXLIGHTS, L.length); i++) U.lights.value[i].set(...L[i]);
    }

    let mwFound = 0;
    // the Milky Way: turn the engine's band (a new vector, the shared one untouched) to arch up from the right across
    // the sky over the castle, its bright core low on the right, as it stands over the Alamut valley on summer nights
    {
      const f = VIEW.wide.look.clone().sub(VIEW.wide.pos).setY(0).normalize(), rgt = new Vector3(-f.z, 0, f.x);
      // (the frame shows only about 0-19 degrees above the horizon, and the band fades near the horizon: it crosses the
      // upper sky steeply, from the right over the castle to the top edge left of the middle)
      const dirAt = (yaw, el) => f.clone().multiplyScalar(Math.cos(yaw)).addScaledVector(rgt, Math.sin(yaw)).multiplyScalar(Math.cos(el)).add(new Vector3(0, Math.sin(el), 0)).normalize();
      const A = dirAt(-0.3, 0.55), B = dirAt(0.45, 0.16);
      const n = new Vector3().crossVectors(A, B).normalize(), core = dirAt(0.3, 0.26).projectOnPlane(n).normalize();
      scene.traverse((o) => { const u = o.material && o.material.uniforms; if (u && u.n && u.c && u.night && !u.uTex) { u.n.value = n; u.c.value = core; mwFound++; } });
    }
    const camPos = VIEW.wide.pos.clone(), camLook = VIEW.wide.look.clone();
    if (/[?&]debug=1/.test(location.search)) {
      window.__alamut = { mwFound, era, buildMs: Math.round(performance.now() - t0), MK, trees: T2.length, treeInfo, houses: houses.length, tris: () => renderer.info.render.triangles,
        crest: Array.from({ length: 41 }, (_, i) => { const c = rock.crest(i / 40 * ROCK.L); return [i / 40, Math.round(c.x), Math.round(c.y), Math.round(c.z)]; }), top };
    }

    // ---------------------------------------------------------------- explore mode: on foot over the crag, the courts, the
    // rooms and the path down the spur, or flying over the valley. The first time, the houses and trees outside the set
    // views are added too.
    let grown = false, awayK = false;
    const grow = () => {
      if (grown) return; grown = true;
      scene.add(new Mesh(land.southGeometry(), terrainMat));
      for (const x of [-2720, 2720]) {   // the plain between the land's edge and the ring of ranges
        const g = new PlaneGeometry(420, 3400, 4, 20).rotateX(-Math.PI / 2), n = g.attributes.position.count; g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => [0.24, 0.17, 0.12][i % 3]), 3));
        const m = new Mesh(g, mtnMat); m.position.set(x, 38, -700); scene.add(m);
      }
      wallG = new Geo(); roofG = new Geo(); plainG = new Geo();
      const n0 = houses.length; for (const h of later.houses) house(...h, true);
      if (houses.length > n0) addHouses();
      woods.plant(scene, clear(later.trees), KEY);
    };
    const explore = {
      // (the crest and its shoulders, the ridge the path climbs, 330 m down to the east, and its south flank, where the
      // set views' cameras hang in the air: you land under them and climb to the path)
      bounds: [[-215, -692], [40, -692], [66, -657], [69, -632], [255, -437], [237, -420], [170, -452], [56, -452], [14, -505], [6, -570], [14, -640], [-215, -640]], cell: 0.15,
      ground: () => { grow(); return [rockMesh, terrainMesh, castle.skirtMesh, castle.courts, castle.rooms && castle.rooms.walkMesh]; },
      solids: () => castle.solids || castle.casters.filter((m) => m !== castle.skirtMesh),
      posts: castle.posts || [], eye: 1.62, step: 0.55, head: 1.95, radius: 0.3, fly: { maxY: 420, up: 26 },
    };
    const tmpC = new Color(), drawnFrom = VIEW.wide.pos.clone(); let fill = 0;
    rockMesh.onBeforeRender = (rd, sc, cam) => { if (cam.isPerspectiveCamera) drawnFrom.setFromMatrixPosition(cam.matrixWorld); };   // where the eye really is (explore moves it after update)
    rockMesh.frustumCulled = false;
    // (debug only: ?cam=x,y,z,lx,ly,lz looks from elsewhere, to inspect the stone close up)
    const dbgCam = /[?&]debug=1/.test(location.search) && (location.search.match(/[?&]cam=([-\d.,]+)/) || [])[1]?.split(',').map(Number);
    return {
      explore,
      camera: { pos: camPos, look: camLook, fov: FOV },
      sky: { ndc: SUN_NDC },
      flock: { yMin: 200, yMax: 245, zMin: -560, zMax: -470 },
      update(t, dt, camera) {
        const v = camera.aspect < 0.8 ? VIEW.tall : VIEW.wide;
        camPos.copy(v.pos); camLook.copy(v.look);
        if (dbgCam) { camPos.set(dbgCam[0], dbgCam[1], dbgCam[2]); camLook.set(dbgCam[3], dbgCam[4], dbgCam[5]); }
        woods.uniforms.uTime.value = t; U.time.value = t;
        { const f = camLook.clone().sub(camPos).setY(0).normalize(), rg = new Vector3(-f.z, 0, f.x);
          for (const c of clouds) {
            const u = ((c.userData.ph + t * c.userData.v * 0.0006) % 1) * 2 - 1, yaw = u * 0.75, el = c.userData.el;
            c.position.copy(camPos).addScaledVector(f, 2600 * Math.cos(yaw)).addScaledVector(rg, 2600 * Math.sin(yaw)).add(new Vector3(0, 2600 * Math.tan(el), 0));
          } }
        pxU.value = renderer.domElement.height / 900;
        // near things only matter when walking: the set view keeps its deep, precise depth range
        const away = !!dbgCam || drawnFrom.distanceTo(v.pos) > 3; if (away !== awayK) { awayK = away; camera.near = away ? 0.2 : 2; camera.updateProjectionMatrix(); }
        // on foot in the shade of the walls the eye opens up: more of the sky's light
        fill += ((away && drawnFrom.y - top.y(drawnFrom.x, drawnFrom.z) < 14 ? 1 : 0) - fill) * Math.min(1, (dt || 0) * 1.5);
        mist.update(t, camera);
        castle.folk.update(t, dt, { position: drawnFrom, isCamera: true });
        if (castle.update) castle.update(t, dt);
      },
      applyColors(col, night) {
        const { hemi, back, key } = ctx.lights;
        hemi.intensity = MathUtils.lerp(0.62, 0.48, night) * (1 + fill * MathUtils.lerp(1.9, 0.9, night));
        key.position.copy(KEY).multiplyScalar(500); key.intensity = MathUtils.lerp(3.8, 2.3, night); key.color.set(0xfff0dc).lerp(tmpC.set(0xa9bde2), night);
        back.intensity = MathUtils.lerp(0.35, 0.04, night);
        U.night.value = night;
        rockMat.color.setRGB(0.9, 0.84, 0.8).lerp(tmpC.setRGB(0.82, 0.86, 0.98), night);
        terrainMat.color.setScalar(1).lerp(tmpC.setRGB(0.34, 0.37, 0.46), night);
        const d = MathUtils.lerp(1, 0.4, night);
        wallMat.color.setScalar(d); plainMat.color.setScalar(d); if (ledgeMat) ledgeMat.color.set(0xc09a84).lerp(tmpC.setRGB(0.36, 0.35, 0.4), night); roofMat.color.setScalar(d); stoneMat.color.set(0x8f7a70).multiplyScalar(d);
        masonMat.color.setRGB(1, 1, 1).lerp(tmpC.setRGB(0.62, 0.66, 0.76), night);
        woods.leafMat.color.setScalar(1).lerp(tmpC.setRGB(0.2, 0.17, 0.4), night); woods.woodMat.color.setScalar(MathUtils.lerp(1, 0.4, night));
        mtnMat.color.setRGB(0.95, 0.97, 1.02).multiplyScalar(MathUtils.lerp(1, 0.35, night));
        mist.applyColors(night); castle.folk.applyColors(col, night);
        if (castle.plainMat) castle.plainMat.color.setScalar(MathUtils.lerp(1, 0.45, night));
        if (castle.applyColors) castle.applyColors(night);
      },
    };
  },
};
