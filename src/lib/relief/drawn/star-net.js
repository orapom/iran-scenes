// A drawing for ../tile.js: painted tile (haft-rang) with a net of ten-petalled rosettes and its border of small half-rosettes; the back wall of the great iwan of the shrine of Sayyid Ala al-Din Husayn, Shiraz.
// The net is geometry: ten-cornered cells with bow-ties between them; every line crosses the middle of a cell's side at 54 degrees, so it all follows from one length, r (centre to side), and only r, the breadths
// and the rosette's own shapes were measured (one photo, 255 px a metre, laid flat). 1 unit = 0.98 mm.
const r = 133.6, rad = Math.PI / 180, R = r / Math.cos(18 * rad), at = (l, a, o = [0, 0]) => [o[0] + l * Math.cos(a * rad), o[1] + l * Math.sin(a * rad)], P = (...q) => q.map((v) => v.map((n) => n.toFixed(1)).join()).join(' ');
const five = R * Math.sin(18 * rad), inner = R - five, notch = 0.6173 * r;        // a five-corner's radius; how near its point comes to the rosette; where two lines meet before the petals
const Q = (...q) => P(...q.map(([x, y]) => [x * r, y * r]));                       // the rosette's shapes, in parts of r
const corner = (k) => at(R, 36 * k), side = (k) => at(r, 18 + 36 * k);
const blob = (o, a, k = 1) => `area yellow | ${P(...[[.88, 0], [.86, .08], [.71, .27], [.65, .3], [.57, .29], [.37, .21], [.33, .13], [.33, -.13], [.37, -.21], [.57, -.29], [.65, -.3], [.71, -.27], [.86, -.08]].map(([x, y]) => { const [u, v] = at(k * five * Math.hypot(x, y), a + Math.atan2(y, x) / rad); return [o[0] + u, o[1] + v]; }))} | wash=ochre wd=5.6`;
const pent = (k) => { const o = corner(k), a = 180 + 36 * k, C = [0, 1, 2, 3, 4].map((i) => a + 72 * i); return [`area sky | ${P(...C.map((g) => at(five * 1.05, g, o)))} | crisp`, ...C.map((g) => blob(o, g)), `area red | ${P(...C.map((g) => at(five * .2, g + 36, o)))} | crisp`]; };
const wide = 2.351 * r, mid = wide / 2, tie = () => { const L = at(inner, 0), m = side(0), n = [mid, m[1] - (mid - m[0]) * .3249], top = [mid, .618 * r], f = ([x, y]) => [wide - x, y], g = ([x, y]) => [x, -y], c = [corner(0), f(corner(0))]; return [`area sky | ${P(L, m, n, f(m), f(L), g(f(m)), g(n), g(m))} | crisp`, ...[180, 108, 252].map((a) => blob(c[0], a)), ...[0, 72, 288].map((a) => blob(c[1], a)), blob([mid, 0], 90, .74), blob([mid, 0], 270, .74), ...c.map((o) => `flower red | ${P([...o, five * .2])} | petals=0`), `stem line | ${P(m, n, n, f(m))} | w=6.3 crisp`, `stem line | ${P(g(m), g(n), g(n), g(f(m)))} | w=6.3 crisp`, `stem line | ${P(m, top, top, f(m))} | w=6.3 crisp`, `stem line | ${P(g(m), g(top), g(top), g(f(m)))} | w=6.3 crisp`]; };
const straps = Array.from({ length: 10 }, (_, k) => [[side(k - 1), at(notch, 18 + 36 * k)], [side(k), at(notch, 18 + 36 * (k - 1))]]).flat().map((q) => `stem line | ${P(...q)} | w=6.3 crisp`);
const border = (x, y, n) => `put half | ${Array.from({ length: n }, (_, i) => `${x},${(y + i * 107.4).toFixed(1)}`).join(' ')}`, four = (kind, q, o = '') => [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => `${kind} | ${P(...q.map(([x, y, ...z]) => [a * x, b * y, ...z]))} | ${o}`).join('\n');
export default `panel 0 0 1188 1200
look painted | tile=203 at=149,40 joint=.45 warp=1 specks=.25
palette white=#f4f4fa..#ffffff shadow=#c6c4d0 ochre=#cfa63c petal=#3f88bc..#52a0dc rim=#246296..#2f74ac blue=#3588ac..#4c9ae6 teal=#2c7fa2..#4696cc sky=#4c9cf0..#66b4fa yellow=#eccc12..#f8e030 red=#961434..#c42a56 heart=#74123e..#a02c78 line=#100a52..#1a1272 navy=#0d0c50..#1c1a80 leaf=#1e460f..#3e6e28 joint=#b9a7a4
ground white | wash=shadow wd=7.5
flake | 372,730 400,716 440,712 480,726 508,756 510,800 494,836 460,860 416,862 380,840 362,800 360,760 | a=.5 k=.6 col=#e6e6ee
flake | 376,372 400,370 418,392 412,416 392,420 378,400 | a=.95 col=#f6ecdc
flake | 350,850 396,866 440,880 470,930 420,960 380,930 | a=.6 k=.4 col=#f4e2d8
flake | 320,560 420,640 470,690 440,706 370,690 330,620 | a=.6 k=.35 col=#eed2c6
# ---- one cell of the net
motif fill
${[...[1, 2, 3, 4].flatMap(pent), ...tie().filter((q) => !q.startsWith('stem'))].join('\n')}
end
motif lines
${[...tie().filter((q) => q.startsWith('stem')), ...straps, ...Array.from({ length: 10 }, (_, k) => [side(k), at(notch, 18 + 36 * k)]).flat().map((q) => `flower line | ${P([...q, 3.3])} | petals=0`)].join('\n')}
put rays | 0,0
put petals | 0,0,18
area heart | ${P(...Array.from({ length: 20 }, (_, i) => at(r * (i % 2 ? .165 : .225), 18 * i)))} | crisp
end
motif rays turn=10
area yellow | ${Q([.1, 0], [.2, .066], [.2, .066], [.43, 0], [.43, 0], [.2, -.066], [.2, -.066])} | crisp wash=ochre wd=4.6
flower red | ${P([...at(inner * .845, 0), 8.2])} | petals=0
end
motif petals turn=10
area rim | ${Q([.21, 0], [.21, 0], [.31, .062], [.42, .128], [.5, .14], [.565, .085], [.585, 0], [.565, -.085], [.5, -.14], [.42, -.128], [.31, -.062])} | wash=blue wd=2.4
end
# ---- one length of the border: half a rosette on either side, two pairs of leaves, a yellow drop
motif half
area yellow | 0,-11 6,-3 7,0 6,3 0,11 -6,3 -7,0 -6,-3 | crisp
${[1, -1].map((s) => `area navy | ${P(...[[4, 0], [4, 0], [12, 6], [20, 9], [25, 5], [25, -5], [20, -9], [12, -6]].map(([x, y]) => [s * x, y]))}\narea yellow | ${P(...[[51, 0], [51, 0], [42, 7], [32, 10.5], [27, 5], [27, -5], [32, -10.5], [42, -7]].map(([x, y]) => [s * x, y]))}`).join('\n')}
${four('area leaf', [[3, 12], [3, 12], [12, 13], [20, 16], [17, 23], [8.5, 33], [8.5, 33], [2, 22]])}
${four('flower red', [[26, 15, 3.4]], 'petals=0')}
${four('flower red', [[10.5, 38.5, 3.2]], 'petals=0')}
${four('flower red', [[51, 14, 3]], 'petals=0')}
area yellow | 0,40.5 7,45 9,53.7 7,62 0,67 -7,62 -9,53.7 -7,45
${[1, -1].map((s) => [-72, -36, 0, 36, 72].map((a) => `area teal | ${P(...[[15, 0], [15, 0], [27, 7], [36, 10], [42, 6.4], [43.5, 0], [42, -6.4], [36, -10], [27, -7]].map(([u, v]) => { const c = Math.cos(a * rad), z = Math.sin(a * rad); return [s * (53.5 - c * u + z * v), 53.7 + z * u + c * v]; }))}`).join('\n') + `\narea leaf | ${P(...[[53.5, -14], [47, -11], [42.5, 0], [47, 11], [53.5, 14]].map(([x, y]) => [s * x, 53.7 + y]))}`).join('\n')}
end
within | 114,-10 1064,-10 1064,1210 114,1210
net fill | -35.6,-320.2 314,5 -2.4,437.6 | nx=5 ny=5
net fill | 121.4,-98.9 314,5 -2.4,437.6 | nx=4 ny=4
net lines | -35.6,-320.2 314,5 -2.4,437.6 | nx=5 ny=5
net lines | 121.4,-98.9 314,5 -2.4,437.6 | nx=4 ny=4
within | 4,-10 112,-10 112,1210 4,1210
${border(58, 1, 12)}
within | 1066,-10 1174,-10 1174,1210 1066,1210
${border(1120, -5, 13)}
within all
stem line | 2,-10 2,1210 | w=8
stem line | 114,-10 114,1210 | w=7
stem line | 1064,-10 1064,1210 | w=7
stem line | 1176,-10 1176,1210 | w=8
`;
