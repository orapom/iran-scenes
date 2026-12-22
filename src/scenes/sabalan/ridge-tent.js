// The burlap ridge tent the camps set up beside the alachigh: low walls, a sagging ridge on two poles, sewn patches
// (one a blue print, one pale), a slit door tied open in the gable, guy ropes; some have a sheet of white plastic over
// the roof against the rain.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Group, CylinderGeometry, DoubleSide, Color } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { addUniforms, hazeFrag, U } from './shade.js';
import { detailTextures } from './textures.js';

export const meta = {
  id: 'sabalan/ridge-tent', name: { fa: 'چادر برزنتی', en: 'Burlap ridge tent' }, kind: 'building', place: 'sabalan', made: 'code',
  size: { w: 3.6, d: 7, h: 2.5 }, sources: ['refs flickr_064 (shape, patches, colour)', 'refs aftabnews_038 (plastic sheet on the roof)'], budget: { tris: 4000 },
};

export function clothMaterial(tex) {
  const m = new MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.95, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    addUniforms(sh); sh.uniforms.uDetail = { value: tex.detail };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;');
    sh.fragmentShader = hazeFrag(sh.fragmentShader).replace('#include <common>', '#include <common>\nuniform sampler2D uDetail; varying vec3 vL;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec4 a = texture2D(uDetail, vec2(vL.z * 0.4 + vL.x * 0.3, vL.y * 0.4)), b = texture2D(uDetail, vL.zy * 1.7 + vL.x);
        diffuseColor.rgb *= (0.7 + 0.35 * a.a + 0.3 * (b.r - 0.5)) * (0.72 + 0.28 * smoothstep(0.0, 0.5, vL.y));
        diffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.47, 0.49, abs(fract(vL.z * 0.95) - 0.5));   // the breadths of cloth
        { float l = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l) * vec3(0.8, 0.9, 1.15), 0.4 * uNight); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.55, 0.22) * 0.05 * uNight * smoothstep(2.6, 0.8, vL.y);');
  };
  return m;
}

export function ridgeTent(mat, { L = 4.2, W = 3.2, H = 2.1, sheet = false } = {}) {
  const pos = [], col = [], wall = H * 0.46, NZ = 16, NY = 5;
  const burlap = new Color('#a98a63'), white = new Color('#d9dccf'), blue = new Color('#26365e'), pale = new Color('#c8bfae'), dark = new Color('#18120d');
  const quad = (a, b, c, d, k) => { pos.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) col.push(k.r, k.g, k.b); };
  const ridge = (z) => H - 0.14 * Math.sin(Math.PI * (z / L + 0.5));
  const wx = (y, z) => W / 2 + 0.05 * Math.sin(z * 3.1) * Math.sin(y / wall * 3.1) + 0.1 * (1 - y / wall);
  const roof = (u, z) => [lerp(W / 2 + 0.12, 0, u), lerp(wall - 0.06, ridge(z), u) - 0.09 * Math.sin(u * Math.PI) * (0.6 + 0.4 * Math.sin(z * 2.2)), z];
  function lerp(a, b, t) { return a + (b - a) * t; }
  for (let i = 0; i < NZ; i++) {
    const z0 = -L / 2 + L * i / NZ, z1 = z0 + L / NZ;
    for (const s of [-1, 1]) {
      const sx = ([x, y, z]) => [s * x, y, z];
      for (let j = 0; j < 3; j++) { const y0 = wall * j / 3, y1 = wall * (j + 1) / 3; quad(sx([wx(y0, z0), y0, z0]), sx([wx(y0, z1), y0, z1]), sx([wx(y1, z1), y1, z1]), sx([wx(y1, z0), y1, z0]), burlap); }
      for (let j = 0; j < NY; j++) quad(sx(roof(j / NY, z0)), sx(roof(j / NY, z1)), sx(roof((j + 1) / NY, z1)), sx(roof((j + 1) / NY, z0)), sheet && j > 0 ? white : burlap);
    }
  }
  // the patches sewn on the long side
  for (const [z, y, w, h, k] of [[-0.2 * L, wall * 0.52, 0.8, 0.55, blue], [0.06 * L, wall * 0.6, 0.5, 0.4, pale]]) for (const s of [-1, 1]) quad([s * (W / 2 + 0.13), y - h / 2, z - w / 2], [s * (W / 2 + 0.13), y - h / 2, z + w / 2], [s * (W / 2 + 0.1), y + h / 2, z + w / 2], [s * (W / 2 + 0.1), y + h / 2, z - w / 2], k);
  // the gables; the door side is parted
  for (const e of [-1, 1]) {
    const z = e * L / 2, open = e > 0 ? 0.42 : 0.03, topY = (x) => lerp(ridge(z), wall, Math.abs(x) / (W / 2));
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const x0 = lerp(open, W / 2, i / 5), x1 = lerp(open, W / 2, (i + 1) / 5), zz = (x) => z + e * 0.05 * Math.sin(x * 9);
      quad([s * x0, 0, zz(x0)], [s * x1, 0, zz(x1)], [s * x1 * 0.98, topY(x1), z], [s * x0 * (e > 0 ? 0.25 : 1), topY(x0 * (e > 0 ? 0.25 : 1)), z], burlap);
    }
    if (e > 0) quad([-0.5, 0, z - 0.25], [0.5, 0, z - 0.25], [0.5, H * 0.92, z - 0.25], [-0.5, H * 0.92, z - 0.25], dark);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const parts = [g], wood = new Color('#5b4632');
  const rod = (x0, y0, z0, x1, y1, z1, r, k) => {
    const d = Math.hypot(x1 - x0, y1 - y0, z1 - z0), c = new CylinderGeometry(r, r, d, 5).toNonIndexed(); c.deleteAttribute('uv');
    c.rotateX(Math.acos((y1 - y0) / d)); c.rotateY(Math.atan2(x1 - x0, z1 - z0)); c.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const a = []; for (let i = 0; i < c.attributes.position.count; i++) a.push(k.r, k.g, k.b); c.setAttribute('color', new Float32BufferAttribute(a, 3)); parts.push(c);
  };
  for (const e of [-1, 1]) { rod(0, 0, e * (L / 2 + 0.03), 0, H + 0.18, e * (L / 2 + 0.03), 0.035, wood); rod(0, H, e * L / 2, 0, 0, e * (L / 2 + 1.7), 0.01, pale); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = lerp(-L / 2, L / 2, i / 3); rod(s * W / 2, wall, z, s * (W / 2 + 0.9), 0, z, 0.008, pale); }
  const mesh = new Mesh(mergeGeometries(parts), mat), group = new Group(); group.add(mesh);
  return group;
}

export function build() {
  const g = ridgeTent(clothMaterial(detailTextures()), { L: 7, W: 3.6, H: 2.5, sheet: true });
  g.userData.applyColors = (col, night) => { U.uNight.value = night; U.uHazeK.value = 0; };
  return g;
}
