for t in "1 -.35,3.9" "2 3.3,7.5" "3 6.9,10.64"; do set -- ${=t}; IN=b OUT=${P:-f}$1_ CROP=$2 CAMF=${CAMF:-cams3.json} python3 fine.py 2>/dev/null | grep 'photos\|1 79\|sun'; done
