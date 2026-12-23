// Known things of the city of 2500 BC that are not built yet: on the map in grey, each at its place or named as unplaced (PARTS.md).
const sq = (x, z, a, b = a) => [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]];
export const FINDS_LATER = [
  ['craft', 'کارگاه‌های سنگ، مهره و سفال شمال غربی: ابزار و کوره‌ها', "Craftsmen's yards in the north-west: tools and kilns", sq(-140, -790, 22, 16)],
  ['kiln', 'کورهٔ سفال (۵۰ متری غرب ساختمان ۱)', 'Pottery kiln (50 m west of Building 1)', sq(196, -478, 5)],
  ['graves-ten', 'ده گونه گور، گور ۷۳۱ و گور ۶۷۰۵', 'The ten kinds of grave, graves 731 and 6705', sq(-20, -10, 26, 20)],
  ['unplaced-1', 'کارگاه‌های ۴، ۱۰، ۱۸، ۱۹، ۲۹ و ۳۵: جای آن‌ها را نمی‌دانیم', 'Workshops 4, 10, 18, 19, 29, 35: place not known', sq(-640, -300, 34, 16)],
  ['unplaced-2', 'آب‌راهه‌ها و فاضلاب: جای آن‌ها را نمی‌دانیم', 'Water channels and drains: place not known', sq(-640, -256, 34, 16)],
];
