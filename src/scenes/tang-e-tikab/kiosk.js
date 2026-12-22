// The kiosk by the gate with a red pyramid roof.
import { Group } from 'three';
import { Kit, plain, groundY } from './kit.js';
import { KIOSK } from './site.js';
export const meta = {
  id: 'tang-e-tikab/kiosk', name: { fa: 'کیوسک کنار سردر', en: 'Kiosk by the gate' }, kind: 'building', place: 'tang-e-tikab', made: 'code',
  size: { w: 6.1, d: 6.1, h: 4.5 }, sources: ['places/tang-e-tikab/NOTES.md#plan', 'places/tang-e-tikab/NOTES.md#gate-and-tunnel'], budget: { tris: 400 },
};
export function build(ctx) {
  const k = new Kit(); k.at(KIOSK.x, groundY(KIOSK.x, KIOSK.z), KIOSK.z, 0.45); k.of(2).color('#cfc4a8').box(0, 0.05, 0, 4.2, 0.3, 4.2); k.color('#d9cfb6'); k.box(0, 1.45, -1.5, 3.2, 2.6, 0.12); k.box(-1.55, 1.45, 0, 0.12, 2.6, 3.1); k.box(1.55, 0.7, 0, 0.12, 1.1, 3.1); k.box(0, 0.7, 1.5, 3.2, 1.1, 0.12);
  k.of(0).color('#8d9396'); for (const [x, z] of [[-1.55, 1.5], [1.55, 1.5], [1.55, -1.5]]) k.tube([[x, 0.1, z, 0.05], [x, 2.75, z, 0.05]], 7); k.color('#e8e2d2').box(0, 1.28, 1.6, 3.4, 0.06, 0.4);
  k.of(0).color('#b0432f'); const h = 2.7, e = 2.3, A = [[-e, h, -e], [e, h, -e], [e, h, e], [-e, h, e]], T = [0, h + 1.75, 0]; for (let i = 0; i < 4; i++) { const a = A[i], b = A[(i + 1) % 4], m = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2], n = [m[0], e * 1.3, m[2]], l = Math.hypot(...n); k.tri(a, b, T, n.map((q) => q / l)); k.tri(a, b, T, n.map((q) => -q / l)); k.quad([a[0], h - 0.14, a[2]], [b[0], h - 0.14, b[2]], b, a); k.quad([b[0], h - 0.14, b[2]], [a[0], h - 0.14, a[2]], a, b); }
  const g = new Group(); g.add(k.mesh(plain(ctx), 'kiosk')); return g;
}
