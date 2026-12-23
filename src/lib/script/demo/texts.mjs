// The texts of the library's own examples (/parts/, kind "inscription"). Format: ../README.md.
const BASMALA = [1, 1, 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'];
export const TEXTS = {
  'thuluth-line': { hand: 'thuluth', w: 2.6, h: 0.42, levels: 1, say: [BASMALA] },
  'thuluth-two': { hand: 'thuluth', w: 3.4, h: 0.56, levels: 2, gaps: 11, say: [BASMALA, [97, 1, 'إِنَّا أَنزَلْنَاهُ فِي لَيْلَةِ الْقَدْرِ'], [97, 2, 'وَمَا أَدْرَاكَ مَا لَيْلَةُ الْقَدْرِ'], [97, 3, 'لَيْلَةُ الْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ']] },
  'naskh-line': { hand: 'naskh', w: 2.6, h: 0.3, say: [[112, 1, 'قُلْ هُوَ اللَّهُ أَحَدٌ'], [112, 2, 'اللَّهُ الصَّمَدُ'], [112, 3, 'لَمْ يَلِدْ وَلَمْ يُولَدْ'], [112, 4, 'وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ']] },
  'nastaliq-line': { hand: 'nastaliq', w: 3.0, h: 0.42, say: [['said', 'السّلام علیک یا سیّد علاءالدّین حسین ابن موسی الکاظم']] },
};
