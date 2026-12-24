# the bands drawn or completed in pass 24, packed from the repo's root
L=src/scenes/alaeddin-hossein-shrine/letters; P=${PY:-python3}
$P src/lib/script/bake/pack.py draw $L/buruj2.js buruj=$L/buruj2.draw:-11560:11560:17.6:0.7583 && node src/lib/script/bake/far.mjs $L/buruj2.js
$P src/lib/script/bake/pack.py draw $L/qadr2.js qadr=$L/qadr2.draw:-2280:11380:8.369:0.6127 && node src/lib/script/bake/far.mjs $L/qadr2.js
$P src/lib/script/bake/pack.py draw $L/kalima.js kalima=$L/kalima.draw:-10:1190:1.2:1.0
