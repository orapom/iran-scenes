// The layout of Naqsh-e Rostam in scene metres, from Schmidt's survey (Persepolis III, Figs. 2, 4, 32) and the photos.
// x runs along the cliff to the right as seen from the plaza (north-east), y up from the plaza, z out from the cliff
// toward the camera (south-east). The cliff's main face is near z = 0; it turns back at both ends.
// cut: how far the raw rock stands forward of the facade round each cross (m), from the photos' side walls.
// Tomb origins are the centre of the bottom edge of the lower register, on the plane of the top register's face.

export const REG = { low: 6.8, mid: 7.7, top: 8.5, wTop: 10.9, wMid: 18.72, antae: 1.46, colStep: 3.16, margin: 2.2 };

// left to right: Darius II, Artaxerxes I, Darius I, Xerxes I (round the east corner, on the face that turns back)
export const TOMBS = [
  { id: 'darius2', x: -44, y: 9.6, z: -1.6, rot: 0.06, wear: 1.0, cut: 2.3 },
  { id: 'artaxerxes1', x: 0, y: 9.0, z: -1.9, rot: 0.0, wear: 0.9, cut: 3.5 },
  { id: 'darius1', x: 46, y: 8.6, z: -1.4, rot: -0.03, wear: 0.8, cut: 2.6 },
  { id: 'xerxes1', x: 126, y: 9.2, z: -21.2, rot: 0.54, wear: 0.75, scaffold: true, cut: 2.8 },
];

// the cliff's foot line: z of the face at height 0 for x (before bulges)
export const CORNER_E = 94, CORNER_W = -92;
export function faceZ(x) {
  if (x > CORNER_E) return -(x - CORNER_E) * 0.6;
  if (x < CORNER_W) return -(CORNER_W - x) * 1.1;
  return 0.6 * Math.sin(x * 0.05) - 0.0004 * (x - 10) * (x - 10) + 1.2;
}

// Ka'ba-ye Zartosht: 46 m out from the face opposite Darius II
// 12.5 m of tower on a 1.62 m three-stepped base (14.12 m in all); the pit floor 3 m under today's ground. Seen from the
// east-south-east one face fills most of its outline, the other narrow (wide photo r7c3 in sheet_web)
export const KABA = { x: -46, z: 47, rot: 0.18, side: 7.3, h: 12.5, base: 1.62, pit: { w: 26, d: 23, depth: 3.0 } };

// Sasanian panels cut at the cliff's foot (x centre, width, height, bottom y, recess depth), as the photos place them
export const PANELS = [
  { id: 'ardashir', x: -84, w: 9.0, h: 4.6, y: 0.4, d: 0.9 },     // investiture of Ardashir I, at the west end
  { id: 'bahram2', x: -64, w: 6.8, h: 3.2, y: 2.4, d: 0.7 },      // Bahram II and his court (over the Elamite relief)
  { id: 'hormizd2', x: -2, w: 7.0, h: 5.6, y: 1.6, d: 0.7 },       // two jousting registers under Artaxerxes I
  { id: 'shapur1', x: 27.5, w: 10.4, h: 5.3, y: 0.7, d: 1.1, niche: [0.59, 0.6, 1.0] },       // the triumph of Shapur I over the Roman emperors
  { id: 'bahram2b', x: 46, w: 7.4, h: 6.6, y: 0.9, d: 0.8 },       // two jousting registers under Darius I
  { id: 'narseh', x: 70, w: 9.0, h: 4.4, y: 1.0, d: 0.8 },         // investiture of Narseh by Anahita
  { id: 'blank', x: 88, w: 8.6, h: 5.0, y: 0.6, d: 1.1 },          // the large framed panel left blank
];

export const CAM = { x: 18, y: 11.5, z: 182, lookX: 12, lookY: 25, lookZ: 0, fov: 46 };
