// Plants on the temple today: dry soft grass in tufts on the wall tops and the gable's steps (b066, b024: straw-pale
// in late spring, a few still green), caper bushes hanging from the court walls' upper joints (f272, b042, f340, b078:
// dense dark clumps 0.5-1.1 m), and a strip of green weeds along the outer walls' foot (b009). None when complete.
import { Mesh, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Color } from 'three';
import { IN, OUT, WT, SH, DOOR, TER, RUBBLE, plan, mulberry } from './plan.js';

export const meta = {
  id: 'bishapur/temple-plants', name: { fa: 'گیاهان روی دیوارهای معبد آناهیتا', en: 'Temple of Anahita: grass and caper bushes' },
  kind: 'plant', place: 'bishapur', made: 'code',
  size: { w: 22, d: 22, h: 1.1 },
  sources: ['f272', 'b042', 'f340', 'b078', 'b066', 'b009', 'places/bishapur/NOTES.md#plants (Capparis spinosa)'],
  budget: { tris: 30000 },
};

export function build(ctx = {}) {
  const P = ctx.plan || plan(ctx.era), r = ctx.rnd || mulberry(7781);
  if (P.complete) return null;
  const Pp = [], C = [];
  // a tuft of grass: thin blades leaning out, bent over at the tips
  const tuft = (x, y, z, s, c, n0 = 7) => {
    const n = n0 + Math.floor(r() * 6);
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, l = s * (0.5 + r() * 0.7), w = s * 0.06, dx = Math.cos(a), dz = Math.sin(a), lean = 0.35 + r() * 0.5;
      const mid = [x + dx * l * lean * 0.4, y + l * 0.55, z + dz * l * lean * 0.4], tip = [x + dx * l * lean, y + l * (0.75 - lean * 0.3), z + dz * l * lean];
      const b1 = [x - dz * w, y, z + dx * w], b2 = [x + dz * w, y, z - dx * w];
      const m1 = [mid[0] - dz * w * 0.6, mid[1], mid[2] + dx * w * 0.6], m2 = [mid[0] + dz * w * 0.6, mid[1], mid[2] - dx * w * 0.6];
      Pp.push(...b1, ...b2, ...m2, ...b1, ...m2, ...m1, ...m1, ...m2, ...tip);
      const k = 0.8 + r() * 0.35, cc = [c[0] * k, c[1] * k, c[2] * k], cb = [cc[0] * 0.6, cc[1] * 0.6, cc[2] * 0.6], cm = [cc[0] * 0.85, cc[1] * 0.85, cc[2] * 0.85];
      C.push(...cb, ...cb, ...cm, ...cb, ...cm, ...cm, ...cm, ...cm, ...cc);
    }
  };
  const green = [0.34, 0.44, 0.18], dry = [0.7, 0.63, 0.42], straw = [0.78, 0.71, 0.5];
  for (let i = 0; i < 170; i++) {   // the tops
    const side = Math.floor(r() * 4), along = (r() * 2 - 1) * (side < 2 ? OUT - 0.3 : IN), across = IN + 0.6 + r() * (WT - 1.1);
    const x = side === 0 ? across : side === 1 ? -across : along, z = side < 2 ? along : side === 2 ? across : -across;
    const u = side < 2 ? z : x, t = P.topAt(side, u, across) - 0.05; if (side === 3 && u > RUBBLE[0] - 1 && r() < 0.8) continue;
    tuft(x, t, z, 0.12 + r() * 0.2, r() < 0.25 ? green : r() < 0.6 ? dry : straw);
  }
  // caper bushes in the court walls' upper joints: clumps of small round leaves, trailing down the face
  const leaf = (x, y, z, sz, c, nx, nz) => {
    const a = r() * Math.PI * 2, b = (r() - 0.3) * 1.2, ux = Math.cos(a) * sz, uy = Math.sin(b) * sz, uz = Math.sin(a) * sz;
    const vx = -nz * sz * 0.7 * Math.sin(a + 1), vy = sz * 0.7 * Math.cos(a), vz = nx * sz * 0.7 * Math.sin(a + 1);
    const p0 = [x - ux, y - uy, z - uz], p1 = [x + vx, y + vy, z + vz], p2 = [x + ux, y + uy, z + uz], p3 = [x - vx, y - vy, z - vz];
    Pp.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
    const k = 0.7 + r() * 0.5, cc = [c[0] * k, c[1] * k, c[2] * k], cb = [cc[0] * 0.7, cc[1] * 0.7, cc[2] * 0.7];
    C.push(...cb, ...cc, ...cc, ...cb, ...cc, ...cb);
  };
  for (let i = 0; i < 24; i++) {
    const side = Math.floor(r() * 4), u = (r() * 2 - 1) * (IN - 0.7), top = [P.WALLS.ne, P.WALLS.swIn, P.WALLS.se, P.WALLS.nw][side](u), y = 5.4 + r() * Math.max(0.3, Math.min(SH, top) - 6);
    if (top < 8.5 || Math.abs(u) < 1.6 && y < DOOR.y + DOOR.top + 0.5) continue;
    const nx = side === 0 ? -1 : side === 1 ? 1 : 0, nz = side === 2 ? -1 : side === 3 ? 1 : 0;
    const x0 = side === 0 ? IN : side === 1 ? -IN : u, z0 = side < 2 ? u : side === 2 ? IN : -IN;
    // stems out of one joint, bending over and hanging down the face, small round leaves along them (b042: longer than wide, ragged below)
    const size = 0.45 + r() * r() * 0.9, stems = 7 + Math.floor(r() * 9), base = r() < 0.5 ? [0.13, 0.2, 0.075] : [0.18, 0.255, 0.1];
    for (let j = 0; j < stems; j++) {
      const spread = (r() - 0.5) * 0.75 * size, out = (0.06 + r() * 0.2) * size, len = size * (0.35 + r() * 0.75), n = Math.round(26 + len * 70), rise = r() * 0.12 * size;
      for (let k = 0; k < n; k++) { const t = Math.pow((k + r()) / n, 0.8), o = 0.02 + out * Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.62) + (r() - 0.5) * 0.05, al = spread * Math.sqrt(t) + (r() - 0.5) * 0.09, up = rise * Math.sin(t * 3.1) - len * t * t; leaf(x0 + nx * Math.max(0.02, o) + (nz !== 0 ? al : 0), y + up, z0 + nz * Math.max(0.02, o) + (nx !== 0 ? al : 0), 0.017 + r() * 0.017, r() < 0.1 ? [0.36, 0.4, 0.22] : t > 0.8 ? base.map((v) => v * 1.25) : base, nx, nz); }
    }
  }
  // the green strip at the outer walls' foot: in ragged clumps, thick in places, gaps between (b009, b044; pass 5:
  // was an even row of single tufts)
  for (let i = 0; i < 70; i++) {
    const side = Math.floor(r() * 4), al0 = (r() * 2 - 1) * OUT, n = 3 + Math.floor(r() * 8), spread = 0.3 + r() * 0.9;
    for (let j = 0; j < n; j++) {
      const along = Math.max(-OUT, Math.min(OUT, al0 + (r() - 0.5) * spread * 2)), off = OUT + 0.03 + Math.pow(r(), 1.8) * 0.5;
      if (side === 2 && Math.abs(along) < 2.4) continue;
      const x = side === 0 ? off : side === 1 ? -off : along, z = side < 2 ? along : side === 2 ? off : -off;
      tuft(x, TER - 0.03, z, 0.14 + r() * 0.32, r() < 0.75 ? green : dry, 4 + Math.floor(r() * 4));
    }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(Pp, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  const m = new Mesh(g, new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: 2, color: new Color(1, 1, 1) }));
  m.name = 'temple-plants'; m.userData.noCollide = true;
  return m;
}
