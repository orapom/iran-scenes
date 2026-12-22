// A few visitors in the hall and the mosaic court (b008: eight in the hall; f190: a group by the shed), from the shared
// people library, fetched only when the eye first comes near. Today only and by day; the complete state has nobody: how
// its people dressed is known from the reliefs, and the library has no such clothes yet.
export const meta = {
  id: 'bishapur/palace-visitors', name: { fa: 'بازدیدکنندگان کاخ', en: 'Palace: visitors' },
  kind: 'person', place: 'bishapur', made: 'code',
  size: { w: 60, d: 45, h: 1.75 },
  sources: ['b008', 'f190', 'b052'],
  budget: { tris: 60000 },
};

export function visitors(parent, era) {
  let crowds = null, asked = era === 'complete', last = null;
  async function load() {
    const { makePeople } = await import('../../../lib/people.js');
    const o = { palette: 'city', ground: () => 0, lod: { near: 12, far: 35 } };
    crowds = [makePeople({ ...o, count: 9, seed: 26, area: { x: [-9, 10], z: [-9, 10] } }), makePeople({ ...o, count: 9, seed: 61, area: { x: [-38, -30], z: [-6, 12] }, poses: { stand: 0.7, walk: 0.2, phone: 0.1 } })];
    for (const c of crowds) { c.group.traverse((m) => { m.userData.noCollide = true; }); parent.add(c.group); if (last) c.applyColors(...last); }
  }
  return {
    update(t, dt, cam, near) {
      if (near && !asked) { asked = true; load(); }
      if (!crowds) return; const local = parent.worldToLocal(cam.position.clone()), day = !last || last[1] < 0.6;
      for (const c of crowds) { c.group.visible = near && day; if (c.group.visible) c.update(t, dt, { position: local }); }
    },
    applyColors(col, night) { last = [col, night]; if (crowds) for (const c of crowds) c.applyColors(col, night); },
  };
}
export async function build() { const { makePeople } = await import('../../../lib/people.js'); return makePeople({ count: 8, palette: 'city', seed: 26, area: { x: [-5, 5], z: [-5, 5] } }).group; }
