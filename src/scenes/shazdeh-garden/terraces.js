// The terraces of Shazdeh Garden (r01, r02, r10, r20, r46): from the forecourt inside the gate up to the upper pool,
// twelve cross walls of river cobbles in lime mortar, each ~1.3 m high under a pale stone coping, with the central
// channel's cascade in the middle and a flight of steps either side; on each terrace the channel in its raised stone
// rims, pale paved walks beside it, flower beds edged with low clipped hedges, outer walks, and the dusty ground of the
// groves under the trees. The lower big pool with its coping and a row of terracotta pots; the upper pool's terrace.
// World frame: see layout.js.
import {
  BoxGeometry, PlaneGeometry, LatheGeometry, Mesh, InstancedMesh, MeshStandardMaterial, Object3D, Color, Vector2,
  Float32BufferAttribute, DoubleSide, Group,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { pavingTextures, PAVE_M, cobbleTextures, COB_M, stoneTextures, STONE_M, soilTexture, SOIL_M, flowerTexture } from './tex.js';
import { WALLS, WALL_H, TOP, X, BASIN, BIG, UP, PAV } from './layout.js';

const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, za - zb); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };
const flat = (xa, xb, za, zb, y) => { const g = new PlaneGeometry(xb - xa, za - zb); g.rotateX(-Math.PI / 2); g.translate((xa + xb) / 2, y, (za + zb) / 2); return g.toNonIndexed(); };
// world-planar UVs: tops by x,z; faces along x by x,y; faces along z by z,y (all in metres / size)
function worldUV(g, size) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ny = Math.abs(n.getY(i)), nx = Math.abs(n.getX(i));
    let u, v;
    if (ny > 0.7) { u = p.getX(i); v = p.getZ(i); } else if (nx > 0.7) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv[i * 2] = u / size; uv[i * 2 + 1] = v / size;
  }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}
const mirror = (fn) => [fn(1), fn(-1)];
const span = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);

// Night: the cascades are lit from their basins (warm white, r25, r26), the steps from low lamps; the light falls on the
// walls round each cascade and on the ground near the axis. Injected as emissive from world position.
export function nightGlow(mat, U, key, strength = 1, kind = 'ground') {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = U.uLamp; sh.uniforms.uLampCol = U.uLampCol; sh.uniforms.uWalls = U.uWalls;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPg;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPg = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWPg; uniform float uLamp; uniform vec3 uLampCol; uniform float uWalls[12];`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if (uLamp > 0.001) {
        float g = 0.0;
        for (int i = 0; i < 12; i++) {
          float dz = vWPg.z - uWalls[i];                 // in front of wall i (its basin) is dz > 0
          float yb = float(i) * ${WALL_H.toFixed(2)};
          float near = exp(-abs(dz - 1.2) * ${kind === 'wall' ? '0.9' : '0.55'}) * step(-0.8, dz);
          float axis = exp(-pow(abs(vWPg.x) / 3.2, 1.6));
          float stairs = exp(-pow((abs(vWPg.x) - 8.45) / 1.6, 2.0)) * 0.45;
          float up = ${kind === 'wall' ? 'clamp(1.0 - (vWPg.y - yb) / 1.6, 0.25, 1.0)' : '1.0'};
          g += near * (axis + stairs) * up;
        }
        totalEmissiveRadiance += uLamp * uLampCol * diffuseColor.rgb * g * ${strength.toFixed(2)};
      }`);
  };
  mat.customProgramCacheKey = () => 'shz-glow-' + key;
}

export function terraces(U) {
  const group = new Group(), r = rng(311), R = (a, b) => a + r() * (b - a);
  const tops = [0, ...WALLS.map((_, i) => (i + 1) * WALL_H)];        // the level of each terrace (bay)
  const bayZ = (k) => [k === 0 ? 0 : WALLS[k - 1], k < WALLS.length ? WALLS[k] : PAV.z - 30];

  // ------------------------------------------------------------------ materials
  const pv = pavingTextures(77);
  const paveMat = new MeshStandardMaterial({ map: pv.map, roughnessMap: pv.roughnessMap, normalMap: pv.normalMap, roughness: 1, metalness: 0, color: 0xf2e9da, normalScale: new Vector2(0.5, 0.5) });
  nightGlow(paveMat, U, 'pave', 0.9);
  const cb = cobbleTextures();
  const cobMat = new MeshStandardMaterial({ map: cb.map, roughnessMap: cb.roughnessMap, normalMap: cb.normalMap, roughness: 1, metalness: 0, normalScale: new Vector2(1.1, 1.1) });
  nightGlow(cobMat, U, 'cob', 1.4, 'wall');
  const st = stoneTextures(512);
  const copeMat = new MeshStandardMaterial({ map: st.map, normalMap: st.normalMap, color: 0xe9e0d0, roughness: 0.8, metalness: 0 });
  nightGlow(copeMat, U, 'cope', 1.0, 'wall');
  const soilMat = new MeshStandardMaterial({ map: soilTexture(), roughness: 0.97, metalness: 0, color: 0xe6dccb });
  nightGlow(soilMat, U, 'soil', 0.5);
  const bedMat = new MeshStandardMaterial({ map: soilMat.map, roughness: 0.95, metalness: 0, color: 0x9a8a72 });
  nightGlow(bedMat, U, 'bed', 0.5);

  // ------------------------------------------------------------------ the ground of each terrace
  const pave = [], soil = [], beds = [], cope = [], cob = [];
  for (let k = 0; k <= WALLS.length; k++) {
    const y = tops[k], [zf, zb] = bayZ(k);
    // where the terrace above has its stair wells (the steps are cut back into this terrace from its front wall)
    const wellF = k > 0 ? zf - 2.24 : zf;
    if (k === 1 || k === WALLS.length) {
      // the pool terraces: paved out to the outer walks
      for (const s of [1, -1]) {
        pave.push(flat(...span(s, X.rim, X.stair0), zf, zb, y));
        pave.push(flat(...span(s, X.stair0, X.stair1), wellF, zb, y));
        pave.push(flat(...span(s, X.stair1, X.walk2), zf, zb, y));
      }
      // across the axis outside the pool and the channel
      const P = k === 1 ? BIG : UP;
      pave.push(flat(-X.rim, X.rim, zf, P.z0 + 0.5, y), flat(-X.rim, X.rim, P.z1 - 0.5, k === 1 ? zb + BASIN.len : zb, y));
    } else {
      for (const s of [1, -1]) {
        pave.push(flat(...span(s, X.rim, X.walk), zf, zb, y));
        beds.push(flat(...span(s, X.walk, X.bed), zf - 0.6, zb + 0.6, y + 0.04));
        pave.push(flat(...span(s, X.walk, X.bed), zf, zf - 0.6, y), flat(...span(s, X.walk, X.bed), zb + 0.6, zb, y));
        pave.push(flat(...span(s, X.bed, X.stair0), zf, zb, y));
        pave.push(flat(...span(s, X.stair0, X.stair1), wellF, zb, y));
        pave.push(flat(...span(s, X.stair1, X.walk2), zf, zb, y));
      }
    }
    for (const s of [1, -1]) soil.push(flat(...span(s, X.walk2, X.edge), zf, zb, y - 0.03));
    // the channel's raised rims (the basin at the foot of the next wall up has its own wider kerb)
    const basinZ = k < WALLS.length ? zb + BASIN.len : zb;
    const runs = k === 1 ? [[zf, BIG.z0 + 0.45], [BIG.z1 - 0.45, basinZ]] : k === WALLS.length ? [[zf, UP.z0 + 0.45]] : k === 0 ? [[-4, basinZ]] : [[zf, basinZ]];
    for (const [a, b] of runs) for (const s of [1, -1]) cope.push(box(...span(s, X.water, X.rim), y - 0.5, y + 0.16, a, b));
    if (k === 0) cope.push(box(-X.rim, X.rim, -0.5, 0.16, -3.6, -4));
    if (k < WALLS.length) {
      // the basin: a kerb round three sides
      const z0 = zb + BASIN.len, z1 = zb;
      for (const s of [1, -1]) cope.push(box(...span(s, BASIN.hw, BASIN.hw + 0.42), y - 0.5, y + 0.2, z0 + 0.42, z1));
      for (const s of [1, -1]) cope.push(box(...span(s, X.water, BASIN.hw + 0.42), y - 0.5, y + 0.2, z0 + 0.42, z0));
    }
  }
  // the pools' copings
  for (const [P, y] of [[BIG, tops[1]], [UP, TOP]]) {
    const c = 0.5;
    cope.push(box(-P.hw - c, -P.hw, y - 0.6, y + 0.22, P.z0 + c, P.z1 - c), box(P.hw, P.hw + c, y - 0.6, y + 0.22, P.z0 + c, P.z1 - c));
    cope.push(box(-P.hw, -X.water, y - 0.6, y + 0.22, P.z0 + c, P.z0), box(X.water, P.hw, y - 0.6, y + 0.22, P.z0 + c, P.z0));
    cope.push(box(-P.hw, -X.water, y - 0.6, y + 0.22, P.z1, P.z1 - c), box(X.water, P.hw, y - 0.6, y + 0.22, P.z1, P.z1 - c));
    // paving round the pool between the coping and the walks
    for (const s of [1, -1]) pave.push(flat(...span(s, P.hw + c, X.rim), P.z0 + c, P.z1 - c, y + 0.0));
  }

  // ------------------------------------------------------------------ the walls, their copings and the steps
  const steps = [];
  WALLS.forEach((z, i) => {
    const y0 = tops[i], y1 = tops[i + 1];
    const segs = [[X.rim, X.stair0], [X.stair1, X.edge]];
    for (const s of [1, -1]) for (const [a, b] of segs) {
      cob.push(box(...span(s, a, b), y0 - 0.3, y1, z, z - 0.6));
      cope.push(box(...span(s, a - 0.04, b + 0.04), y1, y1 + 0.09, z + 0.07, z - 0.55));
    }
    // the cascade's chute: smooth stone behind the falling water, and the lip
    cope.push(box(-X.rim, X.rim, y0 - 0.3, y1 - 0.02, z, z - 0.6));
    for (const s of [1, -1]) cope.push(box(...span(s, X.water, X.rim + 0.04), y1 - 0.02, y1 + 0.18, z + 0.1, z - 0.6));
    // the steps, cut back into the terrace above, and their side walls
    const n = 7, rise = WALL_H / n, run = 0.32;
    for (const s of [1, -1]) {
      for (let j = 0; j < n; j++) steps.push(box(...span(s, X.stair0, X.stair1), y0 - 0.05, y0 + (j + 1) * rise, z - j * run, z - n * run));
      cob.push(box(...span(s, X.stair0 - 0.3, X.stair0), y0, y1 + 0.02, z, z - n * run), box(...span(s, X.stair1, X.stair1 + 0.3), y0, y1 + 0.02, z, z - n * run));
      cope.push(box(...span(s, X.stair0 - 0.34, X.stair0 + 0.02), y1, y1 + 0.09, z + 0.04, z - n * run - 0.04), box(...span(s, X.stair1 - 0.02, X.stair1 + 0.34), y1, y1 + 0.09, z + 0.04, z - n * run - 0.04));
    }
  });

  const mk = (list, mat, size, shadow = true) => {
    const m = new Mesh(mergeGeometries(list.map((g) => worldUV(g, size))), mat);
    m.receiveShadow = true; m.castShadow = shadow; group.add(m); return m;
  };
  mk(pave, paveMat, PAVE_M, false);
  mk(soil, soilMat, SOIL_M, false);
  mk(beds, bedMat, SOIL_M, false);
  mk(cob, cobMat, COB_M);
  mk(cope, copeMat, STONE_M);
  mk(steps, copeMat, STONE_M);

  // ------------------------------------------------------------------ hedges round the beds, flowers in them
  const hedgeMat = new MeshStandardMaterial({ color: 0x4d6a2e, roughness: 0.95, metalness: 0, map: soilMat.map });
  hedgeMat.onBeforeCompile = (sh) => {
    // a clipped box hedge: leafy speckle from the world position, darker low down and inside
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPh;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPh = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPh;\nfloat hh(vec3 p){ return fract(sin(dot(floor(p), vec3(12.9898, 78.233, 37.719))) * 43758.5453); }')
      .replace('#include <map_fragment>', `
        vec3 q = vWPh * 22.0; float a = hh(q), b = hh(q * 0.37 + 3.1);
        float leafy = 0.62 + 0.5 * a * b + 0.15 * hh(vWPh * 5.0);
        diffuseColor.rgb *= leafy * mix(0.75, 1.1, smoothstep(0.0, 0.5, fract(vWPh.y / ${WALL_H.toFixed(2)}) * 1.0));`);
  };
  const hedges = [];
  for (let k = 2; k < WALLS.length; k++) {
    const y = tops[k], [zf, zb] = bayZ(k);
    for (const s of [1, -1]) {
      hedges.push(box(...span(s, X.walk, X.walk + 0.42), y, y + R(0.42, 0.55), zf - 0.6, zb + 0.6));
      hedges.push(box(...span(s, X.bed - 0.42, X.bed), y, y + R(0.42, 0.55), zf - 0.6, zb + 0.6));
    }
  }
  const hedge = new Mesh(mergeGeometries(hedges), hedgeMat); hedge.castShadow = hedge.receiveShadow = true; group.add(hedge);

  // flowers: crossed cards, four kinds (red geraniums, masses of white, marigolds, petunias), in drifts per bed
  const flowerMat = new MeshStandardMaterial({ map: flowerTexture(), alphaTest: 0.5, side: DoubleSide, roughness: 0.9, metalness: 0 });
  nightGlow(flowerMat, U, 'flower', 0.8);
  const fl = [];
  for (let k = 0; k < WALLS.length; k++) {
    if (k === 1) continue;
    const y = tops[k], [zf, zb] = bayZ(k), kind = [1, 0, 1, 2, 1, 3, 0, 1, 2, 1, 0, 3][k];
    for (const s of [1, -1]) {
      const x0 = X.walk + 0.5, x1 = X.bed - 0.5;
      for (let z = zf - 1.0; z > zb + 1.0; z -= R(0.45, 0.7)) for (let x = x0; x < x1; x += R(0.45, 0.7)) {
        fl.push({ x: s * (x + R(-0.1, 0.1)), y: y + 0.02, z: z + R(-0.1, 0.1), s: R(0.5, 0.75), kind: r() < 0.85 ? kind : Math.floor(r() * 4) });
      }
    }
  }
  // pots along the big pool's coping (front and sides) and at the heads of the steps, with geraniums
  const pots = [];
  {
    const y = tops[1] + 0.22;
    for (let x = -BIG.hw - 0.25; x <= BIG.hw + 0.26; x += 1.6) if (Math.abs(x) > 1.6) { pots.push([x, y, BIG.z0 + 0.25]); pots.push([x, y, BIG.z1 - 0.25]); }
    for (let z = BIG.z0 - 3.2; z > BIG.z1 + 1.5; z -= 3.2) { pots.push([-BIG.hw - 0.25, y, z]); pots.push([BIG.hw + 0.25, y, z]); }
    for (let i = 1; i < WALLS.length; i++) for (const s of [1, -1]) { pots.push([s * (X.stair0 - 0.17), tops[i + 1] + 0.09, WALLS[i] - 0.25]); pots.push([s * (X.stair1 + 0.17), tops[i + 1] + 0.09, WALLS[i] - 0.25]); }
  }
  const potG = new LatheGeometry([[0, 0], [0.17, 0], [0.2, 0.05], [0.24, 0.36], [0.27, 0.38], [0.27, 0.43], [0.23, 0.43], [0.2, 0.4]].map(([a, b]) => new Vector2(a, b)), 12);
  const potMat = new MeshStandardMaterial({ color: 0xb4623c, roughness: 0.85, metalness: 0 });
  nightGlow(potMat, U, 'pot', 0.9);
  const potMesh = new InstancedMesh(potG, potMat, pots.length), o = new Object3D(), col = new Color();
  pots.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.rotation.set(0, r() * 6, 0); o.scale.setScalar(R(0.62, 0.72)); o.updateMatrix(); potMesh.setMatrixAt(i, o.matrix); potMesh.setColorAt(i, col.setHSL(0.05, 0.5, R(0.35, 0.45))); });
  potMesh.castShadow = potMesh.receiveShadow = true; group.add(potMesh);
  for (const [x, y, z] of pots) fl.push({ x, y: y + 0.24, z, s: R(0.36, 0.46), kind: 0 });

  // the flower cards: a cell of the 2 x 2 sheet each, two crossed quads
  const card = (() => {
    const g1 = new PlaneGeometry(1, 0.7); g1.translate(0, 0.35, 0);
    const g2 = g1.clone(); g2.rotateY(Math.PI / 2);
    return mergeGeometries([g1, g2]);
  })();
  for (let c = 0; c < 4; c++) {
    const L = fl.filter((f) => f.kind === c); if (!L.length) continue;
    // the canvas's y runs down: cell row 0 is the top half (v 0.5..1)
    const g = card.clone(), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (c % 2) * 0.5 + uv.getX(i) * 0.5, (c < 2 ? 0.5 : 0) + uv.getY(i) * 0.5);
    const m = new InstancedMesh(g, flowerMat, L.length);
    L.forEach((f, i) => { o.position.set(f.x, f.y, f.z); o.rotation.set(0, r() * 3, 0); o.scale.setScalar(f.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.setScalar(R(0.8, 1.05))); });
    m.receiveShadow = true; group.add(m);
  }
  return { group, tops };
}
