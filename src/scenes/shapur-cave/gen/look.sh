#!/bin/zsh
# look.sh <work dir> <camera>...: quick pictures through the solved photo cameras, to lay beside the photos
W=$1; shift; for c in $@; do nice -n 15 /Applications/Blender.app/Contents/MacOS/Blender -t 4 -b -P ${0:A:h}/bake.py -- $W today look $W/../look/$c.png $c 2>&1 | grep -E "Error|Saved"; done
