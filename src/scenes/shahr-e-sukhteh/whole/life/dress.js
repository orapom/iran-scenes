// What the people of the city wear, as far as the site tells (NOTES.md, "Dress"): the small bronze woman with a vessel on her head wears a plain, close dress
// that ends just below the knee and her hair gathered behind with a ribbon (nomination file p. 106); cloth in the graves is of wool and plant fibre, some
// of it with fringes. Colours are those of undyed wool and hair with a few in ochre red (ours). Men are not shown clothed anywhere: the short wrap, the long
// shirt and the shoulder cloth are inferred. Barefoot or in sandals (ours). The garments are the people library's ancient pieces, put together here as outfits
// of our own (shs...): shins are skin, hems have the cloth's own colour but where the cloth is fringed.
import { Group, Mesh, MeshLambertMaterial } from 'three';
import { OUTFITS } from '../../../../lib/people/outfits.js';
import { SLOT } from '../../../../lib/people/mesh.js';
import { BODIES } from '../../../../lib/people/body.js';
import { geometryFor } from '../../../../lib/people/crowd.js';
export const meta = { id: 'shahr-e-sukhteh/dress', name: { fa: 'جامه‌ها', en: 'Dress' }, kind: 'person', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.6, d: 0.5, h: 1.75 }, sources: ['places/shahr-e-sukhteh/NOTES.md#dress'], budget: { tris: 9000 } };
Object.assign(OUTFITS, {
  shsDress: { bodies: { woman: 0.8, oldwoman: 0.2 }, parts: ['gown', 'shorts', 'coiffure', 'sandals'] },          // the bronze woman's dress, to below the knee
  shsDrape: { bodies: { woman: 1 }, parts: ['gown', 'shorts', 'rida', 'coiffure', 'sandals'] },                      // the same with a fringed cloth over one shoulder
  shsWrap: { bodies: { man: 1 }, parts: ['kilt', 'shorts', 'sash', 'sandals'] },                                                       // a workman's wrap
  shsLoin: { bodies: { man: 1 }, parts: ['kilt', 'shorts', 'sandals'] },                                                       // the same wound close round the thighs, for squatting and bending
  shsCloak: { bodies: { man: 0.7, oldman: 0.3 }, parts: ['izar', 'rida', 'ridaBoth', 'beard', 'sandals'] },                            // a long wrap and a shoulder cloth
});
// (skins a little fuller than meant: with skinTone 'softened' the library takes a quarter of their colour out)
const SKIN = ['#bd8856', '#af7748', '#a06b46', '#93623f', '#b7804d'], WOOL = ['#d9ccb2', '#c8b694', '#b59f7c', '#8f765a', '#6e5743', '#e0d6c0'], RED = ['#9c5a3e', '#8a4a36'], BELT = ['#5a4030', '#6e4536', '#3d3026', '#a8926e'];
const cloth = (L) => ({ top: L, bottom: L, acc: L, acc2: BELT, shoe: SKIN });
export const DRESS = { skin: SKIN, skinTone: 'softened', hair: ['#15110e', '#1c1511', '#241a13'], grey: ['#6f6a66', '#a9a49d'], mix: { gown: 0.2, shsDress: 0.3, gownMan: 0.2, shsWrap: 0.3 }, poses: { stand: 1 }, groups: {},
  colors: { gown: cloth([...WOOL, ...RED]), gownMan: cloth(WOOL), kilt: cloth(WOOL), shsWrap: cloth(WOOL), shsLoin: cloth(WOOL), shsCloak: cloth(WOOL), shsDress: cloth([...WOOL, ...RED]), shsDrape: cloth([...WOOL, ...RED]), kiltBoy: cloth(WOOL), gownGirl: cloth([...WOOL, ...RED]) } };
// one colour for the cloth, the belt of a dress and the hem of a person; one in four has a fringe of another wool
let n = 0; export const robe = (of) => { const L = DRESS.colors[of].top, k = (n = (n * 7 + 3) % 101), c = L[k % L.length], fringe = k % 4 === 1 || of === 'shsDrape' ? WOOL[(k * 3 + 4) % WOOL.length] : c; return { top: c, bottom: c, acc: fringe }; };
// The library's pieces altered to our cut, in place, once for each shape (also those the crowd makes later: see index.js): the gown of the bronze woman's dress ends below the knee,
// the wrap of a squatting man is left out where it would lie across his spread knees as one roll (his short under-wrap covers him). key: body|outfit|pose|variant or lod|...
export function tailor(g, key) {
  if (g.userData.cut || !/\|shs(Dress|Drape|Loin)\|/.test(key)) return; g.userData.cut = true; if (/\|dot(\||$)/.test(key)) return; const [body, outfit] = key.split('|'), S = g.attributes.aSlot.array, P = g.attributes.position;
  if (outfit === 'shsLoin') { if (!g.userData.seated && !/Pick/.test(key)) return; const I = g.index.array, K = []; for (let i = 0; i < I.length; i += 3) if (!(S[I[i] * 2] === SLOT.TOP && S[I[i + 1] * 2] === SLOT.TOP && S[I[i + 2] * 2] === SLOT.TOP)) K.push(I[i], I[i + 1], I[i + 2]); g.setIndex(K); return; }
  if (/Pick|Sit|sit|kneel/.test(key)) return; const b = BODIES[body], hip = b.ankleH + 0.985 * (b.thigh + b.shin) - 0.06, hem = b.ankleH + b.shin * 0.86; for (let i = 0; i < P.count; i++) { const s = S[i * 2], y = P.getY(i); if ((s === SLOT.TOP || s === SLOT.ACC) && y < hip) P.setY(i, hip - (hip - y) * (hip - hem) / (hip - 0.03)); } P.needsUpdate = true;
}
export function build() { const g = new Group(), m = new MeshLambertMaterial({ color: '#c8b694' }); [['woman', 'shsDress'], ['woman', 'shsDrape'], ['man', 'shsWrap'], ['man', 'shsCloak']].forEach(([b, o], i) => { const s = geometryFor(b, o, 'stand', 'near', 0); tailor(s, `${b}|${o}|stand|near`); const q = new Mesh(s, m); q.position.x = i * 0.9; g.add(q); }); return g; }
