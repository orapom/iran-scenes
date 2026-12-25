// What a worker has worked out ahead (./index.js), by name: whoever needs it takes it from here, once, or works it out itself.
const M = new Map();
export const give = (k, v) => { M.set(k, v); };
export const made = (k, f) => { const v = M.get(k); if (v === undefined) return f(); M.delete(k); return v; };
