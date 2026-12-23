// The ground of the garden and of the town round it: lawns with dry and trodden patches, bare earth and leaf litter under the
// crowns (commons-20, -21, -48), the bare field at the far end; outside, streets of asphalt and pale dusty lots. In 1891 rough grass
// and trodden earth inside, open country outside. One sheet, coloured in the shader from the plan map and the noise.
import { BufferGeometry, Float32BufferAttribute, Group, Mesh, MeshLambertMaterial, PlaneGeometry } from 'three';
import { shared, dress } from './context.js';
import { BARE, LAWN, OUTLINE, inside, oldPath } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/ground', name: { fa: 'چمن و خاک باغ', en: 'Lawns and bare earth' }, kind: 'terrain', place: 'bagh-e-nazar', made: 'code',
  size: { w: 184, d: 240, h: 0.2 }, sources: ['places/bagh-e-nazar/NOTES.md#plan'], budget: { tris: 60000 },
};
const wave = (x, z) => 0.028 * Math.sin(x * 0.31 + z * 0.17) + 0.022 * Math.sin(z * 0.43 - x * 0.21) + 0.012 * Math.sin(x * 1.3) * Math.sin(z * 1.1);
// today the bed between the path and the service building lies lower (commons-21, bank.js)
const near = (v, a, b, w) => Math.min(1, Math.max(0, Math.min(v - a, b - v) / w + 1)); let today = true;
export const heightAt = (x, z) => LAWN + wave(x, z) - (today && z < -72 && z > -76.5 && x > 21 && x < 50 ? 0.17 * near(z, -74.6, -73.1, 1.2) * Math.max(near(x, 23, 32.5, 1.5), near(x, 41, 47.5, 1.5)) : 0);
export function build(ctx) {
  const S = shared(ctx), old = S.era === 'complete'; today = !old; const G = new Group(), nx = 150, nz = 196, g = new PlaneGeometry(196, 244, nx, nz); g.rotateX(-Math.PI / 2); g.translate(8, 0, 27.5);
  const p = g.attributes.position, k = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), inn = inside(x, z, OUTLINE); p.setY(i, inn ? heightAt(x, z) : LAWN - 0.02);
    const b = Math.min(x - BARE.x0, BARE.x1 - x, z - BARE.z0 + 2, BARE.z1 + 5 - z); k[i * 3] = old ? Math.min(1, Math.max(0, 0.75 - oldPath(x, z) * 0.5)) : Math.min(1, Math.max(0, b / 4 + 0.5)); if (!old && x > 19 && x < 57 && z < -72 && z > -77) k[i * 3] = 0.62;   // the bed before the building: earth and litter (commons-05)
    k[i * 3 + 1] = inn ? 1 : 0; k[i * 3 + 2] = 0;
  }
  g.setAttribute('aKind', new Float32BufferAttribute(k, 3)); g.computeVertexNormals();
  const uv = 'varying vec3 vKind;', mat = dress(S, new MeshLambertMaterial(), { key: 'ground-' + S.era, vhead: 'attribute vec3 aKind; varying vec3 vKind;', vert: 'vKind = aKind;', head: uv, map: `
    { vec2 q = vWp.xz; vec4 a = texture2D(uNoise, q * 0.011), b = texture2D(uNoise, q * 0.09), c = texture2D(uNoise, q * 0.71 + b.rg * 0.1), d = texture2D(uNoise, q * 3.3); float shade = planAt(vWp).g;
      vec4 bl = texture2D(uNoise, q * vec2(9.7, 6.1)); vec3 grass = mix(vec3(0.082, 0.12, 0.036), vec3(0.195, 0.225, 0.07), b.r * 0.8 + 0.3 * c.g) * (0.5 + 0.95 * bl.g) * (0.86 + 0.28 * d.a); grass = mix(grass, ${old ? 'vec3(0.365, 0.295, 0.155) * (0.7 + 0.6 * bl.r)' : 'vec3(0.30, 0.27, 0.10)'}, ${old ? 'smoothstep(0.34, 0.56, a.b * 0.55 + b.b * 0.5) * 0.92' : 'smoothstep(0.52, 0.7, a.b * 0.6 + b.b * 0.45) * 0.6'});
      vec3 earth = mix(vec3(0.27, 0.205, 0.135), vec3(0.42, 0.335, 0.235), b.g * 0.5 + c.r * 0.5) * (0.82 + 0.36 * d.r);
      vec3 litter = mix(vec3(0.17, 0.125, 0.07), vec3(0.36, 0.265, 0.14), smoothstep(0.45, 0.62, c.g)) * (0.7 + 0.6 * d.b);
      float worn = smoothstep(0.42, 0.62, shade * 0.42 + a.g * 0.52 + (c.b - 0.5) * 0.5 + (d.g - 0.5) * 0.25);
      vec3 col = mix(grass, mix(earth, litter, smoothstep(0.35, 0.7, shade + (c.r - 0.5) * 0.7)), ${old ? 'min(1.0, worn * 0.8 + 0.55 * smoothstep(0.44, 0.6, b.a * 0.6 + c.a * 0.42))' : 'worn * 0.88'});
      col = mix(col, earth * vec3(1.15, 1.02, 0.9), smoothstep(0.35, 0.75, vKind.x + (c.r - 0.5) * 0.7));
      col = mix(vec3(0.46, 0.385, 0.29) * (0.8 + 0.4 * b.r), col, smoothstep(0.3, 0.7, vKind.y));
      float far = smoothstep(uShadow.z * 0.72, uShadow.z * 0.98, distance(q, uShadow.xy)); col *= 1.0 - far * 0.8 * smoothstep(0.1, 0.8, shade + (c.a - 0.5) * 0.5) * (1.0 - uNight);
      diffuseColor.rgb = col; }` });
  const m = new Mesh(g, mat); m.receiveShadow = true; m.name = 'lawn'; G.add(m);
  // the land outside, out to the plain
  const R = [0, 118, 200, 340, 700, 1600, 3600], N = 72, P = [], I = [];
  R.forEach((r, j) => { for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; P.push(12 + Math.sin(a) * r, LAWN - 0.06 - (r > 700 ? 8 : 0), 27 + Math.cos(a) * r); } if (j) for (let i = 0; i < N; i++) { const q = (j - 1) * (N + 1) + i; I.push(q, q + N + 1, q + N + 2, q, q + N + 2, q + 1); } });
  const o = new BufferGeometry(); o.setAttribute('position', new Float32BufferAttribute(P, 3)); o.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); o.setIndex(I); o.computeVertexNormals();
  const out = new Mesh(o, dress(S, new MeshLambertMaterial(), { key: 'plain-' + S.era, lamp: 0.6, map: `if (vWp.x > -84.0 && vWp.x < 100.0 && vWp.z > -90.0 && vWp.z < 140.0) discard; /* the garden's own sheet lies here */ { vec4 a = texture2D(uNoise, vWp.xz * 0.0021), b = texture2D(uNoise, vWp.xz * 0.021), c = texture2D(uNoise, vWp.xz * 0.3);
      vec3 dust = mix(vec3(0.43, 0.36, 0.27), vec3(0.54, 0.46, 0.355), b.r) * (0.88 + 0.24 * c.r); vec3 field = mix(vec3(0.17, 0.2, 0.07), vec3(0.36, 0.3, 0.15), a.g);
      diffuseColor.rgb = mix(dust, field * (0.8 + 0.4 * b.g), ${old ? 'smoothstep(0.36, 0.66, a.r + (b.b - 0.5) * 0.2)' : 'smoothstep(0.5, 0.6, a.r) * smoothstep(300.0, 700.0, length(vWp.xz))'}); }` })); out.name = 'plain'; out.receiveShadow = false; G.add(out);
  G.userData.floor = m; G.userData.plain = out; return G;
}
