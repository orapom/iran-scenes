// Two pieces of sculpture found in the Treasury, each in its own words to the gate's sculptor (gate-sculpt.js). The bronze pedestal of three lions walking round a socket for a rod about 6 cm thick: it stood near the northern wall of
// Hall 38, its paws let into the red floor (the 1957 report, p. 69, pl. 33, 1:2, looked at only: M for kind, size, place). The marble statue of a seated Greek woman, found broken in two in corridor 31, looted or given (p. 66: M for kind and
// place). Ours: every shape; that the woman rests her head on her hand, the way such mourning women of the time sit; what the lions' rod carried is not known, so it is left out.
import { Float32BufferAttribute, Mesh } from 'three';
import { ell, box, cap, cut, ridge } from './gate-head-carving.js';
import { sculpt } from './gate-sculpt.js';

const loft = (ax, st, o = {}) => ({ t: 'loft', ax, st, k: 0.012, rf: 0.9, ...o }), both = (f) => [-1, 1].forEach(f);
// one lion, walking along +x, paws at y 0, about 27 cm long
function lion() {
  const P = [loft(0, [[-0.085, 0.118, 0, 0.022, 0.018], [-0.07, 0.115, 0, 0.034, 0.028], [-0.02, 0.112, 0, 0.031, 0.026], [0.03, 0.116, 0, 0.038, 0.029], [0.065, 0.124, 0, 0.04, 0.026], [0.085, 0.13, 0, 0.03, 0.02]], { re: 0.01 })];
  P.push(ell([0.075, 0.15, 0], [0.042, 0.042, 0.032], 0.015), ell([0.105, 0.165, 0], [0.03, 0.028, 0.026], 0.01), box([0.132, 0.163, 0], [0.016, 0.011, 0.015], 0.008, 0.006), box([0.126, 0.139, 0], [0.013, 0.005, 0.011], 0.004, 0.004), cut(box([0.135, 0.15, 0], [0.014, 0.005, 0.011], 0.003, 0.002)));
  both((s) => { P.push(ell([0.092, 0.186, s * 0.021], [0.009, 0.011, 0.006], 0.004), ell([0.118, 0.172, s * 0.016], [0.004, 0.004, 0.004], 0.002)); });
  for (const [x, z, dx, hind] of [[0.062, 0.018, 0.022, 0], [0.05, -0.018, -0.024, 0], [-0.062, 0.018, -0.02, 1], [-0.056, -0.018, 0.026, 1]]) { P.push(cap([x, 0.1, z], [x + dx * 0.5 + (hind ? -0.004 : 0), 0.055, z], hind ? 0.021 : 0.016, 0.012, 0.01), cap([x + dx * 0.5 + (hind ? -0.008 : 0), 0.055, z], [x + dx, 0.012, z], 0.011, 0.009, 0.006), ell([x + dx + 0.009, 0.009, z], [0.018, 0.0095, 0.0125], 0.004)); }
  ridge(P, [[-0.085, 0.132, 0, 0.008], [-0.108, 0.115, 0, 0.007], [-0.112, 0.075, 0, 0.007], [-0.105, 0.05, 0, 0.007], [-0.102, 0.036, 0, 0.012]], 0.004); return P;
}
// the seated woman, looking along +x, on a low chair, one leg over the other, her cloak over the head
function woman() {
  const P = [box([0, 0.04, 0], [0.46, 0.04, 0.32], 0.01, 0), box([-0.1, 0.29, 0], [0.24, 0.21, 0.25], 0.02, 0.01), box([-0.08, 0.52, 0], [0.27, 0.03, 0.28], 0.025, 0.01)];
  P.push(loft(1, [[0.5, -0.12, 0, 0.18, 0.2], [0.62, -0.13, 0, 0.16, 0.19], [0.78, -0.1, 0, 0.125, 0.155], [0.95, -0.07, 0, 0.13, 0.185], [1.06, -0.05, 0, 0.1, 0.19], [1.14, -0.03, 0, 0.06, 0.08]], { k: 0.05, re: 0.04 }));
  both((s) => P.push(cap([-0.08, 0.62, s * 0.1], [0.27, 0.64 + (s > 0 ? 0.08 : 0), s * 0.07], 0.11, 0.085, 0.04))); P.push(cap([0.27, 0.72, 0.06], [0.38, 0.36, -0.08], 0.08, 0.055, 0.03), cap([0.27, 0.62, -0.07], [0.25, 0.14, -0.09], 0.078, 0.052, 0.03), ell([0.43, 0.29, -0.09], [0.085, 0.035, 0.036], 0.02), ell([0.31, 0.105, -0.09], [0.1, 0.035, 0.04], 0.02));
  P.push(loft(1, [[0.1, 0.08, 0, 0.2, 0.17], [0.4, 0.13, 0, 0.17, 0.16], [0.62, 0.12, 0, 0.17, 0.14]], { k: 0.05 }));   // the skirt's mass between the legs
  P.push(ell([0.035, 1.27, 0.01], [0.085, 0.115, 0.078], 0.02), ell([-0.02, 1.26, 0.01], [0.1, 0.14, 0.105], 0.025), ell([-0.07, 1.13, 0], [0.1, 0.14, 0.13], 0.05), box([0.118, 1.262, 0.012], [0.012, 0.024, 0.011], 0.01, 0.01));
  P.push(cap([-0.05, 1.02, 0.18], [0.16, 0.84, 0.13], 0.055, 0.045, 0.03), cap([0.16, 0.84, 0.13], [0.09, 1.16, 0.075], 0.042, 0.032, 0.015), ell([0.085, 1.19, 0.07], [0.035, 0.05, 0.03], 0.01), cap([-0.05, 1.02, -0.18], [-0.12, 0.76, -0.25], 0.055, 0.045, 0.03), cap([-0.12, 0.76, -0.25], [0.02, 0.58, -0.25], 0.042, 0.032, 0.02));
  for (let i = 0; i < 9; i++) { const z = -0.15 + i * 0.0375; ridge(P, [[0.27 - 0.6 * z * z, 0.6, z, 0.014], [0.31 - z * 0.12, 0.38, z * 1.05, 0.017], [0.27, 0.1, z * 1.1, 0.02]], 0.015); } for (let i = 0; i < 6; i++) ridge(P, [[0.06 - 0.02 * i, 1.04 - 0.055 * i, -0.13, 0.01], [0.075, 0.97 - 0.06 * i, 0, 0.013], [0.05 - 0.02 * i, 1.03 - 0.055 * i, 0.13, 0.01]], 0.015); return P;
}
const made = (geo, m, tone) => { const n = geo.attributes.position.count, s = new Float32Array(n * 2); for (let i = 0; i < n; i++) s[i * 2] = tone; geo.setAttribute('aS', new Float32BufferAttribute(s, 2)); return new Mesh(geo, m); };
// the pedestal: three lions round the socket, tails toward the next one's shoulder; y 0: the floor, the paws a little in it
export async function threeLions(m) {
  const P = [], R = 0.078; for (let k = 0; k < 3; k++) { const a = k * 2.0944, c = Math.cos(a), s = Math.sin(a), T = ([x, y, z]) => [x * c + (z + R) * s, y, -x * s + (z + R) * c]; for (const p of lion()) { const q = { ...p }; for (const w of ['a', 'b', 'c']) if (q[w]) q[w] = T(q[w]);
    if (q.t === 'loft') { const st = q.st; for (let i = 1; i < st.length; i++) { const u = st[i - 1], v = st[i]; P.push(cap(T([u[0], u[1], u[2]]), T([v[0], v[1], v[2]]), (u[3] + u[4]) / 2, (v[3] + v[4]) / 2, 0.012)); } continue; } if (q.t === 'box') q.m = [c, 0, -s, 0, 1, 0, s, 0, c]; if (q.t === 'ell') { const r = (q.r[0] + q.r[2]) / 2; q.r = [r, q.r[1], r]; } P.push(q); } }
  P.push({ t: 'cyl', c: [0, 0.112, 0], r: 0.043, h: 0.045, rr: 0.004, k: 0.01 }, cut({ t: 'cyl', c: [0, 0.13, 0], r: 0.031, h: 0.05, rr: 0.002, k: 0.001 })); return made(await sculpt({ prims: P, cell: 0.0045, bounds: [-0.22, -0.005, -0.22, 0.22, 0.21, 0.22], noise: 0 }), m, 0.4);
}
export async function seatedWoman(m) { return made(await sculpt({ prims: woman(), cell: 0.0135, bounds: [-0.5, -0.01, -0.35, 0.52, 1.42, 0.35], noise: 0 }), m, 0.5); }
export const meta = {
  id: 'persepolis-site/treasury-statues', name: { fa: 'پایهٔ سه شیر و زن نشستهٔ خزانه', en: 'The Treasury\'s three lions and its seated woman' }, kind: 'statue', place: 'persepolis-site', made: 'code',
  size: { w: 1, d: 0.7, h: 1.4 }, sources: ['places/persepolis-site/NOTES.md#the-treasury-room-by-room'], budget: { tris: 110000 },
};
export async function build() { const { Group, MeshStandardMaterial } = await import('three'), g = new Group(), a = await threeLions(new MeshStandardMaterial({ color: 0x6f5a34, metalness: 0.5, roughness: 0.5 })), b = await seatedWoman(new MeshStandardMaterial({ color: 0xe4ded0, roughness: 0.6 })); b.position.x = 1; g.add(a, b); return g; }
