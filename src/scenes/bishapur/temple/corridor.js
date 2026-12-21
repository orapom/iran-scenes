// The corridor inside the double wall, all round the court (f266: the plan's white ring between the two skins; b081:
// a passage ~1 m wide between ashlar walls under a semicircular barrel vault, dark between the openings, bright at
// each). Floor on the doors' sill line, paved; walls coursed to the vault's springing; where the runs meet at the
// corners the NE/SW vaults end in a half-round tympanum against the SE/NW vaults, which run through. The four court
// doors and the stair's door open into it. The same in both states (only the stone fresher when complete).
import { Vector3 } from 'three';
import { CORR, DOOR, STAIR, plan, corrLight } from './plan.js';
import { frame, mix, tone, standalone } from './geom.js';

export const meta = {
  id: 'bishapur/temple-corridor', name: { fa: 'دالان درون دیوار معبد آناهیتا', en: 'Temple of Anahita: the corridor in the wall' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 18.2, d: 18.2, h: 3.4 },
  sources: ['f266', 'b081', 'places/bishapur/NOTES.md#temple-corridor'],
  budget: { tris: 45000 },
};

const { a: A, b: Bw, mid: M, spring: SP, r: R } = CORR;

function lay(B, P, r, ctx) {
  const G = ctx.ground || B, fresh = P.complete;
  const dark = (p) => corrLight(p);
  const runs = [
    { i: frame([A, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]), o: frame([Bw, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), door: 0 },
    { i: frame([-A, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), o: frame([-Bw, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]), door: 0 },
    { i: frame([0, 0, A], [1, 0, 0], [0, 1, 0], [0, 0, 1]), o: frame([0, 0, Bw], [1, 0, 0], [0, 1, 0], [0, 0, -1]), door: 0, stair: true },
    { i: frame([0, 0, -A], [1, 0, 0], [0, 1, 0], [0, 0, -1]), o: frame([0, 0, -Bw], [1, 0, 0], [0, 1, 0], [0, 0, 1]), door: 0 },
  ];
  const col = (u, y0, k, rr) => mix(tone(rr, fresh), [0.8, 0.76, 0.68], 0.25);
  for (const run of runs) {
    const doorHole = (u, y0) => Math.abs(u) < DOOR.w / 2 + 0.01 && y0 < DOOR.y + DOOR.h - 0.02;
    B.layFace(run.i, { rnd: r, ends: () => [-A, A], top: () => SP, maxY: SP, hole: doorHole, colour: col, shade: dark, depth: 0.3, sides: false, rough: 0.12, fresh });
    const stairHole = run.stair ? (u, y0) => Math.abs(u - STAIR.x) < STAIR.w / 2 + 0.01 : null;
    B.layFace(run.o, { rnd: r, ends: () => [-Bw, Bw], top: () => SP, maxY: SP, hole: stairHole, colour: col, shade: dark, depth: 0.3, sides: false, rough: 0.12, fresh });
    // the dark backs seen through the joints, open where a door or the stair's passage goes through
    for (const [F, L, gap] of [[run.i, A, [-DOOR.w / 2 - 0.03, DOOR.w / 2 + 0.03]], [run.o, Bw, run.stair ? [STAIR.x - STAIR.w / 2 - 0.03, STAIR.x + STAIR.w / 2 + 0.03] : null]]) {
      const face = F.N.x > 0 ? 'px' : F.N.x < 0 ? 'nx' : F.N.z > 0 ? 'pz' : 'nz', c = [0.05, 0.045, 0.04];
      for (const [u0, u1] of gap ? [[-L, gap[0]], [gap[1], L]] : [[-L, L]]) {
        const p0 = F.O.clone().addScaledVector(F.U, u0).addScaledVector(F.N, -0.3), p1 = F.O.clone().addScaledVector(F.U, u1).addScaledVector(F.N, -0.3);
        const lo = p0.clone().min(p1), hi = p0.clone().max(p1);
        B.box(lo.x, 0, lo.z, Math.max(hi.x, lo.x + 0.001), SP, Math.max(hi.z, lo.z + 0.001), c, face);
      }
    }
  }
  // the floor: one slab across the passage at a time, 0.5-1.0 m long, worn
  const topF = frame([0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0]);
  const flC = (p) => { const c = mix(tone(r, fresh), [0.82, 0.78, 0.7], 0.4), k = dark(p); return [c[0] * k, c[1] * k, c[2] * k]; };
  const slabs = (x0, x1, z0, z1, alongZ) => {
    for (let t = alongZ ? z0 : x0, end = alongZ ? z1 : x1; t < end - 0.05; ) {
      const L = Math.min(end - t, 0.5 + r() * 0.5), g = 0.006 + r() * 0.01;
      const c = flC(new Vector3(alongZ ? (x0 + x1) / 2 : t + L / 2, 0.3, alongZ ? t + L / 2 : (z0 + z1) / 2));
      if (alongZ) G.block(topF, x0 + 0.004, x1 - 0.004, t + g, t + L - g, 0.15, CORR.floor + (r() - 0.5) * 0.01, c, { rnd: r, rough: 0.05, chip: 0.2 });
      else G.block(topF, t + g, t + L - g, z0 + 0.004, z1 - 0.004, 0.15, CORR.floor + (r() - 0.5) * 0.01, c, { rnd: r, rough: 0.05, chip: 0.2 });
      t += L;
    }
  };
  slabs(A, Bw, -Bw, Bw, true); slabs(-Bw, -A, -Bw, Bw, true); slabs(-A, A, A, Bw, false); slabs(-A, A, -Bw, -A, false);
  const und = [0.05, 0.045, 0.04], y0 = CORR.floor - 0.16, y1 = CORR.floor - 0.03;   // under the slabs, so the joints read dark
  G.box(A, y0, -Bw, Bw, y1, Bw, und, 'py'); G.box(-Bw, y0, -Bw, -A, y1, Bw, und, 'py'); G.box(-A, y0, A, A, y1, Bw, und, 'py'); G.box(-A, y0, -Bw, A, y1, -A, und, 'py');
  // the vaults: rings of voussoirs ~0.5 m long, five stones to the half-round, each its own tone in the passage's dark
  const NA = 10;
  const vault = (alongZ, sgn, t0, t1) => {
    const ring = [];
    for (let t = t0; t < t1 - 0.01; ) { const L = Math.min(t1 - t, 0.42 + r() * 0.2); ring.push([t, t + L]); t += L; }
    for (const [ta, tb] of ring) {
      const stones = [0, 2, 4, 6, 8, 10], tones = stones.map(() => mix(tone(r, fresh), [0.78, 0.74, 0.66], 0.3));
      for (let k = 0; k < NA; k++) {
        const a0 = (k / NA) * Math.PI, a1 = ((k + 1) / NA) * Math.PI;
        const P = (a, t) => { const c = sgn * M + Math.cos(a) * R * (alongZ ? 1 : 1), y = SP + Math.sin(a) * R; return alongZ ? new Vector3(sgn * M + Math.cos(a) * R, y, t) : new Vector3(t, y, sgn * M + Math.cos(a) * R + 0 * c); };
        const N = (a) => (alongZ ? new Vector3(-Math.cos(a), -Math.sin(a), 0) : new Vector3(0, -Math.sin(a), -Math.cos(a)));
        const tc = tones[Math.floor(k / 2)], jt = (k % 2 === 0) ? 0.82 : 1;
        const cc = (a, t) => { const p = P(a, t), l = dark(p) * (0.94 + r() * 0.08) * 0.85; return [tc[0] * l * jt, tc[1] * l * jt, tc[2] * l * jt]; };
        const p00 = P(a0, ta), p10 = P(a1, ta), p11 = P(a1, tb), p01 = P(a0, tb);
        const nm = N((a0 + a1) / 2);
        B.quad(p00, p10, p11, p01, cc(a0, ta), cc(a1, ta), cc(a1, tb), cc(a0, tb), nm, N(a0), N(a1), N(a1), N(a0));
      }
    }
  };
  vault(true, 1, -A, A); vault(true, -1, -A, A); vault(false, 1, -Bw, Bw); vault(false, -1, -Bw, Bw);
  // the half-round tympana: the NE/SW vaults' ends against the cross vaults, the cross vaults' ends at the outer skin
  const cap = (alongZ, sgn, t, face) => {
    const c = mix(tone(r, fresh), [0.78, 0.74, 0.66], 0.3);
    for (let k = 0; k < NA; k++) {
      const a0 = (k / NA) * Math.PI, a1 = ((k + 1) / NA) * Math.PI;
      const P = (a) => (alongZ ? new Vector3(sgn * M + Math.cos(a) * R, SP + Math.sin(a) * R, t) : new Vector3(t, SP + Math.sin(a) * R, sgn * M + Math.cos(a) * R));
      const C0 = alongZ ? new Vector3(sgn * M, SP, t) : new Vector3(t, SP, sgn * M);
      const l = dark(C0) * 0.8, cc = [c[0] * l, c[1] * l, c[2] * l];
      B.tri(C0, P(a0), P(a1), cc, cc, cc, face);
    }
  };
  for (const sgn of [1, -1]) for (const e of [1, -1]) {
    cap(true, sgn, e * A, new Vector3(0, 0, -e));
    cap(false, sgn, e * Bw, new Vector3(-e, 0, 0));
  }
}

export const build = standalone(lay, plan, 5521);
export { lay };
