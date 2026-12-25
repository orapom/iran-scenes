// The green heart of the basmala panel in the tall entrance of the halls (irantarh-3): its rim read off in metres from its middle, one quarter, and the great navy field round it. Used by hall-portal-sheets.js.
export const meta = {
  id: 'alaeddin-hossein-shrine/hall-portal-heart', name: { fa: 'قاب سبز بسملهٔ درگاه شبستان‌ها', en: 'The green heart round the basmala, entrance of the halls' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.753, d: 0, h: 0.635 }, sources: ['reference photo irantarh-3 (SOURCES.md)'],
};
const K = 0.635 / 1000;   // a thousandth of the heart's height, in metres
const RIM = [[[0, 490], [48, 478], [92, 446], [122, 410]], [[122, 410], [172, 412], [230, 390], [280, 352], [312, 318]], [[312, 318], [362, 304], [408, 272], [442, 222], [462, 165]], [[462, 165], [494, 112], [538, 50], [588, 0]]];
export const KNOTS = [[122, 410], [312, 318], [462, 165]].map(([x, y]) => [x * K, y * K]);
const whole = (Q) => { const a = Q.map(([x, y]) => [x, -y]).reverse().slice(1); const r = [...Q, ...a]; return [...r, ...[...r].reverse().slice(1, -1).map(([x, y]) => [-x, y])]; };
export const HEART = whole(RIM.flatMap((L, i) => L.slice(i ? 1 : 0)).map(([x, y]) => [x * K, y * K]));
// the navy field: 2.06 x 1.12 m, eight shallow lobes with small points between them
export const FIELD = whole([[0, 0.56], [0.1, 0.55], [0.2, 0.5], [0.24, 0.52], [0.36, 0.515], [0.47, 0.46], [0.51, 0.42], [0.62, 0.41], [0.73, 0.35], [0.77, 0.28], [0.85, 0.25], [0.92, 0.17], [0.95, 0.09], [1.03, 0]]);
