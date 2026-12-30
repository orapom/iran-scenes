/* global __VISITS__ */
// Where the figures of ordinary visits go (cloudflare/README.md): the whole address of the receiver, 'https://<...>.workers.dev/visit'. Empty: nothing is measured, sent or said.
// A build for a test names another one: VISITS=http://localhost:8787/visit node tools/build.mjs
export const RECEIVER = (typeof __VISITS__ === 'undefined' ? '' : __VISITS__) || '';
