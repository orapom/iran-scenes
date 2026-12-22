// The houses of Masuleh. Each is a box (often two or three) of clay-plastered walls turned its own way to follow the
// contour, so most show two faces, one in the sun and one in shade: L-shaped, stepped back behind a terrace, an upper
// storey jutting out on joists, a small room standing on the roof. The fronts are mostly blank plaster with a few deep
// openings, each cut into the wall with real reveals: small windows of many sizes at their own heights, long bands of
// wooden sash, open dark loggias behind posts, projecting timber balconies, arched windows, enclosed timber storeys,
// doors and shopfronts at the lane. The roof is a slab of packed earth on a thin timber eave with its beam ends showing;
// it is the lane or yard of the house above, with chimneys, washing lines, railings and people.
// Walls carry an attribute aW (metres below the eave, metres above the foot, a seed, occlusion) that the wall shader
// uses for rain streaks, damp feet, the stone course and plaster patches (see wallShader).
import { Vector3, Color, MathUtils } from 'three';

const hex = (h) => { const c = new Color(h); return [c.r, c.g, c.b]; };
// clay plaster, from warm yellow ochre to a brown-grey; a few whitewashed or cream fronts
const OCHRE = ['#cdae76', '#c8a76e', '#d2b47e', '#c09f6a', '#d6b985', '#c4a273', '#b89c76', '#ccae80', '#bfa480', '#d1b483', '#b69872', '#c9a564', '#c6a978', '#bea380', '#c79e62', '#b4a088', '#a99479', '#c3a26c'].map(hex);
const CREAM = ['#d9ceb4', '#d2c6aa', '#ddd3bc', '#cfc2a2'].map(hex);
// the photos' walls are greyer and more weathered than fresh ochre: pull each tone part-way to its own grey, and add
// khaki and brown-grey walls that have lost most of their colour
const GREY = ['#b7ab86', '#aaa082', '#c3b68e', '#a39a80', '#bcae84', '#b0a68a', '#c6b994', '#aa9f7c'].map(hex);
for (const c of OCHRE) { const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; for (let i = 0; i < 3; i++) c[i] = (c[i] + (l - c[i]) * 0.12) * 1.07; }
OCHRE.push(...GREY.slice(0, 3));
// the whole town is daubed from the same hill: every tone keeps close to one ochre
{ const m = hex('#bba482'); for (const c of OCHRE) for (let i = 0; i < 3; i++) c[i] += (m[i] - c[i]) * 0.5; }
const STONEWALL = hex('#9a9184');
const WOOD = hex('#5a4330'), WOODD = hex('#3a2c20'), WOODG = hex('#6e6253');
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

// the wall shader: per-pixel weathering driven by aW and a noise texture
export function wallShader(material, noiseTex) {
  const prev = material.onBeforeCompile;
  material.onBeforeCompile = (sh, rr) => {
    if (prev) prev(sh, rr);
    sh.uniforms.uWN = { value: noiseTex };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW; varying vec4 vW; varying float vWU;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = aW; vWU = uv.x * 6.0;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vW; varying float vWU; uniform sampler2D uWN;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          float eave = vW.x, foot = vW.y, sd = vW.z, ao = vW.w, um = vWU;
          vec4 nA = texture2D(uWN, vec2(um * 0.09 + sd * 3.7, foot * 0.07 + sd * 1.3));
          vec4 nB = texture2D(uWN, vec2(um * 0.3 + sd * 5.1, foot * 0.05 + sd * 0.7));
          vec4 nC = texture2D(uWN, vec2(um * 0.21 + 7.1 + sd, foot * 0.21 + sd * 2.3));
          float sk = fract(sd * 13.7); float stoneH = sd >= 2.0 ? 99.0 : (sk < 0.55 ? -0.2 : (sk - 0.55) * 2.2) + (nA.r - 0.5) * 0.5;
          if (foot < stoneH) {
            // rubble stone laid in courses, clay mortar in the joints
            float rowH = 0.3, row = floor(foot / rowH);
            float bx = um / (0.42 + 0.2 * fract(row * 0.618)) + fract(row * 0.37) * 3.0, cx = floor(bx);
            vec2 f = vec2(fract(bx), fract(foot / rowH));
            float hsh = fract(sin(cx * 12.9898 + row * 78.233) * 43758.5453);
            float j = smoothstep(0.02, 0.1, f.x) * smoothstep(0.98, 0.9, f.x) * smoothstep(0.03, 0.14, f.y) * smoothstep(0.97, 0.86, f.y);
            vec3 st = vec3(0.3, 0.28, 0.245) * (0.7 + 0.5 * hsh) * (0.85 + 0.3 * nC.g);
            st = mix(st, vec3(0.38, 0.33, 0.25), 0.3 * step(0.7, hsh));
            diffuseColor.rgb = mix(vec3(0.2, 0.175, 0.14), st, j) * ao;
            diffuseColor.rgb *= sd >= 2.0 ? 1.0 - 0.3 * exp(-eave / 0.5) : 0.75 + 0.25 * smoothstep(-1.5, 0.3, foot);
          } else {
            // plaster: broad lighter and darker patches, fallen plaster showing the straw-and-mud under it
            diffuseColor.rgb *= 0.92 + 0.14 * nA.r;
            float fallen = smoothstep(0.72, 0.75, nC.r) * smoothstep(0.3, 1.2, eave);
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.76, 0.68, 0.56), fallen * 0.85);
            // rain streaks running down from the eave
            float stk = smoothstep(0.5, 0.85, nB.g) * exp(-eave / 2.0);
            diffuseColor.rgb *= 1.0 - 0.2 * stk - 0.14 * exp(-eave / 0.35);
            // the damp, darker and greyer foot of the wall
            float damp = smoothstep(0.9 + nA.g * 0.9, 0.0, foot - stoneH);
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.66, 0.65, 0.62), damp * 0.7);
          }
        }`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= vec3(0.92, 0.9, 0.9);');
  };
  return material;
}

export function houseKit(env) {
  const { walls, roofs, wins, cellUV, CELL, r, R, pick, lights, lampList, folk, smokes, houses } = env;
  const PL = 0.5;
  let H = null;   // the house being built: { tint, seed, lit, cream }
  const roofTint = () => { if (H?.metal) { const k = R(0.9, 1.12); return [0.86 * k, 0.94 * k, 1.02 * k]; } const k = R(0.8, 1.02), m = r(); return m < 0.14 ? [0.58 * k, 0.6 * k, 0.44 * k] : m < 0.35 ? [0.7 * k, 0.69 * k, 0.65 * k] : [0.74 * k, 0.67 * k, 0.56 * k]; };
  const ruvB = (f, x, y, z) => f === 't' || f === 'd' ? [x / 6, z / 6] : [(x + z) / 6, y / 6];
  const white = [1, 1, 1];

  // a face of a box: origin o (u = 0 on the wall's surface), ru the direction of u along it, n its outward normal
  const faceOf = (b, k) => k === 'f' ? { k, o: [b.x0, 0, b.z1], ru: [1, 0, 0], n: [0, 0, 1], len: b.x1 - b.x0 }
    : k === 'b' ? { k, o: [b.x1, 0, b.z0], ru: [-1, 0, 0], n: [0, 0, -1], len: b.x1 - b.x0 }
    : k === 'r' ? { k, o: [b.x1, 0, b.z1], ru: [0, 0, -1], n: [1, 0, 0], len: b.z1 - b.z0 }
      : { k, o: [b.x0, 0, b.z0], ru: [0, 0, 1], n: [-1, 0, 0], len: b.z1 - b.z0 };
  const P = (F, u, y, d = 0) => [F.o[0] + F.ru[0] * u - F.n[0] * d, y, F.o[2] + F.ru[2] * u - F.n[2] * d];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // a quad whose winding is put right for the normal it is given
  function quadN(G, a, b, c, d, n, uv, col, ex) {
    const cr = cross(sub(b, a), sub(c, a));
    if (cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] >= 0) G.quad(a, b, c, d, n, uv, col, ex);
    else G.quad(a, d, c, b, n, [uv[0], uv[3], uv[2], uv[1]], Array.isArray(col[0]) ? [col[0], col[3], col[2], col[1]] : col, ex);
  }
  // a box in a face's frame: u along the wall, y up, d into the wall (negative = standing out of it); outer, top, bottom, sides
  function fbox(G, F, u0, u1, y0, y1, d0, d1, col, faces = 'otbs') {
    const ru = F.ru, nn = F.n, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], c = col;
    if (faces.includes('o')) quadN(G, P(F, u0, y0, d0), P(F, u1, y0, d0), P(F, u1, y1, d0), P(F, u0, y1, d0), nn, uv, c);
    if (faces.includes('t')) quadN(G, P(F, u0, y1, d0), P(F, u1, y1, d0), P(F, u1, y1, d1), P(F, u0, y1, d1), [0, 1, 0], uv, c);
    if (faces.includes('b')) quadN(G, P(F, u0, y0, d0), P(F, u1, y0, d0), P(F, u1, y0, d1), P(F, u0, y0, d1), [0, -1, 0], uv, mul(c, 0.6));
    if (faces.includes('s')) {
      quadN(G, P(F, u0, y0, d0), P(F, u0, y0, d1), P(F, u0, y1, d1), P(F, u0, y1, d0), [-ru[0], 0, -ru[2]], uv, mul(c, 0.85));
      quadN(G, P(F, u1, y0, d0), P(F, u1, y0, d1), P(F, u1, y1, d1), P(F, u1, y1, d0), ru, uv, mul(c, 0.85));
    }
  }
  // a window-atlas quad on (or inside) a face
  function wq(F, cell, u0, u1, y0, y1, d, lit = 0, seed = 0, flip = false) {
    const uv = cellUV(cell, 0, 0, 1, 1);
    wins.quad(P(F, u0, y0, d), P(F, u1, y0, d), P(F, u1, y1, d), P(F, u0, y1, d), F.n, flip ? [uv[1], uv[0], uv[3], uv[2]] : uv, white, { aLit: lit, aSeed: seed });
    if (lit) { const p = wins.w(...P(F, (u0 + u1) / 2, (y0 + y1) / 2, -0.5)); lights.push(p[0], p[1], p[2], seed); }
  }

  // plaster: colour and attributes at a point of a wall
  let V = null;   // the volume being built: { top, uo }
  const aoAt = (y) => (y < 0.9 ? MathUtils.lerp(0.8, 1, MathUtils.clamp(y / 0.9, 0, 1)) : 1) * (V.top - y < 0.8 ? MathUtils.lerp(0.72, 1, (V.top - y) / 0.8) : 1);
  function plasterQuad(F, u0, u1, y0, y1, d, shade = 1, n = F.n) {
    const pts = [[u0, y0], [u1, y0], [u1, y1], [u0, y1]];
    const seed = H.ruin ? 2.5 : H.seed;
    walls.quad(...pts.map(([u, y]) => P(F, u, y, d)), n, pts.map(([u, y]) => [(u + V.uo) / 6, y / 12]),
      pts.map(([, y]) => { const a = aoAt(y) * shade; return mul(H.tint, a); }), { aW: pts.map(([, y]) => [V.top - y, y, seed, aoAt(y) * shade]) });
  }
  // the reveals of an opening, d deep (plaster, darker inside)
  function reveals(F, h) {
    const seed = H.ruin ? 2.5 : H.seed, d = h.d;
    const mr = [-F.ru[0], 0, -F.ru[2]];
    quadN(walls, P(F, h.u0, h.y0, 0), P(F, h.u0, h.y0, d), P(F, h.u0, h.y1, d), P(F, h.u0, h.y1, 0), F.ru, [[0, 0], [1, 0], [1, 1], [0, 1]], mul(H.tint, 0.72), { aW: [V.top - h.y0, Math.max(0.01, h.y0), seed, 0.72] });
    quadN(walls, P(F, h.u1, h.y0, 0), P(F, h.u1, h.y0, d), P(F, h.u1, h.y1, d), P(F, h.u1, h.y1, 0), mr, [[0, 0], [1, 0], [1, 1], [0, 1]], mul(H.tint, 0.72), { aW: [V.top - h.y0, Math.max(0.01, h.y0), seed, 0.72] });
    quadN(walls, P(F, h.u0, h.y0, 0), P(F, h.u1, h.y0, 0), P(F, h.u1, h.y0, d), P(F, h.u0, h.y0, d), [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], mul(H.tint, 0.85), { aW: [V.top - h.y0, Math.max(0.01, h.y0), seed, 0.85] });
    quadN(walls, P(F, h.u0, h.y1, 0), P(F, h.u1, h.y1, 0), P(F, h.u1, h.y1, d), P(F, h.u0, h.y1, d), [0, -1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], mul(H.tint, 0.5), { aW: [V.top - h.y1, h.y1, seed, 0.5] });
  }
  // a wall face with its openings cut out: the plaster in pieces round the holes (and a few metres wide, so the lamps'
  // light, worked out per vertex, can pool on it)
  function wallFace(F, y0, y1, holes) {
    const us = [0, F.len], ys = [y0, y1];
    for (const h of holes) us.push(h.u0, h.u1), ys.push(h.y0, h.y1);
    for (let u = 2.4; u < F.len - 0.6; u += 2.4) us.push(u);
    for (const y of [0, 0.9, V.top - 0.8, ...V.lines]) if (y > y0 + 0.05 && y < y1 - 0.05) ys.push(y);
    const uniq = (a) => a.sort((p, q) => p - q).filter((v, i, s) => i === 0 || v - s[i - 1] > 0.01);
    const U = uniq(us), Y = uniq(ys.filter((y) => y >= y0 && y <= y1));
    for (let j = 0; j < Y.length - 1; j++) for (let i = 0; i < U.length - 1; i++) {
      const cu = (U[i] + U[i + 1]) / 2, cy = (Y[j] + Y[j + 1]) / 2;
      if (holes.some((h) => cu > h.u0 && cu < h.u1 && cy > h.y0 && cy < h.y1)) continue;
      plasterQuad(F, U[i], U[i + 1], Y[j], Y[j + 1], 0);
    }
  }

  // ------------------------------------------------------------ the openings of one storey of one face
  const UPPER = ['row', 'row', 'row', 'row', 'row', 'row', 'pair', 'band', 'band', 'loggia', 'loggia', 'balcony', 'balcony', 'arch', 'timber', 'small'];
  const GROUND = ['door', 'door', 'doorrow', 'doorrow', 'grille', 'small', 'dooropen'];
  const winCell = () => H.cream && r() < 0.6 ? CELL.blue : pick([CELL.small, CELL.small, CELL.sash, CELL.lattice, CELL.shut, CELL.grille, CELL.sash, CELL.small, CELL.sash, r() < 0.3 ? CELL.blue : CELL.small]);
  const litOne = () => (H.lit && r() < 0.5 ? 1 : 0);
  function storeyHoles(type, len, ys0, ys1, out) {
    const fits = (h) => h.u0 > 0.3 && h.u1 < len - 0.3 && h.y1 < ys1 - 0.2 && out.every((o) => h.u1 + 0.3 < o.u0 || h.u0 > o.u1 + 0.3 || h.y1 < o.y0 || h.y0 > o.y1);
    const add = (h) => { if (fits(h)) { out.push(h); return true; } return false; };
    const span = ys1 - ys0;
    if (type === 'blank') {
      if (r() < 0.5) { const w = R(0.4, 0.6), u = R(0.5, len - 0.5 - w), y = ys0 + R(1.1, 1.6); add({ kind: 'win', u0: u, u1: u + w, y0: y, y1: y + R(0.45, 0.7), d: 0.3, cell: pick([CELL.small, CELL.grille, CELL.dark]), lit: litOne(), seed: r() }); }
    } else if (type === 'small') {
      const n = 1 + Math.floor(r() * Math.min(4, len / 1.6)), seg = len / n;
      for (let k = 0; k < n; k++) { const w = R(0.5, 0.95), u = k * seg + R(0.35, Math.max(0.4, seg - w - 0.35)), y = ys0 + R(0.7, 1.35); add({ kind: 'win', u0: u, u1: u + w, y0: y, y1: Math.min(y + R(0.6, 1.3), ys1 - 0.35), d: R(0.25, 0.4), cell: winCell(), lit: litOne(), seed: r() }); }
    } else if (type === 'row' || type === 'doorrow') {
      // a row of tall timber windows, evenly set but not quite: the commonest front of the town (page192, flickr036)
      let a = 0; if (type === 'doorrow') { const w = R(1.0, 1.25), left = r() < 0.5, u = left ? R(0.45, 0.9) : len - w - R(0.45, 0.9); add({ kind: 'door', u0: u, u1: u + w, y0: ys0 + 0.02, y1: ys0 + Math.min(2.15, span - 0.3), d: 0.24, cell: CELL.door, lit: 0, seed: r(), step: true }); }
      const w = R(0.68, 0.95), h = Math.min(type === 'row' ? R(1.35, 1.75) : R(0.9, 1.3), span - 0.95), n = Math.max(1, Math.min(6, Math.floor((len - 0.6) / R(1.65, 2.3)))), seg = len / n, y = ys1 - R(0.42, 0.55) - h, cell = H.cream ? pick([CELL.blue, CELL.sash]) : pick([CELL.sash, CELL.sash, CELL.orsi, CELL.lattice, CELL.small]);
      for (; a < n; a++) { const u = (a + 0.5) * seg - w / 2 + R(-0.12, 0.12); add({ kind: 'win', u0: u, u1: u + w, y0: y, y1: y + h, d: R(0.2, 0.32), cell: r() < 0.12 ? CELL.dark : cell, lit: litOne(), seed: r() }); }
    } else if (type === 'pair') {
      const w = R(0.75, 1.05), h = Math.min(R(1.1, 1.5), span - 1.0), c = len / 2 + R(-0.18, 0.18) * len, g = R(0.5, 1.6), y = ys0 + R(0.75, 0.95), cell = H.cream ? CELL.blue : pick([CELL.sash, CELL.lattice, CELL.orsi, CELL.sash, CELL.small]), lit = litOne(), seed = r();
      add({ kind: 'win', u0: c - g / 2 - w, u1: c - g / 2, y0: y, y1: y + h, d: 0.26, cell, lit, seed }); add({ kind: 'win', u0: c + g / 2, u1: c + g / 2 + w, y0: y, y1: y + h, d: 0.26, cell, lit, seed });
    } else if (type === 'band') {
      const bw = MathUtils.clamp(len * R(0.5, 0.88), 1.8, len - 0.7), c = MathUtils.clamp(len / 2 + R(-0.2, 0.2) * len, bw / 2 + 0.35, len - bw / 2 - 0.35), y = ys0 + R(0.65, 0.85);
      add({ kind: 'band', u0: c - bw / 2, u1: c + bw / 2, y0: y, y1: y + Math.min(R(1.3, 1.65), span - 1.0), d: 0.14, n: Math.max(2, Math.round(bw / R(0.8, 1.15))), cell: pick([CELL.orsi, CELL.sash, CELL.sash, CELL.lattice]), lit: litOne(), seed: r() });
    } else if (type === 'loggia') {
      const lw = MathUtils.clamp(len * R(0.4, 0.8), 2.2, len - 0.8), u = R(0.4, len - 0.4 - lw);
      if (!add({ kind: 'loggia', u0: u, u1: u + lw, y0: ys0 + 0.05, y1: ys1 - R(0.3, 0.5), d: R(1.2, 1.7), lit: litOne(), seed: r() })) storeyHoles('small', len, ys0, ys1, out);
    } else if (type === 'balcony') {
      const bw = MathUtils.clamp(len * R(0.5, 0.85), 2.4, len - 0.6), u = R(0.3, len - 0.3 - bw), dw = R(0.85, 1.05), du = u + R(0.25, bw - dw - 0.25);
      if (add({ kind: 'door', u0: du, u1: du + dw, y0: ys0 + 0.02, y1: ys0 + Math.min(2.1, span - 0.4), d: 0.2, cell: r() < 0.4 ? CELL.dark : CELL.door, lit: 0, seed: r() })) {
        out[out.length - 1].balcony = { u0: u, u1: u + bw, y: ys0, bd: R(0.8, 1.15), top: ys1 };
        const w = R(0.8, 1.1), wu = du > u + bw / 2 ? du - w - R(0.4, 0.8) : du + dw + R(0.4, 0.8);
        add({ kind: 'win', u0: wu, u1: wu + w, y0: ys0 + 0.8, y1: ys0 + 0.8 + Math.min(1.3, span - 1.2), d: 0.22, cell: pick([CELL.sash, CELL.lattice, CELL.orsi]), lit: litOne(), seed: r() });
      } else storeyHoles('small', len, ys0, ys1, out);
    } else if (type === 'arch') {
      const n = Math.max(1, Math.min(3, Math.floor(len / 2.1))), w = R(0.8, 1.0), h = Math.min(R(1.5, 1.85), span - 0.9), g = (len - n * w) / (n + 1), y = ys0 + R(0.6, 0.8), lit = litOne(), seed = r();
      for (let k = 0; k < n; k++) add({ kind: 'win', u0: g + k * (w + g), u1: g + k * (w + g) + w, y0: y, y1: y + h, d: 0.3, cell: CELL.arch, lit, seed });
    } else if (type === 'timber') {
      const tw = MathUtils.clamp(len * R(0.7, 0.95), 2.4, len - 0.5), u = (len - tw) / 2 + R(-0.2, 0.2);
      if (!add({ kind: 'timber', u0: u, u1: u + tw, y0: ys0 + 0.3, y1: ys1 - 0.25, d: 0.06, lit: litOne(), seed: r() })) storeyHoles('band', len, ys0, ys1, out);
    } else if (type === 'door' || type === 'dooropen' || type === 'grille') {
      const w = R(0.95, 1.2), u = R(0.4, len - 0.4 - w);
      add({ kind: 'door', u0: u, u1: u + w, y0: ys0 + 0.02, y1: ys0 + Math.min(R(1.95, 2.2), span - 0.3), d: R(0.2, 0.35), cell: type === 'dooropen' ? CELL.dark : CELL.door, lit: 0, seed: r(), step: true });
      if (r() < 0.65) { const ww = R(0.55, 0.9), uu = u > len / 2 ? R(0.4, Math.max(0.45, u - ww - 0.5)) : R(u + w + 0.5, Math.max(u + w + 0.55, len - 0.4 - ww)), y = ys0 + R(0.7, 1.1); add({ kind: 'win', u0: uu, u1: uu + ww, y0: y, y1: y + R(0.6, 1.1), d: 0.3, cell: type === 'grille' ? CELL.grille : winCell(), lit: litOne(), seed: r() }); }
    } else if (type === 'shop') {
      let u = R(0.3, 0.9);
      while (u < len - 2.0) { const w = Math.min(R(1.8, 2.8), len - 0.35 - u); if (w < 1.3) break; const open = r() < 0.6; add({ kind: 'shop', u0: u, u1: u + w, y0: ys0 + 0.02, y1: ys0 + Math.min(2.25, span - 0.4), d: R(0.3, 0.6), cell: open ? CELL.goods : CELL.shop, lit: open && r() < 0.85 ? 0.5 : 0, seed: 0.5 + r() * 0.3 }); u += w + R(0.3, 0.6); }
    }
  }

  // ------------------------------------------------------------ what fills an opening
  function fillHole(F, h) {
    reveals(F, h);
    const d = h.d;
    if (h.kind === 'win') {
      wq(F, h.cell, h.u0, h.u1, h.y0, h.y1, d, h.cell === CELL.dark || h.cell === CELL.shut ? 0 : h.lit, h.seed);
      if (h.cell === CELL.arch) plasterQuad(F, h.u0, h.u1, h.y0, h.y1, d + 0.03, 0.6);
      if (r() < 0.55) {
        fbox(roofs, F, h.u0 - 0.1, h.u1 + 0.1, h.y0 - 0.07, h.y0, -0.07, 0.04, WOODD);     // a wooden sill
        if (q() < 0.22) { const pc = qp(POTS), lc = qp(LEAF), u = Q(h.u0 + 0.1, h.u1 - 0.1); fbox(roofs, F, u - 0.1, u + 0.1, h.y0, h.y0 + 0.2, -0.2, -0.02, pc, 'ots'); fbox(roofs, F, u - 0.15, u + 0.15, h.y0 + 0.2, h.y0 + 0.42, -0.25, 0, lc, 'ots'); }
      }
      if (r() < 0.35) fbox(roofs, F, h.u0 - 0.2, h.u1 + 0.2, h.y1, h.y1 + 0.13, -0.02, 0.1, WOODD);     // a wooden lintel
    } else if (h.kind === 'band') {
      const uw = (h.u1 - h.u0) / h.n;
      for (let k = 0; k < h.n; k++) wq(F, r() < 0.1 ? CELL.shut : h.cell, h.u0 + k * uw, h.u0 + (k + 1) * uw, h.y0, h.y1, d, h.lit, h.seed);
      for (let k = 0; k <= h.n; k++) fbox(roofs, F, h.u0 + k * uw - 0.05, h.u0 + k * uw + 0.05, h.y0, h.y1, -0.03, d, WOODD, 'os');
      fbox(roofs, F, h.u0 - 0.12, h.u1 + 0.12, h.y0 - 0.1, h.y0, -0.1, 0.05, WOODD); fbox(roofs, F, h.u0 - 0.1, h.u1 + 0.1, h.y1, h.y1 + 0.12, -0.04, 0.1, WOODD);
    } else if (h.kind === 'door') {
      wq(F, h.cell, h.u0, h.u1, h.y0, h.y1, d, 0, h.seed);
      if (h.step) fbox(roofs, F, h.u0 - 0.15, h.u1 + 0.15, -0.3, 0.02, -0.35, d, mul(STONEWALL, 0.8), 'ot');
      if (h.balcony) balcony(F, h.balcony);
      fbox(roofs, F, h.u0 - 0.08, h.u1 + 0.08, h.y1, h.y1 + 0.12, -0.03, 0.08, WOODD);
    } else if (h.kind === 'shop') {
      wq(F, h.cell, h.u0, h.u1, h.y0, h.y1, d, h.lit, h.seed);
      fbox(roofs, F, h.u0 - 0.1, h.u1 + 0.1, h.y1, h.y1 + 0.25, -0.12, 0.05, WOOD);
    } else if (h.kind === 'loggia') {
      // the deep open porch: dark back wall with its door and window, ceiling, floor, posts, a rail at the front
      plasterQuad(F, h.u0, h.u1, h.y0, h.y1, d, 0.42);
      const lw = h.u1 - h.u0, du = h.u0 + R(0.3, Math.max(0.35, lw - 1.3));
      wq(F, r() < 0.5 ? CELL.door : CELL.dark, du, du + 0.95, h.y0, h.y0 + 1.95, d - 0.02, 0, h.seed);
      if (lw > 2.6) { const wu = du > h.u0 + lw / 2 ? h.u0 + 0.3 : h.u1 - 1.3; wq(F, pick([CELL.sash, CELL.lattice]), wu, wu + 1.0, h.y0 + 0.75, h.y0 + 1.9, d - 0.02, h.lit, h.seed); }
      fbox(roofs, F, h.u0, h.u1, h.y0 - 0.15, h.y0, -0.12, d, WOOD, 'ot');
      fbox(roofs, F, h.u0, h.u1, h.y1 - 0.18, h.y1, -0.06, 0.1, WOODD, 'ob');
      const np = Math.max(1, Math.round(lw / 1.4));
      for (let k = 0; k <= np; k++) { const u = h.u0 + 0.08 + (lw - 0.16) * k / np; fbox(roofs, F, u - 0.08, u + 0.08, h.y0, h.y1 - 0.18, -0.06, 0.1, WOOD, 'os'); }
      wq(F, CELL.rail, h.u0 + 0.05, h.u1 - 0.05, h.y0, h.y0 + 0.9, -0.02);
    } else if (h.kind === 'timber') {
      // an enclosed timber storey: boards with a run of small sash windows
      const nw = Math.max(2, Math.round((h.u1 - h.u0) / R(1.1, 1.6))), uw = (h.u1 - h.u0) / nw, wy0 = h.y0 + R(0.5, 0.7), wy1 = Math.min(h.y1 - 0.15, wy0 + R(1.0, 1.3));
      for (let k = 0; k < nw; k++) {
        const a = h.u0 + k * uw, b = a + uw, m0 = a + uw * 0.18, m1 = b - uw * 0.18;
        wq(F, CELL.planks, a, b, h.y0, wy0, d); wq(F, CELL.planks, a, b, wy1, h.y1, d);
        wq(F, CELL.planks, a, m0, wy0, wy1, d); wq(F, CELL.planks, m1, b, wy0, wy1, d);
        wq(F, r() < 0.5 ? CELL.sash : CELL.orsi, m0, m1, wy0, wy1, d + 0.04, h.lit, h.seed);
      }
      fbox(roofs, F, h.u0 - 0.1, h.u1 + 0.1, h.y0 - 0.12, h.y0, -0.12, 0.05, WOODD); fbox(roofs, F, h.u0 - 0.08, h.u1 + 0.08, h.y1, h.y1 + 0.1, -0.05, 0.08, WOODD);
    }
  }
  // a timber balcony standing out from the wall on joists, with a rail and posts up to the eave
  function balcony(F, b) {
    const y = b.y, bd = b.bd;
    fbox(roofs, F, b.u0, b.u1, y - 0.16, y, -bd, 0, WOOD);
    for (let u = b.u0 + 0.2; u < b.u1 - 0.1; u += R(0.55, 0.75)) fbox(roofs, F, u - 0.06, u + 0.06, y - 0.34, y - 0.16, -bd - 0.06, 0.1, WOODD, 'ob');
    wq(F, CELL.rail, b.u0, b.u1, y, y + 0.95, -bd);
    const uv = cellUV(CELL.rail, 0, 0, 1, 1);
    quadN(wins, P(F, b.u1, y, -bd), P(F, b.u1, y, 0), P(F, b.u1, y + 0.95, 0), P(F, b.u1, y + 0.95, -bd), F.ru, uv, white, { aLit: 0, aSeed: 0 });
    quadN(wins, P(F, b.u0, y, 0), P(F, b.u0, y, -bd), P(F, b.u0, y + 0.95, -bd), P(F, b.u0, y + 0.95, 0), [-F.ru[0], 0, -F.ru[2]], uv, white, { aLit: 0, aSeed: 0 });
    fbox(roofs, F, b.u0, b.u1, y + 0.92, y + 1.0, -bd - 0.03, -bd + 0.06, WOOD, 'ot');
    if (r() < 0.6) for (const u of [b.u0 + 0.07, b.u1 - 0.07]) fbox(roofs, F, u - 0.07, u + 0.07, y, b.top, -bd, -bd + 0.14, WOOD, 'os');
    if (r() < 0.3) wq(F, CELL.laundry, b.u0 + 0.2, b.u1 - 0.2, y + 0.1, y + 0.95, -bd - 0.04);   // washing over the rail
  }

  // ------------------------------------------------------------ one box of a house: walls with openings, roof slab
  // b: { x0, x1, z0 (back), z1 (front), y0 (hidden foot), top }; storeys: [[y0, y1, ground?]]; types: { f: [...], l: [...], r: [...] }
  function volume(b, storeys, types, opts = {}) {
    V = { top: b.top, uo: r() * 6, lines: storeys.map((s) => s[1]) };
    for (const k of ['f', 'l', 'r', 'b']) {
      if (k === 'b' && opts.backHoles) { const F = faceOf(b, k), holes = opts.backHoles(F.len); wallFace(F, b.y0, b.top, holes); for (const h of holes) fillHole(F, h); continue; }
      if (k === 'b' && H.back > b.top - 0.4) continue;   // its back is in the hill
      const F = faceOf(b, k), holes = [];
      if (k === 'b') {   // over the lane behind: a door on to it when a whole storey stands there, and a small window or two
        const y0 = Math.max(H.back, b.y0), hh = b.top - y0;
        if (hh > 2.3 && !H.ruin) { storeyHoles(pick(['door', 'small', 'pair', 'door']), F.len, y0, b.top, holes); }
        wallFace(F, y0 - 0.5, b.top, holes); for (const h of holes) fillHole(F, h); continue;
      }
      if (opts.holes) opts.holes(k, F.len, holes);
      else if (!H.ruin || r() < 0.7) storeys.forEach((s, si) => storeyHoles(types[k][si] || 'blank', F.len, s[0], s[1], holes));
      if (H.ruin) for (const h of holes) { h.kind = 'win'; h.cell = CELL.dark; h.lit = 0; }
      wallFace(F, b.y0, b.top, holes);
      for (const h of holes) fillHole(F, h);
    }
    if (opts.under) walls.box(b.x0, b.x1, b.y0, b.y0 + 0.001, b.z0, b.z1, 'd', () => [0, 0], () => mul(WOODD, 0.8), { aW: [1, 1, H.seed, 0.5] });
    if (opts.roof !== false && !H.ruin) roof(b, opts);
    if (H.ruin) { // a ragged top: a few stones standing higher
      for (let x = b.x0; x < b.x1 - 0.3; x += R(1.2, 3)) { const t = b.top + R(-0.9, 0.15); walls.box(x, x + R(0.3, 0.9), b.top - 0.8, t, b.z1 - 0.45, b.z1, 'flrt', (f, xx, yy) => [xx / 6, yy / 12], () => mul(STONEWALL, 0.9), { aW: [1, 3, 2.5, 0.9] }); }
    }
  }
  // what makes a lived-in house not a clean box: a gas pipe or a cable along the front under the eave running on to the
  // neighbour, a dish, a water tank, tin patches on the earth, flower pots along the edge. All in the roofs' draw.
  const POTS = [hex('#8a4a2c'), hex('#9a5a36'), hex('#6e6a64'), hex('#3d5a7a')], LEAF = [hex('#3e5a22'), hex('#4f6a28'), hex('#6a3a4a'), hex('#a0402e')];
  const TANKS = [hex('#2a2c30'), hex('#3a5f86'), hex('#c8c6be'), hex('#8a8c8e')], GAS = hex('#c9a227'), CABLE = hex('#1e1c1a'), TIN = [hex('#8f9294'), hex('#7a7e80'), hex('#9a8a78'), hex('#6f7f8a')];
  let qs = 7151; const q = () => { qs = (qs + 0x6D2B79F5) | 0; let t = Math.imul(qs ^ (qs >>> 15), 1 | qs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const Q = (a, b) => a + q() * (b - a), qp = (A) => A[Math.floor(q() * A.length)];
  function clutter(b, X0, X1, Z0, Z1, top) {
    // its own random stream, so the clutter does not reshuffle the houses
    const yE = b.top - Q(0.35, 0.6);
    if (q() < 0.55) { // along the front: a yellow gas pipe or a black cable, running past the corners to the next house
      const gas = q() < 0.45, t = gas ? 0.045 : 0.018, e0 = Q(0, 2.5), e1 = Q(0, 2.5), zf = b.z1 + (gas ? 0.08 : 0.04);
      roofs.box(b.x0 - e0, b.x1 + e1, yE - t, yE + t, zf - t, zf + t, 'fbd', ruvB, () => gas ? GAS : CABLE);
      if (gas && q() < 0.8) { const x = q() < 0.5 ? b.x0 + 0.15 : b.x1 - 0.15; roofs.box(x - t, x + t, b.y0 + 0.4, yE, zf - t, zf + t, 'flr', ruvB, () => GAS); }
      if (!gas && q() < 0.5) { const x = Q(b.x0 + 0.3, b.x1 - 0.3); roofs.box(x - t, x + t, b.y0 + Q(0.8, 2.2), yE, zf - t, zf + t, 'flr', ruvB, () => CABLE); }
    }
    if (q() < 0.16) { // a satellite dish on a short pole, facing south-ish, out to the front corner
      const dx = q() < 0.5 ? X0 + 0.5 : X1 - 0.5, dz = Z1 - 0.5, ds = Q(0.28, 0.4), c = q() < 0.8 ? [0.78, 0.78, 0.76] : [0.3, 0.3, 0.32];
      roofs.box(dx - 0.025, dx + 0.025, top, top + 0.7, dz - 0.025, dz + 0.025, 'flr', ruvB, () => [0.35, 0.35, 0.35]);
      roofs.box(dx - ds, dx + ds, top + 0.55, top + 0.55 + ds * 1.7, dz + 0.02, dz + 0.07, 'fblrt', ruvB, (f) => f === 'f' ? mul(c, 1.05) : mul(c, 0.7));
    }
    if (q() < 0.13) { // a water tank
      const tx = Q(b.x0 + 0.5, b.x1 - 1.2), tz = Q(b.z0 + 0.3, Math.max(b.z0 + 0.35, b.z1 - 1.2)), c = qp(TANKS), th = Q(0.8, 1.1);
      roofs.box(tx, tx + 0.85, top, top + th, tz, tz + 0.85, 'fblrt', ruvB, (f) => f === 't' ? mul(c, 1.1) : f === 'f' ? c : mul(c, 0.8));
    }
    if (q() < 0.24) { // tin sheets patching the earth roof, weighed down
      for (let k = 0, n = 1 + Math.floor(q() * 2); k < n; k++) {
        const w = Q(0.9, 2.2), d = Q(0.8, 1.8), x = Q(X0, Math.max(X0 + 0.1, X1 - w)), z = Q(Z0, Math.max(Z0 + 0.1, Z1 - d)), c = mul(qp(TIN), Q(0.85, 1.1));
        roofs.box(x, x + w, top, top + 0.03, z, z + d, 'tf', ruvB, () => c);
      }
    }
    if (q() < 0.3) { // flower pots along the front edge of the roof
      const n = 2 + Math.floor(q() * 5), x0 = Q(X0 + 0.2, X0 + (X1 - X0) * 0.4), zp = Z1 - Q(0.2, 0.35);
      for (let k = 0; k < n; k++) {
        const x = x0 + k * Q(0.35, 0.6); if (x > X1 - 0.3) break;
        const ps = Q(0.12, 0.2), ph = Q(0.2, 0.35), pc = qp(POTS), lc = qp(LEAF);
        roofs.box(x - ps, x + ps, top, top + ph, zp - ps, zp + ps, 'flrt', ruvB, () => pc);
        roofs.box(x - ps * 1.4, x + ps * 1.4, top + ph, top + ph + Q(0.18, 0.4), zp - ps * 1.3, zp + ps * 1.3, 'flrt', ruvB, (f) => f === 't' ? mul(lc, 1.2) : lc);
      }
    }
  }
  // the roof: a slab of packed earth on a thin timber eave, its beam ends showing beneath
  function roof(b, opts = {}) {
    const o = opts.o ?? R(0.3, 0.55), y = b.top, th = R(0.12, 0.18), rt = roofTint();
    const X0 = b.x0 - o, X1 = b.x1 + o, Z0 = b.z0 - 0.05, Z1 = b.z1 + o;
    roofs.box(X0, X1, y, y + th, Z0, Z1, 'flrd', ruvB, (f) => f === 'd' ? mul(WOODD, 0.6) : mul(WOODD, R(0.7, 1.0)));
    const nx = Math.max(1, Math.ceil((X1 - X0) / 3)), nz = Math.max(1, Math.ceil((Z1 - Z0) / 3)), grassy = !H.metal && r() < 0.22;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const g = grassy && r() < 0.5 ? R(0.3, 0.8) : 0, c = [MathUtils.lerp(rt[0], 0.4, g), MathUtils.lerp(rt[1], 0.5, g), MathUtils.lerp(rt[2], 0.25, g)];
      const k = j === 0 ? 0.88 : 1;
      roofs.box(X0 + (X1 - X0) * i / nx, X0 + (X1 - X0) * (i + 1) / nx, y + th - 0.01, y + th, Z0 + (Z1 - Z0) * j / nz, Z0 + (Z1 - Z0) * (j + 1) / nz, 't', ruvB, () => mul(c, k));
    }
    // beam ends under the eave, on the faces that show
    const fr = { o: [X0, 0, Z1 - 0.06], ru: [1, 0, 0], n: [0, 0, 1], len: X1 - X0 };
    wq(fr, CELL.rafters, 0, X1 - X0, y - 0.2, y + 0.02, 0);
    for (const k of ['r', 'l']) { const F = k === 'r' ? { o: [X1 - 0.06, 0, Z1], ru: [0, 0, -1], n: [1, 0, 0] } : { o: [X0 + 0.06, 0, Z0], ru: [0, 0, 1], n: [-1, 0, 0] }; wq(F, CELL.rafters, 0, Z1 - Z0, y - 0.2, y + 0.02, 0); }
    if (opts.items === false) return;
    const top = y + th;
    clutter(b, X0, X1, Z0, Z1, top);
    if (r() < 0.45) { // a chimney: a plastered stack with a little roof of its own
      const cx = R(b.x0 + 0.6, b.x1 - 0.6), cz = R(b.z0 + 0.5, b.z0 + 2), ch = R(0.8, 1.6);
      walls.box(cx - 0.3, cx + 0.3, top, top + ch, cz - 0.3, cz + 0.3, 'fblr', (f, xx, yy, zz) => [(xx + zz) / 6, yy / 12], () => mul(H.tint, 0.92), { aW: [ch * 0.5, 3, H.seed, 0.92] });
      roofs.box(cx - 0.42, cx + 0.42, top + ch, top + ch + 0.1, cz - 0.42, cz + 0.42, 'fblrt', ruvB, () => WOODD);
      if (r() < 0.5) smokes.push(new Vector3(...walls.w(cx, top + ch + 0.3, cz)));
    }
    if (r() < 0.07) { // a rail along the front edge
      const F = { o: [X0 + 0.1, 0, Z1 - 0.1], ru: [1, 0, 0], n: [0, 0, 1] }; wq(F, CELL.rail, 0, X1 - X0 - 0.2, top, top + 0.9, 0);
    }
    if (r() < 0.16) { // a washing line between two poles
      const lx = R(b.x0 + 0.3, Math.max(b.x0 + 0.35, b.x1 - 3)), lz = R(b.z0 + 0.8, b.z1 - 0.8), lw = Math.min(R(2, 3.5), b.x1 - lx - 0.2);
      for (const px of [lx, lx + lw]) roofs.box(px - 0.04, px + 0.04, top, top + 1.8, lz - 0.04, lz + 0.04, 'flr', ruvB, () => WOODG);
      const F = { o: [lx, 0, lz], ru: [1, 0, 0], n: [0, 0, 1] }; wq(F, CELL.laundry, 0, lw, top + 0.75, top + 1.8, 0);
    }
    if (r() < 0.2) { // people on the roof-lane
      const n = 1 + Math.floor(r() * 3), lx = R(b.x0 + 0.8, b.x1 - 0.8), lz = R(b.z0 + 0.5, b.z1 - 0.3);
      for (let k = 0; k < n; k++) { const p = walls.w(lx + k * R(0.5, 0.9), top, lz + R(-0.4, 0.4)); folk.push({ x: p[0], y: p[1], z: p[2], walk: r() < 0.5, dx: walls.R.x, dz: walls.R.z, range: R(1.5, 4) }); }
    }
  }

  // ------------------------------------------------------------ a house
  let lastType = '';
  // p: a house placed on the plan (place.js): x, z the middle of its front, rx, rz along it, w, D, yb, floors, FL, back
  function house(p, opts = {}) {
    const { w, D, floors, yb } = p, z0 = p.z, xc = p.x;
    const Rv = new Vector3(p.rx, 0, p.rz), Fv = new Vector3(p.fx, 0, p.fz);
    const Uv = new Vector3(0, 1, 0);
    const O = new Vector3(xc, yb, z0);
    for (const G of [walls, roofs, wins]) G.setFrame(O, Rv, Uv, Fv);
    const kp = r();
    H = { tint: mul(opts.tint || (kp < 0.12 ? pick(CREAM) : pick(OCHRE)), R(0.8, 1.1)), seed: !opts.shop && kp > 0.93 ? 2.2 : r(), lit: r() < 0.55, cream: kp < 0.07, ruin: !!opts.ruin, metal: !!opts.metal, back: p.T - yb };
    const FL = p.FL, hw = w / 2, T = floors - 1;
    const st = (a, b) => { const s = []; for (let f = a; f <= b; f++) s.push([f === 0 ? 0 : PL + f * FL, PL + (f + 1) * FL, f === 0]); return s; };
    const facade = (n, ground0, side) => {
      const out = [];
      for (let k = 0; k < n; k++) {
        let t;
        if (k === 0 && ground0) t = opts.shop ? 'shop' : opts.gallery ? 'row' : side ? pick(['blank', 'blank', 'small']) : pick(GROUND);
        else if (opts.gallery) t = side ? 'small' : pick(['balcony', 'timber', 'loggia', 'balcony']);
        else if (side) t = r() < 0.6 ? pick(['blank', 'small', 'row', 'pair']) : pick(UPPER);
        else { do t = pick(UPPER); while (t === lastType && r() < 0.85); lastType = t; }
        out.push(t);
      }
      return out;
    };
    const types = (n, g = true) => ({ f: facade(n, g, false), l: facade(n, g, true), r: facade(n, g, true) });
    const m = opts.plain || H.ruin ? 'plain' : (() => { const q = r(); return floors < 2 ? 'plain' : q < 0.2 ? 'back' : q < 0.55 ? 'jut' : 'plain'; })();
    const foot = -2.6;
    let topY;
    if (m === 'back' || m === 'jut') {
      const lower = st(0, T - 1), upper = st(T, T), yT = PL + T * FL;
      volume({ x0: -hw, x1: hw, z0: -D, z1: 0, y0: foot, top: yT }, lower, types(T), { items: false, roof: m === 'back', o: m === 'back' ? 0.25 : undefined });
      const zf = m === 'back' ? -R(1.4, 2.4) : R(0.55, 0.95), ex = m === 'jut' && r() < 0.5 ? R(0, 0.4) : 0;
      let ux0 = -hw - ex, ux1 = hw + ex;
      if (m === 'back' && r() < 0.4) { if (r() < 0.5) ux0 += R(1.5, w * 0.35); else ux1 -= R(1.5, w * 0.35); }
      volume({ x0: ux0, x1: ux1, z0: -D, z1: zf, y0: yT - 0.2, top: PL + floors * FL }, upper.map((s) => [s[0], s[1], false]), types(1, false), { under: m === 'jut' ? 0.2 : undefined });
      if (m === 'jut') { // joists carrying the jutting storey
        for (let x = ux0 + 0.25; x < ux1 - 0.1; x += R(0.55, 0.75)) roofs.box(x - 0.07, x + 0.07, yT - 0.2, yT, -0.1, zf + 0.06, 'fld', ruvB, () => WOOD);
        roofs.box(ux0, ux1, yT - 0.05, yT + 0.12, -D, zf + 0.05, 'f', ruvB, () => WOODD);
      } else { // the terrace in front: a rail along its edge
        const F = { o: [-hw - 0.1, 0, 0.15], ru: [1, 0, 0], n: [0, 0, 1] }; if (r() < 0.35) wq(F, CELL.rail, 0, w + 0.2, yT + 0.2, yT + 1.1, 0);
      }
      topY = PL + floors * FL;
    } else {
      volume({ x0: -hw, x1: hw, z0: -D, z1: 0, y0: foot, top: PL + floors * FL }, st(0, T), types(floors));
      topY = PL + floors * FL;
    }
    if (r() < 0.13 && !H.ruin && !opts.plain && !opts.shop && w > 6 && D > 6) { // a small room standing on the roof
      const rw = R(2.4, Math.min(4.2, w - 1)), rx = R(-hw + 0.3, hw - 0.3 - rw), rd = R(2.4, Math.min(3.6, D - 1)), y0 = topY + 0.2;
      H.lit = H.lit && r() < 0.7;
      volume({ x0: rx, x1: rx + rw, z0: -D + 0.3, z1: -D + 0.3 + rd, y0: y0 - 0.2, top: y0 + R(2.2, 2.6) }, [[y0, y0 + 2.4, true]], { f: [pick(['door', 'small', 'dooropen'])], l: [pick(['blank', 'small'])], r: [pick(['blank', 'small'])] });
    }
    // a sodium lamp on a bracket high on a front corner: most along the few main stairways that climb the village and
    // the lanes by the bazaar, few elsewhere, so the lights string along routes with dark gaps between (flickr040)
    if (r() < (opts.lamp ?? 0.1)) {
      const sd = r() < 0.5 ? -1 : 1, lx = sd * (hw + 0.15), lz = 0.55, ly = Math.min(topY, PL + 2 * FL) - 0.5;
      roofs.setFrame(O, Rv, Uv, Fv); roofs.box(lx - 0.04, lx + 0.04, ly, ly + 0.08, 0, lz, 'flrtd', ruvB, () => [0.12, 0.12, 0.12]);
      const p = roofs.w(lx, ly - 0.1, lz); lampList.push([p[0], p[1], p[2], R(0.7, 1.2), 0]);
    }
    const rec = { ...p, xc, z0, yb, w, D, top: yb + topY, Rv, Fv }; houses.push(rec); return rec;
  }

  // a dry-stone retaining wall between two points on the ground, its top flush with the lane or garden above it
  function retaining(x0, z0, x1, z1, y0, y1) {
    const w = Math.hypot(x1 - x0, z1 - z0), Rv = new Vector3((x1 - x0) / w, 0, (z1 - z0) / w), Fv = new Vector3(-Rv.z, 0, Rv.x), hgt = y1 - y0;
    for (const G of [walls, roofs]) G.setFrame(new Vector3((x0 + x1) / 2, y0, (z0 + z1) / 2), Rv, new Vector3(0, 1, 0), Fv);
    H = { tint: STONEWALL, seed: 2.5, ruin: true, lit: false }; V = { top: hgt, uo: r() * 6, lines: [] };
    wallFace(faceOf({ x0: -w / 2, x1: w / 2, z0: -0.5, z1: 0 }, 'f'), -1.5, hgt, []);
    roofs.box(-w / 2, w / 2, hgt - 0.05, hgt + 0.1, -0.5, 0.03, 'fblrt', ruvB, (f) => mul(STONEWALL, f === 't' ? 0.62 : 0.5));
  }
  // for other parts built with the same walls (the shrine, the hotel): start a house at a frame, then call its pieces
  function begin(O, Rv, Fv, h) { for (const G of [walls, roofs, wins]) G.setFrame(O, Rv, new Vector3(0, 1, 0), Fv); H = { seed: 0.3, lit: false, cream: false, ruin: false, back: 99, ...h }; }
  return { house, retaining, quadN, begin, volume, balcony, fbox, faceOf, wq, P, ruvB, roof, storeyHoles };
}
