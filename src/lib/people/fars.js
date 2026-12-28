// Dress of Fars: the people of a bazaar town and its tribes about 1919 to 1927, and older tribespeople today (README, "Dress of Fars").
// After photographs of Kazerun's bazaar square (about 1918), a peasant family there (about 1890), Norden's plates of 1926-27, Rice 1923, colour
// photographs of the 1950s for cloth, and a wearer's description of the parts. Types, never likenesses. No two-eared hat before 1941.
import { Vector3 } from 'three';
import { SLOT, loft, sm, lerp } from './mesh.js';
import { skinAt, faceOf } from './head.js';
import { sheet } from './cloth.js';
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), Y = V(0, 1, 0), Z = V(0, 0, 1);
// a felt hat standing on the head: h its height over the brow, flare how much wider above, soft how round its top's edge; ears: two flaps that stand free
export function feltHat(F, { h = 0.11, flare = 0, soft = 0.5, ears = false, slot = SLOT.ACC } = {}) {
  const { g, b, sk, Q, k, headSw } = F, S = faceOf(b.sex, b.age, 0), n = Q.close ? 14 : Q.fingers ? 10 : Q.tiny ? 3 : 6, N = Q.close ? 54 : Q.fingers ? 30 : Q.tiny ? 7 : 12, on = (p) => p.multiplyScalar(k).applyQuaternion(sk.qH).add(sk.head);
  const put = (f, th) => { const e = skinAt(0.052, th, S), l = Math.hypot(e.x, e.z) + 0.009, a = Math.min(1, f / (1 - 0.34 * soft)), t = f <= 1 - 0.34 * soft ? 0 : (f - 1 + 0.34 * soft) / (0.34 * soft), q = 1.5708 * t, r = l * (1 + flare * a) * (t ? lerp(1, 0.06, t < 1 ? 1 - Math.cos(q) ** 0.8 : 1) : 1); return V(e.x / (l - 0.009) * r, 0.046 - 0.026 * (1 - Math.cos(th)) / 2 * (1 - f) + h * ((1 - 0.4 * soft) * a + 0.4 * soft * Math.sin(q)), e.z / (l - 0.009) * r - 0.006 * f); };
  loft(g, Array.from({ length: n + 1 }, (_, i) => ({ c: V(0, i, 0), t: Y, v: Z, f: i / n, r: () => 0.01 })), N, { slot, sw: headSw(), closeEnd: true, ao: (i) => 0.84 + 0.16 * sm(0, 0.15, i.ring.f ?? 1), deform: (P, i) => on(i.k > n ? V(0, 0.046 + h * 1.0, -0.006) : put(i.ring.f, i.th)) });
  if (ears && !Q.tiny) for (const s of [1, -1]) { const K = Q.fingers ? 10 : 4, J = Q.fingers ? 8 : 3; sheet(g, K + 1, J, (i, j) => { const v = i / K, u = (s > 0 ? j : J - j) / J - 0.5, wide = 0.95 * Math.sqrt(Math.max(0.02, 1 - v ** 2.4)), th = s * (1.5708 + u * wide), e = skinAt(0.052, th, S), l = Math.hypot(e.x, e.z) + 0.012 + 0.034 * v ** 1.4; return { p: on(V(Math.sin(th) * l, 0.045 + 0.105 * v, Math.cos(th) * l)), uv: [th, v * 0.12, 0.1], ao: 0.85 + 0.15 * v }; }, { slot, sw: () => headSw(), hem: 0.004, lean: true }); }
}
// a townswoman's white face veil: from the brow over the chador, straight down before the face to the knees, a drawn-thread lattice at the eyes
export function ruband(F, slot = SLOT.ACC) {
  const { g, sk, Q, k, headSw } = F; if (Q.tiny) return; const n = Q.fingers ? 16 : 6, J = Q.close ? 26 : Q.fingers ? 16 : 4, yB = sk.head.y - 0.78, on = (p) => p.multiplyScalar(k).applyQuaternion(sk.qH).add(sk.head);
  sheet(g, n + 1, J, (i, j) => { const v = i / n, u = j / J - 0.5, a = Math.min(1, v / 0.22), p = on(V(u * 0.23, 0.07 - 0.175 * a, 0.112 - 0.05 * (2 * u) ** 2 + 0.046 * sm(0, 0.6, a))); if (v > 0.22) { const t = (v - 0.22) / 0.78; p.y = lerp(p.y, yB, t); const f = Math.sin(u * 25 + 0.8 * Math.sin(t * 3)) + 0.5 * Math.sin(u * 47 + 1.3); p.x += u * 0.2 * t + 0.006 * Math.cos(u * 25) * t; p.z += 0.07 * sm(0, 0.35, t) - 0.1 * (2 * u) ** 2 * sm(0, 0.5, t) + 0.013 * f * sm(0.02, 0.6, t); } return { p, uv: [u * 0.4, v * 0.8, 0.1], ao: v > 0.07 && v < 0.15 && Math.abs(u) < 0.36 ? 0.62 : 0.9 + 0.08 * Math.sin(u * 25 + 0.8 * Math.sin(v * 3)) * sm(0.2, 0.7, v) }; }, { slot, sw: () => headSw(), hem: 0.003, lean: !Q.ear });
}
const men = { man: 0.72, oldman: 0.28 };
export const FARS_OUTFITS = {
  farsMan: { bodies: men, hem: 0.76, parts: ['tunic', 'sash', 'trousers', 'roundHat'] },                 // robe to mid-calf, broad sash, narrow dark trousers, low round felt cap: most of the crowd on the square
  farsTownsman: { bodies: { man: 0.5, oldman: 0.5 }, hem: 0.86, parts: ['tunic', 'sash', 'trousers', 'aba', 'roundHat'] },   // a man of means or a shopkeeper: the cloak over it
  farsTurban: { bodies: { man: 0.35, oldman: 0.65 }, hem: 0.86, parts: ['tunic', 'sash', 'trousers', 'aba', 'turban'] },
  farsRuband: { bodies: { woman: 0.8, oldwoman: 0.2 }, hold: true, parts: ['chador', 'ruband'] },          // a townswoman: black chador, white face veil (Rice's plates of Shiraz)
  farsSoldier: { bodies: { man: 1 }, hem: 0.3, parts: ['tunic', 'belt', 'trousers', 'roundHat'] },        // pale round cap without a peak, khaki tunic (Bushehr, February 1925)
  farsWorker: { bodies: men, hem: 0.52, parts: ['tunic', 'sash', 'looseTrousers', 'cap'] },              // at work: a short tunic, loose trousers, a felt skullcap
  farsKhan: { bodies: { man: 1 }, hem: 0.88, parts: ['tunic', 'aba', 'trousers', 'tallHat'] },          // Kashkuli khans in Norden's plate: flat-topped black hat, thin black cloak
  farsPeasant: { bodies: { oldman: 0.6, man: 0.4 }, hem: 0.56, bearded: true, parts: ['tunic', 'looseTrousers', 'cape', 'tallHat'] },   // the old man with the buffaloes
  farsDriver: { bodies: { man: 1 }, hem: 0.5, parts: ['tunic', 'belt', 'looseTrousers', 'turban'] },     // camel and mule drivers in yellow-brown wool
  farsBoy: { bodies: { boy: 1 }, hem: 0.72, parts: ['tunic', 'trousers', 'cap'] },                      // a small robe and a felt cap, like the men's
  farsTribeswoman: { bodies: { woman: 0.8, oldwoman: 0.2 }, parts: ['longTunic', 'scarf'] },            // tunic over full skirts, head cloth, face uncovered
  farsVillageWoman: { bodies: { woman: 0.7, oldwoman: 0.3 }, hold: true, parts: ['chadorPattern'] },    // a checked home-woven chador
  farsGirl: { bodies: { girl: 1 }, parts: ['longTunic', 'scarf'] },
  qashqaiElder: { bodies: { oldman: 1 }, parts: ['jacket', 'trousers', 'earHat'] },                      // today: a suit jacket, and the two-eared hat
  qashqaiWoman: { bodies: { oldwoman: 0.7, woman: 0.3 }, parts: ['longTunic', 'scarf'] },
};
const DARK = ['#1e1b19', '#2a221c', '#1c1a19', '#181716', '#b9aa8f', '#c3b59a', '#a89a82', '#8c7a60'], WHITEISH = ['#dad0ba', '#cfc4aa', '#e4ddcb', '#675851', '#8a7a62'], CLOTH = ['#d9d1bd', '#cfc6b2', '#c2b59b'], ROBES = ['#20232b', '#2b2f3a', '#4a3728', '#5b4a3a', '#3f4a57', '#6b5a45', '#414a58', '#57452f', '#7a6a52'];
export const farsColors = {
  farsMan: { top: ROBES, bottom: ['#1b1a1c', '#24211f', '#23283a'], acc: DARK, acc2: WHITEISH, shoe: CLOTH },
  farsTownsman: { top: ['#d9cfb8', '#b9ac92', '#6b6252', '#4a5266', '#7a6248'], bottom: ['#1b1a1c', '#d8d0bf'], acc: ['#17161a', '#3b2f24', '#54432f', '#2b2620'], acc2: WHITEISH, shoe: CLOTH },
  farsTurban: { top: ['#d9cfb8', '#a99b80', '#4b4a45', '#5a5f6a'], bottom: ['#d8d0bf', '#2a2826'], acc: ['#2b2620', '#4a3b2a', '#6a5538'], acc2: ['#e6e0d0', '#d8d0bb', '#3f5a48', '#22242a'], shoe: CLOTH },
  farsRuband: { top: ['#17171a', '#1b1a1d', '#1d1f2a'], acc: ['#cbc4b2', '#bfb7a5'], shoe: ['#6b5138', '#2a2420'] },
  farsSoldier: { top: ['#9c8b63', '#a3936c'], bottom: ['#8f7f5a', '#9c8b63'], acc: ['#b5a57f'], acc2: ['#5a4030'], shoe: ['#4a3626'] },
  farsWorker: { top: ['#4c5a6a', '#6a7683', '#cdbf9f', '#a8946f', '#d9d2c0'], bottom: ['#23283a', '#1f1d1c', '#3a4a66'], acc2: ['#5b4632', '#3a2f26', '#cfc2a4'], shoe: [...CLOTH, '#5a4636'] },
  farsKhan: { top: ['#d9cfb8', '#e4dccb'], bottom: ['#1b1a1c'], acc: ['#17161a', '#141313'], shoe: CLOTH },
  farsPeasant: { top: ['#4c5a6a', '#cdbf9f', '#8d8068'], bottom: ['#24211f', '#2a2f40'], acc: ['#3a3028', '#4a3b2c'], acc2: ['#5a4636'], shoe: ['#6b5138', '#c2b59b'] },
  farsDriver: { top: ['#9a7436', '#8a6a3a', '#a5824a'], bottom: ['#2a2623', '#3a332a'], acc2: ['#8e3b2f', '#7a4a34', '#5b4632'], shoe: ['#b79f78', '#c2b59b'] },
  farsBoy: { top: ['#cfc6b0', '#8a97a4', '#4a5a72', '#b9a888'], bottom: ['#d8d0bf', '#c2b59b', '#3a3f4c'], acc2: ['#3a2f26', '#d07c8c', '#2a2a30'], shoe: ['#a9805c'] },
  farsTribeswoman: { top: ['#8a4a2c', '#875721', '#b47a28', '#6e2a20', '#5b5a30', '#7a3f3a'], acc: ['#3a2414', '#1a1718', '#d8cbb0'], acc2: ['#6e2a20', '#3a2414'], bottom: ['#6e2a20'], shoe: CLOTH },
  farsVillageWoman: { top: ['#d8cfba'], pattern: ['#e4decf', '#ddd3bd', '#cfc3aa'], motif: ['#35507d', '#1d1a1a', '#8e2d2b'], shoe: ['#6b5138'] },
  farsGirl: { top: ['#8a4a2c', '#a5622c', '#6b4a5a', '#5b5a30'], acc: ['#3a2414', '#5a2a24'], acc2: ['#3a2414'], bottom: ['#6e2a20'], shoe: ['#a9805c'] },
  qashqaiElder: { top: ['#e2ddd0', '#cfd5db'], acc: ['#7a6456', '#5d5a55', '#4a4640'], bottom: ['#2a2826', '#35332f'], acc2: ['#cdb796'], shoe: ['#1a1817'] },
  qashqaiWoman: { top: ['#6e5a5e', '#5a3a4a', '#3f4f5e', '#6b3a32'], acc: ['#26314f', '#1d1c20', '#4a2430'], acc2: ['#3b2a24'], bottom: ['#3b2a24'], shoe: ['#1a1817'] },
};
const SKIN = ['#d6a786', '#cc9a78', '#c08b69', '#b27f5f', '#a9765a', '#96664b'];
export const farsPalette = (common) => ({ ...common, skin: SKIN, mix: { farsMan: 0.36, farsWorker: 0.13, farsTownsman: 0.09, farsTurban: 0.05, farsPeasant: 0.04, farsDriver: 0.03, chador: 0.15, farsVillageWoman: 0.05, farsTribeswoman: 0.04, farsBoy: 0.05, farsGirl: 0.01 }, poses: { walk: 0.5, stand: 0.3, talk: 0.12, sitCross: 0.08 }, groups: { family: 0.04, pair: 0.18, knot: 0.18 } });
