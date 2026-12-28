// The ground one walks on.
import { Mesh, PlaneGeometry } from 'three';
export const meta = { id: 'PLACE_ID/ground', name: { fa: 'زمین', en: 'Ground' }, kind: 'terrain', place: 'PLACE_ID', made: 'code', size: { w: 400, d: 400, h: 0 }, sources: ['places/PLACE_ID/NOTES.md#ground'], budget: { tris: 2 } };
export function build(S) { const m = new Mesh(new PlaneGeometry(400, 400).rotateX(-Math.PI / 2), S.earth); m.name = 'ground'; m.receiveShadow = true; return m; }
