
import bpy, bmesh, math, random
from mathutils import Vector

def srgb(h):
    h = h.lstrip('#')
    r, g, b = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (f(r), f(g), f(b))

def M(name, hexc, rough=0.85, metal=0.0, emit=None, estr=2.0):
    m = bpy.data.materials.get(name)
    if m is None:
        m = bpy.data.materials.new(name)
        m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*srgb(hexc), 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*srgb(emit), 1)
        b.inputs['Emission Strength'].default_value = estr
    return m

def clear_all():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for me in list(bpy.data.meshes):
        bpy.data.meshes.remove(me)
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)

def mesh_obj(name, bm, mat, parent=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    bm.normal_update()
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = False
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    if mat:
        me.materials.append(mat)
    ob.parent = parent
    ob.location = loc
    ob.rotation_euler = rot
    return ob

def box(name, size, loc, mat, parent=None, rot=(0, 0, 0), bevel=0.0, taper=None):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]; v.co.y *= size[1]; v.co.z *= size[2]
    if taper:
        for v in bm.verts:
            if v.co.z > 0:
                v.co.x *= taper[0]; v.co.y *= taper[1]
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, offset_type='OFFSET', segments=1, affect='EDGES')
    return mesh_obj(name, bm, mat, parent, loc, rot)

def cyl(name, r, h, loc, mat, parent=None, rot=(0, 0, 0), seg=8, r2=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r,
                          radius2=(r if r2 is None else r2), depth=h)
    return mesh_obj(name, bm, mat, parent, loc, rot)

def rock(name, radius, loc, mat, parent=None, seed=1, squash=0.7):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=radius)
    rnd = random.Random(seed)
    for v in bm.verts:
        k = 1 + rnd.uniform(-0.22, 0.22)
        v.co.x *= k; v.co.y *= k * rnd.uniform(0.9, 1.1); v.co.z *= k * squash
    return mesh_obj(name, bm, mat, parent, loc)

def pivot(name, loc, parent=None, rot=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    e.empty_display_type = 'PLAIN_AXES'
    e.empty_display_size = 0.08
    bpy.context.scene.collection.objects.link(e)
    e.parent = parent
    e.location = loc
    e.rotation_euler = rot
    return e

def bake_clip(clip, nframes, step, pose_fn, base):
    """Sample pose_fn(t) every `step` frames, keyframe it, push result to an NLA track named `clip`."""
    touched = set()
    for f in range(0, nframes + 1, step):
        t = f / nframes
        pose = pose_fn(t)
        for name, d in pose.items():
            ob = bpy.data.objects[name]
            touched.add(name)
            if 'rot' in d:
                ob.rotation_euler = d['rot']; ob.keyframe_insert('rotation_euler', frame=f + 1)
            if 'loc' in d:
                ob.location = d['loc']; ob.keyframe_insert('location', frame=f + 1)
    for name in touched:
        ob = bpy.data.objects[name]
        ad = ob.animation_data
        act = ad.action
        act.name = name + '|' + clip
        tr = ad.nla_tracks.new()
        tr.name = clip
        st = tr.strips.new(clip, 1, act)
        st.name = clip
        ad.action = None
    for name, d in base.items():
        ob = bpy.data.objects[name]
        if 'rot' in d: ob.rotation_euler = d['rot']
        if 'loc' in d: ob.location = d['loc']

def lerp(a, b, u): return a + (b - a) * u
def ease(u): return u * u * (3 - 2 * u)

def export_group(root_names, path):
    bpy.ops.object.select_all(action='DESELECT')
    for rn in root_names:
        r = bpy.data.objects[rn]
        r.select_set(True)
        for c in r.children_recursive:
            c.select_set(True)
    kw = dict(filepath=path, export_format='GLB', use_selection=True, export_apply=True,
              export_yup=True, export_materials='EXPORT', export_cameras=False, export_lights=False,
              export_animations=True, export_animation_mode='NLA_TRACKS')
    bpy.ops.export_scene.gltf(**kw)
