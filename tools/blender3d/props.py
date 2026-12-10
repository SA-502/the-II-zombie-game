
import math
exec(open(LIB_PATH, encoding='utf8').read(), globals())

stone  = M('g_stone',  '#8d9399', 0.95)
stone2 = M('g_stone2', '#6f757a', 0.95)
moss   = M('g_moss',   '#4f6b3a', 1.0)
darkm  = M('g_dark',   '#1a1c1e', 0.9)
bark   = M('g_bark',   '#3a2d25', 1.0)
wood   = M('g_wood',   '#8a6137', 0.9)
wood2  = M('g_wood2',  '#5f4023', 0.9)
rust   = M('g_rust',   '#a8442a', 0.5, 0.4)
rust2  = M('g_rust2',  '#3a2a22', 0.7, 0.3)
toxic  = M('g_toxic',  '#2f5a3a', 0.5, 0.3)
glow   = M('g_glow',   '#7dff4f', 0.3, emit='#7dff4f', estr=3.5)
carb   = M('g_car',    '#6b7f87', 0.5, 0.4)
glass  = M('g_glass',  '#14212a', 0.2, 0.2)
tire   = M('g_tire',   '#16171a', 0.9)
lightm = M('g_lampc',  '#ffd27a', 0.3, emit='#ffd27a', estr=6.0)
iron   = M('g_iron',   '#1f2226', 0.5, 0.6)
rockm  = M('g_rock',   '#6e7378', 1.0)
hl     = M('g_head',   '#ffe9a8', 0.3, emit='#ffe9a8', estr=1.5)
doorg  = M('g_doorg',  '#7dff9a', 0.3, emit='#7dff9a', estr=2.5)

_i = [0]
def newprop(name):
    r = pivot(name, (_i[0] * 7.0, 0, 0))
    _i[0] += 1
    return r

# --- Tombstone
r = newprop('Prop_Tombstone')
box('T_Base', (0.9, 0.45, 0.14), (0, 0, 0.07), stone2, r, bevel=0.02)
box('T_Slab', (0.7, 0.16, 0.85), (0, 0, 0.565), stone, r, bevel=0.02)
cyl('T_Top', 0.35, 0.16, (0, 0, 0.99), stone, r, rot=(math.pi / 2, 0, 0), seg=10)
box('T_Moss', (0.72, 0.18, 0.12), (0, 0, 0.20), moss, r)
for i, (w, z) in enumerate(((0.34, 0.74), (0.26, 0.65), (0.30, 0.56))):
    box('T_Line%d' % i, (w, 0.02, 0.035), (0, -0.09, z), darkm, r)
box('T_Orn', (0.09, 0.02, 0.09), (0, -0.09, 0.88), darkm, r, rot=(0, math.pi / 4, 0))

# --- Obelisk (replaces the old cross)
r = newprop('Prop_Obelisk')
box('O_Base', (0.9, 0.9, 0.16), (0, 0, 0.08), stone2, r, bevel=0.02)
box('O_Step', (0.7, 0.7, 0.14), (0, 0, 0.23), stone, r, bevel=0.02)
box('O_Shaft', (0.42, 0.42, 1.3), (0, 0, 0.95), stone, r, taper=(0.72, 0.72))
cyl('O_Tip', 0.21, 0.28, (0, 0, 1.74), stone, r, rot=(0, 0, math.pi / 4), seg=4, r2=0.0)
box('O_Moss', (0.44, 0.44, 0.14), (0, 0, 0.34), moss, r)
for i, z in enumerate((0.7, 0.95)):
    box('O_Line%d' % i, (0.2, 0.02, 0.03), (0, -0.2, z), darkm, r)

# --- Urn on a pedestal
r = newprop('Prop_Urn')
box('U_Base', (0.8, 0.8, 0.18), (0, 0, 0.09), stone2, r, bevel=0.02)
box('U_Ped', (0.5, 0.5, 0.55), (0, 0, 0.455), stone, r, bevel=0.02)
box('U_Cap', (0.64, 0.64, 0.1), (0, 0, 0.78), stone2, r, bevel=0.02)
cyl('U_Low', 0.28, 0.28, (0, 0, 0.97), stone, r, seg=10, r2=0.15)
cyl('U_Up', 0.17, 0.22, (0, 0, 1.22), stone, r, seg=10, r2=0.28)
cyl('U_Neck', 0.13, 0.1, (0, 0, 1.38), stone, r, seg=10)
cyl('U_Rim', 0.21, 0.06, (0, 0, 1.46), stone2, r, seg=10)
box('U_Moss', (0.52, 0.52, 0.1), (0, 0, 0.25), moss, r)

# --- Flat grave slab with a small arched headstone
r = newprop('Prop_Ledger')
earth = M('g_earth', '#4a3b2e', 1.0)
box('G_Mound', (1.1, 2.1, 0.16), (0, 0.3, 0.08), earth, r, bevel=0.04)
box('G_Slab', (0.85, 1.6, 0.1), (0, 0.35, 0.21), stone, r, bevel=0.02)
box('G_Head', (0.9, 0.14, 0.5), (0, -0.78, 0.40), stone, r, bevel=0.02)
cyl('G_Arch', 0.45, 0.14, (0, -0.78, 0.65), stone, r, rot=(math.pi / 2, 0, 0), seg=10)
for i, w in enumerate((0.4, 0.3)):
    box('G_Line%d' % i, (w, 0.02, 0.035), (0, -0.86, 0.48 - i * 0.09), darkm, r)
box('G_Moss', (0.7, 1.0, 0.04), (0.05, 0.6, 0.27), moss, r)

# --- Broken tombstone
r = newprop('Prop_TombstoneBroken')
box('B_Base', (0.9, 0.45, 0.12), (0, 0, 0.06), stone2, r, bevel=0.02)
box('B_Slab', (0.7, 0.16, 0.55), (0, 0, 0.395), stone, r, rot=(0, 0.14, 0.06), bevel=0.02)
box('B_Chunk', (0.34, 0.22, 0.22), (0.55, -0.35, 0.11), stone, r, rot=(0.1, 0.3, 0.7), bevel=0.02)
box('B_Moss', (0.5, 0.18, 0.1), (0, 0, 0.17), moss, r)

# --- Dead tree
r = newprop('Prop_DeadTree')
cyl('D_Trunk', 0.30, 2.8, (0, 0, 1.4), bark, r, seg=7, r2=0.10)
for k, (ox, oy, oz, rx, ry, ln) in enumerate([(0.12, 0, 1.6, 0, 0.9, 1.3), (-0.1, 0.05, 1.3, 0, -1.0, 1.2),
                                              (0.0, 0.1, 2.1, -0.8, 0, 1.1), (0.0, -0.1, 1.9, 0.9, 0, 1.2), (0, 0, 2.6, 0.3, -0.4, 0.8)]):
    import mathutils
    e = mathutils.Euler((rx, ry, 0))
    d = e.to_matrix() @ mathutils.Vector((0, 0, 1))
    c = mathutils.Vector((ox, oy, oz)) + d * (ln / 2)
    cyl('D_Br%d' % k, 0.09, ln, tuple(c), bark, r, rot=(rx, ry, 0), seg=6, r2=0.015)

# --- Crate
r = newprop('Prop_Crate')
box('K_Body', (0.88, 0.88, 0.88), (0, 0, 0.44), wood, r, bevel=0.015)
for sx in (-1, 1):
    for sy in (-1, 1):
        box('K_Post%d%d' % (sx, sy), (0.1, 0.1, 0.92), (0.43 * sx, 0.43 * sy, 0.46), wood2, r)
for z in (0.06, 0.82):
    box('K_BandX%d' % int(z * 100), (0.92, 0.1, 0.07), (0, -0.43, z), wood2, r)
    box('K_BandY%d' % int(z * 100), (0.1, 0.92, 0.07), (0.43, 0, z), wood2, r)
box('K_Brace', (0.08, 1.15, 0.05), (0, -0.44, 0.44), wood2, r, rot=(0, 0, 0))
box('K_TopA', (0.84, 0.1, 0.03), (0, -0.22, 0.89), wood2, r)
box('K_TopB', (0.84, 0.1, 0.03), (0, 0.22, 0.89), wood2, r)

# --- Barrels
r = newprop('Prop_Barrel')
cyl('R_Body', 0.34, 0.95, (0, 0, 0.475), rust, r, seg=12)
cyl('R_Band1', 0.355, 0.07, (0, 0, 0.22), rust2, r, seg=12)
cyl('R_Band2', 0.355, 0.07, (0, 0, 0.74), rust2, r, seg=12)
cyl('R_Lid', 0.30, 0.03, (0, 0, 0.965), rust2, r, seg=12)
r = newprop('Prop_BarrelToxic')
cyl('X_Body', 0.34, 0.95, (0, 0, 0.475), toxic, r, seg=12)
cyl('X_Glow', 0.352, 0.16, (0, 0, 0.47), glow, r, seg=12)
cyl('X_Band1', 0.355, 0.05, (0, 0, 0.15), rust2, r, seg=12)
cyl('X_Band2', 0.355, 0.05, (0, 0, 0.80), rust2, r, seg=12)
cyl('X_Lid', 0.30, 0.03, (0, 0, 0.965), rust2, r, seg=12)

# --- Wrecked car
r = newprop('Prop_Car')
box('A_Body', (1.9, 4.2, 0.7), (0, 0, 0.62), carb, r, bevel=0.06)
box('A_Cabin', (1.7, 2.0, 0.62), (0, 0.25, 1.28), carb, r, bevel=0.05, taper=(0.86, 0.80))
box('A_WinL', (0.03, 1.55, 0.40), (0.84, 0.25, 1.30), glass, r)
box('A_WinR', (0.03, 1.55, 0.40), (-0.84, 0.25, 1.30), glass, r)
box('A_WinF', (1.38, 0.03, 0.38), (0, -0.82, 1.30), glass, r)
box('A_WinB', (1.38, 0.03, 0.38), (0, 1.32, 1.30), glass, r)
box('A_BumperF', (1.95, 0.2, 0.2), (0, -2.12, 0.4), darkm, r, bevel=0.03)
box('A_BumperB', (1.95, 0.2, 0.2), (0, 2.12, 0.4), darkm, r, bevel=0.03)
box('A_Rust', (0.9, 1.1, 0.03), (0.3, -1.2, 0.98), M('g_rustp', '#7a4a2a', 0.9), r, rot=(0, 0, 0.3))
for sx in (-0.2, 0.2):
    pass
for sx in (-1, 1):
    box('A_Head%d' % sx, (0.34, 0.04, 0.16), (0.62 * sx, -2.12, 0.78), hl, r)
    for sy in (-1.35, 1.35):
        cyl('A_Wheel%d_%d' % (sx, int(sy * 10)), 0.38, 0.26, (0.95 * sx, sy, 0.38), tire, r, rot=(0, math.pi / 2, 0), seg=10)
        cyl('A_Hub%d_%d' % (sx, int(sy * 10)), 0.18, 0.28, (0.95 * sx, sy, 0.38), stone2, r, rot=(0, math.pi / 2, 0), seg=8)

# --- Lamp
r = newprop('Prop_Lamp')
cyl('L_Base', 0.16, 0.3, (0, 0, 0.15), iron, r, seg=8)
cyl('L_Pole', 0.06, 3.6, (0, 0, 1.8), iron, r, seg=8)
box('L_Arm', (0.7, 0.07, 0.07), (0.33, 0, 3.58), iron, r)
box('L_Head', (0.42, 0.24, 0.08), (0.62, 0, 3.52), iron, r)
box('L_Bulb', (0.34, 0.18, 0.04), (0.62, 0, 3.47), lightm, r)
pivot('Lamp_Light', (0.62, 0, 3.35), r)

# --- Rocks
r = newprop('Prop_Rock1'); rock('Rk1', 0.8, (0, 0, 0.3), rockm, r, seed=3)
r = newprop('Prop_Rock2'); rock('Rk2', 0.5, (0, 0, 0.18), rockm, r, seed=8)

# --- Iron fence segment
r = newprop('Prop_Fence')
for i, x in enumerate((-1.0, 0.0, 1.0)):
    box('F_Post%d' % i, (0.09, 0.09, 1.3), (x, 0, 0.65), iron, r)
    cyl('F_Tip%d' % i, 0.07, 0.18, (x, 0, 1.39), iron, r, seg=4, r2=0.0)
for z in (1.05, 0.40):
    box('F_Rail%d' % int(z * 100), (2.1, 0.05, 0.06), (0, 0, z), iron, r)
for i in range(9):
    x = -0.9 + i * 0.225
    box('F_Bar%d' % i, (0.03, 0.03, 1.15), (x, 0, 0.60), iron, r)
    cyl('F_BT%d' % i, 0.035, 0.1, (x, 0, 1.22), iron, r, seg=4, r2=0.0)

# --- Crypt
r = newprop('Prop_Crypt')
box('Y_Foot', (3.4, 3.0, 0.2), (0, 0, 0.1), stone2, r, bevel=0.03)
box('Y_Walls', (3.0, 2.6, 2.0), (0, 0, 1.2), stone, r, bevel=0.05)
box('Y_RoofF', (3.5, 1.75, 0.2), (0, -0.72, 2.50), stone2, r, rot=(0.47, 0, 0), bevel=0.03)
box('Y_RoofB', (3.5, 1.75, 0.2), (0, 0.72, 2.50), stone2, r, rot=(-0.47, 0, 0), bevel=0.03)
box('Y_Ridge', (3.5, 0.25, 0.14), (0, 0, 2.86), stone, r, bevel=0.02)
box('Y_Door', (1.0, 0.1, 1.5), (0, -1.33, 0.95), darkm, r)
box('Y_DoorGlow', (0.7, 0.06, 0.08), (0, -1.36, 1.78), doorg, r)
for sx in (-1, 1):
    cyl('Y_Pillar%d' % sx, 0.13, 2.0, (0.75 * sx, -1.45, 1.1), stone, r, seg=8)
box('Y_Step', (1.8, 0.5, 0.1), (0, -1.65, 0.25), stone2, r, bevel=0.02)
box('Y_Moss1', (1.2, 0.9, 0.04), (-0.7, 0.8, 2.47), moss, r, rot=(-0.47, 0, 0))
box('Y_Moss2', (0.8, 0.04, 0.9), (-1.0, -1.31, 0.6), moss, r)
