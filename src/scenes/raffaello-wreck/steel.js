// The wreck's steel after forty years in the warm Gulf: the white paint almost gone, rust under a crust of growth -
// grey-olive turf algae and silt, pale barnacle and oyster shells, rosy patches of coralline algae, dark sponges -
// over the welded plating of the hull (strakes 2.4 m high, butts every 9.6 m). One tile is 9.6 x 9.6 m. Albedo,
// normal and roughness maps are drawn at start-up; the material then cuts the portholes, windows and the holes the
// salvagers and the sea have made, from the position on the ship (see shipSteel).
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, LinearMipmapLinearFilter, MeshStandardMaterial, DoubleSide, Vector2, Vector3 } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

function tex(px, S, srgb) {
  const c = document.createElement('canvas'); c.width = c.height = S;
  c.getContext('2d').putImageData(new ImageData(px, S, S), 0, 0);
  const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter;
  return t;
}

export function* steelTexturesSteps(S = 1024) {
  const r = rng(41); yield; const nA = noise2(42, 16); yield; const nB = noise2(43, 64); yield; const nC = noise2(44, 256); yield; const nD = noise2(45, 32); yield; const nE = noise2(46, 4); yield;
  const N = S * S; const h = new Float32Array(N); const R = new Float32Array(N); const Gc = new Float32Array(N); const B = new Float32Array(N); const rough = new Float32Array(N); yield;
  const mpx = 9.6 / S; yield;   // metres per pixel
  for (let y = 0; y < S; y++) { for (let x = 0; x < S; x++) {
    const i = y * S + x, u = x / S, v = y / S;
    const big = fbm(nE, u * 4, v * 4, 3) * 0.65 + fbm(nA, u * 16, v * 16, 3) * 0.35, mid = fbm(nB, u * 64, v * 64, 3), fine = fbm(nC, u * 256, v * 256, 2), pat = fbm(nD, u * 32, v * 32, 4);
    // what covers the steel here: 0 rust showing, 1 turf and silt; coralline and paint in patches
    const crust = Math.min(1, Math.max(0, (big - 0.27) * 2.6 + (mid - 0.5) * 1.1));
    const coral = Math.max(0, (pat - 0.62) * 4.5) * crust;
    const paint = Math.max(0, (0.34 - big) * 5) * (mid > 0.55 ? 1 : 0.3);
    // rust: dark brown to orange, flaking
    let cr = 0.47 + (mid - 0.5) * 0.25, cg = 0.28 + (mid - 0.5) * 0.12, cb = 0.15;
    // turf and silt: grey-olive, fine-grained
    const tr = 0.6 + (fine - 0.5) * 0.2 + (mid - 0.5) * 0.12, tg = 0.58 + (fine - 0.5) * 0.18 + (mid - 0.5) * 0.1, tb = 0.47 + (fine - 0.5) * 0.12;
    cr = cr + (tr - cr) * crust; cg = cg + (tg - cg) * crust; cb = cb + (tb - cb) * crust;
    // coralline: dusty rose; old paint: chalky white with rust bleeding through
    cr += (0.62 - cr) * Math.min(1, coral); cg += (0.42 - cg) * Math.min(1, coral); cb += (0.42 - cb) * Math.min(1, coral);
    const pw = Math.min(1, paint) * 0.8; cr += (0.72 - cr) * pw; cg += (0.7 - cg) * pw; cb += (0.64 - cb) * pw;
    const shade = 0.85 + (fine - 0.5) * 0.35;
    R[i] = cr * shade; Gc[i] = cg * shade; B[i] = cb * shade;
    h[i] = crust * (0.45 + fine * 0.7) + mid * 0.3 + coral * 0.3 - paint * 0.2;
    rough[i] = 0.75 + crust * 0.2 - paint * 0.2;
  } yield; } yield;
  // the plating: horizontal seams between strakes, butt joints staggered strake by strake, weld beads raised a little
  const strake = Math.round(2.4 / mpx); yield; const butt = Math.round(9.6 / mpx); yield;
  for (let y = 0; y < S; y++) { for (let x = 0; x < S; x++) {
    const i = y * S + x, sy = y % strake, row = Math.floor(y / strake), bx = (x + (row % 2) * (butt / 2)) % butt;
    const seam = Math.min(sy, strake - sy), bseam = Math.min(bx, butt - bx);
    if (seam < 3) { h[i] += 0.04 * (1 - seam / 3); R[i] *= 0.95; Gc[i] *= 0.94; B[i] *= 0.95; }
    else if (seam < 7) h[i] -= 0.03;
    if (bseam < 3) { h[i] += 0.03 * (1 - bseam / 3); R[i] *= 0.96; Gc[i] *= 0.95; B[i] *= 0.96; }
  } yield; } yield;
  // rust streaks running down from the seams (on the wreck "down" was once down the side: along -v)
  for (let k = 0; k < 260; k++) {
    const x0 = Math.floor(r() * S), y0 = Math.floor(r() * S), len = 20 + r() * 140, w = 2 + r() * 5, a = 0.15 + r() * 0.3;
    for (let s = 0; s < len; s++) for (let dx = -w; dx <= w; dx++) {
      const x = (x0 + Math.round(dx) + S) % S, y = (y0 + s) % S, i = y * S + x, f = a * (1 - s / len) * (1 - Math.abs(dx) / (w + 1));
      R[i] += (0.45 - R[i]) * f; Gc[i] += (0.2 - Gc[i]) * f; B[i] += (0.08 - B[i]) * f;
    }
   yield; } yield;
  // shells: barnacles (small cones), rock oysters (flat irregular discs, pale grey-purple), tube worms (short white lines)
  const blob = (cx, cy, rad, hh, cr, cg, cb, sq) => {
    for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) {
      const d = Math.hypot(x, y * sq) / rad; if (d > 1) continue;
      const i = ((cy + y + S) % S) * S + ((cx + x + S) % S), f = 1 - d * d;
      h[i] += hh * f; const m = Math.min(1, f * 2.5);
      R[i] += (cr - R[i]) * m; Gc[i] += (cg - Gc[i]) * m; B[i] += (cb - B[i]) * m; rough[i] = 0.6;
    }
  }; yield;
  // barnacles: small, in clusters, grey-white; oysters: flat, irregular, grey-purple, the same tone as the crust
  for (let k = 0; k < 140; k++) {
    const cx = r() * S, cy = r() * S, n = 6 + Math.floor(r() * 30), spread = 8 + r() * 30;
    for (let j = 0; j < n; j++) { const x = Math.floor(cx + (r() - 0.5) * spread), y = Math.floor(cy + (r() - 0.5) * spread);
      const c = 0.46 + r() * 0.16; blob(x, y, 1 + Math.floor(r() * 3), 0.5, c, c * 0.96, c * 0.9, 1); }
   yield; } yield;
  for (let k = 0; k < 260; k++) { const x = Math.floor(r() * S), y = Math.floor(r() * S); if (fbm(nA, x / S * 16, y / S * 16, 2) < 0.45) continue;
    const c = 0.36 + r() * 0.14; blob(x, y, 5 + Math.floor(r() * 10), 0.7, c * 1.05, c * 0.9, c * 0.95, 0.5 + r() * 0.9);  yield; } yield;
  // sponges: dull orange, ochre and wine-red encrusting patches
  for (let k = 0; k < 24; k++) { const x = Math.floor(r() * S), y = Math.floor(r() * S), t = r();
    const [cr, cg, cb] = t < 0.4 ? [0.55, 0.4, 0.26] : t < 0.7 ? [0.52, 0.48, 0.32] : [0.42, 0.26, 0.24];
    blob(x, y, 6 + Math.floor(r() * 18), 0.5, cr, cg, cb, 0.6 + r() * 0.8);  yield; } yield;
  for (let k = 0; k < 220; k++) {
    let x = r() * S, y = r() * S; const a = r() * Math.PI * 2, L = 4 + r() * 12;
    for (let s = 0; s < L; s++) { const i = ((Math.floor(y) + S) % S) * S + ((Math.floor(x) + S) % S); R[i] = R[i] * 0.5 + 0.36; Gc[i] = Gc[i] * 0.5 + 0.35; B[i] = B[i] * 0.5 + 0.32; h[i] += 0.3; x += Math.cos(a); y += Math.sin(a); }
   yield; } yield;
  const alb = new Uint8ClampedArray(N * 4); const nrm = new Uint8ClampedArray(N * 4); const rgh = new Uint8ClampedArray(N * 4); yield;
  for (let i = 0; i < N; i++) {
    alb[i * 4] = Math.min(1, R[i]) * 255; alb[i * 4 + 1] = Math.min(1, Gc[i]) * 255; alb[i * 4 + 2] = Math.min(1, B[i]) * 255; alb[i * 4 + 3] = 255;
    const g = Math.min(1, Math.max(0, rough[i])) * 255; rgh[i * 4] = rgh[i * 4 + 1] = rgh[i * 4 + 2] = g; rgh[i * 4 + 3] = 255;
   if (!(i & 4095)) yield; } yield;
  for (let y = 0; y < S; y++) { for (let x = 0; x < S; x++) {
    const at = (xx, yy) => h[((yy + S) % S) * S + ((xx + S) % S)];
    const dx = (at(x + 1, y) - at(x - 1, y)) * 3.5, dy = (at(x, y + 1) - at(x, y - 1)) * 3.5;
    let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz); const i = (y * S + x) * 4;
    nrm[i] = (nx / l * 0.5 + 0.5) * 255; nrm[i + 1] = (ny / l * 0.5 + 0.5) * 255; nrm[i + 2] = (nz / l * 0.5 + 0.5) * 255; nrm[i + 3] = 255;
  } yield; } yield;
  return { map: tex(alb, S, true), normalMap: tex(nrm, S, false), roughnessMap: tex(rgh, S, false) };
}

// The ship's steel. `kind`: 'hull' (portholes in rows), 'house' (windows deck by deck), 'plain' (funnel parts, decks).
// Everything is computed from the position on the ship (object space, metres: x from the stern, y from the keel,
// z to starboard), so the openings line up with the real deck heights and spacing.
export function shipSteel(T, U, kind, opts = {}) {
  const m = new MeshStandardMaterial({
    map: T.map, normalMap: T.normalMap, roughnessMap: T.roughnessMap, normalScale: new Vector2(1.2, 1.2),
    roughness: 1, metalness: 0.05, side: DoubleSide, color: opts.color ?? 0xffffff,
  });
  // "down" as she now lies, in ship coordinates (set once she is laid on the seabed): rust and silt run that way now
  m.userData.down = { value: new Vector3(0, -1, 0) };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uHoles = { value: opts.holes ?? 0 };
    sh.uniforms.uDownL = m.userData.down;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLoc; varying vec3 vLocN; varying vec3 vTx; varying vec3 vTy; varying vec3 vTz;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vLoc = position; vLocN = normal;
        mat3 l2v = normalMatrix;
        #ifdef USE_INSTANCING
          vLoc = (instanceMatrix * vec4(position, 1.0)).xyz; vLocN = mat3(instanceMatrix) * normal; l2v = normalMatrix * mat3(instanceMatrix);
        #endif
        vTx = l2v * vec3(1.0, 0.0, 0.0); vTy = l2v * vec3(0.0, 1.0, 0.0); vTz = l2v * vec3(0.0, 0.0, 1.0);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vLoc; varying vec3 vLocN; varying vec3 vTx; varying vec3 vTy; varying vec3 vTz; uniform float uHoles; uniform vec3 uDownL;
        float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        // the steel textures are projected from the three axes of the ship (one tile = 9.6 m), so they keep their
        // scale on every surface: the stern's curves, the decks, the funnel rings
        vec3 triW() { vec3 w = pow(abs(normalize(vLocN)), vec3(4.0)); return w / (w.x + w.y + w.z); }
        vec4 tri(sampler2D t, vec3 p, vec3 w) { return texture2D(t, p.zy) * w.x + texture2D(t, p.xz) * w.y + texture2D(t, p.xy) * w.z; }`)
      .replace('#include <map_fragment>', `
        vec3 tw = triW(), tp = vLoc / 9.6;
        diffuseColor *= tri(map, tp, tw);
        vec3 ln = normalize(vLocN);
        float opening = 0.0, rim = 0.0, sill = 0.0;
        // salvage cuts and holes rotted through: big ragged gaps where the noise runs high
        if (uHoles > 0.0) {
          vec2 hp = vec2(vLoc.x * 0.045 + vLoc.z * 0.031, vLoc.y * 0.06 + vLoc.z * 0.023);
          float hn = texture2D(uNoise, hp).g * 0.7 + texture2D(uNoise, hp * 3.1).r * 0.3;
          float th = 1.0 - uHoles;
          if (hn > th) discard;
          rim = smoothstep(th - 0.05, th, hn);
        }
        ${kind === 'hull' ? `
        // portholes: two rows low in the hull, about 1.6 m apart in pairs; all dark inside
        if (abs(ln.z) > 0.6 && vLoc.y > 11.0) {
          for (int k = 0; k < 2; k++) {
            float yr = k == 0 ? 12.2 : 14.6;
            float cell = floor(vLoc.x / 1.6), cx = (cell + 0.5) * 1.6;
            float on = step(0.18, hsh(vec2(cell, float(k) + sign(vLoc.z)))) * step(0.3, fract(cell / 7.0 + 0.05));
            float d = length(vec2(vLoc.x - cx, vLoc.y - yr));
            opening = max(opening, on * (1.0 - smoothstep(0.22, 0.25, d)));
            rim = max(rim, on * smoothstep(0.22, 0.26, d) * (1.0 - smoothstep(0.32, 0.36, d)));
          }
          // the promenade-deck windows high in the hull: narrow panes in groups of three
          float gx = fract(vLoc.x / 3.6) * 3.6, pane = fract(gx / 0.78);
          float win = step(abs(vLoc.y - 17.6), 0.6) * step(gx, 2.34) * step(0.14, pane) * step(pane, 0.9) * step(vLoc.x, 214.0) * step(30.0, vLoc.x);
          opening = max(opening, win);
          sill = max(sill, step(abs(vLoc.y - 16.95), 0.06) * step(gx, 2.34) * step(vLoc.x, 214.0) * step(30.0, vLoc.x));
        }` : ''}
        ${kind === 'house' ? `
        // windows, one row per deck (decks 2.7 m apart): along the sides narrow panes 0.55 m wide grouped in threes;
        // on the rounded aft ends of the lowest house, wide openings of the lounges that looked over the stern
        if (abs(ln.y) < 0.5) {
          bool sideW = abs(ln.z) > abs(ln.x);
          float along = sideW ? vLoc.x : vLoc.z;
          float dy = fract((vLoc.y - 20.0) / 2.7);
          vec2 wid; float win, mull, fr0;
          if (sideW || vLoc.y > 25.4) {
            float gx = fract(along / 3.4) * 3.4, pane = fract(gx / 0.72);
            win = step(0.34, dy) * step(dy, 0.76) * step(gx, 2.16) * step(0.12, pane) * step(pane, 0.92);
            wid = vec2(floor(along / 3.4), floor((vLoc.y - 20.0) / 2.7));
            mull = 0.0;
          } else {
            float cx = fract(along / 4.4);
            win = step(0.24, dy) * step(dy, 0.84) * step(0.1, cx) * step(cx, 0.9);
            wid = vec2(floor(along / 4.4) + 50.0, floor((vLoc.y - 20.0) / 2.7));
            mull = 1.0 - step(0.012, abs(cx - 0.5));
          }
          float shut = step(0.84, hsh(wid + 17.0));          // a few plated over or choked with growth
          float fringe = 0.6 + 0.4 * texture2D(uNoise, vLoc.xy * 0.9).r;
          opening = max(opening, win * (1.0 - mull) * (1.0 - shut) * smoothstep(0.3, 0.7, fringe));
          rim = max(rim, win * mull);
          sill = max(sill, step(abs(dy - 0.32), 0.022) * step(0.5, win + step(0.12, fract(along / 3.4))));
        }` : ''}
        // what is left of the white paint: soft-edged patches a few metres across, chalky
        ${opts.white ? `{
          vec3 q = vLoc + ln * 3.0;
          float wn = texture2D(uNoise, vec2(q.x * 0.016 + q.z * 0.011, q.y * 0.024 + q.z * 0.013)).r * 0.7
                   + texture2D(uNoise, vec2(q.x * 0.06 - q.z * 0.04, q.y * 0.08 + q.z * 0.05)).g * 0.3;
          float th = 0.72 - ${opts.white.toFixed(3)} * 0.32;
          float wm = smoothstep(th - 0.12, th + 0.12, wn);
          vec3 paint = vec3(0.78, 0.78, 0.74) * (0.88 + 0.14 * texture2D(uNoise, vLoc.xy * 0.4).a);
          diffuseColor.rgb = mix(diffuseColor.rgb, paint, wm * 0.85);
        }` : ''}
        // rust runs: down the plating as she stood (ship -y) from seams and openings, and later down as she lies
        {
          float s1 = texture2D(uNoise, vec2((vLoc.x + vLoc.z) * 0.26, vLoc.y * 0.012)).b;
          vec3 D = normalize(uDownL), e1 = cross(D, ln); float el = length(e1); e1 = el > 0.2 ? e1 / el : vec3(1.0, 0.0, 0.0);
          float s2 = texture2D(uNoise, vec2(dot(vLoc, e1) * 0.3, dot(vLoc, D) * 0.014 + 0.5)).a;
          float run = smoothstep(0.66, 0.84, s1) * 0.55 + smoothstep(0.7, 0.86, s2) * 0.6;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.46, 0.25, 0.12), clamp(run, 0.0, 0.7));
        }
        ${opts.deck ? `
        // the open decks: teak planks along her length where they survive (patches), bare rusted steel where they are
        // gone; the steel over the stern pool is cut away
        if (ln.y > 0.8) {
          if (vLoc.x > 10.4 && vLoc.x < 17.4 && abs(vLoc.z) < 4.6 && vLoc.y < 17.5 && vLoc.y > 17.0) discard;
          float keep = smoothstep(0.45, 0.6, texture2D(uNoise, vLoc.xz * 0.05 + 0.3).g);
          float pl = fract(vLoc.z / 0.16), fw = fwidth(vLoc.z / 0.16);
          float gap = (1.0 - smoothstep(0.0, 0.12 + fw, pl)) * (1.0 - smoothstep(0.4, 1.0, fw));
          vec3 teak = vec3(0.44, 0.36, 0.27) * (0.85 + 0.25 * hsh(vec2(floor(vLoc.z / 0.16), floor(vLoc.x / 6.0))));
          diffuseColor.rgb = mix(diffuseColor.rgb, teak * (1.0 - gap * 0.35), keep * 0.55);
        }` : ''}
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.25, 0.14), rim * 0.6);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.7, 0.68, 0.62), sill * 0.6);
        // the inside of the hull and houses, seen through holes and the break: dark
        if (!gl_FrontFacing) diffuseColor.rgb *= 0.3;
        diffuseColor.rgb *= 1.0 - opening * 0.9;
        `)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = roughness * texture2D(roughnessMap, tw.x > max(tw.y, tw.z) ? tp.zy : (tw.y > tw.z ? tp.xz : tp.xy)).g;
        roughnessFactor = mix(roughnessFactor, 1.0, opening);`)
      .replace('#include <normal_fragment_maps>', `{
          // triplanar normal map: each projection's tangent-space bumps laid onto the ship's axes, then to view space
          vec3 nx = texture2D(normalMap, tp.zy).xyz * 2.0 - 1.0, ny = texture2D(normalMap, tp.xz).xyz * 2.0 - 1.0, nz = texture2D(normalMap, tp.xy).xyz * 2.0 - 1.0;
          vec3 dl = tw.x * vec3(0.0, nx.y, nx.x) + tw.y * vec3(ny.x, 0.0, ny.y) + tw.z * vec3(nz.x, nz.y, 0.0);
          vec3 dv = mat3(vTx, vTy, vTz) * dl * normalScale.x * (1.0 - opening);
          normal = normalize(normal + dv * faceDirection);
        }`);
  };
  m.customProgramCacheKey = () => 'steel3-' + kind + (opts.holes ?? 0) + '-' + (opts.white ?? 0) + (opts.deck ? 'd' : '');
  return m;
}
