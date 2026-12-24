#!/bin/zsh
# The treasury's letters (site/fonts/markazi-text.woff2): Markazi Text again (SIL Open Font License, site/fonts/markazi-OFL.txt), with every sign that
# inscriptions, their readings and the names in the cards need. Needs fonttools and brotli for Python.
#   PYFTSUBSET=<path> zsh tools/make-treasury-font.sh <MarkaziText[wght].ttf from the open font collection>
set -e; cd "${0:h}/.."
${PYFTSUBSET:-pyftsubset} "$1" --unicodes='20-7e,a0-17f,1e00-1eff,2bb-2bf,300-30c,323,331,600-6ff,200c-200f,2010-2026,2032,2033,d7' --layout-features='kern,liga,rlig,calt,ccmp,init,medi,fina,isol,mark,mkmk,locl' --flavor=woff2 --output-file=site/fonts/markazi-text.woff2
ls -l site/fonts/markazi-text.woff2
