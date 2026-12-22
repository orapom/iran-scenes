// The low eight-sided pavilion at the memorial's car park: a stone wall with one green door, a wide shallow white roof
// of eight slopes with deep eaves, and a little lantern with its own cap. Inside: one bare room with a bench round it.
import { Kit } from './kit.js';
import { shared } from './shared.js';

export const meta = {
  id: 'pishkuh/pavilion', name: { fa: 'کلاه‌فرنگی هشت‌ضلعی', en: 'Eight-sided pavilion' }, kind: 'building', place: 'pishkuh', made: 'code',
  size: { w: 12.6, d: 12.6, h: 5.6 }, sources: ['places/pishkuh/NOTES.md#pavilion'], budget: { tris: 1200 },
};
export function build(ctx) {
  const { M } = shared(ctx), K = new Kit(), N = 8, R = 4.9, q = (r, k, y) => { const a = (k + 0.5) / N * 6.28319; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  K.cyl('concrete', 0, -1.2, 0, 5.6, 5.6, 1.32, 8, { rot: Math.PI / 8, smooth: false });
  for (let k = 0; k < N; k++) {
    const A = q(R, k, 0.1), B = q(R, k + 1, 0.1), door = k === 5, mix = (t, y) => [A[0] + (B[0] - A[0]) * t, y, A[2] + (B[2] - A[2]) * t], In = (p) => [p[0] * 0.94, p[1], p[2] * 0.94];
    const pan = (t0, t1, y0, y1, m) => { K.face(m, [mix(t0, y0), mix(t1, y0), mix(t1, y1), mix(t0, y1)]); K.face('plaster', [In(mix(t1, y0)), In(mix(t0, y0)), In(mix(t0, y1)), In(mix(t1, y1))]); };
    if (door) { pan(0, 0.34, 0.1, 2.6, 'rubble'); pan(0.66, 1, 0.1, 2.6, 'rubble'); pan(0.34, 0.66, 2.15, 2.6, 'rubble'); for (const t of [0.34, 0.66]) K.box('teal', ...mix(t, 0.1), 0.12, 2.05, 0.35, 0); }
    else if (k % 2) { pan(0, 0.3, 0.1, 2.6, 'rubble'); pan(0.7, 1, 0.1, 2.6, 'rubble'); pan(0.3, 0.7, 0.1, 1.1, 'rubble'); pan(0.3, 0.7, 2.1, 2.6, 'rubble'); K.face('glass', [mix(0.3, 1.1), mix(0.7, 1.1), mix(0.7, 2.1), mix(0.3, 2.1)]); }
    else pan(0, 1, 0.1, 2.6, 'rubble');
    if (!door) { const a = In(mix(0.04, 0.1)), b = In(mix(0.96, 0.1)), s = 0.88; K.face('wood', [[a[0], 0.55, a[2]], [b[0], 0.55, b[2]], [b[0] * s, 0.55, b[2] * s], [a[0] * s, 0.55, a[2] * s]].reverse()); K.face('concrete', [[b[0] * s, 0.1, b[2] * s], [a[0] * s, 0.1, a[2] * s], [a[0] * s, 0.55, a[2] * s], [b[0] * s, 0.55, b[2] * s]]); }
    K.face('roofPale', [q(6.8, k, 2.5), q(6.8, k + 1, 2.5), q(1.15, k + 1, 4.1), q(1.15, k, 4.1)]); K.face('roofPale', [q(6.8, k, 2.3), q(6.8, k + 1, 2.3), q(6.8, k + 1, 2.5), q(6.8, k, 2.5)]);
    K.face('plaster', [q(6.8, k + 1, 2.3), q(6.8, k, 2.3), q(4.6, k, 2.6), q(4.6, k + 1, 2.6)]); K.face('plaster', [q(4.7, k + 1, 2.6), q(4.7, k, 2.6), [0, 3.4, 0]]);
    K.face('glass', [q(1.0, k, 4.0), q(1.0, k + 1, 4.0), q(1.0, k + 1, 4.6), q(1.0, k, 4.6)]); K.bar('roofPale', q(1.02, k, 4.0), q(1.02, k, 4.6), 0.07, 4);
    K.face('roofPale', [q(1.7, k, 4.6), q(1.7, k + 1, 4.6), [0, 5.3, 0]]); K.face('roofPale', [q(1.7, k + 1, 4.58), q(1.7, k, 4.58), [0, 4.62, 0]]);
  }
  return K.group(M);
}
