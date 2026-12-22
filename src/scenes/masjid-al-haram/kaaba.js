// The Kaaba from outside, assembled from its parts in ./kaaba-inside/ (one thing per file): the granite walls with the
// Black Stone and the shadharwan (stone.js), the kiswa with its belt, panels and pendants (kiswa.js), the door curtain
// (sitara.js), the gold door (door.js), the roof with the mizab (roof.js). The walls stand 10.15 x 11.9 m and 13.1 m high;
// the 11.03 x 12.86 m of plan.js is the plinth's outline (kaaba-inside/dims.js). The room inside is built by the
// section kaaba-inside/index.js, which also opens the door for a visitor who flies up to it (M.kaaba).
import { Group } from 'three';
import { build as kiswa } from './kaaba-inside/kiswa.js';
import { build as sitara } from './kaaba-inside/sitara.js';
import { build as door } from './kaaba-inside/door.js';
import { build as stone } from './kaaba-inside/stone.js';
import { build as roof } from './kaaba-inside/roof.js';

export const meta = {
  id: 'masjid-al-haram/kaaba', name: { fa: 'کعبه', en: 'The Kaaba' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 11.03, d: 13.9, h: 13.4 }, sources: ['places/masjid-al-haram/NOTES.md#kaaba', 'places/masjid-al-haram/notes/kaaba-inside.md'], budget: { tris: 66000 },
};

export function build(M) {
  const G = new Group(); G.name = 'kaaba';
  const S = stone(M), K = kiswa(M), C = sitara(M), D = door(M, S.userData.granite), R = roof(M);
  G.add(S, K, C, D, R);
  const near = [S.userData.near, R.userData.near];
  // for the section inside: the door's opening (0..1) and the small things only seen from close by
  M.kaaba = G.userData.kaaba = {
    weave: K.userData.weave,
    setOpen(k) { C.userData.setOpen(Math.min(1, k * 1.6)); D.userData.setOpen(Math.max(0, k * 1.6 - 0.6)); },
    setNear(b) { for (const n of near) n.visible = b; },
  };
  return G;
}
