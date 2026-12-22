// Ruined rubble walls: a plan's outline raised into thick, battered, weather-worn faces with arched openings sunk into them, a
// broken parapet round the top and a floor of earth on it; and the stone itself: red and grey-brown rubble in pink mortar.
import { BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Mesh } from 'three';
import { simplex2 } from '../noise.js';

const n1 = simplex2(811), n2 = simplex2(823);
export function stoneMaterial(U, { block = 0, bright = 1 } = {}) {
  const m = new MeshStandardMaterial({ roughness: 0.96, vertexColors: true });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uDetail = U.uDetail; sh.uniforms.uNight = U.uNight;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; varying vec3 vWn; uniform sampler2D uDetail; uniform float uNight; vec2 gB;
      // rubble: cells of a jittered grid, their edges the mortar; x: distance to the edge, yz: the slope there, w: the stone's number
      vec4 rubble(vec2 p) {
        vec2 i = floor(p), f = p - i, mr, mg; float md = 8.0, h = 0.0;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), q = i + g; vec2 o = fract(sin(vec2(dot(q, vec2(127.1, 311.7)), dot(q, vec2(269.5, 183.3)))) * 43758.5); vec2 r = g + 0.15 + 0.7 * o - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; h = fract(o.x * 7.7 + o.y * 3.1); } }
        float e = 8.0; vec2 s = vec2(0.0);
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = mg + vec2(x, y), q = i + g; vec2 o = fract(sin(vec2(dot(q, vec2(127.1, 311.7)), dot(q, vec2(269.5, 183.3)))) * 43758.5); vec2 r = g + 0.15 + 0.7 * o - f, dd = r - mr; if (dot(dd, dd) > 1e-4) { float d = dot(0.5 * (mr + r), normalize(dd)); if (d < e) { e = d; s = normalize(dd); } } }
        return vec4(e, s, h);
      }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 an = abs(normalize(vWn)); bool top = an.y > 0.75; vec2 uv = top ? vWp.xz : (an.x > an.z ? vWp.zy : vWp.xy);
        vec4 t1 = texture2D(uDetail, uv * 0.13), t2 = texture2D(uDetail, uv * 0.9 + 0.3), t3 = texture2D(uDetail, uv * 3.1);
        float fw = length(fwidth(uv)) * 3.0;
        vec4 r = rubble((uv + (t2.rg - 0.5) * 0.12) * ${block ? 'vec2(1.9, 3.2)' : 'vec2(2.7, 3.4)'});
        float st = smoothstep(0.03, 0.12, r.x) * (1.0 - smoothstep(0.5, 1.6, fw));
        vec3 sc = mix(vec3(0.36, 0.2, 0.17), vec3(0.42, 0.33, 0.29), smoothstep(0.35, 0.6, r.w)); sc = mix(sc, vec3(0.56, 0.44, 0.37), smoothstep(0.8, 0.95, r.w)); sc = mix(sc, vec3(0.22, 0.17, 0.16), smoothstep(0.16, 0.05, r.w));
        vec3 mo = mix(vec3(0.56, 0.33, 0.28), vec3(0.62, 0.47, 0.4), t1.a);
        vec3 w = mix(mo * 0.8, sc * (0.75 + 0.5 * t2.r), top ? 0.15 : mix(0.55, 1.0, st) * st + 0.55 * (1.0 - step(0.001, st)) * 0.0);
        w = mix(w, mo * 0.92, smoothstep(0.55, 0.75, t1.g * 0.6 + t2.a * 0.4) * 0.6);                 // plaster and mud still clinging
        w *= (0.82 + 0.3 * t1.r) * (0.9 + 0.2 * t3.r) * ${bright.toFixed(2)};
        gB = top ? vec2(0.0) : r.yz * smoothstep(0.14, 0.02, r.x) * (1.0 - smoothstep(0.3, 1.2, fw));
        diffuseColor.rgb *= mix(w, vec3(dot(w, vec3(0.3, 0.55, 0.15))), 0.7 * uNight);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 N = normalize(vWn); vec3 b = an.y > 0.75 ? vec3(0.0) : (an.x > an.z ? vec3(0.0, gB.y, gB.x) : vec3(gB.x, gB.y, 0.0)); normal = normalize((viewMatrix * vec4(normalize(N + b * 0.6), 0.0)).xyz); if (!gl_FrontFacing) normal = -normal; }`);
  };
  m.customProgramCacheKey = () => 'hormuz-rubble' + block + bright; return m;
}

// an arched opening's depth at (u, v) metres from its foot's middle: w wide, h high, d deep
export const arch = (u, v, w, h, d) => { const a = Math.abs(u) / (w / 2); if (a >= 1 || v < 0) return 0; const top = h - w * 0.5 + w * 0.5 * Math.sqrt(1 - a * a); return v < top ? d : 0; };

// block: { p: outline [e, n], h, base }; y0 the court's height; o.recess(edge, u, v, L) → metres sunk into the face; o.ruin: how
// broken the top is; o.rim: a parapet's height. Returns one mesh in scene coordinates (x = -n, z = -e)
export function ruin(block, y0, mat, { step = 0.45, recess, ruinK = 1, rim = 0.8, batter = 0.05, topStep = 1.5, open = [], low } = {}) {
  const P = block.p.slice(); let A = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) A += P[j][0] * P[i][1] - P[i][0] * P[j][1]; if (A < 0) P.reverse();
  const pos = [], col = [], idx = [], b0 = y0 + (block.base ? block.base - 0.4 : -(block.foot ?? 0.6)), H = y0 + block.h;
  const push = (e, y, n, c) => { pos.push(-n, y, -e); col.push(c, c, c); return pos.length / 3 - 1; };
  const topY = (e, n) => H + (low && low(e, n) ? 0 : rim) * Math.max(0, 0.45 + 0.8 * n1(e * 0.13, n * 0.13) + 0.2 * n2(e * 0.45, n * 0.45)) * ruinK + 0.12 * n2(e * 1.3, n * 1.3);
  for (let k = 0; k < P.length; k++) {
    const a = P[k], b = P[(k + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.3) continue;
    // at the corners the faces meet on the mitre, so nothing gapes
    const mit = (p, q, r) => { const a1 = [q[0] - p[0], q[1] - p[1]], a2 = [r[0] - q[0], r[1] - q[1]], l1 = Math.hypot(...a1) || 1, l2 = Math.hypot(...a2) || 1, x = a1[1] / l1 + a2[1] / l2, y = -a1[0] / l1 - a2[0] / l2, l = Math.hypot(x, y) || 1, c = Math.max(0.5, (x * a1[1] - y * a1[0]) / l1 / l); return [x / l / c, y / l / c]; };
    const mA = mit(P[(k + P.length - 1) % P.length], a, b), mB = mit(a, b, P[(k + 2) % P.length]);
    const du = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], ou = [du[1], -du[0]], nu = Math.max(1, Math.round(L / step)), hT = H + rim - b0, nv = Math.max(2, Math.round(hT / step)), base = pos.length / 3;
    for (let j = 0; j <= nv + 2; j++) for (let i = 0; i <= nu; i++) {
      const u = L * i / nu, e0 = a[0] + du[0] * u, m0 = a[1] + du[1] * u, tY = topY(e0, m0), v = Math.min(1, j / nv), y = b0 + (tY - b0) * v, ed = Math.min(1, u / 0.6, (L - u) / 0.6);
      let out = batter * (tY - y) + (0.22 * n1((e0 + m0) * 0.35, y * 0.35 + k) + 0.1 * n2((e0 - m0) * 1.1, y * 1.1)) * ed, c = 1;
      if (recess && j <= nv) { const r = recess(k, u, y - y0, L, a, b); if (r) { out -= r; c = 0.45; } }
      if (j > nv) out = -0.75 * (j - nv === 1 ? 1 : 1.0);
      const yy = j <= nv ? y : j === nv + 1 ? tY - 0.05 + 0.1 * n2(e0, m0) : H - 0.1;
      const o2 = i === 0 ? mA : i === nu ? mB : ou; push(e0 + o2[0] * out, yy, m0 + o2[1] * out, c * (0.82 + 0.18 * Math.min(1, (y - b0) / 2)));
    }
    const s = nu + 1; for (let j = 0; j < nv + 2; j++) for (let i = 0; i < nu; i++) { const p = base + j * s + i; idx.push(p, p + 1, p + s, p + 1, p + s + 1, p + s); }
  }
  // the earth on top, cut to the outline
  const es = P.map((p) => p[0]), ns = P.map((p) => p[1]), e0 = Math.min(...es), e1 = Math.max(...es), m0 = Math.min(...ns), m1 = Math.max(...ns), q = topStep, map = new Map();
  const inside = (e, n) => { let c = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > n) !== (P[b][1] > n) && e < P[b][0] + (P[a][0] - P[b][0]) * (n - P[b][1]) / (P[a][1] - P[b][1])) c = !c; return c && !open.some((f) => f(e, n)); };
  const vt = (i, j) => { const key = i * 9999 + j; if (!map.has(key)) { const e = e0 + i * q, n = m0 + j * q; map.set(key, push(e, H + 0.05 * n1(e * 0.3, n * 0.3), n, 1)); } return map.get(key); };
  for (let i = 0; i < (e1 - e0) / q; i++) for (let j = 0; j < (m1 - m0) / q; j++) if (inside(e0 + (i + 0.5) * q, m0 + (j + 0.5) * q)) { const a = vt(i, j), b = vt(i + 1, j), c = vt(i, j + 1), d = vt(i + 1, j + 1); idx.push(a, b, c, b, d, c); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
