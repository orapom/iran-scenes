// A carved relief from its packed drawing (bake/pack.py): makeRelief(data) -> a Group, its lower left corner at the origin, x right, y up, z out of the rock, in metres.
//   data: the module written by pack.py (await import(...)). Options: place(x, y, z) -> [X, Y, Z] bends it onto a curved wall; grain (0..2) the stone's grain; tint a colour laid over;
//   levels: steps of the grid in metres; reach: distances at which the next level is taken. group.userData.update(t, dt, camera) picks the level; .ready resolves when it can be seen.
// loadRelief: the same, fetched as one approaches (below).
import { Group, Mesh, BufferGeometry, BufferAttribute, DataTexture, Texture, RGBAFormat, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace, MeshStandardMaterial, Vector3, Color } from 'three';

const picture = async (url) => { const im = new Image(); im.src = url; await im.decode(); return im; };
const smooth = (t) => { t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };

// the grain of weathered limestone: slopes across and up in r, g, its height in b; 512 px = 0.72 m, the same for all reliefs
let GRAIN;
export function grainTexture(n = 512) {
  if (GRAIN) return GRAIN;
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, H = new Float32Array(n * n);
  for (const [c, a] of [[16, 0.9], [32, 0.8], [64, 0.62], [128, 0.4], [256, 0.24]]) {       // c cells across the tile
    const g = Float32Array.from({ length: c * c }, () => rnd() + rnd() + rnd() - 1.5), k = c / n, f = (t) => t * t * (3 - 2 * t);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x * k, v = y * k, i = u | 0, j = v | 0, p = f(u - i), q = f(v - j), I = (i + 1) % c, J = (j + 1) % c; H[y * n + x] += a * 2 * ((g[j * c + i] * (1 - p) + g[j * c + I] * p) * (1 - q) + (g[J * c + i] * (1 - p) + g[J * c + I] * p) * q); }
  }
  for (let i = 0; i < H.length; i++) H[i] *= H[i] > 0 ? 0.6 : 1.2;                          // tops worn flat, hollows deeper
  const px = new Uint8Array(n * n * 4), mm = 720 / n, at = (x, y) => H[((y + n) % n) * n + (x + n) % n], b = (v) => Math.max(0, Math.min(255, Math.round(v)));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = (y * n + x) * 4; px[o] = b(128 + 127 * (at(x + 1, y) - at(x - 1, y)) / (2 * mm)); px[o + 1] = b(128 + 127 * (at(x, y + 1) - at(x, y - 1)) / (2 * mm)); px[o + 2] = b(128 + 50 * at(x, y)); px[o + 3] = 255; }
  GRAIN = smooth(new DataTexture(px, n, n, RGBAFormat)); GRAIN.wrapS = GRAIN.wrapT = RepeatWrapping; return GRAIN;
}

export async function unpackRelief(D) {
  const [w, h] = D.size, [im, col] = await Promise.all([picture(D.form), picture(D.colour)]), c = document.createElement('canvas'); c.width = w; c.height = h * 4;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const src = g.getImageData(0, 0, w, h * 4).data, px = new Uint8Array(w * h * 4); c.width = c.height = 1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = ((h - 1 - j) * w + i) * 4; for (let k = 0; k < 4; k++) px[o + k] = src[((j + h * k) * w + i) * 4]; }
  const form = smooth(new DataTexture(px, w, h, RGBAFormat)), colour = new Texture(col), [lo, hi] = D.range; colour.colorSpace = SRGBColorSpace; colour.premultiplyAlpha = false; smooth(colour);
  const height = (u, v) => { const x = Math.min(w - 1.001, Math.max(0, u * w - 0.5)), y = Math.min(h - 1.001, Math.max(0, v * h - 0.5)), i = x | 0, j = y | 0, a = x - i, b = y - j, at = (I, J) => px[(J * w + I) * 4 + 3]; return lo + (hi - lo) / 255 * ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b); };
  return { form, colour, height, metres: D.metres };
}

export function reliefMaterial(U, { grain = 1, tint = '#ffffff' } = {}) {
  const m = new MeshStandardMaterial({ map: U.colour, roughness: 0.94, metalness: 0, color: new Color(tint) });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uForm: { value: U.form }, uGrain: { value: grainTexture() }, uK: { value: grain } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aAcross, aUp; attribute vec2 aM; varying vec3 vAcross, vUp, vOut; varying vec2 vF, vM;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = uv; vM = aM; vAcross = normalMatrix * aAcross; vUp = normalMatrix * aUp; vOut = cross(vAcross, vUp);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uForm, uGrain; uniform float uK; varying vec3 vAcross, vUp, vOut; varying vec2 vF, vM; vec4 rF; vec3 rA, rB, rC; float rK, rP;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        rF = texture2D(uForm, vF); rA = texture2D(uGrain, vM / 0.72).rgb; rB = texture2D(uGrain, mat2(.8, .6, -.6, .8) * vM / 0.31 + .37).rgb;
        rC = texture2D(uGrain, mat2(.6, -.8, .8, .6) * vM / 0.13 + .71).rgb;
        rK = uK * texture2D(map, vMapUv).a * 1.8;                                    // smooth worn skin on a body, coarse pitted ground
        vec3 rD = texture2D(uGrain, mat2(.28, .96, -.96, .28) * vM / 0.079 + .19).rgb; rP = smoothstep(.0, .2, .36 - rC.b + .45 * (rD.b - .5) + .2 * (rB.b - .5)) * min(1., rK * 1.1) * (.35 + 1.3 * smoothstep(.36, .64, texture2D(uGrain, vM / 2.9 + .43).b));        // pits of 3-6 mm, dark at the bottom
        diffuseColor.rgb *= max(.4, 1. + rK * (.1 * (rA.b - .5) + .1 * (rB.b - .5) + .16 * (rC.b - .5) + .34 * (rD.b - .5) + .6 * max(0., rD.b + rC.b - 1.3))) * (1. - rP * vec3(.15, .165, .19));`)
      .replace('#include <normal_fragment_maps>', `vec2 sl = (rF.xy * 2. - 1.) * .995; sl /= sqrt(max(1. - sl * sl, .02));      // slopes back from their sines
        vec2 gr = .6 * (rA.xy - .5) * 2. + .65 * (mat2(.8, -.6, .6, .8) * (rB.xy - .5) * 2.) + .7 * (mat2(.6, .8, -.8, .6) * (rC.xy - .5) * 2.) + .8 * (mat2(.28, -.96, .96, .28) * (texture2D(uGrain, mat2(.28, .96, -.96, .28) * vM / 0.079 + .19).xy - .5) * 2.); sl += rK * gr * 1.6 / (1. + .5 * dot(sl, sl));
        normal = normalize(normalize(vOut) - sl.x * normalize(vAcross) - sl.y * normalize(vUp));`)
      .replace('#include <aomap_fragment>', `float rO = pow(rF.z, 1.25); reflectedLight.indirectDiffuse *= rO;`);
  };
  m.customProgramCacheKey = () => 'relief-3'; return m;
}

function grid(U, step, place, inset) {
  const [w, h] = U.metres, nu = Math.max(2, Math.round(w / step)), nv = Math.max(2, Math.round(h / step)), N = (nu + 1) * (nv + 1), P = new Float32Array(N * 3), A = new Float32Array(N * 3), B = new Float32Array(N * 3), O = new Float32Array(N * 3), T = new Float32Array(N * 2), M = new Float32Array(N * 2), I = N > 65535 ? new Uint32Array(nu * nv * 6) : new Uint16Array(nu * nv * 6);
  const v = new Vector3(), q = new Vector3(), e = 0.01; let k = 0;
  for (let j = 0, o = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, o++) {
    const a = i / nu, b = j / nv, x = a * w, y = b * h, rim = inset && (i === 0 || j === 0 || i === nu || j === nv), z = rim ? 0 : U.height(a, b), p = place(x, y, z); P.set(p, o * 3); T[o * 2] = a; T[o * 2 + 1] = b; M[o * 2] = x; M[o * 2 + 1] = y;
    const l = place(x, y, 0); v.fromArray(place(x + e, y, 0)).sub(q.fromArray(l)).normalize().toArray(A, o * 3); v.fromArray(place(x, y + e, 0)).sub(q).normalize().toArray(B, o * 3); v.crossVectors(q.fromArray(A, o * 3), new Vector3().fromArray(B, o * 3)).toArray(O, o * 3);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; if ((i + j) & 1) I.set([a, a + 1, b, b, a + 1, b + 1], k); else I.set([a, a + 1, b + 1, a, b + 1, b], k); k += 6; }
  const g = new BufferGeometry(); for (const [n, d, s] of [['position', P, 3], ['normal', O, 3], ['uv', T, 2], ['aAcross', A, 3], ['aUp', B, 3], ['aM', M, 2]]) g.setAttribute(n, new BufferAttribute(d, s)); g.setIndex(new BufferAttribute(I, 1)); return g;
}

export async function makeRelief(D, { place = (x, y, z) => [x, y, z], grain = 1, tint, levels = [0.012, 0.03, 0.09], reach = [7, 22], inset = true, material } = {}) {
  const U = await unpackRelief(D), mat = material || reliefMaterial(U, { grain, tint }), G = new Group(), [w, h] = U.metres, mid = new Vector3(...place(w / 2, h / 2, 0)), at = new Vector3();
  const L = levels.map((s, i) => { const m = new Mesh(new BufferGeometry(), mat); m.name = 'relief-' + i; m.castShadow = m.receiveShadow = true; m.visible = false; m.userData.step = s; G.add(m); return m; });
  let now = -1;
  const show = (i) => { if (i === now) return; const m = L[i]; if (!m.userData.made) { m.geometry.dispose(); m.geometry = grid(U, m.userData.step, place, inset); m.userData.made = true; } L.forEach((q, j) => { q.visible = j === i; }); now = i; };
  G.userData.update = (t, dt, cam) => { if (!cam) return; const d = G.localToWorld(at.copy(mid)).distanceTo(cam.getWorldPosition(new Vector3())); let i = 0; while (i < reach.length && d > reach[i] * (i < now ? 0.92 : 1)) i++; show(Math.min(i, L.length - 1)); };
  G.userData.show = show; G.userData.material = mat; G.userData.height = U.height; G.userData.metres = U.metres; G.userData.dispose = () => { U.form.dispose(); U.colour.dispose(); mat.dispose(); }; show(L.length - 1); return G;
}

// one call for a scene. Nothing is fetched until the camera is nearer than `from` metres; then `far` (a few KB), and `near` within `close` metres; the finer one takes over when it is ready.
//   const R = loadRelief({ far: () => import('./x-far.js'), near: () => import('./x-near.js') }, { from: 80, close: 14, place }); scene.add(R); each frame: R.userData.update(t, dt, camera)
export function loadRelief(get, { from = 80, close = 14, onReady, ...o } = {}) {
  const G = new Group(), at = new Vector3(), c = new Vector3(), S = typeof get === 'function' ? { near: get } : get, got = {}; let R = null, metres = null;
  const fetchIt = (k) => (got[k] ??= Promise.resolve(S[k]()).then((D) => makeRelief(D, k === 'far' ? { ...o, levels: [0.05, 0.12], reach: [22] } : o)).then((r) => { if (k === 'far' && got.done) return r; if (R) { G.remove(R); R.traverse((m) => m.geometry?.dispose()); R.userData.dispose(); } if (k === 'near') got.done = true; R = r; metres = r.userData.metres; G.add(r); onReady?.(r, k); return r; }));
  G.userData.load = (k = 'near') => fetchIt(k);
  G.userData.update = (t, dt, cam) => { if (!cam) return; const p = metres && o.place ? at.fromArray(o.place(metres[0] / 2, metres[1] / 2, 0)) : at.set(0, 0, 0), d = G.localToWorld(p).distanceTo(cam.getWorldPosition(c)); if (d < close || !S.far) { if (d < (S.far ? close : from)) fetchIt('near'); } else if (d < from) fetchIt('far'); R?.userData.update(t, dt, cam); };
  return G;
}
