// The ground of the garden and of the town round it: lawns with dry and trodden patches, bare earth and leaf litter under the
// crowns (commons-20, -21, -48), the bare field at the far end; outside, streets of asphalt and pale dusty lots. In 1891 rough grass
// and trodden earth inside, open country outside. One sheet, coloured in the shader from the plan map and the noise.
import { BufferGeometry, Float32BufferAttribute, Group, Mesh, MeshLambertMaterial, PlaneGeometry } from 'three';
import { shared, dress } from './context.js';
import { BARE, LAWN, LAWN_NOW, SHOULDER as SH, SUNK, STRIP, distToLine, dryAt, earthAt, wallX, inside, outlineOf } from './layout.js';
import { FIELDS } from './old-fields.js';
import { TRACK, avenuesAt } from './house-track.js';
import { PLACE as BEASTS } from './beasts.js';

export const meta = {
  id: 'bagh-e-nazar/ground', name: { fa: 'چمن و خاک باغ', en: 'Lawns and bare earth' }, kind: 'terrain', place: 'bagh-e-nazar', made: 'code',
  size: { w: 184, d: 240, h: 0.2 }, sources: ['places/bagh-e-nazar/NOTES.md#plan'], budget: { tris: 60000 },
};
const wave = (x, z) => 0.028 * Math.sin(x * 0.31 + z * 0.17) + 0.022 * Math.sin(z * 0.43 - x * 0.21) + 0.012 * Math.sin(x * 1.3) * Math.sin(z * 1.1);
// today the beds on both sides of the path before the building lie lower (commons-04, -05, -21; bank.js); in 1891 the ground is trodden level with the
// cobbles where the pack animals stand
const near = (v, a, b, w) => Math.min(1, Math.max(0, Math.min(v - a, b - v) / w + 1)); let today = true;
const wallBed = (x, z) => (z < -72 && z > -76.5 && x > 21 && x < 50 ? near(z, -74.6, -73.1, 1.2) * Math.max(near(x, 23, 32.5, 1.5), near(x, 41, 47.5, 1.5)) : 0);
export const sunk = (x, z) => (x > SUNK.x0 - 2 && x < SUNK.x1 + 1.6 && z > SUNK.z0 - 3 && z < SUNK.z1 + 3 ? near(x, SUNK.x0, SUNK.x1, 1.5) * near(z, SUNK.z0, SUNK.z1, 2.5) : 0);
// beside the avenue's mouth, right of the opening view, the bed is filled up to the paving
const level = (x, z) => (x < 0 && x > -11 && z < -7 && z > -17 ? near(x, SH.x0, SH.x1, 1.6) * near(z, SH.z0, SH.z1, 1.6) : 0);
export const heightAt = (x, z) => { if (today) { const k = level(x, z); return (LAWN_NOW + wave(x, z) - 0.1 * wallBed(x, z) - 0.12 * sunk(x, z)) * (1 - k) - 0.04 * k; } const d = Math.hypot(x - BEASTS.x, z - BEASTS.z), k = Math.min(1, Math.max(0, (8 - d) / 3)); return LAWN + wave(x, z) * (1 - k) + 0.072 * k; };
// the worn ways on the town side in 1891 (town-side.js, wayAt): paler, smooth in the middle, printed by hooves, its edge crumbling; `v`: the colour it is laid into, `g`: the place
const WAYS = (v) => `if (g.y < -91.0 && g.y > -140.0) { vec4 w1 = texture2D(uNoise, g * 0.9), w2 = texture2D(uNoise, g * 4.3 + 0.2), w3 = texture2D(uNoise, g * 0.21); float road = abs(g.y + 105.0 + 1.2 * sin(g.x * 0.07)) - 1.5, to = g.y > -104.5 ? min(abs(g.x + 15.6 - (g.y + 92.0) * 0.35), abs(g.x + (g.y + 92.0) * 0.3)) - 0.25 : 9.0, e = min(road, to) + (w1.r - 0.5) * 1.1 + (w3.g - 0.5) * 0.8, on = smoothstep(0.75, -0.25, e);
        ${v} = mix(${v}, vec3(0.60, 0.515, 0.40) * (0.84 + 0.24 * w1.g), 0.78 * on); ${v} *= 1.0 - 0.34 * on * smoothstep(0.60, 0.68, w2.g) - 0.16 * on * smoothstep(0.58, 0.66, w1.b); ${v} = mix(${v}, vec3(0.33, 0.27, 0.19) * (0.8 + 0.5 * w2.r), 0.55 * smoothstep(0.35, 0.05, abs(e - 0.75)) * w1.b); ${v} *= (0.90 + 0.2 * w3.r) * (1.0 + 0.42 * (w2.r - 0.5) + 0.30 * (texture2D(uNoise, g * 11.0).g - 0.5)); ${v} = mix(${v}, vec3(0.36, 0.30, 0.17) * (0.6 + 0.8 * w2.b), 0.55 * (1.0 - on) * smoothstep(0.52, 0.66, w1.g * 0.6 + w2.a * 0.4)); ${v} = mix(${v}, ${v} * 0.62, smoothstep(-92.9, -91.9, g.y) * 0.7); }`;
export function build(ctx) {
  const S = shared(ctx), old = S.era === 'complete'; today = !old; const G = new Group(), [X0, X1, Z0, Z1] = old ? [-124, 82, -94.5, 157.5] : [-90, 106, -94.5, 149.5], nx = Math.round((X1 - X0) / 1.307), nz = Math.round((Z1 - Z0) / 1.245), g = new PlaneGeometry(X1 - X0, Z1 - Z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2); const line = outlineOf(S.era), closed = [...line, line[0]];
  const p = g.attributes.position, k = new Float32Array(p.count * 3);
  const within = new Uint8Array(p.count), wide = nx + 1; for (let i = 0; i < p.count; i++) within[i] = inside(p.getX(i), p.getZ(i), line) ? 1 : 0;
  const edge = (i) => { for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const q = i + a * wide + b; if (q >= 0 && q < p.count && within[q] !== within[i]) return true; } return false; };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), inn = !!within[i]; p.setY(i, inn ? heightAt(x, z) : LAWN - 0.02);
    const b = Math.min(x - BARE.x0, BARE.x1 - x, z - BARE.z0 + 2, BARE.z1 + 5 - z); k[i * 3] = old ? Math.min(1, Math.max(0, 0.75 - avenuesAt(x, z) * 0.5)) : Math.min(1, Math.max(0, b / 4 + 0.5)); if (!old && x > 19 && x < 57 && z < -72 && z > -77) k[i * 3] = 0.62; if (!old) k[i * 3] = Math.max(k[i * 3], 0.72 * sunk(x, z) * Math.min(1, Math.max(0, (-64.5 - z) / 2)));   // the bed before the building: earth and litter (commons-05)
    if (!old) k[i * 3] = Math.max(k[i * 3], earthAt(x, z)); k[i * 3 + 1] = edge(i) ? Math.min(1, Math.max(0, 0.5 + (inn ? 1 : -1) * distToLine(x, z, closed) / 3)) : inn ? 1 : 0; k[i * 3 + 2] = old ? 0 : dryAt(x, z);   // the distance to the wall, so that its line does not go in steps
  }
  g.setAttribute('aKind', new Float32BufferAttribute(k, 3)); g.computeVertexNormals();
  const uv = 'varying vec3 vKind;', mat = dress(S, new MeshLambertMaterial(), { key: 'ground-' + S.era, vhead: 'attribute vec3 aKind; varying vec3 vKind;', vert: 'vKind = aKind;', head: uv, map: `
    { vec2 q = vWp.xz; vec4 a = texture2D(uNoise, q * 0.011), b = texture2D(uNoise, q * 0.09), c = texture2D(uNoise, q * 0.71 + b.rg * 0.1), d = texture2D(uNoise, q * 3.3); float shade = planAt(vWp).g;
      vec4 t1 = texture2D(uTurf, q * 0.72); float bl = t1.r * (0.72 + 0.56 * b.a), dry = smoothstep(${old ? '0.3, 0.62' : '0.44, 0.74'}, a.b * 0.55 + b.r * 0.3 + t1.g * 0.22);
      vec3 grass = ${old ? 'mix(vec3(0.165, 0.195, 0.085), vec3(0.345, 0.305, 0.18), dry)' : 'mix(vec3(0.135, 0.222, 0.055), vec3(0.285, 0.31, 0.10), dry)'} * (0.05 + 2.1 * pow(bl, 1.25)) * (0.86 + 0.28 * c.g);
      vec3 earth = mix(vec3(0.27, 0.205, 0.135), vec3(0.42, 0.335, 0.235), b.g * 0.5 + c.r * 0.5) * (0.82 + 0.36 * d.r);
      float lf = texture2D(uLeaves, q * 1.13 + 0.2).r; vec3 litter = mix(earth * 0.72, mix(vec3(0.30, 0.205, 0.105), vec3(0.42, 0.33, 0.18), b.a) * (0.45 + 0.95 * lf), smoothstep(0.42, 0.62, lf + (c.g - 0.5) * 0.7));
      float worn = smoothstep(0.34, 0.62, planAt(vWp).b + (c.b - 0.5) * 0.55 + (d.g - 0.5) * 0.3 - bl * 0.25);
      vec3 col = mix(grass, mix(earth, litter, smoothstep(0.35, 0.7, shade + (c.r - 0.5) * 0.7)), worn * ${old ? '0.9' : '0.92'});${old ? `
      col = mix(col, mix(earth * 0.86, litter, 0.55), 0.72 * smoothstep(0.36, 0.60, b.b * 0.6 + c.r * 0.45));   // trodden earth and old leaves between the low growth (kitlv-81838, -81839)` : ''}
      col = mix(col, earth * vec3(1.15, 1.02, 0.9), smoothstep(0.35, 0.75, vKind.x + (c.r - 0.5) * 0.7));
${old ? '' : `
      // the dry west: orange-brown earth, straw and thin grass, their edges ragged (aerial); the pale strip inside the wall
      { float dr = vKind.z + (c.r - 0.5) * 0.55 + (b.a - 0.5) * 0.5; vec3 clay = mix(vec3(0.30, 0.18, 0.085), vec3(0.41, 0.265, 0.14), c.g) * (0.78 + 0.4 * d.r), straw = vec3(0.40, 0.33, 0.16) * (0.25 + 1.5 * bl); col = mix(col, mix(straw, clay, smoothstep(0.42, 0.58, b.g * 0.5 + d.g * 0.3 + c.b * 0.3 + (vKind.z - 0.75) * 0.45)), smoothstep(0.3, 0.55, dr) * step(0.02, vKind.z)); }
      if (q.x < -55.0 && q.y > ${STRIP.z0.toFixed(1)} && q.y < ${STRIP.z1.toFixed(1)}) { float wx = q.y < 57.5 ? ${wallX(12.5).toFixed(3)} + (q.y - 12.5) * ${((wallX(57.5) - wallX(12.5)) / 45).toFixed(5)} : ${wallX(57.5).toFixed(3)} + (q.y - 57.5) * ${((wallX(131) - wallX(57.5)) / 73.5).toFixed(5)}, e = abs(q.x - wx - ${STRIP.off.toFixed(2)}), jt = smoothstep(0.012, 0.004, abs(fract(q.y / 1.5) - 0.5) * 1.5);
        col = mix(col, vec3(0.56, 0.52, 0.44) * (0.78 + 0.22 * c.r + 0.2 * d.g) * (1.0 - 0.45 * jt), smoothstep(0.06, -0.02, e - ${STRIP.half.toFixed(2)} + 0.12 * smoothstep(0.55, 0.75, c.g + (d.b - 0.5) * 0.3)) * (0.75 + 0.25 * smoothstep(0.3, 0.5, b.r))); }`}
      ${old ? `vec3 waste; { vec4 e = texture2D(uNoise, q * 0.0021), f = texture2D(uNoise, q * 0.021), h = texture2D(uNoise, q * 0.3); waste = mix(mix(vec3(0.43, 0.36, 0.27), vec3(0.54, 0.46, 0.355), f.r) * (0.88 + 0.24 * h.r) * vec3(1.06, 1.0, 0.87), mix(vec3(0.17, 0.2, 0.07), vec3(0.36, 0.3, 0.15), e.g) * (0.8 + 0.4 * f.g), smoothstep(0.36, 0.66, e.r + (f.b - 0.5) * 0.2)); }   /* the same land as the sheet outside */ { vec2 g = q; vec4 n1 = texture2D(uNoise, g * 1.3), n2 = texture2D(uNoise, g * 5.7 + 0.3), n3 = texture2D(uNoise, g * 0.37 + 0.1); float nr = smoothstep(60.0, 20.0, distance(vWp, cameraPosition));
        waste *= 1.0 + nr * (0.34 * (n1.r - 0.5) + 0.30 * (n2.g - 0.5)); waste = mix(waste, vec3(0.60, 0.54, 0.44) * (0.7 + 0.5 * n1.b), nr * smoothstep(0.70, 0.76, n2.b) * smoothstep(0.4, 0.6, n3.g)); waste = mix(waste, vec3(0.40, 0.34, 0.19) * (0.6 + 0.8 * n2.r), nr * 0.75 * smoothstep(0.54, 0.68, n3.r * 0.6 + n1.g * 0.4)); ${WAYS('waste')} ${FIELDS('waste', 'g')} }   // pebbles and dry tufts near at hand
      col = mix(waste, col, smoothstep(0.3, 0.7, vKind.y));` : `col = mix(vec3(0.46, 0.385, 0.29) * (0.8 + 0.4 * b.r), col, smoothstep(0.3, 0.7, vKind.y));`}
      ${old ? TRACK('col', 'q') : ''}
      float far = smoothstep(uShadow.z * 0.72, uShadow.z * 0.98, distance(q, uShadow.xy)); col *= 1.0 - far * 0.8 * smoothstep(0.1, 0.8, shade + (c.a - 0.5) * 0.5) * (1.0 - uNight);
      ${old ? 'col *= 1.0 - 0.62 * uNight;' : ''} diffuseColor.rgb = col; }` });
  const m = new Mesh(g, mat); m.receiveShadow = true; m.name = 'lawn'; G.add(m);
  // the land outside, out to the plain
  const R = [0, 118, 200, 340, 700, 1600, 3600], N = 72, P = [], I = [];
  R.forEach((r, j) => { for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; P.push(12 + Math.sin(a) * r, LAWN - 0.06 - (r > 700 ? 8 : 0), 27 + Math.cos(a) * r); } if (j) for (let i = 0; i < N; i++) { const q = (j - 1) * (N + 1) + i; I.push(q, q + N + 1, q + N + 2, q, q + N + 2, q + 1); } });
  const o = new BufferGeometry(); o.setAttribute('position', new Float32BufferAttribute(P, 3)); o.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); o.setIndex(I); o.computeVertexNormals();
  const out = new Mesh(o, dress(S, new MeshLambertMaterial(), { key: 'plain-' + S.era, lamp: 0.6, map: `if (vWp.x > ${(X0 + 0.4).toFixed(1)} && vWp.x < ${(X1 - 0.4).toFixed(1)} && vWp.z > ${(Z0 + 0.5).toFixed(1)} && vWp.z < ${(Z1 - 0.5).toFixed(1)}) discard; /* the garden's own sheet lies here */ { vec4 a = texture2D(uNoise, vWp.xz * 0.0021), b = texture2D(uNoise, vWp.xz * 0.021), c = texture2D(uNoise, vWp.xz * 0.3);
      vec3 dust = mix(vec3(0.43, 0.36, 0.27), vec3(0.54, 0.46, 0.355), b.r) * (0.88 + 0.24 * c.r); vec3 field = mix(vec3(0.17, 0.2, 0.07), vec3(0.36, 0.3, 0.15), a.g);
      ${old ? 'dust *= vec3(1.06, 1.0, 0.87);' : ''} diffuseColor.rgb = mix(dust, field * (0.8 + 0.4 * b.g), ${old ? 'smoothstep(0.36, 0.66, a.r + (b.b - 0.5) * 0.2)' : 'smoothstep(0.5, 0.6, a.r) * smoothstep(300.0, 700.0, length(vWp.xz))'});${old ? ` { vec2 g = vWp.xz; vec4 n1 = texture2D(uNoise, g * 1.3), n2 = texture2D(uNoise, g * 5.7 + 0.3), n3 = texture2D(uNoise, g * 0.37 + 0.1); float nr = smoothstep(60.0, 20.0, distance(vWp, cameraPosition));
        diffuseColor.rgb *= 1.0 + nr * (0.34 * (n1.r - 0.5) + 0.30 * (n2.g - 0.5)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.60, 0.54, 0.44) * (0.7 + 0.5 * n1.b), nr * smoothstep(0.70, 0.76, n2.b) * smoothstep(0.4, 0.6, n3.g)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.40, 0.34, 0.19) * (0.6 + 0.8 * n2.r), nr * 0.75 * smoothstep(0.54, 0.68, n3.r * 0.6 + n1.g * 0.4)); ${WAYS('diffuseColor.rgb')} ${FIELDS('diffuseColor.rgb', 'g')} diffuseColor.rgb *= 1.0 - 0.62 * uNight; }   // pebbles and dry tufts near at hand
` : ''} }` })); out.name = 'plain'; out.receiveShadow = false; G.add(out);
  G.userData.floor = m; G.userData.plain = out; return G;
}
