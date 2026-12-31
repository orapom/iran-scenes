/* global __VISITS__ */
// Where the figures of ordinary visits go (cloudflare/README.md). At Cloudflare the receiver stands beside the pages: their own address and /visit. For GitHub Pages it has to be named in full,
// AWAY; empty: there nothing is measured, sent or said. A build for a test names another one for all: VISITS=http://localhost:8787/visit node tools/build.mjs
const AWAY = 'https://iran-scenes.moparo.workers.dev/visit', here = typeof location !== 'undefined' && location.hostname.endsWith('.workers.dev') ? `${location.origin}/visit` : '';
export const RECEIVER = (typeof __VISITS__ === 'undefined' ? '' : __VISITS__) || here || AWAY;
