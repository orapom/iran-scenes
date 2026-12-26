/* global __BUILD__ */
// The commit this page was built from (tools/build.mjs puts it in), so that a copied text says which version it measured.
export const BUILD = typeof __BUILD__ === 'undefined' ? '' : __BUILD__;
