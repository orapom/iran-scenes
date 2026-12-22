// Najaf round the shrine, seen over the courtyard's walls (a08, b03, b07, b10, b11): the plain at 0.6 m over the
// courtyard, the packed low old town of tan brick and render on the north, east and south, hotels of 8 to 12 storeys
// here and there, water tanks on the roofs, and on the west the long tiled wall of the Sahn Fatimah expansion with its
// upper court (its mass only: the expansion itself is for a later stage). A backdrop: the streets are not the real ones.
import { Group, Mesh, PlaneGeometry, BoxGeometry, InstancedMesh, Object3D, MeshStandardMaterial, MeshBasicMaterial, Color, CanvasTexture, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/city', name: { fa: 'شهر پیرامون حرم', en: 'The city round the shrine' },
  kind: 'terrain', place: 'imam-ali-shrine', made: 'code',
  size: { w: 1600, d: 1600, h: 42 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#surroundings', 'reference photos a08, b03, b07, b10 (SOURCES.md)'],
  budget: { tris: 90000 },
};

// three kinds of front (rendered flats, concrete hotels, brick), each sheet with four different fronts side by side, 17 m wide
// and eight floors (26 m) high: [bays, window width, height, foot over the floor, what: w window, p pair, b balcony, g glass band, x often blank]
const FRONTS = [[[5, 0.42, 0.42, 0.3, 'w'], [4, 0.6, 0.62, 0.14, 'b'], [6, 0.3, 0.3, 0.42, 'x'], [3, 0.5, 0.5, 0.28, 'p']],
  [[8, 0.86, 0.46, 0.3, 'g'], [5, 0.74, 0.7, 0.12, 'b'], [10, 0.62, 0.8, 0.1, 'w'], [4, 0.7, 0.5, 0.26, 'p']],
  [[5, 0.52, 0.58, 0.2, 'p'], [6, 0.44, 0.6, 0.2, 'w'], [3, 0.7, 0.6, 0.14, 'b'], [7, 0.34, 0.4, 0.34, 'x']]];
// dusty grey-beige render, grey concrete, dull brick (b10, a08)
const WALL = [['#cbb798', '#bfa988', '#d1c2a6', '#b39d7e'], ['#b9b3a6', '#c6bca9', '#a8a59e', '#b8ac98'], ['#a88668', '#b59a7a', '#9a7a60', '#ad9474']];
// dust in the air, thicker with distance than the scene's own fog, which is thin for the shrine's sake
const dusty = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', `#include <fog_fragment>
  #ifdef USE_FOG
  { vec3 dust = mix(fogColor, vec3(dot(fogColor, vec3(0.3333))) * vec3(1.02, 1.0, 0.96), 0.6); gl_FragColor.rgb = mix(gl_FragColor.rgb, dust, 0.8 * (1.0 - exp(-max(0.0, vFogDepth - 70.0) * 0.0032))); }
  #endif`); };
function facade(kind, night) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), R = rng(5 + kind * 17), r = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, day = (...a) => { if (!night) r(...a); };
  FRONTS[kind].forEach(([bays, ww, wh, foot, what], s) => { const x0 = s * 256, b = 244 / bays; g.save(); g.beginPath(); g.rect(x0, 0, 256, 512); g.clip(); r(night ? '#000' : WALL[kind][s], x0, 0, 256, 512);
    if (kind === 2) for (let y = 0; y < 512; y += 5) day('rgba(70,45,30,0.14)', x0, y, 256, 1);
    for (let i = 0; i < 50; i++) { const q = [R(), R(), R(), R(), R(), R()]; day(`rgba(${q[0] < 0.5 ? '70,60,48' : '235,228,212'},${0.03 + q[1] * 0.07})`, x0 + q[2] * 256, q[3] * 512, 4 + q[4] * 40, 10 + q[5] * 80); }
    for (let j = 0; j < 8; j++) { const y = j * 64, h = wh * 64, t = y + 64 - foot * 64 - h; if (what === 'g') { day('#7d8387', x0, t - 2, 256, h + 4); day('#d9d5cb', x0, t + h + 4, 256, 7); } else if (s % 2) day('rgba(60,50,40,0.22)', x0, y + 62, 256, 2);
      for (let i = 0; i < bays; i++) { const q = [R(), R(), R(), R(), R()], w = b * ww, x = x0 + 6 + i * b + (b - w) / 2; if (what === 'x' && q[0] < 0.4) continue;
        const lit = q[1] < 0.18 ? (q[2] < 0.7 ? '#e8b46a' : '#cfe0ff') : '#000', glass = kind === 1 ? ['#4c565e', '#626d74', '#59666f'][Math.floor(q[2] * 3)] : ['#4a4640', '#5f5a54', '#575f63'][Math.floor(q[2] * 3)];
        if (what !== 'g') day('rgba(238,230,212,0.75)', x - 2, t - 2, w + 4, h + 4);
        if (what === 'p') { r(night ? lit : glass, x, t, w * 0.45, h); r(night ? lit : glass, x + w * 0.55, t, w * 0.45, h); } else r(night ? lit : glass, x, t, w, h);
        day('rgba(20,20,22,0.35)', x, t, w, 3); if (q[3] < 0.3) day('#d2c8b2', x, t, w, h * (0.25 + q[4] * 0.5));
        if (what === 'b') { day('#4a443c', x - 3, t + h * 0.55, w + 6, 2); day(q[4] < 0.3 ? '#8d9a94' : '#ddd5c4', x - 3, t + h * 0.6, w + 6, h * 0.4 + 5); day('rgba(40,35,30,0.4)', x - 3, t + h + 5, w + 6, 3); }
        else if (q[4] < 0.3 && what !== 'g') { day('#e9e6de', x + 2, t + h + 4, 12, 7); day('rgba(60,50,40,0.3)', x + 3, t + h + 11, 10, 4); } } }
    g.restore(); });
  r(night ? '#000' : '#b9b0a0', 0, 484, 6, 28);   // the plain corner the roofs take their colour from
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.anisotropy = 4; return t;
}

export function build(ctx) {
  const { U } = shared(ctx), g = new Group(), R = rng(1202), d = new Object3D(), list = [], c = new Color(); g.name = 'city';
  const ground = new Mesh(new PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2).translate(0, 0.5, 0), new MeshStandardMaterial({ color: '#ab9d84', roughness: 1 })); ground.material.onBeforeCompile = dusty;
  { // leave out the shrine's own ground: four strips round it
    const S = [[-3000, -140, -3000, 3000], [160, 3000, -3000, 3000], [-140, 160, -3000, -150], [-140, 160, 150, 3000]];
    ground.geometry = mergeGeometries(S.map(([a, b, e, f]) => new PlaneGeometry(b - a, f - e).rotateX(-Math.PI / 2).translate((a + b) / 2, 0.55, (e + f) / 2)));
  } g.add(ground);
  const step = 15;
  for (let x = -760; x < 760; x += step) for (let z = -760; z < 760; z += step) {
    const px = x + R() * 6, pz = z + R() * 6, r = Math.max(Math.abs(px - 12), Math.abs(pz)), far = Math.hypot(px, pz);
    if ((px > -92 && px < 112 && pz > -124 && pz < 90) || (px < -40 && Math.abs(pz) < 82 && px > -330) || Math.abs(pz + 2) < 9 && px > 0 || Math.abs(pz + 90) < 10 && px > 80) continue;   // the shrine and its tents, Sahn Fatimah, the bazaar street
    if (R() < far / 950) continue;
    const tall = R() < (r < 200 ? 0.09 : 0.03), h = tall ? 13 + R() * 7 : 3.6 + R() * R() * 9;   // a low town; a few hotels of four to six storeys stand over it (a08, b10)
    list.push([px, pz, 10 + R() * 7, h, 10 + R() * 7, R()]);
  }
  const box = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), mats = [0, 1, 2].map((k) => new MeshStandardMaterial({ map: facade(k, false), roughness: 0.95, emissiveMap: facade(k, true), emissive: '#ffffff', emissiveIntensity: 0 }));
  // windows by world size on the sides, a plain roof
  for (const mat of mats) mat.onBeforeCompile = (s) => { dusty(s);
    s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      #ifdef USE_INSTANCING
      { vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vec2 at = instanceMatrix[3].xz; float side = step(0.5, abs(normal.x)), q = fract(sin(dot(at, vec2(12.99, 78.23))) * 437.5), front = mod(floor(q * 4.0) + side * floor(1.0 + fract(q * 13.0) * 1.9), 4.0);
        vec2 w = abs(normal.y) > 0.5 ? vec2(0.003, 0.02) : vec2((front + 0.004 + uv.x * min(0.99, mix(sc.x, sc.z, side) / 17.0)) / 4.0, uv.y * sc.y / 26.0 * (0.85 + 0.3 * fract(q * 29.0)) + floor(q * 61.0) / 8.0); vMapUv = w; vEmissiveMapUv = w; }
      #endif`);
  };
  const kindOf = ([, , , h, , k]) => (h > 13 ? (k < 0.62 ? 1 : k < 0.9 ? 0 : 2) : k < 0.68 ? 0 : k < 0.86 ? 2 : 1);
  mats.forEach((mat, q) => { const L = list.filter((b) => kindOf(b) === q), B = new InstancedMesh(box, mat, L.length); L.forEach(([x, z, w, h, l, k], i) => { d.position.set(x, 0.5, z); d.scale.set(w, h, l); d.updateMatrix(); B.setMatrixAt(i, d.matrix); B.setColorAt(i, c.set(['#eee8dc', '#dccfb8', '#f2eee6', '#cfc0a8', '#e0d2ba', '#cccac4', '#eadfcc'][Math.floor((k * 53) % 1 * 7)]).multiplyScalar(0.9 + 0.3 * ((k * 17) % 1))); }); g.add(B); });
  // on the near roofs, all one instanced box: parapets, stair heads, one to four water tanks, sheds, and balconies up the fronts (b10, a08)
  const near = list.filter(([x, z]) => Math.hypot(x, z) < 320), bits = [], put = (x, y, z, w, h, l, col) => bits.push([x, y, z, w, h, l, col]);
  for (const [x, z, w, h, l, k] of near) { const f = (n) => (k * n) % 1, y = 0.5 + h, wall = ['#cbbda3', '#bcab90', '#d6ccba'][Math.floor(f(31) * 3)], close = Math.hypot(x, z) < 230;
    if (close && f(19) < 0.75) { const p = 0.5 + f(23) * 0.8; for (const s of [-1, 1]) { put(x + s * (w / 2 - 0.12), y, z, 0.26, p, l, wall); put(x, y, z + s * (l / 2 - 0.12), w, p, 0.26, wall); } }
    if (h < 15) put(x + w * (f(7) - 0.5) * 0.5, y, z + l * (f(11) - 0.5) * 0.5, 2.4 + f(13) * 2, 2.1 + f(17) * 0.8, 2.6 + f(5) * 2, wall);
    for (let i = 0, n = 1 + Math.floor(f(41) * 4); i < n; i++) put(x + w * (f(43 + i) - 0.5) * 0.75, y + (h < 15 ? 0.5 : 0.2), z + l * (f(59 + i * 3) - 0.5) * 0.8, 1.1, 1.2 + f(67) * 0.5, 1.1, ['#e8e8e4', '#a9b0b2', '#3f5a70', '#d9d6cc'][Math.floor(f(71 + i) * 4)]);
    if (close && f(37) < 0.55) { const s = f(83) < 0.5 ? 1 : -1, across = f(89) < 0.5, wide = 0.25 + f(97) * 0.45, off = (f(101) - 0.5) * (1 - wide), col = ['#d0ccc3', '#aea89d', '#989f9e'][Math.floor(f(103) * 3)]; for (let e = 3.6; e < h - 2; e += 3.25) across ? put(x + s * (w / 2 + 0.5), 0.5 + e, z + off * l, 1.1, 1.0, l * wide, col) : put(x + off * w, 0.5 + e, z + s * (l / 2 + 0.5), w * wide, 1.0, 1.1, col); } }
  const T = new InstancedMesh(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), bits.length); T.material.onBeforeCompile = dusty; bits.forEach(([x, y, z, w, h, l, col], i) => { d.position.set(x, y, z); d.scale.set(w, h, l); d.updateMatrix(); T.setMatrixAt(i, d.matrix); T.setColorAt(i, c.set(col)); }); g.add(T);
  // a set-back top storey on the tall ones, steel masts, and the tower crane over a half-built hotel to the west-north-west (a08)
  { const T2 = near.filter((b) => b[3] > 14 && (b[5] * 47) % 1 < 0.6), m = new InstancedMesh(box, mats[1], T2.length); T2.forEach(([x, z, w, h, l, k], i) => { d.position.set(x, 0.5 + h, z); d.scale.set(w * (0.35 + (k * 73) % 1 * 0.45), 2.6 + (k * 79) % 1 * 3.4, l * (0.4 + (k * 61) % 1 * 0.4)); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); g.add(m);
    const steel = [], S = (x, y, z, w, h, l) => steel.push(new BoxGeometry(w, h, l).translate(x, y, z)); near.filter((b) => b[5] > 0.9).forEach(([x, z, , h, , k]) => { const t = 7 + (k * 37 % 1) * 16; S(x, h + t / 2, z, 0.22, t, 0.22); S(x, h + t * 0.8, z, 1.6, 0.1, 0.1); S(x, h + t * 0.93, z, 0.1, 0.1, 1.2); });   // masts of 7 to 23 m (b10)
    const cx = -150, cz = -105; for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) S(cx + a, 22, cz + b, 0.22, 43, 0.22); for (let y = 2; y < 43; y += 2.2) { S(cx, y, cz - 0.8, 1.6, 0.14, 0.14); S(cx, y, cz + 0.8, 1.6, 0.14, 0.14); S(cx - 0.8, y, cz, 0.14, 0.14, 1.6); S(cx + 0.8, y, cz, 0.14, 0.14, 1.6); } S(cx, 44, cz + 12, 0.9, 0.9, 46); S(cx, 48, cz, 0.3, 8, 0.3); S(cx, 43, cz - 9, 1.6, 1.8, 3); S(cx, 32, cz + 26, 0.08, 23, 0.08);
    g.add(new Mesh(mergeGeometries(steel), new MeshStandardMaterial({ color: '#8f8a80', roughness: 0.7 }))); }
  // west of the town the belt of palms along the low ground and the pale water of the Najaf sea to the horizon (b08, b03): far flat
  // bands in the colours the haze leaves them; how far off each begins is read on b08 only (grade D)
  const SKY = { value: new Color('#dcd6c8') };   // from the ground and the roofs the haze hides them: a strip there read as a mistake
  const far = [['#8d9384', '#0c1014', -2100, -1500, 7], ['#b9c3c8', '#12171f', -3700, -2100, 5]].map(([day, night, x0, x1, y]) => { const m = new Mesh(new PlaneGeometry(x1 - x0, 5200).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, 300), new MeshBasicMaterial({ color: day, fog: false })); m.material.onBeforeCompile = (s) => { s.uniforms.uFar = SKY; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uFar;').replace('#include <opaque_fragment>', 'outgoingLight = mix(uFar, outgoingLight, 0.9 * smoothstep(45.0, 110.0, cameraPosition.y));\n#include <opaque_fragment>'); }; m.userData.tones = [new Color(day), new Color(night)]; g.add(m); return m; });
  g.traverse((o) => { o.userData.noCollide = true; });
  g.userData.applyColors = (col, n = 0) => { if (col?.sky3) SKY.value.copy(col.sky3); for (const m of mats) m.emissiveIntensity = 0.75 * U.uLamp.value; for (const m of far) { m.visible = n < 0.6; m.material.color.copy(m.userData.tones[0]).lerp(m.userData.tones[1], n); if (col?.sky3) m.material.color.lerp(col.sky3, 0.68 - 0.3 * n); } };
  return g;
}
