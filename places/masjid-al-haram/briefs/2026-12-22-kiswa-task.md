# Masjid al-Haram, refinement: the writing on the kiswa (22 Dec 2026, pass 3)

Read first: places/masjid-al-haram/briefs/2026-12-22-sections-common.md (rules, frame, building, looking, publishing:
all of it applies, except that everything described there as an empty section is now BUILT and live: you refine existing
part files instead of filling a folder), then places/masjid-al-haram/reviews/2026-12-22-codex.md (the review you answer;
score 3/10 for realism, on an older build: the goal is that this part reads as a photo), README.md and CHANGELOG.md of the place.
The set view (the opening frame, 1280x800, 2560x1600 and phone 375x812, day and night) matters most, then the walking eye.
Put before/after pairs beside reference photos and judge honestly; go on until a photo comparison holds.
Your files, and only these: the kiswa, belt, panels, door-curtain and gold-door files in src/scenes/masjid-al-haram/kaaba-inside/ and kaaba.js. New files for new things are welcome beside them (one thing per file, `meta` + `build`).
Keep every export other files use. The scene's session may edit the other parts at the same time in this same worktree:
never touch other files, never run git checkout/stash/reset/add.
Your port: 8314. Your build folder: dist-mah-kiswa. Notes: places/masjid-al-haram/notes/kiswa.md. Log: places/masjid-al-haram/briefs/2026-12-22-kiswa-progress.md.

## Build
The kiswa's gold belt (hizam), the panels under it, the roundel-shaped lamps (qanadil), the door curtain (sitara / burqu) and the cloth's
own woven black-on-black jacquard now carry invented ornament. They must carry the REAL words, laid out as the photos show, or stay
ornament where the words cannot be proved.
1. Find what is written on each piece of the present kiswa, side by side (door face, Hijr face, west face, Yemeni-side face; the belt's
   16 sections; the panels below; the lamps; each cartouche of the door curtain; the woven cloth). Sources: the General Presidency's / kiswa factory's
   descriptions, museum catalogues with transcriptions (of kiswa pieces and curtains), encyclopaedic articles, papers. At least one published source
   PLUS a photo on which you can recognise the same words at that place. Table in notes/kiswa.md: piece | place | words | sura:aya | source | photo |
   how sure (proved / likely). Only PROVED goes on the cloth; the rest stays ornament and is listed as a gap.
2. Quran text: take it letter by letter from the Tanzil Uthmani or simple-clean text (https://tanzil.net, name it in SOURCES.md; keep its terms), never from memory;
   keep a machine check (a small script in the scene's folder or tools-like, run by hand) that every string used in the code is an exact substring
   of that file. The calligraphy: real letter shapes with correct joining. Fonts under the SIL OFL only (Amiri is in src/scenes/imam-reza-shrine/fonts.js; a thuluth-like
   OFL face if one exists); bake the shaped lines into fixed outlines with hb-view / hb-shape (installed at /opt/homebrew/bin) as sacred-name.js does (look at it first), so every
   device draws the same. The belt is written in stacked thuluth jali: approximate its density by arranging words on two levels only if the reading order stays correct;
   otherwise one clean line that fills the band's height. Never mirrored, never cut through a word, never a wrong or missing letter or dot, no text upside down.
   Read every rendered piece back from a large picture and compare it with the text before you accept it.
3. Gold and silver thread in relief (padding: normal map), as the close photos show; the door curtain's layout as in the photos.
4. The names of persons: the curtain's dedication line names a ruler and dates: leave it as ornament (no names of people in this repo) and say so in the notes.
## Cost
No more triangles than now; textures at most what they are now plus 2048x2048; load time under 150 ms more. Report before and after.
