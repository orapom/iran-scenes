// Lamps that give no light still cost: the engine's two fill lights stand in every lit shader, and most scenes hold both at 0 and light the place with a sun of their own (27 Dec 2026). Without them
// the shaders of Imam Ali's shrine took 6.2 instead of 7.4 s on a real phone, the first picture 16.9 instead of 19.7 s; the picture is the same to the bit. Taken out before the first shader and for good: a light that
// comes and goes makes every shader anew. A scene belongs here only when its own code sets the lamp to 0 at every hour, in every state and era (tools/check-lamps.mjs looks).
//   darkLamps(id, { back, key })   before the scene is built; ?fill=1 as it was
export const DARK = {
  back: ['radkan-tower'],
  key: ['masjid-al-haram', 'narges-plain', 'hormuz-island', 'damavand', 'sabalan', 'takht-e-soleyman', 'saffron-fields', 'chogha-zanbil'],
  both: ['naqsh-e-rostam', 'bayn-al-haramayn', 'saadabad-palace', 'soltaniyeh', 'si-o-se-pol', 'shazdeh-garden', 'tomb-of-ferdowsi', 'tang-e-tikab', 'dowlatabad-garden', 'shahr-e-sukhteh', 'taq-e-bostan', 'kazerun-bazaar',
    'prophets-mosque', 'baqi', 'golestan-palace', 'bagh-e-nazar', 'imam-ali-shrine', 'kandovan', 'imam-reza-shrine', 'bishapur'],
};
export function darkLamps(id, { back, key }) {
  if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('fill') === '1') return;
  const both = DARK.both.includes(id); if (both || DARK.back.includes(id)) back.visible = false; if (both || DARK.key.includes(id)) key.visible = false;
}
