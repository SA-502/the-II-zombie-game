#!/usr/bin/env python3
"""
Gravewave 3D - PLAYER survivor (skinned, layered clothing + headgear + animation clips).
Run:  /home/claude/bpyenv/bin/python build_player.py [--out /tmp/player/hero.glb] [--parts body,jacket,...]
Exports hero.glb (+ hero.json).  Rig 'Rig' (gw_char), meshes P_Body P_Jacket P_Pants P_Boots P_Vest P_Pack, H_* headwear, B_* beards.
All meshes have their origin at the world origin and are authored in rest-pose world space, so any part can be shown/hidden freely.
Axis facts (verified): arm/leg bones point down: rot X+ swings backward, X- forward; rot Y = yaw about the vertical once the limb is raised (Y+ = turn RIGHT for down-pointing bones);
rot Z+ moves a hanging limb toward -X (character's right).  Spine/neck/head: X+ = lean forward, Y = yaw (+ = turn left), Z+ = roll toward -X.
Foot: X+ = toe down.  Hips_loc in kit add_anim is in BONE-LOCAL axes (x, y=world up, z=world back->front); we convert world->local here.
"""
import sys, os, math, json, random, time
sys.path.insert(0, '/home/claude/the-ii-zombie-game/tools/blender3d/v2')
from gw_kit import *
from gw_char import *
import bpy, bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

T0 = time.time()
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
def arg(name, default=None):
    return ARGS[ARGS.index(name) + 1] if name in ARGS else default
OUT = arg('--out', '/tmp/player/hero.glb')
ONLY = arg('--parts', '')          # comma list of part names to keep (debug)
NOANIM = '--noanim' in ARGS
H = 1.8
J = joints(H)
PI = math.pi

# ----------------------------------------------------------------------------- materials (names = game roles)
new_scene()
C = dict(skin='#c8946b', hair='#2a1e18', eye='#17120f', mouth='#7c3c32', jacket='#4f7699', pants='#7b6c50', boots='#5b4231', sole='#2c2723',
         metal='#8d9296', metal_d='#4a4f55', vest='#70694a', pack='#6b5e40', cloth='#dcd1b8', pattern='#8e3a32', agal='#16171a',
         helmet='#5b6440', glass='#8dbad0', rubber='#25272a', strap='#3d3427', shortsc='#8f93a0')
MT = {}
for k, v in C.items():
    MT[k] = mat(k, v, rough=0.85 if k not in ('metal', 'metal_d', 'glass') else 0.5, metal=0.5 if k in ('metal', 'metal_d') else 0.0)
MT['shorts'] = None
# 'shorts' reuse role cloth but a different tint is nicer: dedicated role material for underwear shorts
MT['shorts'] = MT['cloth']

# ----------------------------------------------------------------------------- generic geometry helpers
def _f(c, n):
    return math.copysign(abs(c) ** (2.0 / n), c)

def loft(name, secs, material, seg=12, n=2.4, caps=(True, True), axis='z', matfn=None, mats=None, rad=None, smooth_=True):
    """Superellipse-ring loft. secs=[(t, c1, c2, r1, r2[, n])...].  axis 'z': t=z,c1=x,c2=y,r1=rx,r2=ry.  axis 'y': t=y,c1=x,c2=z,r1=rx,r2=rz.
    rad(k, a) -> radius multiplier (cloth folds).  matfn(k, i) -> material slot index when mats list is given."""
    bm = bmesh.new(); rings = []
    for k, sc in enumerate(secs):
        t, c1, c2, r1, r2 = sc[:5]; nn = sc[5] if len(sc) > 5 else n
        ring = []
        for i in range(seg):
            a = 2 * PI * i / seg; ca, sa = math.cos(a), math.sin(a)
            m = rad(k, a) if rad else 1.0
            u = c1 + r1 * m * _f(ca, nn); v = c2 + r2 * m * _f(sa, nn)
            ring.append(bm.verts.new((u, v, t) if axis == 'z' else (u, t, v)))
        rings.append(ring)
    for k in range(len(rings) - 1):
        for i in range(seg):
            f = bm.faces.new((rings[k][i], rings[k][(i + 1) % seg], rings[k + 1][(i + 1) % seg], rings[k + 1][i]))
            if matfn: f.material_index = matfn(k, i)
    if caps[0]: bm.faces.new(rings[0])
    if caps[1]: bm.faces.new(rings[-1][::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = bmesh_to_obj(name, bm, mats if mats else [material])
    if smooth_: smooth(ob, 55)
    return ob

def bmesh_to_obj(name, bm, mats):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    return ob

def tube_pts(name, pts, radii, material, seg=6, cap=True):
    ob = tube(name, pts, radii, material, seg=seg, cap=cap); return ob

def bake_xform(ob):
    """Apply object transform into the mesh so the object sits at the world origin (identity)."""
    bpy.context.view_layer.update()
    mw = ob.matrix_world.copy(); ob.data.transform(mw)
    ob.parent = None; ob.matrix_world = Matrix.Identity(4); ob.location = (0, 0, 0); ob.rotation_euler = (0, 0, 0); ob.scale = (1, 1, 1)
    return ob

def seg_dist(p, a, b):
    ab = b - a; t = max(0.0, min(1.0, (p - a).dot(ab) / max(1e-9, ab.length_squared))); return (p - (a + ab * t)).length

def weigh(ob, bones, tau=0.022, top=3):
    """Soft per-vertex weights from distance to the allowed bone segments (blend zone ~ a few cm at joints)."""
    bake_xform(ob)
    for vg in list(ob.vertex_groups): ob.vertex_groups.remove(vg)
    groups = {b: ob.vertex_groups.new(name=b) for b in bones}
    for v in ob.data.vertices:
        p = v.co
        ds = sorted((seg_dist(p, *J[b]), b) for b in bones)[:top]
        d0 = ds[0][0]; ws = [math.exp(-(d - d0) / tau) for d, _ in ds]; s = sum(ws)
        for w, (d, b) in zip(ws, ds):
            if w / s > 0.03: groups[b].add([v.index], w / s, 'REPLACE')
    return ob

def rigid(ob, bone):
    return weigh(ob, [bone], 1.0, 1)

def merge(name, parts):
    """Join already-weighted parts into one mesh (vertex groups union by name), keep origin at world origin."""
    ob = join(parts, name); bake_xform(ob); ob.name = name; ob.data.name = name
    return ob

def shade(ob, ang=50):
    return smooth(ob, ang)

_bvh_cache = {}
def bvh_of(ob):
    dg = bpy.context.evaluated_depsgraph_get(); return BVHTree.FromObject(ob, dg)

def surf(bvh, origin, direction, dist=1.0):
    h = bvh.ray_cast(Vector(origin), Vector(direction).normalized(), dist)
    return (h[0], h[1]) if h[0] is not None else (None, None)

# ----------------------------------------------------------------------------- arm / leg centre lines
ARM_PTS = [(1.43, 0.21), (1.13, 0.25), (0.88, 0.28), (0.74, 0.29)]     # (z, |x|) of shoulder, elbow, wrist, hand tip
def arm_x(z):
    for (z0, x0), (z1, x1) in zip(ARM_PTS, ARM_PTS[1:]):
        if z <= z0 + 1e-9 and z >= z1 - 1e-9: return x0 + (x1 - x0) * (z0 - z) / (z0 - z1)
    return ARM_PTS[0][1] if z > ARM_PTS[0][0] else ARM_PTS[-1][1]
def arm_secs(s, rows):
    """rows: (z, rx, ry) -> loft sections following the arm centre line for side s (+1 = L)."""
    return [(z, s * arm_x(z), 0.0, rx, ry) for z, rx, ry in rows]
def leg_secs(s, rows, hip=0.1):
    """rows: (z, cy, rx, ry)"""
    return [(z, s * hip, cy, rx, ry) for z, cy, rx, ry in rows]

LR = (('L', 1), ('R', -1))
def M(n): return MT[n]
PARTS = {}       # final skinned meshes by name

# ============================================================================= HEAD sculpt tables
HEAD_T = [  # z, front y, back y, rx, n
    (1.563, -0.060, 0.030, 0.022, 2.4), (1.575, -0.088, 0.050, 0.048, 2.6), (1.600, -0.098, 0.073, 0.069, 2.7),
    (1.630, -0.100, 0.088, 0.084, 2.6), (1.665, -0.099, 0.105, 0.093, 2.5), (1.700, -0.101, 0.113, 0.095, 2.5),
    (1.735, -0.104, 0.118, 0.094, 2.4), (1.765, -0.099, 0.115, 0.089, 2.3), (1.790, -0.081, 0.101, 0.075, 2.2),
    (1.808, -0.052, 0.067, 0.047, 2.1), (1.818, -0.022, 0.032, 0.021, 2.0)]
def head_at(z):
    z = max(HEAD_T[0][0], min(HEAD_T[-1][0], z))
    for a, b in zip(HEAD_T, HEAD_T[1:]):
        if a[0] <= z <= b[0]:
            u = (z - a[0]) / (b[0] - a[0]); L = lambda i: a[i] + (b[i] - a[i]) * u
            f, bk = L(1), L(2); return (0.0, (f + bk) / 2, L(3), (bk - f) / 2, L(4))
def head_pt(a, z, grow=0.0, nn=None):
    """Point on the head surface at azimuth a (0 = +X, 3pi/2 = front -Y) and height z, pushed out radially by grow (m)."""
    cx, cy, rx, ry, n = head_at(z); n = nn or n
    x = cx + (rx + grow) * _f(math.cos(a), n); y = cy + (ry + grow) * _f(math.sin(a), n)
    return Vector((x, y, z))
FRONT = 1.5 * PI
def ang_from_front(a):   # signed 0..pi
    d = (a - FRONT + PI) % (2 * PI) - PI; return abs(d)

def head_shell(name, seg, K, ztop, hem, grow, material, extra=None, mask=None, smooth_=True, pw=1.0, closed_top=True, top_lift=0.0, mats=None, matfn=None, rings_mod=None):
    """Shell around the head following HEAD_T.  K rings from ztop(a) down to hem(a) (both functions of azimuth a or floats); grow(a,z) outward offset (m);
    extra(a,z,p) -> Vector; mask(a,z,k,i)->bool keep face; rings_mod(k)->extra grow for ring k.  Single sided unless solidified later."""
    ft = ztop if callable(ztop) else (lambda a, v=ztop: v)
    bm = bmesh.new(); rings = []
    for k in range(K):
        ring = []; s = (k / (K - 1)) ** pw
        for i in range(seg):
            a = 2 * PI * i / seg
            z = ft(a) + (hem(a) - ft(a)) * s
            g = grow(a, z) + (rings_mod(k) if rings_mod else 0.0)
            p = head_pt(a, z, g)
            if k == 0: p.z += top_lift
            if extra: p = p + extra(a, z, p)
            ring.append(bm.verts.new(p))
        rings.append(ring)
    faces = []
    for k in range(K - 1):
        for i in range(seg):
            f = bm.faces.new((rings[k][i], rings[k][(i + 1) % seg], rings[k + 1][(i + 1) % seg], rings[k + 1][i]))
            if matfn: f.material_index = matfn(k, i)
            faces.append((f, k, i))
    if closed_top: bm.faces.new(rings[0][::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if mask:
        kill = [f for f, k, i in faces if not mask(math.atan2(f.calc_center_median().y - 0.005, f.calc_center_median().x) % (2 * PI), f.calc_center_median().z, k, i)]
        bmesh.ops.delete(bm, geom=kill, context='FACES')
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    ob = bmesh_to_obj(name, bm, mats if mats else [material])
    if smooth_: smooth(ob, 60)
    return ob

def solid(ob, th=0.01, offset=-1):
    """Give a single-sided shell thickness (Solidify) and apply."""
    md = ob.modifiers.new('sol', 'SOLIDIFY'); md.thickness = th; md.offset = offset; md.use_even_offset = True
    bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier=md.name); return ob

def interp(tab, x):
    """piecewise-linear table [(x, y)...] ascending in x"""
    if x <= tab[0][0]: return tab[0][1]
    for (a, ya), (b, yb) in zip(tab, tab[1:]):
        if a <= x <= b: return ya + (yb - ya) * (x - a) / (b - a)
    return tab[-1][1]
def sstep(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

def box_at(name, size, loc, material, rot=(0, 0, 0), bevel=0.0, segs=1):
    return box(name, size, loc, material, rot=rot, bevel=bevel, segs=segs)

def strap(name, pts, w, th, material, nref=None):
    """Flat ribbon along a polyline (cloth straps / belts).  Orientation: thickness direction = outward from body axis (x=0,y=0.005)."""
    pts = [Vector(p) for p in pts]; bm = bmesh.new(); rings = []
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        nv = (Vector((p.x, p.y - 0.005, 0.0)).normalized() if nref is None else Vector(nref))
        nv = (nv - t * nv.dot(t)).normalized(); u = t.cross(nv).normalized()
        ring = [bm.verts.new(p + u * w / 2 + nv * th / 2), bm.verts.new(p - u * w / 2 + nv * th / 2), bm.verts.new(p - u * w / 2 - nv * th / 2), bm.verts.new(p + u * w / 2 - nv * th / 2)]
        rings.append(ring)
    for k in range(len(rings) - 1):
        for i in range(4): bm.faces.new((rings[k][i], rings[k][(i + 1) % 4], rings[k + 1][(i + 1) % 4], rings[k + 1][i]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bmesh_to_obj(name, bm, [material])

# ============================================================================= BODY (skin base layer: head, neck, hands, arms, torso/legs under clothes)
def build_body():
    parts = []
    skin = M('skin')
    # ---- head (loft through HEAD_T, 16 segments)
    secs = []
    for z, f, b, rx, n in HEAD_T[1:]:
        cx, cy, rx_, ry, nn = head_at(z); secs.append((z, 0.0, cy, rx_, ry, nn))
    cx, cy, rx_, ry, nn = head_at(1.563); secs.insert(0, (1.563, 0.0, cy, rx_, ry, nn))
    head = loft('b_head', secs, skin, seg=16, n=2.5, caps=(True, True))
    rigid(head, 'Head'); parts.append(head)
    bv = bvh_of(head)
    neck = loft('b_neck', [(1.450, 0, 0.012, 0.053, 0.053), (1.540, 0, 0.012, 0.049, 0.050), (1.625, 0, 0.014, 0.052, 0.055)], skin, seg=8, n=2.0)
    weigh(neck, ['Neck', 'Head'], 0.03); parts.append(neck)
    def hit(x, z, d=(0, 1, 0), oy=-0.4):
        return surf(bv, (x, oy, z), d, 1.0)
    for nm, s in (('l', 1), ('r', -1)):
        p, n = hit(s * 0.040, 1.700)
        eye = sphere('b_eye' + nm, 0.0125, p - n * 0.003, M('eye'), seg=6, scale=(0.85, 0.5, 1.15)); rigid(eye, 'Head'); parts.append(eye)
        p, n = hit(s * 0.042, 1.727)
        br = cyl('b_brow' + nm, 0.0085, 0.064, p + n * 0.002, M('hair'), r2=0.0065, seg=5, rot=(math.radians(90 + 4), math.radians(0), math.radians(90 - s * 10)))
        br.rotation_euler = (0, math.radians(90), math.radians(s * -10)); rigid(br, 'Head'); parts.append(br)
        p, n = surf(bv, (s * 0.3, 0.012, 1.688), (-s, 0, 0), 0.5)
        ear = sphere('b_ear' + nm, 0.026, p + Vector((s * 0.003, 0, 0)), skin, seg=6, scale=(0.30, 0.55, 1.05), rot=(0, 0, math.radians(s * 8)))
        rigid(ear, 'Head'); parts.append(ear)
    nb = cyl('b_nose1', 0.0125, 0.062, (0, -0.113, 1.680), skin, r2=0.0165, seg=6, rot=(math.radians(-16), 0, 0)); rigid(nb, 'Head'); parts.append(nb)
    nt = sphere('b_nose2', 0.0175, (0, -0.121, 1.657), skin, seg=6, scale=(1, 1, 0.95)); rigid(nt, 'Head'); parts.append(nt)
    pts = []
    for k in range(5):
        x = -0.030 + k * 0.015; p, n = hit(x, 1.617 + 0.0045 * (1 - (x / 0.030) ** 2) * -1)
        if p is None: p = Vector((x, -0.101, 1.617))
        pts.append(p + n * 0.0015)
    mouth = tube('b_mouth', pts, [0.0035, 0.0050, 0.0055, 0.0050, 0.0035], M('mouth'), seg=4, cap=True); rigid(mouth, 'Head'); parts.append(mouth)
    # ---- torso base (under jacket), shorts, limbs (all hidden under clothes, but keep the body whole when a layer is hidden)
    TB = [(1.000, .004, .164, .106), (1.150, .004, .154, .099), (1.300, .004, .172, .108), (1.420, .001, .176, .106), (1.480, 0, .060, .055)]
    torso = loft('b_torso', [(z, 0, cy, rx, ry) for z, cy, rx, ry in TB], skin, seg=8, n=2.4)
    weigh(torso, ['Hips', 'Spine', 'Chest', 'Neck'], 0.025); parts.append(torso)
    SH = [(0.850, .004, .140, .084), (0.900, .004, .172, .110), (1.010, .004, .164, .110)]
    shorts = loft('b_shorts', [(z, 0, cy, rx, ry) for z, cy, rx, ry in SH], M('shorts'), seg=8, n=2.4)
    weigh(shorts, ['Hips', 'Spine'], 0.025); parts.append(shorts)
    for sn, s in LR:
        arm = loft('b_arm' + sn, arm_secs(s, [(1.43, 0.052, 0.050), (1.13, 0.047, 0.046), (0.98, 0.043, 0.042), (0.870, 0.035, 0.034)]), skin, seg=6, n=2.0)
        weigh(arm, ['UpperArm_' + sn, 'LowerArm_' + sn, 'Hand_' + sn], 0.03); parts.append(arm)
        parts += build_hand(sn, s)
        leg = loft('b_leg' + sn, leg_secs(s, [(0.82, 0.004, 0.082, 0.088), (0.50, 0.006, 0.064, 0.068), (0.28, 0.004, 0.052, 0.054), (0.09, 0.0, 0.040, 0.042)]), skin, seg=6, n=2.0)
        weigh(leg, ['UpperLeg_' + sn, 'LowerLeg_' + sn, 'Foot_' + sn], 0.03); parts.append(leg)
    return merge('P_Body', parts)

def build_hand(sn, s):
    skin = M('skin'); out = []
    hx = lambda z: s * (0.28 + (0.88 - z) / 0.14 * 0.01)
    rows = [(0.872, 0.034, 0.036), (0.845, 0.041, 0.048), (0.800, 0.044, 0.053), (0.748, 0.040, 0.048), (0.722, 0.026, 0.034)]
    palm = loft('b_palm' + sn, [(z, hx(z), 0.0, rx, ry) for z, rx, ry in rows], skin, seg=8, n=3.0)
    rigid(palm, 'Hand_' + sn); out.append(palm)
    for k, y in enumerate((-0.037, -0.0125, 0.0125, 0.037)):                   # four stubby finger rolls wrapped around the grip (axis = Y)
        f = cyl('b_fing%s%d' % (sn, k), 0.0125, 0.074, (hx(0.774) + s * 0.034, y, 0.774), skin, r2=0.0105, seg=5)
        rigid(f, 'Hand_' + sn); out.append(f)
    th = cyl('b_thumb' + sn, 0.0150, 0.072, (hx(0.828) - s * 0.020, -0.052, 0.830), skin, r2=0.011, seg=5, rot=(math.radians(-52), 0, 0))
    rigid(th, 'Hand_' + sn); out.append(th)
    return out

# ============================================================================= CLOTHING
JK = [(1.020, .004, .182, .123), (1.045, .004, .173, .116), (1.100, .004, .166, .111), (1.180, .004, .170, .112), (1.260, .004, .180, .116),
      (1.340, .003, .192, .120), (1.400, .002, .198, .120), (1.440, 0, .170, .108), (1.470, 0, .105, .083), (1.490, 0, .072, .066)]
def jk_at(z):
    z = max(JK[0][0], min(JK[-1][0], z))
    for a, b in zip(JK, JK[1:]):
        if a[0] <= z <= b[0]:
            u = (z - a[0]) / (b[0] - a[0]); return tuple(a[i] + (b[i] - a[i]) * u for i in (1, 2, 3))
def front_y(z, x=0.0, n=2.6, grow=0.0):
    cy, rx, ry = jk_at(z); q = min(0.999, abs(x) / rx) ** n
    return cy - (ry + grow) * (1 - q) ** (1.0 / n)
def back_y(z, x=0.0, n=2.6, grow=0.0):
    cy, rx, ry = jk_at(z); q = min(0.999, abs(x) / rx) ** n
    return cy + (ry + grow) * (1 - q) ** (1.0 / n)

def build_jacket():
    jm = M('jacket'); parts = []
    torso = loft('j_torso', [(z, 0, cy, rx, ry) for z, cy, rx, ry in JK], jm, seg=12, n=2.6)
    weigh(torso, ['Hips', 'Spine', 'Chest', 'Neck'], 0.03); parts.append(torso)
    # collar: standing ring with rolled top
    col = loft('j_collar', [(1.462, 0, .012, .070, .068), (1.520, 0, .012, .072, .070), (1.543, 0, .012, .064, .062), (1.500, 0, .012, .056, .055), (1.462, 0, .012, .057, .056)], jm, seg=10, n=2.2, caps=(False, False))
    weigh(col, ['Chest', 'Neck'], 0.03); parts.append(col)
    for s in (1, -1):
        fl = box('j_flap', (0.052, 0.012, 0.052), (s * 0.034, -0.071, 1.488), jm, rot=(math.radians(-10), 0, math.radians(s * -30)), bevel=0.0)
        weigh(fl, ['Chest', 'Neck'], 0.03); parts.append(fl)
    # zip line + pull
    zp = tube('j_zip', [(0, front_y(z) - 0.003, z) for z in (1.46, 1.30, 1.15, 1.03)], [0.0055] * 4, M('metal_d'), seg=4)
    weigh(zp, ['Spine', 'Chest'], 0.03); parts.append(zp)
    pull = box('j_pull', (0.012, 0.006, 0.030), (0.0, front_y(1.44) - 0.008, 1.425), M('metal'), bevel=0.0); weigh(pull, ['Chest'], 0.03); parts.append(pull)
    # pockets: chest flaps + slanted hip pockets
    for s in (1, -1):
        p = box('j_chestp', (0.078, 0.014, 0.062), (s * 0.090, front_y(1.31, 0.09) - 0.004, 1.31), jm, rot=(0, 0, math.radians(s * -6)), bevel=0.0)
        weigh(p, ['Chest'], 0.03); parts.append(p)
        fl = box('j_chestf', (0.082, 0.016, 0.022), (s * 0.090, front_y(1.335, 0.09) - 0.006, 1.335), jm, rot=(0, 0, math.radians(s * -6)), bevel=0.0)
        weigh(fl, ['Chest'], 0.03); parts.append(fl)
        hp = box('j_hipp', (0.092, 0.014, 0.080), (s * 0.108, front_y(1.115, 0.108) - 0.003, 1.115), jm, rot=(0, math.radians(s * 4), math.radians(s * 16)), bevel=0.0)
        weigh(hp, ['Spine', 'Hips'], 0.03); parts.append(hp)
        pass
    # sleeves with rolled cuffs, elbow wrinkle
    rows = [(1.478, .030, .030), (1.460, .058, .058), (1.425, .076, .075), (1.360, .077, .075), (1.260, .072, .070), (1.160, .068, .066), (1.130, .071, .069),
            (1.070, .064, .062), (1.040, .071, .069), (1.010, .074, .072), (0.990, .057, .056)]
    for sn, s in LR:
        sl = loft('j_sleeve' + sn, arm_secs(s, rows), jm, seg=8, n=2.0, caps=(True, True))
        weigh(sl, ['UpperArm_' + sn, 'LowerArm_' + sn], 0.03); parts.append(sl)
    return merge('P_Jacket', parts)

def build_pants():
    pm = M('pants'); lm = M('boots'); parts = []
    PV = [(1.140, .004, .158, .105), (1.000, .004, .173, .118), (0.900, .004, .186, .120), (0.830, .004, .178, .104), (0.780, .004, .140, .082)]
    pel = loft('p_pelvis', [(z, 0, cy, rx, ry) for z, cy, rx, ry in PV], pm, seg=12, n=2.4)
    weigh(pel, ['Hips', 'Spine'], 0.03); parts.append(pel)
    belt = loft('p_belt', [(0.968, 0, .004, .180, .123), (1.016, 0, .004, .180, .123), (1.016, 0, .004, .172, .116)], lm, seg=12, n=2.4, caps=(False, False))
    weigh(belt, ['Hips', 'Spine'], 0.03); parts.append(belt)
    bk = box('p_buckle', (0.046, 0.012, 0.034), (0, -0.129, 0.992), M('metal'), bevel=0.0); weigh(bk, ['Hips'], 0.03); parts.append(bk)
    for x, y in ((0.10, -0.1085), (-0.10, -0.1085), (0, 0.1305)):
        lp = box('p_loop', (0.014, 0.014, 0.052), (x, y, 0.992), lm, bevel=0.0)
        lp.rotation_euler = (0, 0, math.atan2(y - 0.004, x) - PI / 2); weigh(lp, ['Hips'], 0.03); parts.append(lp)
    for s in (1, -1):    # back pockets
        bp = box('p_backp', (0.075, 0.012, 0.07), (s * 0.075, 0.1255, 0.92), pm, bevel=0.0); weigh(bp, ['Hips'], 0.03); parts.append(bp)
    LEG = [(0.960, .003, .096, .104), (0.800, .003, .092, .100), (0.620, .004, .082, .090), (0.505, .006, .079, .088), (0.400, .004, .072, .080),
           (0.280, .002, .070, .074), (0.205, .002, .076, .078), (0.190, .002, .074, .076)]
    for sn, s in LR:
        lg = loft('p_leg' + sn, leg_secs(s, LEG), pm, seg=8, n=2.1, caps=(True, True))
        weigh(lg, ['UpperLeg_' + sn, 'LowerLeg_' + sn], 0.035); parts.append(lg)
        kp = sphere('p_knee' + sn, 0.058, (s * 0.1, -0.081, 0.505), lm, seg=6, scale=(1.0, 0.26, 1.15))
        weigh(kp, ['UpperLeg_' + sn, 'LowerLeg_' + sn], 0.03); parts.append(kp)
        cp = box('p_cargo' + sn, (0.020, 0.092, 0.115), (s * 0.1955, 0.004, 0.715), pm, bevel=0.0); weigh(cp, ['UpperLeg_' + sn], 0.03); parts.append(cp)
    return merge('P_Pants', parts)

def build_boots():
    bm_ = M('boots'); sm = M('sole'); parts = []
    for sn, s in LR:
        mine = []
        shaft = loft('bt_shaft' + sn, [(z, s * .1, cy, rx, ry) for z, cy, rx, ry in [(0.060, .008, .076, .080), (0.180, .009, .079, .085), (0.262, .011, .084, .090), (0.276, .011, .092, .098), (0.290, .011, .082, .088)]], bm_, seg=8, n=2.2)
        mine.append(shaft)
        foot = loft('bt_foot' + sn, [(y, s * .1, cz, rx, rz) for y, cz, rx, rz in [(0.084, .074, .036, .052), (0.050, .078, .058, .074), (-0.040, .064, .062, .062), (-0.130, .052, .062, .050),
                                                                                   (-0.225, .040, .052, .040), (-0.275, .031, .024, .024)]], bm_, seg=8, n=2.4, axis='y')
        mine.append(foot)
        sole = loft('bt_sole' + sn, [(y, s * .1, cz, rx, rz) for y, cz, rx, rz in [(0.088, .0175, .042, .0185), (0.0, .0175, .066, .0185), (-0.20, .0175, .064, .0185), (-0.284, .0175, .026, .0160)]], sm, seg=8, n=3.2, axis='y')
        mine.append(sole)
        tg = box('bt_tongue' + sn, (0.040, 0.026, 0.100), (s * .1, -0.073, 0.185), bm_, rot=(math.radians(-18), 0, 0), bevel=0.0); mine.append(tg)
        for k in range(2):
            lc = box('bt_lace%s%d' % (sn, k), (0.060, 0.010, 0.008), (s * .1, -0.088 - k * 0.003, 0.140 + k * 0.050), M('cloth'), rot=(math.radians(-18), 0, 0), bevel=0.0); mine.append(lc)
        for o in mine: weigh(o, ['LowerLeg_' + sn, 'Foot_' + sn], 0.02)
        parts += mine
    return merge('P_Boots', parts)

def build_vest():
    vm = M('vest'); parts = []
    VS = [(1.045, .004, .192, .134), (1.150, .004, .185, .127), (1.260, .004, .196, .132), (1.360, .003, .210, .136), (1.425, 0, .182, .120), (1.440, 0, .120, .090)]
    body = loft('v_body', [(z, 0, cy, rx, ry) for z, cy, rx, ry in VS], vm, seg=12, n=2.7)
    weigh(body, ['Hips', 'Spine', 'Chest'], 0.03); parts.append(body)
    for s in (1, -1):
        st = strap('v_strap', [(s * .105, -0.124, 1.395), (s * .102, -0.050, 1.482), (s * .100, 0.060, 1.482), (s * .105, 0.126, 1.380)], 0.050, 0.014, vm)
        weigh(st, ['Chest'], 0.03); parts.append(st)
        for x in (0.050, 0.112):
            pz = 1.190
            pch = box('v_mag', (0.050, 0.036, 0.078), (s * x, -0.158 + 0.012, pz), vm, bevel=0.0); weigh(pch, ['Spine', 'Chest'], 0.03); parts.append(pch)
            fl = box('v_magf', (0.054, 0.040, 0.020), (s * x, -0.160 + 0.012, pz + 0.040), vm, bevel=0.0); weigh(fl, ['Spine', 'Chest'], 0.03); parts.append(fl)
        up = box('v_pouch', (0.068, 0.034, 0.066), (s * 0.095, -0.150, 1.340), vm, bevel=0.0); weigh(up, ['Chest'], 0.03); parts.append(up)
    return merge('P_Vest', parts)

def build_pack():
    pk = M('pack'); parts = []
    PKS = [(1.030, 0, .205, .150, .088), (1.070, 0, .207, .165, .098), (1.250, 0, .205, .172, .104), (1.410, 0, .200, .160, .098), (1.455, 0, .197, .110, .060)]
    body = loft('k_body', PKS, pk, seg=10, n=3.0)
    parts.append(body)
    lid = loft('k_lid', [(1.300, 0, .210, .160, .108), (1.400, 0, .205, .168, .112), (1.462, 0, .198, .110, .066)], pk, seg=10, n=3.0)
    parts.append(lid)
    for s in (1, -1):
        sp = loft('k_side', [(1.080, s * .190, .212, .028, .052), (1.170, s * .192, .212, .038, .064), (1.250, s * .190, .212, .026, .048)], pk, seg=6, n=2.6)
        parts.append(sp)
        bk = box('k_buckle', (0.034, 0.012, 0.030), (s * 0.058, 0.098, 1.285), M('metal'), bevel=0.0); parts.append(bk)
        st = strap('k_lidstrap', [(s * 0.058, 0.099, 1.418), (s * 0.058, 0.110, 1.285)], 0.026, 0.010, M('strap'), nref=(0, -1, 0)); parts.append(st)
        sh = strap('k_shoulder', [(s * .100, 0.150, 1.400), (s * .100, 0.040, 1.488), (s * .106, -0.118, 1.440), (s * .112, -0.122, 1.250)], 0.048, 0.016, M('strap'))
        parts.append(sh)
    cs = strap('k_chest', [(-.108, -0.124, 1.290), (.108, -0.124, 1.290)], 0.022, 0.010, M('strap'), nref=(0, -1, 0)); parts.append(cs)
    cb = box('k_chestbuck', (0.030, 0.012, 0.030), (0, -0.136, 1.290), M('metal'), bevel=0.0); parts.append(cb)
    roll = cyl('k_roll', 0.062, 0.360, (0, 0.225, 0.985), M('cloth'), rot=(0, math.radians(90), 0), seg=8)
    parts.append(roll)
    for x in (-0.11, 0.11):
        tie = cyl('k_tie', 0.067, 0.030, (x, 0.225, 0.985), M('strap'), rot=(0, math.radians(90), 0), seg=8); parts.append(tie)
    for o in parts: rigid(o, 'Chest')
    return merge('P_Pack', parts)


# ============================================================================= HEADWEAR / HAIR / BEARDS  (all rigid to Head, origin = world origin)
HL = [(0, 1.762), (0.55, 1.757), (0.95, 1.738), (1.22, 1.702), (1.36, 1.668), (1.52, 1.672), (1.62, 1.712), (1.95, 1.706), (2.3, 1.668), (2.8, 1.632), (PI, 1.624)]
def dfront(a): return ang_from_front(a)
def hair_extra_quiff(a, z, p):
    d = dfront(a); k = (1 - min(1, d / 1.0)) * sstep((z - 1.74) / 0.05)
    return Vector((0, -0.013 * k, 0.010 * k))

def to_head(ob, bone='Head'):
    return rigid(ob, bone)

def build_hair_short():
    ob = head_shell('H_Hair_Short', 20, 7, 1.82, lambda a: interp(HL, dfront(a)), lambda a, z: 0.011 + 0.013 * sstep((z - 1.73) / 0.08), M('hair'), extra=hair_extra_quiff, top_lift=0.014)
    return to_head(ob)

def build_hair_long():
    hl = [(0, 1.762), (0.55, 1.757), (0.95, 1.738), (1.22, 1.702), (1.36, 1.668), (1.52, 1.672), (1.62, 1.712), (1.95, 1.690), (2.4, 1.650), (PI, 1.640)]
    ob = head_shell('hl_base', 20, 7, 1.82, lambda a: interp(hl, dfront(a)), lambda a, z: 0.011 + 0.013 * sstep((z - 1.73) / 0.08), M('hair'), extra=hair_extra_quiff, top_lift=0.014)
    tail = tube('hl_tail', [(0, 0.120, 1.742), (0, 0.168, 1.712), (0, 0.190, 1.650), (0, 0.190, 1.570), (0, 0.175, 1.500)], [0.030, 0.040, 0.040, 0.032, 0.010], M('hair'), seg=6)
    nape = loft('hl_nape', [(1.690, 0, .018, .098, .112), (1.640, 0, .020, .092, .112), (1.585, 0, .024, .076, .100), (1.540, 0, .028, .062, .084)], M('hair'), seg=10, n=2.4, caps=(False, False))
    # keep only the back half of the nape sheet
    bm = bmesh.new(); bm.from_mesh(nape.data)
    kill = [f for f in bm.faces if f.calc_center_median().y < 0.05]
    bmesh.ops.delete(bm, geom=kill, context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(nape.data); bm.free()
    tie = cyl('hl_tie', 0.036, 0.014, (0, 0.128, 1.737), M('strap'), r2=0.036, seg=6, rot=(math.radians(-65), 0, 0))
    ob = join([ob, tail, nape, tie], 'H_Hair_Long'); bake_xform(ob); return to_head(ob)

def build_hair_curly():
    hl = [(0, 1.752), (0.55, 1.748), (0.95, 1.735), (1.22, 1.705), (1.5, 1.700), (1.9, 1.698), (2.4, 1.690), (PI, 1.690)]
    base = head_shell('hc_base', 14, 5, 1.82, lambda a: interp(hl, dfront(a)), lambda a, z: 0.012, M('hair'), top_lift=0.01)
    pts = [(0, 0.010, 1.835, .052), (0.055, 0.0, 1.818, .045), (-0.055, 0.0, 1.818, .045), (0, -0.060, 1.812, .044), (0, 0.075, 1.815, .048), (0.088, 0.02, 1.765, .045), (-0.088, 0.02, 1.765, .045),
           (0.046, -0.082, 1.790, .036), (-0.046, -0.082, 1.790, .036), (0, 0.112, 1.742, .046), (0.062, 0.097, 1.755, .040), (-0.062, 0.097, 1.755, .040)]
    rnd = random.Random(4); parts = [base]
    for k, (x, y, z, r) in enumerate(pts):
        parts.append(sphere('hc_%d' % k, r, (x, y, z), M('hair'), seg=6, scale=(1, 1, 0.85), rot=(rnd.random(), rnd.random(), rnd.random() * 3)))
    ob = join(parts, 'H_Hair_Curly'); bake_xform(ob); smooth(ob, 60); return to_head(ob)

def visor(name, L, mat, z0=1.738, grow=0.016, droop=0.022, dmax=1.35, thick=0.007, N=9):
    bm = bmesh.new(); top_in = []; top_out = []; bot_in = []; bot_out = []
    for j in range(N):
        d = -dmax + 2 * dmax * j / (N - 1); a = FRONT + d
        pin = head_pt(a, z0, grow); u = Vector((pin.x, pin.y - 0.005, 0)).normalized(); Ld = L * max(0.18, math.cos(d * 1.05))
        pout = pin + u * Ld + Vector((0, 0, -droop * Ld / L))
        top_in.append(bm.verts.new(pin)); top_out.append(bm.verts.new(pout))
        bot_in.append(bm.verts.new(pin + Vector((0, 0, -thick)))); bot_out.append(bm.verts.new(pout + Vector((0, 0, -thick))))
    for j in range(N - 1):
        bm.faces.new((top_in[j], top_out[j], top_out[j + 1], top_in[j + 1]))
        bm.faces.new((bot_in[j], bot_in[j + 1], bot_out[j + 1], bot_out[j]))
        bm.faces.new((top_out[j], bot_out[j], bot_out[j + 1], top_out[j + 1]))
    bm.faces.new((top_in[0], bot_in[0], bot_out[0], top_out[0])); bm.faces.new((top_in[-1], top_out[-1], bot_out[-1], bot_in[-1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bmesh_to_obj(name, bm, [mat])

def build_cap():
    hem = [(0, 1.738), (1.2, 1.726), (2.0, 1.706), (PI, 1.692)]
    dome = head_shell('hc_dome', 20, 6, 1.82, lambda a: interp(hem, dfront(a)), lambda a, z: 0.017 + 0.006 * sstep((z - 1.76) / 0.06), M('cloth'), top_lift=0.016)
    vis = visor('hc_visor', 0.112, M('cloth'))
    btn = sphere('hc_btn', 0.011, (0, 0.012, 1.848), M('cloth'), seg=6)
    band = head_shell('hc_band', 20, 2, lambda a: interp(hem, dfront(a)) + 0.006, lambda a: interp(hem, dfront(a)) - 0.004, lambda a, z: 0.020, M('strap'), closed_top=False)
    ob = join([dome, vis, btn, band], 'H_Cap'); bake_xform(ob); smooth(ob, 60); return to_head(ob)

def build_beanie():
    hem = [(0, 1.728), (1.0, 1.704), (1.6, 1.668), (2.3, 1.646), (PI, 1.640)]
    top = head_shell('hb_dome', 18, 6, 1.82, lambda a: interp(hem, dfront(a)), lambda a, z: 0.015 + 0.009 * sstep((z - 1.75) / 0.07), M('cloth'), top_lift=0.022,
                     extra=lambda a, z, p: Vector((0, 0.0, 0.0)))
    cuff = head_shell('hb_cuff', 18, 3, lambda a: interp(hem, dfront(a)) + 0.036, lambda a: interp(hem, dfront(a)) - 0.004, lambda a, z: 0.027, M('cloth'), closed_top=False, pw=0.8)
    pom = sphere('hb_pom', 0.024, (0, 0.010, 1.862), M('cloth'), seg=6)
    ob = join([top, cuff, pom], 'H_Beanie'); bake_xform(ob); smooth(ob, 60); return to_head(ob)

def build_helmet():
    hem = [(0, 1.748), (1.0, 1.722), (1.5, 1.664), (2.2, 1.636), (PI, 1.628)]
    dome = head_shell('hh_dome', 20, 6, 1.82, lambda a: interp(hem, dfront(a)), lambda a, z: 0.024 + 0.009 * sstep((z - 1.77) / 0.05), M('helmet'), top_lift=0.026)
    rim = head_shell('hh_rim', 20, 3, lambda a: interp(hem, dfront(a)) + 0.014, lambda a: interp(hem, dfront(a)) - 0.004, lambda a, z: 0.034, M('helmet'), closed_top=False)
    band = head_shell('hh_band', 20, 2, 1.784, lambda a: 1.766, lambda a, z: 0.037, M('strap'), closed_top=False)
    vis = visor('hh_visor', 0.040, M('helmet'), z0=1.752, grow=0.030, droop=0.004)
    mount = box('hh_mount', (0.050, 0.020, 0.040), (0, -0.128, 1.790), M('metal_d'), bevel=0.0)
    parts = [dome, rim, band, vis, mount]
    for s in (1, -1):
        st = tube('hh_strap', [(s * 0.098, 0.012, 1.680), (s * 0.088, -0.036, 1.608), (s * 0.040, -0.084, 1.556), (0, -0.090, 1.550)], [0.0065] * 4, M('strap'), seg=4); parts.append(st)
        rail = box('hh_rail', (0.012, 0.060, 0.016), (s * 0.119, 0.0, 1.742), M('metal_d'), bevel=0.0); parts.append(rail)
    cup = sphere('hh_cup', 0.020, (0, -0.088, 1.552), M('strap'), seg=6, scale=(1, 0.8, 0.5)); parts.append(cup)
    ob = join(parts, 'H_Helmet'); bake_xform(ob); smooth(ob, 60); return to_head(ob)

def build_goggles():
    parts = [head_shell('hg_band', 16, 2, 1.744, lambda a: 1.712, lambda a, z: 0.015, M('rubber'), closed_top=False, smooth_=True)]
    for s in (1, -1):
        parts.append(cyl('hg_frame', 0.038, 0.030, (s * 0.043, -0.114, 1.703), M('rubber'), r2=0.034, seg=10, rot=(math.radians(90), 0, 0)))
        parts.append(cyl('hg_lens', 0.029, 0.006, (s * 0.043, -0.1305, 1.703), M('glass'), seg=10, rot=(math.radians(90), 0, 0)))
    parts.append(box('hg_bridge', (0.030, 0.024, 0.022), (0, -0.112, 1.705), M('rubber'), bevel=0.0))
    ob = join(parts, 'H_Goggles'); bake_xform(ob); smooth(ob, 60); return to_head(ob)

def build_bandana():
    hem = [(0, 1.724), (0.9, 1.716), (1.5, 1.690), (2.3, 1.666), (PI, 1.660)]
    cap = head_shell('hn_cap', 18, 6, 1.82, lambda a: interp(hem, dfront(a)), lambda a, z: 0.012 + 0.004 * sstep((z - 1.76) / 0.06), M('cloth'), top_lift=0.008,
                     mats=[M('cloth'), M('pattern')], matfn=lambda k, i: 1 if k == 4 else 0)
    knot = sphere('hn_knot', 0.024, (0, 0.128, 1.690), M('pattern'), seg=6, scale=(1, 0.8, 0.8))
    parts = [cap, knot]
    for s in (1, -1):
        parts.append(strap('hn_tail', [(s * 0.012, 0.134, 1.686), (s * 0.034, 0.158, 1.640), (s * 0.050, 0.168, 1.585)], 0.036, 0.008, M('cloth')))
    ob = join(parts, 'H_Bandana'); bake_xform(ob); smooth(ob, 60); return to_head(ob)

def build_shemagh():
    hem = [(0, 1.744), (0.7, 1.740), (1.0, 1.668), (1.4, 1.578), (2.2, 1.522), (PI, 1.500)]
    def gr(a, z): return 0.017 + 0.052 * sstep((1.635 - z) / 0.085)
    wrap = head_shell('hs_wrap', 16, 6, 1.82, lambda a: interp(hem, dfront(a)), gr, M('cloth'), top_lift=0.012,
                      extra=lambda a, z, p: Vector((_f(math.cos(a), 2.4) * 0.012 * sstep((1.63 - z) / 0.1), 0, 0)),
                      mats=[M('cloth'), M('pattern')], matfn=lambda k, i: 1 if ((k + i // 2) % 2 == 0) else 0, pw=1.0)
    solid(wrap, 0.008)
    neck = loft('hs_neck', [(1.486, 0, .012, .070, .072), (1.520, 0, .012, .084, .086), (1.560, 0, .010, .082, .086), (1.592, 0, .006, .064, .070)], M('cloth'), seg=12, n=2.2, caps=(False, False),
                mats=[M('cloth'), M('pattern')], matfn=lambda k, i: 1 if (i // 2 + k) % 2 == 0 else 0, rad=lambda k, a: 1.0 + 0.05 * math.sin(a * 5 + k))
    ob = join([wrap, neck], 'H_Shemagh'); bake_xform(ob); smooth(ob, 60)
    return weigh(ob, ['Head', 'Neck', 'Chest'], 0.03)

def build_ghutra():
    hem = [(0, 1.752), (0.5, 1.748), (0.9, 1.640), (1.25, 1.480), (1.8, 1.410), (2.5, 1.350), (PI, 1.330)]
    def gr(a, z): return 0.024 + 0.100 * sstep((1.72 - z) / 0.25)
    def ex(a, z, p):
        k = sstep((1.64 - z) / 0.18); return Vector((_f(math.cos(a), 2.2) * 0.075 * k, 0, 0))
    wrap = head_shell('hg_wrap', 16, 6, 1.82, lambda a: interp(hem, dfront(a)), gr, M('cloth'), top_lift=0.016, extra=ex, pw=1.0,
                      mats=[M('cloth')])
    # cloth folds on the lower drape
    me = wrap.data
    for v in me.vertices:
        a = math.atan2(v.co.y - 0.005, v.co.x); k = sstep((1.64 - v.co.z) / 0.2)
        r = Vector((v.co.x, v.co.y - 0.005, 0)); 
        if r.length > 1e-4: v.co += r.normalized() * (0.011 * k * math.sin(a * 7 + v.co.z * 14))
    solid(wrap, 0.008)
    parts = [wrap]
    for k, (zz, tilt) in enumerate(((1.768, 0.10), (1.789, 0.10))):
        R = 0.122; prof = [(R + 0.0095 * math.cos(t), 0.0095 * math.sin(t)) for t in [i * 2 * PI / 4 for i in range(5)]]
        ag = lathe('hg_agal%d' % k, prof, (0, 0.010, zz), M('agal'), seg=14, closed=False)
        ag.scale = (1.0, 1.16, 1.0); ag.rotation_euler = (tilt, 0, 0); parts.append(ag)
    ob = join(parts, 'H_Ghutra'); bake_xform(ob); smooth(ob, 60)
    return weigh(ob, ['Head', 'Neck', 'Chest'], 0.03)

def build_stubble():
    ztop = [(0, 1.650), (0.8, 1.670), (1.3, 1.686), (PI, 1.686)]; hem = [(0, 1.563), (0.5, 1.567), (1.2, 1.602), (1.7, 1.626), (PI, 1.626)]
    ob = head_shell('B_Stubble', 16, 7, lambda a: interp(ztop, dfront(a)), lambda a: interp(hem, dfront(a)), lambda a, z: 0.0045, M('hair'), closed_top=False,
                    mask=lambda a, z, k, i: dfront(a) < 1.85 and not (dfront(a) < 0.36 and 1.606 < z < 1.632))
    return to_head(ob)

def build_beard():
    ztop = [(0, 1.652), (0.8, 1.672), (1.3, 1.690), (1.7, 1.696), (PI, 1.696)]; hem = [(0, 1.536), (0.45, 1.540), (0.9, 1.566), (1.3, 1.588), (1.8, 1.618), (PI, 1.62)]
    def gr(a, z):
        d = dfront(a); return 0.014 + 0.010 * max(0.0, 1 - d / 1.3) + 0.026 * sstep((1.590 - z) / 0.040) * max(0.0, 1 - d / 1.4)
    def ex(a, z, p):
        d = dfront(a); k = sstep((1.60 - z) / 0.05) * max(0.0, 1 - d / 1.0); return Vector((0, -0.011 * k, 0.0))
    shell = head_shell('hbd_shell', 18, 8, lambda a: interp(ztop, dfront(a)), lambda a: interp(hem, dfront(a)), gr, M('hair'), closed_top=False, extra=ex, pw=0.9,
                       mask=lambda a, z, k, i: dfront(a) < 2.0 and not (dfront(a) < 0.40 and 1.608 < z < 1.636))
    parts = [shell]
    for s in (1, -1):
        parts.append(sphere('hbd_must', 0.026, (s * 0.023, -0.110, 1.642), M('hair'), seg=6, scale=(1.05, 0.55, 0.45), rot=(0, 0, math.radians(s * -14))))
    ob = join(parts, 'B_Beard'); bake_xform(ob); smooth(ob, 60); return to_head(ob)


# main ---------------------------------------------------------------------
def tris(ob):
    return sum(len(p.vertices) - 2 for p in ob.data.polygons)

rig = make_humanoid_rig(H)
BUILDERS = [('P_Body', build_body), ('P_Jacket', build_jacket), ('P_Pants', build_pants), ('P_Boots', build_boots), ('P_Vest', build_vest), ('P_Pack', build_pack),
            ('H_Hair_Short', build_hair_short), ('H_Hair_Long', build_hair_long), ('H_Hair_Curly', build_hair_curly), ('H_Cap', build_cap), ('H_Beanie', build_beanie),
            ('H_Helmet', build_helmet), ('H_Goggles', build_goggles), ('H_Shemagh', build_shemagh), ('H_Ghutra', build_ghutra), ('H_Bandana', build_bandana),
            ('B_Stubble', build_stubble), ('B_Beard', build_beard)]
for nm, fn in BUILDERS:
    if ONLY and nm not in ONLY.split(','): continue
    PARTS[nm] = fn()

# ============================================================================= AO bake (per part, with the occluders that are really there when the part is shown)
def bake_ao(target, occluders, ao_dist=0.22, rays=12, strength=0.62, gradient=0.10, seed=3):
    bvh = bvh_of_many(occluders); rnd = random.Random(seed)
    dirs = []
    for i in range(rays):
        u = (i + 0.5) / rays; phi = i * 2.399963; r = math.sqrt(u); dirs.append(Vector((r * math.cos(phi), r * math.sin(phi), math.sqrt(max(0, 1 - u)))))
    me = target.data
    if 'Col' in me.color_attributes: me.color_attributes.remove(me.color_attributes['Col'])
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = ca
    nm = Matrix.Identity(3); cache = {}
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi = me.loops[li].vertex_index; key = (vi, poly.index if not poly.use_smooth else -1)
            if key not in cache:
                wp = me.vertices[vi].co; n = (me.vertices[vi].normal if poly.use_smooth else poly.normal).normalized()
                t = n.cross(Vector((0, 0, 1)) if abs(n.z) < 0.9 else Vector((1, 0, 0))).normalized(); b = n.cross(t); hit = 0.0
                for d in dirs:
                    wd = (t * d.x + b * d.y + n * d.z).normalized(); h = bvh.ray_cast(wp + n * 0.010, wd, ao_dist)
                    if h[0] is not None: hit += 1 - h[3] / ao_dist * 0.6
                occ = hit / len(dirs); g = 1.0 - gradient * max(0.0, 1.0 - wp.z / 0.9); nz = 1.0 + (rnd.random() - 0.5) * 0.06
                cache[key] = max(0.0, min(1.0, (1.0 - strength * occ) * g * nz))
            f = cache[key]; ca.data[li].color = (f, f, f, 1.0)

def bvh_of_many(objs):
    bm = bmesh.new(); dg = bpy.context.evaluated_depsgraph_get()
    for o in objs:
        e = o.evaluated_get(dg); m = e.to_mesh(); m.transform(o.matrix_world); bm.from_mesh(m); e.to_mesh_clear()
    bmesh.ops.triangulate(bm, faces=bm.faces); b = BVHTree.FromBMesh(bm); bm.free(); return b

# ============================================================================= pose helpers + animation
def S_(t, k=1.0, ph=0.0): return math.sin((t * k + ph) * 2 * PI)
def C_(t, k=1.0, ph=0.0): return math.cos((t * k + ph) * 2 * PI)

def apply_pose(pose):
    for pb in rig.pose.bones:
        r = pose.get(pb.name, (0, 0, 0)); pb.rotation_euler = [math.radians(a) for a in r]
        if pb.name == 'Hips':
            w = pose.get('Hips_loc', (0, 0, 0)); pb.location = (w[0], w[2], -w[1])     # world (x, y, z) -> hips bone local (x, up, back-to-front)
    bpy.context.view_layer.update()

def min_z(objs):
    dg = bpy.context.evaluated_depsgraph_get(); m = 1e9
    for ob in objs:
        ev = ob.evaluated_get(dg); me = ev.to_mesh(); m = min(m, min(v.co.z for v in me.vertices)); ev.to_mesh_clear()
    return m

def add_clip(name, frames, fn):
    """Own version of gw_char.add_anim: keys at frames 0..frames (frames+1 samples, so loops get a closing key == first key and the exported clip lasts exactly frames/24 s,
    and the first key sits at t=0 -- kit add_anim starts at frame 1 which the glTF exporter turns into a +1/24 s offset / 1-frame hitch per loop)."""
    act = bpy.data.actions.new(name); act.use_fake_user = True
    if rig.animation_data is None: rig.animation_data_create()
    rig.animation_data.action = act
    for i in range(frames + 1):
        pose = fn(i / frames)
        for pb in rig.pose.bones:
            r = pose.get(pb.name, (0, 0, 0)); pb.rotation_euler = [math.radians(a) for a in r]; pb.keyframe_insert('rotation_euler', frame=i)
            if pb.name == 'Hips':
                pb.location = pose.get('Hips_loc', (0, 0, 0)); pb.keyframe_insert('location', frame=i)
    act.frame_range = (0, frames)
    tr = rig.animation_data.nla_tracks.new(); tr.name = name; st = tr.strips.new(name, 0, act); st.name = name
    rig.animation_data.action = None
    for pb in rig.pose.bones: pb.rotation_euler = (0, 0, 0); pb.location = (0, 0, 0)
    return act

def keyed(keys):
    """keys: [(t, pose[, ease])]  ease of the segment ENDING at this key: 'cos' (default) | 'in' | 'out' | 'lin'"""
    names = set()
    for k in keys: names |= set(k[1])
    def comp(pose, n):
        v = pose.get(n, (0, 0, 0)); return v if len(v) == 3 else v
    def f(t):
        t = max(keys[0][0], min(keys[-1][0], t))
        for i in range(len(keys) - 1):
            a, b = keys[i], keys[i + 1]
            if a[0] <= t <= b[0]:
                u = 0.0 if b[0] == a[0] else (t - a[0]) / (b[0] - a[0]); e = b[2] if len(b) > 2 else 'cos'
                if e == 'cos': u = 0.5 - 0.5 * math.cos(PI * u)
                elif e == 'in': u = u * u
                elif e == 'out': u = 1 - (1 - u) ** 2
                out = {}
                for n in names:
                    va, vb = comp(a[1], n), comp(b[1], n); out[n] = tuple(va[j] + (vb[j] - va[j]) * u for j in range(3))
                return out
        return {n: comp(keys[-1][1], n) for n in names}
    return f

def planted(fn, frames, loop, ground, extra_up=None):
    """Pre-evaluate the mesh so the lowest vertex of `ground` sits on z=0 in every frame (hips height solved per frame)."""
    n = frames if loop else frames + 1; zs = []
    for i in range(n):
        t = i / frames; p = fn(t); apply_pose(p); zs.append(-min_z(ground))
    def g(t):
        i = int(round(t * frames)) % n if loop else min(n - 1, int(round(t * frames)))
        p = dict(fn(t)); h = p.get('Hips_loc', (0, 0, 0)); up = extra_up(t) if extra_up else 0.0
        p['Hips_loc'] = (h[0], h[1], h[2] + zs[i] + up); return p
    return g

# ---- clip definitions (angles in degrees; arms/legs: X- = forward; see header)
def idle(t):
    b = S_(t); b2 = S_(t, 2)
    return {'Chest': (1.8 * b, 0, 0.8 * S_(t, 1, .25)), 'Spine': (0.8 * b, 0, -0.6 * S_(t, 1, .25)), 'Head': (-1.6 * b + 0.8 * S_(t, 1, .15), 2.0 * S_(t, 1, .4), 0),
            'UpperArm_L': (3 + 1.2 * b, 0, -4 - 0.8 * b), 'UpperArm_R': (3 + 1.2 * b, 0, 4 + 0.8 * b), 'LowerArm_L': (-10 - 2 * b, 0, 0), 'LowerArm_R': (-10 - 2 * b, 0, 0),
            'Hand_L': (0, 0, 0), 'Hips': (0, 0, 0.6 * S_(t, 1, .25)), 'Hips_loc': (0.008 * S_(t, 1, .25), 0, 0)}

def walk(t):
    P_ = {}
    for sn in 'LR':
        p = t if sn == 'L' else t + 0.5; f = S_(p); c = C_(p)
        P_['UpperLeg_' + sn] = (-27 * f, 0, 0)
        P_['LowerLeg_' + sn] = (6 + 46 * max(0, c) ** 1.4, 0, 0)
        P_['Foot_' + sn] = (-9 * f + 8 * max(0, -c) * max(0, -f), 0, 0)
        P_['UpperArm_' + sn] = (25 * f, 0, (-4 if sn == 'L' else 4))
        P_['LowerArm_' + sn] = (-(14 + 20 * max(0, -f)), 0, 0)
    fL = S_(t)
    P_['Hips'] = (1, -6 * fL, 2.5 * C_(t)); P_['Spine'] = (2, 4 * fL, -1.5 * C_(t)); P_['Chest'] = (2, 4 * fL, 0); P_['Head'] = (-3, -3 * fL, 0)
    P_['Hips_loc'] = (-0.016 * C_(t), 0, 0)
    return P_

def run(t):
    P_ = {}
    for sn in 'LR':
        p = t if sn == 'L' else t + 0.5; f = S_(p); c = C_(p)
        P_['UpperLeg_' + sn] = (-50 * f - 7, 0, 0)
        P_['LowerLeg_' + sn] = (14 + 88 * max(0, c) ** 1.2, 0, 0)
        P_['Foot_' + sn] = (-12 * f + 8, 0, 0)
        P_['UpperArm_' + sn] = (46 * f - 6, 0, (-6 if sn == 'L' else 6))
        P_['LowerArm_' + sn] = (-(84 + 10 * (-f)), 0, 0)
    fL = S_(t)
    P_['Hips'] = (6, -8 * fL, 3 * C_(t)); P_['Spine'] = (5, 6 * fL, -2 * C_(t)); P_['Chest'] = (5, 6 * fL, 0); P_['Head'] = (-13, -4 * fL, 0)
    P_['Hips_loc'] = (-0.02 * C_(t), 0, 0)
    return P_

READY = {'Spine': (3, 0, 0), 'Chest': (2, 0, 0), 'UpperArm_R': (-24, 0, 4), 'LowerArm_R': (-42, 0, 0), 'UpperArm_L': (-16, 0, -4), 'LowerArm_L': (-26, 0, 0), 'Head': (-3, 0, 0)}
def swing_keys():
    wind = {'Hips': (-1, -10, 0), 'Spine': (-5, -9, 0), 'Chest': (-9, -16, 0), 'Head': (-3, 10, 0), 'UpperArm_R': (-166, 0, -6), 'LowerArm_R': (-80, 0, 0),
            'UpperArm_L': (-70, 0, -10), 'LowerArm_L': (-70, 0, 0), 'UpperLeg_R': (10, 0, 0), 'LowerLeg_R': (16, 0, 0), 'UpperLeg_L': (-8, 0, 0), 'LowerLeg_L': (10, 0, 0)}
    hit = {'Hips': (3, 10, 0), 'Spine': (11, 8, 0), 'Chest': (15, 12, 0), 'Head': (-8, -8, 0), 'UpperArm_R': (-64, 0, 0), 'LowerArm_R': (-16, 0, 0),
           'UpperArm_L': (-22, 0, -16), 'LowerArm_L': (-34, 0, 0), 'UpperLeg_L': (-26, 0, 0), 'LowerLeg_L': (22, 0, 0), 'UpperLeg_R': (16, 0, 0), 'LowerLeg_R': (10, 0, 0), 'Foot_R': (-6, 0, 0)}
    follow = {'Hips': (3, 9, 0), 'Spine': (13, 8, 0), 'Chest': (18, 10, 0), 'Head': (-10, -6, 0), 'UpperArm_R': (-46, 0, 0), 'LowerArm_R': (-26, 0, 0),
              'UpperArm_L': (-18, 0, -16), 'LowerArm_L': (-36, 0, 0), 'UpperLeg_L': (-26, 0, 0), 'LowerLeg_L': (20, 0, 0), 'UpperLeg_R': (16, 0, 0), 'LowerLeg_R': (10, 0, 0)}
    end = {'Spine': (4, 0, 0), 'Chest': (3, 0, 0), 'UpperArm_R': (-18, 0, 4), 'LowerArm_R': (-34, 0, 0), 'UpperArm_L': (-10, 0, -4), 'LowerArm_L': (-20, 0, 0), 'Head': (-3, 0, 0)}
    return [(0.0, READY), (0.30, wind, 'cos'), (0.50, hit, 'in'), (0.66, follow, 'out'), (1.0, end, 'cos')]

def gather_keys():
    top = {'Spine': (5, 0, 0), 'Chest': (3, 0, 0), 'Head': (-4, 0, 0), 'Hips': (2, 0, 0), 'UpperArm_R': (-150, 0, -6), 'LowerArm_R': (-86, 0, 0), 'UpperArm_L': (-96, 0, -8), 'LowerArm_L': (-80, 0, 0),
           'UpperLeg_L': (-12, 0, 0), 'LowerLeg_L': (14, 0, 0), 'UpperLeg_R': (8, 0, 0), 'LowerLeg_R': (14, 0, 0)}
    hit = {'Spine': (20, 0, 0), 'Chest': (20, 0, 0), 'Head': (-16, 0, 0), 'Hips': (6, 0, 0), 'UpperArm_R': (-58, 0, 0), 'LowerArm_R': (-14, 0, 0), 'UpperArm_L': (-48, 0, -10), 'LowerArm_L': (-34, 0, 0),
           'UpperLeg_L': (-30, 0, 0), 'LowerLeg_L': (40, 0, 0), 'UpperLeg_R': (18, 0, 0), 'LowerLeg_R': (30, 0, 0), 'Foot_R': (-8, 0, 0)}
    settle = dict(hit); settle.update({'UpperArm_R': (-64, 0, 0), 'LowerArm_R': (-20, 0, 0), 'Chest': (18, 0, 0)})
    mid = {'Spine': (12, 0, 0), 'Chest': (10, 0, 0), 'Head': (-8, 0, 0), 'Hips': (4, 0, 0), 'UpperArm_R': (-100, 0, -4), 'LowerArm_R': (-80, 0, 0), 'UpperArm_L': (-70, 0, -8), 'LowerArm_L': (-76, 0, 0),
           'UpperLeg_L': (-20, 0, 0), 'LowerLeg_L': (24, 0, 0), 'UpperLeg_R': (12, 0, 0), 'LowerLeg_R': (20, 0, 0)}
    return [(0.0, mid), (0.34, top, 'cos'), (0.50, hit, 'in'), (0.60, settle, 'out'), (1.0, mid, 'cos')]

SHOOT_L = {'UpperArm_L': (-85, 10, 0), 'LowerArm_L': (-4, 0, 0)}      # from build_player.py --solve (left fist just inside/below the right fist)
def shoot_keys():
    aim = {'Hips': (0, 0, 0), 'Spine': (3, 0, 0), 'Chest': (2, 0, 0), 'Head': (-5, 0, 0), 'UpperArm_R': (-88, -8, 0), 'LowerArm_R': (-3, 0, 0), 'Hand_R': (0, 0, 0)}
    aim.update(SHOOT_L); aim.update({'UpperLeg_L': (-6, 0, 0), 'LowerLeg_L': (8, 0, 0), 'UpperLeg_R': (6, 0, 0), 'LowerLeg_R': (6, 0, 0)})
    rec = dict(aim); rec.update({'UpperArm_R': (-79, -8, 0), 'LowerArm_R': (-9, 0, 0), 'Chest': (-2, 0, 0), 'Spine': (1, 0, 0), 'Head': (-2, 0, 0), 'Hips_loc': (0, 0.025, 0)})
    return [(0.0, aim), (0.17, rec, 'out'), (1.0, aim, 'cos')]

def hurt_keys():
    z = {}
    hit = {'Hips': (0, 6, 0), 'Spine': (-6, -4, 0), 'Chest': (-12, -8, 0), 'Head': (-14, 12, 0), 'UpperArm_L': (12, 0, -22), 'UpperArm_R': (12, 0, 22), 'LowerArm_L': (-24, 0, 0), 'LowerArm_R': (-24, 0, 0),
           'UpperLeg_L': (-10, 0, 0), 'LowerLeg_L': (20, 0, 0), 'UpperLeg_R': (6, 0, 0), 'LowerLeg_R': (16, 0, 0), 'Hips_loc': (0, 0.05, 0)}
    rec = {'Hips': (3, 2, 0), 'Spine': (6, 0, 0), 'Chest': (8, 0, 0), 'Head': (4, -4, 0), 'UpperArm_L': (-6, 0, -8), 'UpperArm_R': (-6, 0, 8), 'LowerArm_L': (-16, 0, 0), 'LowerArm_R': (-16, 0, 0),
           'UpperLeg_L': (-6, 0, 0), 'LowerLeg_L': (10, 0, 0), 'UpperLeg_R': (4, 0, 0), 'LowerLeg_R': (8, 0, 0), 'Hips_loc': (0, 0.012, 0)}
    return [(0.0, z), (0.26, hit, 'out'), (0.62, rec, 'cos'), (1.0, z, 'cos')]

def death_keys():
    n = {}
    hit = {'Hips': (-3, 8, 0), 'Spine': (-8, 0, 0), 'Chest': (-14, 0, 0), 'Head': (-16, 10, 0), 'UpperArm_L': (14, 0, -24), 'UpperArm_R': (14, 0, 24), 'LowerArm_L': (-20, 0, 0), 'LowerArm_R': (-20, 0, 0),
           'UpperLeg_L': (-8, 0, 0), 'LowerLeg_L': (16, 0, 0), 'UpperLeg_R': (8, 0, 0), 'LowerLeg_R': (12, 0, 0), 'Hips_loc': (0, 0.06, 0)}
    kneel = {'Hips': (14, 0, 0), 'Spine': (14, 0, 0), 'Chest': (16, 0, 0), 'Head': (8, 0, 0), 'UpperArm_L': (-14, 0, -12), 'UpperArm_R': (-14, 0, 12), 'LowerArm_L': (-24, 0, 0), 'LowerArm_R': (-24, 0, 0),
             'UpperLeg_L': (-62, 0, 4), 'LowerLeg_L': (108, 0, 0), 'UpperLeg_R': (-50, 0, -4), 'LowerLeg_R': (112, 0, 0), 'Foot_L': (30, 0, 0), 'Foot_R': (30, 0, 0)}
    tip = {'Hips': (58, 0, 0), 'Spine': (12, 0, 0), 'Chest': (10, 0, 0), 'Head': (-6, 20, 0), 'UpperArm_L': (-100, 0, -30), 'UpperArm_R': (-100, 0, 30), 'LowerArm_L': (-34, 0, 0), 'LowerArm_R': (-34, 0, 0),
           'UpperLeg_L': (-14, 0, 2), 'LowerLeg_L': (46, 0, 0), 'UpperLeg_R': (-8, 0, -2), 'LowerLeg_R': (52, 0, 0), 'Foot_L': (24, 0, 0), 'Foot_R': (24, 0, 0)}
    land = {'Hips': (86, 0, 0), 'Spine': (4, 0, 0), 'Chest': (3, 0, 0), 'Head': (-12, 30, 0), 'UpperArm_L': (-150, 0, 34), 'UpperArm_R': (-145, 0, -34), 'LowerArm_L': (-16, 0, 0), 'LowerArm_R': (-22, 0, 0),
            'UpperLeg_L': (4, 0, -8), 'LowerLeg_L': (8, 0, 0), 'UpperLeg_R': (6, 0, 9), 'LowerLeg_R': (4, 0, 0), 'Foot_L': (24, 0, 0), 'Foot_R': (20, 0, 0)}
    bounce = dict(land); bounce.update({'Hips': (80, 0, 0), 'Head': (-8, 24, 0)})
    rest = dict(land); rest.update({'Hips': (90, 0, 0), 'Head': (-14, 52, 0), 'UpperArm_L': (-158, 0, 38), 'UpperArm_R': (-132, 0, -30), 'LowerArm_L': (-12, 0, 0), 'LowerArm_R': (-34, 0, 0)})
    return [(0.0, n), (0.14, hit, 'out'), (0.38, kneel, 'cos'), (0.62, tip, 'in'), (0.78, land, 'in'), (0.88, bounce, 'out'), (1.0, rest, 'cos')]

# ============================================================================= assemble
PARTS_DEFAULT = {'P_Body': 1, 'P_Jacket': 1, 'P_Pants': 1, 'P_Boots': 1, 'P_Vest': 0, 'P_Pack': 0, 'H_Hair_Short': 1}
GROUPS = {'hair': ['H_Hair_Short', 'H_Hair_Long', 'H_Hair_Curly'], 'headgear': ['H_Cap', 'H_Beanie', 'H_Helmet', 'H_Shemagh', 'H_Ghutra', 'H_Bandana'], 'eyewear': ['H_Goggles'],
          'beard': ['B_Stubble', 'B_Beard'], 'layers': ['P_Jacket', 'P_Pants', 'P_Boots', 'P_Vest', 'P_Pack']}
CLIPS = [('Idle', 48, True), ('Walk', 24, True), ('Run', 16, True), ('Swing', 18, False), ('Gather', 28, True), ('Shoot', 6, False), ('Hurt', 10, False), ('Death', 30, False)]

def bind_all():
    for nm, m in PARTS.items():
        m.name = m.data.name = nm
        m.parent = rig; m.matrix_parent_inverse = rig.matrix_world.inverted()
        for md in list(m.modifiers):
            if md.type == 'ARMATURE': md.object = rig
        if not any(md.type == 'ARMATURE' for md in m.modifiers):
            md = m.modifiers.new('Armature', 'ARMATURE'); md.object = rig
    bpy.context.view_layer.update()

def bake_all():
    core = [PARTS[n] for n in ('P_Body', 'P_Jacket', 'P_Pants', 'P_Boots') if n in PARTS]
    for nm, m in PARTS.items():
        if nm in ('P_Body', 'P_Jacket', 'P_Pants', 'P_Boots'): occ = core
        elif nm == 'P_Vest': occ = core + [m]
        elif nm == 'P_Pack': occ = core + [m]
        else: occ = [PARTS['P_Body'], m] if 'P_Body' in PARTS else [m]
        bake_ao(m, occ, ao_dist=0.20 if nm.startswith(('H_', 'B_')) else 0.24)

def solve_shoot():
    """Grid-search the left arm so the left fist sits just ahead of / below the right fist (two-handed aim). Prints the angles."""
    base = dict(shoot_keys()[0][1]); best = (9, None)
    apply_pose(base); R = rig.pose.bones['Hand_R']; Rc = (R.head + (R.tail - R.head) * 0.55)
    print('Hand_R head', tuple(round(c, 3) for c in R.head), 'fist', tuple(round(c, 3) for c in Rc))
    target = Rc + Vector((0.075, -0.015, -0.045))
    for ux in range(-120, -40, 5):
        for uy in range(-5, 51, 5):
            for lx in range(-90, 6, 5):
                p = dict(base); p['UpperArm_L'] = (ux, uy, 0); p['LowerArm_L'] = (lx, 0, 0); apply_pose(p)
                Lb = rig.pose.bones['Hand_L']; c = Lb.head + (Lb.tail - Lb.head) * 0.55; d = (c - target).length
                if d < best[0]: best = (d, (ux, uy, lx), tuple(round(v, 3) for v in c))
    print('SOLVE left arm', best); return best

def make_json(tri):
    parts = {}
    for nm, m in PARTS.items():
        roles = []
        for sl in m.material_slots:
            if sl.material and sl.material.name not in roles: roles.append(sl.material.name)
        grp = next((g for g, lst in GROUPS.items() if nm in lst), 'body')
        parts[nm] = {'default': bool(PARTS_DEFAULT.get(nm, 0)), 'roles': roles, 'group': grp, 'tris': tri[nm]}
    default_tris = sum(tri[n] for n in PARTS_DEFAULT if PARTS_DEFAULT[n] and n in tri)
    return {'height': H, 'file': 'hero.glb', 'rig': 'Rig', 'bones': BONES, 'parts': parts, 'groups': GROUPS,
            'clips': [c[0] for c in CLIPS], 'clipInfo': {n: {'frames': f, 'fps': 24, 'loop': l} for n, f, l in CLIPS},
            'attach': {'weapon_bone': 'Hand_R', 'grip_offset_along_bone_m': 0.08, 'grip_rest_pos_blender': [-0.285, 0.0, 0.80],
                       'note': 'Grip point = fist centre = Hand_R bone head + 0.08 m along the bone (toward the fingertips; bone points DOWN in rest pose, wrist at z=0.88, fist centre z=0.80). '
                       'The fist is a closed hammer grip: finger rolls line up along world Y at rest, so a handle through the fist runs along Y (weapon forward = -Y at rest, up = +Z). '
                       'Hand_R rotates with the forearm: in Shoot the arm points forward (-Y) and the hole axis is vertical (pistol grip, barrel along the forearm = bone +Y direction); Hand_L supports just inside/below it.'},
            'defaultTris': default_tris, 'totalTris': sum(tri.values()),
            'notes': 'Multi-material parts export as a Group node named like the part with child meshes P_x_0, P_x_1... toggle the NODE by name. Materials are roles: skin hair jacket pants boots vest pack cloth (+eye mouth sole metal strap pattern agal helmet glass rubber fixed colours). Vertex colour = white*AO.'}

bind_all()
if '--solve' in ARGS:
    solve_shoot(); sys.exit(0)

if __name__ == '__main__' and '--headdebug' in ARGS:
    bm = bmesh.new(); bm.from_mesh(PARTS['P_Body'].data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().z < 1.50], context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(PARTS['P_Body'].data); bm.free()
    keep = [n for n in PARTS if n.startswith(('H_', 'B_')) or n == 'P_Body']
    export_character(OUT.replace('.glb', '_head.glb'), rig, [PARTS[n] for n in keep]); sys.exit(0)

if __name__ == '__main__':
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    ground = [PARTS[n] for n in ('P_Body', 'P_Jacket', 'P_Pants', 'P_Boots') if n in PARTS]
    if not NOANIM:
        CLIPFN = {
            'Idle': planted(idle, 48, True, ground),
            'Walk': planted(walk, 24, True, ground),
            'Run': planted(run, 16, True, ground, extra_up=lambda t: 0.035 * S_(t) ** 2),
            'Swing': planted(keyed(swing_keys()), 18, False, ground),
            'Gather': planted(keyed(gather_keys()), 28, True, ground),
            'Shoot': planted(keyed(shoot_keys()), 6, False, ground),
            'Hurt': planted(keyed(hurt_keys()), 10, False, ground),
            'Death': planted(keyed(death_keys()), 30, False, ground)}
        apply_pose({})
        def conv(fn):
            def g(t):
                p = dict(fn(t)); w = p.get('Hips_loc', (0, 0, 0)); p['Hips_loc'] = (w[0], w[2], -w[1]); return p     # kit add_anim wants BONE-LOCAL axes
            return g
        for nm, fr, lp in CLIPS:
            add_clip(nm, fr, conv(CLIPFN[nm]))
    for nm, m in PARTS.items():
        bad = sum(1 for v in m.data.vertices if sum(g.weight for g in v.groups) < 0.5); mx = max(len(v.groups) for v in m.data.vertices)
        if bad or mx > 4: print('WARNING weights', nm, 'unweighted verts', bad, 'max influences', mx)
        zmin = min(v.co.z for v in m.data.vertices)
        if zmin < -0.01: print('WARNING', nm, 'below ground', zmin)
    bake_all()
    export_character(OUT, rig, list(PARTS.values()))
    tri = {k: tris(v) for k, v in PARTS.items()}
    js = make_json(tri); jp = os.path.splitext(OUT)[0] + '.json'; json.dump(js, open(jp, 'w'), indent=1)
    print('done %.1fs' % (time.time() - T0), 'default tris', js['defaultTris'], 'total', js['totalTris'], tri)
