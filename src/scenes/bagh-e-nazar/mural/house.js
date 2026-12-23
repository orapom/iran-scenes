// The small house of stones painted in the bank by the statue's pool (shapur-3 at 3024 px, read off to the centimetre): one great loaf of a stone as its lintel,
// two upright slabs as jambs, a black door, three squared blocks of cream and rust for its step, a pillar of small blocks and a pale one below.
import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { stone } from './stones.js';

export const meta = {
  id: 'bagh-e-nazar/painted-house', name: { fa: 'خانهٔ سنگی نقاشی‌شده', en: 'Painted stone house' }, kind: 'relief', place: 'bagh-e-nazar', made: 'code',
  size: { w: 0.48, d: 0.01, h: 1.1 }, sources: ['places/bagh-e-nazar/NOTES.md#the-painted-stones-read-stone-by-stone-23-dec-2026-c-shapur-3-at-3024-px'], budget: { tris: 2 },
};
const PALE = [[216, 212, 196], [140, 136, 122]], CREAM = [[218, 200, 160], [150, 118, 78]], RUST = [[206, 160, 122], [140, 74, 48]], GREY = [[150, 160, 152], [70, 82, 78]], X0 = -5.02, Y0 = 1.51;
// [middle across, down from the top, half width, half height, colour, corners' roundness, outline?]
const L = [
  [-0.176, 0.215, 0.04, 0.03, PALE, 0.4], [0.17, 0.2, 0.038, 0.028, PALE, 0.4], [-0.176, 0.39, 0.056, 0.15, PALE, 0.42], [0.174, 0.38, 0.052, 0.165, PALE, 0.42],
  [-0.148, 0.62, 0.077, 0.07, CREAM, 0.24], [0.0, 0.62, 0.074, 0.073, RUST, 0.24], [0.146, 0.622, 0.074, 0.076, CREAM, 0.26],
  [-0.142, 0.73, 0.046, 0.03, PALE, 0.25], [-0.144, 0.79, 0.044, 0.028, GREY, 0.25], [-0.142, 0.875, 0.046, 0.05, GREY, 0.25], [-0.136, 0.99, 0.042, 0.055, PALE, 0.3], [0.206, 0.8, 0.098, 0.066, CREAM, 0.24],
];
export function house(g, X, Y, k) {
  g.fillStyle = '#0b0d0e'; g.fillRect(X(X0 - 0.2), Y(Y0 - 0.12), 0.4 * k, 0.46 * k); g.fillRect(X(X0 - 0.235), Y(Y0 - 0.53), 0.47 * k, 0.18 * k); g.fillRect(X(X0 - 0.195), Y(Y0 - 0.68), 0.11 * k, 0.38 * k); g.fillRect(X(X0 + 0.1), Y(Y0 - 0.725), 0.212 * k, 0.15 * k);
  const loaf = [[-0.2, -0.085], [-0.205, 0.0], [-0.17, 0.06], [-0.1, 0.092], [0.04, 0.095], [0.13, 0.062], [0.19, -0.01], [0.196, -0.075], [0.1, -0.09], [0, -0.095]].reverse();
  stone(g, X, Y, k, { x: X0, y: Y0 - 0.095, d: 0.38, f: 2.1, h: 0.31, t: 0.9, hue: PALE, round: 0.4, P: loaf });
  L.forEach(([x, y, w, h, hue, round], i) => stone(g, X, Y, k, { x: X0 + x, y: Y0 - y, d: Math.max(w * 2, h), f: Math.max(0.5, w / h), h: (i * 0.137 + 0.21) % 1, t: 0.66 + 0.3 * (i * 0.37 % 1), hue, round, P: [[w, h * 0.92], [w * 0.98, -h], [-w * 0.96, -h * 0.95], [-w, h]] }));
}
export function build() { const c = document.createElement('canvas'); c.width = 300; c.height = 640; const g = c.getContext('2d'); g.fillStyle = '#14200f'; g.fillRect(0, 0, 300, 640); house(g, (x) => (x - X0) * 500 + 150, (y) => (Y0 - y) * 500 + 20, 500); return new Mesh(new PlaneGeometry(0.6, 1.28), new MeshBasicMaterial({ map: new CanvasTexture(c) })); }
