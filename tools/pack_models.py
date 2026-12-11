#!/usr/bin/env python3
"""Compress every 3d/models/*.glb into <name>.glz (gzip, ~4x smaller; the game inflates it with fflate) and pack the
compressed copies + .json metadata into 3d/models/models.json (base64) for hosts that cannot serve binary files
(the artifact viewer). Run after (re)exporting models. Raw .glb packs are rebuilt by tools/blender3d/v2/build_*.py."""
import os, json, base64, glob, gzip
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '3d', 'models')
out = {'_meta': {}}; cats = []
for f in sorted(glob.glob(os.path.join(d, '*.glb'))):
    n = os.path.splitext(os.path.basename(f))[0]
    z = gzip.compress(open(f, 'rb').read(), compresslevel=9, mtime=0)
    open(os.path.join(d, n + '.glz'), 'wb').write(z)
    out[n] = base64.b64encode(z).decode(); cats.append(n)
    j = os.path.join(d, n + '.json')
    if os.path.exists(j): out['_meta'][n] = json.load(open(j))
json.dump(out, open(os.path.join(d, 'models.json'), 'w'))
json.dump({'glbs': cats}, open(os.path.join(d, 'manifest.json'), 'w'))
print('packed', cats, round(os.path.getsize(os.path.join(d, 'models.json')) / 1e6, 2), 'MB')

# audio: one packed copy for the artifact viewer (3d/audio/pack.json, gitignored)
a = os.path.join(d, '..', 'audio'); man = json.load(open(os.path.join(a, 'manifest.json')))
files = {f: base64.b64encode(open(os.path.join(a, f), 'rb').read()).decode() for v in man.values() for f in v['files']}
json.dump({'manifest': man, 'files': files}, open(os.path.join(a, 'pack.json'), 'w'))
print('audio pack', len(files), round(os.path.getsize(os.path.join(a, 'pack.json')) / 1e6, 2), 'MB')
