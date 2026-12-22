// One switch for the lamps of both shrines: a part registers what it does at night, the scene calls it once.
export const meta = { id: 'bayn-al-haramayn/night', name: { fa: 'نور شب حرم‌ها', en: 'Night lighting switch' }, kind: 'material', place: 'bayn-al-haramayn', made: 'code', sources: ['refs p03, p04, ho135'], budget: { tris: 0 } };
const list = new Map(); let last = 0;
export const onNight = (key, fn) => { list.set(key, fn); fn(last); };      // key: a part that is built again replaces its own entry
export const runNight = (k) => { last = k; for (const fn of list.values()) fn(k); };
