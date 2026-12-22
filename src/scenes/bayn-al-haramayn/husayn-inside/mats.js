// The materials inside, made once: the painted sheets of sheets.js as glazed tile, onyx and marble, dark red marble, gold, mirror trim, lamp strings.
import { AdditiveBlending, CanvasTexture, DoubleSide, MeshBasicMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { shrineShared } from '../../../lib/shrine/context.js';
import { glossy } from './light.js';
import * as sheets from './sheets.js';
import { goldNormals } from './gold-tex.js';

export const meta = { id: 'bayn-al-haramayn/inside-mats', name: { fa: 'مصالح درون حرم', en: 'Materials of the inside' }, kind: 'material', place: 'bayn-al-haramayn', made: 'code', sources: ['refs ho02, ho04, ho15, ho78, ho97'], budget: { tris: 0, textures: 22 } };

const tex = (c, sx = 0, sy = sx) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; if (sx) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1 / sx, 1 / sy); } return t; };
const CACHE = new WeakMap();
// a generator: one sheet painted between two yields, so that nothing blocks a frame for long
export function* make(ctx) {
  if (CACHE.has(ctx)) return CACHE.get(ctx);
  shrineShared(ctx).env; yield;      // the lib's three environments take a step of their own
  const M = {}, tile = (map, o = {}) => glossy(ctx, { map, roughness: 0.26, env: 0.5, ...o });
  M.bay = tile(tex(yield* sheets.bay())); yield; M.niche = tile(tex(yield* sheets.niches())); yield; M.floral = tile(tex(sheets.floral(), 1.6), { side: DoubleSide }); yield; M.shade = tile(M.floral.map, { side: DoubleSide, color: '#9aa3bb' }); M.net = tile(tex(sheets.net(), 1.2), { side: DoubleSide }); yield;
  M.block = tile(tex(sheets.block(), 3.42, 8.3)); yield; M.tarma = tile(tex(sheets.tarma())); yield; M.portal = tile(tex(sheets.portal(), 1.8)); yield; M.vineBlue = tile(tex(sheets.vineBand('#27358c', '#eceaf0', '#f4f1e8'), 2.8, 0.7)); M.vineGold = tile(tex(sheets.vineBand('#1c2248', '#d9ae52', '#ecc976'), 2.8, 0.7)); yield;
  for (const [k, c] of Object.entries(yield* sheets.ceilings())) { M[k] = tile(tex(c), { env: 0.7, roughness: 0.2 }); yield; }
  M.beam = tile(tex(sheets.beam(), 1.9), { env: 0.75, roughness: 0.18 }); M.stars = tile(tex(sheets.starVault(), 0)); yield; M.blueStars = tile(tex(sheets.blueStars(), 2.4)); yield; M.sun = tile(tex(sheets.lanternDome()), { side: DoubleSide }); yield; M.way = tile(tex(sheets.wayWall(), 3.2, 6.65)); yield;
  M.cornice = tile(tex(sheets.cornice(), 1.2, 0.5)); M.edge = tile(tex(sheets.chevron(), 0.5, 0.12)); M.turq = glossy(ctx, { color: '#1f9a96', env: 0.5 });
  const onyx = tex(sheets.onyx(), 2.4, 2.4), red = tex(sheets.redMarble(), 1.4, 1.4), pink = tex(sheets.pinkMarble(), 1.8, 1.8), pale = tex(sheets.paleMarble(), 2.4, 2.4);
  M.onyx = glossy(ctx, { map: onyx, roughness: 0.16, env: 0.7 }); M.pale = glossy(ctx, { map: pale, roughness: 0.2, env: 0.6 }); M.red = glossy(ctx, { map: red, roughness: 0.22, env: 0.8 }); M.pink = glossy(ctx, { map: pink, roughness: 0.3, env: 0.6, side: DoubleSide }); yield;
  M.trim = tile(tex(sheets.mirrorTrim(), 0.7), { env: 1.6, roughness: 0.1, metalness: 0.55, side: DoubleSide }); M.wood = tile(tex(sheets.wood()), { env: 0.35, roughness: 0.4 }); M.carpet = tile(tex(sheets.carpet(), 3, 4), { env: 0, roughness: 1 }); yield;
  const gold = (n, k, o = {}) => { const m = glossy(ctx, { color: '#e9ae4a', metalness: 1, roughness: 0.27, env: 1.55, side: DoubleSide, emissive: '#7a4708', emissiveIntensity: 0.25, ...o }); if (n) { n.repeat.set(1 / k, 1 / k); m.normalMap = n; m.normalScale.set(1.1, 1.1); } return m; };
  const N = yield* goldNormals(); yield; M.gold = gold(null); M.goldPlates = gold(N.plates, 1.6); M.goldStars = gold(N.stars, 1.7); M.goldVase = gold(N.vase, 1); M.goldDoor = tile(tex(sheets.goldDoor()), { env: 1.2, metalness: 0.75, roughness: 0.3, emissive: '#5a3506', emissiveIntensity: 0.4 }); yield;
  M.rail = tile(tex(sheets.balls(), 2.2, 0.95), { env: 0.9, roughness: 0.25, metalness: 0.4, alphaTest: 0.5, side: DoubleSide });
  M.white = glossy(ctx, { color: '#e9e7e0', roughness: 0.5, env: 0.3 }); M.dark = glossy(ctx, { color: '#17181c', roughness: 0.35, env: 0.4 }); M.steel = glossy(ctx, { color: '#d9d9d6', metalness: 0.9, roughness: 0.22, env: 1.5 }); M.dial = tile(tex(sheets.dial()));
  // lamp strings round the arches: white bulbs, green at the gates (ho97, ho126)
  const bulbs = tex(sheets.bulbs(), 0.32, 1), string = (color) => new MeshBasicMaterial({ map: bulbs, color, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, toneMapped: false });
  M.string = string('#eaf2ff'); M.green = string('#35ff6a'); M.lamp = new MeshBasicMaterial({ color: '#fff6e2', toneMapped: false });
  CACHE.set(ctx, M); return M;
}
