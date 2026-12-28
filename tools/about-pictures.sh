#!/bin/zsh
# about-pictures.sh <base url of a served build> <id ...>: the picture that opens a scene's account, drawn by the scene itself: site/about/<id>-day.webp and -night.webp, 1600 x 900.
# The scene's opening view, at 16:30 and at 21:30 local time (DAY=, NIGHT= other times; Q= quality). Look at both before you publish them; take them again when the opening view has changed.
R=${0:A:h:h}; B=${1%/}; shift; T=$(mktemp -d); mkdir -p $R/site/about
for id in "$@"; do for k in day night; do
  [ $k = day ] && t=${DAY:-16:30} || t=${NIGHT:-21:30}
  SHOT_TIMEOUT=${SHOT_TIMEOUT:-240} node $R/tools/work/shot.mjs "$B/$id/?embed=1&time=$t" $T/$id-$k.jpg --frames 40 | cut -c1-200
  [ -s $T/$id-$k.jpg ] && cwebp -quiet -q ${Q:-80} -crop 0 80 2560 1440 -resize 1600 900 $T/$id-$k.jpg -o $R/site/about/$id-$k.webp && ls -la $R/site/about/$id-$k.webp | awk '{print $5, $NF}'
done; done; rm -rf $T
