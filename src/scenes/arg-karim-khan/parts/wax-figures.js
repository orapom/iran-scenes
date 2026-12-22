// The six wax figures of the audience display (r0228): three seated men with long beards and tall wound caps, in robes with sashes
// under open coats; a scribe at a low desk; a young attendant; and a bowing visitor in a pale yellow frock coat with a long wig.
// Heads, hands and shoes come from the shared people library in poses of their own; the clothes, hair, beards and caps are cut here
// (parts/wax-tailor.js). It is a museum display and portrays nobody.
import { CanvasTexture, Float32BufferAttribute, Group, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { personGeometry } from '../../../lib/people/figure.js';
import { peopleMaterial } from '../../../lib/people/material.js';
import { BODIES } from '../../../lib/people/body.js';
import { POSES, skeleton } from '../../../lib/people/pose.js';
import { SLOT, sm, lerp } from '../../../lib/people/mesh.js';
import { tailor, V, wave, front } from './wax-tailor.js';
import { waxCloth } from '../materials/wax-cloth.js';
import { canvas } from '../materials/canvas.js';

export const meta = {
  id: 'arg-karim-khan/wax-figures', name: { fa: 'پیکره‌های مومی', en: 'Wax figures' },
  kind: 'person', place: 'arg-karim-khan', made: 'code', size: { w: 3.6, d: 2.6, h: 1.9 }, sources: ['inventory #44: r0228'], budget: { tris: 190000 },
};
const n3 = (x, y, z) => V(x, y, z).normalize();
// ---- poses (pose.js's own terms), under names of this place
const seat = (hands, more = {}, foot = {}) => ({
  seated: true, torso: () => ({ y: .1, pelvis: [-.06, 0, 0], spine: [.1, .05], neck: .02, head: [.08, 0, 0], ...more }),
  limbs: (b, sk) => ({ legs: Object.fromEntries([1, -1].map((s) => [s, { ankle: V(s * (foot.half ?? .13), -.5 + b.ankleH, b.thigh * .97 + (foot[s] ?? .05)), pole: n3(s * .14, 1, 1), dir: n3(s * .16, 0, 1), up: V(0, 1, 0) }])), arms: hands(b, sk) }),
});
const onThigh = (sk, s, z = .3, dx = 0) => ({ wrist: sk.hip[s].clone().add(V(s * .02 + dx, .148, z - .06)), pole: V(s * .9, 0, -.8), dir: n3(-s * .3, -.12, 1), n: V(0, -1, 0), curl: .34 });
Object.assign(POSES, {
  'arg-rest': seat((b, sk) => ({ 1: onThigh(sk, 1, .27, -.05), [-1]: onThigh(sk, -1, .25, .03) }), { head: [.06, .4, 0] }),
  'arg-cane': seat((b, sk) => ({ 1: { wrist: sk.hip[1].clone().add(V(.13, .3, .43)), pole: V(1, -.5, -.6), dir: n3(-.35, .1, 1), n: n3(-1, -.1, -.3), curl: 1.15 }, [-1]: onThigh(sk, -1, .31, .05) }), { head: [.1, -.25, 0] }),
  'arg-sword': seat((b, sk) => ({ 1: { wrist: sk.hip[1].clone().add(V(.19, .27, .3)), pole: V(1, -.6, -.6), dir: n3(.2, .1, 1), n: n3(-.1, 1, .1), curl: 1.05 }, [-1]: { wrist: sk.hip[-1].clone().add(V(.02, .19, .3)), pole: V(-1, -.2, -.7), dir: n3(.45, .05, 1), n: n3(.1, 1, 0), curl: 1.0 } }), { head: [.16, -.1, 0] }),
  'arg-scribe': {
    seated: true, torso: () => ({ y: .115, pelvis: [.05, 0, 0], spine: [.3, .16], neck: .12, head: [.3, 0, 0] }),
    limbs: (b, sk) => ({ legs: POSES.sitCross.limbs(b, sk).legs, arms: { 1: { wrist: V(.2, .47, .43), pole: V(1, -.3, -.6), dir: n3(-.75, -.1, .6), n: V(0, -1, 0), curl: .25 }, [-1]: { wrist: V(-.15, .49, .43), pole: V(-1, -.3, -.6), dir: n3(.45, -.3, .8), n: n3(.5, -1, 0), curl: .85 } } }),
  },
  'arg-attend': {
    torso: () => ({ head: [.12, .12, 0] }),
    limbs: (b, sk) => ({ legs: { 1: { ankle: V(.1, b.ankleH, .06), pole: V(0, 0, 1), dir: n3(.25, 0, 1), up: V(0, 1, 0) }, [-1]: { ankle: V(-.1, b.ankleH, -.02), pole: V(0, 0, 1), dir: n3(-.2, 0, 1), up: V(0, 1, 0) } }, arms: { 1: { wrist: sk.sh[1].clone().add(V(-.1, -.36, .22)), pole: V(1, -.4, -.5), dir: n3(-1, -.05, .28), n: n3(-.2, 0, -1), curl: .5 }, [-1]: { wrist: sk.sh[-1].clone().add(V(-.1, -.53, .08)), pole: V(-1, 0, -.6), dir: n3(.05, -1, .15), n: n3(1, 0, .1), curl: .5 } } }),
  },
  'arg-bow': {
    torso: () => ({ off: [0, 0, -.06], pelvis: [.42, 0, 0], spine: [.3, .14], neck: .18, head: [.2, 0, 0] }),
    limbs: (b, sk) => ({ legs: { 1: { ankle: V(.12, b.ankleH, -.08), pole: V(0, 0, 1), dir: n3(.35, 0, 1), up: V(0, 1, 0) }, [-1]: { ankle: V(-.09, b.ankleH, .12), pole: V(0, 0, 1), dir: n3(-.15, 0, 1), up: V(0, 1, 0) } }, arms: { 1: { wrist: sk.sh[1].clone().add(V(.465, -.27, .08)), pole: V(.3, -.4, -1), dir: n3(.8, -.55, .15), n: n3(-.4, -.6, .5), curl: .35 }, [-1]: { wrist: sk.sh[-1].clone().add(V(.02, -.25, .3)), pole: V(-1, -.6, -.2), dir: n3(1, .1, .1), n: n3(0, .3, -1), curl: .4 } } }),
  },
});

// a coat or robe on the trunk: a shell with its own creases
function bodice(K, b, sk, cloth, colour, { t0 = -.08, ease = .02, open = null, braid = null, seed = 1, amp = .004, tiles = 6 }) {
  K.shell(cloth, colour, K.trunk(b, sk, t0, 1.0, ease), { open, braid, folds: (th, f) => amp * wave(th * 4, f * 9, seed) * sm(.02, .2, f), tiles, hem: false });
}
function sash(K, b, sk, cloth, colour, t0, t1, ease, seed) {
  const R = K.trunk(b, sk, t0, t1, 0, 14); K.shell(cloth, colour, R.map((r, i) => ({ ...r, r: (th) => r.r(th) + ease * (.45 + .55 * Math.sin(Math.PI * (.12 + .76 * i / 14))) })), { folds: (th, f) => .0035 * Math.sin(f * 34 + 1.3 * Math.sin(th * 2 + seed)), tiles: 7, hem: false });
}
// a strip of cloth hanging along points, its width across `side`
function strip(K, cloth, colour, P, side, w, seed) {
  K.grid(cloth, colour, 10, 24, (u, v) => { const q = v * (P.length - 1), i = Math.min(P.length - 2, Math.floor(q)), p = P[i].clone().lerp(P[i + 1], q - i), x = (u - .5) * w * (1 + .25 * v), f = .006 * Math.sin(u * 14 + seed + v * 3); return [p.addScaledVector(side, x).add(V(0, f, f)), u * w / .16, v * 2.2, 1 + f * 40]; });
}
const buttons = (K, b, sk, colour, t0, t1, ease, n) => { for (let i = 0; i < n; i++) { const { c, q } = sk.spine(lerp(t0, t1, i / (n - 1))), r = K.trunk(b, sk, lerp(t0, t1, i / (n - 1)), lerp(t0, t1, i / (n - 1)), ease, 1)[0]; K.ball('plain', colour, c.clone().addScaledVector(V(0, 0, 1).applyQuaternion(q), r.r(0) + .002), .0065, .9); } };
const collar = (K, b, sk, cloth, colour, h = .035, e = .012) => { const [w, f, k] = b.neckR; K.shell(cloth, colour, [0, .5, 1].map((v) => ({ c: sk.neckBase.clone().add(V(0, -.012 + h * v, 0).applyQuaternion(sk.qN)), u: V(1, 0, 0).applyQuaternion(sk.qN), v: V(0, 0, 1).applyQuaternion(sk.qN), s: h * v, r: (th) => 1 / Math.hypot(Math.sin(th) / w, Math.cos(th) / (Math.cos(th) > 0 ? f : k)) + e }))); };

// a seated man in an ankle-length robe with a sash, under an open coat
function seated(K, b, sk, o) {
  const S = o.seed, R = K.lap(b, sk, { ease: .014, hem: .09, flare: .035 }), fold = (th, f) => (.004 + .012 * sm(.42, 1, f)) * wave(th * 5, f * 4, S) + .005 * sm(.2, .5, f) * (1 - sm(.6, .8, f)) * wave(th * 3 + f * 14, 0, S);
  K.shell(o.robe[0], o.robe[1], R, { folds: fold, tiles: 7 });
  if (o.lapCloth) K.over('plain', o.lapCloth, R, 6, 30, -.5, .28, .008, fold);
  bodice(K, b, sk, o.robe[0], o.robe[1], { ease: .017, seed: S }); collar(K, b, sk, o.robe[0], o.robe[1]);
  const sl = o.shirt ? ['plain', o.shirt] : o.robe; for (const s of [1, -1]) K.sleeve(...sl, b, sk, s, { ease: .016, flare: .012 });
  if (o.shirt) K.shell('plain', o.shirt, K.trunk(b, sk, .3, .99, .0225), { folds: (th, f) => .003 * wave(th * 5, f * 8, 2), hem: false });
  if (o.buttons) buttons(K, b, sk, o.buttons, .36, .96, .021, 13);
  sash(K, b, sk, o.sash[0], o.sash[1], .1, .3, .034, S);
  if (o.tail) { const f = sk.spine(.2), z = V(0, 0, 1).applyQuaternion(f.q); strip(K, 'print', 0xffffff, [f.c.clone().addScaledVector(z, .142), f.c.clone().addScaledVector(z, .19).add(V(.01, -.07, 0)), V(.03, .2, .3), V(.05, .185, .42)], V(1, 0, 0), .085, S); }
  const [cl, co] = o.coat, br = { w: .026, colour: o.braid ?? 0xffffff, cloth: o.edge };
  bodice(K, b, sk, cl, co, { t0: -.02, ease: .036, seed: S + 2, amp: .005, braid: br, open: (f) => lerp(.42, .86, sm(0, .7, f)) });
  K.shell(cl, co, K.lap(b, sk, { ease: .03, hem: o.coatHem ?? .16, flare: .06, wide: .035 }), { open: (f) => lerp(.95, 1.32, sm(.05, .6, f)), braid: { ...br, hem: true }, folds: (th, f) => (.005 + .016 * sm(.4, 1, f)) * wave(th * 4, f * 5, S + 3), tiles: 8 });
  for (const s of [1, -1]) K.sleeve(cl, co, b, sk, s, { ease: .031, flare: .02, to: b.upper * (o.sleeve ?? .82), braid: { ...br, w: .03 }, wr: .8 });
}
const CAST = {
  rest: { at: [-1.62, 1.98, .5, Math.PI / 2 - .1], pose: 'arg-rest', face: { skin: '#b98a68', hair: '#241810', shoe: '#33251d' }, dress(K, b, sk) {
    seated(K, b, sk, { seed: 1.3, robe: ['plain', 0x9c8378], coat: ['stripe', 0xffffff], edge: 'stripe', sash: ['print', 0xffffff], tail: true, buttons: 0x3b2220, sleeve: .34, coatHem: .22, lapCloth: 0x65414a });
    K.beard(b, sk, 0x3d2a1e, .1, 1.05); K.mane(b, sk, 0x332318, -.13); K.turban(b, sk, { h: .215, scarf: 0x8a7a66, cap: 0xa79c8a, turn: .056 }); } },
  cane: { at: [-1.62, 1.12, .5, Math.PI / 2 - .3], pose: 'arg-cane', face: { skin: '#bb8d6c', hair: '#15100d', shoe: '#1e1a18' }, dress(K, b, sk) {
    seated(K, b, sk, { seed: 4.1, robe: ['plain', 0x4b5750], coat: ['boteh', 0xffffff], sash: ['damask', 0x77766d], buttons: 0x1b2a20, sleeve: .86, coatHem: .1 });
    const h = sk.wrist[1].clone().addScaledVector(sk.hand[1].dir, .075).addScaledVector(sk.hand[1].n, .024), foot = V(h.x + .03, -.5, h.z + .05), top = h.clone().lerp(foot, -.13);
    K.rod('plain', 0x2a1a16, [top, h.clone().lerp(foot, .5), foot], .0095); K.rod('plain', 0xcfc4ae, [h.clone().lerp(foot, -.02), h.clone().lerp(foot, -.09), h.clone().lerp(foot, -.16)], .0165, 12, 8);
    K.beard(b, sk, 0x2a201a, .15); K.mane(b, sk, 0x241b16, -.17); K.turban(b, sk, { h: .2, scarf: 0xc9bda6, cap: 0xb3a994, turn: .062 }); } },
  sword: { at: [1.05, .72, .5, -.12], pose: 'arg-sword', face: { skin: '#b58867', hair: '#7a746a', shoe: '#2a211c' }, dress(K, b, sk) {
    seated(K, b, sk, { seed: 7.7, shirt: 0xd9d4c8, robe: ['damask', 0xb3baab], coat: ['damask', 0x7d7a74], edge: 'plain', braid: 0x2c2a28, sash: ['damask', 0x8b867a], sleeve: .7, coatHem: .2 });
    const g = (s) => sk.wrist[s].clone().addScaledVector(sk.hand[s].dir, .075).addScaledVector(sk.hand[s].n, .024), l = g(1), r = g(-1), d = l.clone().sub(r);
    K.rod('plain', 0x2f3a33, [r.clone().addScaledVector(d, -.45).add(V(0, .05, 0)), r, r.clone().lerp(l, .5).add(V(0, -.022, 0)), l, l.clone().addScaledVector(d, .8).add(V(0, .12, 0))], (v, th) => .013 + .008 * Math.abs(Math.cos(th)) + (v > .965 || v < .03 ? .003 : 0), 14, 40);
    K.beard(b, sk, 0x8d877d, .13, 1.1); K.mane(b, sk, 0x6d675e, -.1); K.turban(b, sk, { h: .235, scarf: 0xd3c9b4, cap: 0xc4baa5, turn: .05 }); } },
  scribe: { at: [-.52, .82, 0, .35], pose: 'arg-scribe', face: { skin: '#b88c6d', hair: '#1a1411', shoe: '#241c18' }, dress(K, b, sk) {
    const c = 0x4a484f, R = K.skirt(b, sk, .012, .02, 0, { t: .16, nv: 18 }), wide = (th, f) => 1 / Math.hypot(Math.sin(th) / lerp(.18, .43, sm(0, .75, f)), Math.cos(th) / (Math.cos(th) > 0 ? lerp(.13, .46, sm(0, .8, f)) : lerp(.13, .22, f)));
    K.shell('plain', c, R.map((r) => ({ ...r, r: (th) => wide(th, r.f) })), { folds: (th, f) => .014 * f * wave(th * 5, f * 4, 3), tiles: 10 });
    bodice(K, b, sk, 'plain', c, { ease: .021, seed: 3 }); collar(K, b, sk, 'plain', 0xb9b3a6); sash(K, b, sk, 'damask', 0x55504a, .1, .26, .03, 5); buttons(K, b, sk, 0x15141a, .4, .95, .025, 9);
    for (const s of [1, -1]) K.sleeve('plain', c, b, sk, s, { ease: .02, flare: .016 });
    const w = sk.wrist[-1].clone().addScaledVector(sk.hand[-1].dir, .085).addScaledVector(sk.hand[-1].n, .02); K.rod('plain', 0x6b4a2c, [w.clone().add(V(-.03, .12, -.05)), w, w.clone().add(V(.02, -.05, .025))], (v) => .0032 * (v > .9 ? .5 : 1), 6, 8);
    K.beard(b, sk, 0x1c1512, .035, .9); K.mane(b, sk, 0x1a1411, -.1); K.turban(b, sk, { h: .165, scarf: 0x4b5f54, cap: 0xc9c1af, turn: .046 }); } },
  attend: { at: [.12, .5, 0, -.05], pose: 'arg-attend', face: { skin: '#c49a7c', hair: '#17110e', shoe: '#201a18', beard: 0 }, dress(K, b, sk) {
    const inner = 0xb9c4d0, coat = 0x7a525a;
    K.shell('plain', inner, K.skirt(b, sk, .09, .016, .1, { t: .16 }), { folds: (th, f) => (.004 + .016 * f) * wave(th * 6, f * 2, 2), tiles: 8 });
    bodice(K, b, sk, 'plain', inner, { ease: .017, seed: 2 }); collar(K, b, sk, 'plain', inner, .03); for (const s of [1, -1]) K.sleeve('plain', inner, b, sk, s, { ease: .017, flare: .02 });
    sash(K, b, sk, 'damask', 0x4f5a55, .12, .3, .03, 1);
    const open = (f) => lerp(.5, .8, sm(0, .6, f)), br = { w: .03, cloth: 'plain', colour: 0x1c1719 };
    bodice(K, b, sk, 'damask', coat, { t0: .18, ease: .038, seed: 6, open, braid: { ...br, w: .055 } });
    K.shell('damask', coat, K.skirt(b, sk, .4, .036, .11, { t: .2 }), { open: () => .8, braid: { ...br, w: .055, hem: true }, hem: false, folds: (th, f) => (.004 + .017 * f) * wave(th * 5, f * 2, 5), tiles: 7 });
    for (const s of [1, -1]) K.sleeve('damask', coat, b, sk, s, { ease: .031, flare: .018, to: .47, braid: { ...br, w: .05 } });
    K.mane(b, sk, 0x17110e, -.1, { curl: .011, from: 1.2, out: .016 }); K.turban(b, sk, { h: .16, scarf: 0xc59a90, cap: 0x5f6d8d, turn: .05 }); } },
  visitor: { at: [.62, 2.38, 0, Math.PI + .2], pose: 'arg-bow', face: { skin: '#c89f84', hair: '#a89a82', shoe: '#1d1917', beard: 0 }, dress(K, b, sk) {
    const co = 0xd8c198, br = { w: .022 }, open = (f) => lerp(.3, .5, f);
    const top = K.trunk(b, sk, .2, 1, .03, 22), low = K.skirt(b, sk, .4, .03, .14, { t: .2, nv: 26, back: .03 }).slice(1), rings = [...top, ...low.map((r) => ({ ...r, s: r.s + .02 }))], nT = top.length;
    // one piece from the collar to the knee: a waist seam, a vent down the middle of the back and three pleats beside each button
    K.shell('plain', co, rings.map((r, j) => ({ ...r, shade: j === nT - 1 || j === nT ? .72 : 1 })), { n: 120, open, braid: { ...br, hem: false }, tiles: 7, folds: (th, f, r) => { const low2 = r.f ?? 0, a = Math.abs(Math.abs(front(th)) - Math.PI), pl = Math.exp(-(((a - .62) / .3) ** 2)); return .0035 * wave(th * 3, f * 10, 9) + low2 ** .6 * (.02 * pl * Math.sin((a - .62) * 26) + .007 * wave(th * 4, f * 3, 4)) - .012 * Math.exp(-((a / .022) ** 2)) * (low2 ? 1 : .35); } });
    const w = top[nT - 1]; for (const s of [1, -1]) { const th = Math.PI - s * .62, r = w.r(th) + .006; K.ball('braid', 0xffffff, w.c.clone().addScaledVector(w.u, Math.sin(th) * r).addScaledVector(w.v, Math.cos(th) * r).add(V(0, .004, 0)), .014, .8); }
    collar(K, b, sk, 'plain', co, .045, .016); collar(K, b, sk, 'plain', 0xd9d3c6, .058, .008);
    bodice(K, b, sk, 'plain', 0xc9bfa8, { ease: .018, seed: 1 });
    for (const s of [1, -1]) { const { T, end } = K.sleeve('plain', co, b, sk, s, { ease: .017, flare: .016, to: .5, cuff: .12 }), a = T.filter((r) => r.s > end - .01), cu = V(); K.grid('plain', 0xe2ded4, 60, a.length - 1, (u, v) => { const r = a[Math.round(v * (a.length - 1))], th = u * Math.PI * 2, q = .046 + .022 * v + .0055 * Math.sin(th * 11) * (.3 + v); cu.crossVectors(r.t, r.v).normalize(); return [r.c.clone().addScaledVector(cu, Math.sin(th) * q).addScaledVector(r.v, Math.cos(th) * q), u * 5, v, .9 + .12 * Math.sin(th * 11)]; }); }
    K.legs('plain', co, b, sk, .2, .56, .02); K.legs('plain', 0xcfcabd, b, sk, .53, .9, .004);
    // the wig: over the crown, down the back, tied with a black ribbon
    K.mane(b, sk, 0xb9aa91, -.1, { up: .1, from: .95, out: .012, curl: .004 });
    const nape = sk.head.clone().add(V(0, -.075, -.095).applyQuaternion(sk.qH)), at = (t, o) => { const { c, q } = sk.spine(t); return c.clone().addScaledVector(V(0, 0, -1).applyQuaternion(q), .12 + o); }, P = [sk.head.clone().add(V(0, .03, -.1).applyQuaternion(sk.qH)), nape, at(.88, .03), at(.7, .028), at(.52, .02), at(.4, .012)];
    K.rod('hair', 0xb9aa91, P, (v, th) => (v < .3 ? lerp(.05, .034, v / .3) : .034 + .012 * Math.sin((v - .3) / .7 * Math.PI)) * (1 - .75 * sm(.85, 1, v)) + .0035 * Math.sin(th * 7 + v * 16), 28, 44);
    const k = at(.86, .062), bow = (s) => K.grid('plain', 0x15141a, 12, 6, (u, v) => { const x = s * u * .085; return [k.clone().add(V(x, (v - .5) * (.018 + .05 * Math.sin(u * 2.6)) - .02 * u, -.006 * Math.cos(v * 6) - .012 * Math.sin(u * 3))), u, v, 1]; }); bow(1); bow(-1); K.ball('plain', 0x121116, k, .016);
    for (const s of [1, -1]) strip(K, 'plain', 0x15141a, [k.clone(), at(.7, .06).add(V(s * .035, 0, 0)), at(.5, .045).add(V(s * .055, 0, 0)), at(.3, .04).add(V(s * .05, 0, 0))], V(1, 0, 0), .02, s); } },
};

const KEEP = new Set([SLOT.HEAD, SLOT.SKIN, SLOT.SHOE, SLOT.SOLE]), pack = (c) => parseInt(c.slice(1), 16);
function flesh(pose, face, m) {   // head, neck, arms, hands and shoes of the library's man, with this figure's colours on every vertex
  const g = personGeometry({ body: 'man', outfit: 'tshirt', pose, lod: 'near' }), slot = g.attributes.aSlot, I = g.index.array, keep = [];
  for (let i = 0; i < I.length; i += 3) if ([0, 1, 2].every((k) => KEEP.has(slot.getX(I[i + k])))) keep.push(I[i], I[i + 1], I[i + 2]);
  g.setIndex(keep); g.applyMatrix4(m); const n = slot.count, fill = (a) => { const o = new Float32Array(n * 4); for (let i = 0; i < n; i++) o.set(a, i * 4); return new Float32BufferAttribute(o, 4); };
  g.setAttribute('iC0', fill([pack(face.skin), pack(face.hair), 0, 0])); g.setAttribute('iC1', fill([pack(face.shoe), 0, 0, .9])); g.setAttribute('iP0', fill([0, 0, 0, .9])); g.setAttribute('iP1', fill([face.beard ?? 1, 1, 0, .35])); return g;
}

// ctx unused: every figure at its own place on the display's floor. `wrap(material)` gives a cloth the scene's night light.
export function build(ctx, wrap = (m) => m) {
  const root = new Group(), K = tailor(), b = BODIES.man, heads = [], dark = []; root.name = 'Wax figures';
  Object.values(CAST).forEach((f, i) => {
    const [x, z, y, rot] = f.at, m = new Matrix4().makeRotationY(rot).setPosition(x, y, z); K.place(m, i * 2.1 + 1); f.dress(K, b, skeleton(b, f.pose)); heads.push(flesh(f.pose, f.face, m));
    dark.push(new PlaneGeometry(y ? .8 : 1.05, y ? .7 : 1).rotateX(-Math.PI / 2).applyMatrix4(new Matrix4().makeRotationY(rot).setPosition(x + (y ? .42 * Math.sin(rot) : 0), .034, z + (y ? .42 * Math.cos(rot) : 0))));
  });
  root.add(...K.build((name) => { const m = wrap(waxCloth(name)); m.customProgramCacheKey = () => 'arg wax cloth'; return m; }));
  const skin = peopleMaterial(), g = mergeGeometries(heads), head = new Mesh(g, skin); head.name = 'wax heads and hands'; root.add(head);
  const c = canvas(64, 64), q = c.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64);
  const under = new Mesh(mergeGeometries(dark), new MeshBasicMaterial({ map: new CanvasTexture(c.canvas), transparent: true, depthWrite: false })); under.renderOrder = 2; root.add(under);
  root.traverse((o) => { o.userData.noCollide = true; });
  root.userData.applyColors = (col, n) => { skin.userData.uniforms.uFill.value.setRGB(.2 + .2 * n, .17 + .15 * n, .14 + .1 * n); };
  return root;
}
