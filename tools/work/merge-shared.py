#!/usr/bin/env python3
"""merge-shared.py <live worktree> <source folder> <shared file or folder...>: used by publish-part.sh.
A shared file edited from an older published version would silently undo what others published since. For each named file that
differs from the live one, find the published version it was edited from (the one it differs least from, newest first); if that is
not the live version, merge the edit onto the live file (three-way). Writes merged files into the live worktree; exit 1 on a conflict."""
import os, subprocess, sys, tempfile
T, S, names = sys.argv[1], sys.argv[2], sys.argv[3:]
def git(*a, ok=False):
    r = subprocess.run(['git', '-C', T, *a], capture_output=True)
    if r.returncode and not ok: raise SystemExit(r.stderr.decode())
    return r.stdout
def diff(a, b):   # lines added + removed; None for binary files
    r = subprocess.run(['git', 'diff', '--no-index', '--numstat', a, b], capture_output=True, text=True).stdout.split()
    return 0 if not r else None if r[0] == '-' else int(r[0]) + int(r[1])
bad = 0
for g in [x for n in names for x in git('ls-tree', '-r', '-z', '--name-only', 'HEAD', '--', n).decode().split('\0') if x]:
    src = os.path.join(S, g)
    if not os.path.isfile(src): continue
    live = git('show', f'HEAD:{g}')
    if open(src, 'rb').read() == live: continue
    with tempfile.TemporaryDirectory() as d:
        p = lambda n: os.path.join(d, n)
        open(p('live'), 'wb').write(live)
        best = None
        for c in git('log', '--format=%h', 'HEAD', '--', g).decode().split():
            v = subprocess.run(['git', '-C', T, 'show', f'{c}:{g}'], capture_output=True)
            if v.returncode: continue
            open(p('v'), 'wb').write(v.stdout); n = diff(p('v'), src)
            if n is None: best = None; break
            if best is None or n < best[0]: best = (n, c, v.stdout)
        if best is None: print(f'NOTE: {g} is binary or new here: copied as it is'); continue
        if best[2] == live: continue
        # everything the live version has that this one lacked is in the edited file, and nothing it dropped: it was edited from the live file after all (an older version may be nearer by a line or two)
        A, L, E = (x.splitlines() for x in (best[2], live, open(src, 'rb').read())); a, l, e = set(A), set(L), set(E)
        if (l - a) and (l - a) <= e and not (a - l) & e: continue
        open(p('base'), 'wb').write(best[2])
        m = subprocess.run(['git', 'merge-file', '-p', '-L', 'yours', '-L', 'base', '-L', 'live', src, p('base'), p('live')], capture_output=True)
        if m.returncode:
            bad = 1; print(f'REFUSED: {g} was edited from {best[1]}, and the live file has changed in the same places since. Take the live file, put your edit on it, publish again.')
        else:
            open(os.path.join(T, g), 'wb').write(m.stdout)
            print(f'MERGED: {g} was edited from {best[1]}; newer live changes kept. Your own copy is still the old one: take the live file before you go on.')
sys.exit(bad)
