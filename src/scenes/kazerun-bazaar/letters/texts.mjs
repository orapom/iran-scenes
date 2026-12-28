// The written band over the door face of the tomb in the prayer hall: sura 106 whole. The words are cut out of the Tanzil text (tanzil.net); the place of each piece is read off
// the photo tomb-2024-DSC_9388-2 laid flat at 3000 x 390. That photo has only some 50 pixels for the band's height, too few to draw it stroke by stroke: the letters are the shared thuluth.
// The pieces stand where the first bake had put them (`fix`); a few were then moved and the dots set by hand (`at`) so that each stands free at its own letter (28 Dec 2026).
export const TEXTS = {
  quraysh: { hand: 'thuluth', w: 2.46, h: 0.32, photo: [3000, 390], em: 128, bold: 30, gaps: 4.4, gapsize: 0.4, field: [[0.055, 0.5], [0.08, 0.27], [0.115, 0.25], [0.14, 0.03], [0.875, 0.03], [0.9, 0.25], [0.935, 0.27], [0.95, 0.48], [0.935, 0.7], [0.9, 0.72], [0.875, 0.95], [0.14, 0.95], [0.115, 0.73], [0.08, 0.72]], opt: { gap: 3, reach: [16, 7], mix: 40, room: 1.8 },
    say: [[1, 1, 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'], [106, 1, 'لِإِيلَافِ قُرَيْشٍ'], [106, 2, 'إِيلَافِهِمْ رِحْلَةَ الشِّتَاءِ وَالصَّيْفِ'], [106, 3, 'فَلْيَعْبُدُوا رَبَّ هَٰذَا الْبَيْتِ'], [106, 4, 'الَّذِي أَطْعَمَهُم مِّن جُوعٍ وَآمَنَهُم مِّنْ خَوْفٍ']],
    lay: [
      [['بسم', 2639.4, 2830.6, 215.0, { fix: true }]],
      [['ا', 2634.3, 2650.8, 215.0, { short: 200, fix: true }], ['لله', 2529.5, 2629.9, 232.9, { short: 200, fix: true }]],
      [['ا', 2589.8, 2606.2, 330.0, { through: true, fix: true }], ['لر', 2440.3, 2569.7, 312.8, { through: true, fix: true }], ['حمن', 2372.0, 2562.2, 127.4, { fix: true, at: [[2, 2386, 115]], sign: [[2, "kasra"]] }]],
      [['ا', 2411.8, 2428.2, 300.0, { through: true, fix: true }], ['لر', 2304.5, 2411.1, 332.6, { through: true, fix: true }], ['حيم', 2327.0, 2531.5, 222.1, { fix: true, at: [[1, 2452.0, 243.5]] }]],
      [['لإ', 2251.1, 2378.9, 292.0, { through: false, fix: true, short: 140, sign: [[0, "kasra"]] }], ['يلا', 2117.3, 2256.2, 205.1, { through: true, fix: true, at: [[0, 2225, 228]], sign: [[1, "fatha", 2150, 45]] }], ['ف', 2224.3, 2376.9, 125.0, { fix: true }]],
      [['قر', 2054.7, 2205.6, 330.2, { fix: true, at: [[0, 2178, 240]], sign: [[0, "damma", 2228, 266]] }], ['يش', 2000.5, 2137.9, 229.4, { fix: true, at: [[1, 2078.5, 164.1]] }]],
      [['إ', 2013.0, 2033.0, 330.0, { through: true, fix: true }], ['يلا', 1855.7, 1994.6, 284.6, { through: true, fix: true, at: [[0, 1976.3, 307.4]], sign: [[1, "fatha"]] }], ['فهم', 1817.2, 2076.1, 130.3, { fix: true, sign: [[1, "kasra"]] }]],
      [['ر', 1936.4, 2042.7, 335.0, { fix: true }], ['حلة', 1761.5, 1907.9, 314.8, { through: true, fix: true, at: [[2, 1802.0, 255.7]], sign: [[1, "fatha"]] }]],
      [['ا', 1764.8, 1781.2, 330.0, { through: true, fix: true }], ['لشتا', 1590.5, 1749.5, 327.6, { through: true, fix: true, at: [[1, 1701.0, 270.8], [2, 1639.7, 268.2]] }], ['ء', 1559.9, 1590.1, 345.0, { fix: true }]],
      [['و', 1528.9, 1626.1, 130.0, { fix: true }], ['ا', 1689.8, 1706.2, 240.0, { through: true, fix: true }], ['لصيف', 1399.1, 1665.9, 235.4, { through: true, fix: true, at: [[3, 1510.5, 158.7]] }]],
      [['فليعبد', 1227.2, 1492.5, 335.0, { through: true, fix: true, at: [[0, 1477.5, 251.0]], sign: [[5, "damma"], [1, "sukun"]] }], ['و', 1395.8, 1504.4, 147.4, { fix: true }], ['ا', 1384.8, 1401.2, 330.0, { through: true, fix: true }]],
      [['ر', 1215.7, 1327.9, 224.9, { fix: true }], ['ب', 1240.5, 1364.5, 130.0, { fix: true, at: [[0, 1302, 150]] }]],
      [['هذ', 1126.0, 1248.7, 185.0, { fix: true, at: [[1, 1166.2, 46.1]] }], ['ا', 1124.8, 1141.2, 330.0, { through: true, fix: true }]],
      [['ا', 1104.8, 1121.2, 320.0, { through: true, fix: true }], ['لبيت', 897.4, 1098.2, 327.6, { through: true, fix: true, at: [[3, 951.3, 287.1]] }]],
      [['ا', 1064.8, 1081.2, 240.0, { through: true, fix: true }], ['لذ', 976.5, 1064.2, 275.9, { through: true, fix: true, at: [[1, 1024.3, 147.3]] }], ['ي', 865.8, 1032.3, 113.6, { fix: true, at: [[0, 961, 177]] }]],
      [['أ', 908.0, 928.0, 330.0, { through: true, fix: true, sign: [[0, "fatha"]] }], ['طعمهم', 539.9, 890.3, 317.9, { fix: true }]],
      [['من', 678.8, 860.1, 102.1, { fix: true, at: [[1, 751.6, 84.3]] }]],
      [['جو', 691.1, 847.0, 199.9, { fix: true, at: [[0, 789, 219]] }], ['ع', 542.8, 680.3, 177.1, { fix: true }]],
      [['و', 619.6, 716.8, 112.1, { fix: true }], ['آ', 547.3, 592.7, 330.0, { through: true, fix: true }], ['منهم', 351.8, 547.4, 304.6, { fix: true, at: [[1, 494, 236]] }]],
      [['من', 329.1, 519.9, 217.2, { fix: true, at: [[1, 402.2, 204.5]] }]],
      [['خو', 328.6, 495.7, 119.9, { fix: true }], ['ف', 185.5, 318.3, 200.0, { fix: true }]],
    ] },
  // the qibla wall, over the first text panel right of the picture of the Kaaba: the visible end of sura 108 (108:2 and 3) after crop-qibla-mid of qibla-2024-DSC_9301, laid flat at 1500 x 280.
  // What stands before it is behind a banner on every photo: that ground stays plain.
  kawthar: { hand: 'thuluth', w: 2.9, h: 0.5413, photo: [1500, 280], em: 96, bold: 30, gaps: 4.4, gapsize: 0.4, opt: { gap: 3, reach: [16, 7], mix: 40, room: 1.8 },
    say: [[108, 2, 'فَصَلِّ لِرَبِّكَ وَانْحَرْ'], [108, 3, 'إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ'], ['said', 'صَدَقَ اللَّهُ الْعَلِيُّ الْعَظِيمُ']],
    lay: [
      [['فصل', 1058.3, 1371.7, 221.8, { fix: true, at: [[0, 1341.6, 147.3]], sign: [[0, "fatha"], [2, "shaddawithkasraisolated", 1142, 168]] }]],
      [['لر', 1229.4, 1400.6, 128.2, { through: true, fix: true }], ['بك', 1096.0, 1214.0, 116.6, { through: true, fix: true, at: [[0, 1203, 134]] }]],
      [['و', 998.1, 1088.1, 105.0, { fix: true }], ['ا', 999.9, 1016.1, 215.0, { through: true, fix: true }], ['نحر', 776.0, 994.3, 223.9, { fix: true }]],
      [['إ', 924.9, 941.1, 104.0, { short: 200, fix: true }], ['ن', 799.5, 905.5, 110.0, { fix: true }]],
      [['شا', 735.3, 838.3, 212.6, { through: true, fix: true, at: [[0, 814.9, 166.4]] }], ['نئك', 558.7, 738.2, 223.9, { through: true, fix: true, at: [[0, 719.6, 147.8], [2, 597.3, 192.7], [1, 672, 181]], sign: [[2, "fatha"]] }]],
      [['هو', 649.2, 780.3, 98.4, { fix: true }]],
      [['ا', 607.9, 624.1, 180.0, { through: true, fix: true }], ['لأ', 504.6, 600.4, 165.0, { through: true, fix: true, sign: [[0, "fatha"]] }], ['بتر', 366.2, 494.9, 81.0, { fix: true, at: [[1, 448.1, 30.7]] }]],
      [['صد', 430.1, 572.2, 223.9, { fix: true }], ['ق', 346.0, 434.8, 201.9, { fix: true, sign: [[0, "fatha"]] }]],
      [['ا', 331.9, 348.1, 135.0, { through: true, fix: true }], ['لله', 234.9, 310.1, 128.0, { through: true, fix: true }]],
      [['ا', 313.9, 330.1, 215.0, { through: true, fix: true }], ['لعلي', 71.3, 270.7, 194.6, { through: true, fix: true }]],
      [['ا', 204.9, 221.1, 110.0, { through: true, fix: true }], ['لعظيم', 12.3, 202.7, 110.0, { through: true, fix: true, at: [[3, 100.9, 129.9]] }]],
    ] },
};
