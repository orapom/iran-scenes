// The account of this scene, shown at <id>/about/ (tools/about.mjs, about-cited.mjs). Owner, 28 Dec 2026: an exact text that can be checked. Every claim leads to
// its source in the numbered list at the foot of the page, or is called a guess. How to write it: docs/GUIDE.md, "The account of each scene".
// Two pages are made of it, each in one language: about/ (Persian) and about/en/ (English). Beside the text stands the scene's map: it marks `areas` of the part one reads, and a click on one of them opens that part.
// Texts are { fa, en }, each a string or a list of paragraphs (the same number in both); **bold** and [links](https://...) work. Plain words, no working notes.
//   [@key]  [@key, p. 12]  [@a; @b, pl. 4]   a citation, with page, plate, minute or row where there is one. Persian and English cite the same things at the same place.
//   [=doc] stated by a text, plan or inscription we opened   [=photo] seen, read or measured by us on photos, films or maps
//   [=inferred] concluded, and from what is cited beside it   [=guess] no evidence
// The mark stands after the citation and speaks for all words since the mark before it. Check: node tools/check-about.mjs <id>
export const about = {
  cited: false,                      // true when check-about finds no fault: from then on a fault stops the publish
  text: { date: '', commit: '' },    // the day the text was last gone over (YYYY-MM-DD), and the commit of the scene it describes
  what: { fa: [], en: [] },          // what the place is and its history
  method: { fa: [], en: [] },        // where the plan, the scale and the heights come from, how they were measured, how large the error may be
  // one per state the scene shows, in its order; `id` as in the scene's `eras` (one entry 'today' when it has no switch)
  eras: [{ id: 'today', name: { fa: 'امروز', en: 'Today' }, years: { fa: '', en: '' }, text: { fa: [], en: [] } }],
  // one per part of the scene; together they speak of every built area of sitemap.js. Leave out a field that has nothing to say
  parts: [
    // {
    //   id: 'dome', areas: ['dome', 'drum-*'],                  // ids of sitemap.js, * for a group of tiny ones
    //   name: { fa: 'گنبد', en: 'The dome' },
    //   stands: { fa, en },                                     // what stands there in our scene
    //   built: { fa, en },                                      // which piece was made from which document
    //   measures: [{ what: { fa, en }, value: { fa, en }, sure: { fa, en }, grade: 'photo', cite: '[@plan-1923, pl. 4]' }],   // grade: doc | photo | inferred | guess
    //   colours: { fa, en }, writing: { fa, en },               // writing: which words, read where, checked against which edition
    //   inferred: { fa, en }, guess: { fa, en }, missing: { fa, en },   // carry their mark by themselves; `inferred` still cites what it leans on
    //   // a scene with several states: the same fields for each state, instead of the fields above
    //   // states: { complete: { stands: ..., built: ... }, today: { ... } },
    // },
  ],
  disputes: [],   // [{ fa, en }] where sources contradict each other, or us, and what we chose and why
  known: [],      // [{ fa, en }] what rests on evidence and belongs to no single part
  assumed: [],    // [{ fa, en }] guesses that belong to no single part
  missing: [],    // [{ fa, en }] what the real place has or had and the scene does not, and why; faults we know of
  refs: {
    // key: { row, kind, author, title, site, year, read, opened }
    //   row     the first cell (or its beginning) of the source's row in SOURCES.md or LIBRARY.md; the address and the day come from there and are not written twice
    //   kind    book article thesis report plan data web photo film archive own
    //   read    'whole' | 'summary' | 'picture' | 'used' (data) | 'pp. 31-32' | { fa, en }: only what was really opened
    //   shelf   shelf mark, when it has no address
    // A picture or film with a row in SOURCES.md needs no entry: cite it by its file name without the ending, [@c2015-dome].
    // Our own measurements: { kind: 'own', notes: 'NOTES.md#heading', title: { fa, en } }; the heading must exist.
  },
};
