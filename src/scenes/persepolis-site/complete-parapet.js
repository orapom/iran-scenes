// The same dressed stone and stepped merlon on flights, landings and wall walks.
import { stoneMaterial } from './stone.js';
import { GB, merlon } from './geo.js';
import { completeLight, torchU } from './complete-light.js';

export function freshMats() {
  const cut = (mode, seed) => {
    const m = stoneMaterial(mode, { repair: 0, seed });
    // Keep the masonry joint layout, grain and niche shading from stone.js. Its
    // modern repairs include hard-coded patches independent of the repair rate.
    m.defines.FRESH = 1;
    const compile = m.onBeforeCompile;
    m.onBeforeCompile = (sh) => {
      compile(sh);
      sh.uniforms.lampK = { value: 0 };
      sh.fragmentShader = sh.fragmentShader
        .replace(/bool rep = .*?;/, 'bool rep = false;')
        .replace(/float chip = .*?;/, 'float chip = 0.006;')
        .replace(/float crust = .*?;/, 'float crust = 0.0;')
        .replace(/float flake = .*?;/, 'float flake = 0.0;')
        .replace(/float run = .*?;/, 'float run = 0.0;')
        .replace(/float pit = .*?;/, 'float pit = 0.0;');
      // pass 2: the torches, the moon's cool cast, the sky's and the plain's fill on faces turned from the sun
      Object.assign(sh.uniforms, torchU);
      sh.fragmentShader = completeLight(sh.fragmentShader, { fill: 0.11 });
    };
    m.customProgramCacheKey = () => 'cut-' + mode;
    return m;
  };
  return { wall: cut('wall', 1.7), top: cut('top', 3.1), step: cut('step', 5.3) };
}

// Work along local +z, with +x into the terrace. Transform the boxes together,
// including their normals. Seat each merlon on its own length of coping.
export function parapetRun(gb, a, b, yAt, depth = 0.7, skip = null) {   // skip(x, z): places that carry none (a mud-brick wall stands on them)
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ex = (b[0] - a[0]) / L, ez = (b[1] - a[1]) / L;
  const count = Math.max(1, Math.round(L / 0.95)), pitch = L / count;
  const local = new GB();
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) * pitch; if (skip?.(a[0] + ex * u, a[1] + ez * u)) continue;
    const h = (v) => yAt(a[0] + ex * v, a[1] + ez * v);
    const y = Math.max(h(i * pitch), h((i + 1) * pitch)) + 0.32;
    local.box(0, depth, Math.min(h(i * pitch), h((i + 1) * pitch)) - 0.045, y, i * pitch, (i + 1) * pitch, 'ny');
    merlon(local, depth / 2, y, u, Math.min(0.82, pitch * 0.9), 1.05, 0.52);
  }
  const append = (src, dst, x, z) => {
    for (let i = 0; i < src.length; i += 3)
      dst.push(x + ez * src[i] + ex * src[i + 2], src[i + 1], z - ex * src[i] + ez * src[i + 2]);
  };
  append(local.pos, gb.pos, a[0], a[1]);
  append(local.nor, gb.nor, 0, 0);
}
