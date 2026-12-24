// The grounds: which skin, how laid, which colours. Numbers read off photographs (README.md "What was read off", SOURCES.md).
export const KINDS = {
  slabs: {
    skin: 'stone', slabs: { rows: [[4, 2], [5, 4], [6, 4], [7, 2], [8, 1]], lens: [[4, 1.2], [5, 1.5], [6, 2], [7, 2], [8, 3], [9, 3], [10, 3], [11, 2], [12, 1]], split: 0.1, over: 0.06, spread: 0.08, sawn: 0.05, flake: 0.12, along: 0.75, seed: 5,
      tones: [[1, 1, 1, 7], [1.04, 0.995, 1.02, 3], [0.96, 1.0, 1.015, 2], [0.98, 1.03, 0.995, 1.5], [0.90, 0.99, 1.035, 0.9], [1.01, 1.02, 0.955, 0.8]] },
    joint: [0.0016, 0.0085], dirt: [0.150, 0.128, 0.106], mortar: [0.60, 0.56, 0.50], dust: [0.50, 0.42, 0.335], rough: [0.86, 0.55], tint: [0.955, 0.945, 0.915], sheen: 0.0,
  },
  earth: { skin: 'earth', crack: 0, dust: [0.530, 0.472, 0.408], dark: [0.80, 0.765, 0.715], grit: 1, rough: [0.97, 0.93], tint: [0.955, 0.985, 1.035], sheen: 0.012, grass: [[0.36, 0.30, 0.19], [0.15, 0.17, 0.075]], green: 0.35, loose: { stones: 26, foot: 26, grow: 30, weeds: 5 } },
  lime: { skin: 'lime', worn: 0.50, dust: [0.55, 0.50, 0.42], dark: [0.62, 0.585, 0.52], grit: 1, rough: [0.92, 0.85], tint: [1.10, 1.105, 1.13], sheen: 0.012, grass: [[0.33, 0.29, 0.17], [0.15, 0.18, 0.07]], green: 0.7, crack: 0, loose: { stones: 5, foot: 26, grow: 36, weeds: 14, look: { green: 0.75 } } },
};
