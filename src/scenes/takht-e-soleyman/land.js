// The ground: the platform of travertine round the lake (a pale, porous crust at the water, dusty buff soil and sparse
// dry grass beyond, a green strip along the warm outflow channel), the slope outside the ring wall, the valley's
// fields, the steppe hills (golden, green in the hollows), the green hill to the north-east and the long ranges far off.
// One mesh in rings round the viewpoint (fine underfoot, coarse at the horizon), plus Zendan-e Soleyman, the grass in
// the foreground and the travertine slabs on the near shore.
import {
  Mesh, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, InstancedMesh, Object3D, Color, IcosahedronGeometry,
  LatheGeometry, Vector2, DoubleSide, InstancedBufferAttribute,
} from 'three';
import { simplex2, fbm2, ridged, smooth } from './noise.js';
import { rng } from '../../tex.js';
import { groundY, lakeD, ringE, channelD, valley, CAM_SITE, LOOK_SITE, ZENDAN } from './geo.js';
import { addUniforms, HEAD, WIND } from './shade.js';

const n1 = simplex2(701), n2 = simplex2(702), n3 = simplex2(703), n4 = simplex2(704);
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };

// exponential haze (replaces three's fog in our materials): paler and bluer with distance, never quite flat
export const HAZE = { k: { value: 0.00011 } };
export function hazeFrag(src) {
  return src.replace('#include <fog_fragment>', `
    #ifdef USE_FOG
      float hzA = 1.0 - exp(-uHazeK * vFogDepth);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, clamp(hzA, 0.0, 0.92));
    #endif`).replace('#include <common>', '#include <common>\nuniform float uHazeK;');
}

// the ground's colour at a site point (sRGB-ish; the shader adds the fine detail)
function groundColour(x, z, y, slope) {
  const d = lakeD(x, z), e = ringE(x, z), ch = channelD(x, z), r = Math.hypot(x, z);
  const a = fbm2(n1, x * 0.02, z * 0.02, 3), b = fbm2(n2, x * 0.08, z * 0.08, 2), c = fbm2(n3, x * 0.0025, z * 0.0025, 3);
  // the platform: dust and dry grass in patches, a little green in the low parts
  let col = mix3([0.74, 0.65, 0.5], [0.68, 0.62, 0.43], smooth(-0.3, 0.4, a));
  col = mix3(col, [0.56, 0.56, 0.35], smooth(0.25, 0.6, b * 0.6 + a * 0.5) * 0.4);
  // travertine crust round the water: pale grey-cream, in tongues and sheets
  const trav = d > -0.5 ? 1 - smooth(2, 8 + 7 * (0.5 + 0.5 * b), d) : 1;
  // the crust at the water is brown and khaki where it is old and trodden, pale grey-cream in fresh sheets
  const tc = mix3([0.6, 0.5, 0.37], [0.74, 0.69, 0.6], smooth(0.1, 0.6, fbm2(n4, x * 0.12, z * 0.12, 2)) * 0.7);
  col = mix3(col, tc, trav * 0.92);
  // the ridge's lake face and the wet margin: darker brown-grey
  if (d > -0.5) col = mix3(col, [0.42, 0.37, 0.3], (1 - smooth(0.1, 0.9, d)) * 0.75);
  // the south and east shore, where people walk: trampled brown earth, dark where it is damp
  const tr = smooth(10, 45, z + x * 0.3) * (1 - smooth(3, 40, d)) * (0.7 + 0.3 * smooth(-0.4, 0.3, b));
  col = mix3(col, mix3([0.6, 0.45, 0.31], [0.52, 0.4, 0.29], smooth(0, 0.6, a)), tr * (1 - trav * 0.6) * 0.9);
  // the trodden walk round the lake and the path from the raised ground down to the shore
  const walk = 1 - smooth(1.4, 2.6, Math.abs(d - 9 - 1.5 * a));
  col = mix3(col, [0.74, 0.65, 0.5], walk * 0.6 * (e < 0.97 ? 1 : 0));
  // green along the outflow (the warm spring water feeds grass and algae on its banks)
  if (d > 0) col = mix3(col, [0.34, 0.45, 0.2], (1 - smooth(0.8, 3.5 + 2 * b, ch)) * 0.85);
  // outside the wall: dry golden grass on the slope, then the valley's fields
  const out = smooth(0.99, 1.08, e);
  if (out > 0) {
    let o = mix3([0.66, 0.57, 0.36], [0.55, 0.53, 0.32], smooth(-0.2, 0.5, b));
    if (r > 320 && y < -15 && r < 3500) { // fields: strips of green wheat, ripe wheat, fallow and ploughed earth
      const fx = Math.floor((x * 0.8 + z * 0.6) / 70), fz = Math.floor((-x * 0.6 + z * 0.8) / 180), h = hash(fx, fz);
      const f = h < 0.35 ? [0.38, 0.48, 0.22] : h < 0.6 ? [0.74, 0.64, 0.38] : h < 0.8 ? [0.62, 0.53, 0.37] : [0.5, 0.4, 0.3];
      o = mix3(o, f, smooth(320, 600, r) * (1 - smooth(-12, -6, y)) * 0.9);
    }
    // the hills: golden steppe, greener in the hollows and on the north-facing slopes, bare earth on the steep
    if (r > 600) {
      let h = mix3([0.67, 0.58, 0.38], [0.48, 0.5, 0.3], smooth(-0.2, 0.5, c + (z < 0 ? 0.1 : -0.1)));
      // pasture in patches (greener in the hollows), bare earth and grey rock on the steep flanks and crests
      const pas = smooth(0.1, 0.45, fbm2(n1, x * 0.0016 + 5, z * 0.0016, 3) + (y < -20 ? 0.15 : -0.1));
      h = mix3(h, [0.44, 0.48, 0.28], pas * 0.6);
      h = mix3(h, [0.62, 0.52, 0.4], smooth(0.12, 0.35, slope) * 0.6);
      const rock = smooth(0.25, 0.5, slope) * smooth(0.0, 0.4, fbm2(n2, x * 0.004, z * 0.004, 2));
      h = mix3(h, [0.55, 0.52, 0.48], rock * 0.8);
      o = mix3(o, h, smooth(600, 1400, r) * (y > -15 ? 1 : 0.3));
    }
    // the far ranges: grey-brown rock and dry slopes
    const m = smooth(4000, 9000, r);
    if (m > 0) o = mix3(o, mix3([0.58, 0.52, 0.45], [0.46, 0.42, 0.38], smooth(0.3, 0.7, slope)), m);
    col = mix3(col, o, out);
  }
  return col;
}

export function terrain() {
  const ang0 = Math.atan2(LOOK_SITE.z - CAM_SITE.z, LOOK_SITE.x - CAM_SITE.x);
  const NA = 300, span = Math.PI * 0.85;
  const radii = []; for (let r = 0.6; r < 24000; r *= 1.038) radii.push(r);
  const NR = radii.length, pos = new Float32Array(NA * NR * 3), col = new Float32Array(NA * NR * 3);
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) {
    const th = ang0 - span / 2 + (i / (NA - 1)) * span, r = radii[j];
    const x = CAM_SITE.x + Math.cos(th) * r, z = CAM_SITE.z + Math.sin(th) * r;
    const k = (j * NA + i) * 3;
    pos[k] = x; pos[k + 1] = groundY(x, z); pos[k + 2] = z;
  }
  const idx = [];
  for (let j = 0; j < NR - 1; j++) for (let i = 0; i < NA - 1; i++) {
    const a = j * NA + i, b = a + 1, c = a + NA, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const nrm = g.attributes.normal;
  for (let v = 0; v < NA * NR; v++) {
    const c = groundColour(pos[v * 3], pos[v * 3 + 2], pos[v * 3 + 1], 1 - nrm.getY(v));
    col[v * 3] = c[0]; col[v * 3 + 1] = c[1]; col[v * 3 + 2] = c[2];
  }
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  return g;
}

export function groundMaterial(tex) {
  const m = new MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, metalness: 0 });
  const X = { uDetail: { value: tex.detail }, uDetailN: { value: tex.normal }, uHazeK: HAZE.k };
  m.onBeforeCompile = (sh) => {
    addUniforms(sh, X);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    sh.fragmentShader = hazeFrag(sh.fragmentShader
      .replace('#include <common>', `#include <common>
        ${HEAD}
        uniform sampler2D uDetail, uDetailN; varying vec3 vP; float gNear; vec2 gSlope;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec2 p = vP.xz;
          float dist = length(vWorldPosCam);
          vec4 A = texture2D(uDetail, p * 0.013), B = texture2D(uDetail, p * 0.11 + 0.37), C = texture2D(uDetail, p * 0.7), D = texture2D(uDetail, p * 2.9 + 0.11);
          float near = 1.0 - smoothstep(30.0, 160.0, dist), close = 1.0 - smoothstep(3.0, 28.0, dist);
          gNear = near;
          vec3 c = diffuseColor.rgb;
          float trav = smoothstep(0.66, 0.74, c.r) * smoothstep(0.62, 0.7, c.b / max(c.r, 0.01) * 0.85);
          c *= 0.86 + 0.26 * A.a;
          c *= mix(1.0, 0.84 + 0.3 * B.r, near);
          c *= mix(1.0, 0.82 + 0.34 * C.r, near);
          c *= mix(1.0, 0.8 + 0.4 * D.r, close);
          // travertine: porous, with rusty and grey-green stains, cracked into slabs
          float stain = smoothstep(0.55, 0.8, B.a) * trav;
          c = mix(c, c * vec3(0.92, 0.8, 0.66), stain * 0.6);
          float crack = (1.0 - smoothstep(0.015, 0.05, abs(texture2D(uDetail, p * vec2(0.09, 0.6) + B.rg * 0.2).g - 0.5))) * trav * near;
          c *= 1.0 - crack * 0.35;
          // pebbles and grit on the dusty ground
          float peb = smoothstep(0.6, 0.9, C.b) * (1.0 - trav);
          c = mix(c, vec3(0.56, 0.5, 0.42) * (0.75 + 0.5 * D.r), peb * 0.6 * near);
          // close up: straw litter and the darker green of tiny plants
          float lit = smoothstep(0.55, 0.8, D.g) * (1.0 - trav) * close;
          c = mix(c, vec3(0.78, 0.7, 0.5), lit * 0.35);
          diffuseColor.rgb = lin(c);
          gSlope = (texture2D(uDetailN, p * 0.7).xy - 0.5) * near + (texture2D(uDetailN, p * 2.9 + 0.11).xy - 0.5) * close * 0.8 + (texture2D(uDetailN, p * 0.11).xy - 0.5) * near * 0.6;
          gSlope *= 1.0 + trav * 0.8;
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 nW = normalize(vec3(-gSlope.x * 1.2, 1.0, -gSlope.y * 1.2));
          vec3 nV = normalize(mat3(viewMatrix) * (uRotM * nW));
          normal = normalize(normal + (nV - mat3(viewMatrix) * (uRotM * vec3(0.0, 1.0, 0.0))) * 0.9); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse += diffuseColor.rgb * uLampCol * lampLight(vP, vec3(0.0, 1.0, 0.0)) * 0.7;`));
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWorldPosCam;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWorldPosCam = (modelMatrix * vec4(transformed, 1.0)).xyz - cameraPosition;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWorldPosCam;');
  };
  m.customProgramCacheKey = () => 'takht-ground';
  return m;
}

// Zendan-e Soleyman: the hollow cone of an old spring, ~100 m over the plain: a broad apron of scree at its foot, steep
// flanks of grey-ochre travertine scored by gullies, a pale, ragged rim of fresh-looking crust round a crater ~65 m
// across and as deep as the hill is high. Lathed, then the gullies, the rim's notches and the apron's lobes carved in.
export function zendan(tex) {
  const Z = ZENDAN;
  // profile (height 0..1 over the base, radius): the apron, the flanks steepening upward, the rim, the crater's sheer wall
  const prof = [[-0.18, Z.r0 * 1.5], [0, Z.r0 * 1.22], [0.06, Z.r0 * 1.0], [0.2, Z.r0 * 0.8], [0.45, Z.r0 * 0.58], [0.72, Z.r0 * 0.4],
    [0.9, Z.r1 * 1.35], [0.97, Z.r1 * 1.08], [1.0, Z.r1 * 0.98], [0.99, Z.r1 * 0.9], [0.9, Z.r1 * 0.88], [0.4, Z.r1 * 0.85], [0.1, Z.r1 * 0.7], [0.08, 0.1]];
  const pts = prof.map(([h, r]) => new Vector2(r, Z.base + Z.h * h));
  const g = new LatheGeometry(pts, 160);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r0 = Math.hypot(x, z), hr = (y - Z.base) / Z.h;
    const outer = r0 > Z.r1 * 0.95 || hr < 0.85;
    // gullies: irregular in spacing and depth, cut deepest on the middle flanks
    const ca = Math.cos(a), sa = Math.sin(a);
    const gl = Math.pow(Math.max(0, 1 - Math.abs(n4(ca * 2.6 + hr * 0.6, sa * 2.6 - hr * 0.4))), 7) * (0.6 + 0.6 * (0.5 + 0.5 * n2(ca * 1.6, sa * 1.6)));
    const gul = outer ? gl * 0.09 * smooth(0.0, 0.35, hr) * (1 - smooth(0.85, 0.97, hr)) : 0;
    const lobe = outer ? 0.07 * fbm2(n3, ca * 3 + 2, sa * 3, 3) * (1 - smooth(0.0, 0.3, hr)) : 0;
    const k = 1 - gul + lobe + 0.025 * fbm2(n1, ca * 9, sa * 9 + hr * 4, 2);
    // the rim: notched and uneven
    const rimY = smooth(0.93, 1.0, hr) * (fbm2(n2, ca * 4, sa * 4, 2) * 1.6 - Math.max(0, n1(ca * 2.2, sa * 2.2) - 0.4) * 7);
    p.setXYZ(i, x * k, y + rimY, z * k);
    // colour: grey-ochre flanks, darker in the gullies, pale crust on the rim, khaki scree with a little grass at the foot
    let c = mix3([0.68, 0.57, 0.42], [0.62, 0.55, 0.45], smooth(0.3, 0.8, hr));
    c = mix3(c, [0.52, 0.45, 0.36], Math.min(1, gl * 1.2) * smooth(0.05, 0.4, hr));
    c = mix3(c, [0.74, 0.7, 0.62], smooth(0.88, 0.98, hr) * 0.75);
    c = mix3(c, [0.58, 0.54, 0.36], (1 - smooth(-0.1, 0.15, hr)) * 0.7);
    if (!outer) c = [0.45, 0.42, 0.38];
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
  }
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uHazeK = HAZE.k;
    sh.fragmentShader = hazeFrag(sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = pow(diffuseColor.rgb, vec3(2.2));'));
  };
  const mesh = new Mesh(g, m); mesh.position.set(Z.x, 0, Z.z);
  return mesh;
}

// grass in the foreground: tufts of steppe grass, dry gold with some green, swaying; thicker by the channel
export function grass(R, tufts = 1400) {
  const blades = 9, seg = 3, pos = [], hgt = [];
  for (let b = 0; b < blades; b++) {
    const a = (b / blades) * Math.PI * 2 + R() * 0.7, lean = 0.06 + R() * 0.12, h = 0.1 + R() * 0.16, w = 0.009 + R() * 0.006;
    const dx = Math.cos(a), dz = Math.sin(a);
    for (let s = 0; s < seg; s++) {
      const t0 = s / seg, t1 = (s + 1) / seg, w0 = w * (1 - t0), w1 = w * (1 - t1);
      const P = (t, ww, side) => [dx * lean * t * t + (-dz) * ww * side, h * t, dz * lean * t * t + dx * ww * side];
      const a0 = P(t0, w0, -1), a1 = P(t0, w0, 1), b0 = P(t1, w1, -1), b1 = P(t1, w1, 1);
      pos.push(...a0, ...a1, ...b0, ...a1, ...b1, ...b0); hgt.push(t0, t0, t1, t0, t1, t1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aH', new Float32BufferAttribute(hgt, 1));
  g.computeVertexNormals();
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uHazeK = HAZE.k; addUniforms(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}\n${WIND}\nattribute float aH; varying float vH;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vH = aH;
        { vec3 wp = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec2 w = windAt(wp) * 0.22;
          transformed.xz += (inverse(mat2(instanceMatrix[0].xz, instanceMatrix[2].xz)) * w) * aH * aH; }`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = normalize(objectNormal + vec3(0.0, 1.2, 0.0));');
    sh.fragmentShader = hazeFrag(sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = pow(diffuseColor.rgb, vec3(2.2)) * (0.45 + 0.6 * vH);'));
  };
  const mesh = new InstancedMesh(g, m, tufts), o = new Object3D(), c = new Color();
  const ang0 = Math.atan2(LOOK_SITE.z - CAM_SITE.z, LOOK_SITE.x - CAM_SITE.x);
  let n = 0;
  for (let k = 0; k < tufts * 8 && n < tufts; k++) {
    const r = 3 + Math.pow(R(), 1.2) * 50, th = ang0 + (R() - 0.5) * 1.7;
    const x = CAM_SITE.x + Math.cos(th) * r, z = CAM_SITE.z + Math.sin(th) * r;
    const d = lakeD(x, z), ch = channelD(x, z);
    if (d < 3.5) continue;
    const trav = 1 - smooth(3, 12, d), tr = smooth(10, 45, z + x * 0.3) * (1 - smooth(3, 40, d));
    const patch = fbm2(n1, x * 0.11, z * 0.11, 3);
    // only in scattered patches, never on the crust and seldom on the trodden walk
    const p = ch < 3 ? 0.8 : Math.max(0, patch - 0.12) * 1.6 * (1 - trav) * (1 - tr * 0.75);
    if (R() > p) continue;
    const y = groundY(x, z), s = ch < 3 ? 1.2 + R() * 0.8 : 0.6 + R() * 0.9;
    o.position.set(x, y - 0.02, z); o.rotation.set((R() - 0.5) * 0.2, R() * 6.28, (R() - 0.5) * 0.2); o.scale.set(s * (0.8 + R() * 0.6), s * (0.5 + R() * 0.9), s); o.updateMatrix();
    mesh.setMatrixAt(n, o.matrix);
    // straw, grey straw, a little sage green; each tuft its own
    const green = ch < 3 ? 0.7 : Math.pow(R(), 3) * 0.5, grey = R() * 0.35, v = 0.85 + R() * 0.3;
    c.setRGB((0.7 - green * 0.3 - grey * 0.12) * v, (0.62 - green * 0.08 - grey * 0.06) * v, (0.42 - green * 0.14 + grey * 0.04) * v); mesh.setColorAt(n, c);
    n++;
  }
  mesh.count = n;
  return mesh;
}

// travertine slabs and knobs on the near shore, pale and porous, stained at the waterline
export function shoreRocks(R, tex) {
  const g = new IcosahedronGeometry(1, 5), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + 0.16 * fbm2(n3, x * 1.2, y * 1.2 + z, 3) + 0.04 * fbm2(n4, x * 4, z * 4 + y * 3, 2);
    p.setXYZ(i, x * k, Math.min(y * k, 0.55 + 0.1 * fbm2(n1, x * 3, z * 3, 2)), z * k);
  }
  g.computeVertexNormals();
  const m = new MeshStandardMaterial({ color: 0x9d8e78, roughness: 1, normalMap: tex.normal });
  m.normalScale.set(1.4, 1.4);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uHazeK = HAZE.k;
    sh.fragmentShader = hazeFrag(sh.fragmentShader);
  };
  const mesh = new InstancedMesh(g, m, 30), o = new Object3D();
  const ang0 = Math.atan2(LOOK_SITE.z - CAM_SITE.z, LOOK_SITE.x - CAM_SITE.x);
  let n = 0;
  for (let k = 0; k < 600 && n < 30; k++) {
    const r = 6 + R() * 30, th = ang0 + (R() - 0.5) * 1.3;
    const x = CAM_SITE.x + Math.cos(th) * r, z = CAM_SITE.z + Math.sin(th) * r;
    const d = lakeD(x, z); if (d < 0.3 || d > 5) continue;
    const s = 0.18 + R() * 0.3;
    o.position.set(x, groundY(x, z) - 0.3 * s, z); o.rotation.set(R() * 0.3, R() * 6.28, R() * 0.3); o.scale.set(s * (1 + R() * 1.5), s * 0.4, s * (0.8 + R() * 0.6)); o.updateMatrix();
    mesh.setMatrixAt(n++, o.matrix);
  }
  mesh.count = n;
  return mesh;
}

// a few clumps of reeds where the warm water seeps out at the edge: tall thin leaves, green at the foot, straw above
export function reeds(R, clumps = 5) {
  const pos = [], hgt = [];
  for (let b = 0; b < 14; b++) {
    const a = R() * Math.PI * 2, lean = 0.08 + R() * 0.3, h = 0.45 + R() * 0.6, w = 0.01 + R() * 0.008, off = R() * 0.12;
    const dx = Math.cos(a), dz = Math.sin(a), ox = dx * off, oz = dz * off;
    for (let s = 0; s < 4; s++) {
      const t0 = s / 4, t1 = (s + 1) / 4, w0 = w * (1 - t0 * 0.8), w1 = w * (1 - t1 * 0.8);
      const P = (t, ww, sd) => [ox + dx * lean * t * t + (-dz) * ww * sd, h * t, oz + dz * lean * t * t + dx * ww * sd];
      const a0 = P(t0, w0, -1), a1 = P(t0, w0, 1), b0 = P(t1, w1, -1), b1 = P(t1, w1, 1);
      pos.push(...a0, ...a1, ...b0, ...a1, ...b1, ...b0); hgt.push(t0, t0, t1, t0, t1, t1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aH', new Float32BufferAttribute(hgt, 1));
  g.computeVertexNormals();
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uHazeK = HAZE.k; addUniforms(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}\n${WIND}\nattribute float aH; varying float vH;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vH = aH;
        { vec3 wp = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec2 w = windAt(wp) * 0.12;
          transformed.xz += (inverse(mat2(instanceMatrix[0].xz, instanceMatrix[2].xz)) * w) * aH * aH; }`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = normalize(objectNormal + vec3(0.0, 0.8, 0.0));');
    sh.fragmentShader = hazeFrag(sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = pow(mix(vec3(0.36, 0.42, 0.22), diffuseColor.rgb, smoothstep(0.1, 0.7, vH)), vec3(2.2)) * (0.5 + 0.55 * vH);'));
  };
  const mesh = new InstancedMesh(g, m, clumps * 5), o = new Object3D(), c = new Color();
  const ang0 = Math.atan2(LOOK_SITE.z - CAM_SITE.z, LOOK_SITE.x - CAM_SITE.x);
  let n = 0;
  for (let k = 0; k < 4000 && n < clumps * 5; k++) {
    const r = 6 + R() * 40, th = ang0 + (R() - 0.5) * 1.4;
    const x = CAM_SITE.x + Math.cos(th) * r, z = CAM_SITE.z + Math.sin(th) * r;
    const d = lakeD(x, z); if (d < 0.4 || d > 1.6) continue;
    // a clump: a few stems together
    const m2 = 2 + Math.floor(R() * 4);
    for (let j = 0; j < m2 && n < clumps * 5; j++) {
      const px = x + (R() - 0.5) * 0.9, pz = z + (R() - 0.5) * 0.9, s = 0.7 + R() * 0.6;
      o.position.set(px, groundY(px, pz) - 0.05, pz); o.rotation.set(0, R() * 6.28, 0); o.scale.set(s, s * (0.8 + R() * 0.5), s); o.updateMatrix();
      mesh.setMatrixAt(n, o.matrix); c.setRGB(0.6 + R() * 0.08, 0.54 + R() * 0.06, 0.36); mesh.setColorAt(n, c); n++;
    }
    k += 700;  // keep the clumps apart
  }
  mesh.count = n;
  return mesh;
}

// stones lying on the near ground: pale travertine and limestone chips, grey and buff, a few big, most small, thicker
// on the crust and along the walk
export function pebbles(R, count = 1300) {
  const g = new IcosahedronGeometry(1, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.3 * fbm2(n3, x * 1.4, y * 1.4 + z, 2); p.setXYZ(i, x * k, Math.min(y * k * 0.6, 0.45), z * k); }
  g.computeVertexNormals();
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uHazeK = HAZE.k; sh.fragmentShader = hazeFrag(sh.fragmentShader); };
  const mesh = new InstancedMesh(g, m, count), o = new Object3D(), c = new Color();
  const ang0 = Math.atan2(LOOK_SITE.z - CAM_SITE.z, LOOK_SITE.x - CAM_SITE.x);
  let n = 0;
  for (let k = 0; k < count * 10 && n < count; k++) {
    const r = 2.2 + Math.pow(R(), 1.6) * 34, th = ang0 + (R() - 0.5) * 1.75;
    const x = CAM_SITE.x + Math.cos(th) * r, z = CAM_SITE.z + Math.sin(th) * r;
    const d = lakeD(x, z); if (d < 0.6) continue;
    const dens = 0.2 + 1.3 * (1 - smooth(1.5, 9, d)) + 0.4 * Math.max(0, fbm2(n2, x * 0.2, z * 0.2, 2));
    if (R() > dens * 0.45) continue;
    const s = 0.02 + Math.pow(R(), 4) * (0.1 + 0.004 * r);
    o.position.set(x, groundY(x, z) - s * 0.15, z); o.rotation.set((R() - 0.5) * 0.6, R() * 6.28, (R() - 0.5) * 0.6); o.scale.set(s * (0.8 + R() * 0.8), s, s * (0.7 + R() * 0.6)); o.updateMatrix();
    mesh.setMatrixAt(n, o.matrix);
    const v0 = 0.55 + R() * 0.3, v = v0 * v0, w = R();
    c.setRGB(v, v * (0.93 - w * 0.06), v * (0.82 - w * 0.12)); mesh.setColorAt(n, c); n++;
  }
  mesh.count = n;
  return mesh;
}
