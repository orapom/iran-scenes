// Square Kufic of the garden court of the Mahmudiyya seminary, tile by tile, in rows of 0 and 1 (1: a dark tile), each piece as it stands on the
// wall unless its note says otherwise. Read off one photo, os0827 (the shrine's own site, 1000 px wide: about 1.9 px a tile on the panel, 2.4 to 3
// in the bay beside it), by fitting the tile net to the photo and solving for each tile's tone under the camera's blur; half-tone tiles were settled by
// drawing both ways and keeping the one nearer the photo. No tile was changed to make a word. Turned and mirrored copies were averaged only where
// they agree. The pieces named other... are from ap-seminary-1, a dim video frame of the other cut corner.
// How sure: middle, corner, ochreA, ochreB: sure. Spandrels and medallions: tiles mostly sure, words not, but for «الله». read: null means: leave
// that field plain; `parts` names the words that are sure (for other...: fair) and their box [x, y, w, h] in tiles.
export const KUFIC = {
  // the whole square is in mirror writing, as on the wall; one quarter turned four times, no break: every turned copy agrees but for one or two half-tone tiles
  middle: { w: 27, h: 27, read: "الله ×4, محمد ×4, علي ×4", parts: {"الله": [14, 6, 7, 7], "محمد": [6, 22, 13, 5], "علي": [20, 22, 7, 5]}, rows: [
    '111111101111111111111011111', '101000001010101000001000001', '101110111010111011101011111', '101010101010000000101000101', '101010111011111011111011101',
    '000000000000000000000000001', '111110111110101111111011101', '100010100000101010101010100', '101110111110101110101011111', '101010100000100010101000001',
    '101010111110101110101011111', '100000101010100000000010001', '111010111010101111111010111', '101010000000000000000010101', '111010111111101010111010111',
    '100010000000001010101000001', '111110101011101011111010101', '100000101010001000001010101', '111110101011101011111011101', '001010101010101000001010001',
    '101110111111101011111011111', '100000000000000000000000000', '101110111110111110111010101', '101000101000000010101010101', '111110101110111010111011101',
    '100000100000101010100000101', '111110111111111111101111111',
  ] },
  // drawn as the lower right square stands, the right way round; the other three are this one turned or mirrored
  corner: { w: 13, h: 13, read: "الله، محمد، علي", parts: {"الله": [6, 6, 7, 7], "محمد": [0, 0, 13, 7], "علي": [0, 4, 5, 9]}, rows: [
    '1111111111111', '1010100010000', '1011101011111', '1000001010101', '1110101110111',
    '1010100000000', '1010101111111', '0000100000000', '1110101110101', '0010100010101',
    '1111101110101', '0000101010101', '1111101111111',
  ] },
  // the alef stands apart on the right, where it belongs; over the name a three-toothed crown (rows 0 to 3), an ornament, not read as letters; its middle tooth is one tile longer, that tile paler in the photo
  ochreA: { w: 9, h: 10, read: "الله", parts: {"الله": [0, 2, 9, 8]}, rows: [
    '000010000', '001010100', '001010101', '001111101', '000000001',
    '111010101', '001010101', '111010101', '101010101', '111111100',
  ] },
  // as ochreA, but the lone alef stands on the far side, beside the last letter: so on the wall in three of the eight fields
  ochreB: { w: 9, h: 10, read: "الله", parts: {"الله": [0, 2, 9, 8]}, rows: [
    '000010000', '001010100', '101010100', '101111100', '100000000',
    '101110101', '100010101', '101110101', '101010101', '001111111',
  ] },
  // the outer piece at the left. Only «الله» is read (turned a quarter, in mirror writing); the angled band with a ring at each end is seen tile by tile but no word is read in it
  spandrelL1: { w: 11, h: 11, read: null, parts: {"الله": [0, 4, 7, 7]}, rows: [
    '11101111111', '10111000001', '11101111101', '00000000101', '11111010101',
    '10000010101', '11111010111', '10000010010', '11111010111', '10101010101',
    '11101010111',
  ] },
  // the outer piece at the right: the same band mirrored, but «الله» stands upright and the right way round. The band is pale here: about ten tiles of its top row and of the alef are weak
  spandrelR1: { w: 11, h: 11, read: null, parts: {"الله": [4, 4, 7, 7]}, rows: [
    '11111010101', '00000011101', '10111110111', '10100000000', '10101111111',
    '10100000000', '11101110101', '01000010101', '11101110101', '10101010101',
    '10101111111',
  ] },
  // the second kind, its own mirror image; every tile is sure (four copies agree), the word is not: no reading is certain
  spandrel2: { w: 11, h: 11, read: null, parts: {}, rows: [
    '11111011111', '10000000001', '11101010111', '00001010000', '11101010111',
    '00101010100', '11101010111', '00101010100', '11111011111', '10000000001',
    '11111111111',
  ] },
  // left of the window, in mirror writing. «الله» in the middle is sure; the letters round it are clear as tiles but not read. Weak: tile (row 16, column 10)
  medallionL: { w: 17, h: 17, read: null, parts: {"الله": [6, 10, 9, 5]}, rows: [
    '11101111101111111', '10001010101000001', '10101110111011111', '10000000000000001', '10111110111011111',
    '10100000000000000', '10101011110111101', '10000010000000100', '11101110101010111', '10101000101010001',
    '11101010101011101', '10001010101010101', '10101010111111101', '10100010000000000', '10101010111010101',
    '10101000101010101', '11101111110111111',
  ] },
  // right of the window, the right way round; the same design as the left one but with other letter forms in the top line. «الله» is sure, the rest not read; the slanting steps over the name are not certain to the tile
  medallionR: { w: 17, h: 17, read: null, parts: {"الله": [2, 8, 9, 6]}, rows: [
    '11111011101110111', '10000010101010001', '11111110111110101', '00000000000000001', '11111011101111101',
    '00000000000000101', '10111101101010101', '01100000001100001', '11011010100110111', '10001010101010101',
    '10101010101010111', '10101010101010001', '10111111101010101', '00000000001000101', '10101011100010101',
    '10101010100010101', '11111111111110111',
  ] },
  // the piece over the window: a lamp hangs before it and the arch cuts its upper corners. "-": not to be seen, "?": in doubt. Not to be drawn as letters
  overWindow: { w: 19, h: 15, read: null, parts: {}, rows: [
    '----------10-------', '--------001010-----', '-------10010111----', '-----101001010000--', '----11110?10?11110?',
    '--?000001?110000101', '-01111101??11111101', '10100--------000000', '10111--------11110?', '00000--------010101',
    '11101--------?11101', '00101--------000101', '11111--------011101', '00000--------010101', '11111--------010101',
  ] },
  // THE OTHER cut corner (ap-seminary-1), upper right square; read, but on a dim video frame: fair, not sure
  otherTR: { w: 13, h: 13, read: "الله، محمد، علي", parts: {"الله": [6, 6, 7, 7], "محمد": [0, 0, 13, 7], "علي": [0, 4, 5, 9]}, rows: [
    '1111111111111', '1010100010000', '1011101011111', '1000001010101', '1110101110111',
    '1010100000000', '1010101110101', '0000100010101', '1110101110101', '0010101010101',
    '1111101111111', '0000100000000', '1111101111111',
  ] },
  // the other cut corner, lower right square: «محمد» and «علي» in mirror writing, «الله» the right way round; fair
  otherBR: { w: 13, h: 13, read: "الله، محمد، علي", parts: {"الله": [6, 0, 7, 7], "محمد": [0, 6, 13, 7], "علي": [0, 0, 5, 9]}, rows: [
    '1111101111111', '0000100000000', '1111101110101', '0010100010101', '1110101110101',
    '0000101010101', '1010101111111', '1010100000000', '1110101110111', '1000001010101',
    '1011101011111', '1010100010000', '1111111111111',
  ] },
  // the other cut corner, lower left square: «الله» in mirror writing and «محمد» can be made out (fair), but «علي» misses a tile on its hook (row 4, last column), so not to be drawn as it is
  otherBL: { w: 13, h: 13, read: null, parts: {"الله": [0, 0, 7, 7], "محمد": [0, 6, 13, 7]}, rows: [
    '1111111011111', '0000000010000', '1010111011111', '1010100010100', '1010111010110',
    '1010101010000', '1111111010101', '0000000010101', '1110111010111', '1010101000001',
    '1111101011101', '0000100010101', '1111111111111',
  ] },
  // the other cut corner, upper left square: too dim, several tiles in doubt
  otherTL: { w: 13, h: 13, read: null, parts: {}, rows: [
    '1111111111111', '0100100010101', '1111101011101', '1110101000001', '1100111010111',
    '0000000010101', '1111111010001', '1010101010000', '1110100010111', '0010101010100',
    '1110101010111', '0000000010000', '1111111011111',
  ] },
  // the other cut corner, middle square: like ours but the right way round and with other letter forms; its turned copies differ in 22 tiles each, so it is not sure enough
  otherMiddle: { w: 27, h: 27, read: null, parts: {}, rows: [
    '111110111111111111101111111', '100000100000101010100000101', '111110101110101110111011101', '101000101000100000101010101', '101110111110111110111010101',
    '100000000000000000000000000', '101110111110101111111011111', '001010100000101010101010001', '111110111110101110101011101', '100000100000101010101010101',
    '111010111110101110101010101', '101010101010100000000000001', '111010111110101111111011111', '100010000000010000000010001', '111110111111101011111010111',
    '100000000000001010101010101', '101010101011101011111010111', '101010101010101000001000001', '101110101011101011111011111', '100010101010101000001010100',
    '111110111111101011111011101', '000000000000000000000000001', '101010111011111011111011101', '101010101000001000101000101', '101110111011101011101011111',
    '101000001010101000001000001', '111111101111111111111011111',
  ] },
};
// The panel is one net of 65 x 65 tiles (about 2.5 cm each on 1.6 m), all pieces on it. x, y: a piece's upper left tile from the panel's upper left;
// u, v: the same as a part of the panel's side, 0..1; mirror first (left to right), then turn (quarters clockwise). Tiles off by the check: 0 to 2 of 169 in the corners.
export const LAYOUT = { tiles: 65, pieces: [
  { piece: 'middle', x: 19, y: 19, u: 0.2923, v: 0.2923, turn: 0, mirror: false },
  { piece: 'corner', x: 3, y: 3, u: 0.0462, v: 0.0462, turn: 2, mirror: false },
  { piece: 'corner', x: 49, y: 3, u: 0.7538, v: 0.0462, turn: 2, mirror: true },
  { piece: 'corner', x: 3, y: 49, u: 0.0462, v: 0.7538, turn: 0, mirror: true },
  { piece: 'corner', x: 49, y: 49, u: 0.7538, v: 0.7538, turn: 0, mirror: false },
  { piece: 'ochreA', x: 19, y: 49, u: 0.2923, v: 0.7538, turn: 2, mirror: true },
  { piece: 'ochreA', x: 6, y: 19, u: 0.0923, v: 0.2923, turn: 3, mirror: true },
  { piece: 'ochreB', x: 37, y: 6, u: 0.5692, v: 0.0923, turn: 0, mirror: false },
  { piece: 'ochreA', x: 49, y: 37, u: 0.7538, v: 0.5692, turn: 1, mirror: true },
  { piece: 'ochreB', x: 37, y: 49, u: 0.5692, v: 0.7538, turn: 2, mirror: true },
  { piece: 'ochreA', x: 6, y: 37, u: 0.0923, v: 0.5692, turn: 3, mirror: false },
  { piece: 'ochreB', x: 19, y: 6, u: 0.2923, v: 0.0923, turn: 0, mirror: true },
  { piece: 'ochreA', x: 49, y: 19, u: 0.7538, v: 0.2923, turn: 1, mirror: false },
] };
// The bay left of the panel, in tiles, from the upper left tile of the outer piece on each side (left: x to the right; right: x runs negative, to the left).
// Pieces stand 20 tiles apart, 11 across, each in a dark frame of 15 x 15 whose lines run 5 tiles from every corner. cut: the arch cuts it.
export const BAY = { step: 20, frame: { size: 15, arm: 5 },
  left: [{ piece: 'spandrelL1', x: 0, y: 0 }, { piece: 'spandrel2', x: 20, y: 0 }, { piece: 'spandrelL1', x: 40, y: 0, cut: true }, { piece: 'spandrel2', x: 0, y: 20, cut: true }],
  right: [{ piece: 'spandrelR1', x: 0, y: 0 }, { piece: 'spandrel2', x: -20, y: 0 }, { piece: 'spandrelR1', x: -40, y: 0, cut: true }, { piece: 'spandrel2', x: 0, y: 20, cut: true }],
  medallions: { size: 17, frame: { size: 21, arm: 8 }, left: 'medallionL', right: 'medallionR' } };
