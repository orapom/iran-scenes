#!/bin/zsh
# build.sh [ship]: drape every garment on every posture (skipped for those already in out/mesh, or with "ship"), then pack the figures into src/lib/people/draped/data
cd ${0:A:h}; export PEOPLE_OUT=${PEOPLE_OUT:-$PWD/out}; mkdir -p $PEOPLE_OUT/mesh $PEOPLE_OUT/look; D=${0:A:h:h:h}/src/lib/people/draped/data; mkdir -p $D
d() { [[ -f $PEOPLE_OUT/mesh/$2_$3.npz ]] || blender -b --python $1 -- "${@:2}" || exit 1; }
if [[ $1 != ship ]]; then
  for p in m_hang m_clasp m_walk; do d drape.py $p shirt .0085; d drape.py $p trousers .0095; done
  for p in f_hang f_clasp f_walk; do d drape.py $p manteau .0095; d drape.py $p trousersf .0095; done
  d drape.py f_chador trousersf .0095
  d veil.py f_clasp scarf .009; d veil.py f_hang scarf .009 mirror; d veil.py f_walk scarf .009; d veil.py f_chador chador .0125      # (in this order: one takes from another)
fi
for p in m_hang m_clasp m_walk f_hang f_clasp f_walk f_chador; do for l in close near; do
  blender -b --python ship.py -- $p $l $PEOPLE_OUT/$p-$l.gz | grep SHIP | cut -c1-90 || exit 1
  { echo "// made by tools/people/ship.py from sculpted and draped parts; do not edit"; printf "export default '"; base64 -i $PEOPLE_OUT/$p-$l.gz | tr -d '\n'; echo "';"; } > $D/${p/_/-}-$l.js
done; done
