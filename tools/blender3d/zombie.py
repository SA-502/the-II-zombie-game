
import math
exec(open(LIB_PATH, encoding='utf8').read(), globals())

skin  = M('z_skin',  '#7d9a58', 0.8)
skin2 = M('z_skin2', '#5f7a42', 0.85)
shirt = M('z_shirt', '#6a4a4a', 0.95)
shirt2= M('z_shirt2','#4a3535', 0.95)
pants = M('z_pants', '#33373f', 0.95)
shoe  = M('z_shoe',  '#1b1b1e', 0.7)
blood = M('z_blood', '#6e1014', 0.35)
bone  = M('z_bone',  '#d8d2bd', 0.6)
eye   = M('z_eye',   '#ffd23a', 0.3, emit='#ffb400', estr=4.0)
dark  = M('z_dark',  '#080808', 1.0)
hair  = M('z_hair',  '#2a2118', 1.0)

R = pivot('Z_Root', (0, 0, 0))
H = pivot('Z_Hips', (0, 0, 0.90), R)
box('Z_Pelvis', (0.40, 0.24, 0.18), (0, 0, 0), pants, H, bevel=0.02)
S = pivot('Z_Spine', (0, 0, 0.08), H, (0.22, 0, 0))
box('Z_Torso', (0.46, 0.27, 0.60), (0, 0, 0.31), shirt, S, bevel=0.03)
box('Z_ShirtBack', (0.30, 0.02, 0.30), (-0.04, 0.145, 0.30), shirt2, S)
# torn hem
for i, (x, rz) in enumerate([(-0.16, 0.10), (-0.05, -0.08), (0.06, 0.12), (0.17, -0.10)]):
    box('Z_Hem%d' % i, (0.09, 0.025, 0.15 + 0.03 * (i % 2)), (x, -0.135, -0.05), shirt, S, rot=(0.05, 0, rz))
# chest wound with ribs
box('Z_Wound', (0.19, 0.02, 0.17), (0.08, -0.14, 0.38), blood, S)
for i in range(3):
    box('Z_Rib%d' % i, (0.15, 0.02, 0.022), (0.08, -0.15, 0.32 + 0.05 * i), bone, S)
box('Z_BackBlood', (0.14, 0.02, 0.2), (-0.1, 0.15, 0.4), blood, S)

N = pivot('Z_Neck', (0, -0.03, 0.62), S, (0.25, 0, 0.2))
box('Z_Head', (0.27, 0.27, 0.29), (0, -0.02, 0.15), skin, N, bevel=0.035)
box('Z_Jaw', (0.22, 0.20, 0.07), (0, -0.04, -0.01), skin2, N, bevel=0.015)
box('Z_Mouth', (0.17, 0.02, 0.045), (0, -0.152, 0.045), dark, N)
for i, x in enumerate((-0.07, -0.025, 0.025, 0.07)):
    box('Z_Tooth%d' % i, (0.025, 0.018, 0.03), (x, -0.155, 0.065), bone, N)
for s, nm in ((1, 'L'), (-1, 'R')):
    box('Z_Socket' + nm, (0.085, 0.02, 0.07), (0.07 * s, -0.152, 0.20), dark, N)
    box('Z_Eye' + nm, (0.05, 0.02, 0.035), (0.07 * s, -0.158, 0.20), eye, N)
box('Z_Hair1', (0.27, 0.12, 0.06), (0, 0.06, 0.315), hair, N, rot=(0.1, 0, 0.1))
box('Z_Hair2', (0.12, 0.10, 0.05), (-0.07, -0.03, 0.325), hair, N, rot=(0, 0.2, 0.3))
box('Z_Ear', (0.03, 0.06, 0.08), (0.145, -0.01, 0.15), skin2, N)

def zarm(side, nm, bx, fx):
    A = pivot('Z_Arm' + nm, (0.30 * side, 0, 0.53), S, (bx, 0, 0.12 * side))
    box('Z_UpArm' + nm, (0.13, 0.13, 0.32), (0, 0, -0.16), skin, A, bevel=0.02)
    box('Z_Sleeve' + nm, (0.15, 0.15, 0.13), (0, 0, -0.065), shirt, A, bevel=0.02)
    F = pivot('Z_Fore' + nm, (0, 0, -0.32), A, (fx, 0, 0))
    box('Z_Forearm' + nm, (0.11, 0.11, 0.30), (0, 0, -0.15), skin2, F, bevel=0.02)
    box('Z_Hand' + nm, (0.10, 0.06, 0.12), (0, 0, -0.35), skin, F, bevel=0.015)
    for i in range(3):
        box('Z_Fing%s%d' % (nm, i), (0.022, 0.025, 0.09), (-0.03 + 0.03 * i, -0.01, -0.46), skin2, F, rot=(0.25, 0, 0))
zarm(1, 'L', -1.35, -0.25)
zarm(-1, 'R', -1.20, -0.45)

def zleg(side, nm, torn):
    L = pivot('Z_Leg' + nm, (0.11 * side, 0, -0.06), H)
    box('Z_Thigh' + nm, (0.19, 0.21, 0.42), (0, 0, -0.21), pants, L, bevel=0.02)
    K = pivot('Z_Shin' + nm, (0, 0, -0.42), L)
    box('Z_Calf' + nm, (0.17, 0.19, 0.38), (0, 0, -0.19), pants, K, bevel=0.02)
    if torn:
        box('Z_Bare' + nm, (0.15, 0.17, 0.12), (0, 0, -0.30), skin2, K)
    box('Z_Foot' + nm, (0.17, 0.30, 0.08), (0, -0.04, -0.37), shoe, K, bevel=0.015)
zleg(1, 'L', True)
zleg(-1, 'R', False)

BASE = {
 'Z_ArmL': {'rot': (-1.35, 0, 0.12)}, 'Z_ArmR': {'rot': (-1.20, 0, -0.12)},
 'Z_ForeL': {'rot': (-0.25, 0, 0)}, 'Z_ForeR': {'rot': (-0.45, 0, 0)},
 'Z_Spine': {'rot': (0.22, 0, 0)}, 'Z_Neck': {'rot': (0.25, 0, 0.2)},
 'Z_LegL': {'rot': (0, 0, 0)}, 'Z_LegR': {'rot': (0, 0, 0)},
 'Z_ShinL': {'rot': (0, 0, 0)}, 'Z_ShinR': {'rot': (0, 0, 0)},
 'Z_Hips': {'loc': (0, 0, 0.90), 'rot': (0, 0, 0)},
}
TP = 2 * math.pi

def walk(t):
    s = math.sin(TP * t); c = math.cos(TP * t)
    return {
     'Z_LegL': {'rot': (0.50 * s, 0, 0)}, 'Z_LegR': {'rot': (-0.40 * s, 0, 0)},
     'Z_ShinL': {'rot': (0.12 + 0.45 * max(0, c), 0, 0)}, 'Z_ShinR': {'rot': (0.10 + 0.35 * max(0, -c), 0, 0)},
     'Z_ArmL': {'rot': (-1.35 + 0.07 * s, 0, 0.12)}, 'Z_ArmR': {'rot': (-1.20 - 0.07 * s, 0, -0.12)},
     'Z_Spine': {'rot': (0.22 + 0.02 * c, 0, 0.05 * s)},
     'Z_Neck': {'rot': (0.25, 0.03 * s, 0.2 + 0.06 * c)},
     'Z_Hips': {'loc': (0, 0, 0.90 + 0.015 * math.cos(2 * TP * t)), 'rot': (0, 0, 0.07 * s)},
    }

def idle(t):
    s = math.sin(TP * t)
    return {
     'Z_ArmL': {'rot': (-1.35 + 0.05 * s, 0, 0.12)}, 'Z_ArmR': {'rot': (-1.20 - 0.05 * s, 0, -0.12)},
     'Z_Spine': {'rot': (0.22 + 0.015 * s, 0, 0.02 * s)}, 'Z_Neck': {'rot': (0.25, 0, 0.2 + 0.05 * s)},
     'Z_Hips': {'loc': (0, 0, 0.90 + 0.005 * s)},
    }

def attack(t):
    if t < 0.35:
        u = ease(t / 0.35); ax = lerp(-1.35, -2.2, u); sp = lerp(0.22, 0.05, u)
    elif t < 0.55:
        u = ease((t - 0.35) / 0.2); ax = lerp(-2.2, -0.95, u); sp = lerp(0.05, 0.60, u)
    else:
        u = ease((t - 0.55) / 0.45); ax = lerp(-0.95, -1.35, u); sp = lerp(0.60, 0.22, u)
    return {
     'Z_ArmL': {'rot': (ax, 0, 0.12)}, 'Z_ArmR': {'rot': (ax + 0.1, 0, -0.12)},
     'Z_Spine': {'rot': (sp, 0, 0)},
    }

bake_clip('Walk', 24, 3, walk, BASE)
bake_clip('Idle', 48, 6, idle, BASE)
bake_clip('Attack', 18, 2, attack, BASE)
