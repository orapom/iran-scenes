import {
  BoxGeometry, BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh, Shape, SphereGeometry, TorusGeometry,
} from 'three';
import { Masonry, tubeBetween } from './geometry.js';

export const BASIN_Z = -13.8;
export const WATER_LEVEL = 0.277;
export const APPROACH_Y = -0.42;
export const COURT_EDGE = -4.55;
// Marigold, geranium and plain green beds (lastsecond-07, ifilm-05, other-01).
const MARIGOLD = [0xf0a21c, 0xe8891a, 0xf5b52a, 0xdc7a16, 0xf2c23a];
const YELLOW = [0xf3c22c, 0xf0b11f, 0xf7d24a, 0xe9a21d];
const RED = [0xd0262c, 0xc11d2e, 0xe03a3e, 0xb3192a];
export const BEDS = [
  { x: 0, z: -7.85, rx: 1.22, rz: 0.73, height: 0.55, flowers: false },
  { x: 0, z: -18.94, rx: 1.14, rz: 0.73, height: 0.32, flowers: true, tones: YELLOW, bloom: 260, size: 0.075 },
  { x: -6.12, z: -9.43, rx: 2.45, rz: 1.12, height: 0.3, shrub: true, flowers: true, tones: YELLOW, bloom: 300, size: 0.08 },
  { x: 6.12, z: -9.39, rx: 2.53, rz: 1.12, height: 0.3, shrub: true, flowers: true, tones: MARIGOLD, bloom: 300, size: 0.085 },
  { x: -6.75, z: -18.11, rx: 2.18, rz: 1.04, height: 0.3, flowers: true, tones: RED, bloom: 170, size: 0.075 },
  { x: 6.75, z: -18.02, rx: 2.14, rz: 1.07, height: 0.38, flowers: true, tones: MARIGOLD, bloom: 280, size: 0.085 },
];
// A few small black pots of geraniums stand on the coping (other-01).
export const RIM_POTS = [
  [-2.67, -16.12], [-1.45, -16.12], [1.6, -16.12], [2.51, -16.12], [-3.08, -11.24], [3.08, -11.24],
];

// The garden-facing fountain, drawn from the reverse balcony photograph.
// The long sides flare into small round cups and the short sides carry broad lobes.
export function basinOutline(inset = 0) {
  const sx = 0.584, sz = 0.646;
  const s = new Shape();
  s.moveTo(-2.17 * sx, -4.07 * sz);
  s.bezierCurveTo(-1.95 * sx, -6.16 * sz, 1.95 * sx, -6.16 * sz, 2.17 * sx, -4.07 * sz);
  s.lineTo(5.62 * sx, -4.07 * sz);
  s.quadraticCurveTo(5.55 * sx, -1.71 * sz, 8.47 * sx, -0.48 * sz);
  s.bezierCurveTo(9.26 * sx, -1.62 * sz, 10.91 * sx, -0.83 * sz, 9.94 * sx, 0.42 * sz);
  s.quadraticCurveTo(9.24 * sx, 1.12 * sz, 8.47 * sx, 0.41 * sz);
  s.quadraticCurveTo(6.5 * sx, 1.30 * sz, 5.14 * sx, 3.70 * sz);
  s.lineTo(1.90 * sx, 3.70 * sz);
  s.bezierCurveTo(1.65 * sx, 5.26 * sz, -1.65 * sx, 5.26 * sz, -1.90 * sx, 3.70 * sz);
  s.lineTo(-5.14 * sx, 3.70 * sz);
  s.quadraticCurveTo(-6.5 * sx, 1.30 * sz, -8.47 * sx, 0.41 * sz);
  s.quadraticCurveTo(-9.24 * sx, 1.12 * sz, -9.94 * sx, 0.42 * sz);
  s.bezierCurveTo(-10.91 * sx, -0.83 * sz, -9.26 * sx, -1.62 * sz, -8.47 * sx, -0.48 * sz);
  s.quadraticCurveTo(-5.55 * sx, -1.71 * sz, -5.62 * sx, -4.07 * sz);
  s.lineTo(-2.17 * sx, -4.07 * sz);
  const edge = s.getPoints(16).slice(0, -1);
  const inner = new Shape();
  for (let i = 0; i < edge.length; i++) {
    const p = edge[i];
    const prev = edge[(i + edge.length - 1) % edge.length];
    const next = edge[(i + 1) % edge.length];
    const a = p.clone().sub(prev).normalize();
    const b = next.clone().sub(p).normalize();
    const nx = -a.y - b.y, ny = a.x + b.x;
    const length = 1 + a.dot(b);
    const offset = inset / Math.max(0.72, length);
    const x = p.x + nx * offset, y = p.y + ny * offset;
    if (i === 0) inner.moveTo(x, y);
    else inner.lineTo(x, y);
  }
  inner.closePath();
  return inner;
}

function stoneRing(b, m, outside, inside, y, z, low, tint) {
  for (let i = 0; i < outside.length - 1; i++) {
    const a = outside[i], c = outside[i + 1], d = inside[i + 1], e = inside[i];
    const at = (p, level) => [p[0], level, p[1] + z];
    b.quad(m, at(a, y), at(c, y), at(d, y), at(e, y), tint);
    b.quad(m, at(c, y), at(a, y), at(a, low), at(c, low), tint);
    b.quad(m, at(e, y), at(d, y), at(d, low), at(e, low), tint);
  }
}

// Bricks set on edge, radially, round each bed (ifilm-05, itto-13).
function curb(b, m, r, { x, z, rx, rz }) {
  const count = Math.ceil(Math.PI * (rx + rz) / 0.068);
  for (let i = 0; i < count; i++) {
    const a = Math.PI * 2 * i / count;
    const px = x + (rx + 0.08) * Math.cos(a), pz = z + (rz + 0.08) * Math.sin(a);
    const nx = Math.cos(a) / (rx + 0.08), nz = Math.sin(a) / (rz + 0.08);
    const turn = Math.atan2(nz, nx);
    const brick = new BoxGeometry(0.22, 0.1 + r() * 0.012, 0.055).rotateY(-turn + (r() - 0.5) * 0.06)
      .translate(px, 0.035 + r() * 0.01, pz);
    b.add(brick, m.brick, true, [0xb98d6c, 0xc9a07c, 0x9f7256, 0xd1ae8a, 0x8d6650][Math.floor(r() * 5)]);
  }
  b.add(new CylinderGeometry(1, 1, 0.095, 48).scale(rx, 1, rz).translate(x, -0.022, z), m.soil);
}

function globe(b, materials, x, y, z, height) {
  const { rail, window } = materials;
  const center = y + height + 0.12;
  b.add(new CylinderGeometry(0.035, 0.044, height, 8).translate(x, y + height / 2, z), rail);
  b.add(new CylinderGeometry(0.058, 0.09, 0.14, 9).translate(x, y + 0.07, z), rail);
  b.add(new CylinderGeometry(0.095, 0.053, 0.083, 10).translate(x, center - 0.145, z), rail);
  b.add(new SphereGeometry(0.143, 16, 10).translate(x, center, z), window);
  for (const angle of [0, Math.PI / 2]) {
    b.add(new TorusGeometry(0.145, 0.0075, 5, 20).rotateY(angle).translate(x, center, z), rail);
  }
  b.add(new TorusGeometry(0.146, 0.0075, 5, 20).rotateX(Math.PI / 2).translate(x, center, z), rail);
  b.add(new CylinderGeometry(0.026, 0.050, 0.046, 8).translate(x, center + 0.145, z), rail);
  return [x, center, z];
}

function bench(b, m, x, z) {
  for (const side of [-1, 1]) {
    const u = x + side * 0.74;
    for (const t of [-1, 1]) b.box(m.rail, u, 0.235, z + t * 0.24, 0.07, 0.47, 0.06);
    b.box(m.rail, u, 0.66, z - 0.24, 0.07, 0.46, 0.06);
  }
  for (let j = 0; j < 5; j++) b.box(m.wood, x, 0.46, z - 0.22 + j * 0.104, 1.87, 0.063, 0.086);
  for (let j = 0; j < 3; j++) b.box(m.wood, x, 0.59 + j * 0.125, z - 0.256, 1.87, 0.075, 0.054);
}

export function court(m, rng) {
  const a = new Group();
  a.name = 'Cobbled forecourt and basin';
  const b = new Masonry(a);
  b.box(m.soil, 0, -0.62, -16.25, 96, 0.39, 36.5);   // to z = 2; the garden's own ground goes on from there (garden-ground.js)
  b.box(m.cobble, 0, -0.17, -20.1, 66, 0.34, 31.1, 0xf2ece4);
  const pathCenter = (COURT_EDGE + 24) * 0.5;   // on from z = 24: garden-ground.js
  const pathLength = 24 - COURT_EDGE;
  b.box(m.cobble, 0, APPROACH_Y - 0.09, pathCenter, 4.1, 0.18, pathLength);
  for (const x of [-2.11, 2.11]) b.box(m.brick, x, APPROACH_Y + 0.014, pathCenter, 0.145, 0.19, pathLength, 0xe7d8c9);

  const r = rng(6081);
  for (let z = -3.69; z < 23.8; z += 0.62) {
    for (const side of [-1, 1]) {
      const x = side * (0.98 + r() * 0.018);
      b.box(m.path, x, APPROACH_Y + 0.013 + r() * 0.005, z, 0.59 + r() * 0.046, 0.04, 0.602, r() > 0.7 ? 0xbfb6a8 : 0xede3d1);
    }
    b.box(m.path, 0, APPROACH_Y + 0.011, z, 0.064, 0.035, 0.602, 0xc6ac98);
  }
  for (let z = 0.33; z < 24; z += 5.82) {
    for (const side of [-1, 1]) {
      b.add(tubeBetween(new CylinderGeometry(0.012, 0.012, 1, 5), [side * 1.99, APPROACH_Y + 0.021, z], [0, APPROACH_Y + 0.021, z + 1.83]), m.stone);
    }
  }

  // The three low brick-faced risers are offset beside the paved approach ramp.
  for (let j = 0; j < 3; j++) {
    const z = COURT_EDGE + 0.42 * (2 - j);
    const y = APPROACH_Y + 0.14 * (j + 1);
    b.box(m.brick, 0.43, (APPROACH_Y + y) / 2, z, 3.28, y - APPROACH_Y, 0.434);
    b.box(m.cobble, 0.43, y - 0.015, z, 3.29, 0.044, 0.455);
    for (let i = 0; i < 39; i++) {
      const x = -1.17 + i * 0.084;
      b.box(m.stone, x, y - 0.066, z + 0.223, 0.074, 0.116 + r() * 0.013, 0.040,
        [0x8d7769, 0xb39a83, 0xa08a74, 0xcdb39c][Math.floor(r() * 4)]);
    }
  }
  b.quad(m.cobble, [-2.04, 0, COURT_EDGE - 0.25], [-2.04, APPROACH_Y, COURT_EDGE + 1.1],
    [-1.2, APPROACH_Y, COURT_EDGE + 1.1], [-1.2, 0, COURT_EDGE - 0.25]);

  for (const bed of BEDS) curb(b, m, r, bed);
  const outer = basinOutline().getPoints(10).map(p => [p.x, -p.y]);
  const inner = basinOutline(0.15).getPoints(10).map(p => [p.x, -p.y]);
  const plinth = basinOutline(-0.10).getPoints(10).map(p => [p.x, -p.y]);
  stoneRing(b, m.stone, plinth, outer, 0.036, BASIN_Z, 0, 0xe6dbcb);
  stoneRing(b, m.stone, outer, inner, WATER_LEVEL + 0.065, BASIN_Z, 0.026, 0xffe8c8);
  const collar = basinOutline(0.063).getPoints(10).map(p => [p.x, -p.y]);
  stoneRing(b, m.path, outer, collar, WATER_LEVEL + 0.073, BASIN_Z, WATER_LEVEL + 0.013, 0xffffff);
  // the pale line that traces the basin in the paving (gardesh-03)
  const ringOut = basinOutline(-0.44).getPoints(10).map(p => [p.x, -p.y]), ringIn = basinOutline(-0.35).getPoints(10).map(p => [p.x, -p.y]);
  stoneRing(b, m.plaster, ringOut, ringIn, 0.014, BASIN_Z, 0, 0xffffff);
  const liner = basinOutline(0.164).getPoints(10).map(p => [p.x, -p.y]);
  stoneRing(b, m.liner, inner, liner, WATER_LEVEL + 0.035, BASIN_Z, 0.113, 0xededee);
  // A dark, limy tide mark just above the water on the inner face of the rim.
  const tide = basinOutline(0.152).getPoints(10).map(p => [p.x, -p.y]);
  stoneRing(b, m.stone, inner, tide, WATER_LEVEL + 0.058, BASIN_Z, WATER_LEVEL + 0.03, 0x7f776a);

  b.add(new CylinderGeometry(0.055, 0.086, 0.115, 9)
    .translate(0, WATER_LEVEL + 0.018, BASIN_Z), m.rail);
  const pot = (x, y, z) => {
    b.add(new CylinderGeometry(0.115, 0.08, 0.2, 12).translate(x, y + 0.1, z), m.dark, true, 0x9a9a9a);
    b.add(new CylinderGeometry(0.125, 0.125, 0.03, 12).translate(x, y + 0.2, z), m.dark, true, 0xb0b0b0);
    b.add(new CylinderGeometry(0.105, 0.105, 0.02, 12).translate(x, y + 0.195, z), m.soil);
  };
  for (const x of [-1.73, 1.73]) pot(x, 0.1, -22.91);
  for (const [x, z] of RIM_POTS) pot(x, WATER_LEVEL + 0.065, z);

  const globeMat = m.solid('Frosted path lamp glass', 0xc5c8c0, { emissive: 0xffe8bf, emissiveIntensity: 0 });
  const lampPositions = [];
  for (const [x, z, h] of [[-3.28, -3.76, 1.47], [3.36, -3.88, 1.50], [-3.18, 7.94, 1.42], [3.3, 8.82, 1.44], [-3.36, 19.7, 1.35], [3.38, 22.8, 1.37]]) {
    lampPositions.push(globe(b, { rail: m.rail, window: globeMat }, x, APPROACH_Y, z, h));
  }
  bench(b, m, -13.04, -19.55);
  bench(b, m, 13.38, -19.29);
  b.finish(false);
  return { group: a, globeMat, lampPositions };
}

export function ridge(scene, m, noise2, fbm) {
  const group = new Group();
  group.name = 'Distant ridge beyond the garden';
  const b = new Masonry(group);
  const dust = m.solid('Hazy layered mountain shale', 0xaba3a2);
  const noise = noise2(8814, 64);
  const shape = [[-475, 35], [-337, 58], [-250, 65], [-174, 77], [-107, 71], [-69, 76], [-12, 62], [42, 50], [78, 42], [134, 52], [230, 65], [340, 32], [475, 28]];
  const pos = [], colors = [], indices = [];
  const verts = 181;
  for (let row = 0; row < 22; row++) {
    for (let i = 0; i < verts; i++) {
      const x = -465 + 930 * i / (verts - 1);
      const j = shape.findIndex(([px]) => px >= x);
      const [lo, h0] = shape[j - 1], [hi, h1] = shape[j];
      const crest = h0 + (h1 - h0) * (x - lo) / (hi - lo) + (fbm(noise, i * 0.26, 9.2, 3) - 0.5) * 10;
      const f = row / 21;
      const notch = fbm(noise, i * 0.2 + f * 2.7, row * 0.15 + 14, 3) - 0.5;
      const rise = 25 * Math.exp(-((x / 246) ** 2));
      const y = 1 + (crest + rise) * Math.pow(f, 0.85) + notch * 29 * Math.sin(f * Math.PI);
      pos.push(x, y, -455 - f * 174 + 8 * Math.sin(x * 0.024 + f * 3));
      const wash = fbm(noise, i * 0.61 - f * 8.4, row * 0.42 + 36, 3) - 0.5;
      const tone = 0.81 + notch * 0.19 + wash * 0.13 + f * 0.07;
      colors.push(tone * 0.89, tone * 0.90, tone);
      if (row && i) {
        const n = row * verts + i;
        indices.push(n - verts - 1, n - verts, n, n - verts - 1, n, n - 1);
      }
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  // Keep the ridge's erosion colors in the vertex attribute.
  const ridgeMesh = new Mesh(geo, dust);
  group.add(ridgeMesh);
  b.box(m.earth, 0, -1.48, -248, 630, 2.1, 500);
  b.finish(false);
  scene.add(group);
}
