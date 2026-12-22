import {
  BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group,
  InstancedMesh, MeshStandardMaterial, Object3D, PlaneGeometry, SRGBColorSpace, Vector3,
  } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { APPROACH_Y, BEDS, COURT_EDGE, RIM_POTS, WATER_LEVEL } from './court.js';
import { Masonry, tubeBetween } from './geometry.js';

// Small box and privet leaves in loose sprays, with gaps, a few yellowed leaves and
// dry twigs showing through.
function leafTexture(r) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.lineCap = 'round';
  for (let t = 0; t < 7; t++) {
    const a = r() * Math.PI * 2;
    ctx.strokeStyle = `rgb(${92 + r() * 30 | 0},${74 + r() * 20 | 0},${55 + r() * 15 | 0})`;
    ctx.lineWidth = 1 + r() * 1.3;
    ctx.beginPath();
    ctx.moveTo(128, 200);
    ctx.quadraticCurveTo(128 + Math.cos(a) * 40, 140, 128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100);
    ctx.stroke();
  }
  for (let s = 0; s < 70; s++) {
    const cx = 128 + (r() - 0.5) * 190, cy = 128 + (r() - 0.5) * 180;
    if (Math.hypot(cx - 128, (cy - 128) * 1.1) > 112) continue;
    const dir = r() * Math.PI * 2;
    for (let i = 0; i < 34; i++) {
      const along = r() * 34;
      const x = cx + Math.cos(dir) * along + (r() - 0.5) * 14;
      const y = cy + Math.sin(dir) * along + (r() - 0.5) * 14;
      const length = 2.2 + r() * 2.6;
      const dry = r() < 0.05;
      const tone = 95 + r() * 120;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(dir + (r() - 0.5) * 2.4);
      ctx.beginPath();
      ctx.moveTo(-length, 0);
      ctx.quadraticCurveTo(0, length * 0.7, length, 0);
      ctx.quadraticCurveTo(0, -length * 0.7, -length, 0);
      ctx.fillStyle = dry ? `rgb(${tone + 40 | 0},${tone + 20 | 0},${tone * 0.5 | 0})`
        : `rgb(${tone * 0.82 | 0},${tone | 0},${tone * 0.66 | 0})`;
      ctx.fill();
      ctx.restore();
    }
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// Pine tufts seen at 30-60 m: a few separate brush clumps of needles at the ends of
// thin twigs, with plenty of sky between the clumps (img-05, image-search-02).
function distantNeedles(r) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.lineCap = 'round';
  const clumps = [];
  for (let i = 0; i < 7; i++) {
    const a0 = (i / 7) * Math.PI * 2 + r() * 0.6;
    const len = 48 + r() * 52;
    clumps.push([128 + Math.cos(a0) * len, 128 + Math.sin(a0) * len * 0.75, a0, 20 + r() * 14]);
  }
  clumps.push([128, 120, -Math.PI / 2, 26]);
  ctx.strokeStyle = 'rgb(84,70,58)';
  for (const [x, y] of clumps) {
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(128, 136); ctx.quadraticCurveTo((128 + x) / 2, (136 + y) / 2 + 10, x, y); ctx.stroke();
  }
  for (const [x, y, a0, size] of clumps) {
    // Each tuft: needles radiating forward and up from the twig end, darker inside.
    for (let n = 0; n < 150; n++) {
      const a = a0 + (r() - 0.5) * 3.4 - 0.5;
      const l = size * (0.45 + r() * 0.7);
      const sx = x + (r() - 0.5) * size * 0.5, sy = y + (r() - 0.5) * size * 0.35;
      const tint = 70 + r() * 110 + (n > 100 ? 40 : 0) | 0;
      ctx.strokeStyle = `rgb(${tint * 0.84 | 0},${tint},${tint * 0.78 | 0})`;
      ctx.lineWidth = 0.8 + r() * 0.6;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l * 0.8 - l * 0.25);
      ctx.stroke();
    }
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// One twig with paired, bent needles. The shoots are instanced at branch tips.
function needleShoot(r) {
  const vertices = [], indices = [];
  for (let i = 0; i < 30; i++) {
    const phase = i * 2.39996;
    const spread = (0.5 + r() * 0.6) * (1 - i / 70);
    const root = new Vector3((r() - 0.5) * 0.02, i * 0.0133 - 0.18, (r() - 0.5) * 0.02);
    const cross = new Vector3(Math.sin(phase), 0.2, -Math.cos(phase)).multiplyScalar(0.0028);
    const direction = new Vector3(Math.cos(phase) * spread, 0.51 + r() * 0.67, Math.sin(phase) * spread);
    const bend = root.clone().addScaledVector(direction, 0.135 + r() * 0.04);
    const tip = bend.clone().addScaledVector(direction, 0.087 + r() * 0.08);
    tip.y -= 0.040 + spread * 0.035;
    for (const side of [-1, 1]) {
      const offset = vertices.length / 3;
      const start = root.clone().addScaledVector(cross, side);
      const middle = bend.clone().addScaledVector(cross, side * 1.7);
      const end = tip.clone().addScaledVector(cross, side * 2.6);
      vertices.push(...start.clone().sub(cross).toArray(), ...start.add(cross).toArray(),
        ...middle.clone().addScaledVector(cross, 0.72).toArray(),
        ...middle.addScaledVector(cross, -0.72).toArray(), ...end.toArray());
      indices.push(offset, offset + 1, offset + 2, offset, offset + 2, offset + 3, offset + 3, offset + 2, offset + 4);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function crossing() {
  const planes = [0, 1, 2].map(i => new PlaneGeometry(1, 1).rotateY(i * Math.PI / 3).rotateZ(i * 0.14 - 0.12));
  const geometry = mergeGeometries(planes);
  for (const p of planes) p.dispose();
  return geometry;
}

function windMaterial(map, clock, tint, scale) {
  const material = new MeshStandardMaterial({
    map, color: tint, side: DoubleSide, alphaTest: map ? 0.32 : 0, roughness: 0.94,
  });
  material.onBeforeCompile = shader => {
    shader.uniforms.akbWind = clock;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float akbWind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 root = instanceMatrix[3].xyz;
          float sway = 0.67 * sin(akbWind * 1.33 + root.x * 0.24 - root.z * 0.30) +
            0.33 * sin(akbWind * 2.22 + root.z * 0.76 + root.y * 0.63);
          transformed.x += sway * position.y * ${scale.toFixed(4)};
          transformed.z += sway * position.x * ${(scale * 0.7).toFixed(4)};
        #endif`);
  };
  material.customProgramCacheKey = () => `akbarieh-wind-${scale}`;
  return material;
}

function stemRoute(b, mat, points, radii, phase) {
  const vertices = [], uv = [], index = [];
  const sides = 14;
  for (let j = 0; j < points.length; j++) {
    const [x, y, z] = points[j];
    for (let k = 0; k <= sides; k++) {
      const a = (k % sides) / sides * Math.PI * 2;
      const irregular = 1 + Math.sin(a * 3 + phase) * 0.11 + Math.cos(a * 5 + phase + j * 0.6) * 0.08;
      const root = j === 0 ? 1 + Math.pow(Math.max(0, Math.sin(a * 3 + phase)), 1.5) * 0.31 : 1;
      const radius = radii[j] * irregular * root;
      vertices.push(x + radius * Math.cos(a), y, z + radius * Math.sin(a));
      uv.push(k / sides * 1.2 + phase * 0.12, y * 1.19 + phase);
      if (j && k) {
        const p = vertices.length / 3 - 1, stride = sides + 1;
        index.push(p - stride - 1, p - 1, p, p - stride - 1, p, p - stride);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  b.add(geometry, mat, false);
}

function placeFoliage(group, geometry, material, points, shadow) {
  if (!points.length) return;
  const mesh = new InstancedMesh(geometry, material, points.length);
  const frame = new Object3D();
  const shade = new Color();
  for (const [i, [x, y, z, sx, sy, turn, c, lean = 0]] of points.entries()) {
    frame.position.set(x, y, z);
    frame.scale.set(sx, sy, sx);
    frame.rotation.set(lean, turn, lean * 0.6);
    frame.updateMatrix();
    mesh.setMatrixAt(i, frame.matrix);
    mesh.setColorAt(i, shade.set(c));
  }
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  mesh.computeBoundingSphere();
  group.add(mesh);
}

function pine(b, m, r, crowns, x, y, z, height, radius, lean, seed, distant = false, foregroundShoots = null, full = 1) {
  if (y === APPROACH_Y) trunks.push([x, z, Math.max(0.25, radius * 1.3)]);
  const phase = r() * Math.PI * 2;
  const bole = h => [x + lean * h * h + Math.sin(h * 8 + seed) * h * 0.27, y + height * h,
    z + Math.sin(h * 3.3 + phase) * h * 0.74];
  const points = Array.from({ length: 10 }, (_, j) => bole(j / 9));
  const radii = points.map((_, j) => Math.max(0.015, radius * (1 - j / 9) ** 1.13 + (j === 0 ? radius * 0.21 : 0)));
  stemRoute(b, m.bark, points, radii, phase);
  const branches = distant ? 11 : 16;
  for (let j = foregroundShoots ? -1 : 0; j < branches; j++) {
    const low = j < 0;
    const h = low ? (x < 0 ? 0.417 : 0.367) : 0.6 + 0.37 * j / (branches - 1) + (r() - 0.5) * 0.05;
    const phi = low ? (x > 0 ? 3.89 : -0.79) : j * 2.39996 + phase + (r() - 0.5) * 0.74;
    const spread = (low ? 0.17 : 0.2 * Math.sin((h - 0.45) * 5.2) ** 0.9) * height * (0.65 + r() * 0.55);
    const base = new Vector3(...bole(h));
    const edge = base.clone().add(new Vector3(Math.cos(phi) * spread, low ? 0.31 + r() * 0.68 : (r() - 0.48) * 2,
      Math.sin(phi) * spread));
    const mid = base.clone().lerp(edge, 0.54);
    mid.y -= low ? 0.55 + r() * 0.3 : 0.20 + r() * 0.17;
    const width = radius * (1 - h) * (low ? 0.25 : 0.27 + r() * 0.33);
    if (low) {
      // The long bough over the path sags and kinks like a real limb instead of
      // running straight: a chain of tapering segments along a bent curve.
      const n = 9;
      let prev = base.clone();
      for (let k = 1; k <= n; k++) {
        const t = k / n;
        const p = base.clone().multiplyScalar((1 - t) ** 2).addScaledVector(mid, 2 * t * (1 - t)).addScaledVector(edge, t * t);
        p.x += Math.sin(t * 9 + seed) * 0.12 * t; p.z += Math.cos(t * 7 + seed) * 0.12 * t;
        const w0 = width * (1 - (k - 1) / n * 0.85), w1 = width * (1 - t * 0.85);
        b.add(tubeBetween(new CylinderGeometry(w1, w0, 1, 6), prev.toArray(), p.toArray()), m.bark, true, 0xbcb1a2);
        prev = p;
      }
    } else {
      b.add(tubeBetween(new CylinderGeometry(width * 0.52, width, 1, 6), base.toArray(), mid.toArray()), m.bark, true, 0xcac0b2);
      b.add(tubeBetween(new CylinderGeometry(width * 0.12, width * 0.52, 1, 5), mid.toArray(), edge.toArray()), m.bark, true, 0xb7aa9b);
    }
    const forks = low ? 15 : distant ? Math.round(6 * full) : 7;
    for (let k = 0; k < forks; k++) {
      const root = mid.clone().lerp(edge, (k + r()) / forks);
      const azimuth = phi + (k % 2 ? -1 : 1) * (0.31 + r() * 0.90);
      const reach = Math.min(spread, 2.3) * (0.19 + r() * 0.48);
      const twig = root.clone().add(new Vector3(Math.cos(azimuth) * reach, 0.16 + r() * 0.48, Math.sin(azimuth) * reach));
      // Twigs whose shoots would be cleared from the line to the sun or moon are
      // left out too, so no bare sticks hang in the sky.
      if ((!distant || low) && (skyClear(root, 1.3) || skyClear(twig, 1.3))) continue;
      if (!distant || low) {
        b.add(tubeBetween(new CylinderGeometry(0.006, 0.021, 1, 4), root.toArray(), twig.toArray()), m.bark, true, 0xa49887);
      }
      for (let n = 0; n < (low ? 22 : Math.round(4 * full)); n++) {
        const tip = root.clone().lerp(twig, 0.26 + r() * 0.76);
        const side = azimuth + (r() - 0.5) * 2.9;
        const scatter = 0.13 + r() * 0.32;
        const tone = low ? [0x74816b, 0x687661, 0x53604e, 0x87917e, 0x617965][Math.floor(r() * 5)]
          : [0x75806a, 0x66735c, 0x838e76, 0x5b6650, 0x6f7a63][Math.floor(r() * 5)];
        const size = (0.6 + r() * 0.55) * (low ? 0.72 : 1.1 * full ** 0.5);
        const foliage = low ? foregroundShoots : crowns;
        foliage.push([tip.x + Math.cos(side) * scatter, tip.y + (r() - 0.5) * 0.25,
          tip.z + Math.sin(side) * scatter, size * (low ? 1 : 1.25), size * (low ? 1 : 0.78), side, tone, low ? 0.65 + r() * 1.33 : (r() - 0.5) * 0.5]);
      }
    }
  }
}

function underplant(points, r, x, y, z, rx, rz, h, tone, n) {
  for (let j = 0; j < n; j++) {
    const a = r() * Math.PI * 2;
    const v = Math.sqrt(r());
    const py = h * (0.16 + (0.28 + 0.72 * r()) * Math.sqrt(1 - v * v));
    const size = 0.17 + r() * 0.32;
    points.push([x + Math.cos(a) * rx * v, y + py, z + Math.sin(a) * rz * v,
      size * (0.84 + h * 0.31), size, r() * 6.28, tone[Math.floor(r() * tone.length)], (r() - 0.5) * 0.82]);
  }
}

function bloomGeometry() {
  const parts = [];
  for (let i = 0; i < 7; i++) {
    const angle = i * Math.PI * 2 / 7;
    const petal = new PlaneGeometry(0.21, 0.29, 1, 2);
    const positions = petal.attributes.position;
    for (let j = 0; j < positions.count; j++) {
      const x = positions.getX(j);
      const y = positions.getY(j);
      positions.setXYZ(j, x * (1 - 2.3 * Math.abs(y)), y, (0.04 + y * 0.4) ** 2 * 9 + x * x * 3);
    }
    petal.computeVertexNormals();
    petal.translate(0, 0.13, 0).rotateZ(angle).rotateX(-Math.PI / 2);
    parts.push(petal);
  }
  const geometry = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  return geometry;
}

// Beds are dense, domed masses of one kind of plant, as in lastsecond-07 and
// ifilm-05: French marigolds in orange or yellow, red geraniums, or plain green
// clumps, packed to the brick edge and spilling over it in places, with a few
// taller stems and leaves of a second plant breaking the outline.
function bedPlanting(b, m, r, bed, leaves, flowers) {
  const greens = [0x5f7d40, 0x6c8a47, 0x55723c, 0x77924f, 0x4f6a39];
  const dome = (v) => 0.12 + bed.height * Math.sqrt(Math.max(0, 1 - v * v));
  const n = Math.round(bed.rx * bed.rz * 330);
  for (let j = 0; j < n; j++) {
    const a = r() * Math.PI * 2, v = Math.min(1.06, Math.sqrt(r()) * 1.08);
    const lump = 0.85 + 0.3 * Math.sin(a * 5 + bed.x) * Math.cos(a * 3 + bed.z);
    const size = 0.17 + r() * 0.22;
    leaves.push([bed.x + Math.cos(a) * bed.rx * v, (v > 1 ? 0.02 : dome(v) * lump * (0.55 + 0.45 * r())),
      bed.z + Math.sin(a) * bed.rz * v, size * 1.1, size, r() * 6.28, greens[Math.floor(r() * greens.length)], (r() - 0.5) * 1.1]);
  }
  if (bed.flowers) {
    const tones = bed.tones;
    const count = Math.round(bed.rx * bed.rz * bed.bloom * 1.8);
    for (let j = 0; j < count; j++) {
      const a = r() * Math.PI * 2, v = Math.min(1.04, Math.sqrt(r()) * 1.06);
      const lump = 0.85 + 0.3 * Math.sin(a * 5 + bed.x) * Math.cos(a * 3 + bed.z);
      const w = bed.size * (0.7 + r() * 0.6);
      flowers.push([bed.x + Math.cos(a) * bed.rx * v, dome(Math.min(v, 1)) * lump + 0.03 + r() * 0.05,
        bed.z + Math.sin(a) * bed.rz * v, w, w, r() * 6.28, tones[Math.floor(r() * tones.length)], (r() - 0.5) * 0.9]);
    }
  }
  // A few taller stems of a second plant break the dome.
  for (let i = 0; i < 1 + bed.rx; i++) {
    const a = r() * Math.PI * 2, v = Math.sqrt(r()) * 0.8;
    const x = bed.x + Math.cos(a) * bed.rx * v, z = bed.z + Math.sin(a) * bed.rz * v;
    const hgt = bed.height + 0.25 + r() * 0.35;
    const tip = [x + (r() - 0.5) * 0.25, 0.05 + hgt, z + (r() - 0.5) * 0.25];
    b.add(tubeBetween(new CylinderGeometry(0.003, 0.006, 1, 4), [x, 0.05, z], tip), m.sprig);
    for (let k = 0; k < 5; k++) {
      const size = 0.1 + r() * 0.08;
      leaves.push([tip[0] + (r() - 0.5) * 0.12, 0.05 + hgt * (0.5 + k * 0.1), tip[2] + (r() - 0.5) * 0.12, size, size, r() * 6.28, 0x6e8c4a, (r() - 0.5)]);
    }
  }
}

function geranium(leaves, flowers, r, x, y, z) {
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2, v = Math.sqrt(r()) * 0.17;
    const size = 0.07 + r() * 0.07;
    leaves.push([x + Math.cos(a) * v, y + 0.04 + r() * 0.16, z + Math.sin(a) * v, size, size, r() * 6.28,
      [0x5d7f45, 0x6b8b4c, 0x557540][Math.floor(r() * 3)], (r() - 0.5) * 1.2]);
  }
  for (let i = 0; i < 3 + r() * 3; i++) {
    const a = r() * Math.PI * 2, v = r() * 0.13;
    const w = 0.08 + r() * 0.05;
    flowers.push([x + Math.cos(a) * v, y + 0.2 + r() * 0.12, z + Math.sin(a) * v, w, w, r() * 6.28,
      [0xd8262e, 0xe0354a, 0xc81f3a, 0xf06a8a][Math.floor(r() * 4)], (r() - 0.5) * 0.8]);
  }
}

function litter(b, m, r) {
  const pos = [], colors = [];
  const hues = [0x947151, 0x755d46, 0xaf946b, 0xbcaa8b, 0x696051].map(color => new Color(color));
  for (let i = 0; i < 2550; i++) {
    const x = (2.23 + r() ** 1.45 * 5.7) * (i % 2 ? -1 : 1);
    const z = COURT_EDGE + 0.25 + r() * 9.1;
    const y = APPROACH_Y + 0.006 + r() * 0.011;
    const a = r() * Math.PI * 2;
    const len = 0.028 + r() * 0.113;
    const dx = Math.cos(a) * len, dz = Math.sin(a) * len;
    const thick = 0.0021 + r() * 0.003;
    pos.push(x, y, z, x + dx, y + 0.004, z + dz, x + dz * thick / len, y + 0.002, z - dx * thick / len);
    const color = hues[Math.floor(r() * hues.length)];
    for (let j = 0; j < 3; j++) colors.push(color.r, color.g, color.b);
  }
  const mesh = new BufferGeometry();
  mesh.setAttribute('position', new Float32BufferAttribute(pos, 3));
  mesh.setAttribute('color', new Float32BufferAttribute(colors, 3));
  mesh.computeVertexNormals();
  // The small mineral fragments are mixed into the fallen needles at the tree bases.
  b.add(mesh, m.litter);
  for (let i = 0; i < 130; i++) {
    const x = (2.28 + r() * 4.0) * (i % 2 ? -1 : 1);
    const z = COURT_EDGE + 0.28 + r() * 8.2;
    b.add(new CylinderGeometry(0.74, 1, 1, 5, 1, false, r() * 6.28)
      .scale(0.027 + r() * 0.038, 0.017 + r() * 0.023, 0.021 + r() * 0.036)
      .translate(x, APPROACH_Y + 0.003, z), m.stone, true, i % 3 ? 0xa99581 : 0xd1bd9d);
  }
}

let skyClear = () => false;
const trunks = [];
export function planting(m, rng, clear) {
  if (clear) skyClear = clear;
  const r = rng(50026);
  const clock = { value: 0 };
  const group = new Group();
  group.name = 'Pine avenue, box hedges, and courtyard plantings';
  const b = new Masonry(group);
  const crowns = [], belt = [], hedge = [], fruit = [], flowers = [];
  // Trunks at the lip of the courtyard include the twin on the right and
  // the taller inward-leaning pine on the left seen in the elevated axial photo.
  const nearTrees = [
    [-5.37, -2.71, 17.1, 0.36, 0.22], [-7.7, -2.92, 19.7, 0.45, 0.48], [-5.46, 1.82, 18.3, 0.52, -0.72],
    [-6.48, 5.69, 21.1, 0.53, 0.79], [-5.36, 9.47, 19.5, 0.49, -0.7], [-5.76, 14.31, 21.5, 0.52, 0.52],
    [5.44, -2.63, 19.1, 0.40, -0.40], [6.38, -2.53, 21.6, 0.43, -0.88], [5.57, 1.14, 19.4, 0.44, 0.28],
    [5.01, 5.76, 21.5, 0.52, -0.63], [6.23, 9.84, 20.8, 0.59, 0.37], [5.30, 14.0, 22.0, 0.50, 0.75],
    [-12.19, -2.82, 16.9, 0.42, -0.73], [11.66, -2.37, 18.3, 0.48, 0.23],
    [-18.04, -4.18, 17.8, 0.42, -1.0], [17.04, -3.68, 16.5, 0.43, -0.25],
  ];
  for (const [i, [x, z, h, w, lean]] of nearTrees.entries()) {
    const framingPine = i === 0 || i === 7;
    pine(b, m, r, belt, x, APPROACH_Y, z, h, w * 0.83, lean, i, !framingPine, framingPine ? crowns : null);
  }
  for (let z = 19; z < 53; z += 5.3) {
    for (const side of [-1, 1]) pine(b, m, r, belt, side * (4.62 + r()), APPROACH_Y, z + r() * 1.2, 14 + r() * 9, 0.28 + r() * 0.25, r() - 0.5, z, true);
  }
  // Behind the roof are the back-court trees and the southern belt visible in
  // the elevated reference. Their small branch count keeps the silhouette cheap.
  for (const [center, depth, height] of [[-22, -44, 14.6], [-12, -50, 15.2], [14, -47, 14.4], [25, -54, 15.8]]) {
    for (let j = 0; j < 2; j++) {
      pine(b, m, r, belt, center + (r() - 0.5) * 3.6, -0.56, depth - r() * 6.1, height * (1.15 + r() * 0.3),
        0.19 + r() * 0.19, (r() - 0.5) * 1.7, j, true, null, 1.3);
    }
  }
  const greens = [0x7d885d, 0x8d9765, 0x536849, 0x838c68, 0x637b53];
  const understory = [0x7f8963, 0x667754, 0x8e9274, 0x737b55, 0x697f61];
  for (const [i, [x, z, h]] of nearTrees.entries()) {
    if (i % 3 !== 0) {
      const off = Math.sign(x) * (0.54 + r() * 0.82);
      underplant(hedge, r, x + off, APPROACH_Y - 0.02, z + 0.21,
        0.61 + r() * 0.34, 0.67 + r() * 0.47, 0.35 + r() * 0.38, understory, 17);
    }
    // The lower bole carries a few broken or shaded secondary limbs.
    for (let j = 0; j < 3; j++) {
      const angle = i * 2.64 + j * 2.13;
      const y = APPROACH_Y + h * (0.32 + j * 0.098);
      const len = 0.24 + r() * 0.77;
      const a = [x, y, z + 0.10];
      const c = [x + Math.cos(angle) * len, y + 0.30 + r() * 0.44, z + Math.sin(angle) * len];
      b.add(tubeBetween(new CylinderGeometry(0.009, 0.035, 1, 5), a, c), m.bark, true, 0xb7b0a4);
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 33; i++) {
      const x = side * (4.42 + r() ** 1.25 * 17);
      const z = -2.87 + r() * 26.48;
      underplant(hedge, r, x, APPROACH_Y - 0.02, z, 0.45 + r() * 1.25, 0.7 + r() * 0.70,
        0.22 + 0.61 * r() ** 2, understory, 14);
    }
  }
  for (const side of [-1, 1]) {
    for (let z = COURT_EDGE + 0.87; z < 28; z += 0.44) {
      const x = side * (2.89 + 0.07 * Math.sin(z * 0.81) + r() * 0.17);
      underplant(hedge, r, x, APPROACH_Y, z, 0.89, 0.63, 1.01 + 0.21 * Math.sin(z * 0.59 + side) + r() * 0.19, greens, 21);
    }
    for (let x = 4.4; x < 22; x += 0.88) {
      underplant(hedge, r, x * side, APPROACH_Y, -3.34 + 0.15 * Math.sin(x * 0.53), 0.89, 0.8, 0.57 + r() * 0.25, greens, 32);
    }
  }
  const bedLeaves = [];
  for (const bed of BEDS) bedPlanting(b, m, r, bed, bedLeaves, flowers);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 21; i++) {
      const x = side * (6.95 + 4.7 * (i % 5) + r() * 1.6), z = 0.82 + Math.floor(i / 5) * 5.7 + r() * 2;
      const h = 1.38 + r() * 2.48;
      const crownY = APPROACH_Y + h;
      b.add(tubeBetween(new CylinderGeometry(0.044, 0.105, 1, 7), [x, APPROACH_Y, z], [x + 0.12, crownY, z + 0.06]), m.bark);
      for (const a of [-1.35, 0.74, 2.8]) {
        const dx = Math.sin(a + i) * (0.36 + 0.42 * r());
        const dz = Math.cos(a + i) * (0.31 + 0.37 * r());
        b.add(tubeBetween(new CylinderGeometry(0.019, 0.047, 1, 5),
          [x, crownY - 0.66, z], [x + dx, crownY + 0.37, z + dz]), m.bark);
        underplant(fruit, r, x + dx, crownY - 0.64 + r() * 0.63, z + dz,
          0.64 + r() * 0.43, 0.63 + r() * 0.37, 0.83, understory, 25);
      }
    }
  }

  for (const x of [-1.73, 1.73]) geranium(bedLeaves, flowers, r, x, 0.3, -22.91);
  for (const [x, z] of RIM_POTS) geranium(bedLeaves, flowers, r, x, WATER_LEVEL + 0.2, z);
  litter(b, m, r);
  b.finish();
  const shoot = needleShoot(r);
  const needles = windMaterial(null, clock, 0xe2e7da, 0.085);
  placeFoliage(group, shoot, needles, crowns, true);
  const blades = crossing();
  placeFoliage(group, blades, windMaterial(distantNeedles(r), clock, 0xdce3d7, 0.046), belt, false);
  const deciduous = windMaterial(leafTexture(r), clock, 0xe1e7d6, 0.060);
  placeFoliage(group, blades, deciduous, fruit, false);
  placeFoliage(group, blades, deciduous, hedge, true);
  placeFoliage(group, blades, deciduous, bedLeaves, true);
  placeFoliage(group, bloomGeometry(), new MeshStandardMaterial({ roughness: 0.83, side: DoubleSide }), flowers, false);
  // Plants never show in the basin's mirror from this view; keep them out of
  // its second render.
  group.traverse(o => o.layers.set(1));
  return { group, trunks, update(t) { clock.value = t; } };
}
