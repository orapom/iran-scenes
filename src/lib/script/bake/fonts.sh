#!/bin/sh
# fetches the fonts the hands are shaped from (all SIL Open Font License 1.1) into a folder outside the repo's files:
#   sh src/lib/script/bake/fonts.sh .work/script-fonts
# The fonts themselves are never shipped: only the outlines a text uses.
set -e; D=${1:-.work/script-fonts}; mkdir -p "$D"; G=https://raw.githubusercontent.com/google/fonts/main/ofl
curl -fsSL -o "$D/thuluth.ttf" 'https://fontlibrary.org/assets/fonts/layla-thuluth/51787362b708714d8a4b97fc9eff3c1d/1b94da2b3fe635bf74c41479142a68d7/LaylaThuluthRegular.ttf'
curl -fsSL -o "$D/naskh.ttf" $G/amiri/Amiri-Bold.ttf
curl -fsSL -o "$D/nastaliq.ttf" "$G/notonastaliqurdu/NotoNastaliqUrdu%5Bwght%5D.ttf"
curl -fsSL -o "$D/kufic.ttf" $G/qahiri/Qahiri-Regular.ttf
curl -fsSL 'https://tanzil.net/pub/download/index.php?quranType=simple&outType=txt-2&agree=true' -o "$D/quran-simple.txt"
curl -fsSL 'https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt-2&agree=true' -o "$D/quran-uthmani.txt"
