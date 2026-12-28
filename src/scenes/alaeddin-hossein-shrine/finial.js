// The dome's finial and its flag, as they stand since late 2017: a steel stem out of a small brass cone on the dome's tip, three steel balls, the largest lowest, and over them a wide steel
// hood, open below, with a lamp in it, held by four thin wires. Beside it the flag's own pole with a light green sleeve. Heights: mean of two measurements
// (hel-52451263096 solved with the dome's outline; os1798 by the searcher), counted from the dome's tip (NOTES.md P29-32 to 35). The green gallery and the brass balls of 2007 and 2015 (court2007, c2015-dome) are gone.
import { CylinderGeometry, Group, LatheGeometry, SphereGeometry, TubeGeometry, CatmullRomCurve3, Vector2, Vector3 } from 'three';
import { domeFlag } from '../../lib/flags.js';
import { SHRINE_FLAG } from './flags.js';
import { shared } from './context.js';
import { Bag } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/finial', name: { fa: 'میل گنبد و پرچم آن', en: "The dome's finial and flag" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 3.2, d: 1, h: 4 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#domes-finial-and-flag-pass-29', 'hel-52451263096, hel-52451535814, os1798, os1801, eitaa 5104-1 and 4635-1 (SOURCES.md)'],
  budget: { tris: 14000 },
};
const BALLS = [[0.2, 31.708], [0.18, 32.432], [0.14, 33.03]], RIM = 33.619, FLAG = { x: 0.53, z: 0.08, foot: 30.7, top: 34.1, hoist: 1.9 };
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('finial'), rod = (m, r0, r1, a, b) => B.add(m, new CylinderGeometry(r1, r0, b - a, 12).translate(0, (a + b) / 2, 0));
  B.add(M.brass, new LatheGeometry([[0.27, 30.93], [0.2, 31.0], [0.1, 31.09], [0.05, 31.14]].map(([r, y]) => new Vector2(r, y)), 24));
  rod(M.brass, 0.045, 0.045, 31.0, 31.554); rod(M.finSteel, 0.036, 0.036, 31.554, 33.04); rod(M.brass, 0.034, 0.04, 33.04, 33.348); rod(M.finSteel, 0.014, 0.014, 33.329, 33.484);
  for (const [r, y] of BALLS) B.add(M.finSteel, new SphereGeometry(r, 24, 16).translate(0, y, 0));
  // the hood: a flat crown, round shoulders, a rim; its inside takes the lamp's green light by night (bl01)
  const H = [[0.001, 33.918], [0.1, 33.913], [0.12, 33.898], [0.2, 33.85], [0.255, 33.754], [0.285, 33.638], [0.29, RIM]], sk = (L, m) => B.add(m, new LatheGeometry(L.map(([r, y]) => new Vector2(r, y)), 28));
  sk([...H].reverse(), M.finSteel); sk(H.map(([r, y]) => [Math.max(0.001, r - 0.008), y - 0.006]), M.hoodIn); B.add(M.greenLamp, new SphereGeometry(0.045, 10, 8).scale(1, 1.3, 1).translate(0, 33.551, 0));
  for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2 + 0.5, P = [[0.11, 33.923], [0.27, 33.783], [0.3, 33.619], [0.2, 33.426], [0.036, 33.31]].map(([r, y]) => new Vector3(Math.sin(t) * r, y, Math.cos(t) * r)); B.add(M.finSteel, new TubeGeometry(new CatmullRomCurve3(P), 14, 0.007, 4)); }
  // the cloth's light sleeve round its pole
  const F = FLAG, y1 = F.top - 0.1; B.add(M.sleeve, new CylinderGeometry(0.044, 0.044, F.hoist + 0.05, 10, 6).translate(F.x, y1 - F.hoist / 2, F.z));
  const G = new Group(), flag = domeFlag(ctx, { design: SHRINE_FLAG, w: 2.4, h: F.hoist, at: [[F.x, F.foot, F.z]], mast: { h: F.top - F.foot, kind: 'steel', color: '#b8ab90', r: 0.034, top: 0.03, finial: 'none', base: false, rope: false } }); G.name = 'finial'; G.add(B.group(), flag);
  // by night the lit dome throws its amber light up on the cloth (bl01: the flag stands out against the black sky)
  const seen = new Set(), U = shared(ctx).S.U; flag.traverse((o) => { for (const m of [o.material].flat()) { if (!m?.isMeshStandardMaterial || !m.map || seen.has(m)) continue; seen.add(m); const before = m.onBeforeCompile, key = m.customProgramCacheKey?.() || ''; m.onBeforeCompile = (sh, r) => { before.call(m, sh, r); sh.uniforms.uDomeLamp = U.uLamp; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDomeLamp;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += (diffuseColor.rgb * vec3(1.0, 0.72, 0.4) + vec3(0.03, 0.016, 0.006)) * 0.55 * uDomeLamp;'); }; m.customProgramCacheKey = () => key + '-domelamp'; } });
  return G;
}
