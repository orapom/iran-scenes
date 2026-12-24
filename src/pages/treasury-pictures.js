// A page for tools/make-treasury-pictures.mjs only (/treasury/pictures.html, not linked): it takes the treasury's small pictures.
import CARDS from 'treasury:cards';
import { MAKE } from 'treasury:makers';
import { makeRoom } from '../treasury/room.js';
import { cut } from '../treasury/cut.js';

let room = null; const fresh = () => { room?.leave(); document.querySelector('canvas')?.remove(); const c = document.createElement('canvas'); document.body.append(c); return (room = makeRoom(c, { still: true, dpr: 1 })); };
async function bring(o, night) { const r = room || fresh(); r.night = night; r.resize(1000, 1000, [0, 0, 0, 0]); const t = { ...CARDS[o.thing ?? o.id], ...o }; return r.open(t, await MAKE[o.thing ?? o.id]()); }
window.__pictures = {
  // for choosing `box` or `only`: the named boxes of a thing's meshes
  async boxes(id) { const v = await bring({ id }, 0), out = []; v.root.traverse((o) => { if (!o.isMesh || !o.visible) return; const f = (n) => +n.toFixed(2), add = (b, i) => { if (out.length < 90) out.push(`${o.name || o.parent?.name || '-'}${i == null ? '' : '#' + i} ${[b.min.x, b.max.x, b.min.y, b.max.y, b.min.z, b.max.z].map(f).join(' ')}`); }; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); if (o.isInstancedMesh) for (let i = 0; i < Math.min(12, o.count); i++) { const m = o.matrix.clone(); o.getMatrixAt(i, m); add(o.geometry.boundingBox.clone().applyMatrix4(m).applyMatrix4(o.matrixWorld), i); } else add(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); }); return out.join('\n'); },
  ids: Object.keys(CARDS),
  async thing(id) {
    const t0 = performance.now(), v = await bring({ id }, 0), ms = Math.round(performance.now() - t0); const wait = (n) => new Promise((r) => setTimeout(r, n)); if (v.lamp) { room.lampOn = v.t.hall === 'reliefs' && !!v.t.slab; if (room.lampOn) room.lampTo(-0.98, 1.12); }
    for (let i = 0; i < 6; i++) { room.draw(0.03); await wait(40); } const big = CARDS[id].lead ? { px: 1250, most: 118e3 } : {}, day = cut(room, big); room.night = 1; if (room.lampOn) room.lampTo(-0.98, 1.12); for (let i = 0; i < 6; i++) { room.draw(0.03); await wait(40); } const night = cut(room, big); night.m = day.m;
    return { day, night, size: [v.size.w, v.size.d, v.size.h].map((x) => +x.toFixed(3)), tris: v.tris, ms };
  },
  // a wide picture of a thing from close by: { thing, yaw, pitch, dist (share of the whole's), look: [x, y, z] shares of its box from -1 to 1 }
  async hall(o, theme, W = 2200, H = 1100) {
    const v = await bring({ id: o.thing, ...o.card }, theme === 'night' ? 1 : 0), h = room.hand; room.resize(W, H, [0, 0, 0, 0]); if (v.lamp && o.lamp) { room.lampOn = true; room.lampTo(...o.lamp); } else room.lampOn = false;
    const s = v.box.getSize(v.c.clone()); const l = o.look || [0, 0, 0]; const q = { ...v.set, target: v.c.clone().add(s.multiplyScalar(0.5).multiply({ x: l[0], y: l[1], z: l[2] })), dist: h.home.dist * (o.dist ?? 0.5), yaw: (o.yaw ?? 20) * Math.PI / 180, pitch: (o.pitch ?? 5) * Math.PI / 180 };
    h.set(q); h.now.dist = q.dist; h.place(); room.camera.clearViewOffset(); const sh = o.shift || [0.1, 0]; room.camera.setViewOffset(W, H, W * sh[0], H * sh[1], W, H);   // (the thing a little to the left: the hall's name stands on the right)
    for (let i = 0; i < 12; i++) { room.touch(); room.camera.near = q.dist * 0.02; room.camera.far = q.dist * 40; room.camera.updateProjectionMatrix(); room.draw(0.03); await new Promise((r) => setTimeout(r, 120)); } room.draw(0.001);
    const k = document.createElement('canvas'); k.width = 1920; k.height = 960; const g = k.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(room.renderer.domElement, 0, 0, 1920, 960); let ql = 0.74, url; do { url = k.toDataURL('image/webp', ql); ql -= 0.08; } while (url.length > 170e3 && ql > 0.3); return url;
  },
};
