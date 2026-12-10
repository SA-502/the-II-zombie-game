# Survival-mode props: workbench, campfire (+ separate flame), tent, sandbags, loot containers.
# Run after props.py in the same Blender session (it reuses lib.py helpers and the shared materials).
import math
exec(open(LIB_PATH, encoding='utf8').read(), globals())

stone  = M('g_stone',  '#8d9399', 0.95)
stone2 = M('g_stone2', '#6f757a', 0.95)
darkm  = M('g_dark',   '#1a1c1e', 0.9)
bark   = M('g_bark',   '#3a2d25', 1.0)
wood   = M('g_wood',   '#8a6137', 0.9)
wood2  = M('g_wood2',  '#5f4023', 0.9)
iron   = M('g_iron',   '#1f2226', 0.5, 0.6)
steel  = M('g_steel',  '#9aa3ab', 0.4, 0.7)
olive  = M('g_olive',  '#4d5a37', 0.8)
olive2 = M('g_olive2', '#363f27', 0.85)
canvas = M('g_canvas', '#a79872', 0.95)
canvas2 = M('g_canvas2', '#7d6f52', 0.95)
sand   = M('g_sand',   '#b49b6a', 1.0)
yellow = M('g_yellow', '#d8b43a', 0.7)
redband = M('g_redband', '#b3322b', 0.7)
white  = M('g_white',  '#d7dbd9', 0.7)
fire1  = M('g_fire1',  '#ff8a1e', 0.3, emit='#ff8a1e', estr=5.0)
fire2  = M('g_fire2',  '#ffd35a', 0.3, emit='#ffd35a', estr=6.0)
ember  = M('g_ember',  '#ff5a1a', 0.3, emit='#ff5a1a', estr=3.0)
gold   = M('g_gold',   '#d9a93a', 0.35, 0.6)

_i = [15]
def newprop(name):
    r = pivot(name, (_i[0] * 7.0, 0, 0))
    _i[0] += 1
    return r

# --- Workbench (repair station)
r = newprop('Prop_Workbench')
box('W_Top', (1.7, 0.75, 0.1), (0, 0, 0.9), wood, r, bevel=0.02)
box('W_Under', (1.55, 0.6, 0.06), (0, 0, 0.45), wood2, r)
for sx in (-1, 1):
    for sy in (-1, 1):
        box('W_Leg%d%d' % (sx, sy), (0.12, 0.12, 0.85), (0.74 * sx, 0.3 * sy, 0.425), wood2, r)
box('W_Back', (1.7, 0.08, 0.9), (0, 0.4, 1.35), wood2, r)
box('W_Vise', (0.22, 0.2, 0.18), (-0.55, -0.1, 1.04), iron, r)
box('W_ViseJaw', (0.06, 0.22, 0.2), (-0.55, -0.24, 1.07), steel, r)
cyl('W_Anvil', 0.14, 0.16, (0.45, -0.05, 1.03), steel, r, seg=6)
box('W_AnvilTop', (0.4, 0.17, 0.08), (0.45, -0.05, 1.15), steel, r, bevel=0.015)
box('W_Saw', (0.5, 0.02, 0.1), (-0.3, 0.35, 1.45), steel, r, rot=(0, 0, 0.05))
box('W_Hammer', (0.06, 0.04, 0.34), (0.35, 0.35, 1.38), wood, r)
box('W_HammerH', (0.2, 0.06, 0.08), (0.35, 0.35, 1.58), iron, r)
box('W_Wrench', (0.05, 0.02, 0.3), (0.7, 0.35, 1.4), steel, r, rot=(0, 0.3, 0))
box('W_Box', (0.3, 0.2, 0.14), (-0.1, -0.1, 1.02), yellow, r)
box('W_Gear', (0.14, 0.14, 0.04), (0.1, -0.2, 0.97), iron, r)

# --- Campfire (logs lean inwards like a teepee: no crossed logs)
r = newprop('Prop_Campfire')
for i in range(9):
    a = i / 9 * math.tau
    rock('F_Stone%d' % i, 0.17, (math.cos(a) * 0.6, math.sin(a) * 0.6, 0.1), stone2 if i % 2 else stone, r, seed=i + 3, squash=0.75)
cyl('F_Ash', 0.5, 0.05, (0, 0, 0.03), darkm, r, seg=10)
cyl('F_Ember', 0.28, 0.04, (0, 0, 0.07), ember, r, seg=8)
for i in range(5):
    a = i / 5 * math.tau + 0.3
    cyl('F_Log%d' % i, 0.07, 0.8, (math.cos(a) * 0.2, math.sin(a) * 0.2, 0.36), bark, r, rot=(math.sin(a) * 0.45, -math.cos(a) * 0.45, 0), seg=6)
# the flame is a separate root so the game can flicker it
r = newprop('Prop_Flame')
cyl('Fl_Out', 0.3, 0.8, (0, 0, 0.4), fire1, r, seg=7, r2=0.02)
cyl('Fl_In', 0.18, 0.55, (0, 0, 0.28), fire2, r, seg=6, r2=0.01)
cyl('Fl_Side', 0.12, 0.45, (0.17, 0.05, 0.22), fire1, r, seg=5, r2=0.01)

# --- Tent (two slanted canvas panels; the base shelter)
r = newprop('Prop_Tent')
box('Tn_Floor', (2.6, 2.2, 0.06), (0, 0, 0.03), canvas2, r)
box('Tn_L', (1.55, 2.2, 0.05), (-0.62, 0, 0.78), canvas, r, rot=(0, -0.97, 0))
box('Tn_R', (1.55, 2.2, 0.05), (0.62, 0, 0.78), canvas, r, rot=(0, 0.97, 0))
box('Tn_Ridge', (0.08, 2.4, 0.08), (0, 0, 1.42), wood2, r)
for sy in (-1, 1):
    box('Tn_Pole%d' % sy, (0.07, 0.07, 1.45), (0, 1.15 * sy, 0.72), wood2, r)
    box('Tn_Back%d' % sy, (0.06, 0.04, 0.6), (0, 1.12 * sy, 0.6), darkm, r)  # dark doorway slit
box('Tn_Stripe', (0.1, 2.21, 0.06), (0, 0, 1.38), olive, r)

# --- Sandbags (a short wall segment, 2 m)
r = newprop('Prop_Sandbags')
for row in range(3):
    n = 4 - (row % 2)
    for k in range(n):
        x = (k - (n - 1) / 2) * 0.52
        box('S_Bag%d_%d' % (row, k), (0.5, 0.34, 0.2), (x, 0, 0.1 + row * 0.19), sand, r, bevel=0.07)

# --- Supply box (military crate: ammo, parts, rarer guns)
r = newprop('Prop_SupplyBox')
box('M_Body', (1.0, 0.7, 0.55), (0, 0, 0.275), olive, r, bevel=0.03)
box('M_Lid', (1.04, 0.74, 0.12), (0, 0, 0.6), olive2, r, bevel=0.03)
for sx in (-1, 1):
    box('M_Clasp%d' % sx, (0.1, 0.05, 0.22), (0.3 * sx, -0.37, 0.45), steel, r)
    box('M_Handle%d' % sx, (0.04, 0.04, 0.1), (0.52 * sx, 0, 0.55), iron, r)
box('M_Stencil', (0.34, 0.02, 0.1), (0, -0.36, 0.3), yellow, r)
box('M_Stencil2', (0.2, 0.02, 0.06), (0, -0.36, 0.18), yellow, r)

# --- Duffel bag (food, medicine, small things)
r = newprop('Prop_Duffel')
cyl('D_Body', 0.26, 0.85, (0, 0, 0.27), M('g_duffel', '#7a2f2a', 0.9), r, rot=(0, math.pi / 2, 0), seg=10)
cyl('D_CapL', 0.27, 0.05, (-0.43, 0, 0.27), M('g_duffel2', '#552220', 0.9), r, rot=(0, math.pi / 2, 0), seg=10)
cyl('D_CapR', 0.27, 0.05, (0.43, 0, 0.27), M('g_duffel2', '#552220', 0.9), r, rot=(0, math.pi / 2, 0), seg=10)
box('D_Strap', (0.55, 0.05, 0.04), (0, 0, 0.55), darkm, r)
box('D_Zip', (0.7, 0.02, 0.03), (0, -0.2, 0.44), steel, r)
box('D_Patch', (0.2, 0.02, 0.12), (0.2, -0.265, 0.3), white, r)
box('D_Band', (0.2, 0.021, 0.04), (0.2, -0.266, 0.3), redband, r)

# --- Chest (crypt treasure: the rare weapons)
r = newprop('Prop_Chest')
box('C_Body', (1.0, 0.62, 0.5), (0, 0, 0.25), wood2, r, bevel=0.025)
cyl('C_Lid', 0.31, 1.0, (0, 0, 0.5), wood, r, rot=(0, math.pi / 2, 0), seg=10)
for sx in (-0.38, 0.38):
    box('C_Band%d' % (sx > 0), (0.09, 0.66, 0.54), (sx, 0, 0.27), iron, r)
    cyl('C_BandTop%d' % (sx > 0), 0.33, 0.09, (sx, 0, 0.5), iron, r, rot=(0, math.pi / 2, 0), seg=10)
box('C_Lock', (0.14, 0.05, 0.16), (0, -0.33, 0.46), gold, r)
box('C_Base', (1.08, 0.7, 0.08), (0, 0, 0.04), iron, r)
