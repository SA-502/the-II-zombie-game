"""
Gravewave 3D - Blender toolkit v2 (run with the bpy venv:  /home/claude/bpyenv/bin/python your_script.py)

Style goal: stylized low/mid-poly "game-ready" assets with soft bevels, smooth organic silhouettes, hand-painted
looking VERTEX COLORS (baked ambient occlusion + height gradient + subtle noise). NO textures/UVs are used by the game.
Everything is built from code, exported as GLB, and rendered in the game's own look by snap.py.

Typical script:

    import sys; sys.path.insert(0, '/home/claude/the-ii-zombie-game/tools/blender3d/v2')
    from gw_kit import *
    new_scene()
    m = Model('Prop_Tree_Pine_A', collider=[(0, 0, 0.35)], tags=['tree'])     # origin = ground centre, +Z up in Blender
    m.add(cyl('trunk', 0.18, 3.0, (0, 0, 1.5), mat('bark', '#4a3526'), r2=0.1))
    m.add(cone_stack(...))                                                      # see helpers below
    models = [m]
    export_models(models, '/home/claude/the-ii-zombie-game/3d/models/nature.glb')
"""
import bpy, bmesh, math, random, json, os, colorsys
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree

# ----------------------------------------------------------------------------- colour
def hex2lin(h):
    h = h.lstrip('#'); r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (f(r), f(g), f(b))

_MATS = {}
def mat(name, hexc, rough=0.85, metal=0.0, emit=None, estr=3.0):
    """Named material. Name it by ROLE (e.g. 'skin', 'jacket', 'bark', 'glow_flame'): the game tints some roles by name.
    emit='#ff9a3c' makes it a glowing (unlit) material in game: use for flames, lamps, windows at night, eyes."""
    m = bpy.data.materials.get(name)
    if m is None:
        m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*hex2lin(hexc), 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*hex2lin(emit), 1); b.inputs['Emission Strength'].default_value = estr
    else:
        b.inputs['Emission Strength'].default_value = 0.0
    m.diffuse_color = (*hex2lin(hexc), 1)
    return m

def mat_color(m):
    return tuple(m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value)[:3]

# A muted, slightly desaturated "post-apocalyptic but friendly" palette (hex). Use these (or close variations) for consistency.
PAL = dict(
    grass='#5d7a3a', grass_d='#47602e', grass_l='#7d9a4c', dirt='#6b5238', dirt_d='#4e3b28', sand='#b9a173', stone='#8a8d8f',
    stone_d='#62666a', stone_l='#aeb1b2', bark='#5a4230', bark_d='#3e2d20', bark_l='#7a5c42', leaf='#4d7a38', leaf_d='#3b5f2c',
    leaf_l='#6e9a45', pine='#2f5a3a', pine_d='#244630', dead='#6e6252', wood='#9a7449', wood_d='#6f5233', wood_l='#c09a63',
    plank='#a88455', concrete='#9a9892', concrete_d='#74726d', brick='#9c5b45', brick_d='#774434', plaster='#cdbf9f',
    plaster_d='#b0a283', roof_tile='#a8553d', roof_dark='#5b4a44', roof_metal='#6d7378', rust='#9b5a36', rust_d='#6e3d26',
    steel='#7f878e', steel_d='#555c62', iron='#3b3f44', black='#1f2125', white='#e8e6df', cloth='#c9bba0', cloth_d='#8c7f69',
    red='#a63a32', red_d='#7b2a26', blue='#3f6f9e', blue_d='#2f5273', yellow='#d9b44a', orange='#d9772b', green='#4f8a4a',
    skin='#d3a581', skin_d='#a97c5b', blood='#7a1c1c', glass='#9fc5d6', fire='#ff9a3c', ember='#ff6a1a', water='#4b86a8',
)
def P(k): return PAL[k]

# ----------------------------------------------------------------------------- scene
def new_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _MATS.clear()
    sc = bpy.context.scene
    sc.unit_settings.system = 'METRIC'
    return sc

def _link(ob):
    bpy.context.scene.collection.objects.link(ob); return ob

def _from_bm(name, bm, material, loc=(0, 0, 0), rot=(0, 0, 0), smooth=False):
    bm.normal_update()
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    ob = bpy.data.objects.new(name, me); _link(ob)
    if material is not None: me.materials.append(material)
    ob.location = loc; ob.rotation_euler = rot
    return ob

def _bevel(bm, offset, segments=2):
    if offset > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=offset, offset_type='OFFSET', segments=segments, affect='EDGES', profile=0.5)

# ----------------------------------------------------------------------------- primitives (all return a mesh object, already linked)
def box(name, size, loc, material, rot=(0, 0, 0), bevel=0.02, taper=None, smooth=False, segs=2):
    """Bevelled box. size=(x,y,z) full dims. taper=(sx,sy) scales the TOP face (e.g. (0.7,0.7) -> pyramid-ish frustum)."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]; v.co.y *= size[1]; v.co.z *= size[2]
        if taper and v.co.z > 0: v.co.x *= taper[0]; v.co.y *= taper[1]
    _bevel(bm, bevel, segs)
    return _from_bm(name, bm, material, loc, rot, smooth)

def cyl(name, r, h, loc, material, r2=None, seg=12, rot=(0, 0, 0), cap=True, bevel=0.0, smooth=True):
    """Cylinder / truncated cone. loc is the CENTRE. r = bottom radius, r2 = top radius (default = r)."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=cap, cap_tris=False, segments=seg, radius1=r, radius2=(r if r2 is None else r2), depth=h)
    _bevel(bm, bevel, 1)
    return _from_bm(name, bm, material, loc, rot, smooth)

def sphere(name, r, loc, material, seg=12, scale=(1, 1, 1), smooth=True, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(4, seg // 2 + 1), radius=r)
    for v in bm.verts: v.co.x *= scale[0]; v.co.y *= scale[1]; v.co.z *= scale[2]
    return _from_bm(name, bm, material, loc, rot, smooth)

def capsule(name, r, length, loc, material, rot=(0, 0, 0), seg=10, r2=None, smooth=True):
    """Capsule along local Z (total length incl. caps). r2 = radius of the top end (tapered limb)."""
    r2 = r if r2 is None else r2
    bm = bmesh.new(); rings = max(3, seg // 2); body = max(0.0, length - r - r2)
    prof = []
    for i in range(rings + 1):   # bottom hemisphere
        a = -math.pi / 2 + (math.pi / 2) * i / rings; prof.append((r * math.cos(a), -body / 2 + r * math.sin(a)))
    for i in range(rings + 1):   # top hemisphere
        a = (math.pi / 2) * i / rings; prof.append((r2 * math.cos(a), body / 2 + r2 * math.sin(a)))
    ob = lathe(name, prof, loc, material, seg=seg, smooth=smooth, rot=rot, closed=False)
    return ob

def lathe(name, profile, loc, material, seg=12, smooth=True, rot=(0, 0, 0), closed=True):
    """Surface of revolution around local Z. profile = [(radius, z), ...] bottom->top. Great for barrels, lamps, pots, trunks, bottles."""
    bm = bmesh.new(); rings = []
    for (rad, z) in profile:
        ring = []
        for i in range(seg):
            a = 2 * math.pi * i / seg; ring.append(bm.verts.new((rad * math.cos(a), rad * math.sin(a), z)))
        rings.append(ring)
    for k in range(len(rings) - 1):
        for i in range(seg):
            a, b = rings[k][i], rings[k][(i + 1) % seg]; c, d = rings[k + 1][(i + 1) % seg], rings[k + 1][i]
            try: bm.faces.new((a, b, c, d))
            except ValueError: pass
    if closed:
        for ring in (rings[0], rings[-1]):
            try: bm.faces.new(ring)
            except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _from_bm(name, bm, material, loc, rot, smooth)

def blob(name, r, loc, material, subdiv=2, noise=0.22, seed=0, scale=(1, 1, 1), smooth=False, rot=(0, 0, 0), flat_bottom=0.0):
    """Displaced icosphere: rocks, bushes, foliage clumps, boulders, sacks. smooth=False gives a faceted low-poly rock look.
    flat_bottom=0.3 squashes everything below -0.3*r (a rock that sits on the ground)."""
    rnd = random.Random(seed); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=r)
    for v in bm.verts:
        d = 1 + (rnd.random() - 0.5) * 2 * noise; v.co *= d
        v.co.x *= scale[0]; v.co.y *= scale[1]; v.co.z *= scale[2]
        if flat_bottom and v.co.z < -flat_bottom * r * scale[2]: v.co.z = -flat_bottom * r * scale[2]
    return _from_bm(name, bm, material, loc, rot, smooth)

def prism(name, pts, height, loc, material, rot=(0, 0, 0), bevel=0.0, smooth=False):
    """Extrude a 2D polygon [(x,y),...] (counter-clockwise) up by height. Walls, roof gables, slabs, L-shaped footprints."""
    bm = bmesh.new(); vs = [bm.verts.new((x, y, 0)) for x, y in pts]
    f = bm.faces.new(vs); bm.normal_update()
    if f.normal.z < 0: bmesh.ops.reverse_faces(bm, faces=[f])
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); verts = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
    for v in verts: v.co.z += height
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    _bevel(bm, bevel, 1)
    return _from_bm(name, bm, material, loc, rot, smooth)

def gable_roof(name, w, d, h, overhang, loc, material, rot=(0, 0, 0), thickness=0.0):
    """Gable roof, ridge along Y. w = building width (x), d = depth (y), h = ridge height above eaves."""
    ww, dd = w / 2 + overhang, d / 2 + overhang
    bm = bmesh.new()
    a, b, c, e = bm.verts.new((-ww, -dd, 0)), bm.verts.new((ww, -dd, 0)), bm.verts.new((ww, dd, 0)), bm.verts.new((-ww, dd, 0))
    r1, r2 = bm.verts.new((0, -dd, h)), bm.verts.new((0, dd, h))
    for f in ((a, b, r1), (e, r2, c), (a, r1, r2, e), (b, c, r2, r1), (a, e, c, b)):
        try: bm.faces.new(f)
        except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _from_bm(name, bm, material, loc, rot, False)

def tube(name, pts, radii, material, seg=8, smooth=True, cap=True):
    """Tapered tube along a 3D polyline. pts=[(x,y,z),...], radii=[r0, r1, ...] (same length). Branches, limbs, cables, roots, pipes."""
    pts = [Vector(p) for p in pts]; bm = bmesh.new(); rings = []
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        up = Vector((0, 0, 1)) if abs(t.z) < 0.95 else Vector((1, 0, 0))
        u = t.cross(up).normalized(); v = t.cross(u).normalized(); ring = []
        for k in range(seg):
            a = 2 * math.pi * k / seg; ring.append(bm.verts.new(p + (u * math.cos(a) + v * math.sin(a)) * radii[i]))
        rings.append(ring)
    for i in range(len(rings) - 1):
        for k in range(seg):
            try: bm.faces.new((rings[i][k], rings[i][(k + 1) % seg], rings[i + 1][(k + 1) % seg], rings[i + 1][k]))
            except ValueError: pass
    if cap:
        for ring in (rings[0], rings[-1]):
            try: bm.faces.new(ring)
            except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _from_bm(name, bm, material, (0, 0, 0), (0, 0, 0), smooth)

def cone_stack(name, r, h, loc, material, tiers=4, seg=9, taper=0.62, droop=0.18, seed=0):
    """Pine-tree foliage: stacked cones. loc = base centre."""
    rnd = random.Random(seed); objs = []
    for i in range(tiers):
        k = i / max(1, tiers - 1); rr = r * (1 - k * (1 - taper)) * (0.92 + rnd.random() * 0.16); hh = h / tiers * 1.7
        z = loc[2] + (h - hh) * k + hh / 2 * 0.2
        objs.append(cyl(f'{name}_{i}', rr, hh, (loc[0], loc[1], z + hh / 2), material, r2=rr * 0.05, seg=seg, smooth=False, rot=(0, 0, rnd.random())))
    return join(objs, name)

def noise_displace(ob, amount=0.05, scale=1.0, seed=0, axis_weights=(1, 1, 1)):
    """Perturb vertices (hand-made irregularity). Call BEFORE smoothing/colour baking."""
    rnd = random.Random(seed); me = ob.data; cache = {}
    for v in me.vertices:
        key = (round(v.co.x * 12 / scale), round(v.co.y * 12 / scale), round(v.co.z * 12 / scale))
        if key not in cache: cache[key] = Vector([(rnd.random() - 0.5) * 2 * amount * w for w in axis_weights])
        v.co += cache[key]
    return ob

def bend(ob, axis='X', angle=0.3, z0=0.0, z1=None):
    """Bend a mesh along Z (leaning trees, curved branches, wobbly poles). Rotates each vertex progressively about local axis."""
    me = ob.data; z1 = z1 if z1 is not None else max(v.co.z for v in me.vertices)
    for v in me.vertices:
        t = max(0.0, min(1.0, (v.co.z - z0) / max(1e-6, z1 - z0))); a = angle * t * t
        co = v.co.copy(); z = co.z - z0
        if axis == 'X':
            v.co.y = co.y * math.cos(a) - z * math.sin(a); v.co.z = z0 + co.y * math.sin(a) + z * math.cos(a)
        else:
            v.co.x = co.x * math.cos(a) + z * math.sin(a); v.co.z = z0 - co.x * math.sin(a) + z * math.cos(a)
    return ob

def subsurf(ob, levels=1):
    m = ob.modifiers.new('sub', 'SUBSURF'); m.levels = levels; m.render_levels = levels; return ob

def smooth(ob, angle=40):
    """Smooth shading by angle (sharp edges stay sharp). Use for organic things; leave rocks/crates flat."""
    for p in ob.data.polygons: p.use_smooth = True
    try:
        bpy.context.view_layer.objects.active = ob; ob.select_set(True)
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle)); ob.select_set(False)
    except Exception:
        pass
    return ob

def flat(ob):
    for p in ob.data.polygons: p.use_smooth = False
    return ob

def join(objs, name):
    """Join mesh objects into one (keeps each part's material as its own slot)."""
    objs = [o for o in objs if o is not None]
    if len(objs) == 1: objs[0].name = name; return objs[0]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join(); ob = bpy.context.active_object; ob.name = name; ob.select_set(False); return ob

def mirror_x(ob, name=None):
    c = ob.copy(); c.data = ob.data.copy(); _link(c); c.location.x = -ob.location.x; c.scale.x = -1
    c.name = name or ob.name + '_mx'
    bpy.context.view_layer.update(); return c

def dup(ob, name, loc=None, rot=None, scale=None):
    c = ob.copy(); c.data = ob.data.copy(); _link(c); c.name = name
    if loc is not None: c.location = loc
    if rot is not None: c.rotation_euler = rot
    if scale is not None: c.scale = scale
    return c

# ----------------------------------------------------------------------------- models
class Model:
    """One exported prop. All parts are parented to a root Empty named exactly `name` (must start with 'Prop_').
    Origin = centre of the footprint ON THE GROUND (z=0). Blender +Z is up (exported as three.js +Y). Front of the model faces Blender -Y (three.js +Z).
    collider: list of (x, y, radius) circles in model space (metres) the player/zombies cannot walk through (Blender x,y). [] = walk-through.
    meta: free dict stored in the JSON manifest (e.g. tags, 'h' height, 'kind')."""
    def __init__(self, name, collider=None, tags=None, **meta):
        assert name.startswith(('Prop_', 'W_')), 'model names must start with Prop_ (or W_ for hand-held weapons)'
        self.name = name; self.collider = collider or []; self.tags = tags or []; self.meta = meta
        self.root = bpy.data.objects.new(name, None); _link(self.root); self.parts = []
    def add(self, *objs):
        for o in objs:
            if o is None: continue
            o.parent = self.root; self.parts.append(o)
        return objs[0] if len(objs) == 1 else objs
    def meshes(self): return [o for o in self.parts if o.type == 'MESH']

# ----------------------------------------------------------------------------- vertex-colour bake (AO + gradient + noise)
def _tri_bvh(objs):
    bm = bmesh.new(); dg = bpy.context.evaluated_depsgraph_get()
    for o in objs:
        e = o.evaluated_get(dg); me = e.to_mesh(); me.transform(o.matrix_world); bm.from_mesh(me); e.to_mesh_clear()
    bmesh.ops.triangulate(bm, faces=bm.faces); bvh = BVHTree.FromBMesh(bm); bm.free(); return bvh

def bake_colors(model_or_objs, ao=0.55, ao_dist=0.7, rays=14, gradient=0.16, noise=0.05, seed=1, hue_jitter=0.012, mode='full'):
    """Write a per-corner colour attribute 'Col' = material colour * AO * height gradient * noise. Exported as COLOR_0 and used by the game.
    ao: strength 0..1 (0 disables). ao_dist: occlusion ray length in metres (scale it with the model size). gradient: darkening toward the ground.
    mode='ao': write only a WHITE*AO shade (no material colour). glTF multiplies COLOR_0 * material colour, so the game can still TINT materials by name
    (skin tones, jacket colours...). Use mode='ao' for characters (zombies/player), mode='full' (default) for props.
    Call after the model is fully built (and after join/scale), before export."""
    objs = [o for o in (model_or_objs.meshes() if isinstance(model_or_objs, Model) else model_or_objs) if o.type == 'MESH']
    if not objs: return
    bvh = _tri_bvh(objs) if ao > 0 else None; rnd = random.Random(seed)
    zmax = max(max((o.matrix_world @ v.co).z for v in o.data.vertices) for o in objs) or 1.0
    # fixed hemisphere directions (cosine-ish), reused for all points
    dirs = []
    for i in range(rays):
        u = (i + 0.5) / rays; phi = i * 2.399963; r = math.sqrt(u); dirs.append(Vector((r * math.cos(phi), r * math.sin(phi), math.sqrt(max(0, 1 - u)))))
    for o in objs:
        me = o.data
        if 'Col' in me.color_attributes: me.color_attributes.remove(me.color_attributes['Col'])
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = ca
        mw = o.matrix_world; nm = mw.to_3x3().inverted_safe().transposed()
        vcache = {}
        for poly in me.polygons:
            m = me.materials[poly.material_index] if poly.material_index < len(me.materials) and me.materials[poly.material_index] else None
            base = (1.0, 1.0, 1.0) if mode == 'ao' else (mat_color(m) if m else (0.5, 0.5, 0.5))
            for li in poly.loop_indices:
                vi = me.loops[li].vertex_index
                key = (vi, poly.index if not poly.use_smooth else -1)
                if key not in vcache:
                    wp = mw @ me.vertices[vi].co
                    if poly.use_smooth: n = (nm @ me.vertices[vi].normal).normalized()
                    else: n = (nm @ poly.normal).normalized()
                    occ = 0.0
                    if bvh is not None:
                        t = n.cross(Vector((0, 0, 1)) if abs(n.z) < 0.9 else Vector((1, 0, 0))).normalized(); b = n.cross(t)
                        hit = 0
                        for d in dirs:
                            wd = (t * d.x + b * d.y + n * d.z).normalized()
                            h = bvh.ray_cast(wp + n * 0.012, wd, ao_dist)
                            if h[0] is not None: hit += 1 - h[3] / ao_dist * 0.6
                        occ = hit / len(dirs)
                    g = 1.0 - gradient * max(0.0, 1.0 - wp.z / max(0.35, zmax * 0.55))
                    nz = 1.0 + (rnd.random() - 0.5) * 2 * noise
                    f = (1.0 - ao * occ) * g * nz
                    vcache[key] = f
                f = vcache[key]
                c = [min(1.0, max(0.0, base[k] * f)) for k in range(3)]
                if hue_jitter:
                    h, s, v = colorsys.rgb_to_hsv(*c); h = (h + (rnd.random() - 0.5) * hue_jitter) % 1.0; c = list(colorsys.hsv_to_rgb(h, s, v))
                ca.data[li].color = (c[0], c[1], c[2], 1.0)

# ----------------------------------------------------------------------------- export
def apply_all_modifiers(objs):
    dg = bpy.context.evaluated_depsgraph_get()
    for o in objs:
        if o.type == 'MESH' and o.modifiers:
            bpy.context.view_layer.objects.active = o
            for m in list(o.modifiers):
                try: bpy.ops.object.modifier_apply(modifier=m.name)
                except Exception: o.modifiers.remove(m)

def export_models(models, path, spacing=8.0, meta_path=None, bake=True, **bake_kw):
    """Lay the models out in a row (x spacing), bake vertex colours, export ONE .glb, and write <path>.json with names/colliders/tags/size.
    Returns the manifest dict. Bake uses ao_dist scaled from model height unless overridden."""
    os.makedirs(os.path.dirname(path), exist_ok=True); man = {}
    bpy.context.view_layer.update()
    for i, m in enumerate(models):
        m.root.location = (i * spacing, 0, 0); m.root.rotation_euler = (0, 0, 0)
    bpy.context.view_layer.update()
    for m in models:
        ms = m.meshes(); apply_all_modifiers(ms)
        bpy.context.view_layer.update()
        mn = Vector((1e9, 1e9, 1e9)); mx = Vector((-1e9, -1e9, -1e9))
        for o in ms:
            for v in o.data.vertices:
                w = o.matrix_world @ v.co
                for k in range(3): mn[k] = min(mn[k], w[k]); mx[k] = max(mx[k], w[k])
        size = [round(mx[0] - mn[0], 3), round(mx[1] - mn[1], 3), round(mx[2] - mn[2], 3)]
        if bake:
            kw = dict(bake_kw); kw.setdefault('ao_dist', max(0.25, min(1.2, size[2] * 0.22)))
            bake_colors(m, **kw)
        tris = sum(len(o.data.polygons) for o in ms)
        man[m.name] = dict(collider=[[round(a, 3), round(b, 3), round(c, 3)] for a, b, c in m.collider], tags=m.tags, size=size, polys=tris, **m.meta)
    bpy.ops.object.select_all(action='DESELECT')
    for m in models:
        m.root.select_set(True)
        for o in m.parts: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=False, export_yup=True,
                              export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True, export_all_vertex_colors=False,
                              export_materials='EXPORT', export_cameras=False, export_lights=False, export_extras=False, export_animations=False)
    jp = meta_path or (os.path.splitext(path)[0] + '.json')
    json.dump({'models': man}, open(jp, 'w'), indent=1)
    print('exported', len(models), 'models ->', path, os.path.getsize(path) // 1024, 'KB')
    return man
