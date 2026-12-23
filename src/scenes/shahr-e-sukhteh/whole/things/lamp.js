// A lamp: a shallow bowl of alabaster, 11 cm wide, with fat or oil and a wick of plant fibre at its rim. Alabaster and calcite lamps lay in the
// catacomb graves (report 2, table 1: graves 402 and others); their exact shape is not drawn there, so this one follows the site's small stone bowls (ours).
import { Mesh, MeshLambertMaterial } from 'three';
import { Stuff, lin } from '../mesh.js';
export const meta = { id: 'shahr-e-sukhteh/lamp', name: { fa: 'پیه‌سوز سنگی', en: 'Stone lamp' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.11, d: 0.11, h: 0.05 }, sources: ['places/shahr-e-sukhteh/NOTES.md#light-and-fire'], budget: { tris: 160 } };
const ALABASTER = lin([226, 214, 190]), OIL = lin([92, 66, 34]), WICK = lin([40, 32, 26]);
export function lamp(S, x, y, z, k = 1, l = 1) { S.lathe(x, y, z, [[0.03, 0], [0.034, 0.006], [0.05, 0.03], [0.056, 0.045], [0.052, 0.047], [0.044, 0.034, OIL], [0.002, 0.033, OIL]].map(([r, h, c]) => [r * k, h * k, c]), ALABASTER, l, { sides: 12, tile: 0.25 }); S.pole([x + 0.012 * k, y + 0.034 * k, z], [x + 0.048 * k, y + 0.056 * k, z], 0.004 * k, WICK, l, { sides: 5, cap: 2 }); }
export function build() { const S = new Stuff(); lamp(S, 0, 0, 0); return new Mesh(S.geometry(), new MeshLambertMaterial({ vertexColors: true })); }
