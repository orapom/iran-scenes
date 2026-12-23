// The account of this scene for visitors, shown at <id>/about/ (made by tools/about.mjs). Persian first, then English; every text { fa, en }, each a
// string or a list of paragraphs. Plain words, no working notes; **bold** and [links](https://...) work. All sources come from SOURCES.md by themselves.
export const about = {
  what: { fa: '', en: '' },          // what the place is, its history in short, why it matters
  // one per state the scene shows, in its order; `id` as in the scene's `eras` (one entry 'today' when it has no switch)
  eras: [
    { id: 'today', name: { fa: 'امروز', en: 'Today' }, years: { fa: '', en: '' }, text: { fa: '', en: '' } },   // which years, what stands, why it looks so
  ],
  known: [],      // [{ fa, en }] what rests on plans, digs, photos or texts, and on which
  assumed: [],    // [{ fa, en }] what is a guess, and what it leans on
  missing: [],    // [{ fa, en }] what the real place has or had and the scene does not, and why; ground nobody knows is named so
};
