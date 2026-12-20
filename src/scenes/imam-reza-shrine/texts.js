// The inscriptions shown in the scene, only where the text is known. Each entry says where it is, what it is and
// where that was learned. Where the real text could not be verified, the band carries plain calligraphic-looking
// strokes too small to read (see paint.js `frieze`), never invented words.
//
// Sources: the encyclopaedia entry on the shrine's buildings (the south iwan, «ایوان طلا»: the outer portal carries a
// band of Surah Maryam in white thuluth on tile and above it verses of Surah Ya-Sin in yellow Kufic); the articles on
// the dome's girdle inscription (gold thuluth on a blue ground, beginning with the basmala and «من عظائم توفیقات الله
// سبحانه»; the rest is a dedication naming a ruler, which this project does not write); photo c2 (the green plaque
// over one arch of the Saqqakhaneh reads «خواهران»). The Quranic text is the standard Uthmani reading.

// the pishtaq's panel over the arch: two lines of pale thuluth on dark lapis (c2): the basmala and Maryam 19:1-4
export const MARYAM = [
  'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
  'كٓهيعٓصٓ',
  'ذِكْرُ رَحْمَتِ رَبِّكَ عَبْدَهُۥ زَكَرِيَّآ',
  'إِذْ نَادَىٰ رَبَّهُۥ نِدَآءً خَفِيًّا',
  'قَالَ رَبِّ إِنِّى وَهَنَ ٱلْعَظْمُ مِنِّى وَٱشْتَعَلَ ٱلرَّأْسُ شَيْبًا وَلَمْ أَكُنۢ بِدُعَآئِكَ رَبِّ شَقِيًّا',
];

// the narrow band above it, yellow Kufic: Ya-Sin 36:1-5 (Kufic is written without vowel marks)
export const YASIN = 'بسم الله الرحمن الرحيم يس والقرآن الحكيم إنك لمن المرسلين على صراط مستقيم تنزيل العزيز الرحيم';

// the dome's girdle band: its verified opening; the rest of the band stays as unreadable strokes
export const DOME_OPENING = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ مِنْ عَظَآئِمِ تَوْفِيقَاتِ ٱللَّهِ سُبْحَانَهُ';

// the Saqqakhaneh's green plaque (c2)
export const PLAQUE = 'خواهران';

export const ALL_TEXT = [...MARYAM, YASIN, DOME_OPENING, PLAQUE].join(' ');
