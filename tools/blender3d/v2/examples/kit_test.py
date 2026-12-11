import sys; sys.path.insert(0, '/home/claude/the-ii-zombie-game/tools/blender3d/v2')
from gw_kit import *
new_scene()
ms = []
m = Model('Prop_Test_Pine', collider=[(0, 0, 0.3)], tags=['tree'])
m.add(cyl('trunk', 0.2, 2.4, (0, 0, 1.2), mat('bark', P('bark')), r2=0.1, seg=8))
m.add(cone_stack('fol', 1.5, 4.0, (0, 0, 1.4), mat('pine', P('pine')), tiers=4))
ms.append(m)
m = Model('Prop_Test_Rock', collider=[(0, 0, 0.6)])
r = blob('rock', 0.7, (0, 0, 0.45), mat('stone', P('stone')), subdiv=2, noise=0.25, seed=3, scale=(1.2, 1, 0.8), flat_bottom=0.5)
m.add(r); ms.append(m)
m = Model('Prop_Test_House', collider=[(0, 0, 2.0)])
m.add(box('walls', (4, 3.2, 2.6), (0, 0, 1.3), mat('plaster', P('plaster')), bevel=0.04))
m.add(gable_roof('roof', 4, 3.2, 1.3, 0.35, (0, 0, 2.6), mat('roof', P('roof_tile'))))
m.add(box('door', (0.9, 0.1, 1.9), (0, -1.62, 0.95), mat('wood', P('wood_d')), bevel=0.02))
m.add(box('win', (0.7, 0.1, 0.7), (1.2, -1.62, 1.5), mat('glow_window', P('glass'), emit='#ffd27a', estr=1.5)))
ms.append(m)
export_models(ms, '/tmp/kit_test.glb')  # real jobs write to /home/claude/the-ii-zombie-game/3d/models/<category>.glb
