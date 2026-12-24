// The two long signs over the cabins' doors, after os1990 and os1984 (the women's, read whole) and bl02, bl08 (the men's): a bright blue field with pointed ends in a pale rim, round it a printed tile of small white stars on light
// blue; «ورودی خواهران» / «ورودی برادران» in heavy title letters close together, below them a little figure, «مدخل النساء» / «مدخل الرجال» and LADIES' ENTRANC, so spelt there. The men's English line is too small to read on
// every photo: its place stays bare. The little figure is an outline only, as much as the two photos show; on the men's (bl02) it is a mere blot: not drawn there.
import { canvas, tex } from './sheets.js';
import { LINE, WORDS, flatInk, latin, word } from './sign-letters.js';
import { TYPE } from './letters/sign-type.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/cabin-signs', name: { fa: 'تابلوهای ورودی خواهران و برادران روی کانکس‌ها', en: "The signs over the cabins' doors" },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.67, d: 0, h: 0.642 },
  sources: ['reference photos os1990, os1984, bl02, bl08 (SOURCES.md)', 'src/scenes/alaeddin-hossein-shrine/letters/sign-type-notes.txt'], budget: { tris: 0, textures: 1 },
};
export const SIGN = [2600, 1000];   // units of one sign, 2.6 to 1 as on the photos
const FIELD = 'M144 492L252 214Q280 146 392 145L2236 145Q2346 146 2374 214L2478 490L2380 772Q2350 840 2240 842L395 842Q284 840 254 770Z';
function tileGround(g) {
  g.fillStyle = '#8fc1dd'; g.fillRect(0, 0, 2600, 1000); const S = 52; g.lineWidth = 5;
  for (let j = -1; j * S < 1050; j++) for (let i = -1; i * S < 2650; i++) { const x = (i + (j & 1) / 2) * S, y = j * S, w = (i * 7 + j * 3) % 4 === 0; g.strokeStyle = '#4b8fc2'; g.beginPath(); for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI * 2 + 0.26, r = S * (k % 2 ? 0.27 : 0.5); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); g.fillStyle = w ? '#f3f3ec' : (i + j) % 3 ? '#5f9fcb' : '#cfe3ec'; g.beginPath(); g.arc(x, y, S * (w ? 0.26 : 0.15), 0, 7); g.fill(); }
}
// two rows: women above, men below, as cabins.js lays them on
export function cabinSigns(k = 1) {
  const w = Math.round(1300 * k), [c, g] = canvas(w, Math.round(w * 2 * SIGN[1] / SIGN[0])), ink = '#ece6da'; g.scale(w / SIGN[0], w / SIGN[0]);
  for (const men of [0, 1]) {
    g.save(); g.translate(0, men * SIGN[1]); g.beginPath(); g.rect(0, 0, ...SIGN); g.clip(); tileGround(g); g.strokeStyle = '#b3b9bf'; g.lineWidth = 44; g.strokeRect(8, 8, 2584, 984);
    const p = new Path2D(FIELD); g.lineJoin = 'round'; g.lineWidth = 62; g.strokeStyle = '#bdbab2'; g.stroke(p); g.fillStyle = '#2a5fc6'; g.fill(p);
    word(g, men ? WORDS.men : WORDS.women, { x: 0, y: LINE.title, s: 1, paint: flatInk(ink) });
    if (!men) { g.save(); g.translate(1876, 0); flatInk('#d9dcd6')(g, new Path2D(TYPE.figure)); g.restore(); } word(g, men ? WORDS.rijal : WORDS.nisa, { x: 0, y: LINE.small, s: 1, line: LINE.small, paint: flatInk(ink) });
    if (!men) { const o = { font: '"Arial Narrow", Impact, Arial, sans-serif', col: ink }; latin(g, "LADIES'", 634, 905, 767, 100, o); latin(g, 'ENTRANC', 930, 1246, 767, 100, o); }
    g.restore();
  }
  const t = tex(c, false); t.name = 'cabin-signs'; return t;
}
