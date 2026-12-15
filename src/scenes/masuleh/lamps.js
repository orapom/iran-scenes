// The lamps of Masuleh at night: sodium-orange lamps on the walls and along the roof-streets and stairs, white tube
// light under the awnings of the bazaar, green floodlight on the shrine. Their light falls on the walls, roofs and
// lanes near them in pools (as in the night photos). The lamps never move, so the light is worked out once, per
// vertex, when the village is built (attribute aLamp), and costs nothing per frame.
import { Float32BufferAttribute } from 'three';

const COL = [[1.0, 0.4, 0.1], [1.0, 0.93, 0.8], [0.25, 1.0, 0.45]];   // orange, white, green
const REACH = 12, CELLS = REACH;

export function lampSystem() {
  const U = { uLampOn: { value: 0 } };
  // bake(geometry, [[x, y, z, strength, kind]], gain): adds aLamp (rgb light) to the geometry
  function bake(geometry, list, gain = 1) {
    const grid = new Map(), key = (i, k) => i * 4096 + k;
    for (const l of list) { const i = Math.floor(l[0] / CELLS), k = Math.floor(l[2] / CELLS); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = key(i + a, k + b); if (!grid.has(q)) grid.set(q, []); grid.get(q).push(l); } }
    const p = geometry.attributes.position, n = geometry.attributes.normal, out = new Float32Array(p.count * 3), R2 = REACH * REACH;
    for (let v = 0; v < p.count; v++) {
      const x = p.getX(v), y = p.getY(v), z = p.getZ(v), near = grid.get(key(Math.floor(x / CELLS), Math.floor(z / CELLS)));
      if (!near) continue;
      const nx = n.getX(v), ny = n.getY(v), nz = n.getZ(v);
      let r = 0, g = 0, b = 0;
      for (const l of near) {
        const dx = l[0] - x, dy = l[1] - y, dz = l[2] - z, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > R2) continue;
        const inv = 1 / Math.sqrt(d2 + 0.01), f = Math.max(0, (nx * dx + ny * dy + nz * dz) * inv * 0.75 + 0.25), fall = 1 - d2 / R2;
        const w = (l[3] ?? 1) * f * fall * fall / (1 + d2 * 0.06) * gain * 1.5, c = COL[l[4] || 0];
        r += c[0] * w; g += c[1] * w; b += c[2] * w;
      }
      out[v * 3] = r; out[v * 3 + 1] = g; out[v * 3 + 2] = b;
    }
    geometry.setAttribute('aLamp', new Float32BufferAttribute(out, 3));
    return geometry;
  }
  function patch(material) {
    const prev = material.onBeforeCompile;
    material.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLamp; varying vec3 vLampC;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLampC = aLamp;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLampC; uniform float uLampOn;')
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse += diffuseColor.rgb * vLampC * (uLampOn * 3.4);');
    };
    return material;
  }
  return { U, bake, patch, COL };
}
