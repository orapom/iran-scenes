#!/bin/zsh
# wait-end.sh: returns when any running worker session (tmux isc-*) ends (new starts do not wake it), at most ~9 hours;
# then prints the time, the end of .work/queue.log and the sessions still running.
R=${0:A:h:h:h}; W=${ISC_SCRATCH:-$R/.work}; l() { tmux ls -F '#{session_name} #{session_created}' 2>/dev/null | grep '^isc-' | sort; }
a=$(l); for i in {1..1100}; do sleep 30; b=$(l); [[ -n $(comm -23 <(echo $a) <(echo $b) | grep isc-) ]] && break; a=$b; done; date; tail -3 $W/queue.log 2>/dev/null; echo "$b"
