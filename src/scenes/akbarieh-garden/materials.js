import {
  Color, DataTexture, DoubleSide, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace,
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

function bricks(herringbone) {
  const buff = rgb(0xd1af84), toast = rgb(0xc3a179), grout = rgb(0xdbccb3);
  return (u, v, { large, fine, grit }) => {
    let x, y, id;
    if (herringbone) {
      const p = (u + v) * 24, q = (v - u) * 24;
      const i = Math.floor(p), j = Math.floor(q);
      const step = ((i + j) % 6 + 6) % 6;
      if (step < 3) {
        x = (fract(p) + step) / 3;
        y = fract(q);
        id = hash((i - step) % 24, j % 24);
      } else {
        x = (fract(q) + step - 3) / 3;
        y = fract(p);
        id = hash(i % 24, (j - step + 3) % 24);
      }
    } else {
      const course = v * 32 + (fine - 0.5) * 0.035;
      const row = Math.floor(course);
      const stretcher = u * 12 + (row % 2) * 0.5 + (fine - 0.5) * 0.031;
      x = fract(stretcher);
      y = fract(course);
      id = hash(Math.floor(stretcher) % 12, row % 32);
    }
    const edge = Math.min(Math.min(x, 1 - x) * 2.7, Math.min(y, 1 - y));
    const joint = edge < 0.091 + grit * 0.025 + (fine - 0.5) * 0.034;
    const tone = (joint ? 0.94 + 0.10 * fine : 0.91 + 0.12 * id + 0.07 * fine) *
      (0.94 + 0.10 * large) + grit * 0.057;
    return [
      joint ? grout : id > 0.17 ? buff : toast,
      tone, joint ? 0.06 + fine * 0.035 : 0.24 + Math.min(edge, 0.09) + fine * 0.036 + grit * 0.022,
      joint ? 0.94 : 0.77 + 0.13 * fine,
    ];
  };
}

function cobbles(u, v, { large, fine, grit }) {
  const x = u * 19 + (large - 0.5) * 0.42;
  const y = v * 19 + (fine - 0.5) * 0.11;
  let distance = 4, next = 5, tone = 0;
  for (let j = -1; j <= 1; j++) {
    for (let k = -1; k <= 1; k++) {
      const cx = Math.floor(x) + k, cy = Math.floor(y) + j;
      const idX = (cx + 19) % 19, idY = (cy + 19) % 19;
      const h = hash(idX, idY);
      const dx = x - cx - 0.20 - h * 0.61;
      const dy = y - cy - 0.22 - hash(idY + 35, idX) * 0.57;
      const cross = (h - 0.5) * 0.33 * dx * dy;
      const d = dx * dx * (0.78 + h * 0.42) + dy * dy * (1.28 - h * 0.43) + cross;
      if (d < distance) {
        next = distance;
        distance = d;
        tone = h;
      } else {
        next = Math.min(next, d);
      }
    }
  }
  const radius = 0.51 + tone * 0.14;
  const joint = Math.sqrt(next) - Math.sqrt(distance);
  const boundary = Math.min(radius - Math.sqrt(distance), (joint - 0.041) * 0.88);
  const edge = clamp(boundary * 6.7);
  const dome = Math.sqrt(clamp(1 - distance / (radius * radius * 1.22)));
  const pebble = boundary > -0.012;
  return [
    pebble ? [214 + tone * 12, 199 + tone * 21, 184 + tone * 27] : [170, 155, 137],
    (0.86 + 0.16 * tone) * (0.92 + 0.16 * large) + grit * 0.073,
    0.03 + 0.37 * edge ** 0.57 * dome + fine * 0.049 + grit * 0.027,
    pebble ? 0.76 + 0.16 * tone : 0.99,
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

function wallWeather(material) {
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 masonryPosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nmasonryPosition = (modelMatrix * vec4(position, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 masonryPosition;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 p = masonryPosition;
        float streak = 0.5 + 0.25 * sin(p.x * 3.29 + p.z * 5.2) + 0.25 * cos(p.x * 9.8 - p.z * 6.7 + p.y * 1.4);
        float damp = 1.0 - smoothstep(0.12, 0.58 + 0.44 * streak, p.y);
        float kiln = 0.96 + 0.055 * sin(p.x * 1.47 + p.y * 2.3 + p.z) + 0.035 * cos(p.y * 3.9 - p.x * 0.9);
        diffuseColor.rgb *= kiln * mix(vec3(1.0), vec3(0.47, 0.43, 0.40), damp * 0.87);
      `);
  };
  material.customProgramCacheKey = () => 'akbarieh-wall-weather';
  return material;
}

export function materials({ noise2, rng }) {
  let seed = 120;
  const mapped = (name, sample, scale, size, extra) => {
    seed += 7;
    const mat = new MeshStandardMaterial({
      ...surface(noise2(seed, 64), rng(seed), size, scale, sample),
      roughness: 1, vertexColors: true, normalScale: new Vector2(0.64, 0.64), ...extra,
    });
    mat.name = name;
    return mat;
  };
  const solid = (name, color, extra) => new MeshStandardMaterial({
    name, color, vertexColors: true, roughness: 0.85, ...extra,
  });
  const brick = wallWeather(mapped('Buff fired stretcher brick', bricks(false), 2.56, 384));
  const bond = wallWeather(mapped('Interlocking diagonal brick panels', bricks(true), 2.85, 384));
  const cobble = mapped('Rounded river cobbles and recessed joints', cobbles, 1.88, 384, { normalScale: new Vector2(0.85, 0.85) });
  const stone = mapped('Buff limestone coping', plain(0xc6b7a1, 0.81, 0.23), 1.7, 128);
  const liner = mapped('Blue painted plaster at the wet line', plain(0x135ea7, 0.73, 0.16), 1.5, 128);
  const path = mapped('Pale walkway flagstone', plain(0xbdb3a3, 0.78, 0.12), 2, 128);
  const plaster = mapped('Lime-plastered vaults', plain(0xebe7dd, 0.88, 0.06), 2.4, 128);
  const coolVault = plaster.clone();
  const warmVault = plaster.clone();
  const wingVault = plaster.clone();
  for (const [mat, color] of [[coolVault, 0xadcce3], [warmVault, 0xf8d5a3], [wingVault, 0xffd7a0]]) {
    mat.emissive.set(color);
    mat.emissiveMap = plaster.map;
    mat.emissiveIntensity = 0;
  }
  const clay = mapped('Weathered adobe and roof', plain(0x9f7958, 0.89, 0.3), 3.2, 128);
  const soil = mapped('Dry irrigated garden soil', soilSample, 3.6, 256);
  const bark = mapped('Fissured pine bark', barkSample, 1.45, 192);
  const wood = mapped('Oiled dark door wood', plain(0x634031, 0.69, 1), 1.45, 128);
  const rail = solid('Painted blue-grey steel lattice', 0x557d96, { roughness: 0.57, metalness: 0.18, side: DoubleSide });
  const sprig = solid('Dry green stems and small leaves', 0x6f7e56, { side: DoubleSide });
  const litter = solid('Dry pine needles on soil', 0xe4d1ad, { side: DoubleSide });
  const dark = solid('Rear passage shadows', 0x18140f);
  const plainGlass = solid('Unlit door glazing', 0x36332a, { roughness: 0.41 });
  const warmGlass = solid('Faint light behind selected wood casements', 0x463529, {
    emissive: 0xfec88d, emissiveIntensity: 0, roughness: 0.59,
  });
  const glass = [0x37261d, 0x5a2518, 0x243c42, 0x303e2e].map((color, i) => solid('Colored sash glass', color, {
    emissive: new Color([0xffc674, 0xee442b, 0x69b9de, 0x6fa674][i]), emissiveIntensity: 0, roughness: 0.32,
  }));
  return { brick, bond, cobble, stone, liner, path, plaster, coolVault, warmVault, wingVault, clay, soil, bark, wood, rail, sprig, litter, dark, glass, plainGlass, warmGlass, solid };
}
