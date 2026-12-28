// The site map (src/lib/sitemap/README.md), north up. Every pass: `built` flags and new areas in the same commit. The guard (tools/guard.mjs) measures at these places.
import { BOUNDS, COURT as C, HALL as H } from './plan.js';
const rect = ({ x, z, w, d }) => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]];
export const sitemap = {
  meta: { id: 'PLACE_ID/sitemap', name: { fa: 'نقشهٔ NAME_FA', en: 'Site map of NAME_EN' }, kind: 'sitemap', place: 'PLACE_ID', made: 'code', sources: ['places/PLACE_ID/SOURCES.md'] },
  origin: { lat: PLACE_LAT, lon: PLACE_LON, alt: 0 }, north: 0, floors: [{ id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 }],
  areas: [
    { id: 'plain', name: { fa: 'دشت', en: 'Plain' }, kind: 'area', floor: 'g', poly: BOUNDS, built: true, goto: { pos: [0, null, 30], yaw: 0, level: 'g' } },
    { id: 'court', name: { fa: 'حیاط', en: 'Court' }, kind: 'court', floor: 'g', poly: rect(C), built: true, part: 'PLACE_ID/court', goto: { pos: [0, null, 6], yaw: 0, level: 'g' } },
    { id: 'hall', name: { fa: 'تالار', en: 'Hall' }, kind: 'hall', floor: 'g', poly: rect(H), built: true, part: 'PLACE_ID/hall', goto: { pos: [0, null, -11], yaw: 0, level: 'g' } },
  ],
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'Published plan (NOTES.md)'],   // what the outlines really come from
};
export default sitemap;
