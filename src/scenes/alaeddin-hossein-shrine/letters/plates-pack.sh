# the great hall's upper plates packed from the repo's root: 24:55 with its Persian line as one picture (3.0969 x 0.465 m, 6660 x 1000 units), 39:9
L=src/scenes/alaeddin-hossein-shrine/letters; T=$(mktemp); cat $L/nur55.draw $L/nur55-fa.draw > $T
python3 src/lib/script/bake/pack.py draw $L/nur55.js nur55=$T:0:6660:3.0969:0.465 && node src/lib/script/bake/far.mjs $L/nur55.js
python3 src/lib/script/bake/pack.py draw $L/zumar9.js zumar9=$L/zumar9.draw:0:6660:3.0969:0.465 && node src/lib/script/bake/far.mjs $L/zumar9.js; rm $T
