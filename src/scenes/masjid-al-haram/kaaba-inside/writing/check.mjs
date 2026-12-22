// Proves that every Quran string in texts.mjs is, letter by letter, a piece of the verse it names in the Tanzil text,
// and that lines.js was baked from exactly these strings. Run by hand after any change:
//   curl -sL 'https://tanzil.net/pub/download/index.php?quranType=simple&outType=txt-2&agree=true' -o /tmp/quran-simple.txt
//   node src/scenes/masjid-al-haram/kaaba-inside/writing/check.mjs /tmp/quran-simple.txt
// (Tanzil Quran Text, (C) 2007-2026 Tanzil Project, CC BY 3.0, tanzil.net; the file itself is not kept in this repo.)
import { readFileSync } from 'node:fs';
import * as T from './texts.mjs';
import { LINES } from './lines.js';

const V = {}; for (const l of readFileSync(process.argv[2], 'utf8').split('\n')) { const m = /^(\d+)\|(\d+)\|(.*)$/.exec(l.trim()); if (m) V[`${m[1]}:${m[2]}`] = m[3]; }
if (Object.keys(V).length !== 6236) { console.error('not the whole text:', Object.keys(V).length, 'verses'); process.exit(2); }
let n = 0, bad = 0, ph = new Set();
const word = (s, t) => ` ${s} `.includes(` ${t} `);   // whole words only, never a part of one
const one = (where, [s, a, t]) => {
  if (s === 'phrase') { ph.add(t); return; }
  n++; if (!V[`${s}:${a}`] || !word(V[`${s}:${a}`], t)) { bad++; console.error('NOT IN THE TEXT', where, s, a, t); }
};
export const all = {};
for (const [f, l] of Object.entries(T.BELT)) l.forEach((p, i) => { all[`belt-${f}-${i + 1}`] = p.t; });
for (const [f, l] of Object.entries(T.PANELS)) l.forEach((p, i) => { all[`panel-${f}-${i + 1}`] = p; });
for (const [k, p] of Object.entries(T.PENDANTS)) all[`pendant-${k}`] = p;
all['square-ring'] = T.SQUARE.ring; all['square-heart'] = T.SQUARE.heart;
for (const [k, p] of Object.entries(T.CURTAIN)) all[`c-${k}`] = p;
for (const [k, p] of Object.entries(T.WEAVE)) all[`w-${k}`] = p;
for (const [k, parts] of Object.entries(all)) {
  parts.forEach((p) => one(k, p));
  const said = parts.map((p) => p[2]).join(' '), baked = LINES[k] && LINES[k].t;
  if (said !== baked) { bad++; console.error('BAKED FROM OTHER WORDS', k, '\n ', said, '\n ', baked); }
}
console.log(`${n} Quran strings checked, ${Object.keys(all).length} fields, ${bad} wrong. Phrases that are not verses:`); for (const p of ph) console.log('  ', p);
process.exit(bad ? 1 : 0);
