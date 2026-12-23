#!/bin/zsh
# The main page's letters (site/fonts/markazi.woff2): Markazi Text, one family for Persian and Latin (SIL Open Font License,
# site/fonts/markazi-OFL.txt), cut down to the signs the page and its map use. Needs fonttools and brotli for Python.
#   PYFTSUBSET=<path> zsh tools/make-home-font.sh <MarkaziText[wght].ttf from the open font collection>
set -e; cd "${0:h}/.."
TXT=$(node -e '
const r=(f)=>require("fs").readFileSync(f,"utf8");let s=r("src/map/home.json").replace(/"(arcs|lakes|kinds)":"[^"]*"/g,"").replace(/"water":\[[^\]]*\]/,"")+r("src/map/home-names.json")+r("src/pages/home.js")+r("site/index.html")+"۰۱۲۳۴۵۶۷۸۹٬٫آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیءأؤئةۀيكًٌٍَُِّْٔ«»؛؟،";
for(let i=32;i<127;i++)s+=String.fromCharCode(i);console.log([...new Set(s)].filter(c=>c>" ").map(c=>c.codePointAt(0).toString(16)).join(","))')
${PYFTSUBSET:-pyftsubset} "$1" --unicodes="$TXT,20,a0,200c,200d,2013,2019,b7" --layout-features='kern,liga,rlig,calt,ccmp,init,medi,fina,isol,mark,mkmk,locl' --flavor=woff2 --output-file=site/fonts/markazi.woff2
ls -l site/fonts/markazi.woff2
