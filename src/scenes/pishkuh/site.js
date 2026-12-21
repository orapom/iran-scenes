// Pishkuh's plan near the lookout, traced by hand from satellite imagery (0.975 m a pixel at zoom 17) and checked
// against the photos (see places/pishkuh/NOTES.md). P(px, py) turns a traced pixel into the scene frame: x east,
// z south, metres from the lookout (the knoll top at 35.26983 N, 59.18516 E, 1483 m), which is pixel (425, 820).
export const P = (px, py) => [(px - 425) * 0.975, (py - 820) * 0.975];
const L = (pts) => pts.map(([a, b]) => P(a, b));

// the memorial of the unknown martyrs: the kiosk, its oval terrace, the octagonal pavilion beside it
export const MEMORIAL = { kiosk: P(764, 677), oval: { c: P(772, 677), a: 25, b: 15, rot: -0.45 }, pavilion: P(812, 652) };   // terrace ~50 x 30 m (imagery), kiosk ~7.4 m across
// the stepped water stair (cascade) on the slope below the lookout, from its top basin down to the park road
export const CASCADE = { top: P(572, 792), foot: P(622, 708), w: 11, steps: 7 };
// asphalt roads, 7-10 m wide
export const ROADS = [
  { w: 9, pts: L([[770, 480], [760, 500], [735, 545], [705, 590], [675, 635], [652, 672], [636, 700], [600, 724], [560, 750], [532, 776], [516, 802], [512, 840], [514, 900], [508, 960], [500, 1040]]) },
  { w: 8, pts: L([[636, 702], [670, 716], [705, 730], [752, 750], [800, 774], [860, 800], [920, 826], [980, 850], [1050, 862], [1120, 880]]) },
  { w: 7.5, pts: L([[516, 802], [492, 792], [472, 768], [461, 734], [459, 700], [470, 668], [494, 644], [528, 614], [558, 580], [588, 540], [615, 500], [640, 460]]) },
  { w: 6, pts: L([[700, 652], [722, 626], [748, 592], [776, 556], [804, 520], [832, 486]]) },   // the promenade between the pine rows
  { w: 4, pts: L([[425, 828], [445, 818], [468, 806], [492, 796], [516, 802]]) },              // the lane down from the lookout
];
export const ROUNDABOUT = { c: P(644, 698), r: 7 };
// planted areas: where the park's trees stand (polygons in the scene frame) and what grows there
export const PLANTING = [
  { kind: 'pines', poly: L([[690, 640], [760, 540], [800, 480], [860, 470], [880, 520], [830, 600], [790, 650], [740, 660]]), spacing: 7 },
  { kind: 'pines', poly: L([[712, 668], [740, 650], [790, 642], [835, 640], [852, 662], [835, 668], [790, 656], [745, 662]]), spacing: 6 },   // the band behind the knoll
  { kind: 'orchard', poly: L([[860, 520], [1000, 480], [1040, 560], [1000, 650], [900, 680], [850, 640]]), spacing: 9 },
  { kind: 'young', poly: L([[600, 760], [700, 740], [760, 770], [720, 800], [640, 800]]), spacing: 9 },
  { kind: 'young', poly: L([[470, 800], [520, 780], [560, 740], [600, 700], [560, 690], [500, 740], [460, 780]]), spacing: 8 },
  { kind: 'young', poly: L([[445, 790], [470, 770], [520, 745], [560, 715], [600, 690], [640, 720], [600, 745], [560, 772], [530, 800], [500, 812], [460, 810]]), spacing: 4.5 },   // the slope below the lookout
  { kind: 'pines', poly: L([[540, 610], [600, 560], [640, 520], [660, 560], [620, 620], [580, 660]]), spacing: 8 },
];
// lamps along the roads: tall poles with a curved arm (as in the photos), every ~32 m on one side
export const LAMP_SPACING = 32;
