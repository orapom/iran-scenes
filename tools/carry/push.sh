#!/bin/zsh
# push.sh <place id> <folder of pack.py>: puts a place's files for the Rust player on the branch `cooked`, under rust/<id>-<hash>/ (one commit, replaced each time; everything else on it stays, older folders of the same
# place too when KEEP=1). Prints the folder's name, which goes into site/rust/places.json. DRY=1: no push. Push it before the page that asks for it. (As tools/cook/push.sh does.)
set -e; id=$1; F=${2:A}; [[ $id == [a-z]* && -f $F/place.bin ]] || { sed -n 2,3p $0; exit 2; }
R=$(git rev-parse --show-toplevel); I=$(mktemp -d)/index; export GIT_INDEX_FILE=$I; cd $R; h=$(cd $F; for f in *.bin levels.json; do shasum -a 256 $f; done | shasum -a 256 | cut -c1-10); to=rust/$id-$h
old=$(git ls-remote origin refs/heads/cooked | cut -f1); [[ -n $old ]] || { echo "no branch cooked"; exit 4; }; git fetch -q origin cooked; git read-tree $old; [[ -n $KEEP ]] || git ls-files -- "rust/$id-*" | git update-index --force-remove --stdin
for f in $F/*.bin $F/levels.json; do echo "100644 $(git hash-object -w $f)	$to/${f:t}"; done | git update-index --add --index-info
c=$(git commit-tree $(git write-tree) -m "Cooked: $id for the Rust trial (rust/place/README.md): our own shapes and drawings, packed"); git ls-tree -r -l $c | awk '{n[substr($5,1,index($5,"/")-1)]+=$4} END {for (k in n) print k, int(n[k]/1048576) " MB"}'
[[ -n $DRY ]] && { echo "DRY: would push $c, folder $id-$h"; exit 0; }
git push -q --force-with-lease=refs/heads/cooked:${old} origin "${c}:refs/heads/cooked" || { echo "NOT PUSHED: refused"; exit 4; }
echo "PUSHED $c to cooked, folder $id-$h"
