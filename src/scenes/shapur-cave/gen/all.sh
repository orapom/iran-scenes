#!/bin/zsh
# all.sh <work dir>: everything the scene reads from data/, in order (about 8 minutes; Blender uses 4 cores)
set -e; cd ${0:A:h}; W=$1; B=/Applications/Blender.app/Contents/MacOS/Blender
nice python3 shell.py $W; nice python3 skin.py $W; nice python3 floors.py $W
for e in today complete; do nice -n 15 $B -t 4 -b -P bake.py -- $W $e 2>&1 | grep -E "BAKED|Error|Trace"; nice python3 pack.py $W $e; done
