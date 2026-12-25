#!/bin/zsh
# judge.sh <folder with the pictures and QUESTION.md> [out file]: one independent Opus 5.6 reviewer, called bare: no rules, no
# services, only Read and Glob, short cache. Same marks as before for 45 % less (token-trial/RESULT.md). Three judges = call it three times.
# Account: claude-work first; main only when that does not answer and MAIN-OK is fresh (owner's cap), as run-model.sh.
W=$HOME/p/iran-scenes-work; D=${1:A}; O=${2:-$D/answer-$$.txt}; O=${O:A}; [ -f $D/QUESTION.md ] || { echo "no $D/QUESTION.md"; exit 2; }
ok(){ CLAUDE_CONFIG_DIR=$HOME/.claude-work claude -p "Reply with OK" --model claude-opus-5-6 --tools "" --setting-sources project,local --strict-mcp-config </dev/null 2>/dev/null | grep -q OK; }
if ok; then export CLAUDE_CONFIG_DIR=$HOME/.claude-work; elif [ -n "$(find $W/MAIN-OK -mmin -90 2>/dev/null)" ]; then unset CLAUDE_CONFIG_DIR; else echo "no account free: claude-work is full and MAIN-OK is missing or old"; exit 3; fi
cd $D && FORCE_PROMPT_CACHING_5M=1 claude -p "Read QUESTION.md in this folder and do what it says. Look at every picture it names. Answer only in the form it asks for." --model claude-opus-5-6 --tools "Read,Glob" --allowedTools "Read,Glob" --setting-sources project,local --strict-mcp-config --output-format text </dev/null > $O; r=$?; echo "$O"; exit $r
