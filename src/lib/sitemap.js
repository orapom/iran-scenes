// Site maps (src/lib/sitemap/README.md): every scene's map of the whole place, inside and out, floor by floor.
// The data is the scene's own src/scenes/<id>/sitemap.js; this is the panel that draws it and the geography helpers.
export { sitemapPanel } from './sitemap/panel.js';
export { prepare, check, forEra, KINDS } from './sitemap/data.js';
export { toScene, toLatLon, sceneToEN, enToScene, yawToBearing, bearingToYaw, ptsToScene } from './sitemap/geo.js';

// what this library is (the same fields as a part's meta, src/lib/README.md; no build: it is page code, not a 3D part)
export const LIB = {
  id: 'shared/sitemap', name: { fa: 'نقشهٔ محوطه', en: 'Site map' }, kind: 'sitemap', place: 'shared', made: 'code',
  sources: ['src/lib/sitemap/README.md'],
};
