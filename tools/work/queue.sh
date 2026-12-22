#!/bin/zsh
# queue.sh: runs the scenes listed in .work/queue.txt (one id per line, # for comments) one at a time, each in a tmux
# session isc-<id> through main-one.sh, until its places/<id>/briefs/PROGRESS.md ends in DONE (at most 20 starts each).
# Before each start it checks the agent CLI answers (waits 5 min while it does not, e.g. at a usage limit). With
# ISC_LIMITS_CMD set (a command printing {"seven_day":{"pct":N}}) it pauses all workers at ISC_CAP % (default 95)
# and resumes after the reset. Output: .work/queue.log.
R=${0:A:h:h:h}; W=${ISC_SCRATCH:-$R/.work}; mkdir -p $W; touch $W/queue.txt
typeset -A tries
isdone() { [[ -f $R/places/$1/briefs/PROGRESS.md && "$(grep -v '^ *$' $R/places/$1/briefs/PROGRESS.md | tail -1)" == DONE* ]]; }
running() { tmux has-session -t "=isc-$1" 2>/dev/null; }
start() {
  local id=$1 o; [[ ${tries[$id]:-0} -ge 20 ]] && return
  o=$(${AGENT_CONFIG_DIR:+env} ${AGENT_CONFIG_DIR:+CLAUDE_CONFIG_DIR=$AGENT_CONFIG_DIR} ${AGENT_CLI:-claude} -p "Reply with OK" ${AGENT_MODEL:+--model} $AGENT_MODEL --output-format text < /dev/null 2>&1)
  if print -r -- "$o" | grep -q "^OK"; then tries[$id]=$(( ${tries[$id]:-0} + 1 )); tmux new-session -d -s "isc-$id" "${0:A:h}/main-one.sh $id"; echo "$(date '+%F %T') start $id"; sleep 20
  else echo "$(date '+%F %T') waiting: $(print -r -- "$o" | tail -1 | cut -c1-160)"; sleep 300; fi
}
CAP=${ISC_CAP:-95}
capped() { [ "$ISC_LIMITS_CMD" ] || return 1; local p; p=$(eval "$ISC_LIMITS_CMD" 2>/dev/null | python3 -c "import json,sys;d=json.load(sys.stdin);print(int((d.get('seven_day') or {}).get('pct',0) or 0))" 2>/dev/null); [[ ${p:-0} -ge $CAP ]]; }
while true; do
  if capped; then
    for s in $(tmux ls -F '#S' 2>/dev/null | grep '^isc-'); do tmux kill-session -t "=$s"; echo "$(date '+%F %T') use at ${CAP}%: paused ${s#isc-} (resumes from its log after the reset)"; done
    sleep 600; continue
  fi
  for id in $(grep -v '^#' $W/queue.txt); do isdone $id && continue; running $id || start $id; break; done
  sleep 30
done >> $W/queue.log 2>&1
