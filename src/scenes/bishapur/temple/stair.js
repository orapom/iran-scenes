// The stair corridor (f266: it leaves the SE side at right angles, a little NE of the centre, towards the cruciform
// hall; f038, f111: a narrow stair open to the sky between coursed ashlar walls, vaulted at its foot where it passes
// under the outer skin; b081: the vault's dark mouth). From the corridor in the wall a level passage through the outer
// skin, then 13 steps of ~0.24 m up to the walk. Today the walls' tops end at the walk; the same in both states.
import { Vector3 } from 'three';
import { OUT, TER, CORR, STAIR, plan } from './plan.js';
import { frame, mix, tone, colourFor, standalone } from './geom.js';

export const meta = {
  id: 'bishapur/temple-stair', name: { fa: 'پلکان و راهروی ورودی معبد آناهیتا', en: 'Temple of Anahita: the stair corridor' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 1.15, d: 5.3, h: 3.4 },
  sources: ['f266', 'f038', 'f111', 'f040', 'f119', 'b081'],
  budget: { tris: 15000 },
};

const X0 = STAIR.x - STAIR.w / 2, X1 = STAIR.x + STAIR.w / 2, SP = CORR.spring, R = STAIR.w / 2;

function lay(B, P, r, ctx) {
  const G = ctx.ground || B, fresh = P.complete;
  const lit = (p) => (p.z < STAIR.vault ? 0.25 + 0.6 * Math.max(0, (p.z - CORR.b) / (STAIR.vault - CORR.b + 1.5)) : 1);
  const topF = frame([0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0]);
  const stepC = () => mix(tone(r, fresh), [0.8, 0.76, 0.68], 0.3);
  // the level passage through the outer skin, then the steps
  for (let z = CORR.b; z < STAIR.z0 - 0.02; ) { const L = Math.min(STAIR.z0 - z, 0.45 + r() * 0.3), c = stepC(), k = lit(new Vector3(0, 0, z));
    G.block(topF, X0 + 0.004, X1 - 0.004, z + 0.006, z + L - 0.006, 0.15, CORR.floor, c.map((v) => v * k), { rnd: r, rough: 0.05, chip: 0.2 }); z += L; }
  for (let i = 0; i < STAIR.n; i++) {
    const z = STAIR.z0 + i * STAIR.run, top = CORR.floor + (i + 1) * STAIR.rise, k = lit(new Vector3(0, 0, z + 0.15));
    // each step one or two stones, the nosing worn round (f038, f111)
    const cut = r() < 0.5 ? [X0, X1] : [X0, X0 + STAIR.w * (0.35 + r() * 0.3), X1];
    for (let j = 0; j < cut.length - 1; j++) {
      const c = stepC().map((v) => v * k);
      G.block(topF, cut[j] + 0.005, cut[j + 1] - 0.005, z + 0.004, z + STAIR.run + 0.12, top - CORR.floor + 0.1, top, c, { rnd: r, rough: fresh ? 0.05 : 0.25, chip: fresh ? 0.03 : 0.5, ch: fresh ? 0.012 : 0.04 });
    }
  }
  // at the top a landing of worn slabs over the trench's end and the walk's edge (the land's 0.8 m grid leaves a
  // sloped ditch there under it)
  // (pass 5) the trench's two walls carry broad flat-dressed tops 1.9 m wide out to the ground (f038, f111: the
  // left wall's top a wide pavement of big slabs), and the landing reaches 1.4 m past the top step: they cover the
  // land's 0.8 m grid where it falls into the cut, so no ditch shows round the slot
  const SHW = 1.9, top0 = TER + 0.08, edgeC = () => mix(stepC(), [0.6, 0.58, 0.5], fresh ? 0.1 : 0.4 + r() * 0.25);   // weathered grey, dusty (f038)
  for (let x = X0 - SHW; x < X1 + SHW - 0.05; ) { const W = Math.min(X1 + SHW - x, 0.55 + r() * 0.45), c = edgeC();
    G.block(topF, x + 0.006, x + W - 0.006, STAIR.z1 - 0.02, STAIR.z1 + 1.6 - r() * 0.1, 0.6, top0 - r() * 0.02, c, { rnd: r, rough: fresh ? 0.08 : 0.35, chip: fresh ? 0.05 : 0.4 }); x += W; }
  for (const [xa, xb] of [[X0 - SHW, X0], [X1, X1 + SHW]]) {
    for (let z = OUT - 0.05; z < STAIR.z1 - 0.03; ) {
      const L = Math.min(STAIR.z1 - 0.02 - z, 0.7 + r() * 0.8), cut = r() < 0.55 ? [xa, xb] : [xa, xa + (xb - xa) * (0.35 + r() * 0.3), xb];
      for (let j = 0; j < cut.length - 1; j++)
        G.block(topF, cut[j] + 0.006, cut[j + 1] - 0.006, z + 0.006, z + L - 0.006, 0.6, top0 - r() * 0.025, edgeC(), { rnd: r, rough: fresh ? 0.08 : 0.4, chip: fresh ? 0.05 : 0.45 });
      z += L;
    }
  }
  // the side walls: coursed like the temple's own, to the vault's springing under the vault, to the walk beyond
  const side = (sg) => {
    const F = sg < 0 ? frame([X0, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]) : frame([X1, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]);
    B.layFace(F, { rnd: r, depth: 1.1, ends: () => [CORR.b, STAIR.z1 + 0.3], top: (u) => (u < STAIR.vault ? SP : TER + 0.05), colour: colourFor({ top: () => TER, fresh }), fresh,
      shade: (p) => lit(p) });
  };
  side(-1); side(1);
  // the vault over the passage and the stair's foot (f038: a round-headed barrel)
  const NA = 10, ring = [];
  for (let t = CORR.b; t < STAIR.vault - 0.01; ) { const L = Math.min(STAIR.vault - t, 0.42 + r() * 0.2); ring.push([t, t + L]); t += L; }
  for (const [ta, tb] of ring) {
    const tc = mix(tone(r, fresh), [0.78, 0.74, 0.66], 0.3);
    for (let k = 0; k < NA; k++) {
      const a0 = (k / NA) * Math.PI, a1 = ((k + 1) / NA) * Math.PI;
      const Pt = (a, t) => new Vector3(STAIR.x + Math.cos(a) * R, SP + Math.sin(a) * R, t), N = (a) => new Vector3(-Math.cos(a), -Math.sin(a), 0);
      const cc = (a, t) => { const l = lit(Pt(a, t)) * (k % 2 ? 1 : 0.85); return [tc[0] * l, tc[1] * l, tc[2] * l]; };
      B.quad(Pt(a0, ta), Pt(a1, ta), Pt(a1, tb), Pt(a0, tb), cc(a0, ta), cc(a1, ta), cc(a1, tb), cc(a0, tb), N((a0 + a1) / 2), N(a0), N(a1), N(a1), N(a0));
    }
  }
  // the vault's cover: the masonry over it out to the trench's edges, its top at the walk (no underside: the vault is in it)
  { const c = mix(tone(r, fresh), [0.72, 0.68, 0.6], 0.35); B.box(X0 - 1.1, SP, OUT - 0.05, X1 + 1.1, TER - 0.02, STAIR.vault, c, 'pxnxpynz'); }
  // the vault's mouth: its crown reaches the walk, so the face over it is only the spandrels up to the walk's edge
  const z = STAIR.vault, NV = 9;
  const sp = mix(tone(r, fresh), [0.85, 0.8, 0.7], 0.2), zf = z + 0.002, N = new Vector3(0, 0, 1);
  const C = (x, y) => new Vector3(x, y, zf);
  for (let k = 0; k < NV; k++) {
    const a0 = (k / NV) * Math.PI, a1 = ((k + 1) / NV) * Math.PI, R2 = R;
    const p0 = C(STAIR.x + Math.cos(a0) * R2, SP + Math.sin(a0) * R2), p1 = C(STAIR.x + Math.cos(a1) * R2, SP + Math.sin(a1) * R2);
    const q0 = C(Math.min(X1 + 0.4, Math.max(X0 - 0.4, p0.x)), TER + 0.06), q1 = C(Math.min(X1 + 0.4, Math.max(X0 - 0.4, p1.x)), TER + 0.06);
    B.quad(p0, p1, q1, q0, sp, sp, sp, sp, N);
  }
  void OUT;
}

export const build = standalone(lay, plan, 4409);
export { lay };
