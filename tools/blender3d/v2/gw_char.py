"""
Gravewave 3D - character rigging + animation helpers (humanoid). Use together with gw_kit.py.

    import sys; sys.path.insert(0, '/home/claude/the-ii-zombie-game/tools/blender3d/v2')
    from gw_kit import *; from gw_char import *
    new_scene()
    rig = make_humanoid_rig(height=1.8)                  # armature object named 'Rig', feet on z=0, facing -Y, rest pose = arms hanging
    body = ...                                            # build body parts with capsule/blob/etc. (see J for joint positions)
    bind_rigid(upper_arm_l_mesh, rig, 'UpperArm_L')       # whole mesh follows ONE bone (good for limbs, hats, gear, weapons)
    bind_auto(torso_mesh, rig)                            # smooth auto-weights across all bones (good for a joined torso/body/clothes mesh)
    add_anim(rig, 'Walk', 24, lambda t: walk_pose(t))     # see poses below; t in [0,1) over the loop
    export_character('/home/.../zombies.glb', rig, [meshes...])

Rules: rig is named 'Rig' (game relies on it); bone names fixed (below); the game plays clips by NAME: Idle, Walk, Run, Attack, Death (+ Hit, Swing, Gather, Shoot for player).
Meshes must be children of the rig (bind_* does this). Material names = roles (skin, shirt, pants, glow_eye ...). Call bake_colors(meshes, mode='ao') before export_character
so the game can tint materials but still get baked ambient occlusion.
"""
import bpy, math, random
from mathutils import Vector, Euler, Quaternion
from gw_kit import *

BONES = ['Hips', 'Spine', 'Chest', 'Neck', 'Head',
         'Shoulder_L', 'UpperArm_L', 'LowerArm_L', 'Hand_L', 'Shoulder_R', 'UpperArm_R', 'LowerArm_R', 'Hand_R',
         'UpperLeg_L', 'LowerLeg_L', 'Foot_L', 'UpperLeg_R', 'LowerLeg_R', 'Foot_R']

def joints(h=1.8, shoulder=0.21, hip=0.1):
    """Joint positions (x,y,z) for a humanoid of height h. +X = character's LEFT side as seen from front? -> Blender: +X is the character's LEFT hand side ('_L'), front = -Y.
    Returns dict name -> (head, tail) for each bone."""
    s = h / 1.8; v = lambda x, y, z: Vector((x * s, y * s, z * s))
    J = {}
    J['Hips'] = (v(0, 0, 0.92), v(0, 0, 1.05)); J['Spine'] = (v(0, 0, 1.05), v(0, 0, 1.25)); J['Chest'] = (v(0, 0, 1.25), v(0, 0, 1.47))
    J['Neck'] = (v(0, 0, 1.47), v(0, 0, 1.58)); J['Head'] = (v(0, 0, 1.58), v(0, 0, 1.82))
    for side, sx in (('L', 1), ('R', -1)):
        J['Shoulder_' + side] = (v(0, 0, 1.43), v(sx * shoulder, 0, 1.43))
        J['UpperArm_' + side] = (v(sx * shoulder, 0, 1.43), v(sx * (shoulder + 0.04), 0, 1.13))
        J['LowerArm_' + side] = (v(sx * (shoulder + 0.04), 0, 1.13), v(sx * (shoulder + 0.07), 0, 0.88))
        J['Hand_' + side] = (v(sx * (shoulder + 0.07), 0, 0.88), v(sx * (shoulder + 0.08), 0, 0.74))
        J['UpperLeg_' + side] = (v(sx * hip, 0, 0.92), v(sx * hip, 0, 0.50)); J['LowerLeg_' + side] = (v(sx * hip, 0, 0.50), v(sx * hip, 0, 0.09))
        J['Foot_' + side] = (v(sx * hip, 0, 0.09), v(sx * hip, -0.16 * s, 0.03 * s))
    return J

def make_humanoid_rig(height=1.8, shoulder=0.21, hip=0.1):
    """Returns the armature object 'Rig' (rest pose, arms hanging). Joint table: joints(height)."""
    bpy.ops.object.select_all(action='DESELECT')
    arm = bpy.data.armatures.new('Rig'); ob = bpy.data.objects.new('Rig', arm); bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); J = joints(height, shoulder, hip); eb = {}
    parent = dict(Spine='Hips', Chest='Spine', Neck='Chest', Head='Neck', Shoulder_L='Chest', Shoulder_R='Chest', UpperArm_L='Shoulder_L', LowerArm_L='UpperArm_L', Hand_L='LowerArm_L',
                  UpperArm_R='Shoulder_R', LowerArm_R='UpperArm_R', Hand_R='LowerArm_R', UpperLeg_L='Hips', LowerLeg_L='UpperLeg_L', Foot_L='LowerLeg_L',
                  UpperLeg_R='Hips', LowerLeg_R='UpperLeg_R', Foot_R='LowerLeg_R')
    for n in BONES:
        b = arm.edit_bones.new(n); b.head, b.tail = J[n]; eb[n] = b
        if n.startswith('Shoulder'): b.roll = 0
    for n, p in parent.items(): eb[n].parent = eb[p]; eb[n].use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT'); ob.show_in_front = True
    for pb in ob.pose.bones: pb.rotation_mode = 'XYZ'
    return ob

def _ctx_select(objs, active):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = active

def bind_rigid(mesh, rig, bone):
    """Mesh follows exactly one bone (weight 1). Great for limbs / hats / backpacks / weapons. Keeps current world transform."""
    for vg in list(mesh.vertex_groups): mesh.vertex_groups.remove(vg)
    vg = mesh.vertex_groups.new(name=bone); vg.add([v.index for v in mesh.data.vertices], 1.0, 'REPLACE')
    mesh.parent = rig; mesh.matrix_parent_inverse = rig.matrix_world.inverted()
    for m in list(mesh.modifiers):
        if m.type == 'ARMATURE': mesh.modifiers.remove(m)
    md = mesh.modifiers.new('Armature', 'ARMATURE'); md.object = rig
    return mesh

def bind_auto(mesh, rig):
    """Smooth automatic weights from the bone envelopes/heat (one connected body/clothing mesh). If it fails, falls back to nearest-bone rigid weights per vertex."""
    for vg in list(mesh.vertex_groups): mesh.vertex_groups.remove(vg)
    try:
        _ctx_select([mesh, rig], rig); bpy.ops.object.parent_set(type='ARMATURE_AUTO')
        ok = len(mesh.vertex_groups) > 0
    except Exception as e:
        ok = False
    if not ok: bind_nearest(mesh, rig)
    return mesh

def bind_nearest(mesh, rig, blend=0.0):
    """Per-vertex weights from distance to bone segments (sharp). blend>0 spreads weight to the 2 nearest bones (soft joints)."""
    J = joints_of(rig); mw = mesh.matrix_world
    for vg in list(mesh.vertex_groups): mesh.vertex_groups.remove(vg)
    groups = {n: mesh.vertex_groups.new(name=n) for n in BONES}
    def dist(p, a, b):
        ab = b - a; t = max(0.0, min(1.0, (p - a).dot(ab) / max(1e-9, ab.length_squared))); return (p - (a + ab * t)).length
    for v in mesh.data.vertices:
        p = mw @ v.co; ds = sorted(((dist(p, *J[n]), n) for n in BONES if not n.startswith('Shoulder')))[:2]
        if blend > 0 and ds[1][0] - ds[0][0] < blend:
            w1 = 0.5 + 0.5 * (ds[1][0] - ds[0][0]) / blend; groups[ds[0][1]].add([v.index], w1, 'REPLACE'); groups[ds[1][1]].add([v.index], 1 - w1, 'REPLACE')
        else: groups[ds[0][1]].add([v.index], 1.0, 'REPLACE')
    mesh.parent = rig; mesh.matrix_parent_inverse = rig.matrix_world.inverted()
    for m in list(mesh.modifiers):
        if m.type == 'ARMATURE': mesh.modifiers.remove(m)
    md = mesh.modifiers.new('Armature', 'ARMATURE'); md.object = rig

def joints_of(rig):
    return {b.name: (rig.matrix_world @ b.head_local, rig.matrix_world @ b.tail_local) for b in rig.data.bones}

# ------------------------------------------------------------------ animation
def add_anim(rig, name, frames, fn, fps=24, loop=True, hips_move=True):
    """Create an action by sampling fn(t) for t in 0..1 (frames+1 samples when loop=False, frames samples when loop=True so it wraps cleanly).
    fn returns {bone: (rx, ry, rz)} in DEGREES (local rotations of the pose bone; X = pitch forward/back, Y = twist, Z = swing sideways), and optionally
    'Hips_loc': (x, y, z) metres offset (bob / fall), 'Rig_yaw' ignored. Bones not mentioned stay at rest. Blender axes: character faces -Y; rotating a leg bone about +X by
    a positive angle swings the foot toward -Y?? -> test with snap.py (chars mode) and flip the sign if limbs go the wrong way."""
    act = bpy.data.actions.new(name); act.use_fake_user = True
    if rig.animation_data is None: rig.animation_data_create()
    rig.animation_data.action = act
    n = frames if loop else frames + 1
    for i in range(n):
        t = i / frames; pose = fn(t); frame = 1 + i
        for pb in rig.pose.bones:
            r = pose.get(pb.name, (0, 0, 0)); pb.rotation_euler = Euler([math.radians(a) for a in r], 'XYZ'); pb.keyframe_insert('rotation_euler', frame=frame)
            if pb.name == 'Hips':
                loc = pose.get('Hips_loc', (0, 0, 0)); pb.location = loc; pb.keyframe_insert('location', frame=frame)
    act.frame_range = (1, 1 + n - 1)
    # push to NLA so the exporter finds every action; then clear active
    tr = rig.animation_data.nla_tracks.new(); tr.name = name; st = tr.strips.new(name, 1, act); st.name = name
    rig.animation_data.action = None
    for pb in rig.pose.bones: pb.rotation_euler = (0, 0, 0); pb.location = (0, 0, 0)
    return act

def S(t, k=1.0, ph=0.0):  # sin helper over one loop
    return math.sin((t * k + ph) * 2 * math.pi)

# ------------------------------------------------------------------ export
def export_character(path, rig, meshes, fps=24):
    """Export armature + skinned meshes + all actions to one GLB. meshes: every mesh object that is a child of rig (they must already be bound)."""
    import os, json
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.context.scene.render.fps = fps
    bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True)
    for m in meshes: m.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_apply=False,
                              export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True, export_all_vertex_colors=False,
                              export_materials='EXPORT', export_cameras=False, export_lights=False,
                              export_skins=True, export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True,
                              export_optimize_animation_size=False, export_frame_range=False, export_anim_single_armature=True, export_extras=False)
    print('exported character glb', path, os.path.getsize(path) // 1024, 'KB; actions:', [a.name for a in bpy.data.actions])
