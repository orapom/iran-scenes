// The species: shape (outline of the body in side view, its width, fins), skin (painted, see paint.js), how they swim
// and how they live. Lengths in metres; outlines in body lengths (u 0 = snout .. 1 = tail tip, y up). Shapes and
// colours were drawn from reference photos of each species (looked at, never copied).
//
// body: either the generator's numbers  hd (greatest depth / L), at (u of greatest depth), sn (snout depth / hd),
//   pd (depth at the caudal peduncle / L), uP (u of the caudal base), ts (share of the depth above the midline),
//   mouth (the same at the snout: > 0.5 an underslung mouth), wr (width / depth), wTail, p1/p2 (fullness), hump, sag
//   or explicit outlines  top, bot, w: [[u, y], ...]  (dolphins, turtle)
// fins: dorsal / anal: [{ u: [u0, u1], h, hs: [[t, h], ...] (shape along the base, h relative), rake }]
//   caudal: { type: fork | round | truncate | lunate | hetero, h (half height / L), fork }
//   pect / pelv: { u, y (0 belly .. 1 back), len, w, out, droop, shape: round | pointed | flipper, plane: 'h' }
//   barbels: { u, len, n }   fluke: { poly }   extra: [poly, ...]
// swim: style (lateral | dorso | turtle | jelly), env (tail-wave envelope c0 + c1 s + c2 s^2), k (wave number over the
//   body), amp (tail amplitude / L at cruise), speed [hover, cruise, burst] m/s, pect (pectoral flutter), agility
// life: mode (default way of moving), depth [m below the surface], school (spacing in body lengths), rise / jump rates

const lateral = (o) => ({ style: 'lateral', env: [0.1, -0.4, 1.3], k: 6.0, amp: 0.1, agility: 3, pect: 0.12, ...o });

export const SPECIES = {
  // ======================================================== Persian Gulf reef
  parrotfish: {
    en: 'Blue-barred parrotfish', fa: 'طوطی‌ماهی', latin: 'Scarus ghobban', L: 0.45, where: 'gulf-reef',
    body: { hd: 0.33, at: 0.4, sn: 0.55, pd: 0.13, uP: 0.8, ts: 0.56, mouth: 0.42, wr: 0.45, p1: 2.2, nose: 0.06 },
    fins: {
      dorsal: [{ u: [0.27, 0.74], h: 0.07, hs: [[0, 0], [0.04, 0.8], [0.5, 0.85], [0.95, 1], [1.02, 0]] }],
      anal: [{ u: [0.6, 0.75], h: 0.07, hs: [[0, 0], [0.08, 0.9], [0.9, 1], [1.02, 0]] }],
      caudal: { type: 'lunate', h: 0.17 },
      pect: { u: 0.3, y: 0.45, len: 0.12, w: 0.07, out: 0.55, droop: 0.05 },
      pelv: { u: 0.38, y: 0.05, len: 0.07, w: 0.03, out: 0.3, droop: 0.6, shape: 'pointed' },
    },
    swim: lateral({ env: [0.04, -0.2, 0.9], amp: 0.05, speed: [0, 0.35, 1.5], pect: 0.7, labriform: true }),
    life: { mode: 'reef', depth: [1, 12], graze: 0.08 },
    roughness: 0.45,
    paint(P) {   // terminal phase: blue-green, every scale edged salmon; a salmon and blue head; fins salmon with blue rims
      P.body([[0, '#1f7d6e'], [0.45, '#2f9a86'], [0.8, '#4bae94'], [1, '#7bc0a2']]);
      P.scales({ rows: 9, cols: 26, color: '#e7987a', alpha: 0.8, width: 2.4, u: [0.22, 0.8] });
      P.rect(0, 0.2, 0, 1, '#2a8e8a', 0.6);
      P.stripe(0.62, 0.03, '#e49a7a', 0.9, [0.02, 0.18]); P.stripe(0.8, 0.03, '#e49a7a', 0.9, [0.01, 0.16]); P.stripe(0.45, 0.025, '#e49a7a', 0.7, [0.06, 0.15]);
      P.rect(0, 0.035, 0.5, 1, '#d9ece0', 0.9);   // the beak
      P.eye(0.12, 0.33, 0.012, { iris: '#d6a05a', ring: '#e49a7a' });
      P.gill(0.21, '#0c3c36', 0.35);
      P.fins('#d98b6c'); P.finRect(0, 1, 0.12, 0.6, '#2fa3a0', 0.95); P.finRect(0, 1, -0.6, -0.14, '#2fa3a0', 0.95);
      P.finPoly([[0.82, 0.05], [1, 0.2], [1, -0.2], [0.82, -0.05]], '#2a9a90', 0.75);
      P.finRays('#7a3e2e', 0.15);
      P.pair([[0, '#4c9f96'], [0.5, '#7fb6a5'], [1, '#e2a083']]);
      P.grain(0.05);
    },
  },
  butterflyfish: {
    en: 'Black-spotted butterflyfish', fa: 'پروانه‌ماهی خال‌سیاه', latin: 'Chaetodon nigropunctatus', L: 0.13, where: 'gulf-reef',
    body: { hd: 0.6, at: 0.45, sn: 0.144, pd: 0.17, uP: 0.82, ts: 0.5, mouth: 0.48, wr: 0.2, p1: 1.4, p2: 0.9, nose: 0.03 },
    fins: {
      dorsal: [{ u: [0.27, 0.8], h: 0.11, hs: [[0, 0], [0.1, 0.5], [0.5, 0.7], [0.85, 1.05], [0.98, 0.7], [1.01, 0]], rake: 0.3 }],
      anal: [{ u: [0.5, 0.8], h: 0.13, hs: [[0, 0], [0.15, 0.6], [0.75, 1.05], [0.97, 0.6], [1.01, 0]], rake: 0.3 }],
      caudal: { type: 'truncate', h: 0.15 },
      pect: { u: 0.38, y: 0.38, len: 0.11, w: 0.06, out: 0.5, droop: 0.15 },
      pelv: { u: 0.42, y: 0.02, len: 0.1, w: 0.04, out: 0.2, droop: 0.8, shape: 'pointed' },
    },
    swim: lateral({ env: [0.03, -0.15, 0.8], amp: 0.05, speed: [0, 0.18, 0.9], pect: 0.9, labriform: true, agility: 5 }),
    life: { mode: 'reef', depth: [1, 10], pairs: true },
    roughness: 0.55,
    paint(P) {   // dusky grey-brown with many small black spots, a pale face behind a dark eye band, a yellowish tail rim
      P.body([[0, '#4a4438'], [0.5, '#5b5446'], [1, '#6b6455']]);
      P.spots({ u: [0.2, 0.82], v: [0.02, 0.98], r: 0.0055, n: 1300, color: '#16130f', alpha: 0.85 });
      P.rect(0, 0.18, 0, 1, '#8d8574', 0.85);
      P.bar(0.08, 0.13, '#1a1612', 0.95, 0.02);
      P.eye(0.11, 0.38, 0.016, { iris: '#1a1612', pupil: '#050505' });
      P.rect(0, 0.04, 0.35, 0.7, '#6f6656', 1);
      P.fins('#3e382f'); P.finSpots({ u: [0.3, 0.82], y: [-0.4, 0.4], r: 0.004, n: 500, color: '#14110d', alpha: 0.7 });
      P.finPoly([[0.92, 0.2], [1, 0.2], [1, -0.2], [0.92, -0.2]], '#d8c26a', 0.9);
      P.finRect(0.6, 0.85, 0.35, 0.6, '#2a2520', 0.8); P.finRect(0.6, 0.85, -0.6, -0.37, '#2a2520', 0.8);
      P.pair([[0, '#6b6455'], [1, '#c9bf9a']]);
      P.grain(0.04);
    },
  },
  bannerfish: {
    en: 'Pennant coralfish', fa: 'پرچم‌ماهی', latin: 'Heniochus acuminatus', L: 0.2, where: 'gulf-reef',
    body: { hd: 0.62, at: 0.42, sn: 0.128, pd: 0.15, uP: 0.82, ts: 0.55, mouth: 0.45, wr: 0.2, p1: 1.3, p2: 0.95, nose: 0.03 },
    fins: {
      dorsal: [{ u: [0.22, 0.78], h: 0.1, hs: [[0, 0], [0.06, 0.6], [0.4, 0.6], [0.6, 0.9], [0.9, 0.8], [1.01, 0]], rake: 0.2 }],
      anal: [{ u: [0.5, 0.8], h: 0.15, hs: [[0, 0], [0.2, 0.6], [0.7, 1], [0.95, 0.6], [1.01, 0]], rake: 0.3 }],
      caudal: { type: 'truncate', h: 0.14 },
      pect: { u: 0.36, y: 0.38, len: 0.1, w: 0.05, out: 0.5, droop: 0.15 },
      pelv: { u: 0.4, y: 0.02, len: 0.12, w: 0.04, out: 0.15, droop: 0.9, shape: 'pointed' },
      // the long white pennant of the fourth dorsal spine, sweeping back
      extra: [[[0.3, 0.3], [0.33, 0.5], [0.45, 0.58], [0.62, 0.6], [0.85, 0.55], [0.86, 0.53], [0.62, 0.565], [0.45, 0.545], [0.35, 0.47], [0.33, 0.3]]],
    },
    swim: lateral({ env: [0.03, -0.15, 0.8], amp: 0.05, speed: [0, 0.2, 0.9], pect: 0.9, labriform: true, agility: 4 }),
    life: { mode: 'reef', depth: [2, 15], pairs: true },
    roughness: 0.5,
    paint(P) {   // white with two broad black oblique bands; yellow soft dorsal and tail; black pelvic fins
      P.body([[0, '#f2f1ea'], [1, '#e7e5dc']]);
      P.poly([[0.17, 0], [0.33, 0], [0.42, 1], [0.24, 1]], '#121212');
      P.poly([[0.5, 0], [0.64, 0], [0.8, 0.95], [0.66, 1]], '#121212');
      P.rect(0.66, 0.82, 0, 0.35, '#e5c640', 0.9);
      P.bar(0.06, 0.12, '#1d1d1d', 0.9, 0.02, [0, 0.5]);
      P.ell(0.02, 0.48, 0.02, 0.06, '#2a2a2a', 0.8);
      P.eye(0.1, 0.36, 0.016, { iris: '#202020' });
      P.fins('#f4f3ec'); P.finRect(0.5, 0.82, 0.05, 0.6, '#e8c63c'); P.finRect(0.4, 0.66, -0.6, -0.05, '#141414'); P.finRect(0.66, 0.82, -0.6, -0.1, '#e8c63c', 0.6);
      P.finRect(0.82, 1, -0.6, 0.6, '#e8c63c');
      P.finRect(0.3, 0.5, 0.05, 0.6, '#1a1a1a'); P.finRect(0.3, 0.9, 0.5, 0.6, '#f8f8f2');
      P.pair([[0, '#141414'], [1, '#2a2a2a']]); P.pairRect(0, 1, 0, 0.5, '#e8e6dc', 0.0);
    },
  },
  grouper: {
    en: 'Orange-spotted grouper', fa: 'هامور', latin: 'Epinephelus coioides', L: 0.75, where: 'gulf-reef',
    body: { hd: 0.27, at: 0.36, sn: 0.3, mouthLine: 0.12, pd: 0.11, uP: 0.8, ts: 0.48, mouth: 0.4, wr: 0.62, p1: 2.0, nose: 0.05 },
    fins: {
      dorsal: [{ u: [0.3, 0.74], h: 0.09, spines: 11, hs: [[0, 0], [0.06, 0.6], [0.2, 0.75], [0.48, 0.6], [0.55, 0.72], [0.8, 1], [0.95, 0.7], [1.01, 0]] }],
      anal: [{ u: [0.62, 0.75], h: 0.1, hs: [[0, 0], [0.15, 0.7], [0.6, 1], [0.95, 0.7], [1.01, 0]] }],
      caudal: { type: 'round', h: 0.13 },
      pect: { u: 0.29, y: 0.38, len: 0.13, w: 0.1, out: 0.45, droop: 0.1 },
      pelv: { u: 0.33, y: 0.03, len: 0.1, w: 0.05, out: 0.3, droop: 0.7 },
    },
    swim: lateral({ env: [0.1, -0.45, 1.35], amp: 0.06, speed: [0, 0.25, 2.5], pect: 0.35, agility: 2 }),
    life: { mode: 'reef', depth: [2, 30], lurk: true },
    roughness: 0.7,
    paint(P) {   // tan-brown with many orange-brown spots and five faint darker oblique bars; pale belly
      P.body([[0, '#6e5f47'], [0.5, '#8d7a5c'], [0.85, '#b8a98a'], [1, '#d3c7ab']]);
      for (const [u0, u1] of [[0.2, 0.27], [0.33, 0.4], [0.46, 0.53], [0.59, 0.66], [0.72, 0.78]]) P.soft(6, () => P.bar(u0, u1, '#4c3f2c', 0.35, -0.04, [0, 0.8]));
      P.spots({ u: [0.02, 0.8], v: [0.03, 0.9], r: 0.0055, rv: 0.02, jitter: 0.25, n: 330, color: '#9c5630', alpha: 0.85 });
      P.eye(0.08, 0.3, 0.012, { iris: '#7a6440' });
      P.gill(0.25, '#3a2e20', 0.3);
      P.fins('#7b6a4f'); P.finSpots({ u: [0.3, 1], y: [-0.4, 0.4], r: 0.005, n: 700, color: '#9a5229', alpha: 0.8 }); P.finRays('#3e3424', 0.12);
      P.pair([[0, '#8a7556'], [1, '#6a5638']]); P.pairSpots({ n: 120, r: 0.006, color: '#9a5229', alpha: 0.7 });
      P.grain(0.07);
    },
  },
  snapper: {
    en: 'Blackspot snapper', fa: 'سرخو', latin: 'Lutjanus ehrenbergii', L: 0.3, where: 'gulf-reef',
    body: { hd: 0.3, at: 0.38, sn: 0.228, mouthLine: 0.075, pd: 0.1, uP: 0.8, ts: 0.6, mouth: 0.48, wr: 0.42, p1: 1.7, nose: 0.04 },
    fins: {
      dorsal: [{ u: [0.3, 0.72], h: 0.08, hs: [[0, 0], [0.08, 0.9], [0.3, 1], [0.55, 0.65], [0.6, 0.75], [0.9, 0.7], [1.01, 0]] }],
      anal: [{ u: [0.62, 0.74], h: 0.08, hs: [[0, 0], [0.2, 1], [0.8, 0.8], [1.01, 0]] }],
      caudal: { type: 'fork', h: 0.15, fork: 0.78 },
      pect: { u: 0.29, y: 0.35, len: 0.14, w: 0.05, out: 0.4, droop: 0.15, shape: 'pointed' },
      pelv: { u: 0.35, y: 0.03, len: 0.08, w: 0.035, out: 0.25, droop: 0.7, shape: 'pointed' },
    },
    swim: lateral({ amp: 0.08, speed: [0.05, 0.35, 2.2], agility: 3.5 }),
    life: { mode: 'school', depth: [2, 20], school: 1.6, loose: true },
    roughness: 0.45,
    paint(P) {   // grey-brown back, silvery flanks with four narrow yellow lines, a black spot under the soft dorsal
      P.body([[0, '#6a6458'], [0.35, '#a8a499'], [0.75, '#d9d8d0'], [1, '#eeeee8']]);
      P.scales({ rows: 16, cols: 40, color: '#5c584f', alpha: 0.18, width: 1 });
      for (const v of [0.4, 0.52, 0.64, 0.76]) P.stripe(v, 0.028, '#e0b93c', 0.9, [0.18, 0.8], 0.01);
      P.soft(1.5, () => P.ell(0.58, 0.33, 0.028, 0.08, '#151515', 0.95));
      P.eye(0.1, 0.33, 0.014, { iris: '#c2a85a' });
      P.gill(0.23, '#3a372f', 0.3);
      P.fins('#d9c37a'); P.finRect(0, 1, 0.2, 0.6, '#c9b06a', 0.6); P.finRays('#6c5c30', 0.12);
      P.pair([[0, '#e0c87a'], [1, '#efe0a8']]);
      P.grain(0.04);
    },
  },

  // ======================================================== open water: schools
  sardine: {
    en: 'Indian oil sardine', fa: 'ساردین', latin: 'Sardinella longiceps', L: 0.17, where: 'gulf-open',
    body: { hd: 0.2, at: 0.38, sn: 0.35, pd: 0.065, uP: 0.82, ts: 0.48, mouth: 0.52, wr: 0.55, p1: 1.6 },
    fins: {
      dorsal: [{ u: [0.4, 0.52], h: 0.075, hs: [[0, 0], [0.12, 1], [0.6, 0.6], [1, 0.25], [1.04, 0]] }],
      anal: [{ u: [0.68, 0.79], h: 0.025, hs: [[0, 0], [0.1, 1], [1, 0.6], [1.04, 0]] }],
      caudal: { type: 'fork', h: 0.13, fork: 0.5, lobeBend: 0.05 },
      pect: { u: 0.22, y: 0.2, len: 0.08, w: 0.03, out: 0.35, droop: 0.3, shape: 'pointed' },
      pelv: { u: 0.46, y: 0.03, len: 0.05, w: 0.02, out: 0.3, droop: 0.6, shape: 'pointed' },
    },
    swim: lateral({ env: [0.07, -0.35, 1.28], amp: 0.1, speed: [0.2, 0.6, 2.4], agility: 5 }),
    life: { mode: 'school', depth: [0.5, 20], school: 1.0 },
    roughness: 0.3, metalness: 0.25,
    paint(P) {   // blue-green back over bright silver, a faint golden line along the flank, a dark spot behind the gill
      P.body([[0, '#20465a'], [0.24, '#2f6475'], [0.3, '#9fb7bf'], [0.45, '#dde5e8'], [1, '#f4f6f6']]);
      P.stripe(0.31, 0.02, '#c8ae62', 0.55, [0.2, 0.8]);
      P.scales({ rows: 14, cols: 34, color: '#6f8a93', alpha: 0.15, width: 1 });
      P.soft(1, () => P.ell(0.22, 0.24, 0.006, 0.02, '#1a2a30', 0.8));
      P.eye(0.07, 0.36, 0.014, { iris: '#d8d8d0' });
      P.gill(0.2, '#5d7178', 0.3);
      P.fins('#a9b4b4'); P.finRect(0.82, 1, -0.6, 0.6, '#9aa8aa'); P.finPoly([[0.95, 0.14], [1, 0.14], [1, -0.14], [0.95, -0.14]], '#3c4a50', 0.7);
      P.pair([[0, '#c8d0d0'], [1, '#e8ecec']]);
      P.grain(0.03);
    },
  },
  anchovy: {
    en: 'Buccaneer anchovy', fa: 'آنچوی', latin: 'Encrasicholina punctifer', L: 0.09, where: 'gulf-open',
    body: { hd: 0.15, at: 0.36, sn: 0.45, pd: 0.055, uP: 0.83, ts: 0.5, mouth: 0.58, wr: 0.65, p1: 1.5, nose: 0.03 },
    fins: {
      dorsal: [{ u: [0.43, 0.52], h: 0.06 }],
      anal: [{ u: [0.66, 0.76], h: 0.03 }],
      caudal: { type: 'fork', h: 0.12, fork: 0.5, lobeBend: 0.05 },
      pect: { u: 0.22, y: 0.15, len: 0.07, w: 0.025, out: 0.35, droop: 0.3, shape: 'pointed' },
    },
    swim: lateral({ env: [0.07, -0.35, 1.28], amp: 0.11, speed: [0.15, 0.45, 1.8], agility: 6 }),
    life: { mode: 'school', depth: [0.3, 15], school: 0.9 },
    roughness: 0.25, metalness: 0.2,
    paint(P) {   // half transparent grey-green back, a broad bright silver stripe along the side, pale belly
      P.body([[0, '#5f7d78'], [0.25, '#7d9a93'], [0.32, '#d8e2e2'], [0.5, '#eef3f3'], [0.56, '#b9c6c4'], [1, '#d5dcda']]);
      P.stripe(0.43, 0.12, '#f4f8f8', 0.85, [0.15, 0.82]);
      P.eye(0.07, 0.36, 0.016, { iris: '#e8e8e0' });
      P.fins('#b8c2c0'); P.pair([[0, '#cfd6d4'], [1, '#e4e8e8']]);
    },
  },
  kilka: {
    en: 'Caspian kilka', fa: 'کیلکا', latin: 'Clupeonella cultriventris', L: 0.1, where: 'caspian',
    body: { hd: 0.22, at: 0.4, sn: 0.35, pd: 0.065, uP: 0.82, ts: 0.44, mouth: 0.48, wr: 0.45, p1: 1.6 },
    fins: {
      dorsal: [{ u: [0.42, 0.53], h: 0.07 }],
      anal: [{ u: [0.66, 0.79], h: 0.03 }],
      caudal: { type: 'fork', h: 0.13, fork: 0.5, lobeBend: 0.05 },
      pect: { u: 0.22, y: 0.18, len: 0.07, w: 0.025, out: 0.35, droop: 0.3, shape: 'pointed' },
    },
    swim: lateral({ env: [0.07, -0.35, 1.28], amp: 0.1, speed: [0.15, 0.45, 1.8], agility: 6 }),
    life: { mode: 'school', depth: [0.5, 20], school: 0.95 },
    roughness: 0.3, metalness: 0.25,
    paint(P) {   // greenish-blue back, silver sides, a keeled white belly
      P.body([[0, '#3a5a5c'], [0.26, '#5f7f7d'], [0.33, '#c9d4d4'], [1, '#f2f4f2']]);
      P.scales({ rows: 12, cols: 30, color: '#6b7f80', alpha: 0.15, width: 1 });
      P.eye(0.07, 0.36, 0.015, { iris: '#d8d8d0' });
      P.fins('#aeb8b6'); P.pair([[0, '#cdd4d2'], [1, '#e2e6e4']]);
    },
  },
  mullet: {
    en: 'Mullet', fa: 'کفال', latin: 'Planiliza / Chelon', L: 0.35, where: 'gulf-open, caspian, wetland',
    body: { hd: 0.2, at: 0.33, sn: 0.33, pd: 0.08, uP: 0.82, ts: 0.45, mouth: 0.44, wr: 0.8, p1: 2.2, nose: 0.05, wTail: 0.45 },
    fins: {
      dorsal: [{ u: [0.38, 0.45], h: 0.075, hs: [[0, 0], [0.1, 1], [0.4, 0.8], [0.8, 0.45], [1.04, 0]] }, { u: [0.58, 0.66], h: 0.065, hs: [[0, 0], [0.12, 1], [0.8, 0.45], [1.04, 0]] }],
      anal: [{ u: [0.59, 0.68], h: 0.055, hs: [[0, 0], [0.15, 1], [0.8, 0.45], [1.04, 0]] }],
      caudal: { type: 'fork', h: 0.135, fork: 0.72 },
      pect: { u: 0.24, y: 0.72, len: 0.1, w: 0.04, out: 0.35, droop: -0.05, shape: 'pointed' },
      pelv: { u: 0.38, y: 0.03, len: 0.07, w: 0.03, out: 0.3, droop: 0.6, shape: 'pointed' },
    },
    swim: lateral({ amp: 0.09, speed: [0.1, 0.5, 2.6], agility: 3.5 }),
    life: { mode: 'jump', depth: [0.2, 3], school: 1.4, jump: 0.012, rise: 0.02 },
    roughness: 0.35, metalness: 0.15,
    paint(P) {   // grey-olive back, silver sides with six or seven dark lines along the scale rows, a white belly
      P.body([[0, '#4f5d5d'], [0.3, '#7c8888'], [0.5, '#b9c2c2'], [0.75, '#dfe4e3'], [1, '#f1f3f2']]);
      P.scales({ rows: 12, cols: 30, color: '#4c5656', alpha: 0.22, width: 1.2 });
      for (let k = 0; k < 7; k++) P.stripe(0.12 + k * 0.075, 0.018, '#55605f', 0.45, [0.2, 0.82]);
      P.soft(2, () => P.ell(0.15, 0.48, 0.02, 0.05, '#c9a54a', 0.55));   // the golden gill spot
      P.rect(0, 0.08, 0, 0.3, '#56605f', 0.7);
      P.eye(0.075, 0.34, 0.014, { iris: '#cfc9b0' });
      P.gill(0.19, '#3e4747', 0.3);
      P.fins('#7f8c8c'); P.finRays('#3c4545', 0.12); P.finPoly([[0.95, 0.14], [1, 0.14], [1, -0.14], [0.95, -0.14]], '#4c5656', 0.6);
      P.pair([[0, '#93a0a0'], [1, '#5d6868']]);
      P.grain(0.04);
    },
  },

  // ======================================================== Caspian
  sturgeon: {
    en: 'Persian sturgeon', fa: 'تاس‌ماهی ایرانی', latin: 'Acipenser persicus', L: 1.6, where: 'caspian',
    body: { hd: 0.12, at: 0.34, sn: 0.12, pd: 0.035, uP: 0.8, ts: 0.55, mouth: 0.75, wr: 1.05, p1: 1.4, p2: 1.1, nose: 0.02, ex: 2.6 },
    fins: {
      dorsal: [{ u: [0.64, 0.72], h: 0.05, hs: [[0, 0], [0.25, 1], [0.7, 0.6], [1.02, 0]], rake: 0.4 }],
      anal: [{ u: [0.68, 0.74], h: 0.04, hs: [[0, 0], [0.3, 1], [1.02, 0]], rake: 0.4 }],
      caudal: { type: 'hetero', h: 0.11, up: 1.0 },
      pect: { u: 0.23, y: 0.12, len: 0.1, w: 0.05, out: 1.0, droop: 0.15, shape: 'pointed' },
      pelv: { u: 0.56, y: 0.05, len: 0.05, w: 0.03, out: 0.6, droop: 0.3 },
      barbels: { u: 0.065, len: 0.03, n: 4 },
    },
    swim: lateral({ env: [0.2, -0.4, 1.2], k: 7.5, amp: 0.07, speed: [0.1, 0.45, 1.5], agility: 1.2, pect: 0.1 }),
    life: { mode: 'bottom', depth: [2, 40], cruise: true },
    roughness: 0.6,
    paint(P) {   // dark grey-olive back with five rows of pale bony plates; lighter grey flanks; cream belly; grey-blue snout
      P.body([[0, '#3f443f'], [0.35, '#5b5f58'], [0.55, '#8c8a7c'], [0.72, '#d9d2bd'], [1, '#ece5d0']]);
      P.rect(0, 0.12, 0, 0.6, '#58626a', 0.6);
      const plates = (v, n, r) => { for (let k = 0; k < n; k++) { const u = 0.2 + (k / n) * 0.6; P.poly([[u - r, v], [u, v - r * 2.5], [u + r, v], [u, v + r * 2.5]], '#d6cfb6', 0.9); P.ell(u, v, r * 0.3, r * 0.7, '#9a937c', 0.8); } };
      plates(0.02, 13, 0.012); plates(0.5, 34, 0.007); plates(0.9, 11, 0.008);
      P.scales({ rows: 30, cols: 90, color: '#2b2e2a', alpha: 0.12, width: 1, u: [0.12, 0.8] });
      P.eye(0.1, 0.24, 0.005, { iris: '#7c7c6a' });
      P.gill(0.2, '#2a2d29', 0.35);
      P.fins('#4b4d46'); P.finRect(0.85, 1, -0.6, 0.6, '#555851'); P.finRays('#2b2d29', 0.15);
      P.pair([[0, '#6b6b5e'], [1, '#4a4b44']]);
      P.grain(0.07);
    },
  },
  kutum: {
    en: 'Caspian kutum', fa: 'ماهی سفید', latin: 'Rutilus kutum', L: 0.45, where: 'caspian',
    body: { hd: 0.24, at: 0.38, sn: 0.38, pd: 0.08, uP: 0.81, ts: 0.55, mouth: 0.52, wr: 0.5, p1: 1.7 },
    fins: {
      dorsal: [{ u: [0.43, 0.53], h: 0.1, hs: [[0, 0], [0.08, 1], [0.5, 0.65], [1, 0.3], [1.04, 0]] }],
      anal: [{ u: [0.66, 0.75], h: 0.07, hs: [[0, 0], [0.1, 1], [1, 0.4], [1.04, 0]] }],
      caudal: { type: 'fork', h: 0.14, fork: 0.62 },
      pect: { u: 0.24, y: 0.18, len: 0.1, w: 0.04, out: 0.35, droop: 0.3, shape: 'pointed' },
      pelv: { u: 0.45, y: 0.04, len: 0.08, w: 0.035, out: 0.3, droop: 0.6, shape: 'pointed' },
    },
    swim: lateral({ env: [0.12, -0.45, 1.33], amp: 0.09, speed: [0.1, 0.45, 2.0], agility: 3 }),
    life: { mode: 'school', depth: [0.5, 10], school: 1.8, loose: true, rise: 0.008 },
    roughness: 0.35, metalness: 0.2,
    paint(P) {   // dark grey-green back, bright silver sides with large scales, white belly; grey dorsal and tail, orange-tinged lower fins
      P.body([[0, '#36423f'], [0.25, '#5d6a66'], [0.4, '#b5bdbb'], [0.7, '#e4e8e6'], [1, '#f4f5f3']]);
      P.scales({ rows: 11, cols: 30, color: '#404a48', alpha: 0.32, width: 1.6 });
      P.stripe(0.4, 0.01, '#4a5553', 0.5, [0.22, 0.8]);
      P.eye(0.08, 0.33, 0.014, { iris: '#d4c8a0' });
      P.gill(0.21, '#2f3735', 0.3);
      P.fins('#4b5452'); P.finRect(0.6, 0.8, -0.6, -0.02, '#b08a64', 0.8); P.finRays('#262c2b', 0.15);
      P.pair([[0, '#c49c72'], [1, '#a07a58']]);
      P.grain(0.04);
    },
  },

  // ======================================================== rivers and wetlands
  carp: {
    en: 'Common carp', fa: 'کپور', latin: 'Cyprinus carpio', L: 0.55, where: 'river, wetland',
    body: { hd: 0.28, at: 0.38, sn: 0.42, pd: 0.1, uP: 0.8, ts: 0.6, mouth: 0.55, wr: 0.56, p1: 1.9 },
    fins: {
      dorsal: [{ u: [0.37, 0.67], h: 0.11, hs: [[0, 0], [0.05, 1], [0.2, 0.62], [0.9, 0.38], [1.02, 0]] }],
      anal: [{ u: [0.67, 0.75], h: 0.09, hs: [[0, 0], [0.12, 1], [1, 0.45], [1.03, 0]] }],
      caudal: { type: 'fork', h: 0.15, fork: 0.7 },
      pect: { u: 0.25, y: 0.14, len: 0.11, w: 0.06, out: 0.4, droop: 0.35 },
      pelv: { u: 0.46, y: 0.04, len: 0.09, w: 0.05, out: 0.35, droop: 0.6 },
      barbels: { u: 0.035, len: 0.025, n: 2 },
    },
    swim: lateral({ env: [0.14, -0.5, 1.36], amp: 0.08, speed: [0, 0.35, 1.8], agility: 2.2 }),
    life: { mode: 'single', depth: [0.3, 4], rise: 0.01, browse: 0.05 },
    roughness: 0.4, metalness: 0.15,
    paint(P) {   // olive-bronze back, golden-bronze flanks with every big scale dark-edged, a pale yellow belly; red-orange lower fins
      P.body([[0, '#3f3a22'], [0.3, '#6e6131'], [0.5, '#a48641'], [0.8, '#cbb070'], [1, '#e0d0a0']]);
      P.scales({ rows: 9, cols: 24, color: '#2e2510', alpha: 0.55, width: 2.2, fill: '#d6b25a', fillAlpha: 0.12 });
      P.eye(0.07, 0.3, 0.012, { iris: '#c8a040' });
      P.gill(0.2, '#2f2810', 0.4);
      P.rect(0, 0.04, 0.4, 1, '#b08a4a', 0.6);
      P.fins('#5a4f30'); P.finRect(0.6, 1, -0.6, -0.03, '#b0613a', 0.75); P.finRect(0.85, 1, -0.6, 0.6, '#6c5530', 0.5); P.finRays('#2c2410', 0.18);
      P.pair([[0, '#b8804a'], [1, '#a2603a']]);
      P.grain(0.06);
    },
  },
  barbel: {
    en: 'Shabout barbel', fa: 'شیربت', latin: 'Arabibarbus grypus', L: 0.7, where: 'river (Karun)',
    body: { hd: 0.2, at: 0.36, sn: 0.36, pd: 0.075, uP: 0.81, ts: 0.56, mouth: 0.62, wr: 0.55, p1: 1.6 },
    fins: {
      dorsal: [{ u: [0.42, 0.52], h: 0.12, hs: [[0, 0], [0.12, 1], [0.6, 0.55], [1, 0.25], [1.04, 0]] }],
      anal: [{ u: [0.68, 0.75], h: 0.08, hs: [[0, 0], [0.1, 1], [1, 0.4], [1.04, 0]] }],
      caudal: { type: 'fork', h: 0.15, fork: 0.6 },
      pect: { u: 0.23, y: 0.14, len: 0.1, w: 0.04, out: 0.4, droop: 0.3, shape: 'pointed' },
      pelv: { u: 0.45, y: 0.04, len: 0.08, w: 0.035, out: 0.3, droop: 0.6, shape: 'pointed' },
      barbels: { u: 0.03, len: 0.03, n: 4 },
    },
    swim: lateral({ env: [0.12, -0.45, 1.33], amp: 0.08, speed: [0, 0.4, 2.2], agility: 2.2 }),
    life: { mode: 'single', depth: [0.4, 5], rise: 0.004 },
    roughness: 0.4, metalness: 0.15,
    paint(P) {   // olive-grey back, silver-bronze sides, white belly; pinkish-grey tail, orange-pink lower fins
      P.body([[0, '#4a4b3a'], [0.3, '#7c7a62'], [0.45, '#bdb59a'], [0.75, '#e2ddcc'], [1, '#f2efe6']]);
      P.scales({ rows: 12, cols: 34, color: '#3e3d2e', alpha: 0.3, width: 1.4 });
      P.eye(0.08, 0.32, 0.011, { iris: '#c9b680' });
      P.gill(0.21, '#33321f', 0.35);
      P.fins('#7b7362'); P.finRect(0.6, 0.8, -0.6, -0.02, '#c58e74', 0.85); P.finRect(0.82, 1, -0.6, 0.6, '#9e857a', 0.7); P.finRays('#3b352a', 0.15);
      P.pair([[0, '#d09a7a'], [1, '#b47a60']]);
      P.grain(0.05);
    },
  },
  capoeta: {
    en: 'Siah mahi (Capoeta)', fa: 'سیاه‌ماهی', latin: 'Capoeta aculeata', L: 0.22, where: 'river (Zayandeh)',
    body: { hd: 0.24, at: 0.38, sn: 0.4, pd: 0.085, uP: 0.81, ts: 0.57, mouth: 0.62, wr: 0.55, p1: 1.7 },
    fins: {
      dorsal: [{ u: [0.42, 0.53], h: 0.1, hs: [[0, 0], [0.1, 1], [0.6, 0.6], [1, 0.3], [1.04, 0]] }],
      anal: [{ u: [0.67, 0.75], h: 0.07 }],
      caudal: { type: 'fork', h: 0.14, fork: 0.62 },
      pect: { u: 0.23, y: 0.14, len: 0.1, w: 0.04, out: 0.4, droop: 0.3 },
      pelv: { u: 0.45, y: 0.04, len: 0.08, w: 0.035, out: 0.3, droop: 0.6 },
      barbels: { u: 0.03, len: 0.02, n: 2 },
    },
    swim: lateral({ env: [0.12, -0.45, 1.33], amp: 0.09, speed: [0.05, 0.35, 1.6], agility: 3.5 }),
    life: { mode: 'school', depth: [0.2, 2], school: 1.5, loose: true, rise: 0.006 },
    roughness: 0.5,
    paint(P) {   // dark olive-green back, greenish-bronze flanks finely speckled black, a pale belly
      P.body([[0, '#2e3424'], [0.3, '#4e5638'], [0.55, '#8a8a62'], [0.8, '#c8c2a0'], [1, '#dcd6be']]);
      P.spots({ u: [0.1, 0.8], v: [0.05, 0.7], r: 0.0035, n: 700, color: '#15170f', alpha: 0.6 });
      P.scales({ rows: 12, cols: 32, color: '#20241a', alpha: 0.25, width: 1.2 });
      P.eye(0.08, 0.32, 0.013, { iris: '#b8a870' });
      P.fins('#4a4c3a'); P.finRays('#1d1f16', 0.15);
      P.pair([[0, '#8a7c5a'], [1, '#6a5e44']]);
      P.grain(0.05);
    },
  },
  pike: {
    en: 'Northern pike', fa: 'اردک‌ماهی', latin: 'Esox lucius', L: 0.65, where: 'wetland (Anzali)',
    body: { hd: 0.13, at: 0.55, sn: 0.22, pd: 0.07, uP: 0.84, ts: 0.48, mouth: 0.48, wr: 0.62, p1: 1.2, p2: 1.4, nose: 0.02 },
    fins: {
      dorsal: [{ u: [0.67, 0.79], h: 0.08, hs: [[0, 0], [0.15, 0.7], [0.7, 1], [0.95, 0.6], [1.03, 0]] }],
      anal: [{ u: [0.69, 0.8], h: 0.07, hs: [[0, 0], [0.15, 0.7], [0.7, 1], [0.95, 0.6], [1.03, 0]] }],
      caudal: { type: 'fork', h: 0.11, fork: 0.72 },
      pect: { u: 0.21, y: 0.12, len: 0.08, w: 0.04, out: 0.4, droop: 0.3 },
      pelv: { u: 0.5, y: 0.03, len: 0.07, w: 0.035, out: 0.35, droop: 0.6 },
    },
    swim: lateral({ env: [0.1, -0.45, 1.35], amp: 0.07, speed: [0, 0.2, 3.5], agility: 2 }),
    life: { mode: 'single', depth: [0.3, 3], lurk: true },
    roughness: 0.45,
    paint(P) {   // olive-green, rows of pale bean-shaped spots, a cream belly; fins mottled dark on red-brown
      P.body([[0, '#30381f'], [0.35, '#55613a'], [0.65, '#8a9060'], [0.85, '#d6d2b0'], [1, '#ebe6cc']]);
      P.spots({ u: [0.15, 0.82], v: [0.12, 0.7], r: 0.009, rv: 0.012, n: 260, color: '#c8c88e', alpha: 0.6 });
      P.eye(0.1, 0.25, 0.01, { iris: '#c8b050' });
      P.gill(0.22, '#232b15', 0.35);
      P.fins('#7a5c38'); P.finSpots({ u: [0.6, 1], y: [-0.4, 0.4], r: 0.008, n: 200, color: '#2a2414', alpha: 0.75 });
      P.pair([[0, '#9a7a50'], [1, '#7a5a38']]);
      P.grain(0.06);
    },
  },

  // ======================================================== mammals and reptiles
  humpbackDolphin: {
    en: 'Indian Ocean humpback dolphin', fa: 'دلفین گوژپشت', latin: 'Sousa plumbea', L: 2.5, where: 'gulf-open (coast)', kind: 'dolphin',
    body: {
      uP: 0.86, ex: 2.0,
      top: [[0, 0.007], [0.08, 0.016], [0.13, 0.035], [0.2, 0.068], [0.3, 0.09], [0.4, 0.105], [0.47, 0.13], [0.53, 0.125], [0.6, 0.095], [0.72, 0.06], [0.82, 0.03], [0.86, 0.018]],
      bot: [[0, -0.007], [0.08, -0.016], [0.13, -0.03], [0.2, -0.06], [0.32, -0.095], [0.45, -0.1], [0.58, -0.085], [0.7, -0.055], [0.8, -0.03], [0.86, -0.012]],
      w: [[0, 0.006], [0.08, 0.016], [0.15, 0.035], [0.25, 0.075], [0.38, 0.095], [0.55, 0.08], [0.7, 0.04], [0.8, 0.018], [0.86, 0.01]],
    },
    fins: {
      dorsal: [{ u: [0.43, 0.53], h: 0.055, hs: [[0, 0], [0.3, 0.6], [0.55, 1], [0.75, 0.6], [1.02, 0]], rake: 0.2 }],
      fluke: { poly: [[0.84, 0.01], [0.92, 0.07], [1, 0.14], [0.99, 0.11], [0.955, 0.0], [0.99, -0.11], [1, -0.14], [0.92, -0.07], [0.84, -0.01]] },
      pect: { u: 0.24, y: 0.25, len: 0.15, w: 0.06, out: 0.6, droop: 0.5, shape: 'pointed' },
    },
    swim: { style: 'dorso', env: [0.03, -0.2, 1.1], k: 4.0, amp: 0.06, speed: [0.5, 1.6, 6], agility: 1.5, pect: 0 },
    eye: [0.13, 0.5, 0.0055, { iris: '#1c1a18' }], mouthLine: [0.012, 0.11, 0.5, 0.56],
    life: { mode: 'pod', depth: [0.6, 6], breathe: [25, 45] },
    roughness: 0.35,
    paint(P) {   // even grey, darker above; adults pale and pinkish on the beak, the hump and the dorsal fin, with fine speckles
      P.body([[0, '#5b6167'], [0.4, '#737a80'], [0.75, '#a8a8a8'], [1, '#c9bdb8']]);
      P.soft(8, () => { P.ell(0.48, 0.0, 0.08, 0.12, '#b9a8a2', 0.6); P.rect(0, 0.1, 0, 1, '#bfaaa2', 0.65); });
      P.spots({ u: [0.1, 0.8], v: [0, 1], r: 0.002, n: 900, color: '#d8c6c0', alpha: 0.5 });
      P.ell(0.13, 0.42, 0.006, 0.016, '#141414'); P.soft(3, () => P.ell(0.13, 0.42, 0.012, 0.03, '#2a2a2a', 0.5));
      P.stripe(0.62, 0.02, '#4a4f54', 0.5, [0.0, 0.1]);
      P.fins('#646a70'); P.finRect(0.4, 0.56, 0.05, 0.6, '#b4a39e', 0.75);
      P.pair([[0, '#6c7278'], [1, '#5a5f64']]);
      P.grain(0.04);
    },
  },
  bottlenoseDolphin: {
    en: 'Indo-Pacific bottlenose dolphin', fa: 'دلفین بینی‌بطری', latin: 'Tursiops aduncus', L: 2.4, where: 'gulf-open', kind: 'dolphin',
    body: {
      uP: 0.86, ex: 2.0,
      top: [[0, 0.004], [0.05, 0.012], [0.08, 0.03], [0.13, 0.07], [0.22, 0.095], [0.35, 0.11], [0.45, 0.11], [0.6, 0.09], [0.72, 0.06], [0.82, 0.03], [0.86, 0.018]],
      bot: [[0, -0.004], [0.05, -0.014], [0.1, -0.035], [0.2, -0.08], [0.35, -0.1], [0.48, -0.095], [0.6, -0.075], [0.72, -0.048], [0.8, -0.028], [0.86, -0.012]],
      w: [[0, 0.003], [0.05, 0.014], [0.1, 0.045], [0.2, 0.08], [0.35, 0.1], [0.5, 0.085], [0.65, 0.05], [0.78, 0.02], [0.86, 0.01]],
    },
    fins: {
      dorsal: [{ u: [0.4, 0.55], h: 0.11, hs: [[0, 0], [0.35, 0.5], [0.65, 0.9], [0.85, 1.05], [0.8, 0.6], [0.9, 0.2], [1.02, 0]], rake: 0.5 }],
      fluke: { poly: [[0.84, 0.01], [0.92, 0.07], [1, 0.14], [0.99, 0.11], [0.955, 0.0], [0.99, -0.11], [1, -0.14], [0.92, -0.07], [0.84, -0.01]] },
      pect: { u: 0.22, y: 0.25, len: 0.16, w: 0.06, out: 0.6, droop: 0.5, shape: 'pointed' },
    },
    swim: { style: 'dorso', env: [0.03, -0.2, 1.1], k: 4.0, amp: 0.06, speed: [0.5, 2.0, 8], agility: 2, pect: 0 },
    eye: [0.115, 0.5, 0.0055, { iris: '#1c1a18' }], mouthLine: [0.012, 0.1, 0.5, 0.56],
    life: { mode: 'pod', depth: [0.6, 8], breathe: [20, 40], leap: 0.004 },
    roughness: 0.3,
    paint(P) {   // a dark grey cape on the back, medium grey sides, a pale belly with small dark speckles (adults)
      P.body([[0, '#3b4148'], [0.3, '#4d545c'], [0.45, '#7a8188'], [0.7, '#b9bcbf'], [1, '#dedcda']]);
      P.soft(10, () => P.poly([[0.12, 0], [0.4, 0], [0.62, 0], [0.5, 0.3], [0.3, 0.35], [0.15, 0.25]], '#30353b', 0.7));
      P.spots({ u: [0.25, 0.65], v: [0.75, 1], r: 0.002, n: 300, color: '#3a3f44', alpha: 0.6 });
      P.ell(0.11, 0.42, 0.006, 0.016, '#141414'); P.soft(4, () => P.stripe(0.45, 0.06, '#40464c', 0.5, [0.1, 0.24]));
      P.fins('#3d434a'); P.pair([[0, '#4a5057'], [1, '#3a3f45']]);
      P.grain(0.04);
    },
  },
  greenTurtle: {
    en: 'Green sea turtle', fa: 'لاک‌پشت سبز', latin: 'Chelonia mydas', L: 1.0, where: 'gulf-reef, gulf-open', kind: 'turtle',
    body: {
      uP: 0.98, ex: 2.6,
      top: [[0, 0.03], [0.06, 0.08], [0.2, 0.15], [0.4, 0.18], [0.6, 0.16], [0.8, 0.1], [0.92, 0.05], [0.98, 0.02]],
      bot: [[0, -0.01], [0.06, -0.035], [0.2, -0.05], [0.5, -0.055], [0.8, -0.04], [0.92, -0.025], [0.98, -0.01]],
      w: [[0, 0.06], [0.06, 0.24], [0.2, 0.37], [0.38, 0.41], [0.6, 0.37], [0.8, 0.26], [0.92, 0.14], [0.98, 0.04]],
    },
    head: { L: 0.24, back: 0.05, top: [[0, 0.01], [0.1, 0.12], [0.3, 0.2], [0.55, 0.19], [0.8, 0.14], [1, 0.12]], bot: [[0, -0.03], [0.1, -0.1], [0.3, -0.15], [0.6, -0.15], [1, -0.12]], w: [[0, 0.03], [0.1, 0.1], [0.3, 0.18], [0.6, 0.17], [1, 0.14]], uP: 1 },
    fins: {
      pect: { u: 0.15, y: 0.4, len: 0.62, w: 0.15, plane: 'h', sweep: 0.35, droop: 0.05, shape: 'flipper' },
      pelv: { u: 0.8, y: 0.4, len: 0.24, w: 0.11, plane: 'h', sweep: -0.6, droop: 0.05, shape: 'round' },
    },
    swim: { style: 'turtle', env: [0, 0, 0], k: 0, amp: 0, speed: [0, 0.45, 1.8], agility: 1.2, pect: 0 },
    headEye: [0.34, 0.36, 0.055, { iris: '#2a2018' }],
    life: { mode: 'single', depth: [1, 15], breathe: [60, 120] },
    roughness: 0.55,
    paint(P) {   // olive-brown shell of thirteen scutes, each with amber and dark streaks fanning from its back edge; a yellowish-white plastron
      P.body([[0, '#4d3f22'], [0.45, '#5f4a26'], [0.5, '#c9c08e'], [1, '#e2d9a8']]);
      const scute = (u0, u1, v0, v1, seed) => {
        P.poly([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], '#5a4421', 1);
        for (let k = 0; k < 18; k++) {
          const a = (k / 18) * Math.PI - Math.PI / 2, cu = u1 - 0.005, cv = (v0 + v1) / 2;
          P.ctx.globalAlpha = 0.6; P.ctx.strokeStyle = k % 3 === 0 ? '#c09040' : k % 3 === 1 ? '#2c2010' : '#8a6a30'; P.ctx.lineWidth = 3;
          P.ctx.beginPath(); P.ctx.moveTo(P.U(cu), P.V(cv)); P.ctx.lineTo(P.U(cu - (u1 - u0) * Math.cos(a) * 1.1), P.V(cv + (v1 - v0) * 0.6 * Math.sin(a))); P.ctx.stroke();
        }
        P.ctx.globalAlpha = 0.9; P.ctx.strokeStyle = '#d8c89a'; P.ctx.lineWidth = 2; P.ctx.strokeRect(P.U(u0), P.V(v0), P.U(u1 - u0), P.V(v1 - v0)); P.ctx.globalAlpha = 1;
      };
      const vs = [[0, 0.1], [0.1, 0.33], [0.33, 0.47]];
      const us = [[[0.05, 0.25], [0.25, 0.43], [0.43, 0.61], [0.61, 0.78], [0.78, 0.95]], [[0.08, 0.3], [0.3, 0.52], [0.52, 0.74], [0.74, 0.92]], [[0.04, 0.1], [0.1, 0.2], [0.2, 0.3], [0.3, 0.4], [0.4, 0.5], [0.5, 0.6], [0.6, 0.7], [0.7, 0.8], [0.8, 0.9]]];
      vs.forEach(([v0, v1], r) => us[r].forEach(([u0, u1], i) => scute(u0, u1, v0, v1, i)));
      P.rect(0, 1, 0.47, 0.5, '#b8a878', 1);
      for (let k = 0; k < 6; k++) P.rect(0.1 + k * 0.14, 0.11 + k * 0.14, 0.5, 1, '#a8a070', 0.5);
      P.fins('#5a4a2a');
      P.pair([[0, '#6a5530'], [1, '#4a3a20']]);
      P.scales({ rows: 3, cols: 40, color: '#e0d0a0', alpha: 0.0 });
      // flippers and head: dark polygonal scales with pale seams, larger toward the leading edge
      for (let k = 0; k < 420; k++) {
        const x = P.rnd() * 512, y = 448 + P.rnd() * 64, r = 4 + P.rnd() * 7 * (1 - (y - 448) / 90);
        P.ctx.beginPath(); for (let a = 0; a < 6; a++) { const t = a / 6 * Math.PI * 2 + P.rnd() * 0.4; P.ctx.lineTo(x + Math.cos(t) * r * 1.3, y + Math.sin(t) * r * 0.8); } P.ctx.closePath();
        P.ctx.globalAlpha = 0.9; P.ctx.fillStyle = ['#4d3c1f', '#5c4826', '#3e3018', '#6a5430'][k % 4]; P.ctx.fill();
        P.ctx.strokeStyle = '#cbb98a'; P.ctx.lineWidth = 1.2; P.ctx.globalAlpha = 0.55; P.ctx.stroke(); P.ctx.globalAlpha = 1;
      }
      P.grain(0.06);
    },
  },
  moonJelly: {
    en: 'Moon jellyfish', fa: 'عروس دریایی ماه', latin: 'Aurelia aurita', L: 0.25, where: 'gulf-open', kind: 'jelly',
    jelly: { h: 0.42, flare: 0.08, lip: 0.15, fringe: 96, tent: 0.08, arms: 4, armLen: 0.5, armW: 0.05 },
    swim: { style: 'jelly', env: [0, 0, 0], k: 0, amp: 0.12, speed: [0.02, 0.06, 0.12], agility: 0.5, freq: 0.7 },
    life: { mode: 'drift', depth: [0.3, 6] },
    roughness: 0.2, opacity: 0.45,
    paint(P) {   // clear bell with a milky tinge, four pink-violet horseshoe gonads, a fringe at the rim
      P.body([[0, '#e8eef4'], [1, '#d8e2ec']]);
      for (let k = 0; k < 4; k++) {
        const a0 = k / 4 + 0.03, a1 = (k + 1) / 4 - 0.03;
        P.ctx.globalAlpha = 0.95; P.ctx.strokeStyle = '#b48ab8'; P.ctx.lineWidth = 16;
        P.ctx.beginPath(); P.ctx.moveTo(P.U(0.3), P.V(a0)); P.ctx.quadraticCurveTo(P.U(0.65), P.V((a0 + a1) / 2), P.U(0.3), P.V(a1)); P.ctx.stroke(); P.ctx.globalAlpha = 1;
      }
      for (let k = 0; k < 64; k++) P.rect(0.15, 0.95, k / 64, k / 64 + 0.003, '#ffffff', 0.25);
      P.rect(0.93, 1, 0, 1, '#f4e8f0', 0.9);
      P.fins('#efe8f0');
      P.pair([[0, '#f0f0f6'], [1, '#e0d0e8']]);
    },
  },
  crambionella: {
    en: 'Crambionella jellyfish', fa: 'عروس دریایی گنبدی', latin: 'Crambionella orsini', L: 0.2, where: 'Gulf of Oman, Hormuz (blooms)', kind: 'jelly',
    jelly: { h: 0.75, flare: 0.0, lip: 0.05, fringe: 32, tent: 0.05, arms: 8, armLen: 0.55, armW: 0.07 },
    swim: { style: 'jelly', env: [0, 0, 0], k: 0, amp: 0.1, speed: [0.03, 0.08, 0.15], agility: 0.5, freq: 1.1 },
    life: { mode: 'drift', depth: [0.3, 5] },
    roughness: 0.25, opacity: 0.65,
    paint(P) {   // a firm dome, brownish to blue-violet, with a darker rim band; thick milky-blue oral arms
      P.body([[0, '#8a7a9a'], [1, '#7c86ae']]);
      P.rect(0, 1, 0, 1, '#a89070', 0.25);
      P.rect(0.78, 0.9, 0, 1, '#4a4a78', 0.7);
      P.spots({ u: [0.1, 0.8], v: [0, 1], r: 0.006, n: 300, color: '#c8c0d8', alpha: 0.5 });
      P.fins('#c4cce4'); P.pair([[0, '#cad4ee'], [1, '#9aa8d0']]);
    },
  },
};

// where they live
export const HABITATS = {
  'gulf-reef': ['parrotfish', 'butterflyfish', 'bannerfish', 'grouper', 'snapper', 'greenTurtle'],
  'gulf-open': ['sardine', 'anchovy', 'mullet', 'humpbackDolphin', 'bottlenoseDolphin', 'greenTurtle', 'moonJelly', 'crambionella'],
  caspian: ['sturgeon', 'kutum', 'kilka', 'mullet'],
  river: ['carp', 'barbel', 'capoeta'],
  wetland: ['carp', 'pike', 'mullet'],
};
for (const [k, S] of Object.entries(SPECIES)) { S.name = k; S.kind = S.kind || 'fish'; }
