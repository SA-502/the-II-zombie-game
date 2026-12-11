import sys; sys.path.insert(0, '/home/claude/the-ii-zombie-game/tools/blender3d/v2')
from gw_kit import *; from gw_char import *
new_scene()
rig = make_humanoid_rig(1.8)
J = joints(1.8)
skin = mat('skin', P('skin')); shirt = mat('shirt', P('blue')); pants = mat('pants', P('steel_d'))
parts = []
def limb(name, bone, r, m):
    a, b = J[bone]; c = (a + b) / 2; ob = capsule(name, r, (b - a).length + r, c, m); parts.append((ob, bone)); return ob
torso = capsule('torso', 0.17, 0.62, (0, 0, 1.2), shirt, scale_dummy := None) if False else capsule('torso', 0.17, 0.62, (0, 0, 1.2), shirt)
torso.scale.y = 0.7
parts.append((torso, 'Chest'))
parts.append((sphere('head', 0.12, (0, 0, 1.7), skin, scale=(1, 1.05, 1.1)), 'Head'))
for s in 'LR':
    limb('ua' + s, 'UpperArm_' + s, 0.055, shirt); limb('la' + s, 'LowerArm_' + s, 0.05, skin)
    limb('ul' + s, 'UpperLeg_' + s, 0.08, pants); limb('ll' + s, 'LowerLeg_' + s, 0.065, pants)
meshes = []
for ob, bone in parts:
    bind_rigid(ob, rig, bone); meshes.append(ob)
def walk(t):
    sw = 30 * S(t)
    return {'UpperLeg_L': (sw, 0, 0), 'UpperLeg_R': (-sw, 0, 0), 'LowerLeg_L': (max(0, -sw) * 1.2, 0, 0), 'LowerLeg_R': (max(0, sw) * 1.2, 0, 0),
            'UpperArm_L': (-sw * 0.8 - 70, 0, 0), 'UpperArm_R': (sw * 0.8 - 70, 0, 0), 'LowerArm_L': (-20, 0, 0), 'LowerArm_R': (-20, 0, 0), 'Hips_loc': (0, 0, 0.03 * abs(S(t, 2)))}
add_anim(rig, 'Walk', 24, walk)
add_anim(rig, 'Idle', 48, lambda t: {'Chest': (2 * S(t), 0, 0), 'Head': (2 * S(t, 1, .2), 0, 0)})
bake_colors(meshes, mode='ao', ao_dist=0.3)
export_character('/tmp/char_test.glb', rig, meshes)
