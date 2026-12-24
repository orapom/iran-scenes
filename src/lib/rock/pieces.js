// The pieces that can be set up, each read off a photo (SOURCES.md) by its script in gen/. levels: near, far. rims: edges that overhang, for a fringe of
// stalactites (dripstone.js: fringe(ctx, { line: rims[0], lip: 0 })), in the piece's own metres, as gen/flowstone.py prints them.
export const PIECES = {
  cliff: { name: { fa: 'سنگ آهک لایه‌لایهٔ زاگرس', en: 'Bedded limestone of the Zagros' }, size: { w: 10, h: 6 }, levels: [() => import('./data/cliff-0.js'), () => import('./data/cliff-1.js')] },
  flowstone: { name: { fa: 'دیوارهٔ چکیده و ستون آهکی', en: 'Dripstone wall with a column' }, size: { w: 4, h: 4 }, fine: 0.8, rough: 0.86,
    rims: [[[0.11, 2.5, 0.38], [0.27, 2.5, 0.31], [0.46, 2.62, 0.44], [0.63, 2.61, 0.46], [0.81, 2.6, 0.51], [0.91, 2.61, 0.56]], [[2.91, 3.07, 0.35], [3.05, 3.09, 0.38], [3.18, 3.17, 0.34], [3.4, 3.32, 0.33], [3.6, 3.26, 0.19], [3.81, 3.32, 0.08]], [[2.92, 2.31, 0.51], [2.99, 2.34, 0.62], [3.14, 2.39, 0.61], [3.3, 2.53, 0.4], [3.5, 2.71, 0.5], [3.59, 2.81, 0.43]]],
    levels: [() => import('./data/flowstone-0.js'), () => import('./data/flowstone-1.js')] },
};
