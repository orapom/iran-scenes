// The ground of the Chogha Zanbil plain: compacted, cracked clay with pebbles and brick grit, rain runnels, the
// ruts of the site's service tracks and a trodden footpath toward the gate; dry grass in natural clumps, a few
// green shrubs, thorn trees and date palms in the haze; and the floodlight pools at the foot of the walls by night.
import {
  Mesh, InstancedMesh, PlaneGeometry, BufferGeometry, Float32BufferAttribute, CylinderGeometry, IcosahedronGeometry,
  ConeGeometry, MeshStandardMaterial, Object3D, Color, MathUtils, DoubleSide,
} from 'three';
import { fbm2, smooth } from './noise.js';
import { U, HEAD, addUniforms, hazeFrag, WIND } from './shade.js';
import { LAMP_D, P1, LV } from './ziggurat.js';

export function groundHeight(gn, gn2, court, x, z) {
  const d = Math.max(Math.abs(x), Math.abs(z));
  let y = fbm2(gn2, x * 0.006, z * 0.006, 3) * (0.45 + 1.15 * smooth(240, 340, d)) + fbm2(gn, x * 0.05, z * 0.05, 2) * 0.12 + fbm2(gn, x * 0.25, z * 0.25, 2) * 0.07;
  y *= smooth(court, court + 40, d);
  if (d > 600) y += (d - 600) * 0.004;
  return y - 0.02;
}

export function groundMesh(tex, cracks, court, gn, gn2) {
  const mat = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  const gU = { uDetail: { value: tex.detail }, uDetailN: { value: tex.normal }, uCrack: { value: cracks }, uCourt: { value: court } };
  mat.onBeforeCompile = (sh) => {
    addUniforms(sh, gU);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n varying vec3 vW;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        ${HEAD}
        uniform sampler2D uDetail; uniform sampler2D uDetailN; uniform sampler2D uCrack; uniform float uCourt; varying vec3 vW;
        vec3 gN; float gNear;
        // two ruts of a track whose middle line is given by the signed distance 'across'
        float ruts(float across, float w) { float a = abs(abs(across) - 0.82); return 1.0 - smoothstep(w * 0.5, w, a); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float dist = length(vW - cameraPosition);
        float d = max(abs(vW.x), abs(vW.z));
        vec2 p = vW.xz;
        vec4 A = texture2D(uDetail, p * 0.011), B = texture2D(uDetail, p * 0.09 + 0.37), Cc = texture2D(uDetail, p * 0.6), D = texture2D(uDetail, p * 2.3 + 0.11);
        float near = 1.0 - smoothstep(25.0, 110.0, dist), close = 1.0 - smoothstep(4.0, 30.0, dist);
        gNear = near;
        // compacted clay: pale grey-buff, browner in patches, every scale of grain
        vec3 soil = mix(vec3(0.30, 0.235, 0.175), vec3(0.47, 0.385, 0.29), smoothstep(0.2, 0.8, A.a));
        soil *= 0.86 + 0.22 * smoothstep(0.3, 0.7, texture2D(uDetail, p * 0.035 + 0.5).a);   // broad mottling: damp and dry patches
        soil *= 1.0 - 0.14 * smoothstep(0.55, 0.8, B.g) * near;                    // darker, damper hollows
        soil *= 0.85 + 0.26 * B.r;
        soil *= mix(1.0, 0.86 + 0.28 * Cc.r, near);
        soil *= mix(1.0, 0.8 + 0.4 * D.r, close);
        soil *= mix(1.0, 0.86 + 0.28 * texture2D(uDetail, p * 0.23 + 0.6).a, near);
        // pebbles (grey-brown) and broken brick grit (red), scattered thickly near the walls
        float peb = smoothstep(0.62, 0.9, Cc.b);
        soil = mix(soil, vec3(0.46, 0.40, 0.34) * (0.75 + 0.5 * D.r), peb * 0.7 * near);
        float grit = smoothstep(0.55, 0.9, D.b) * (0.4 + 0.6 * smoothstep(0.4, 0.7, B.g));
        soil = mix(soil, vec3(0.66, 0.40, 0.27) * (0.8 + 0.4 * Cc.r), grit * 0.6 * close);
        // rain runnels: thin winding grooves draining across the clay
        vec2 rp = p * 0.06 + (vec2(B.g, A.r) - 0.5) * 0.25;
        float rg = texture2D(uDetail, vec2(rp.x * 1.0, rp.y * 7.0)).g;
        float run = (1.0 - smoothstep(0.012, 0.05, abs(rg - 0.5))) * smoothstep(0.45, 0.65, A.r) * near;
        soil *= 1.0 - run * 0.22;
        // dry grass litter and straw in patches away from the court
        float grass = smoothstep(0.5, 0.78, A.r * 0.6 + B.a * 0.6) * smoothstep(uCourt + 2.0, uCourt + 14.0, d);
        soil = mix(soil, vec3(0.64, 0.58, 0.42) * (0.85 + 0.3 * Cc.r), grass * 0.45);
        soil = mix(soil, vec3(0.58, 0.55, 0.40), smoothstep(250.0, 700.0, dist) * 0.4);
        // cracked mud crust where rain water stood
        vec4 ck = texture2D(uCrack, p * 0.31 + (vec2(B.r, A.a) - 0.5) * 0.35);
        float crust = smoothstep(0.45, 0.65, B.a) * smoothstep(0.3, 0.6, A.g) * (1.0 - grass * 0.7) * near;
        soil *= 1.0 - ck.r * crust * 0.6;
        soil *= 1.0 + (ck.g - 0.5) * crust * 0.12;
        // the site's service tracks: two pairs of ruts, darker and packed smooth, with a faint tread
        float t1 = ruts(vW.z - (150.0 + 3.0 * sin(vW.x * 0.035)), 0.32) * step(-40.0, vW.x);
        float t2 = ruts(vW.x - (124.0 + 4.0 * sin(vW.z * 0.04 + 1.0)), 0.32) * step(60.0, vW.z) * (1.0 - step(150.0, vW.z));
        float rut = max(t1, t2) * smoothstep(uCourt + 3.0, uCourt + 8.0, d);
        float tread = 0.5 + 0.5 * sin((t1 > t2 ? vW.x : vW.z) * 22.0);
        soil = mix(soil, soil * vec3(0.84, 0.82, 0.8) * (0.96 + 0.06 * tread * close), rut * 0.8);
        soil = mix(soil, vec3(0.70, 0.62, 0.52) * (0.92 + 0.12 * B.r), rut * 0.35);
        // a trodden footpath from the plain toward the gate: paler, smoother, no pebbles
        vec2 fa = vec2(152.0, 172.0), fb = vec2(6.0, 64.0);
        vec2 ab = fb - fa; float tt = clamp(dot(p - fa, ab) / dot(ab, ab), 0.0, 1.0);
        float fd = length(p - fa - ab * tt) + 0.6 * sin(tt * 40.0) * 0.5;
        float path = (1.0 - smoothstep(0.4, 0.9 + 0.3 * B.r, fd)) * smoothstep(uCourt + 1.0, uCourt + 4.0, d);
        soil = mix(soil, vec3(0.77, 0.69, 0.58) * (0.94 + 0.1 * Cc.r), path * 0.75);
        // the paved court: large square fired bricks (about 0.5 m) laid in rows, dusty, patched, worn
        float pave = 1.0 - step(uCourt, d);
        vec2 st = p / 0.52; vec2 cell = floor(st), f = fract(st);
        float fw = fwidth(st.x) + fwidth(st.y);
        float jd = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
        float joint = (1.0 - smoothstep(0.03, 0.06 + fw, jd)) * (1.0 - smoothstep(0.25, 0.8, fw));
        float h = hash12(cell);
        vec3 brick = vec3(0.74, 0.58, 0.44) * (0.84 + 0.28 * h) * (0.88 + 0.22 * A.a);
        brick = mix(brick, vec3(0.80, 0.70, 0.56), 0.35 + 0.3 * B.g);
        brick = mix(brick, vec3(0.60, 0.50, 0.40), joint * 0.7);
        brick = mix(brick, soil, smoothstep(0.7, 0.85, B.a * 0.8 + Cc.b * 0.3) * 0.8);
        vec3 c = mix(soil, brick, pave);
        // the normal of the clay: grain, the pebbles, the runnels' banks, the cracks' curled plates, the ruts' banks
        vec3 dn = texture2D(uDetailN, p * 0.6).xyz * 2.0 - 1.0, dn2 = texture2D(uDetailN, p * 2.3 + 0.11).xyz * 2.0 - 1.0;
        gN = vec3(dn.x, 0.0, dn.y) * 0.6 * near + vec3(dn2.x, 0.0, dn2.y) * 0.9 * close;
        gN +=vec3(ck.a - 0.5, 0.0, ck.b - 0.5) * crust * 0.25;
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        c = mix(c, vec3(lum) * vec3(1.08, 0.88, 0.7), 0.5 * uNight);
        diffuseColor.rgb = c;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(normal + (viewMatrix * vec4(gN.x, 0.0, gN.z, 0.0)).xyz);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          // the floodlights on the base course spill a little light on the court below them
          float dd = max(abs(vW.x), abs(vW.z));
          float sAlong = abs(vW.x) > abs(vW.z) ? vW.z : vW.x;
          float sl = mod(sAlong + ${LV[1].half.toFixed(2)}, ${P1.toFixed(4)}) - ${(P1 / 2).toFixed(4)};
          float g = exp(-max(dd - ${LV[0].half.toFixed(2)}, 0.0) / 1.6) * step(${LV[0].half.toFixed(2)}, dd);
          float pool = exp(-sl * sl / 2.5);
          totalEmissiveRadiance += uNight * vec3(1.0, 0.68, 0.4) * diffuseColor.rgb * g * (0.15 + 0.85 * pool) * 0.9;
        }`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader);
  };
  mat.customProgramCacheKey = () => 'cz-ground2';
  const make = (size, seg, holeHalf, cx = 0, cz = 0) => {
    const g = new PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2); g.translate(cx, 0, cz);
    const pp = g.attributes.position;
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), z = pp.getZ(i);
      let y = groundHeight(gn, gn2, court, x, z);
      if (holeHalf && Math.abs(x) < holeHalf - 2 && Math.abs(z) < holeHalf - 2) y -= 3;
      pp.setY(i, y);
    }
    g.computeVertexNormals();
    const m = new Mesh(g, mat); m.receiveShadow = true; return m;
  };
  return [make(420, 280, 0), make(3200, 160, 210)];
}

// ---------------------------------------------------------------- plants
function windy(m, key, k = 1) {
  m.onBeforeCompile = (sh) => {
    addUniforms(sh);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\n${HEAD}\n${WIND}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          vec3 wp = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          float bend = max(position.y, 0.0); bend *= bend * ${k.toFixed(3)};
          transformed.xz += windAt(wp) * bend;
        }`);
    sh.fragmentShader = hazeFrag(sh.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}`));
  };
  m.customProgramCacheKey = () => key;
  return m;
}

// a clump of dry grass: many thin, curving blades from one root, straw-coloured at the tips, greyer at the base
function tuftGeometry(R, blades = 20) {
  const P = [], Cl = [];
  for (let i = 0; i < blades; i++) {
    const a = R() * Math.PI * 2, lean = 0.15 + R() * 0.55, h = 0.14 + R() * 0.3, w = 0.006 + R() * 0.006;
    const r0 = R() * 0.06, ca = Math.cos(a), sa = Math.sin(a);
    const bx = ca * r0, bz = sa * r0, px = -sa * w, pz = ca * w;
    const mx = bx + ca * lean * h * 0.35, mz = bz + sa * lean * h * 0.35, my = h * 0.55;
    const tx = bx + ca * lean * h * 1.1, tz = bz + sa * lean * h * 1.1, ty = h * (0.9 - lean * 0.3);
    const v = [[bx - px, 0, bz - pz], [bx + px, 0, bz + pz], [mx - px * 0.7, my, mz - pz * 0.7], [mx + px * 0.7, my, mz + pz * 0.7], [tx, ty, tz]];
    const cs = [0.55, 0.55, 0.85, 0.85, 1.1];
    for (const t of [[0, 1, 2], [1, 3, 2], [2, 3, 4]]) for (const j of t) { P.push(...v[j]); Cl.push(cs[j], cs[j], cs[j]); }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(P, 3));
  g.setAttribute('color', new Float32BufferAttribute(Cl, 3));
  g.computeVertexNormals();
  // light the blades as if their normals pointed up and out (thin grass is lit from all sides)
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { n.setY(i, Math.abs(n.getY(i)) + 0.8); }
  return g;
}

export function plants(scene, { R, gn, gn2, court, encl, avoid, cams }) {
  const o = new Object3D(), c = new Color();
  const gh = (x, z) => groundHeight(gn, gn2, court, x, z);
  const blocked = (x, z) => avoid.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1) || cams.some(([cx, cz]) => (x - cx) ** 2 + (z - cz) ** 2 < 30);
  // clumps of dry grass, in natural patches: cluster centres where a broad noise allows, a few tufts round each
  const tm = windy(new MeshStandardMaterial({ color: 0xffffff, roughness: 1, side: DoubleSide, vertexColors: true }), 'cz-tuft2', 1.6);
  const N = 9000, tufts = new InstancedMesh(tuftGeometry(R), tm, N); let n = 0;
  for (let tries = 0; tries < 16000 && n < N; tries++) {
    // centres: half near the cameras (the foreground), the rest over the inner enclosure
    let x, z;
    if (tries % 2) { const cm = cams[tries % cams.length], a = R() * 6.28, rr = 3 + Math.pow(R(), 0.7) * 70; x = cm[0] + Math.cos(a) * rr; z = cm[1] + Math.sin(a) * rr; }
    else { x = -40 + R() * 260; z = -40 + R() * 260; }
    const d = Math.max(Math.abs(x), Math.abs(z));
    if (d < court + 2 || d > encl + 40 || Math.abs(d - encl) < 2.2 || blocked(x, z)) continue;
    const dens = smooth(0.42, 0.72, fbm2(gn, x * 0.04 + 4, z * 0.04, 3) * 0.5 + 0.5);
    if (R() > dens * 0.75) continue;
    const k = 1 + Math.floor(R() * R() * 12), rad = 0.3 + R() * 1.6;
    const dry = R();
    for (let j = 0; j < k && n < N; j++) {
      const a = R() * 6.28, rr = Math.sqrt(R()) * rad, tx = x + Math.cos(a) * rr, tz = z + Math.sin(a) * rr;
      if (blocked(tx, tz)) continue;
      const s = 0.35 + R() * R() * 0.8;
      o.position.set(tx, gh(tx, tz), tz); o.rotation.set(0, R() * 6.28, 0); o.scale.set(s * 1.2, s * (0.4 + R() * 0.5), s * 1.2); o.updateMatrix();
      tufts.setMatrixAt(n, o.matrix);
      c.setRGB(0.70, 0.62, 0.44).lerp(new Color(0.36, 0.48, 0.20), dry < 0.25 ? 0.9 : dry * 0.4).multiplyScalar(0.8 + R() * 0.3); tufts.setColorAt(n, c); n++;
    }
  }
  for (let t = 0; t < 7000 && n < N; t++) {      // the near ground: clumps among the pebbles a few metres off
    const cm = cams[t % cams.length], a = R() * 6.28, rr = 3.5 + Math.pow(R(), 1.3) * 30, x = cm[0] + Math.cos(a) * rr, z = cm[1] + Math.sin(a) * rr;
    if (blocked(x, z) || R() > 0.1 + 0.8 * smooth(0.4, 0.7, fbm2(gn, x * 0.09, z * 0.09 + 3, 3) * 0.5 + 0.5)) continue;
    const s = 0.35 + R() * R() * 0.7;
    o.position.set(x, gh(x, z), z); o.rotation.set(0, R() * 6.28, 0); o.scale.set(s * 1.2, s * (0.4 + R() * 0.5), s * 1.2); o.updateMatrix(); tufts.setMatrixAt(n, o.matrix);
    c.setRGB(0.74, 0.65, 0.45).lerp(new Color(0.52, 0.53, 0.37), R() * 0.7).multiplyScalar(0.75 + R() * 0.35); tufts.setColorAt(n, c); n++;
  }
  for (let t = 0; t < 120 && n < N; t++) {       // just in front of the main view: a few big clumps, unevenly spread
    const cm = cams[0], a = Math.atan2(-cm[1], -cm[0]) + (R() - 0.5) * 1.1, rr = 6 + R() * 12, x = cm[0] + Math.cos(a) * rr, z = cm[1] + Math.sin(a) * rr;
    if (blocked(x, z) || fbm2(gn, x * 0.15, z * 0.15 + 5, 2) < -0.05) continue;
    const s = 0.6 + R() * 0.8;
    o.position.set(x, gh(x, z), z); o.rotation.set(0, R() * 6.28, 0); o.scale.set(s, s * (0.6 + R() * 0.6), s); o.updateMatrix(); tufts.setMatrixAt(n, o.matrix);
    c.setRGB(0.72, 0.63, 0.44).lerp(new Color(0.5, 0.5, 0.36), R() * 0.7).multiplyScalar(0.7 + R() * 0.35); tufts.setColorAt(n, c); n++;
  }
  tufts.count = n; tufts.receiveShadow = true; scene.add(tufts);

  // a few low green shrubs (camel-thorn and young prosopis) and grey-green saltbush, round and lumpy
  // each shrub: a dozen small, spiky lumps of twigs and leaves heaped into one mound, darker inside
  const sh = (() => {
    const P = [], Cl = [], Nn = [];
    for (let b = 0; b < 16; b++) {
      const a = R() * 6.28, rr = Math.sqrt(R()) * 0.7, cx = Math.cos(a) * rr, cz = Math.sin(a) * rr, cy = 0.25 + (0.7 - rr) * 0.6 * R(), s = 0.25 + R() * 0.25;
      const g = new IcosahedronGeometry(1, 2).toNonIndexed(), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.45 * (Math.sin(x * 13 + b) * Math.cos(z * 11 + y * 7));
        P.push(cx + x * s * k, Math.max(0, cy + y * s * k * 0.8), cz + z * s * k);
        const sh = 0.55 + 0.45 * Math.min(1, (cy + y * s) / 0.7); Cl.push(sh, sh, sh);
        const l = Math.hypot(x, y + 0.6, z); Nn.push(x / l, (y + 0.6) / l, z / l);   // soft, rounded shading
      }
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(Cl, 3));
    g.setAttribute('normal', new Float32BufferAttribute(Nn, 3)); return g;
  })();
  const smat = windy(new MeshStandardMaterial({ color: 0xffffff, roughness: 1, vertexColors: true }), 'cz-shrub', 0.03);
  const NS = 120, shrubs = new InstancedMesh(sh, smat, NS); let ns = 0;
  for (let t = 0; t < 3000 && ns < NS; t++) {
    const cm = cams[t % cams.length], a = R() * 6.28, rr = 4 + Math.pow(R(), 0.8) * 120;
    const x = t % 3 ? cm[0] + Math.cos(a) * rr : -40 + R() * 260, z = t % 3 ? cm[1] + Math.sin(a) * rr : -40 + R() * 260;
    const d = Math.max(Math.abs(x), Math.abs(z));
    if (d < court + 3 || Math.abs(d - encl) < 3 || blocked(x, z)) continue;
    const w = 0.15 + R() * 0.3;
    o.position.set(x, gh(x, z) + w * 0.05, z); o.rotation.set(0, R() * 6.28, 0); o.scale.set(w * (0.9 + R() * 0.4), w * (0.45 + R() * 0.3), w * (0.9 + R() * 0.4)); o.updateMatrix();
    shrubs.setMatrixAt(ns, o.matrix);
    const green = R() < 0.6;
    c.setRGB(...(green ? [0.22, 0.38, 0.10] : [0.40, 0.44, 0.28])).multiplyScalar(0.7 + R() * 0.4); shrubs.setColorAt(ns, c); ns++;
  }
  shrubs.count = ns; shrubs.castShadow = true; shrubs.receiveShadow = true; scene.add(shrubs);

  // thorn (konar) trees and tamarisk on the plain: round, dark olive crowns on short trunks
  const crown = new IcosahedronGeometry(1, 2);
  { const p = crown.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.22 * Math.sin(x * 5 + z * 3) * Math.cos(y * 4); p.setXYZ(i, x * k * 1.25, y * k * 0.72, z * k * 1.25); } crown.computeVertexNormals(); }
  const cm = windy(new MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), 'cz-crown', 0.004);
  const trees = [];
  for (let i = 0; i < 70; i++) {
    const ang = MathUtils.degToRad(100 + R() * 260), r = 260 + R() * 900;
    trees.push([Math.cos(ang) * r * 0.7 - 120, Math.sin(ang) * r * 0.7 - 120, 1.2 + R() * 2.6]);
  }
  trees.push([-170, -230, 3.5], [60, -330, 4.2], [170, -190, 3], [-260, -60, 2.8], [235, 40, 2.4], [-60, 230, 2.2]);
  const ci = new InstancedMesh(crown, cm, trees.length), tr = new InstancedMesh(new CylinderGeometry(0.15, 0.25, 1, 5), new MeshStandardMaterial({ color: 0x4a3c2e, roughness: 1 }), trees.length);
  trees.forEach(([x, z, s], i) => {
    o.position.set(x, s * 1.25, z); o.rotation.set(0, R() * 6, 0); o.scale.set(s, s, s); o.updateMatrix(); ci.setMatrixAt(i, o.matrix);
    c.setRGB(0.27, 0.31, 0.18).multiplyScalar(0.8 + R() * 0.4); ci.setColorAt(i, c);
    o.position.set(x, s * 0.4, z); o.scale.set(s * 0.6, s * 0.8, s * 0.6); o.updateMatrix(); tr.setMatrixAt(i, o.matrix);
  });
  ci.castShadow = true; scene.add(ci, tr);

  // date palms: a few, far off by the villages, their fronds drooping from the crown
  const palms = [[-420, -520], [-405, -545], [-440, -530], [-390, -500], [520, -620], [540, -600], [-700, -200], [-690, -230], [300, -900]];
  const trunk = new CylinderGeometry(0.22, 0.3, 1, 6); trunk.translate(0, 0.5, 0);
  const pt = new InstancedMesh(trunk, new MeshStandardMaterial({ color: 0x5b4a39, roughness: 1 }), palms.length);
  const frond = new ConeGeometry(0.5, 4.2, 4, 1, true); frond.translate(0, 2.1, 0); frond.scale(1, 1, 0.25);
  const fm = windy(new MeshStandardMaterial({ color: 0x3e4a26, roughness: 1, side: DoubleSide }), 'cz-frond', 0.02);
  const pf = new InstancedMesh(frond, fm, palms.length * 12); let k = 0;
  palms.forEach(([x, z]) => {
    const h = 9 + R() * 7, i = k / 12;
    o.position.set(x, 0, z); o.rotation.set((R() - 0.5) * 0.12, 0, (R() - 0.5) * 0.12); o.scale.set(1, h, 1); o.updateMatrix(); pt.setMatrixAt(i, o.matrix);
    for (let j = 0; j < 12; j++) {
      o.position.set(x, h, z); o.rotation.set(0, (j / 12) * 6.28 + R() * 0.3, 0); o.rotateX(MathUtils.degToRad(50 + (j % 3) * 25 + R() * 10));
      o.scale.setScalar(0.9 + R() * 0.3); o.updateMatrix(); pf.setMatrixAt(k++, o.matrix);
    }
  });
  scene.add(pt, pf);
}

// pebbles and brick fragments on the ground round the cameras and the ruins: [x, y, z, size] for rubbleMesh
export function groundBits(R, { gn, gn2, court, cams, ruins }) {
  const out = [];
  for (const cm of cams) for (let i = 0; i < 3500; i++) {
    const a = R() * 6.28, rr = 1.5 + Math.pow(R(), 1.8) * 40, x = cm[0] + Math.cos(a) * rr, z = cm[1] + Math.sin(a) * rr;
    if (Math.max(Math.abs(x), Math.abs(z)) < court) continue;
    out.push([x, groundHeight(gn, gn2, court, x, z) - 0.02, z, 0.05 + Math.pow(R(), 3) * 0.28, R() < 0.55 ? 1 : 2]);
  }
  for (const [x0, z0, x1, z1] of ruins) for (let i = 0; i < 45; i++) {     // fallen brick at the foot of a ruined wall
    const alongX = x1 - x0 > z1 - z0, t = R(), off = (R() < 0.5 ? -1 : 1) * (0.6 + Math.pow(R(), 2.5) * 1.2);
    const x = alongX ? x0 + (x1 - x0) * t : (x0 + x1) / 2 + off, z = alongX ? (z0 + z1) / 2 + off : z0 + (z1 - z0) * t;
    out.push([x, groundHeight(gn, gn2, court, x, z) - 0.04, z, 0.12 + R() * 0.3]);
  }
  return out;
}

export { LAMP_D };

// earth slumped against the low ruined walls (r18, r28, r36): each wall stands half-buried in a rounded bank of
// washed-down mud brick and dust, highest against the wall and dying out a metre or two from it. One mesh, drawn
// with the ground's own material so the bank and the plain are one soil.
export function ruinBanks(mat, ruins, gh, gn) {
  const P = [], I = [];
  for (const [x0, z0, x1, z1, h] of ruins) {
    const m = 1.2, step = 0.2, ax = x0 - m, az = z0 - m;
    const nx = Math.ceil((x1 - x0 + 2 * m) / step), nz = Math.ceil((z1 - z0 + 2 * m) / step), base = P.length / 3;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = ax + i * step, z = az + j * step;
      const dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1), d = Math.hypot(dx, dz);
      const w = 0.4 + 0.35 * (0.5 + 0.5 * fbm2(gn, x * 0.3, z * 0.3, 2));
      const t = Math.max(0, 1 - d / w), bank = h * (0.22 + 0.15 * fbm2(gn, x * 0.5 + 9, z * 0.5, 2)) * t * t * (3 - 2 * t);
      const edge = i === 0 || j === 0 || i === nx || j === nz;
      P.push(x, gh(x, z) + bank - (edge ? 0.06 : 0.005), z);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = base + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
      I.push(a, c, b, b, c, d);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const mesh = new Mesh(g, mat); mesh.receiveShadow = true;
  return mesh;
}
