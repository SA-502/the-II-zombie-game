#!/usr/bin/env python3
"""
Render a contact sheet of a Gravewave GLB with the GAME'S OWN lighting/tone-mapping (three.js + SwiftShader, no GPU needed). ~5-20 s.

  python3 snap.py FILE.glb OUT.png [--names Pine,Rock] [--cols 4] [--tile 420x340] [--view iso|front|side|top|back] [--night] [--yaw 30]
  python3 snap.py zombies.glb OUT.png --chars --tiles '[{"label":"walker1","show":["^Z_Walker1$"],"clip":"Walk","t":0.2}]'

Props mode (default): one tile per top-level Prop_* node. Chars mode: one tile per entry of --tiles (show = regexes on mesh names to keep visible,
clip = animation name, t = seconds into the clip). Then LOOK at OUT.png with the Read tool and fix what is ugly/wrong.
Prints the list of tile sizes (metres) and animation names.
"""
import sys, os, json, shutil, tempfile, threading, http.server, socketserver, argparse, functools
from urllib.parse import quote
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('glb'); ap.add_argument('out')
ap.add_argument('--names', default=''); ap.add_argument('--cols', type=int, default=4); ap.add_argument('--tile', default='420x340')
ap.add_argument('--view', default='iso'); ap.add_argument('--night', action='store_true'); ap.add_argument('--yaw', type=float, default=0)
ap.add_argument('--chars', action='store_true'); ap.add_argument('--tiles', default=''); ap.add_argument('--views', default='')
a = ap.parse_args()
tmp = tempfile.mkdtemp(prefix='gwsnap-')
shutil.copy(os.path.join(HERE, 'viewer.js'), tmp); shutil.copy(a.glb, os.path.join(tmp, 'm.glb'))
open(os.path.join(tmp, 'v.html'), 'w').write('<!doctype html><meta charset=utf-8><script type="module" src="viewer.js"></script>')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *x): pass
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=tmp)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
tw, th = [int(v) for v in a.tile.split('x')]
cfg = dict(glb='m.glb', mode='chars' if a.chars else 'props', names=[n for n in a.names.split(',') if n], cols=a.cols, tile=[tw, th], view=a.view, night=a.night, yaw=a.yaw)
if a.tiles: cfg['tiles'] = json.loads(a.tiles)
if a.views: cfg['views'] = a.views.split(',')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True,
        args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'])
    pg = b.new_page(viewport={'width': tw * a.cols, 'height': th})
    logs = []; pg.on('console', lambda m: logs.append(m.text) if m.type in ('error', 'warning') else None); pg.on('pageerror', lambda e: logs.append('PAGEERROR ' + str(e)))
    pg.goto(f'http://127.0.0.1:{port}/v.html?cfg=' + quote(json.dumps(cfg)))
    try: pg.wait_for_function('window.__done===true', timeout=120000)
    except Exception as e: print('TIMEOUT / failed:', logs[:5]); sys.exit(1)
    info = pg.evaluate('window.__info')
    nrows = -(-len(info['tiles']) // a.cols)
    pg.set_viewport_size({'width': tw * a.cols, 'height': th * nrows})
    pg.screenshot(path=a.out, full_page=True)
    b.close()
for t in info['tiles']: print(f"{t['label']:28s} {t['size'][0]:.2f} x {t['size'][2]:.2f} x {t['size'][1]:.2f} m (w x d x h)  z(front+)=[{t['min'][2]},{t['max'][2]}]")
if info['anims']: print('anims:', ', '.join(info['anims']))
if logs: print('console:', logs[:6])
shutil.rmtree(tmp, ignore_errors=True)
