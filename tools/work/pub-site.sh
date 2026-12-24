#!/bin/zsh
# pub-site.sh "<message>" [paths...]: publishes the site code from this working tree to main through a clean worktree,
# so unfinished scenes in the working tree are never published by accident. Copied always: src/pages, src/map, src/lib,
# the engine files, tools, site, docs/*.md, README.md, CLAUDE.md, CONTRIBUTING.md, places/ (text only: refs/ is
# git-ignored) and .github; plus every extra path given (e.g. src/scenes/<id>.js src/scenes/<id>). view.js keeps only
# the loaders of built places. A test build must pass, or nothing is published. Then commit, push (4 tries), reset the
# working tree's index to origin/main, and show the Pages run.
#   SRC=<dir>       copy from another checkout instead of this one
#   VIEW_HEAD=1     keep view.js and places.js as on origin/main;  VIEW_ADD="id ..."  then add these loaders / built
#   DRY=1           build only, into dist-dry/, publish nothing
R=${0:A:h:h:h}; msg=$1; shift; [ "$msg" ] || { echo 'usage: pub-site.sh "<message>" [paths...]'; exit 1; }
T=$(mktemp -d)/pub; cd $R; git fetch -q origin; git worktree add -q --detach $T origin/main || exit 1
S=${SRC:-$R}; [ -d $S/src ] || exit 1
cd $S; rm -rf $T/src/pages $T/src/map $T/src/lib $T/tools $T/site; mkdir -p $T/src $T/docs
cp -R src/pages src/map $T/src/; [ -d src/lib ] && cp -R src/lib $T/src/; cp -R tools site $T/
cp src/engine.js src/places.js src/view.js src/sky.js src/tex.js src/bird.js $T/src/; cp src/scenes/README.md $T/src/scenes/
cp README.md CLAUDE.md $T/; [ -f CONTRIBUTING.md ] && cp CONTRIBUTING.md $T/; cp .gitignore $T/; cp docs/*.md $T/docs/
[ -d .github ] && cp -R .github $T/
[ -d places ] && rsync -a --include '/*/refs/README.md' --exclude '/*/refs/*' places/ $T/places/
[ "$VIEW_HEAD" ] && git -C $R show origin/main:src/view.js > $T/src/view.js   # keep unpublished work in view.js out
[ "$VIEW_HEAD" ] && git -C $R show origin/main:src/places.js > $T/src/places.js
[ "$VIEW_ADD" ] && for i in ${=VIEW_ADD}; do grep -q "'$i'" $T/src/view.js || perl -0pi -e "s#^export const LOADERS = \{#export const LOADERS = {\n  '$i': () => import('./scenes/$i.js'),#m" $T/src/view.js; done
[ "$VIEW_ADD" ] && for i in ${=VIEW_ADD}; do perl -pi -e "s/(\{ id: '$i',)(?!.*built: true)/\1 built: true,/" $T/src/places.js; done
cd $S; for f in "$@"; do rm -rf $T/$f; mkdir -p $T/$(dirname $f); cp -R $S/$f $T/$(dirname $f)/; done; ln -s $R/node_modules $T/node_modules
python3 - $T <<'PY' || { git -C $R worktree remove --force $T; exit 1; }
import sys, re, subprocess
T = sys.argv[1]
built = set(subprocess.check_output(['node', '-e', "import(process.argv[1]).then(m=>console.log(m.PLACES.filter(p=>p.built).map(p=>p.id).join(' ')))", T + '/src/places.js'], text=True).split())
p = T + '/src/view.js'; v = open(p).read().split('\n')
v = [l for l in v if "import('./scenes/" not in l or re.search(r"scenes/([\w-]+)\.js", l)[1] in built]; open(p, 'w').write('\n'.join(v))
n = sum("import('./scenes/" in l for l in v); print('loaders', n, 'built', len(built)); assert n == len(built) >= 20
PY
cd $T; [ -f tools/library-index.mjs ] && node tools/library-index.mjs; node tools/check-places.mjs || echo "(check-places: warnings above, not blocking)"
OUT=dist-x node tools/build.mjs > $T.log 2>&1 || { grep -A4 "ERROR" $T.log | head -12; tail -5 $T.log; echo BUILD FAILED, nothing published; cd $R; git worktree remove --force $T; exit 1; }
tail -1 $T.log; [ $DRY ] && { rm -rf $R/dist-dry; mv dist-x $R/dist-dry; cd $R; git worktree remove --force $T; exit; }
rm -rf dist-x; git add -A src README.md CLAUDE.md CONTRIBUTING.md .gitignore .github docs site tools places 2>/dev/null
git commit -q -m "$msg"; git show --stat --format='%s' HEAD | tail -25; ok=
for n in 1 2 3 4; do git push -q origin HEAD:main && { ok=1; break; }; sleep 15; done
cd $R; git worktree remove --force $T; [ $ok ] || { echo PUSH FAILED; exit 1; }; git fetch -q origin; git reset -q --mixed origin/main; sleep 75; gh run list -L 1
