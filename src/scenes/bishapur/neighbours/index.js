// The palace's neighbours as they stand today, in full, fetched by gate.js when the visitor comes near.
import { Group } from 'three';
import { stoneMat } from '../mats.js';
import { faceStoneMat } from '../palace/face-stone-material.js';
import { steps as madrasa } from './madrasa.js';
import { postern } from './postern.js';
import { laidBlocks } from './laid-block.js';
import { feet } from './feet.js';
import { PLACES } from './plan.js';

export async function build({ detail }, pause) {
  const G = new Group(); G.name = 'neighbours';
  // old lime mortar with grit in it; the lime coat on the low walls; the dressed blocks' limestone
  const m = { core: stoneMat(detail, '#d3c8b4', { scale: 1.9, amp: 0.8, bump: 0.8, roughness: 0.97, vertexColors: true, bounce: true }), lime: stoneMat(detail, '#e4dccb', { scale: 1.1, amp: 0.6, bump: 0.3, roughness: 0.97, vertexColors: true, bounce: true }), cut: stoneMat(detail, '#f3e9d6', { scale: 1.3, amp: 0.8, bump: 0.42, roughness: 0.93, vertexColors: true, bounce: true }), stone: faceStoneMat(detail) };
  const parts = []; for (const f of [() => madrasa(m), () => postern(m), () => laidBlocks(m.cut), feet]) { let p = f(), t = performance.now(); if (p.next) { let q; while (!(q = p.next()).done) if (performance.now() - t > 7) { await pause(); t = performance.now(); } p = q.value; } parts.push(p); G.add(p); await pause(); }
  const at = [[0], [2], [3, 4, 5], [0, 1, 2, 3, 4, 5]].map((L) => L.map((i) => PLACES[i]));
  G.userData.near = (cam) => { const { x, y, z } = cam.position; parts.forEach((p, i) => { p.visible = at[i].some(([a, b]) => Math.hypot(a - x, b - z, Math.max(0, y - 7)) < 420); if (p.visible) p.userData.near?.(cam); }); };
  G.userData.mats = [m.core, m.lime, m.cut, m.stone]; return G;
}
