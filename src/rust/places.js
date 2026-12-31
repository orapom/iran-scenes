// The places the Rust player has, and what the page must know of each before anything is fetched. which: rust/place/src/rules.rs; levels: the names of its walking floors, in the order tools/carry/floor.mjs wrote them; sky: the hour it opens at, as in the scene's own file.
export const RUST = {
  'nasir-al-mulk': { which: 1, sky: { date: '2026-12-24', time: '08:20' }, levels: ['g', 'u', 'e', 's2', 's3', 's6'], map: () => import('../scenes/nasir-al-mulk/sitemap.js') },
  'imam-reza-shrine': { which: 0, levels: ['g'], map: () => import('../scenes/imam-reza-shrine/sitemap.js') },
};
