#!/bin/zsh
# publish-part.sh <id> "<what this part/pass added>" [extra files...]: put ONE scene's current files live now (owner, 22 Dec:
# "everything pushed to the site as soon as created, each pass, each part"). Takes only src/scenes/<id>.js, src/scenes/<id>/,
# places/<id>/ (minus refs/) and the extra files named (e.g. a shared library file you changed), on top of origin/main; adds
# the place's entry (from the working tree) and loader if the site lacks them; builds the whole site; pushes; never touches
# other scenes or shared files you did not name. One publish at a time (lock). Exit 0 = live in ~1 minute.
# Library only: publish-part.sh - "<msg>" src/lib/<x>.js src/lib/<x> (no scene). SRC=<your worktree> takes the files from there
# instead of the main clone; a named shared file that is OLDER than the live one is refused, and an edit made on
# an older one is merged onto the live file, or refused on a conflict (FORCE=1 to insist). DRY=1: everything but the push, and what it would publish.
# Its weight is measured before it goes live (tools/guard.mjs, about a minute): over a limit AND heavier than the scene's own best is refused; WHY="the reason" lets it pass
# and is written into places/<id>/weight.csv (FORCE=1 alone does not; NOGUARD=1 leaves the measuring out where no browser can run, and says so).
# Asking for help, a missing message or an option in place of the id or message prints this text and publishes nothing.
[[ $# -ge 2 && ( $1 == - || $1 == [a-z0-9]* ) && $1 != *[^a-z0-9-]* && $2 == *[^[:space:]]* && $2 != -* ]] || { sed -n '2,/^\[\[/p' $0 | grep '^#' | cut -c3-; exit 2; }
id=$1; msg=$2; shift 2; R=$HOME/p/iran-scenes; L=$R/.git/publish-part.lock
# one at a time: the lock holds the number of its process; one whose process is gone (or an old one without a number, over 25 min) is taken over; after 15 min of waiting it stops
got=; free() { [[ $(cat $L/pid 2>/dev/null) == $$ ]] && { rm -f $L/pid; rmdir $L 2>/dev/null; }; }
for n in {1..180}; do mkdir $L 2>/dev/null && { echo $$ > $L/pid; got=1; break; }
  o=$(cat $L/pid 2>/dev/null); if [[ -n $o ]]; then kill -0 $o 2>/dev/null || { rm -f $L/pid; rmdir $L 2>/dev/null; continue; }
  elif [[ -n $(find $L -maxdepth 0 -mmin +25 2>/dev/null) ]]; then rmdir $L 2>/dev/null; continue; fi; sleep 5; done
[[ -n $got ]] || { echo "ANOTHER PUBLISH is running (process $(cat $L/pid 2>/dev/null)), nothing published; try again"; exit 1; }; trap free EXIT
T=$(mktemp -d)/pp; cd $R; git fetch -q origin; git worktree add -q --detach $T origin/main || exit 1
trap 'cd $R; git worktree remove --force $T 2>/dev/null; free' EXIT
hashof() { LC_ALL=C sed "s#$HOME#~#g" "$1" | git hash-object --stdin; }   # as it is published: the home path written as ~ (below)
S=${SRC:-$R}; own=(); [[ $id != - ]] && own=(src/scenes/$id.js src/scenes/$id places/$id)
if [[ -z $FORCE ]]; then for f in "$@"; do for g in $(git -C $T ls-tree -r --name-only HEAD -- $f); do
  [[ -f $S/$g ]] || { echo "REFUSED: $g is live but missing in $S"; exit 1; }
  h=$(hashof $S/$g); [[ $h == $(git -C $T rev-parse HEAD:$g) ]] && continue
  for c in $(git -C $T log --format=%h HEAD -- $g); do [[ $(git -C $T rev-parse -q --verify $c:$g) == $h ]] && { echo "REFUSED: $g in $S is an older published version ($c); update it first"; exit 1; }; done
done; done; fi
# the scene's own files: never put an older published version back over newer work (it happened twice from the main clone's stale copy)
if [[ -z $FORCE && $id != - ]]; then old=(); for g in $(git -C $T ls-tree -r --name-only HEAD -- $own | grep -v "/refs/"); do
  [[ -f $S/$g && $g != places/$id/(weight.csv|shaders.json) ]] || continue
  h=$(hashof $S/$g); [[ $h == $(git -C $T rev-parse HEAD:$g) ]] && continue
  for c in $(git -C $T log --format=%h HEAD -- $g); do [[ $(git -C $T rev-parse -q --verify $c:$g) == $h ]] && { old+=("$g ($c)"); break; }; done
done; (( $#old )) && { echo "REFUSED: $#old of $id's files in $S are older published versions; take origin/main's in first (FORCE=1 only to undo on purpose):"; print -l ${old[1,8]}; exit 1; }; fi
[[ $id != - && -d $S/places/$id && ! -f $S/places/$id/README.md ]] && own=(${own:#places/$id})   # only refs/ lies there (a library kept for a place built elsewhere): the live notes stay
for f in $own "$@"; do [ -e $S/$f ] || continue; rm -rf $T/$f; mkdir -p $T/$(dirname $f); cp -R $S/$f $T/$(dirname $f)/; done
if [[ $id != - ]]; then for g in weight.csv shaders.json first-minute.csv; do rm -f $T/places/$id/$g; git -C $T checkout -q HEAD -- places/$id/$g 2>/dev/null; done; fi   # written by the guard alone, below
[[ $id != - && ! -e $S/places/$id/LIBRARY.md ]] && git -C $T checkout -q HEAD -- places/$id/LIBRARY.md 2>/dev/null   # a worktree older than the list of books must not delete it
if [[ -z $FORCE && $# -gt 0 ]]; then python3 $T/tools/work/merge-shared.py $T $S "$@" || exit 1; fi   # never undo what others published since
[[ $id != - && -d $T/places/$id/refs ]] && find $T/places/$id/refs -mindepth 1 ! -name README.md -delete   # photos never go in; the README stays
p=(); for f in $own "$@"; do [ -e $T/$f ] && p+=($T/$f); done
(( $#p )) && grep -rlI "$HOME" $p 2>/dev/null | while read f; do sed -i "" "s#$HOME#~#g" "$f"; done   # no machine paths in the public repo
[[ $id == - ]] || python3 - $T $S $id <<'PY' || exit 1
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
# drawing code of a scene with ready-made sheets changed? Drawn once here (2 min): the same to the point, noted; else phones draw for themselves until it is cooked again (src/cooked/README.md)
if [[ -z $DRY ]] && grep -q "^cooked:" $T.log; then git fetch -q origin cooked; sed -n "s/^cooked: \([a-z0-9-]*\)'s .*/\1/p" $T.log | while read c; do node tools/cook.mjs $c dist-x --check < /dev/null 2>&1 | tail -6; done; fi
# the same for the walking floors (src/cooked/README.md, "Walking floors"; a minute or two a scene): compared cell by cell with the new code; the same: the mark is renewed in this publish; others: made again, pushed to `cooked`, noted.
# The scene's own, and of those a shared file has touched the first FLOORS_MAX (3). What could not be done is said in a plain line and does not stop the publish (30 Dec 2026: a mark had run out, phones read the floors themselves, nobody was told)
if [[ -z $DRY && -f tools/cook/stale.mjs ]]; then
  old=(${(f)"$(node tools/cook/stale.mjs --floors 2>/dev/null)"}); (( ${old[(Ie)$id]} )) && old=($id ${old:#$id}); (( $#old )) && git fetch -q origin cooked
  for c in ${old[1,${FLOORS_MAX:-3}]}; do rm -rf $T.floors; cp src/cooked/floors.json $T.floors.json; node tools/cook/floors.mjs $c dist-x $T.floors --fresh > $T.floors.log 2>&1 < /dev/null; r=$?; grep -v browser-cap $T.floors.log | tail -2 | cut -c1-300
    f=($T.floors/$c-*.bin(N)); if (( $#f )); then zsh tools/cook/push-floors.sh $f 2>/dev/null | grep "^PUSHED" || { cp $T.floors.json src/cooked/floors.json; echo "FLOORS: $c: made again, but not pushed to cooked"; }; elif (( r != 0 && r != 3 )); then cp $T.floors.json src/cooked/floors.json; echo "FLOORS: $c: could not be compared or made (code $r)"; fi; done; rm -rf $T.floors $T.floors.json $T.floors.log
  node tools/cook/stale.mjs || true   # what has run out all the same, sheets or floors: one line each
fi
# and for the list of its first shaders' texts (half a minute; site/ahead.js) and the orders to its dear sheets (a few minutes; src/painted.js), where it has them
if [[ -z $DRY && $id != - && -f tools/cook/shaders.mjs ]]; then for k in shaders painted; do [[ $k == shaders ]] && { grep -E "^shaders: " $T.log | grep -qE "[ ,]$id[ ,]" || continue; } || { grep -q "^painted: $id's " $T.log || continue; }
  rm -rf $T.$k; if [[ $k == shaders ]]; then node tools/cook/shaders.mjs dist-x $T.$k $id; else node tools/cook/painted.mjs $id dist-x $T.$k; fi < /dev/null 2>&1 | tail -1; f=($T.$k/$id-*.bin(N)); if (( ! $#f )) || ! zsh tools/cook/push-floors.sh --$k $f | grep "PUSHED"; then git checkout -q HEAD -- src/cooked/$k.json; echo "${k:u}: not made or not pushed, phones do without"; fi; rm -rf $T.$k; done; fi
# a mark of ready-made sheets that names a file not pushed: phones would draw everything themselves; FORCE=1 insists
[[ -f tools/cook/there.mjs ]] && { node tools/cook/there.mjs; c=$?; [[ -z $FORCE && $c == 1 ]] && { echo "COOKED: nothing published"; exit 1; }; }
# sacred texts: a wrong word, sign or verse stops the publishing, and so does a check that could not run (FORCE=1 insists); doubts about single strokes of a drawing are only shown
node tools/check-texts.mjs $([[ $id == - ]] || echo $id) > $T.texts 2>&1; c=$?; grep -E "^(SIGNS|WORDS|WRONG VERSE|cannot read|DRAWING|no Quran)" $T.texts | head -8
if [[ -z $FORCE ]] && { (( c > 1 )) || grep -qE "^(SIGNS|WORDS|WRONG VERSE|cannot read)" $T.texts; }; then echo "TEXTS: not right, or not checked (code $c), nothing published"; exit 1; fi
# its weight: a row in its table; code 3 = over a limit and heavier than before, seen twice (28 Dec 2026)
[[ -z $(git status --porcelain -- src places docs tools "$@") ]] && { echo "nothing new to publish"; exit 0; }   # (before the guard writes its row)
text=; git status --porcelain -uall | cut -c4- | grep -v "^node_modules$\|^dist-x/" | grep -qvE '^"?(places|docs)/' || text=1   # only text changed: nothing to weigh
if [[ $id != - && -n $text ]]; then echo "WEIGHT $id: only text changed, not measured"; elif [[ $id != - && -z $NOGUARD && -f tools/guard.mjs ]]; then node tools/guard.mjs $id --write --live origin/main --why "$WHY" < /dev/null; [[ $? == 3 ]] && { echo "TOO HEAVY, nothing published"; exit 1; }; elif [[ $id != - ]]; then echo "WEIGHT $id: not measured (NOGUARD)"; fi
rm -rf dist-x node_modules; [[ -f tools/library-index.mjs ]] && node tools/library-index.mjs > /dev/null; git add -A src places; [[ -f docs/LIBRARY.md ]] && git add docs/LIBRARY.md; for f in "$@"; do git add -A -- "$f" 2>/dev/null; done; git diff --cached --quiet && { echo "nothing new to publish"; exit 0; }
git -c user.name="$(git -C $R config user.name)" -c user.email="$(git -C $R config user.email)" commit -q -m "$msg"
# sources: every address used is in the lists, new rows are whole, the changelog says what was searched and found (owner, 28 Dec 2026); FORCE=1 insists
if [[ $id != - && -f tools/check-sources.mjs ]]; then node tools/check-sources.mjs $id --refs $S --gate; c=$?; [[ -z $FORCE && $c == 1 ]] && { echo "SOURCES: not written down whole, nothing published (tools/check-sources.mjs says what to add)"; exit 1; }; fi
# the change log says what was done and why: the scene's own, and docs/CHANGELOG.md when shared files go with it (owner, 28 Dec 2026); FORCE=1 insists
if [[ -f tools/check-changelog.mjs ]]; then lg=(); [[ $id != - ]] && lg+=$id; (( $# )) && lg+=shared; node tools/check-changelog.mjs $lg --gate; c=$?; [[ -z $FORCE && $c == 1 ]] && { echo "CHANGELOG: what was done, or why, is not written down, nothing published (form: places/_template/CHANGELOG.md; shared work: docs/CHANGELOG.md, name it among the files)"; exit 1; }; fi
# the account at <id>/about/: every claim to be followed to its source (owner, 28 Dec 2026). Stops a scene whose about.js says `cited: true` (code 4); a warning for the others. FORCE=1 insists
if [[ $id != - && -f tools/check-about.mjs ]]; then ln -s $R/node_modules node_modules 2>/dev/null; node tools/check-about.mjs $id --gate --links 4; c=$?; [[ -f tools/check-about-page.mjs ]] && { node tools/check-about-page.mjs $id || c=5; }; rm -f node_modules; [[ -z $FORCE && $c == 4 ]] && { echo "ABOUT: a claim cannot be followed to its source, nothing published (tools/check-about.mjs $id says which)"; exit 1; }; [[ -z $FORCE && $c == 5 ]] && { echo "ABOUT: the page is not whole in both languages, or something in it leads nowhere, nothing published (tools/check-about-page.mjs $id says what)"; exit 1; }; fi
[[ $id != - && -f tools/check-phone.mjs ]] && node tools/check-phone.mjs $id   # its weight on a phone when last measured: a warning only
[[ -n $DRY ]] && { echo "DRY: would publish"; git show --stat --format=%s HEAD | tail -12; exit 0; }
for n in 1 2 3 4 5; do git push -q origin HEAD:main 2>/dev/null && { echo "PUBLISHED $(git log --oneline -1 | cut -c1-70)"; exit 0; }; git fetch -q origin; git rebase -q origin/main || { git rebase --abort; echo "REBASE CONFLICT, not published"; exit 1; }; sleep 3; done
echo "PUSH FAILED"; exit 1
