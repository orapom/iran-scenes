// The water of Shazdeh Garden (r01, r02, r07, r20, r25): the channel running down the axis from terrace to terrace in
// its stone rims, the basin at the foot of each cascade with its single jet, the lower big pool with its row of five
// tall jets and the upper pool before the pavilion, the cascades themselves (a sheet of water over each wall's lip,
// streaked and frothing white where it lands), all moving.
// The still water reflects what stands round it in this view: the walls of trees either side of the axis (dark green),
// the sky between them and the pale pavilion ahead; worked out in the shader by tracing the reflected ray to those
// (cheaper than a mirror render, and it reads the same from the gate). Teal-green body colour from the photos.
import {
  BufferGeometry, Float32BufferAttribute, Mesh, ShaderMaterial, Color, Vector3, CylinderGeometry, LatheGeometry, Vector2,
  AdditiveBlending, NormalBlending, DoubleSide, InstancedMesh, Object3D, InstancedBufferAttribute, PlaneGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WALLS, WALL_H, TOP, X, BASIN, BIG, UP } from './layout.js';

const quad = (xa, xb, za, zb, y) => { const g = new PlaneGeometry(xb - xa, za - zb); g.rotateX(-Math.PI / 2); g.translate((xa + xb) / 2, y, (za + zb) / 2); return g; };

const surfaceShader = {
  uniforms: {
    tNoise: { value: null }, uTime: { value: 0 }, uNight: { value: 0 }, uLamp: { value: 0 },
    uSky1: { value: new Color() }, uSky3: { value: new Color() }, uTree: { value: new Color() }, uBody: { value: new Color() }, uDeep: { value: new Color() },
    uSunDir: { value: new Vector3() }, uSunCol: { value: new Color() }, uLampCol: { value: new Color() }, uPav: { value: new Color() },
    uHaze: { value: new Color() }, uHazeK: { value: 0.002 }, uWalls: { value: WALLS },
  },
  vertexShader: /* glsl */`
    attribute float aKind; varying vec3 vW; varying float vKind;
    void main() { vKind = aKind; vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tNoise; uniform float uTime, uNight, uLamp, uHazeK; uniform float uWalls[12];
    uniform vec3 uSky1, uSky3, uTree, uBody, uDeep, uSunDir, uSunCol, uLampCol, uPav, uHaze;
    varying vec3 vW; varying float vKind;
    void main() {
      vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 v = toC / dist;
      vec2 p = vW.xz;
      // channel water runs toward the camera (down the garden): faster, streakier; pools only stir
      float run = vKind < 0.5 ? 1.0 : 0.0;
      vec4 a = texture2D(tNoise, p * vec2(0.35, 0.12) + vec2(0.0, uTime * (0.05 + 0.25 * run)));
      vec4 b = texture2D(tNoise, p * vec2(0.9, 0.5) + vec2(uTime * 0.02, uTime * (0.03 + 0.5 * run)));
      vec2 slope = (a.ba - 0.5) * 0.5 + (b.gb - 0.5) * 0.4;
      // rings from the jets: pools on their jets' line, each basin's jet in its middle
      float ring = 0.0;
      for (int i = 0; i < 12; i++) {
        vec2 c = vec2(0.0, uWalls[i] + ${(BASIN.len / 2).toFixed(2)});
        float rr = length(p - c);
        ring += sin(rr * 11.0 - uTime * 6.0) * exp(-rr * 1.4) * step(0.12, rr);
      }
      for (int j = -2; j <= 2; j++) {
        vec2 c1 = vec2(float(j) * 3.4, ${((BIG.z0 + BIG.z1) / 2).toFixed(2)});
        vec2 c2 = vec2(float(j) * 3.6, ${((UP.z0 + UP.z1) / 2).toFixed(2)});
        float r1 = length(p - c1), r2 = length(p - c2);
        ring += sin(r1 * 6.0 - uTime * 5.0) * exp(-r1 * 0.35) * 0.6 + sin(r2 * 6.0 - uTime * 5.0) * exp(-r2 * 0.35) * 0.6;
      }
      slope += vec2(0.0, ring * 0.25);
      slope *= mix(1.0, 0.35, smoothstep(10.0, 120.0, dist));
      vec3 n = normalize(vec3(slope.x * 0.22, 1.0, slope.y * 0.22));
      vec3 r = reflect(-v, n);
      // trace the reflected ray: the tree walls at |x| = 12.8, up to ~26 m over the water; beyond, the sky; the pale
      // pavilion straight up the axis
      vec3 refl;
      float tx = r.x > 0.0 ? (12.8 - vW.x) / max(r.x, 1e-3) : (-12.8 - vW.x) / min(r.x, -1e-3);
      float hy = r.y * tx;
      float tree = step(hy, 26.0 + 4.0 * texture2D(tNoise, vec2(vW.z * 0.01 + r.x, hy * 0.02)).r);
      float skyT = clamp(r.y * 2.0, 0.0, 1.0);
      vec3 sky = mix(uSky3, uSky1, skyT);
      float pav = smoothstep(0.035, 0.02, abs(r.x)) * smoothstep(0.0, 0.01, r.y) * smoothstep(0.045, 0.03, r.y) * smoothstep(200.0, 260.0, -vW.z + 0.0 * dist);
      refl = mix(sky, uTree * (0.7 + 0.5 * texture2D(tNoise, vec2(vW.z * 0.05, hy * 0.08)).g), tree);
      refl = mix(refl, uPav, pav * 0.8);
      float cosv = max(0.02, dot(n, v));
      float fres = 0.03 + 0.97 * pow(1.0 - cosv, 5.0);
      // the body: the channel's floor shows through near by; deeper teal further and in the pools
      float shallow = vKind < 0.5 ? 0.65 : vKind < 1.5 ? 0.45 : 0.25;
      vec3 body = mix(uDeep, uBody, shallow * (0.7 + 0.5 * a.r));
      vec3 col = mix(body, refl, clamp(0.12 + fres * 0.9, 0.0, 1.0));
      // white water: in each basin under its cascade, and along the channel where it is shallow and fast
      float foam = 0.0;
      for (int i = 0; i < 12; i++) {
        float dz = vW.z - uWalls[i];
        foam += smoothstep(1.4, 0.0, dz) * step(0.0, dz) * step(abs(vW.x), ${BASIN.hw.toFixed(2)});
      }
      foam *= smoothstep(0.35, 0.75, texture2D(tNoise, p * vec2(1.6, 0.9) + vec2(0.0, uTime * 0.6)).g + foam * 0.25);
      col = mix(col, vec3(0.92, 0.95, 0.95) * mix(1.0, 0.25, uNight), clamp(foam, 0.0, 0.9));
      float sg = min(pow(max(0.0, dot(r, uSunDir)), 600.0) * 1.2, 0.6);
      col += sg * uSunCol * (1.0 - uNight);
      // night: lamps in the basins and under the jets light the water from within
      if (uLamp > 0.001) {
        float g = 0.0;
        for (int i = 0; i < 12; i++) { float dz = vW.z - uWalls[i]; g += exp(-abs(dz - 1.2) * 0.8) * exp(-abs(vW.x) * 0.5); }
        // a lamp under each pool jet: a warm pool of light round its foot
        for (int j = -2; j <= 2; j++) {
          g += exp(-length(p - vec2(float(j) * 3.4, ${((BIG.z0 + BIG.z1) / 2).toFixed(2)})) * 0.9) * 0.9;
          g += exp(-length(p - vec2(float(j) * 3.6, ${((UP.z0 + UP.z1) / 2).toFixed(2)})) * 0.9) * 0.9;
        }
        col += uLamp * uLampCol * g * (0.35 + 0.65 * foam) * 0.9;
      }
      float hz = 1.0 - exp(-pow(uHazeK * dist, 2.0));
      col = mix(col, uHaze, clamp(hz, 0.0, 0.9));
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

// the falling sheets: streaks sliding down, thicker and whiter low down, a ruffle of froth along the bottom
const sheetShader = {
  uniforms: { tNoise: { value: null }, uTime: { value: 0 }, uNight: { value: 0 }, uLamp: { value: 0 }, uLampCol: { value: new Color() }, uLight: { value: new Color() }, uHaze: { value: new Color() }, uHazeK: { value: 0.002 } },
  vertexShader: /* glsl */`
    varying vec2 vUv; varying vec3 vW;
    void main() { vUv = uv; vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tNoise; uniform float uTime, uNight, uLamp, uHazeK; uniform vec3 uLampCol, uLight, uHaze;
    varying vec2 vUv; varying vec3 vW;
    void main() {
      float y = vUv.y;   // 1 at the lip, 0 at the foot
      float s1 = texture2D(tNoise, vec2(vW.x * 0.9, vW.y * 0.08 + uTime * 0.9)).r;
      float s2 = texture2D(tNoise, vec2(vW.x * 2.3 + 0.3, vW.y * 0.15 + uTime * 1.6)).g;
      float streak = smoothstep(0.35, 0.8, s1 * 0.6 + s2 * 0.6);
      float edge = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
      float foot = smoothstep(0.3, 0.0, y);
      float a = clamp(0.22 + 0.5 * streak + 0.45 * foot, 0.0, 0.92) * edge;
      vec3 c = mix(vec3(0.5, 0.6, 0.58), vec3(0.93, 0.95, 0.94), clamp(streak * 0.6 + foot * 0.8 + (1.0 - y) * 0.2, 0.0, 1.0));
      c *= uLight;
      c += uLamp * uLampCol * (0.6 + 0.9 * foot + 0.5 * streak);
      float dist = length(cameraPosition - vW);
      float hz = 1.0 - exp(-pow(uHazeK * dist, 2.0));
      c = mix(c, uHaze, clamp(hz, 0.0, 0.9));
      gl_FragColor = vec4(c, a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

// jets: a rising column and the falling crown, a translucent mist of drops (instanced; each jet its height and phase)
const jetShader = {
  uniforms: { tNoise: { value: null }, uTime: { value: 0 }, uLamp: { value: 0 }, uLampCol: { value: new Color() }, uLight: { value: new Color() }, uHaze: { value: new Color() }, uHazeK: { value: 0.002 } },
  vertexShader: /* glsl */`
    attribute vec2 aJet; varying vec2 vUv; varying vec3 vW; varying float vPh;
    void main() { vUv = uv; vPh = aJet.y; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tNoise; uniform float uTime, uLamp, uHazeK; uniform vec3 uLampCol, uLight, uHaze;
    varying vec2 vUv; varying vec3 vW; varying float vPh;
    void main() {
      float n = texture2D(tNoise, vec2(vUv.x * 3.0 + vPh, vUv.y * 2.0 - uTime * 1.8 + vPh)).r;
      float n2 = texture2D(tNoise, vec2(vUv.x * 7.0 - vPh, vUv.y * 5.0 - uTime * 2.6)).g;
      float a = smoothstep(0.25, 0.75, n * 0.7 + n2 * 0.5) * (0.35 + 0.65 * (1.0 - vUv.y)) * smoothstep(1.0, 0.85, vUv.y);
      vec3 c = vec3(0.93, 0.96, 0.97) * uLight + uLamp * uLampCol * 1.2 * (1.0 - vUv.y * 0.6);
      float dist = length(cameraPosition - vW);
      c = mix(c, uHaze, clamp(1.0 - exp(-pow(uHazeK * dist, 2.0)), 0.0, 0.9));
      gl_FragColor = vec4(c, a * 0.75);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function water(noise) {
  const tops = [0, ...WALLS.map((_, i) => (i + 1) * WALL_H)];
  // ------------------------------------------------------------------ still and running water
  const parts = [], kinds = [];
  const add = (g, k) => { parts.push(g); kinds.push(k, g.attributes.position.count); };
  for (let k = 0; k <= WALLS.length; k++) {
    const y = tops[k], zf = k === 0 ? -4 : WALLS[k - 1], zb = k < WALLS.length ? WALLS[k] : null;
    const basin0 = zb !== null ? zb + BASIN.len : null;
    if (k === 1) {
      add(quad(-X.water, X.water, zf + 0.1, BIG.z0, y + 0.08), 0);
      add(quad(-BIG.hw, BIG.hw, BIG.z0, BIG.z1, y + 0.1), 2);
      add(quad(-X.water, X.water, BIG.z1, basin0, y + 0.08), 0);
    } else if (k === WALLS.length) {
      add(quad(-UP.hw, UP.hw, UP.z0, UP.z1, y + 0.1), 3);
      add(quad(-X.water, X.water, zf + 0.1, UP.z0, y + 0.08), 0);
    } else {
      add(quad(-X.water, X.water, zf + (k === 0 ? 0 : 0.1), basin0, y + 0.07), 0);
    }
    if (zb !== null) add(quad(-BASIN.hw, BASIN.hw, basin0, zb, y + 0.1), 1);
  }
  const g = mergeGeometries(parts);
  const ka = new Float32Array(g.attributes.position.count); let at = 0;
  for (let i = 0; i < kinds.length; i += 2) { ka.fill(kinds[i], at, at + kinds[i + 1]); at += kinds[i + 1]; }
  g.setAttribute('aKind', new Float32BufferAttribute(ka, 1));
  const surfMat = new ShaderMaterial({ ...surfaceShader, uniforms: structuredCloneUniforms(surfaceShader.uniforms) });
  surfMat.uniforms.tNoise.value = noise;
  const surface = new Mesh(g, surfMat); surface.receiveShadow = false;

  // ------------------------------------------------------------------ the cascades
  const sheets = [];
  WALLS.forEach((z, i) => {
    const y0 = tops[i] + 0.08, y1 = tops[i + 1] + 0.1;
    // a sheet bowed out a little from the lip as it falls (5 rows)
    const pos = [], uv = [], idx = [], rows = 6;
    for (let j = 0; j <= rows; j++) {
      const f = j / rows, yy = y1 - (y1 - y0) * f, zz = z + 0.1 + 0.32 * f * f;
      for (const [xx, u] of [[-X.water, 0], [X.water, 1]]) { pos.push(xx, yy, zz); uv.push(u, 1 - f); }
      if (j < rows) { const b = j * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
    }
    const sg = new BufferGeometry(); sg.setAttribute('position', new Float32BufferAttribute(pos, 3)); sg.setAttribute('uv', new Float32BufferAttribute(uv, 2)); sg.setIndex(idx);
    sheets.push(sg.toNonIndexed());
  });
  const sheetMat = new ShaderMaterial({ ...sheetShader, uniforms: structuredCloneUniforms(sheetShader.uniforms), transparent: true, depthWrite: false, side: DoubleSide });
  sheetMat.uniforms.tNoise.value = noise;
  const cascades = new Mesh(mergeGeometries(sheets), sheetMat); cascades.renderOrder = 2;

  // ------------------------------------------------------------------ the jets
  const jets = [];
  for (let j = -2; j <= 2; j++) jets.push([j * 3.4, tops[1] + 0.1, (BIG.z0 + BIG.z1) / 2, j === 0 ? 3.6 : 2.9]);
  for (let j = -2; j <= 2; j++) jets.push([j * 3.6, TOP + 0.1, (UP.z0 + UP.z1) / 2, j === 0 ? 4.0 : 3.2]);
  WALLS.forEach((z, i) => jets.push([0, tops[i] + 0.1, z + BASIN.len / 2, 0.9 + 0.1 * (i % 3)]));
  // a column narrowing upward, then a crown that spreads and falls: one lathe profile in unit height
  const prof = [];
  for (let k = 0; k <= 14; k++) { const f = k / 14; prof.push(new Vector2(0.03 + 0.015 * f + 0.14 * Math.pow(Math.max(0, f - 0.8) / 0.2, 1.5), f)); }
  const jg = new LatheGeometry(prof, 10);
  const jm = new InstancedMesh(jg, new ShaderMaterial({ ...jetShader, uniforms: structuredCloneUniforms(jetShader.uniforms), transparent: true, depthWrite: false, side: DoubleSide }), jets.length);
  jm.material.uniforms.tNoise.value = noise;
  const ph = new Float32Array(jets.length * 2), o = new Object3D();
  jets.forEach(([x, y, z, h], i) => { o.position.set(x, y, z); o.scale.set(0.5 + h * 0.08, h, 0.5 + h * 0.08); o.updateMatrix(); jm.setMatrixAt(i, o.matrix); ph[i * 2] = h; ph[i * 2 + 1] = i * 0.37; });
  jg.setAttribute('aJet', new InstancedBufferAttribute(ph, 2));
  jm.frustumCulled = false; jm.renderOrder = 3;

  const C = {
    bodyDay: new Color('#8cc4b4'), bodyNight: new Color('#071210'), deepDay: new Color('#5a978a'), deepNight: new Color('#020605'),
    treeDay: new Color('#2c3d1e'), treeNight: new Color('#0e1a08'), pavDay: new Color('#e9e2d4'), pavNight: new Color('#ffcf8a'),
    light: new Color(), lightDay: new Color('#ffffff'), lightNight: new Color('#26303a'),
  };
  const mats = [surfMat, sheetMat, jm.material];
  return {
    meshes: [surface, cascades, jm],
    update(t) { for (const m of mats) m.uniforms.uTime.value = t; },
    colors(col, night, lamp, haze, hazeK, sunDir, sunCol, lampCol) {
      const u = surfMat.uniforms;
      u.uNight.value = night; u.uLamp.value = lamp;
      u.uSky1.value.copy(col.sky1); u.uSky3.value.copy(col.sky3);
      u.uTree.value.copy(C.treeDay).lerp(C.treeNight, night);
      u.uBody.value.copy(C.bodyDay).lerp(C.bodyNight, night); u.uDeep.value.copy(C.deepDay).lerp(C.deepNight, night);
      u.uPav.value.copy(C.pavDay).lerp(C.pavNight, lamp).multiplyScalar(1 - 0.5 * night * (1 - lamp));
      u.uSunDir.value.copy(sunDir); u.uSunCol.value.copy(sunCol); u.uLampCol.value.copy(lampCol);
      C.light.copy(C.lightDay).lerp(C.lightNight, night);
      for (const m of mats) {
        const v = m.uniforms; v.uHaze.value.copy(haze); v.uHazeK.value = hazeK; v.uLamp.value = lamp; v.uLampCol.value.copy(lampCol);
        if (v.uLight) v.uLight.value.copy(C.light);
        if (v.uNight) v.uNight.value = night;
      }
    },
  };
}

function structuredCloneUniforms(u) {
  const o = {};
  for (const k of Object.keys(u)) { const v = u[k].value; o[k] = { value: v && v.clone ? v.clone() : Array.isArray(v) ? v.slice() : v }; }
  return o;
}
void AdditiveBlending; void NormalBlending;
