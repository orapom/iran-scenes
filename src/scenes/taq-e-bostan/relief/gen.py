"""python3 gen.py [names]: sculpt the panels and write their modules here. PREVIEW=<folder> also writes lit previews."""
import importlib, os, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
for n in sys.argv[1:] or ['back', 'panel', 'front', 'kings', 'boar', 'stag', 'qajar']:
    importlib.import_module(n).build().finish(here)
