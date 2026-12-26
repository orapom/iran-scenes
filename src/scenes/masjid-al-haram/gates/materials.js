// What the outside is made of, drawn in code (photos in refs gates-02, 06, 08, 09, 25-27): grey-veined marble slabs, white
// carved lattice, the green-edged arabesque band, bronze window grilles, the gilded doors, plaza marble, prayer carpets,
// hotel fronts. At night the stone is washed by the plaza's floodlights, grilles are lit from inside. No writing anywhere.
import { Vector3, MeshStandardMaterial, CanvasTexture, RepeatWrapping, SRGBColorSpace, NoColorSpace, LinearMipmapLinearFilter, Color } from 'three';
import { rng, noise2, fbm } from '../../../tex.js';
import { dataTex, normalTex, MARBLE_M } from '../tex.js';
import { materials } from '../mats.js';
import { readyAhead } from '../../../through.js';

export const meta = {
  id: 'masjid-al-haram/gates-materials', name: { fa: 'مصالح نما', en: 'Facade materials' }, kind: 'material', place: 'masjid-al-haram', made: 'code',
  size: { w: 1, d: 1, h: 1 }, sources: ['places/masjid-al-haram/notes/gates.md#materials'], budget: { tris: 1, textures: 13 },
};

function canvas(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; return t;
}
// a normal map from a height drawing (white high)
function relief(w, h, draw, k) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g, w, h);
  const d = g.getImageData(0, 0, w, h).data, H = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) H[(h - 1 - y) * w + x] = d[(y * w + x) * 4] / 255;
  return dataTex(normalTex(H, w, k, h), w, h);
}
const rep = (t, x, y = x) => { t.repeat.set(x, y); return t; };

// grey marble in slabs 1.5 x 0.75 m, the veins of each slab running its own way (gates-06, 27); GREY_M metres a sheet
const GREY_M = 6;
export const greyMarble = readyAhead(greyMarbleSteps);
function* greyMarbleSteps(S = 1024) {
  const r = rng(907); yield; const nA = noise2(51, 32); yield; const nB = noise2(52, 64); yield; const nC = noise2(53, 128); yield; const px = new Uint8Array(S * S * 4); const H = new Float32Array(S * S); const rows = 8; const cols = 4; const rh = S / rows; const cw = S / cols; yield;
  const T = Array.from({ length: rows * cols }, () => ({ a: (r() - 0.5) * 2.4 + 0.7, o: r() * 60, v: 0.9 + r() * 0.17, k: 0.7 + r() * 0.6 })); yield;
  for (let y = 0; y < S; y++) { const j = Math.floor(y / rh), fy = y - j * rh;
    for (let x = 0; x < S; x++) {
      const gx = x / cw + (j % 2) * 0.5, i = Math.floor(gx), fx = (gx - i) * cw, t = T[j * cols + (i % cols)];
      // the slab's own frame (metres from its corner, turned to its vein), so slabs never run on into each other
      const p = fx / S * GREY_M, w0 = fy / S * GREY_M, ca = Math.cos(t.a), sa = Math.sin(t.a), al = p * ca + w0 * sa + t.o, ac = w0 * ca - p * sa + t.o;
      const bend = (fbm(nA, al * 0.9, ac * 2.2, 3) - 0.5) * 1.1, q = ac + bend * 0.45;
      const band = fbm(nB, al * 0.5, q * 7, 4) - 0.5, thread = Math.pow(1 - Math.abs(fbm(nA, al * 0.7 + 9, q * 9, 3) - 0.5) * 2, 14), wisp = Math.pow(1 - Math.abs(fbm(nB, al * 0.6 + 5, q * 4.5, 3) - 0.5) * 2, 10), fine = nC(p * 40, w0 * 40) - 0.5;
      let L = (0.53 + band * 0.4 - thread * 0.12 * t.k + wisp * 0.13 * t.k + fine * 0.05) * t.v;
      const jd = Math.min(fy, rh - fy, fx, cw - fx), jm = Math.min(1, Math.max(0, (jd - 0.3) / 1.2)); L = Math.max(0.16, L); L *= 0.72 + 0.28 * jm;
      const k = (y * S + x) * 4; px[k] = Math.min(255, L * 262); px[k + 1] = Math.min(255, L * 262); px[k + 2] = Math.min(255, L * 251);   // a neutral, faintly green grey under the blue sky (g02-129226)
      px[k + 3] = 255; H[y * S + x] = jm;
    }  yield; } yield;
  return { map: rep(dataTex(px, S, S, true), 1 / GREY_M), normalMap: rep(dataTex(normalTex(H, S, 0.8), S), 1 / GREY_M) };
}
// an eight-pointed star lattice: strokes only, tiles on a square of side s
function star(g, s, lw) {
  g.lineWidth = lw; g.lineJoin = 'miter';
  for (const [cx, cy] of [[s / 2, s / 2], [0, 0], [s, 0], [0, s], [s, s]]) {
    const R = cx === s / 2 ? s * 0.34 : s * 0.24, q = R * 0.7071;
    g.strokeRect(cx - q, cy - q, 2 * q, 2 * q); g.beginPath(); g.moveTo(cx + R, cy); g.lineTo(cx, cy + R); g.lineTo(cx - R, cy); g.lineTo(cx, cy - R); g.closePath(); g.stroke();
  }
  g.beginPath(); for (const [a, b, c, d] of [[0.5, 0, 0.5, 0.16], [0.5, 0.84, 0.5, 1], [0, 0.5, 0.16, 0.5], [0.84, 0.5, 1, 0.5]]) { g.moveTo(a * s, b * s); g.lineTo(c * s, d * s); } g.stroke();
}
// the arabesque band: a waving stem with curling leaves between two plain fillets
function scroll(g, w, h, ink, lw) {
  g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = lw; g.lineCap = 'round';
  g.beginPath(); for (let x = -8; x <= w + 8; x += 4) { const y = h / 2 + Math.sin(x / w * Math.PI * 4) * h * 0.2; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  for (let i = -1; i < 5; i++) { const cx = (i + 0.5) * w / 4, s = i % 2 ? 1 : -1, cy = h / 2 + s * h * 0.06;
    for (let a = 0; a < 3; a++) { g.beginPath(); g.arc(cx + (a - 1) * w * 0.07, cy - s * a * 2, h * (0.2 - a * 0.045), s > 0 ? 0 : Math.PI, (s > 0 ? 0 : Math.PI) + 4.6); g.stroke(); }
    for (const [dx, dy] of [[0.11, 0.24], [-0.1, 0.22], [0.02, 0.3]]) { g.beginPath(); g.ellipse(cx + dx * w * 0.8, h / 2 - s * dy * h, h * 0.075, h * 0.035, dx * 9, 0, 7); g.fill(); } }
}

// the scene's shared materials (mats.js) from whatever a builder was given: the scene's M, { M }, or a bare context (the part
// viewer), for which they are made once, with their night switch hooked to the viewer's
export function siteMats(ctx) {
  if (ctx.M) return ctx.M; if (ctx.envMats) return ctx;
  if (!ctx.mahMats) ctx.mahMats = materials(ctx.renderer, new Vector3(-0.5, 0.75, 0.3).normalize());
  return ctx.mahMats;
}
export function hookNight(G, ctx) { if (!ctx.M && !ctx.envMats) { const own = G.userData.applyColors, M = siteMats(ctx); G.userData.applyColors = (col, night) => { M.setNight(night, night); own?.(col, night, night); }; } return G; }

export function gateMaterials(ctx) {
  const M = siteMats(ctx);
  if (M.gateMats) return M.gateMats;
  const U = M.U, env = M.env.day, mats = {};
  // a lit material: `wash` is the floodlight it returns at night, in its own colours, stronger low down on the walls
  const mk = (key, o, wash = [0.5, 0.5, 0.5], extra) => {
    const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, envMap: env, envMapIntensity: 0.4, ...o });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uLamp = U.uLamp; sh.uniforms.uWash = { value: new Color(...wash) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vGy;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 gp = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\ngp = instanceMatrix * gp;\n#endif\nvGy = (modelMatrix * gp).y; }');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uWash; varying float vGy;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance *= uLamp;
          totalEmissiveRadiance += uLamp * diffuseColor.rgb * uWash * (0.62 + 0.38 * smoothstep(1.0, 9.0, vGy)) * (1.0 - 0.35 * smoothstep(16.0, 46.0, vGy));`);
      extra?.(sh);
    };
    m.customProgramCacheKey = () => (extra ? 'mah-gate-' + key : 'mah-gate'); M.envMats.push(m); mats[key] = m; return m;
  };
  const G = greyMarble();
  mk('stone', { map: G.map, normalMap: G.normalMap, roughness: 0.42, envMapIntensity: 0.45 }, [0.62, 0.62, 0.6], (sh) => {   // pools of floodlight along the walls (u runs in metres along them)
    sh.fragmentShader = sh.fragmentShader.replace('* uWash *', '* uWash * (0.74 + 0.26 * cos((vMapUv.x * 6.0) * 0.73)) *');
  });
  mk('trim', { roughness: 0.5 }, [0.58, 0.56, 0.5]);
  mk('gilt', { roughness: 0.34, metalness: 0.85, envMapIntensity: 1.1 }, [0.5, 0.42, 0.28]);
  // white carved star lattice, 1.1 m a tile
  const L1 = (g, s) => { g.fillStyle = '#777'; g.fillRect(0, 0, s, s); g.strokeStyle = '#fff'; star(g, s, s * 0.055); };
  mk('lattice', { map: rep(canvas(256, 256, (g, s) => { g.fillStyle = '#bfb39b'; g.fillRect(0, 0, s, s); g.strokeStyle = '#f4efe2'; star(g, s, s * 0.06); }), 0.9), normalMap: rep(relief(256, 256, L1, 2.4), 0.9), roughness: 0.55 }, [0.6, 0.57, 0.48]);
  // the band: u in metres (2.6 m a repeat), v 0..1 over its height
  mk('band', { map: rep(canvas(512, 256, (g, w, h) => { g.fillStyle = '#cfc5ae'; g.fillRect(0, 0, w, h); scroll(g, w, h, '#f4efe2', 13); g.fillStyle = '#efe9db'; g.fillRect(0, 0, w, 34); g.fillRect(0, h - 34, w, 34); g.fillStyle = '#1f6b4a'; g.fillRect(0, 6, w, 13); g.fillRect(0, h - 19, w, 13); }), 1 / 2.6, 1),
    normalMap: rep(relief(512, 256, (g, w, h) => { g.fillStyle = '#666'; g.fillRect(0, 0, w, h); scroll(g, w, h, '#fff', 13); }, 2), 1 / 2.6, 1), roughness: 0.55 }, [0.6, 0.57, 0.48]);
  // bronze grille: dark holes behind a gilded star lattice, 0.8 m a tile; at night the light inside shows through the holes
  const hole = (g, s) => { g.fillStyle = '#ffcf8a'; g.fillRect(0, 0, s, s); g.strokeStyle = '#120a03'; star(g, s, s * 0.15); };
  mk('grille', { map: rep(canvas(128, 128, (g, s) => { g.fillStyle = '#17130f'; g.fillRect(0, 0, s, s); g.strokeStyle = '#8a6a34'; star(g, s, s * 0.09); }), 1.25), roughness: 0.45, metalness: 0.35, emissive: new Color(0.5, 0.4, 0.24), emissiveMap: rep(canvas(128, 128, hole), 1.25) }, [0.2, 0.17, 0.12]);
  // the glazing of the minarets' lower galleries: grey-green by day, a pale green-white light at night (gates-24, 32)
  mk('gallery', { color: 0x7f8d84, roughness: 0.3, emissive: new Color(0.72, 0.95, 0.74) }, [0, 0, 0]);
  // the gilded door: one leaf is u, v 0..1: a field of stars, a great rosette, a border
  mk('door', { map: canvas(256, 512, (g, w, h) => {
    g.fillStyle = '#23231a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a98a3e'; for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { g.save(); g.translate(x * 64, y * 64); star(g, 64, 4); g.restore(); }
    g.fillStyle = '#c7a650'; for (const y of [0.3, 0.74]) { for (let i = 0; i < 12; i++) { g.save(); g.translate(w / 2, h * y); g.rotate(i * Math.PI / 6); g.beginPath(); g.ellipse(0, 40, 9, 24, 0, 0, 7); g.fill(); g.restore(); } g.beginPath(); g.arc(w / 2, h * y, 16, 0, 7); g.fill(); }
    g.lineWidth = 16; g.strokeStyle = '#8d6f30'; g.strokeRect(8, 8, w - 16, h - 16);
  }), roughness: 0.4, metalness: 0.45, envMapIntensity: 0.9 }, [0.6, 0.55, 0.42]);
  // the balcony glazing and roofs' green is minarets.js's; the plaza: white marble, wet-looking where polished
  mk('paving', { map: rep(M.marbleTex.map.clone(), 1 / MARBLE_M), normalMap: rep(M.marbleTex.normalMap.clone(), 1 / MARBLE_M), color: 0xf3f3f0, roughness: 0.52, envMapIntensity: 0.4 }, [0.42, 0.42, 0.41]);
  // prayer carpets for the plazas: dark green-grey with a fine pattern and pale edge (gates-14, 31); u, v 0..1 a 1.2 x 1.2 m place
  mk('carpet', { map: canvas(256, 256, (g, s) => { const r = rng(5); g.fillStyle = '#4a5652'; g.fillRect(0, 0, s, s); for (let i = 0; i < 5200; i++) { g.fillStyle = r() < 0.5 ? '#38433f' : '#66736e'; g.fillRect(r() * s, r() * s, 3, 2); } g.strokeStyle = '#6d7871'; g.lineWidth = 3; g.strokeRect(14, 14, s - 28, s - 28); g.beginPath(); g.moveTo(40, s - 30); g.lineTo(40, 110); g.quadraticCurveTo(s / 2, 20, s - 40, 110); g.lineTo(s - 40, s - 30); g.stroke(); }), roughness: 0.95, envMapIntensity: 0 }, [0.36, 0.36, 0.36]);
  // hotel fronts on the plazas' edge: storeys of windows in pairs under little arches, 3.4 m a storey and bay; some lit
  const win = (g, s, lit) => { const r = rng(31); g.fillStyle = lit ? '#000' : '#fff'; g.fillRect(0, 0, s, s);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const on = r() < 0.42, X = x * 64, Y = y * 64; if (!lit) { g.fillStyle = '#d9d0c2'; g.fillRect(X, Y + 56, 64, 8); g.fillStyle = '#efe7d8'; g.fillRect(X + 9, Y + 6, 46, 48); }
      g.fillStyle = lit ? (on ? (r() < 0.8 ? '#ffc98a' : '#dfe8ff') : '#050403') : ['#34434c', '#3c4a52', '#2c3840'][Math.floor(r() * 3)]; for (const k of [14, 34]) { g.beginPath(); g.moveTo(X + k, Y + 52); g.lineTo(X + k, Y + 18); g.arc(X + k + 8, Y + 18, 8, Math.PI, 0); g.lineTo(X + k + 16, Y + 52); g.fill(); } } };
  mk('hotel', { map: rep(canvas(512, 512, (g, s) => win(g, s, false)), 1 / 27.2), emissive: new Color(0.8, 0.8, 0.8), emissiveMap: rep(canvas(512, 512, (g, s) => win(g, s, true)), 1 / 27.2), roughness: 0.7 }, [0.17, 0.14, 0.1]);
  mats.lamp = M.lampGlow; mats.gold = M.gold;
  // sconces and floodlight heads: lampGlow has no vertex colours, so it can be shared as it is
  M.gateMats = mats; return mats;
}
// the part viewer's face of this file: the grey marble
export function build(ctx) { const m = gateMaterials(ctx).stone; m.vertexColors = false; return m; }
