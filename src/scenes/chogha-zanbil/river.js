// The Dez, which passes about 1.1 km north-east of the ziggurat, some 40 m below it, with the green belt of poplar and tamarisk
// on its banks (photo w36: from the mound it is a pale band behind the badlands). Its outline is the mapped one (OpenStreetMap,
// way 403231758), its level a plane laid through the elevation data along it (NOTES.md#river). In the old city's time the bed
// lay elsewhere in the valley; where is not known, so today's is drawn in both eras.
import { Group, Mesh, Shape, ShapeGeometry, MeshStandardMaterial, InstancedMesh, LOD, IcosahedronGeometry, Object3D, Color, Float32BufferAttribute } from 'three';
import { inside, nearest } from './plan.js';
import { smooth } from './noise.js';
import { HEAD, addUniforms, hazeFrag, U } from './shade.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'chogha-zanbil/river', name: { fa: 'رود دز', en: 'The Dez river' }, kind: 'water', place: 'chogha-zanbil', made: 'code',
  size: { w: 7000, d: 2800, h: 1 }, sources: ['NOTES.md#river'], budget: { tris: 45000 },
};
const F = [
  -3091,-3500,-3138,-3320,-3269,-2926,-3298,-2808,-3243,-2739,-3232,-2648,-3205,-2601,-3163,-2467,-3181,-2394,-3215,-2310,-3233,
  -2332,-3267,-2242,-3270,-2147,-3256,-2053,-3131,-1831,-3069,-1747,-2811,-1455,-2728,-1397,-2656,-1314,-2568,-1145,-2547,-1020,
  -2513,-939,-2382,-805,-2311,-745,-2207,-709,-2101,-706,-2001,-734,-1924,-781,-1865,-844,-1825,-903,-1779,-1039,-1770,-1163,
  -1810,-1205,-1871,-1205,-1893,-1273,-1908,-1449,-1891,-1545,-1844,-1680,-1814,-1901,-1788,-1998,-1774,-1992,-1763,-2021,-1746,
  -2249,-1746,-2376,-1729,-2491,-1631,-2680,-1564,-2760,-1472,-2807,-1400,-2812,-1310,-2831,-1246,-2820,-1109,-2766,-1047,-2693,
  -1000,-2580,-998,-2496,-976,-2313,-990,-2249,-977,-2166,-900,-1842,-842,-1672,-764,-1522,-674,-1406,-535,-1286,-306,-1154,
  -214,-1140,-114,-1196,36,-1301,119,-1388,204,-1524,214,-1681,241,-1754,239,-2015,193,-2163,186,-2317,192,-2586,160,-2866,145,
  -3172,168,-3255,248,-3370,334,-3465,393,-3500,798,-3500,850,-3424,884,-3251,944,-3071,977,-2812,973,-2420,1025,-2259,1108,
  -2124,1228,-2006,1432,-1866,1535,-1839,1597,-1835,1738,-1860,1814,-1833,1873,-1852,1911,-1903,1930,-1990,1950,-2013,1960,
  -1960,2018,-2047,2050,-2114,2134,-2219,2104,-2151,2114,-2118,2208,-2280,2212,-2330,2197,-2404,2215,-2493,2174,-2851,2143,
  -3018,2152,-3129,2209,-3251,2319,-3387,2437,-3473,2562,-3500,2644,-3497,2716,-3490,2872,-3438,2938,-3393,2980,-3317,2984,
  -3239,3007,-3159,3071,-3100,3206,-3032,3280,-3020,3439,-2951,3500,-2938,3500,-3101,3332,-3160,3085,-3423,2983,-3500,2339,
  -3500,2290,-3469,2214,-3396,2146,-3298,2079,-3148,2059,-3120,2040,-2932,2049,-2805,2087,-2581,2090,-2489,2109,-2425,2121,
  -2420,2134,-2384,2113,-2344,2052,-2268,2035,-2201,2003,-2156,1943,-2109,1869,-1997,1707,-1957,1615,-1919,1531,-1929,1436,
  -1969,1370,-2032,1180,-2182,1120,-2260,1073,-2394,1065,-2544,1086,-2734,1088,-2846,1064,-2903,1100,-3074,1140,-3172,1131,
  -3380,1101,-3474,1025,-3500,257,-3500,192,-3436,112,-3317,48,-3157,15,-3017,32,-2870,79,-2740,58,-2490,72,-2348,119,-2088,153,
  -1702,116,-1563,63,-1476,-23,-1407,-93,-1374,-144,-1331,-260,-1322,-375,-1345,-496,-1386,-611,-1472,-704,-1596,-760,-1712,
  -797,-1851,-834,-2141,-884,-2343,-873,-2470,-898,-2482,-920,-2526,-914,-2643,-922,-2739,-945,-2797,-992,-2830,-1126,-2891,
  -1246,-2935,-1394,-2926,-1493,-2883,-1612,-2816,-1723,-2679,-1788,-2563,-1848,-2383,-1812,-2357,-1822,-2148,-1828,-2128,-1849,
  -2141,-1866,-2136,-1913,-1688,-1974,-1438,-1977,-1323,-1928,-1159,-1899,-1011,-1911,-919,-1978,-848,-2067,-803,-2167,-776,
  -2265,-798,-2360,-861,-2452,-1092,-2504,-1198,-2671,-1492,-2746,-1536,-2767,-1579,-2822,-1593,-2890,-1647,-2980,-1743,-3012,
  -1814,-3054,-1858,-3153,-1993,-3190,-2077,-3173,-2188,-3088,-2344,-3096,-2405,-3177,-2636,-3185,-2704,-3128,-2852,-3147,-2933,
  -3087,-3193,-2988,-3500,
];
export const RIVER = []; for (let i = 0; i < F.length; i += 2) RIVER.push([F[i], F[i + 1]]);
export const waterY = (x, z) => 0.92 * (-37.34 - 0.000865 * x + 0.000338 * z) - 2.2;
// the valley floor's height at a point, given the land's: cut down to the water inside the river, easing up over its banks
export function valley(x, z, h) {
  if (z > -560) return h; const e = nearest(RIVER, x, z, true), w = waterY(x, z); if (inside(RIVER, x, z)) return w - 0.6 - Math.min(2, e.d * 0.05);
  return e.d > 420 ? h : w - 0.6 + (h - w + 0.6) * smooth(10, 420, e.d) + 1.2 * smooth(8, 60, e.d) * smooth(420, 200, e.d);
}
export function makeRiver(c) {
  const { L } = c, G = new Group(), s = new Shape(); G.name = 'river'; RIVER.forEach(([x, z], i) => s[i ? 'lineTo' : 'moveTo'](x, -z));
  const g = new ShapeGeometry(s); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, waterY(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const m = new MeshStandardMaterial({ color: 0x5e7069, roughness: 0.28, metalness: 0 }); m.onBeforeCompile = (sh) => { addUniforms(sh); sh.fragmentShader = hazeFrag(sh.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}`)); }; m.customProgramCacheKey = () => 'cz-river';
  const w = new Mesh(g, m); w.name = 'water'; G.add(w);
  // the trees of the banks, as rounded crowns: seen from a kilometre and more
  // the trees of the banks, as rounded crowns: a closed belt along the water, thinning out behind (photo w36); in squares of 500 m, coarser from afar
  const R = rng(1935), at = []; for (let n = 0; at.length < 9500 && n < 90000; n++) { const i = Math.floor(R() * RIVER.length), [a, b] = [RIVER[i], RIVER[(i + 1) % RIVER.length]], t = R(), belt = R() < 0.8, d = belt ? 6 + R() * 85 : 60 + R() * R() * 620, u = R() * 6.28, x = a[0] + (b[0] - a[0]) * t + Math.cos(u) * d, z = a[1] + (b[1] - a[1]) * t + Math.sin(u) * d; if (Math.abs(x) > 3500 || z < -3500 || z > -640 || inside(RIVER, x, z)) continue; if (Math.sin(x * 0.011) + Math.sin(z * 0.013 + x * 0.004) < (belt ? R() * 1.2 - 1.5 : R() * 1.6 - 0.9)) continue; at.push([x, z]); }
  const tm = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, vertexColors: true }); tm.onBeforeCompile = m.onBeforeCompile; tm.customProgramCacheKey = () => 'cz-riverwood';
  const crowns = [1, 0].map((n) => { const crown = new IcosahedronGeometry(1, n); const p = crown.attributes.position, cl = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + 0.3 * Math.sin(x * 5.3 + y * 3.1) * Math.sin(z * 4.7 + y * 2.3 + 1) + 0.12 * Math.sin(x * 11 + z * 9), s = 0.42 + 0.58 * Math.max(0, Math.min(1, (y + 0.75) / 1.5)); p.setXYZ(i, x * f, y * f, z * f); cl.push(s, s, s * 0.94); } crown.setAttribute('color', new Float32BufferAttribute(cl, 3)); crown.computeVertexNormals();  return crown; });
  const o = new Object3D(), k = new Color(), cells = new Map(); for (const p of at) { const q = Math.floor(p[0] / 500) + ',' + Math.floor(p[1] / 500); cells.get(q)?.push(p) ?? cells.set(q, [p]); }
  for (const l of cells.values()) {
    const cx = l.reduce((s, p) => s + p[0], 0) / l.length, cz = l.reduce((s, p) => s + p[1], 0) / l.length, cy = L.land(cx, cz, false), D = new LOD(), [A, B] = crowns.map((g) => new InstancedMesh(g, tm, l.length)); D.position.set(cx, cy, cz);
    l.forEach(([x, z], i) => { const s2 = 3 + R() * R() * 6.5; o.position.set(x - cx, L.land(x, z, false) - cy + s2 * 0.45, z - cz); o.scale.set(s2 * (1.1 + R() * 1.1), s2 * (0.6 + R() * 0.6), s2 * (1.1 + R() * 1.1)); o.rotation.y = R() * 6.28; o.updateMatrix(); k.setRGB(0.055 + R() * 0.05, 0.085 + R() * 0.05, 0.035 + R() * 0.02); for (const m of [A, B]) { m.setMatrixAt(i, o.matrix); m.setColorAt(i, k); } });
    A.name = B.name = 'river-trees'; D.addLevel(A, 0); D.addLevel(B, 750); G.add(D);
  }
  return G;
}
export function build() { return makeRiver({ L: { land: (x, z) => waterY(x, z) + 1 } }); }
