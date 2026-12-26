import {
  CanvasTexture, Color, DataTexture, DoubleSide, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace,
  LinearFilter, LinearMipmapLinearFilter, Vector2,
} from 'three';

const fract = n => n - Math.floor(n);
const clamp = n => Math.max(0, Math.min(1, n));
const hash = (x, y) => fract(Math.sin(x * 95.13 + y * 151.79) * 41417.42);
const rgb = hex => [hex >> 16, (hex >> 8) & 255, hex & 255];

function surface(noise, rng, size, scale, sample) {
  const map = new Uint8Array(size * size * 4);
  const normal = new Uint8Array(map.length);
  const rough = new Uint8Array(map.length);
  const height = new Float32Array(size * size);
  const wrap = v => (v + size) % size;
  const state = {};
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = x + size * y;
      const u = x / size, v = y / size;
      state.large = noise(u * 8 + 31, v * 8 + 17);
      state.fine = noise(u * 64, v * 64);
      state.grit = rng() - 0.5;
      const [color, tone, relief, matte] = sample(u, v, state);
      const at = i * 4;
      for (let k = 0; k < 3; k++) {
        map[at + k] = Math.round(Math.max(0, Math.min(255, color[k] * tone)));
        rough[at + k] = matte * 255;
      }
      map[at + 3] = rough[at + 3] = 255;
      height[i] = relief;
    }
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = height[wrap(x - 1) + y * size] - height[wrap(x + 1) + y * size];
      const dy = height[x + wrap(y - 1) * size] - height[x + wrap(y + 1) * size];
      const l = Math.hypot(dx * 4, dy * 4, 1);
      const i = (y * size + x) * 4;
      normal[i] = (0.5 + dx * 2 / l) * 255;
      normal[i + 1] = (0.5 + dy * 2 / l) * 255;
      normal[i + 2] = (0.5 + 0.5 / l) * 255;
      normal[i + 3] = 255;
    }
  }
  const texture = (data, srgb) => {
    const t = new DataTexture(data, size, size);
    if (srgb) t.colorSpace = SRGBColorSpace;
    t.wrapS = t.wrapT = RepeatWrapping;
    t.magFilter = LinearFilter;
    t.minFilter = LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.repeat.set(1 / scale, 1 / scale);
    t.needsUpdate = true;
    return t;
  };
  return { map: texture(map, true), normalMap: texture(normal), roughnessMap: texture(rough) };
}

// Each brick gets its own firing colour, from pale buff through salmon and rust to
// a few dark over-fired headers, with worn arrises and a recessed lime joint.
const KILN = [0xdcb887, 0xd6ae7c, 0xcfa26f, 0xdebf93, 0xc79566, 0xbd875a, 0xd2ac7f, 0xaa7a52, 0xe0c59b, 0x9a7048].map(rgb);
function bricks(herringbone, soft = 0) {
  const grout = rgb(0xd6c4a6);
  return (u, v, { large, fine, grit }) => {
    let x, y, id;
    if (herringbone) {
      const p = (u + v) * 32, q = (v - u) * 32;
      const i = Math.floor(p), j = Math.floor(q);
      const step = ((i + j) % 8 + 8) % 8;
      if (step < 4) {
        x = (fract(p) + step) / 4;
        y = fract(q);
        id = hash((i - step) % 32, ((j % 32) + 32) % 32);
      } else {
        x = (fract(q) + step - 4) / 4;
        y = fract(p);
        id = hash(i % 32, (((j - step + 4) % 32) + 32) % 32);
      }
    } else {
      const course = v * 38 + (fine - 0.5) * 0.035;   // 6.7 cm a course
      const row = Math.floor(course);
      const stretcher = u * 12 + (row % 2) * 0.5 + (fine - 0.5) * 0.031;
      x = fract(stretcher);
      y = fract(course);
      id = hash(Math.floor(stretcher) % 12, row % 38);
    }
    const edge = Math.min(Math.min(x, 1 - x) * 2.7, Math.min(y, 1 - y));
    const width = (0.1 + grit * 0.03 + (fine - 0.5) * 0.04) * (1 - soft * 0.4);
    const joint = edge < width;
    const pick = KILN[Math.floor(id * 9.999)];
    const second = KILN[Math.floor(fract(id * 7.31) * 9.999)];
    const mix = fract(id * 13.7) * 0.35;
    const mean = [224, 183, 126];
    const face = [0, 1, 2].map(k => (pick[k] * (1 - mix) + second[k] * mix) * (1 - soft) + mean[k] * soft);
    // Worn, chipped arrises: the face rolls off towards the joint.
    const arris = clamp((edge - width) / 0.12);
    const pit = fine > 0.78 && grit > 0.25 ? 0.08 : 0;
    const tone = joint ? 0.9 + 0.12 * fine + grit * 0.05
      : (0.86 + 0.2 * fine) * (0.93 + 0.12 * large) * (0.9 + 0.1 * arris) + grit * 0.06 - pit;
    return [
      joint ? grout : face,
      tone,
      joint ? 0.0 + fine * 0.03 : 0.16 + 0.22 * Math.sqrt(arris) + fine * 0.05 + grit * 0.03 - pit,
      joint ? 0.97 : 0.8 + 0.12 * fine,
    ];
  };
}

// River cobbles laid in rows that bow into shallow arcs, of mixed grey, buff and
// brown stones of different sizes, sunk in a grey lime mortar.
const PEBBLES = [0xb3aca1, 0x9d968c, 0xc2b8a8, 0xbab2a6, 0xa49684, 0x8f8a83, 0xc9bfae, 0xab9c88, 0xa7a199, 0xbdb5aa].map(rgb);
function cobbles(u, v, { large, fine, grit }) {
  const N = 18;
  const gx = u * N;
  const x = gx + (large - 0.5) * 0.3;
  const y = v * N + 0.55 * Math.cos(gx * Math.PI / 3) + (fine - 0.5) * 0.08;
  let distance = 4, next = 5, tone = 0;
  for (let j = -1; j <= 1; j++) {
    for (let k = -1; k <= 1; k++) {
      const cx = Math.floor(x) + k, cy = Math.floor(y) + j;
      const idX = (cx + N) % N, idY = (cy + N) % N;
      const h = hash(idX, idY);
      const dx = x - cx - 0.25 - h * 0.5;
      const dy = y - cy - 0.3 - hash(idY + 35, idX) * 0.4;
      const d = dx * dx * (0.62 + h * 0.5) + dy * dy * (1.35 - h * 0.35);
      if (d < distance) {
        next = distance;
        distance = d;
        tone = h;
      } else {
        next = Math.min(next, d);
      }
    }
  }
  const radius = 0.3 + tone * 0.32;
  const joint = Math.sqrt(next) - Math.sqrt(distance);
  const boundary = Math.min(radius - Math.sqrt(distance), (joint - 0.07) * 0.9);
  const edge = clamp(boundary * 5.5);
  const dome = Math.sqrt(clamp(1 - distance / (radius * radius * 1.3)));
  const pebble = boundary > 0;
  const stone = PEBBLES[Math.floor(fract(tone * 17.3) * 9.999)].map((q, k) => q * 0.5 + [212, 200, 180][k] * 0.5);   // dusty and sun-bleached (itto-04)
  const speck = fine > 0.7 ? 0.92 : 1;
  return [
    pebble ? stone : [172, 162, 145],
    pebble ? (0.82 + 0.28 * dome) * (0.92 + 0.14 * large) * speck + grit * 0.06 : 0.86 + 0.12 * fine + grit * 0.08,
    pebble ? 0.08 + 0.3 * edge ** 0.6 * dome + fine * 0.03 : 0.02 + fine * 0.05 + grit * 0.03,
    pebble ? 0.74 + 0.2 * (1 - dome) + 0.06 * tone : 0.98,
  ];
}

function barkSample(u, v, { large, fine, grit }) {
  const x = u * 22 + (large - 0.5) * 2.32 + (fine - 0.5) * 0.39;
  const y = v * 16 + (large - 0.5) * 0.67;
  let nearest = 4, boundary = 6, plate = 0;
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const a = Math.floor(x) + i, b = Math.floor(y) + j;
      const tone = hash((a + 22) % 22, (b + 16) % 16);
      const dx = x - a - 0.23 - tone * 0.57;
      const dy = y - b - 0.19 - hash(b + 15, a + 16) * 0.63;
      const d = dx * dx + dy * dy * 0.72;
      if (d < nearest) {
        boundary = nearest;
        nearest = d;
        plate = tone;
      } else {
        boundary = Math.min(boundary, d);
      }
    }
  }
  const fissure = clamp((boundary - nearest - 0.044) * 9.0);
  const grain = 0.5 + 0.5 * Math.sin((u * 83 + fine * 0.71 + large * 2.1) * Math.PI);
  const plateTone = 0.73 + plate * 0.32 + large * 0.23;
  const dust = clamp((large * 0.66 + fine * 0.34 - 0.57) * 2.8);
  return [
    [111 + dust * 13, 102 + dust * 13, 91 + dust * 17],
    plateTone * (0.55 + 0.45 * fissure ** 0.41) + grit * 0.087 - 0.085 * grain,
    0.32 * fissure ** 0.42 + grain * 0.11 + fine * 0.10 + grit * 0.063,
    0.74 + 0.22 * grain,
  ];
}

function soilSample(u, v, { large, fine, grit }) {
  const litter = Math.sin((u * 91 + v * 31 + fine * 1.9) * Math.PI) *
    Math.sin((u * 33 - v * 53 + large * 0.5) * Math.PI);
  const pebble = grit > 0.43 && fine > 0.60;
  return [
    pebble ? [154, 127, 102] : [109, 85, 61],
    0.76 + large * 0.39 + fine * 0.18 + grit * 0.16 + Math.max(litter - 0.73, 0) * 0.29,
    0.11 * large + 0.13 * fine + grit * 0.12 + (pebble ? 0.08 : 0),
    0.86 + fine * 0.12,
  ];
}

// Narrow pine boards laid in a herringbone, as on the gallery's ceiling (lastsecond-17).
function boardSample(u, v, { large, fine, grit }) {
  const band = Math.floor(u * 4), f = fract(u * 4), way = band % 2 ? 1 : -1;
  const line = fract((v * 16 + way * f * 4 + 16)), id = hash(Math.floor((v * 16 + way * f * 4 + 16)) % 16, band);
  const joint = line < 0.05 || f < 0.02;
  const grain = Math.sin((v * 160 - way * f * 34 + fine * 2.4) * Math.PI * 0.7) * 0.5 + 0.5;
  return [joint ? [70, 44, 24] : [190, 132, 78], (0.78 + 0.28 * id) * (0.9 + 0.1 * grain) + large * 0.08 + grit * 0.03, joint ? 0 : 0.22 + grain * 0.03, 0.62 + 0.1 * fine];
}

function plain(color, smoothness, stretch = 1) {
  const base = rgb(color);
  return (u, v, { large, fine, grit }) => {
    const stripe = Math.sin((u * 60 + large * 0.48 + Math.sin(v * 18) * 0.18) * Math.PI) * 0.5 + 0.5;
    return [
      base, 0.86 + large * 0.19 + fine * 0.12 + grit * 0.09 - (stripe - 0.5) * stretch * 0.16,
      fine * 0.16 + grit * 0.065 + stripe * stretch * 0.16,
      smoothness + 0.09 * fine,
    ];
  };
}

// Limewash on gypsum: nearly even, with soft trowel marks and faint yellowing.
function limewash(u, v, { large, fine, grit }) {
  const age = clamp((large - 0.5) * 1.6);
  return [[240 - age * 8, 235 - age * 14, 224 - age * 26], 0.965 + (large - 0.5) * 0.05 + (fine - 0.5) * 0.03 + grit * 0.02, fine * 0.05 + large * 0.12, 0.9];
}

// Night floodlights at the foot of the front: a warm wash that fades up the wall,
// stronger in pools in front of each pier. Driven from applyColors.
export const nightWash = { value: 0 };

function groundWash(material) {
  material.onBeforeCompile = shader => {
    shader.uniforms.akbWash = nightWash;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 groundPosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ngroundPosition = (modelMatrix * vec4(position, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 groundPosition;\nuniform float akbWash;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          vec3 q = groundPosition;
          float ax = abs(q.x), wall = ax < 6.4 ? -23.0 : ax < 7.9 ? -23.0 - (ax - 6.4) * 1.23 : ax < 14.5 ? -24.85 + (ax - 7.9) * 0.84 : -16.8;
          float facade = exp(-max(q.z - wall - 0.6, 0.0) * 0.42);
          float pools = 0.6 + 0.4 * pow(0.5 + 0.5 * cos(q.x * 0.78 + 0.4), 2.0);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.72, 0.45) * akbWash * 0.55 * facade * pools;
        }`);
  };
  material.customProgramCacheKey = () => 'akbarieh-ground-wash';
  return material;
}

function wallWeather(material) {
  material.onBeforeCompile = shader => {
    shader.uniforms.akbWash = nightWash;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 masonryPosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nmasonryPosition = (modelMatrix * vec4(position, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 masonryPosition;\nuniform float akbWash;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          vec3 q = masonryPosition;
          float pools = 0.55 + 0.45 * pow(0.5 + 0.5 * cos(q.x * 0.78 + 0.4), 2.0);
          float rise = exp(-max(q.y, 0.0) * 0.27) * (0.75 + 0.25 * smoothstep(7.0, 8.1, q.y));
          float front = smoothstep(-14.0, -16.5, q.z);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.8, 0.55) * akbWash * pools * rise * front;
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 p = masonryPosition;
        float streak = 0.5 + 0.25 * sin(p.x * 3.29 + p.z * 5.2) + 0.25 * cos(p.x * 9.8 - p.z * 6.7 + p.y * 1.4);
        float damp = 1.0 - smoothstep(0.12, 0.58 + 0.44 * streak, p.y);
        float kiln = 0.96 + 0.055 * sin(p.x * 1.47 + p.y * 2.3 + p.z) + 0.035 * cos(p.y * 3.9 - p.x * 0.9);
        float streaks = 0.5 + 0.5 * sin(p.x * 23.0 + sin(p.x * 3.1 + p.z) * 2.0) * sin(p.x * 7.3 - p.z * 4.1);
        float wash = smoothstep(7.2 - 2.0 * streaks, 7.9, p.y) * (0.5 + 0.5 * streaks);
        float drip = smoothstep(0.62, 0.95, streaks) * smoothstep(2.4, 5.8, p.y) * 0.35;
        vec3 soot = vec3(0.70, 0.64, 0.58);
        diffuseColor.rgb *= kiln * mix(vec3(1.0), vec3(0.47, 0.43, 0.40), damp * 0.87);
        diffuseColor.rgb *= mix(vec3(1.0), soot, clamp(wash * 0.55 + drip * 0.4, 0.0, 0.6));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))), 0.2);
      `);
  };
  material.customProgramCacheKey = () => 'akbarieh-wall-weather';
  return material;
}

// Moulded plaster band under the gallery's ceiling: three tiers of small pointed niches hanging one over the other (img-09).
function friezeMaterial() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const d = c.getContext('2d');
  d.fillStyle = '#e4ddcf'; d.fillRect(0, 0, 512, 128);
  for (let row = 0; row < 3; row++) for (let i = -1; i < 17; i++) {
    const w = 32, x = i * w + (row % 2) * w / 2, y = 8 + row * 40, g = d.createLinearGradient(x, y, x, y + 38);
    g.addColorStop(0, '#8d8170'); g.addColorStop(0.5, '#c9bfae'); g.addColorStop(1, '#efe9dd');
    d.fillStyle = g; d.beginPath(); d.moveTo(x + 3, y + 38); d.lineTo(x + 3, y + 18); d.quadraticCurveTo(x + 6, y + 8, x + w / 2, y); d.quadraticCurveTo(x + w - 6, y + 8, x + w - 3, y + 18); d.lineTo(x + w - 3, y + 38); d.fill();
    d.fillStyle = 'rgba(110,98,82,0.55)'; d.fillRect(x - 1, y + 14, 2, 26);
  }
  d.fillStyle = '#a89d8c'; d.fillRect(0, 0, 512, 5); d.fillRect(0, 124, 512, 4);
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  map.wrapS = RepeatWrapping;
  map.repeat.set(1 / 2.2, 1 / 0.56);
  map.offset.set(0, -8.15 / 0.56);
  const bump = new CanvasTexture(c);
  bump.wrapS = RepeatWrapping;
  bump.repeat.copy(map.repeat);
  bump.offset.copy(map.offset);
  const m = new MeshStandardMaterial({ name: 'Moulded plaster frieze', map, bumpMap: bump, bumpScale: 2.5, roughness: 0.9, vertexColors: true });
  return m;
}

export function* materialsSteps({ noise2, rng }) {
  let seed = 120; yield;
  const mapped = (name, sample, scale, size, extra) => {
    seed += 7;
    const mat = new MeshStandardMaterial({
      ...surface(noise2(seed, 64), rng(seed), size, scale, sample),
      roughness: 1, vertexColors: true, normalScale: new Vector2(0.64, 0.64), ...extra,
    });
    mat.name = name;
    return mat;
  }; yield;
  const solid = (name, color, extra) => new MeshStandardMaterial({
    name, color, vertexColors: true, roughness: 0.85, ...extra,
  }); yield;
  const relief = { normalScale: new Vector2(0.8, 0.8) }; yield;
  const brick = wallWeather(mapped('Buff fired stretcher brick', bricks(false, 0.58), 2.56, 512, relief)); yield;
  const bond = wallWeather(mapped('Interlocking diagonal brick panels', bricks(true, 0.68), 2.85, 512, relief)); yield;
  const cobble = groundWash(mapped('Rounded river cobbles and recessed joints', cobbles, 1.85, 512, { normalScale: new Vector2(0.55, 0.55) })); yield;
  const stone = mapped('Buff limestone coping', plain(0xc6b7a1, 0.81, 0.23), 1.7, 128); yield;
  const liner = mapped('Blue painted plaster at the wet line', plain(0x2a8fc2, 0.73, 0.16), 1.5, 128); yield;
  const path = mapped('Pale walkway flagstone', plain(0xbdb3a3, 0.78, 0.12), 2, 128); yield;
  const plaster = mapped('Lime-plastered vaults', limewash, 3.1, 256, { normalScale: new Vector2(0.3, 0.3) }); yield;
  const coolVault = plaster.clone(); yield;
  const warmVault = plaster.clone(); yield;
  const wingVault = plaster.clone(); yield;
  const galleryVault = plaster.clone(); yield;
  for (const [mat, color] of [[coolVault, 0xadcce3], [warmVault, 0xf8d5a3], [wingVault, 0xe4eef7], [galleryVault, 0xf1f1ea]]) {
    mat.emissive.set(color);
    mat.emissiveMap = plaster.map;
    mat.emissiveIntensity = 0;
   yield; } yield;
  const clay = mapped('Weathered adobe and roof', plain(0x9f7958, 0.89, 0.3), 3.2, 128); yield;
  const soil = mapped('Dry irrigated garden soil', soilSample, 3.6, 256); yield;
  const bark = mapped('Fissured pine bark', barkSample, 1.45, 192); yield;
  const wood = mapped('Oiled dark door wood', plain(0x634031, 0.69, 1), 1.45, 128); yield;
  const boards = mapped('Herringbone pine boards', boardSample, 1.6, 256); yield;
  const rail = solid('Painted blue-grey steel lattice', 0x557d96, { roughness: 0.57, metalness: 0.18, side: DoubleSide }); yield;
  const sprig = solid('Dry green stems and small leaves', 0x6f7e56, { side: DoubleSide }); yield;
  const litter = solid('Dry pine needles on soil', 0xe4d1ad, { side: DoubleSide }); yield;
  const dark = solid('Rear passage shadows', 0x18140f); yield;
  const plainGlass = solid('Unlit door glazing', 0x36332a, { roughness: 0.41 }); yield;
  const warmGlass = solid('Faint light behind selected wood casements', 0x463529, {
    emissive: 0xfec88d, emissiveIntensity: 0, roughness: 0.59,
  }); yield;
  const glass = [0x37261d, 0x5a2518, 0x243c42, 0x303e2e].map((color, i) => solid('Colored sash glass', color, {
    emissive: new Color([0xffc674, 0xee442b, 0x69b9de, 0x6fa674][i]), emissiveIntensity: 0, roughness: 0.32,
  })); yield;
  const frieze = friezeMaterial(); yield; frieze.userData.ownUV = true; yield;
  return { boards, frieze, brick, bond, cobble, stone, liner, path, plaster, coolVault, warmVault, wingVault, galleryVault, clay, soil, bark, wood, rail, sprig, litter, dark, glass, plainGlass, warmGlass, solid };
}
