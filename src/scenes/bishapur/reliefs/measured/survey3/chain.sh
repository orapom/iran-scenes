# chain.sh <solution> : frame, first surface, cameras once more, surface, cameras, surface, rock
set -e
venv/bin/python export.py $1 3.158 0,2.5,0 | grep 'scale\|off'
python3 base.py | head -1
TAG=a STEPS=2 python3 face.py 2>/dev/null | tail -1
python3 rock.py 2>/dev/null | tail -1
python3 dense.py cams.json cams2.json a > dense1.log 2>&1; grep 'median' dense1.log | cut -c1-60
CAMF=cams2.json TAG=b STEPS=2 python3 face.py 2>/dev/null | tail -1
CAMF=cams2.json python3 rock.py 2>/dev/null | tail -1
python3 dense.py cams2.json cams3.json b > dense2.log 2>&1; grep 'median' dense2.log | cut -c1-60
CAMF=cams3.json TAG=b STEPS=3 python3 face.py 2>/dev/null | tail -1
CAMF=cams3.json python3 rock.py 2>/dev/null | tail -1
date +%H:%M
