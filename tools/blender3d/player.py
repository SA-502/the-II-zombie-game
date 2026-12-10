
import math
exec(open(LIB_PATH, encoding='utf8').read(), globals())

jacket = M('p_jacket', '#d9701f', 0.8)
vest   = M('p_vest',   '#4a5a3a', 0.9)
pouch  = M('p_pouch',  '#7a6a45', 0.9)
pants  = M('p_pants',  '#2b2f36', 0.9)
boot   = M('p_boot',   '#151517', 0.6)
skin   = M('p_skin',   '#d9a67e', 0.7)
helmet = M('p_helmet', '#2e3a2c', 0.7)
strap  = M('p_strap',  '#16181a', 0.9)
goggle = M('p_goggle', '#58e6ff', 0.2, emit='#58e6ff', estr=3.0)
glove  = M('p_glove',  '#1d1f22', 0.8)
gunm   = M('p_gun',    '#25282c', 0.5, 0.3)
gunl   = M('p_gun2',   '#4b5058', 0.5, 0.4)
pack   = M('p_pack',   '#5b4a32', 0.95)

R = pivot('P_Root', (3, 0, 0))
H = pivot('P_Hips', (0, 0, 0.90), R)
box('P_Pelvis', (0.38, 0.24, 0.18), (0, 0, 0), pants, H, bevel=0.02)
S = pivot('P_Spine', (0, 0, 0.08), H, (0.05, 0, 0))
box('P_Torso', (0.44, 0.26, 0.56), (0, 0, 0.30), jacket, S, bevel=0.03)
box('P_Vest', (0.47, 0.29, 0.36), (0, -0.005, 0.33), vest, S, bevel=0.025)
for i, x in enumerate((-0.13, 0.0, 0.13)):
    box('P_Pouch%d' % i, (0.10, 0.06, 0.11), (x, -0.17, 0.20), pouch, S, bevel=0.01)
box('P_Pack', (0.34, 0.16, 0.42), (0, 0.21, 0.34), pack, S, bevel=0.03)
cyl('P_Roll', 0.07, 0.36, (0, 0.21, 0.60), M('p_roll', '#3d4a52', 0.9), S, rot=(0, math.pi / 2, 0), seg=8)

N = pivot('P_Neck', (0, 0, 0.60), S)
box('P_Head', (0.24, 0.25, 0.26), (0, 0, 0.14), skin, N, bevel=0.03)
box('P_Helmet', (0.29, 0.31, 0.14), (0, 0.01, 0.25), helmet, N, bevel=0.03)
box('P_Rim', (0.30, 0.34, 0.025), (0, -0.01, 0.185), helmet, N, bevel=0.01)
box('P_Strap', (0.265, 0.275, 0.05), (0, 0, 0.17), strap, N)
box('P_Goggles', (0.20, 0.03, 0.065), (0, -0.14, 0.17), goggle, N)

def parm(side, nm, bx, bz, fx):
    A = pivot('P_Arm' + nm, (0.28 * side, 0, 0.48), S, (bx, 0, bz))
    box('P_Up' + nm, (0.14, 0.14, 0.30), (0, 0, -0.15), jacket, A, bevel=0.02)
    F = pivot('P_Fore' + nm, (0, 0, -0.30), A, (fx, 0, 0))
    box('P_Fa' + nm, (0.12, 0.12, 0.27), (0, 0, -0.135), jacket, F, bevel=0.02)
    box('P_Hand' + nm, (0.10, 0.10, 0.10), (0, 0, -0.32), glove, F, bevel=0.015)
parm(1, 'L', -1.30, -0.40, -0.15)
parm(-1, 'R', -1.05, 0.40, -0.55)

G = pivot('P_Rifle', (0.05, -0.25, 0.36), S)
box('P_Recv', (0.07, 0.42, 0.10), (0, 0, 0), gunm, G, bevel=0.008)
box('P_Hguard', (0.065, 0.22, 0.08), (0, -0.30, 0), gunl, G, bevel=0.008)
cyl('P_Barrel', 0.017, 0.28, (0, -0.52, 0.01), gunl, G, rot=(math.pi / 2, 0, 0), seg=8)
box('P_Stock', (0.06, 0.22, 0.09), (0, 0.30, -0.02), gunm, G, rot=(-0.08, 0, 0), bevel=0.008)
box('P_Mag', (0.05, 0.07, 0.17), (0, -0.04, -0.12), gunl, G, rot=(0.2, 0, 0), bevel=0.008)
box('P_Sight', (0.03, 0.08, 0.05), (0, -0.04, 0.075), gunm, G)
pivot('P_Muzzle', (0, -0.68, 0.01), G)

def pleg(side, nm):
    L = pivot('P_Leg' + nm, (0.10 * side, 0, -0.06), H)
    box('P_Thigh' + nm, (0.18, 0.20, 0.42), (0, 0, -0.21), pants, L, bevel=0.02)
    K = pivot('P_Shin' + nm, (0, 0, -0.42), L)
    box('P_Calf' + nm, (0.16, 0.18, 0.38), (0, 0, -0.19), pants, K, bevel=0.02)
    box('P_Pad' + nm, (0.15, 0.05, 0.11), (0, -0.115, 0.0), gunl, K, bevel=0.01)
    box('P_Boot' + nm, (0.18, 0.31, 0.17), (0, -0.04, -0.32), boot, K, bevel=0.02)
pleg(1, 'L'); pleg(-1, 'R')

BASE = {
 'P_ArmL': {'rot': (-1.30, 0, -0.40)}, 'P_ArmR': {'rot': (-1.05, 0, 0.40)},
 'P_ForeL': {'rot': (-0.15, 0, 0)}, 'P_ForeR': {'rot': (-0.55, 0, 0)},
 'P_Spine': {'rot': (0.05, 0, 0)}, 'P_Neck': {'rot': (0, 0, 0)},
 'P_LegL': {'rot': (0, 0, 0)}, 'P_LegR': {'rot': (0, 0, 0)},
 'P_ShinL': {'rot': (0, 0, 0)}, 'P_ShinR': {'rot': (0, 0, 0)},
 'P_Hips': {'loc': (0, 0, 0.90), 'rot': (0, 0, 0)},
}
TP = 2 * math.pi

def gait(amp, knee, lean, bob):
    def f(t):
        s = math.sin(TP * t); c = math.cos(TP * t)
        return {
         'P_LegL': {'rot': (amp * s, 0, 0)}, 'P_LegR': {'rot': (-amp * s, 0, 0)},
         'P_ShinL': {'rot': (0.10 + knee * max(0, -c), 0, 0)}, 'P_ShinR': {'rot': (0.10 + knee * max(0, c), 0, 0)},
         'P_ArmL': {'rot': (-1.30 + 0.03 * s, 0, -0.40)}, 'P_ArmR': {'rot': (-1.05 - 0.03 * s, 0, 0.40)},
         'P_Spine': {'rot': (0.05 + lean, 0, 0.03 * s)}, 'P_Neck': {'rot': (-lean * 0.6, 0, 0)},
         'P_Hips': {'loc': (0, 0, 0.90 + bob * math.cos(2 * TP * t)), 'rot': (0, 0, 0.05 * s)},
        }
    return f

def idle(t):
    s = math.sin(TP * t)
    return {
     'P_Spine': {'rot': (0.05 + 0.012 * s, 0, 0)}, 'P_Hips': {'loc': (0, 0, 0.90 + 0.004 * s)},
     'P_ArmL': {'rot': (-1.30 + 0.015 * s, 0, -0.40)}, 'P_ArmR': {'rot': (-1.05 - 0.015 * s, 0, 0.40)},
    }

bake_clip('Run', 20, 2, gait(0.85, 0.85, 0.12, 0.03), BASE)
bake_clip('Walk', 24, 3, gait(0.50, 0.45, 0.04, 0.015), BASE)
bake_clip('Idle', 48, 6, idle, BASE)
