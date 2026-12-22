#!/bin/zsh
# main-one.sh <id>: runs one scene worker (the agent CLI, headless) on the brief places/<id>/briefs/TASK.md. The worker
# logs to places/<id>/briefs/PROGRESS.md (one line per step, last line DONE). Run output goes to .work/<id>/.
# Settings: AGENT_CLI (default claude), AGENT_MODEL (default: the CLI's own), AGENT_CONFIG_DIR (default: the CLI's
# default account). Retries on network errors only.
export CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0   # else background helpers die 10 min after the last turn
id=$1; [ "$id" ] || { echo "usage: main-one.sh <id>"; exit 1; }
R=${0:A:h:h:h}; W=${ISC_SCRATCH:-$R/.work}; mkdir -p $W/$id; cd $R
[ -f places/$id/briefs/TASK.md ] || { echo "no brief: places/$id/briefs/TASK.md"; exit 1; }
echo "$(date '+%F %T') start $id" >> $W/queue.log
for try in {1..12}; do
  out=$W/$id/run-$(date +%s).json
  ${AGENT_CONFIG_DIR:+env} ${AGENT_CONFIG_DIR:+CLAUDE_CONFIG_DIR=$AGENT_CONFIG_DIR} ${AGENT_CLI:-claude} -p "Read places/$id/briefs/TASK.md and tools/work/brief-common.md and carry the task out autonomously (the newest section at the end comes first). If places/$id/briefs/PROGRESS.md already has progress, continue from there. Log each step there (HH:MM, one line); last line DONE. Other workers edit other scenes in this repo at the same time: touch only your own scene files and places/$id/." \
    ${AGENT_MODEL:+--model} $AGENT_MODEL --allowedTools "Bash Read Write Edit Glob Grep WebSearch WebFetch" --permission-mode acceptEdits --output-format json < /dev/null > $out 2>> $W/$id/worker.out
  code=$?; echo "exit $code $(date '+%F %T')" >> $W/$id/worker.out
  [[ $code -eq 0 ]] && break
  grep -qE "ENETUNREACH|ENOTFOUND|ECONNRESET|ETIMEDOUT|ECONNREFUSED|Connection error" $out || break
  sleep 300
done
echo "$(date '+%F %T') end $id (exit $code)" >> $W/queue.log
