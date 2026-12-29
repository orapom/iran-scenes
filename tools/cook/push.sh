#!/bin/zsh
# push.sh <id> <folder with low.bin and rest-*.bin>: puts one scene's cooked files on the branch `cooked` (one commit, replaced each time; the other scenes' files stay). DRY=1: no push.
# Push it before the code that asks for it; the site takes it with its next build.
set -e; id=$1; F=${2:A}; [[ $id == [a-z]* && -f $F/low.bin ]] || { sed -n 2,3p $0; exit 2; }
R=$(git rev-parse --show-toplevel); I=$(mktemp -d)/index; export GIT_INDEX_FILE=$I; cd $R
old=$(git ls-remote origin refs/heads/cooked | cut -f1); if [[ -n $old ]]; then git fetch -q origin cooked; git read-tree $old; git ls-files -- "$id/" | git update-index --force-remove --stdin; else git read-tree --empty; fi
for f in $F/rest-*.bin; do (( $(stat -f %z $f 2>/dev/null || stat -c %s $f) < 100000000 )) || { echo "NOT PUSHED: ${f:t} is over 100 MB, which the repo refuses: cook again (tools/cook.mjs splits it)"; exit 4; }; done
for f in $F/low.bin $F/marks.bin $F/rest-*.bin; do git update-index --add --cacheinfo 100644,$(git hash-object -w $f),$id/${f:t}; done
c=$(git commit-tree $(git write-tree) -m "Cooked sheets of $id: our own drawings, ready made for phones (src/cooked/README.md)"); git ls-tree -r -l $c
[[ -n $DRY ]] && { echo "DRY: would push $c"; exit 0; }
git push -q --force-with-lease=refs/heads/cooked:${old} origin "${c}:refs/heads/cooked" || { echo "NOT PUSHED: refused; do not publish src/cooked/checked.json"; exit 4; }
echo "PUSHED $c to cooked"
