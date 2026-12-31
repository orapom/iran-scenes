#!/bin/zsh
# push-floors.sh <file made by tools/cook/floors.mjs, <id>-<hash>.bin>...: puts walking floors on the branch `cooked`, folder floors/ (one commit, replaced each time; all else on it stays, and the floors a live site may
# still ask for: of each scene the file src/cooked/floors.json names on origin/main). DRY=1: no push. Push it before the mark goes live.
# --shaders or --painted first: the same for the lists of tools/cook/shaders.mjs and the orders of tools/cook/painted.mjs, folders shaders/ and painted/.
set -e; K=floors; [[ $1 == --(shaders|painted) ]] && { K=${1#--}; shift; }; (( $# )) || { sed -n 2,3p $0; exit 2; }; F=(); for f in "$@"; do [[ -f $f && ${f:t} == [a-z]*-[0-9a-f]*.bin ]] || { echo "no such file of $K: $f"; exit 2; }; F+=(${f:A}); done
R=$(git rev-parse --show-toplevel); cd $R; git fetch -q origin main; live=$(git show origin/main:src/cooked/$K.json 2>/dev/null || echo '{}')
for n in 1 2 3; do
  export GIT_INDEX_FILE=$(mktemp -d)/index; old=$(git ls-remote origin refs/heads/cooked | cut -f1); [[ -n $old ]] || { echo "no branch cooked"; exit 4; }; git fetch -q origin cooked; git read-tree $old
  for f in $F; do id=${${f:t}%-*}; git ls-files -- "$K/$id-*" | grep -E "^$K/$id-[0-9a-f]+\.bin$" | while read g; do [[ $live == *${g:t}* ]] || git update-index --force-remove "$g"; done; git update-index --add --cacheinfo 100644,$(git hash-object -w $f),$K/${f:t}; done
  c=$(git commit-tree $(git write-tree) -m "Ready made for phones: our own drawings, walking floors and lists (src/cooked/README.md)"); git ls-tree -r -l $c | grep "	$K/"; [[ -n $DRY ]] && { echo "DRY: would push $c"; exit 0; }
  git push -q --force-with-lease=refs/heads/cooked:${old} origin "${c}:refs/heads/cooked" && { echo "PUSHED $c to cooked"; exit 0; }; sleep 5   # (somebody pushed meanwhile: theirs is taken in and tried again)
done; echo "NOT PUSHED: do not publish src/cooked/$K.json"; exit 4
