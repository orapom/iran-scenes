# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented).
"Estimated from photos" values come from the scene code (`src/scenes/ganjnameh/…`) and the build log of 15 Dec 2026
(`briefs/2026-12-15-progress.md`); no site plan or survey was used.

## The place

| Fact | Value | Source |
|---|---|---|
| Map pin | 34.7624 N, 48.4374 E | `src/places.js` |
| Date | about 521–465 BC; left inscription Darius I (522–486 BC), right one Xerxes I (486–465 BC) | `src/places.js`; [Wikipedia](https://en.wikipedia.org/wiki/Ganjnameh) |
| Position of the panels | Darius upper left, Xerxes lower right | [Encyclopaedia Iranica, "Ganj-nāma"](https://iranicaonline.org/articles/ganj-nama-); [Persian Wikipedia](https://fa.wikipedia.org/wiki/گنجنامه) |
| Altitude | about 2,000 m | [Encyclopaedia Iranica](https://iranicaonline.org/articles/ganj-nama-); [Wikipedia](https://en.wikipedia.org/wiki/Ganjnameh) |
| Distance from Hamadan | 12 km SW (Iranica, Wikipedia); 8 km SW (Livius); about 5 km W/SW (Persian Wikipedia). Sources disagree | [Iranica](https://iranicaonline.org/articles/ganj-nama-); [Livius](https://www.livius.org/articles/place/gandj-nameh/gandj-nameh-darius-inscription/); [Persian Wikipedia](https://fa.wikipedia.org/wiki/گنجنامه) |
| Panel size (published) | 2 × 3 m each (Iranica, Wikipedia); about 2.9 m long, 1.9 m wide, 30 cm deep (Persian Wikipedia) | as named |
| Lines and columns | each inscription three columns of 20 lines; Old Persian left, Elamite middle, Babylonian right | [Livius](https://www.livius.org/articles/place/gandj-nameh/gandj-nameh-darius-inscription/); [Persian Wikipedia](https://fa.wikipedia.org/wiki/گنجنامه) |
| Waterfall height | 12 m (the brief: "about 12 m") | [Persian Wikipedia](https://fa.wikipedia.org/wiki/گنجنامه); `briefs/2026-12-15-task.md` |
| Waterfall position | about 60 m up-valley, behind and left of the terrace; not visible from the terrace | build log 15 Dec 2026, from photo `refs/r03.jpg` |
| National heritage list | no. 92, 15 Dey 1310 SH | [Persian Wikipedia](https://fa.wikipedia.org/wiki/گنجنامه) |

## The scene as built (estimates)

| Fact | Value | Source |
|---|---|---|
| Panels in the model | about 2.9 m wide × 2.4 m high each, the right one 1.4 m lower; recess depth 0.26 m | `rock.js` `FACE`; estimated from photos |
| Face | origin (panels' meeting point) at (0, 4.85, −2.4); tilted back 18° | `rock.js` `FACE`, `TILT`; build log 15 Dec 2026 (outline rebuilt from `refs/r58.jpg`) |
| Boulder outline | slanted left edge, undercut, rounded high corner, top falling to the right, panels in the upper left | build log 15 Dec 2026, read from `refs/r58.jpg` |
| Platform and steps | platform 0.6 m above the terrace; three steps; rubble wall about 2.6–2.9 m high | `site.js`; estimated from photos |
| Information boards | two, about 1.86 × 1.1 m, dark blue (#21497f), Persian above, English below | `site.js`; estimated from photos |
| Lamp posts, railing | posts 5.0 and 5.4 m; railing 1.05 m, dark green | `site.js`; estimated from photos |
| Trees | poplars 17–24 m along the stream, a walnut 11 m, an elm 9 m (species by eye from photos) | `site.js` `plantList()` |
| Rock | grey granite with quartz, feldspar and biotite specks; rounded "woolsack" boulders on the slope | `tex.js`, `rock.js`; from photos |
| Night | no night photo found; the sources only say the site and waterfall are lit | build log 15 Dec 2026 |

## Inscriptions

The model's panels carry abstract wedge signs, not these texts. The published texts, for whoever makes them readable:

**DE (Darius), Old Persian transliteration**, as given by
[Livius, "Gandj Nameh, Darius' Inscription"](https://www.livius.org/articles/place/gandj-nameh/gandj-nameh-darius-inscription/)
(20 lines, word dividers `\`):

```text
baga \ vazraka \ Auramazdâ
\ hya \ imâm \ bûmim \
adâ \ hya \ avam \ asmâ
nam \ adâ \ hya \ martiya
m \ adâ \ hya \ šiyâti
m \ adâ \ martiyahyâ \
hya \ Dârayavaum \ xšâya
thiyam \ akunauš \ aiva
m \ parunâm \ xšâyath
iyam \ aivam \ parunâm
\ framâtâram \ adam \
Dârayavauš \ xšâyathi
ya \ vazraka \ xšâyathiya \
xšâyathiyânâm \ xš
âyathiya \ dahyunâm \ pa
ruzanânâm \ xšâyath
iya \ ahyâyâ \ bûmiy
â \ vazrakâyâ \ dûraiy
\ apiy \ Vištâspahy
â \ puça \ Haxâmanišiya
```

English (same page): "A great god is Ahuramazda, who created this earth, who created yonder heaven, who created men,
who created happiness for man, who made Darius king. One king for many, one lord for all. I am Darius, the great king,
king of kings, king of countries containing all kinds of men, king in this great earth far and wide, son of
Hystaspes, an Achaemenian."

**XE (Xerxes), Old Persian transliteration**, as given by
[Livius, "Gandj Nameh, Xerxes' Inscription"](https://www.livius.org/articles/place/gandj-nameh/gandj-nameh-xerxes-inscription/):

```text
baga \ vazraka \ Auramazdâ \
hya \ mathišta \ bagânâm \
hya \ imâm \ bumim \ ad
â \ hya \ avam \ asmânam \
adâ \ hya \ martiyam \ ad
â \ hya \ šiyâtim \ adâ
\ martiyahyâ \ hya \ Xša
yâršâm \ xšâyathiyam \
akunauš \ aivam \ parun
âm \ xšâyathiyam \ aivam
\ parunâm \ framâtâram
\ adam \ Xšayâršâ \ xšâ
yathiya \ vazraka \ xšâyathi
ya \ xšâyathiyânâm \ xš
âyathiya \ dahyunâm \ par
uzanânâm \ xšâyathiya \
ahiyâyâ \ bumiyâ \ va
zrakâyâ \ duraiy \ apiy
\ Dârayavahauš \ xšâyathiya
hyâ \ puça \ Haxâmanišiya
```

English (same page): "A great god is Ahuramazda, who is the greatest god, who created this earth, who created yonder
heaven, who created men, who created happiness for man, who made Xerxes king. One king for many, one lord for all. I am
Xerxes, the great king, king of kings, king of countries containing all kinds of men, king in this great earth far and
wide, son of king Darius, an Achaemenian."

The Elamite and Babylonian columns: no exact text recorded here yet.
