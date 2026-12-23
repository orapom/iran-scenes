// Known things of the city of 2500 BC that are not built yet: on the map in grey, each at its place or named as unplaced (PARTS.md).
const sq = (x, z, a, b = a) => [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]];
export const FINDS_LATER = [
  ['unplaced-1', 'کارگاه‌های ۴، ۱۰، ۱۸، ۱۹، ۲۹ و ۳۵: جای آن‌ها را نمی‌دانیم', 'Workshops 4, 10, 18, 19, 29, 35: place not known', sq(-640, -300, 34, 16)],
  ['unplaced-2', 'آب‌راهه‌ها و فاضلاب: جای آن‌ها را نمی‌دانیم', 'Water channels and drains: place not known', sq(-640, -256, 34, 16)],
  ['graves-named', 'گور ۷۳۱ و گور ۶۷۰۵: جای آن‌ها در گورستان را نمی‌دانیم', 'Graves 731 and 6705: their places in the cemetery not known', sq(-640, -212, 34, 16)],
];
