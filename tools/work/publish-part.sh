#!/bin/zsh
# publish-part.sh <id> "<what this part/pass added>" [extra files...]: put ONE scene's current files live now (owner, 22 Dec:
# "everything pushed to the site as soon as created, each pass, each part"). Takes only src/scenes/<id>.js, src/scenes/<id>/,
# places/<id>/ (minus refs/) and the extra files named (e.g. a shared library file you changed), on top of origin/main; adds
# the place's entry (from the working tree) and loader if the site lacks them; builds the whole site; pushes; never touches
# other scenes or shared files you did not name. One publish at a time (lock). Exit 0 = live in ~1 minute.
id=$1; msg=$2; shift 2; R=$HOME/p/iran-scenes; L=$R/.git/publish-part.lock
for n in {1..120}; do mkdir $L 2>/dev/null && break; sleep 5; done; trap 'rmdir $L 2>/dev/null' EXIT
T=$(mktemp -d)/pp; cd $R; git fetch -q origin; git worktree add -q --detach $T origin/main || exit 1
trap 'cd $R; git worktree remove --force $T 2>/dev/null; rmdir $L 2>/dev/null' EXIT
for f in src/scenes/$id.js src/scenes/$id places/$id "$@"; do [ -e $R/$f ] || continue; rm -rf $T/$f; mkdir -p $T/$(dirname $f); cp -R $R/$f $T/$(dirname $f)/; done
rm -rf $T/places/$id/refs
grep -rl "$HOME" $T/places/$id $T/src/scenes/$id* 2>/dev/null | while read f; do sed -i "" "s#$HOME#~#g" "$f"; done   # no machine paths in the public repo
python3 - $T $R $id <<'PY' || exit 1
import sys,re; T,R,i=sys.argv[1:]
p=T+'/src/places.js'; s=open(p).read()
if f"id: '{i}'," not in s:
    e=[l for l in open(R+'/src/places.js').read().split('\n') if l.startswith(f"  {{ id: '{i}',")]
    assert e, 'no places entry for '+i
    k=s.index('\n  { id: ')+1; s=s[:k]+e[0]+'\n'+s[k:]
s=re.sub(r"(\{ id: '"+re.escape(i)+r"',)(?![^\n]*built: true)", r"\1 built: true,", s); open(p,'w').write(s)
v=open(T+'/src/view.js').read()
if f"'{i}': () => import" not in v and f"{i}: () => import" not in v:
    v=v.replace('export const LOADERS = {', "export const LOADERS = {\n  '"+i+"': () => import('./scenes/"+i+".js'),",1); open(T+'/src/view.js','w').write(v)
PY
ln -s $R/node_modules $T/node_modules; cd $T
OUT=dist-x node tools/build.mjs > $T.log 2>&1 || { grep -B2 -A6 -i "error" $T.log | head -20; echo "BUILD FAILED, nothing published"; exit 1; }
rm -rf dist-x node_modules; git add -A src places; for f in "$@"; do git add -A -- "$f" 2>/dev/null; done; git diff --cached --quiet && { echo "nothing new to publish"; exit 0; }
git -c user.name="$(git -C $R config user.name)" -c user.email="$(git -C $R config user.email)" commit -q -m "$msg"
for n in 1 2 3 4 5; do git push -q origin HEAD:main 2>/dev/null && { echo "PUBLISHED $(git log --oneline -1 | cut -c1-70)"; exit 0; }; git fetch -q origin; git rebase -q origin/main || { git rebase --abort; echo "REBASE CONFLICT, not published"; exit 1; }; sleep 3; done
echo "PUSH FAILED"; exit 1
