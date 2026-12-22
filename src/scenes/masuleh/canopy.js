// The far Hyrcanian forest as a real canopy: every tree a crown in 3D, made of two to four lumps of leaves (each a
// sphere pushed out of round by noise), so the slope reads as a deep, dense roof of rounded crowns that the sun lights
// on one side and shades on the other, with dark gaps between them. The lumps carry a drawn texture of leaf clusters,
// used as colour and as a bump map (so each crown is grainy with clumps, not smooth), and their lower and inner parts are
// darkened. A few crown shapes, instanced: one draw each, near crowns first so the depth test skips what they hide.
import {
  CanvasTexture, SRGBColorSpace, RepeatWrapping, IcosahedronGeometry, BufferGeometry, Float32BufferAttribute, InstancedMesh, PlaneGeometry, InstancedBufferAttribute,
  MeshStandardMaterial, Object3D, Color, LinearMipmapLinearFilter,
} from 'three';
import { rng } from '../../tex.js';
import { leafTexture } from './trees3d.js';

const MathClamp = (v) => Math.max(-1, Math.min(1, v));
// a tiling texture of leaf clusters: bright round clumps with dark gaps (colour), the same as height (bump)
function clumpTextures(S = 256) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(4401);
  g.fillStyle = '#2c2c2a'; g.fillRect(0, 0, S, S);
  const blob = (x, y, R, L) => {
    for (const [ox, oy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S], [S, S], [-S, -S], [S, -S], [-S, S]]) {
      const gr = g.createRadialGradient(x + ox - R * 0.3, y + oy - R * 0.35, R * 0.1, x + ox, y + oy, R);
      gr.addColorStop(0, `rgb(${L},${L},${L})`); gr.addColorStop(0.7, `rgb(${L * 0.7 | 0},${L * 0.7 | 0},${L * 0.7 | 0})`); gr.addColorStop(1, 'rgba(40,40,40,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x + ox, y + oy, R, 0, Math.PI * 2); g.fill();
    }
  };
  // leaf clusters, not pebbles: each a ragged spray of small clumps of its own brightness, with dark holes between
  for (let k = 0; k < 120; k++) {
    const cx = r() * S, cy = r() * S, L = 120 + r() * 120 | 0, n = 4 + (r() * 6 | 0), spread = 7 + r() * 12;
    for (let j = 0; j < n; j++) { const a = r() * 6.28, d = r() * spread; blob(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, 3 + r() * 7, L + (r() * 40 - 20) | 0); }
  }
  // dark holes in the canopy where one sees into the shade
  for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(22,24,20,${0.5 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * S, r() * S, 1.5 + r() * 4, 1 + r() * 3, r() * 3, 0, 6.28); g.fill(); }
  // fine leaf grain on top
  for (let k = 0; k < 5000; k++) { const L = 120 + r() * 135 | 0; g.fillStyle = `rgba(${L},${L},${L},0.35)`; g.fillRect(r() * S, r() * S, 1 + r() * 2, 1 + r() * 2); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4;
  const map = t.clone(); map.colorSpace = SRGBColorSpace; map.needsUpdate = true;
  return { map, bump: t };
}

// one crown shape: n lumps around a middle, merged; vertex colour = occlusion (low and inner parts dark)
function crownGeometry(seed, lumps, detail) {
  const r = rng(seed), P = [], N = [], UV = [], C = [], I = [];
  const parts = [{ c: [0, 0, 0], s: [1, 0.85, 1] }];
  for (let k = 1; k < lumps; k++) {
    const a = r() * Math.PI * 2, d = 0.42 + r() * 0.25;
    parts.push({ c: [Math.cos(a) * d, (r() - 0.35) * 0.45, Math.sin(a) * d * 0.8], s: [0.55 + r() * 0.2, 0.5 + r() * 0.2, 0.55 + r() * 0.2] });
  }
  let base = 0;
  for (const p of parts) {
    const g = new IcosahedronGeometry(1, detail), pos = g.attributes.position, ph = r() * 10;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const bump = 1 + 0.16 * Math.sin(x * 3.1 + ph) * Math.sin(y * 2.7 + ph * 1.3) * Math.sin(z * 3.3 + ph * 0.7) + 0.08 * Math.sin(x * 7 + y * 5 + ph);
      const flat = y < -0.3 ? 0.75 + 0.25 * (1 + y) : 1;       // the underside is flatter
      x *= bump; y *= bump * flat; z *= bump;
      const X = p.c[0] + x * p.s[0], Y = p.c[1] + y * p.s[1], Z = p.c[2] + z * p.s[2];
      P.push(X, Y, Z);
      const nl = Math.hypot(x / p.s[0], y / p.s[1], z / p.s[2]) || 1; N.push(x / p.s[0] / nl, y / p.s[1] / nl + 0.15, z / p.s[2] / nl);
      UV.push((X + Z * 0.63) * 0.9 + p.c[1], (Y + Z * 0.41) * 0.9 + p.c[0]);   // laid flat across the crown: no pinched poles
      const ao = Math.min(1, 0.42 + 0.5 * (Y * 0.5 + 0.55) + 0.25 * Math.hypot(X, Z));
      C.push(ao, ao, ao);
    }
    const idx = g.index ? g.index.array : null;
    if (idx) for (const v of idx) I.push(base + v); else for (let i = 0; i < pos.count; i++) I.push(base + i);
    base += pos.count;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new Float32BufferAttribute(UV, 2)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(I);
  g.normalizeNormals();
  return g;
}

export function canopy(patchMist) {
  const { map, bump } = clumpTextures();
  const uniforms = { uTime: { value: 0 } };
  const mat = new MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 0.55, vertexColors: true, roughness: 0.92, metalness: 0 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        float sway = sin(uTime * 0.7 + ip.x * 0.11 + ip.z * 0.07) * 0.7 + sin(uTime * 1.9 + ip.x * 0.5) * 0.3;
        transformed.x += sway * 0.035 * max(0.0, position.y + 0.6);`)
      // the view never turns, so the leaf texture is laid in the plane that faces the eye from each crown: even grain on every crown,
      // no stretching round the sides; each crown takes its own piece of the texture
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 cw = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
        vec3 cdir = normalize((modelMatrix * vec4(ip, 1.0)).xyz - cameraPosition), crt = normalize(cross(cdir, vec3(0.0, 1.0, 0.0))), cup = cross(crt, cdir);
        vec3 crel = cw.xyz - (modelMatrix * vec4(ip, 1.0)).xyz;
        vMapUv = vec2(dot(crel, crt), dot(crel, cup)) * 0.12 + ip.xz * 0.371; vBumpMapUv = vMapUv;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directSpecular *= 0.1; reflectedLight.indirectSpecular *= 0.0;');
  };
  patchMist(mat, { key: 'canopy', steps: 2 });   // many vertices: a coarser march through the mist is enough
  // near crowns get rounder lumps, far ones the cheap shape
  const SHAPES = [
    crownGeometry(11, 3, 1), crownGeometry(23, 3, 1), crownGeometry(37, 2, 1), crownGeometry(41, 2, 1), // near
    crownGeometry(53, 1, 1), crownGeometry(67, 1, 1),                                                   // far
    crownGeometry(71, 1, 0),                                                                            // very far
  ];
  // ragged edges: sprays of leaves standing out of each crown, each a card turned to the eye, so no crown ends in a clean curve
  const leafMat = new MeshStandardMaterial({ map: leafTexture(), alphaTest: 0.42, alphaToCoverage: true, roughness: 0.9, metalness: 0 });
  leafMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; attribute vec3 aOut;')
      .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalize(mat3(viewMatrix) * normalize(aOut + vec3(0.0, 0.35, 0.0)));')
      .replace('#include <project_vertex>', `
        vec3 ip = instanceMatrix[3].xyz; float sz = length(instanceMatrix[0].xyz), ro = fract(sin(dot(ip.xz, vec2(12.98, 78.23))) * 43758.5) * 6.28;
        vec4 mvPosition = modelViewMatrix * vec4(ip, 1.0);
        vec2 q = vec2(position.x * cos(ro) - position.y * sin(ro), position.x * sin(ro) + position.y * cos(ro)) * sz;
        q += vec2(sin(uTime * 1.3 + ip.x), cos(uTime * 1.1 + ip.z)) * 0.05;
        mvPosition.xyz += vec3(q, 0.0); gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directSpecular *= 0.1; reflectedLight.indirectSpecular *= 0.0;');
  };
  patchMist(leafMat, { key: 'skirt', steps: 2 });
  // plant([{x, y, z, h, tint, kind}], eye): y is the ground
  function plant(scene, list, eye, farFrom = 310, veryFar = 480) {
    const d = (t) => Math.hypot(t.x - eye.x, t.z - eye.z);
    list.sort((a, b) => d(a) - d(b));
    const groups = SHAPES.map(() => []);
    const r = rng(4417);
    // the forest is closed: crowns overlap, so a third of them can go and the rest grow to fill the gaps
    for (const t of list) { const dd = d(t); groups[dd < farFrom ? Math.floor(r() * 4) : dd < veryFar ? 4 + Math.floor(r() * 2) : 6].push(t); }
    const o = new Object3D(), c = new Color(), sk = [];
    let tris = 0;
    groups.forEach((G, gi) => {
      if (!G.length) return;
      const m = new InstancedMesh(SHAPES[gi], mat, G.length);
      G.forEach((t, i) => {
        const slim = t.kind === 'alder' || t.kind === 'hornbeam' ? 0.78 : 1;
        // crowns of very different sizes: a few big old trees standing over the rest, many smaller ones under them
        const big = r() < 0.12 ? 1.45 : 0.68 + r() * 0.55, rx = t.h * (t.tall ? 0.34 : 0.44) * slim * big * (0.85 + r() * 0.3), ry = t.h * (t.tall ? 0.46 : 0.38) * big * (0.75 + r() * 0.45);
        o.position.set(t.x, t.y + t.h * 0.62 * Math.min(big, 1.2), t.z); o.rotation.set((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.15);
        o.scale.set(rx, ry, rx); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
        const v = 0.86 + r() * 0.3, hj = (r() - 0.5) * 0.1;   // each crown its own shade: some darker and bluer (alder, hornbeam), some lighter (beech)
        const ns = gi < 4 ? 9 : gi < 6 ? 4 : 0;
        for (let k = 0; k < ns; k++) { const a = r() * 6.28, e = r() * 1.5 - 0.35, ce = Math.cos(e), dx = Math.cos(a) * ce, dy = Math.sin(e), dz = Math.sin(a) * ce, up = 0.62 + 0.45 * Math.max(0, dy) + r() * 0.2; sk.push([t.x + dx * rx * 0.98, o.position.y + dy * ry * 0.95, t.z + dz * rx * 0.98, rx * (gi < 4 ? 0.95 : 1.2) * (0.7 + r() * 0.5), dx, dy, dz, t.tint[0] * 1.5 * up, t.tint[1] * 1.35 * up, t.tint[2] * 1.5 * up]); }
        m.setColorAt(i, c.setRGB(t.tint[0] * 1.7 * v * (1 + hj), t.tint[1] * 1.45 * v, t.tint[2] * 1.75 * v * (1 - hj)));   // less yellow: the photos' forest is a deep green
      });
      m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.frustumCulled = false; scene.add(m);
      tris += SHAPES[gi].index.count / 3 * G.length;
    });
    if (sk.length) {
      const g = new PlaneGeometry(1, 1), m = new InstancedMesh(g, leafMat, sk.length), out = new Float32Array(sk.length * 3);
      sk.forEach((q, i) => { o.position.set(q[0], q[1], q[2]); o.rotation.set(0, 0, 0); o.scale.setScalar(q[3]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setRGB(q[7], q[8], q[9])); out.set([q[4], q[5], q[6]], i * 3); });
      g.setAttribute('aOut', new InstancedBufferAttribute(out, 3)); m.frustumCulled = false; scene.add(m); tris += sk.length * 2;
    }
    return { tris, sprays: sk.length };
  }
  return { mat, leafMat, uniforms, plant };
}
