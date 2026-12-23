#!/bin/zsh
# review.sh <id...>: prints each worker's state (session running or ended, last line of its log). For those whose log
# ends in DONE: one test build, then day/night x desktop/phone shots into .work/review/ and a 2x2 sheet
# .work/review/s-<id>.jpg (needs python3 with Pillow), the worker's last "differs" line, and a scan of the scene code
# for anything that looks like a copied photo or a credit line (which must never be in src/).
R=${0:A:h:h:h}; W=${ISC_SCRATCH:-$R/.work}; P=${PORT:-8120}; mkdir -p $W/review; cd $R; date +%H:%M; D=()
log() { ls -t places/$1/briefs/PROGRESS.md places/$1/briefs/*progress*.md 2>/dev/null | head -1; }
for i in $@; do
  tmux has-session -t "=isc-$i" 2>/dev/null && s=running || s=ended; L=$(log $i)
  echo "== $i $s: $(grep -v '^ *$' $L 2>/dev/null | tail -1 | cut -c1-200)"
  grep -v '^ *$' $L 2>/dev/null | tail -1 | grep -q '^DONE' && D+=($i)
done
[ "$ISC_LIMITS_CMD" ] && eval "$ISC_LIMITS_CMD"
[ ${#D} -eq 0 ] && exit
OUT=dist-review BUILD_EXTRA=${(j:,:)D} node tools/build.mjs 2>&1 | tail -1
node tools/serve.mjs $P dist-review > /dev/null & SP=$!; trap "kill $SP 2>/dev/null" EXIT; sleep 1; node tools/serve.mjs --check $P dist-review || exit 1
for id in $D; do
  for th in day night; do for m in "" --mobile; do
    node tools/work/shot.mjs "http://localhost:$P/$id/?theme=$th" $W/review/$id-$th${m:+-m}.jpg $m --frames 30 </dev/null | cut -c1-110
  done; done
  python3 - $W/review/$id $W/review/s-$id.jpg <<'PY' 2>/dev/null || echo "(no sheet: python3 with Pillow needed)"
import sys
from PIL import Image
b, out = sys.argv[1:]
ims = [Image.open(f'{b}-{n}.jpg').convert('RGB') for n in ('day', 'night', 'day-m', 'night-m')]
h = 800; ims = [i.resize((int(i.width * h / i.height), h)) for i in ims]
W = ims[0].width + ims[1].width + ims[2].width + ims[3].width + 18; s = Image.new('RGB', (W, h), 'white'); x = 0
for i in ims: s.paste(i, (x, 0)); x += i.width + 6
s.save(out, quality=88)
PY
  grep -i "differs" $(log $id) 2>/dev/null | tail -1 | cut -c1-700
  grep -rn -i -E "flickr|commons|photo by|©|wikimedia|unsplash|http|base64" src/scenes/$id.js src/scenes/$id 2>/dev/null | head -3
done
