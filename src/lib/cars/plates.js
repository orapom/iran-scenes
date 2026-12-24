// Number plates: one small atlas per country (1024 x 1024, drawn here) holds the empty plates and every letter and figure once; a car carries only the numbers of its
// signs, and the plate is set from them per pixel in material.js. So every car has its own plate, sharp from near by, in the car's own draw call.
// Iran: size, layout, colours and letters after the drawings and photographs in SOURCES.md, "Plates"; the codes of the provinces and which letters a code uses, too.
// Numbers are made up by seed; none is copied from a photograph.
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, Vector2, Vector4 } from 'three';
import { drawIranFlag } from '../flag.js';
import { GLYPHS } from './plate-glyphs.js';
import { ARABIC, LATIN } from './plate-glyphs-abroad.js';

const U = 334 / 110;          // units of the drawings in a millimetre
const CELL = 128, SPAN = 252; // a sign's cell in the atlas: 128 px for 252 units
// The provinces' codes. A code uses all 13 private letters but for the ones in FEW.
export const PROVINCES = {
  tehran: [11, 22, 33, 44, 55, 66, 77, 88, 99, 10, 20, 40], 'tehran-province': [21, 68, 78, 38, 30], alborz: [68, 78, 21, 38], 'razavi-khorasan': [12, 36, 74, 32, 42], isfahan: [13, 23, 43, 53, 67], fars: [63, 93, 73, 83],
  mazandaran: [62, 72, 82, 92], khuzestan: [14, 24, 34], gilan: [46, 56, 76], kermanshah: [19, 29], lorestan: [31, 41], 'north-khorasan': [26, 32], 'south-khorasan': [52, 32], bushehr: [48, 58], 'chaharmahal-bakhtiari': [71, 81], qazvin: [79, 89], zanjan: [87, 97], ardabil: [91],
  'east-azerbaijan': [15, 25, 35], 'west-azerbaijan': [17, 27, 37], 'sistan-baluchestan': [85, 95], yazd: [54, 64], semnan: [86, 96], kerman: [45, 65, 75], 'kohgiluyeh-boyer-ahmad': [49], qom: [16], kurdistan: [51, 61], ilam: [98], golestan: [59, 69], hormozgan: [84, 94], markazi: [47, 57], hamadan: [18, 28],
};
// the ids of src/places.js that are spelt otherwise
const ALIAS = { 'sistan-and-baluchestan': 'sistan-baluchestan', esfahan: 'isfahan', 'kohgiluyeh-and-buyer-ahmad': 'kohgiluyeh-boyer-ahmad', 'chahar-mahall-and-bakhtiari': 'chaharmahal-bakhtiari', kordestan: 'kurdistan', ardebil: 'ardabil', 'east-azarbaijan': 'east-azerbaijan', 'west-azarbaijan': 'west-azerbaijan' }, told = new Set();
const known = (p) => { const q = ALIAS[p] || p; if (PROVINCES[q]) return q; if (!told.has(p)) { told.add(p); console.warn(`plates: no province '${p}'`); } return null; };
const LET = 'بجدسصطقلمنوهی', FEW = { 18: 'بجدسصطقلمن', 26: 'بجدسصطقلم', 28: 'بجدسصطقلمن', 31: 'بجدسصط', 34: 'بجدسصطقنوهی', 37: 'بجدسصطقلمن', 41: 'بجدسصطقلمنو', 47: 'بجدسصطقلم', 48: 'بجدسص', 49: 'بجدصطقل', 51: 'بجدسصط', 52: 'بجدسصطقل', 54: 'بجدسصطقلمنو', 58: 'بجدسصطقلم', 59: 'بجدسصط', 62: 'بجدسصطق', 64: 'بجدسصطقلم', 67: 'بجدسصطقلمنو', 71: 'بجدسصط', 75: 'بجدسصطقلم', 76: 'بجدسصطق', 79: 'بجدسصطقلمن', 81: 'بجدسصق', 84: 'بجدسصطقلم', 85: 'بجدسصطق', 86: 'بجد', 87: 'بجدسصطق', 89: 'بجدس', 92: 'بجدسص', 94: 'بجدسصطقلمن', 95: 'بجدسصطقلمنو', 96: 'بجدسصط', 97: 'بجدسصطق', 98: 'بجدسصطقلمن' };
// towns whose own letters are known: [code, letters, share]
const TOWNS = {
  shiraz: { province: 'fars', of: [[63, LET, 6], [93, 'بجدسصطقمنه', 5]] }, kazerun: { province: 'fars', of: [[73, 'ص', 5], [83, 'ن', 4], [93, 'ی', 2]] }, marvdasht: { province: 'fars', of: [[73, 'ل', 5], [83, 'و', 4], [93, 'و', 1]] },
  jahrom: { province: 'fars', of: [[73, 'ب', 1], [83, 'ه', 1]] }, fasa: { province: 'fars', of: [[73, 'س', 1], [83, 'ی', 1]] }, mashhad: { province: 'razavi-khorasan', of: [[12, LET, 1]] }, isfahan: { province: 'isfahan', of: [[13, LET, 1]] }, tabriz: { province: 'east-azerbaijan', of: [[15, LET, 1]] }, ahvaz: { province: 'khuzestan', of: [[14, LET, 1]] },
};
// motorcycles: three figures for the province (never a 0), then five
const MOTO = { tehran: [111, 143], 'tehran-province': [319, 324], alborz: [319, 324], 'west-azerbaijan': [371, 377], 'east-azerbaijan': [391, 398], ardabil: [442, 443], kurdistan: [461, 462], zanjan: [479, 482], hamadan: [498, 511], kermanshah: [514, 517], qazvin: [523, 525], markazi: [531, 537], lorestan: [538, 543], ilam: [547, 547], 'chaharmahal-bakhtiari': [555, 555], khuzestan: [563, 569],
  'kohgiluyeh-boyer-ahmad': [571, 571], gilan: [578, 583], mazandaran: [586, 589], golestan: [596, 597], qom: [611, 615], isfahan: [618, 635], yazd: [637, 643], fars: [687, 698], semnan: [751, 754], 'razavi-khorasan': [761, 778], 'north-khorasan': [785, 786], 'south-khorasan': [791, 792], kerman: [812, 817], 'sistan-baluchestan': [819, 823], bushehr: [827, 831], hormozgan: [835, 839] };
const IRAQ = { baghdad: 11, nineveh: 12, maysan: 13, basra: 14, anbar: 15, qadisiyyah: 16, muthanna: 17, babil: 18, karbala: 19, diyala: 20, kirkuk: 25, 'saladin': 26, 'dhi-qar': 27, najaf: 28, wasit: 29 };
const D = '0123456789', IRAQ_L = 'ABJDRSTFKMNHEQLWZ', KSA_L = 'ABJDRSXTEGKLZNHUV', KSA_A = 'ابحدرسصطعقكلمنهوى';

// Each country: size of the plate (mm), its signs in the atlas, its empty plates (row, column), where the signs stand: [middle x, middle y, sign number, cells to skip, scale]
const G = (k) => ({ d: GLYPHS[k][1], w: GLYPHS[k][0] });
const COUNTRY = {
  iran: {
    w: 520, h: 110, signs: [...D].map(G).concat([...LET, 'ت', 'ع', 'پ', 'الف'].map(G)), chars: [...D, ...LET, 'ت', 'ع', 'پ', 'الف'], styles: { private: 0, public: 1, taxi: 2, government: 3, police: 4, moto: 5 },
    slots: [[213, 160, 0, 0, 0.93], [328, 160, 1, 0, 0.95], [520, 160, 2], [738, 160, 3], [909, 160, 4], [1060, 160, 5], [1261, 192, 6, 0, 0.9], [1391, 192, 7, 0, 0.9]],
    moto: { w: 240, h: 150, slots: [[270, 105, 0, 0, 0.76], [405, 105, 1, 0, 0.76], [540, 105, 2, 0, 0.76], [105, 315, 3, 0, 0.76], [232, 315, 4, 0, 0.76], [359, 315, 5, 0, 0.76], [486, 315, 6, 0, 0.76], [613, 315, 7, 0, 0.76]] },
  },
  iraq: { w: 520, h: 110, signs: [...D, ...IRAQ_L].map((c) => LATIN[c]), chars: [...D, ...IRAQ_L], styles: { private: 0, taxi: 1, public: 1, government: 2, truck: 3, police: 2 }, slots: [[242, 167, 0], [382, 167, 1], [600, 167, 2], [822, 167, 3], [962, 167, 4], [1102, 167, 5], [1242, 167, 6], [1382, 167, 7]] },
  saudi: { w: 335, h: 155, signs: [...D].map((c) => ARABIC[c]).concat([...KSA_A].map((c) => ARABIC[c]), [...D, ...KSA_L].map((c) => LATIN[c])), chars: [...D, ...KSA_L], styles: { private: 0, police: 0, taxi: 1, public: 1, truck: 2, government: 0 },
    slots: [[94, 120, 0, 0, 0.72], [204, 120, 1, 0, 0.72], [314, 120, 2, 0, 0.72], [424, 120, 3, 0, 0.72], [94, 350, 0, 27, 0.8], [204, 350, 1, 27, 0.8], [314, 350, 2, 27, 0.8], [424, 350, 3, 27, 0.8], [826, 120, 6, 0, 0.54], [704, 120, 5, 0, 0.54], [580, 120, 4, 0, 0.54], [585, 350, 4, 27, 0.8], [710, 350, 5, 27, 0.8], [835, 350, 6, 27, 0.8]] },
};
export const plateSize = (country = 'iran') => { const c = COUNTRY[country] || COUNTRY.iran; return [c.w / 1000, c.h / 1000]; };
const INK = '#17181a', sheet = {};

function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function screw(g, x, y) { g.fillStyle = '#6f7274'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.fillStyle = '#c9cbcc'; g.beginPath(); g.arc(x - 1.5, y - 2, 10, 0, 7); g.fill(); g.fillStyle = '#7d8082'; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); }
const lay = (g, k, x) => { g.save(); g.translate(x, 0); g.fill(new Path2D(GLYPHS[k][1])); g.restore(); };
// an empty plate of Iran, in units: [ground, ink] by style; TAXI stands above the letter
const GROUND = [['#f3f3f0', INK], ['#f9bd10', INK], ['#f9bd10', INK], ['#d5141b', '#f6f6f3'], ['#0b5a30', '#f6f6f3']];
function blueStrip(g, x, y, w, h) { g.fillStyle = '#1f3c89'; g.fillRect(x, y, w, h); drawIranFlag(g, x + w * 0.11, y + h * 0.047, w * 0.78); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; }
function iranBase(g, i) {
  const [paper, ink] = GROUND[i]; g.fillStyle = paper; rr(g, 0, 0, 1496, 334, 34); g.fill(); g.save(); rr(g, 10, 10, 1476, 314, 24); g.clip(); blueStrip(g, 10, 10, 121, 314); g.font = '700 40px Arial, Helvetica, sans-serif'; g.fillText('I.R.', 22, 263, 60); g.fillText('IRAN', 22, 303, 98); g.restore();
  g.strokeStyle = ink; g.lineWidth = 9; rr(g, 7, 7, 1482, 320, 27); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(1173, 8); g.lineTo(1173, 326); g.stroke(); g.fillStyle = ink; lay(g, 'ایران', 1222); if (i === 2) lay(g, 'TAXI', 423); screw(g, 181, 207); screw(g, 748, 36); screw(g, 1329, 207);
}
function motoBase(g) {   // 240 x 150 mm: the blue field in the upper left corner, three figures beside it, five below
  g.fillStyle = GROUND[0][0]; rr(g, 0, 0, 729, 456, 26); g.fill(); g.save(); rr(g, 9, 9, 711, 438, 18); g.clip(); blueStrip(g, 9, 9, 148, 226); g.font = '700 50px Arial, Helvetica, sans-serif'; g.fillText('I.R.', 22, 174, 76); g.fillText('IRAN', 22, 222, 116); g.restore(); g.strokeStyle = INK; g.lineWidth = 8; rr(g, 6, 6, 717, 444, 20); g.stroke(); screw(g, 180, 226); screw(g, 600, 218);
}
function iraqBase(g, i) { g.fillStyle = '#f3f3f0'; rr(g, 0, 0, 1579, 334, 30); g.fill(); g.save(); rr(g, 14, 12, 1550, 310, 22); g.clip(); g.fillStyle = ['#f3f3f0', '#dd1f26', '#1f63b4', '#f4c018'][i]; g.fillRect(14, 12, 130, 310); g.restore(); g.strokeStyle = INK; g.lineWidth = 11; rr(g, 12, 11, 1555, 312, 24); g.stroke(); g.beginPath(); g.moveTo(146, 11); g.lineTo(146, 323); g.stroke(); g.fillStyle = g.strokeStyle = INK; [['I', 62], ['R', 170], ['Q', 270]].forEach(([c, y]) => sign(g, LATIN[c], 80, y, 0.36)); screw(g, 320, 30); screw(g, 1270, 30); }
function saudiBase(g, i) {
  const W = 1018, H = 471, S = 895; g.fillStyle = '#f3f3f0'; rr(g, 0, 0, W, H, 40); g.fill(); g.save(); rr(g, 8, 8, W - 16, H - 16, 32); g.clip(); g.fillStyle = ['#f3f3f0', '#fcc914', '#0f7cc4'][i]; g.fillRect(S, 0, 130, H); g.restore(); g.strokeStyle = g.fillStyle = INK; g.lineWidth = 10; rr(g, 7, 7, W - 14, H - 14, 32); g.stroke(); g.lineWidth = 8; for (const [a, b, c, d] of [[S, 8, S, H - 8], [510, 8, 510, H - 8], [8, H / 2, S, H / 2]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  // palm over crossed swords, the word, KSA downwards, the seal, the sign of the kind
  const x = 951; g.lineWidth = 7; g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 86); g.stroke(); g.lineWidth = 5; for (const a of [-1, -0.62, -0.25, 0.25, 0.62, 1]) { g.beginPath(); g.moveTo(x, 42); g.quadraticCurveTo(x + a * 18, 18, x + a * 30, 38 + Math.abs(a) * 16); g.stroke(); } for (const s of [1, -1]) { g.beginPath(); g.moveTo(x - s * 40, 86); g.quadraticCurveTo(x, 118, x + s * 26, 124); g.stroke(); }
  g.font = '700 26px Arial, "Geeza Pro", sans-serif'; g.textAlign = 'center'; g.fillText('السعودية', x, 152, 88); g.textAlign = 'start'; [['K', 196], ['S', 254], ['A', 312]].forEach(([c, y]) => sign(g, LATIN[c], x, y, 0.42)); g.fillStyle = '#8d93b4'; g.fillRect(x - 42, 352, 84, 30); g.fillStyle = INK; g.beginPath(); if (i === 0) g.arc(x, 420, 25, 0, 7); else { const s = i === 1 ? 1 : -1; g.moveTo(x, 420 - 26 * s); g.lineTo(x + 30, 420 + 24 * s); g.lineTo(x - 30, 420 + 24 * s); } g.fill();
}
// a sign with its middle at (x, y): outlines { d, w } have y from the plate's upper edge (middle 160), drawn ones { s: strokes, w, lw } stand on 0..100
function sign(g, o, x, y, k = 1) { g.save(); g.translate(x, y); g.scale(k, k); if (o.d) { g.translate(-o.w / 2, -160); g.fill(new Path2D(o.d)); } else { const f = o.k || 2.1; g.scale(f, f); g.translate(-o.w / 2, -50); g.lineWidth = o.lw || 13; g.lineCap = o.cap || 'butt'; g.lineJoin = 'round'; if (o.s) g.stroke(new Path2D(o.s)); if (o.f) g.fill(new Path2D(o.f)); } g.restore(); }

// what the material needs: the atlas, the size, the places of the signs. Made once per country.
export function plateSheet(country = 'iran') {
  if (sheet[country]) return sheet[country]; const C = COUNTRY[country] || COUNTRY.iran, c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024);
  // empty plates: 512 x 128 each, two in a row, from the top; the signs below, white on black, eight in a row
  const n = Math.max(...Object.values(C.styles)) + 1, bases = [], rows = Math.ceil(C.signs.length / 8), y0 = 1024 - rows * CELL, W = C.w * U, H = C.h * U, cols = y0 < 256 ? 4 : 2, tw = 1024 / cols;
  const at = (i, w, h, draw) => { const x = (i % cols) * tw, y = Math.floor(i / cols) * 128, k = Math.min((tw - 8) / w, 120 / h); g.save(); g.fillStyle = '#8b8c8b'; g.fillRect(x, y, tw, 128); g.translate(x + 4, y + 4); g.scale(k, k); draw(g, i); g.restore(); bases.push(new Vector4((x + 4) / 1024, (y + 4) / 1024, w * k / 1024, h * k / 1024)); };
  for (let i = 0; i < n; i++) if (country === 'iraq') at(i, 1579, 334, iraqBase); else if (country === 'saudi') at(i, 1018, 471, saudiBase); else if (i === 5) at(i, 729, 456, motoBase); else at(i, 1496, 334, iranBase);
  C.signs.forEach((o, i) => { const x = (i % 8) * CELL, y = y0 + Math.floor(i / 8) * CELL; g.save(); g.beginPath(); g.rect(x + 1, y + 1, CELL - 2, CELL - 2); g.clip(); g.translate(x + CELL / 2, y + CELL / 2); g.scale(CELL / SPAN, CELL / SPAN); g.fillStyle = g.strokeStyle = '#fff'; sign(g, o, 0, 0); g.restore(); });
  const t = new CanvasTexture(c); t.colorSpace = NoColorSpace; t.flipY = false; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; t.name = `plates-${country}`;
  // places as shares of the plate: middle, half a cell; then which of the car's signs, cells to skip
  const place = (L, w, h) => Array.from({ length: 14 }, (_, i) => { const s = L[i]; return s ? [new Vector4(s[0] / w, s[1] / h, SPAN / 2 * (s[4] || 1) / w, SPAN / 2 * (s[4] || 1) / h), new Vector2(s[2], s[3] || 0)] : [new Vector4(-9, -9, 0.01, 0.01), new Vector2()]; });
  const W0 = country === 'iraq' ? 1579 : country === 'saudi' ? 1018 : W, H0 = country === 'saudi' ? 471 : H, A = place(C.slots, W0, H0), B = C.moto ? place(C.moto.slots, C.moto.w * U, C.moto.h * U) : A;
  while (bases.length < 6) bases.push(bases[0]);
  return (sheet[country] = { country, texture: t, canvas: c, y0: y0 / 1024, count: C.slots.length, base: bases, slotA: A.map((s) => s[0]), slotB: A.map((s) => s[1]), motoA: B.map((s) => s[0]), size: new Vector4(C.w / 2000, C.h / 2000, 0.12, 0.075) });
}
const rnd = (s) => { let a = (Math.floor(s * 4294967296) ^ 0x5bd1e995) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const one = (r, L) => L[Math.min(L.length - 1, Math.floor(r() * L.length))], weigh = (r, E) => { let s = r() * E.reduce((a, e) => a + e[e.length - 1], 0); for (const e of E) if ((s -= e[e.length - 1]) <= 0) return e; return E[0]; };
const VISITORS = [['tehran', 34], ['isfahan', 12], ['khuzestan', 9], ['bushehr', 8], ['fars', 8], ['razavi-khorasan', 5], ['alborz', 5], ['yazd', 4], ['kerman', 4], ['hormozgan', 4], ['east-azerbaijan', 3], ['kohgiluyeh-boyer-ahmad', 3], ['qom', 2], ['lorestan', 2], ['mazandaran', 2], ['gilan', 2]];
// A plate by seed. style: 'private', 'taxi', 'public', 'government', 'police', 'moto', or weights { private: 3, public: 2 }.
// where: { country, province (a name or several), city, codes: your own list, local: the share from here }. Returns { style, signs: numbers, text }.
export function makePlate(seed, style = 'private', where = {}) {
  const country = COUNTRY[where.country] ? where.country : 'iran', C = COUNTRY[country], r = rnd(seed); if (typeof style === 'object') [style] = weigh(r, Object.entries(style)); if (C.styles[style] === undefined && style !== 'moto') style = 'private';
  const d = () => String(1 + Math.floor(r() * 9)), num = (n) => Array.from({ length: n }, d).join(''); let S, text;
  if (country === 'iraq') { const own = r() < (where.local ?? 0.72), code = own ? where.codes ? one(r, where.codes) : IRAQ[where.province] || 19 : one(r, [11, 11, 11, 18, 28, 19, 16, 29, 14, 27]), l = one(r, [...'ABDFHJKMNRST']), n = String(10000 + Math.floor(r() * 89999)); S = [...`${code}${l}${n}`]; text = `${code} ${l} ${n}`; if (style === 'moto') style = 'private'; }
  else if (country === 'saudi') { const n = String(1000 + Math.floor(r() * 8999)), l = [0, 1, 2].map(() => one(r, [...'ABJDRSTGKLNHUV'])).join(''); S = [...n, ...l]; text = `${n} ${l}`; if (style === 'moto') style = 'private'; }
  else {
    const town = TOWNS[where.city], home = [].concat(where.province || town?.province || 'fars').map(known).filter(Boolean), own = r() < (where.local ?? 0.86), prov = own ? one(r, home.length ? home : ['fars']) : weigh(r, VISITORS)[0];
    if (style === 'moto') { const [a, b] = MOTO[own ? prov : home[0]] || MOTO.fars; let c; do c = String(a + Math.floor(r() * (b - a + 1))); while (c.includes('0')); const n = num(5); S = [...c, ...n]; text = `${c}-${n}`; }
    else {
      let code, letters; if (own && where.codes) { code = one(r, where.codes); letters = FEW[code] || LET; } else if (own && town) [code, letters] = weigh(r, town.of); else { const L = PROVINCES[prov]; code = L[Math.min(L.length - 1, Math.floor(r() ** 1.4 * L.length))]; letters = FEW[code] || LET; }
      if (style === 'police') code = 11; const l = { taxi: 'ت', public: 'ع', government: 'الف', police: 'پ' }[style] || one(r, [...letters]), a = num(2), b = num(3); S = [...a, l, ...b, ...String(code)]; text = `${a} ${l} ${b} - ${code}`;
    }
  }
  return { style, signs: S.map((c) => Math.max(0, C.chars.indexOf(c))), text };
}
// packed for the instance: four signs to a number, and the style
export const packPlate = (p, country = 'iran') => { const s = p.signs, q = (i) => (s[i] || 0) + (s[i + 1] || 0) * 64 + (s[i + 2] || 0) * 4096 + (s[i + 3] || 0) * 262144; return [q(0), q(4), (COUNTRY[country] || COUNTRY.iran).styles[p.style] ?? 0]; };
export const PLATE_GLSL = `
  uniform sampler2D uPlT; uniform vec4 uPlB[6], uPlA[14], uPlM[14], uPlS; uniform vec2 uPlN[14]; uniform float uPlY; flat varying vec3 vIP;
  float plSign(float i) { float a = i < 4.0 ? vIP.x : vIP.y; float j = mod(i, 4.0), k = j < 0.5 ? 1.0 : j < 1.5 ? 64.0 : j < 2.5 ? 4096.0 : 262144.0; return mod(floor(a / k), 64.0); }
  // p: place on the plate, 0..1 from its upper left corner; dx, dy: how it runs from pixel to pixel
  vec3 plateColour(vec2 p, vec2 dx, vec2 dy) {
    int st = int(vIP.z + 0.5); bool moto = st == 5; vec4 b = uPlB[st]; vec3 c = textureGrad(uPlT, b.xy + clamp(p, 0.002, 0.998) * b.zw, dx * b.zw, dy * b.zw).rgb; c *= c; float ink = 0.0, far = smoothstep(0.1, 0.22, max(length(dx * vec2(4.7, 1.0)), length(dy * vec2(4.7, 1.0))));
    for (int i = 0; i < 14; i++) { vec4 s = moto ? uPlM[i] : uPlA[i]; vec2 q = (p - s.xy) / s.zw; if (max(abs(q.x), abs(q.y)) > 0.97) continue; float n = plSign(uPlN[i].x) + uPlN[i].y; vec2 cell = vec2(mod(n, 8.0) + 0.5, floor(n / 8.0) + 0.5) * 0.125 + vec2(0.0, uPlY), k = 0.0625 / s.zw; ink = max(ink, textureGrad(uPlT, cell + q * 0.0625, dx * k, dy * k).r); }
    vec3 dark = moto || st < 3 ? vec3(0.012, 0.013, 0.015) : vec3(0.85); c = mix(c, dark, mix(ink, min(ink, 0.6), far)); return c; }`;
export const plateUniforms = (country) => { const s = plateSheet(country); return { uPlT: { value: s.texture }, uPlB: { value: s.base }, uPlA: { value: s.slotA }, uPlM: { value: s.motoA }, uPlN: { value: s.slotB }, uPlS: { value: s.size }, uPlY: { value: s.y0 } }; };
