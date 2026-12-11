"""
Gravewave 3D - WEAPONS & TOOLS  (re-runnable)   /home/claude/bpyenv/bin/python build_weapons.py [name1,name2,...]
 * no args  -> builds everything and writes /home/claude/the-ii-zombie-game/3d/models/weapons.glb + weapons.json
 * with args -> builds only those functions (e.g. "stick,axe_iron") into /tmp/weapons/prev.glb (fast preview)
Contract: root `W_<Name>`, origin = right-hand GRIP, business end along Blender -Y, up = +Z.
In this file  pt(x, f, z)  means  x = right, f = FORWARD distance (towards -Y), z = up.
Axes / hammers: shaft along f, cutting edge / striking face points DOWN (-Z) = direction of an overhead swing.
"""
import sys, os, math, json, random, struct
V2 = '/home/claude/the-ii-zombie-game/tools/blender3d/v2'
sys.path.insert(0, V2)
from gw_kit import *
from gw_kit import _from_bm, _bevel
import bpy, bmesh
from mathutils import Vector, Matrix

OUT_GLB = '/home/claude/the-ii-zombie-game/3d/models/weapons.glb'
PREV_GLB = '/tmp/weapons/prev.glb'

# ----------------------------------------------------------------------------- materials (named by ROLE; vertex colours carry the look)
MD = dict(
    wood=P('wood'), wood_d=P('wood_d'), wood_l=P('wood_l'), wood_pale='#d2b484', bark=P('bark'), bark_d=P('bark_d'), bark_l=P('bark_l'),
    char='#3a2d24', stone=P('stone'), stone_d=P('stone_d'), stone_l=P('stone_l'),
    steel=P('steel'), steel_d='#5f666c', steel_l='#b7bec4', iron='#4a4f55', rust=P('rust'), rust_d=P('rust_d'),
    cord=P('cloth'), cord_d=P('cloth_d'), leather='#6a4630', leather_d='#472f20', leather_l='#8f6741',
    red=P('red'), red_d=P('red_d'), yellow=P('yellow'), orange=P('orange'), black=P('black'), white=P('white'), blue=P('blue'), blue_d=P('blue_d'),
    green=P('green'), brass='#b68e3e', brass_d='#7f6128',
    gun='#464d53', gun_d='#2a2d31', gun_l='#78818a', polymer='#2e3134', glass=P('glass'), glass_d='#6f98aa',
    tin='#aab0b4', blank='#2d4034', bone='#e0d6bd', ember_wood='#4a3a2e', paper='#d8c9a4', plasticb='#a9d2e0', copper='#b8683a', fabric='#dcd3bf', fabric_d='#b9ad92',
)
GLOWD = dict(glow_flame=('#ff8a2a', 1.0), glow_flame_core=('#ffd866', 1.0), glow_ember=('#ff5a14', 1.0), glow_lamp=('#ffd27a', 1.0))
def M(k):
    if k in GLOWD:
        c, s = GLOWD[k]; return mat(k, c, rough=0.4, emit=c, estr=s)
    return mat(k, MD[k], rough=0.55 if k.startswith(('steel', 'gun', 'iron', 'tin', 'brass', 'glass')) else 0.85)

# ----------------------------------------------------------------------------- model bookkeeping
MODELS = []; CUR = None; REG = {}
def begin(name, tags, **meta):
    global CUR
    CUR = Model(name, tags=tags, **meta); MODELS.append(CUR); return CUR
def _a(ob):
    CUR.add(ob); return ob
def pt(x, f, z): return (x, -f, z)
def lerpk(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b: return va + (vb - va) * ((t - a) / (b - a) if b > a else 0)
    return keys[-1][1]
def lp(a, b, t): return a + (b - a) * t

def basis_euler(d, up=(0, 0, 1)):
    """Euler that maps local +Z -> d, local +Y -> as close to `up` as possible (local X = lateral)."""
    z = Vector(d).normalized(); u = Vector(up).normalized()
    if abs(z.dot(u)) > 0.97: u = Vector((1, 0, 0)) if abs(z.x) < 0.9 else Vector((0, 1, 0))
    y = (u - z * u.dot(z)).normalized(); x = y.cross(z)
    return Matrix(((x.x, y.x, z.x), (x.y, y.y, z.y), (x.z, y.z, z.z))).to_euler()

# ----------------------------------------------------------------------------- part builders (all auto-parented to CUR)
def rod(p0, p1, r0, r1=None, mat='wood', seg=10, up=(0, 0, 1), cap=True, sm=True, name='rod'):
    p0 = Vector(p0); p1 = Vector(p1); d = p1 - p0
    ob = cyl(name, r0, d.length, tuple((p0 + p1) / 2), M(mat), r2=(r0 if r1 is None else r1), seg=seg, rot=basis_euler(d, up), cap=cap, smooth=False)
    if sm: smooth(ob, 40)
    return _a(ob)

def bx(size, loc, mat, rot=(0, 0, 0), bevel=0.004, seg=1, taper=None, name='bx'):
    return _a(box(name, size, loc, M(mat), rot=rot, bevel=min(bevel, min(size) * 0.4), taper=taper, segs=seg))

def bar(p0, p1, w, h, mat, bevel=0.004, up=(0, 0, 1), taper=None, name='bar'):
    """Bevelled box from p0 to p1; w = lateral width, h = height along `up`. taper scales the p1 end."""
    p0 = Vector(p0); p1 = Vector(p1); d = p1 - p0
    return _a(box(name, (w, h, d.length), tuple((p0 + p1) / 2), M(mat), rot=basis_euler(d, up), bevel=min(bevel, min(w, h) * 0.4), taper=taper, segs=1))

def ball(p, r, mat, scale=(1, 1, 1), seg=8, rot=(0, 0, 0), name='ball'):
    return _a(sphere(name, r, p, M(mat), seg=seg, scale=scale, rot=rot))

def lump(p, r, mat, noise=0.2, seed=0, scale=(1, 1, 1), sub=1, flat=False, name='lump', rot=(0, 0, 0)):
    ob = blob(name, r, p, M(mat), subdiv=sub, noise=noise, seed=seed, scale=scale, smooth=not flat, rot=rot)
    return _a(ob)

def tubep(pts, radii, mat, seg=8, cap=True, sm=True, name='tube'):
    ob = tube(name, pts, radii, M(mat), seg=seg, smooth=False, cap=cap)
    if sm: smooth(ob, 40)
    return _a(ob)

def lat(profile, p0, p1, mat, seg=10, sm=True, closed=True, mats=None, up=(0, 0, 1), name='lat'):
    """Lathe about axis p0->p1.  profile = [(distance_along_axis_from_p0, radius), ...]"""
    p0 = Vector(p0); p1 = Vector(p1)
    ob = lathe(name, [(r, z) for z, r in profile], tuple(p0), M(mat), seg=seg, smooth=False, rot=basis_euler(p1 - p0, up), closed=closed)
    if mats:
        for k in mats: ob.data.materials.append(M(k))
    if sm: smooth(ob, 40)
    return _a(ob)

def ribbed(p0, p1, r, n, mats=('cord', 'cord_d'), bump=0.14, seg=9, name='wrap', up=(0, 0, 1)):
    """Cord / tape wrapped grip: corrugated cylinder with two alternating tones. Cheap look of n wraps."""
    L = (Vector(p1) - Vector(p0)).length; lo = r * (1 - bump * 0.45); hi = r * (1 + bump); prof = [(0, lo)]
    for i in range(n):
        z0 = L * i / n; prof += [(z0 + L / n * 0.3, hi), (z0 + L / n * 0.8, lo)]
    prof.append((L, lo))
    ob = lathe(name, [(rr, z) for z, rr in prof], tuple(p0), M(mats[0]), seg=seg, smooth=False, rot=basis_euler(Vector(p1) - Vector(p0), up), closed=True)
    ob.data.materials.append(M(mats[1]))
    nring = len(prof)
    for p in ob.data.polygons:
        k = p.index // seg
        p.material_index = (k % 2) if k < nring - 1 else 0
    smooth(ob, 50)
    return _a(ob)

def loft(rings, mats, fmat=None, cap=(True, True), sm=False, name='loft', cap_mat=0, rmat=None):
    """Skin through rings (list of lists of 3D points, equal counts). fmat[k] = material index of the strip between vertex k and k+1."""
    bm = bmesh.new(); R = [[bm.verts.new(p) for p in ring] for ring in rings]; n = len(R[0])
    for i in range(len(R) - 1):
        for k in range(n):
            try:
                f = bm.faces.new((R[i][k], R[i][(k + 1) % n], R[i + 1][(k + 1) % n], R[i + 1][k])); f.material_index = (rmat[i] if rmat else (fmat[k] if fmat else 0))
            except ValueError: pass
    for c, ring in zip(cap, (R[0], R[-1][::-1])):
        if c:
            try: bm.faces.new(ring).material_index = cap_mat
            except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = _from_bm(name, bm, M(mats[0]), smooth=False)
    for k in mats[1:]: ob.data.materials.append(M(k))
    if sm: smooth(ob, 40)
    return _a(ob)

def slab(pts, thick, mat, plane='FZ', c=0.0, bevel=0.003, name='slab', mats=None, sm=False):
    """Extrude a flat outline. plane 'FZ': pts=(f,z), thickness along x about x=c.  'XF': pts=(x,f), thickness along z about z=c.  'XZ': pts=(x,z), thickness along f about f=c."""
    def P3(a, b, s):
        if plane == 'FZ': return Vector((c + s, -a, b))
        if plane == 'XF': return Vector((a, -b, c + s))
        return Vector((a, -(c + s), b))
    bm = bmesh.new(); h = thick / 2; n = len(pts)
    A = [bm.verts.new(P3(a, b, -h)) for a, b in pts]; B = [bm.verts.new(P3(a, b, h)) for a, b in pts]
    bm.faces.new(A); bm.faces.new(B[::-1])
    for i in range(n): bm.faces.new((A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel > 0: _bevel(bm, min(bevel, thick * 0.38), 1)
    ob = _from_bm(name, bm, M(mat), smooth=False)
    if mats:
        for k in mats: ob.data.materials.append(M(k))
    if sm: smooth(ob, 40)
    return _a(ob)

def blade(f0, f1, n, zs, ze, ts, mats=('steel', 'steel_l', 'steel_d'), bel=0.45, x=0.0, name='blade', tipw=0.004):
    """Edge-down bladed loft along f. zs(t)/ze(t)= spine / edge height, ts(t)= half thickness at the spine, t in 0..1. 5-vertex section:
    spine-left, spine-right, flank-right, EDGE, flank-left. mats = (flat, bevel-highlight, spine)."""
    rings = []
    for i in range(n + 1):
        t = i / n; f = lp(f0, f1, t); a = zs(t); e = ze(t); th = max(ts(t), 0.0025); b = a - (a - e) * bel
        rings.append([pt(x - th, f, a), pt(x + th, f, a), pt(x + th, f, b), pt(x, f, e), pt(x - th, f, b)])
    return loft(rings, [mats[0], mats[1], mats[2]], fmat=[2, 0, 1, 1, 0], name=name)

def lens(f0, f1, n, wfn, tfn, mats=('stone', 'stone_l'), x=0.0, z=0.0, name='lens', flat=True):
    """Leaf-shaped point (spear / arrow head): hexagonal lens sections, width along X (flat) or Z. wfn/tfn = half width / half thickness at t."""
    rings = []
    for i in range(n + 1):
        t = i / n; f = lp(f0, f1, t); w = max(wfn(t), 0.002); th = max(tfn(t), 0.0015)
        if flat: rg = [(-w, 0), (-w * 0.5, th), (w * 0.5, th), (w, 0), (w * 0.5, -th), (-w * 0.5, -th)]
        else: rg = [(0, -w), (th, -w * 0.5), (th, w * 0.5), (0, w), (-th, w * 0.5), (-th, -w * 0.5)]
        rings.append([pt(x + a, f, z + b) for a, b in rg])
    return loft(rings, list(mats), fmat=[1, 0, 0, 1, 0, 0], name=name)

def grain(p0, p1, r0, r1, n=3, mat='wood_d', seed=0, tw=0.0035, up=(0, 0, 1)):
    """Thin dark streaks along a (tapered) round shaft = wood grain colour bands."""
    rnd = random.Random(seed); p0 = Vector(p0); p1 = Vector(p1); d = (p1 - p0); L = d.length; z = d.normalized()
    e = basis_euler(d, up).to_matrix(); ux = Vector(e.col[0]); uy = Vector(e.col[1])
    for i in range(n):
        a = rnd.random() * 6.283; t0 = rnd.random() * 0.35; t1 = 0.55 + rnd.random() * 0.45; pts = []; rad = []
        for k in range(3):
            t = lp(t0, t1, k / 2); r = lp(r0, r1 if r1 is not None else r0, t) * 0.985; aa = a + math.sin(t * 5 + i) * 0.1
            pts.append(tuple(p0 + z * (L * t) + (ux * math.cos(aa) + uy * math.sin(aa)) * r)); rad.append(tw * (0.6 + 0.4 * math.sin(math.pi * k / 2)))
        tubep(pts, rad, mat, seg=4, name='grain')

def nail(p, d, L, mat='steel_l', r=0.0085, head=0.0175):
    """Nail with a head, from point p along direction d (pointing outwards)."""
    d = Vector(d).normalized(); p = Vector(p)
    rod(p, p + d * L, r, r * 0.25, mat, seg=5, sm=False, name='nail')
    rod(p - d * 0.002, p + d * 0.004, head, head * 0.9, mat, seg=6, sm=False, name='nailhead')

def torus_ring(c, axis, R, r, mat, seg=14, tseg=5, name='ring'):
    """Torus about `axis` through c (loops, rings, guards)."""
    bm = bmesh.new(); rings = []
    for i in range(seg):
        a = 2 * math.pi * i / seg; ring = []
        for k in range(tseg):
            b = 2 * math.pi * k / tseg; rr = R + r * math.cos(b); ring.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), r * math.sin(b))))
        rings.append(ring)
    for i in range(seg):
        for k in range(tseg):
            try: bm.faces.new((rings[i][k], rings[i][(k + 1) % tseg], rings[(i + 1) % seg][(k + 1) % tseg], rings[(i + 1) % seg][k]))
            except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = _from_bm(name, bm, M(mat), loc=tuple(c), rot=basis_euler(axis), smooth=False); smooth(ob, 50)
    return _a(ob)

def arc_pts(c, a0, a1, R, n, plane='XZ', f=0.0):
    """Points on a circle arc in the x-z plane (at forward position f) or f-z plane ('FZ' at x=f)."""
    out = []
    for i in range(n + 1):
        a = lp(a0, a1, i / n); u = R * math.cos(a); v = R * math.sin(a)
        out.append(pt(c[0] + u, f, c[1] + v) if plane == 'XZ' else pt(f, c[0] + u, c[1] + v))
    return out

def oval_ring(f, w, h, zc=0.0, x=0.0, n=8, p=1.0):
    out = []
    for k in range(n):
        a = 2 * math.pi * k / n + math.pi / n; c, sn = math.cos(a), math.sin(a)
        out.append(pt(x + w * math.copysign(abs(c) ** p, c), f, zc + h * math.copysign(abs(sn) ** p, sn)))
    return out

def loop_tube(fc, z, hx, hf, r, mat, n=14, seg=4, name='lash', wob=0.0):
    pts = []
    for i in range(n + 1):
        t = 2 * math.pi * i / n; c, sn = math.cos(t), math.sin(t)
        pts.append(pt(hx * math.copysign(abs(c) ** 0.55, c), fc + hf * math.copysign(abs(sn) ** 0.55, sn), z + wob * math.sin(t * 2)))
    return tubep(pts, [r] * len(pts), mat, seg=seg, name=name)

def recenter(f, z):
    """Make the point (f, z) the grip origin: shifts every part of the current model."""
    for o in CUR.parts:
        o.location.y += f; o.location.z -= z

def scale_model(k):
    """exaggerate chunkiness of the whole current model about the grip origin"""
    for o in CUR.parts:
        o.location = o.location * k; o.scale = (o.scale[0] * k, o.scale[1] * k, o.scale[2] * k)
    if 'len' in CUR.meta: CUR.meta['len'] = round(CUR.meta['len'] * k, 3)

def lamp(p, name='Lamp_Light'):
    e = bpy.data.objects.new(name, None); e.location = p; bpy.context.scene.collection.objects.link(e); CUR.add(e); return e

def reg(fn):
    REG[fn.__name__[2:]] = fn; return fn

# ============================================================================= 1. WOODEN / PRIMITIVE MELEE
@reg
def w_stick():
    begin('W_Stick', ['melee', 'wood'], len=0.7, hands=1, dmg='low')
    pts = [pt(0, -0.30, 0), pt(0.003, -0.12, 0.004), pt(0.010, 0.18, -0.002), pt(0.004, 0.46, 0.006), pt(0.0, 0.70, 0.014)]
    t = tubep(pts, [0.03, 0.031, 0.029, 0.025, 0.018], 'bark_l', seg=9, sm=False)
    noise_displace(t, 0.0022, 0.5, seed=3); smooth(t, 40)
    lat([(0, 0.0325), (0.1, 0.0345), (0.28, 0.0315), (0.3, 0.0)], pt(0, -0.14, 0), pt(0, 0.14, 0), 'wood_l', seg=9, closed=False)   # peeled grip patch
    ribbed(pt(0, -0.07, 0), pt(0, 0.06, 0), 0.0335, 4, ('leather', 'leather_d'), bump=0.12)
    rod(pt(0, -0.302, 0), pt(0, -0.296, 0), 0.031, 0.031, 'wood_pale', seg=9)                                                     # cut butt face
    rod(pt(0.0015, 0.689, 0.014), pt(0.0015, 0.703, 0.014), 0.016, 0.014, 'wood_l', seg=8)                                      # snapped tip
    for (f, ang, z) in ((0.34, 0.9, 0.0), (0.52, -1.0, 0.0), (0.1, 2.4, 0.0)):                                                   # twig stubs
        d = Vector((math.sin(ang), -0.15, math.cos(ang) * 0.9)).normalized(); b = Vector(pt(0.008, f, 0.0)) + d * 0.015
        rod(b, b + d * 0.045, 0.011, 0.008, 'bark', seg=6, name='stub'); rod(b + d * 0.044, b + d * 0.049, 0.008, 0.007, 'wood_pale', seg=6, name='stubcut')
    lump(pt(0.02, 0.28, 0.01), 0.018, 'bark', 0.3, 4, (1, 1, 0.8), name='knot'); lump(pt(-0.015, 0.05, 0.015), 0.015, 'bark', 0.3, 5, (1, 1, 0.8), name='knot')
    grain(pt(0, 0.2, 0), pt(0, 0.68, 0.01), 0.027, 0.018, 5, 'bark', 11)

@reg
def w_branch_club():
    begin('W_Branch_Club', ['melee', 'wood', 'blunt'], len=0.84, hands=1, dmg='medium')
    fs = [-0.12, -0.04, 0.1, 0.3, 0.5, 0.62, 0.72, 0.80, 0.85]; rs = [0.030, 0.026, 0.027, 0.036, 0.054, 0.070, 0.074, 0.064, 0.035]
    pts = [pt(0.004 * math.sin(i), f, 0.003 * math.cos(i * 1.7)) for i, f in enumerate(fs)]
    t = tubep(pts, rs, 'bark_l', seg=10, sm=False); noise_displace(t, 0.004, 0.5, seed=7); smooth(t, 45)
    ribbed(pt(0, -0.10, 0), pt(0, 0.12, 0), 0.031, 5, ('cord', 'cord_d'), bump=0.14, seg=10)
    lat([(0, 0.071), (0.05, 0.078), (0.12, 0.062), (0.15, 0.03)], pt(0, 0.70, 0), pt(0, 0.85, 0), 'char', seg=10, closed=False)         # charred crown
    rod(pt(0.0, 0.848, 0.0), pt(0.0, 0.857, 0.0), 0.034, 0.028, 'char', seg=9)
    for (f, ang, rr) in ((0.5, 0.6, 0.055), (0.62, 2.9, 0.07), (0.7, -1.7, 0.074), (0.38, 4.2, 0.044)):                                        # lopped stubs
        d = Vector((math.sin(ang), 0.0, math.cos(ang))).normalized(); b = Vector(pt(0, f, 0)) + d * rr * 0.92
        rod(b, b + d * 0.05, 0.02, 0.016, 'bark_l', seg=7, name='stub'); rod(b + d * 0.049, b + d * 0.056, 0.016, 0.015, 'wood_pale', seg=7, name='stubcut')
    for (f, a) in ((0.58, 0.2), (0.66, 3.8), (0.76, 2.0)):                                                                                  # scorched knots
        d = Vector((math.sin(a), 0, math.cos(a))); lump(Vector(pt(0, f, 0)) + d * 0.06, 0.02, 'bark_d', 0.3, f * 9, (1, 1, 0.7), name='knot')
    grain(pt(0, 0.25, 0), pt(0, 0.8, 0), 0.04, 0.07, 7, 'bark', 4, tw=0.006)
    rod(pt(0, -0.123, 0), pt(0, -0.117, 0), 0.03, 0.03, 'wood_pale', seg=9)

def _spear_shaft(f0, f1, r, seed, ribcols=True):
    pts = [pt(0.003 * math.sin(i * 1.3 + seed), f0 + (f1 - f0) * i / 6, 0.004 * math.cos(i * 0.9 + seed)) for i in range(7)]
    t = tubep(pts, [r * 1.12, r * 1.05, r, r, r, r * 0.97, r * 0.95], 'wood', seg=9, sm=False); noise_displace(t, 0.0015, 0.6, seed=seed); smooth(t, 45)
    grain(pt(0, f0, 0), pt(0, f1, 0), r, r * 0.95, 6, 'wood_d', seed, tw=0.004)
    ribbed(pt(0, -0.10, 0), pt(0, 0.12, 0), r * 1.1, 5, ('leather', 'leather_d'), bump=0.14, seg=9)
    rod(pt(0, f0 - 0.003, 0), pt(0, f0 + 0.003, 0), r * 1.12, r * 1.12, 'wood_pale', seg=9)
    # thong loop at the butt
    tubep([pt(0.0, f0 + 0.05, 0.0), pt(0.03, f0 + 0.0, -0.05), pt(0.0, f0 + 0.05, -0.1), pt(-0.03, f0 + 0.1, -0.05)], [0.006] * 4, 'leather_d', seg=5, name='thong')

@reg
def w_spear_wood():
    begin('W_Spear_Wood', ['melee', 'wood', 'pierce', 'long'], len=1.15, hands=2, dmg='medium')
    _spear_shaft(-0.62, 0.80, 0.027, 2)
    # fire-hardened point: charred taper
    lat([(0, 0.0265), (0.07, 0.0255), (0.16, 0.019), (0.24, 0.01), (0.32, 0.0028)], pt(0, 0.80, 0), pt(0, 1.12, 0), 'char', seg=9, closed=True, name='point')
    lat([(0, 0.0275), (0.03, 0.0285), (0.06, 0.0268)], pt(0, 0.80, 0), pt(0, 0.86, 0), 'wood_d', seg=9, closed=False, name='scorch')
    for k, a in enumerate((0.3, 2.4, 4.4)):  # whittled facets
        d = Vector((math.cos(a), 0, math.sin(a))); b = Vector(pt(0, 0.86 + 0.02 * k, 0)) + d * 0.02
        bar(b, Vector(pt(0, 1.0 + 0.02 * k, 0)) + d * 0.008, 0.009, 0.004, 'wood_d', 0.0, name='facet')
    for f in (0.78, 0.9):
        rod(pt(0, f, 0), pt(0, f + 0.012, 0), 0.03, 0.03, 'char', seg=9, name='burnband')

@reg
def w_spear_stone():
    begin('W_Spear_Stone', ['melee', 'wood', 'stone', 'pierce', 'long'], len=1.2, hands=2, dmg='medium')
    _spear_shaft(-0.62, 0.95, 0.027, 5)
    lens(0.88, 1.2, 14, lambda t: lerpk([(0, 0.034), (0.3, 0.054), (0.55, 0.046), (0.8, 0.022), (1, 0.003)], t) * (1.0 if round(t * 14) % 2 == 0 else 0.84), lambda t: lerpk([(0, 0.015), (0.4, 0.018), (1, 0.004)], t), ('stone_d', 'stone'), name='stonehead')
    # flake ridge (lighter) on top
    lens(0.95, 1.16, 5, lambda t: lerpk([(0, 0.012), (0.5, 0.016), (1, 0.002)], t), lambda t: 0.021 - 0.012 * t, ('stone', 'stone_l'), z=0.0, name='flake')
    # lashing: bulging cord wraps + crossing cord
    ribbed(pt(0, 0.86, 0), pt(0, 1.0, 0), 0.033, 7, ('cord', 'cord_d'), bump=0.12, seg=9)
    for sgn in (-1, 1):
        tubep([pt(sgn * 0.033, 0.88, 0.014), pt(-sgn * 0.02, 0.93, 0.025), pt(sgn * 0.03, 0.99, 0.014)], [0.0045] * 3, 'cord_d', seg=4, name='lash')
    tubep([pt(0.03, 0.99, 0.0), pt(0.08, 0.95, -0.06), pt(0.07, 0.88, -0.14)], [0.006, 0.0055, 0.004], 'cord', seg=5, name='tail')
    tubep([pt(-0.03, 0.88, 0.0), pt(-0.07, 0.83, -0.05), pt(-0.06, 0.78, -0.12)], [0.006, 0.0055, 0.004], 'cord_d', seg=5, name='tail')

def _bat_r(f):
    return lerpk([(-0.15, 0.012), (-0.146, 0.026), (-0.13, 0.034), (-0.105, 0.035), (-0.085, 0.026), (-0.05, 0.02), (0.0, 0.019), (0.15, 0.022), (0.3, 0.031),
                  (0.45, 0.043), (0.57, 0.050), (0.68, 0.051), (0.73, 0.041), (0.76, 0.02), (0.765, 0.004)], f)

def _bat_body(mat, seg=11):
    fs = [-0.15, -0.146, -0.13, -0.105, -0.085, -0.05, 0.0, 0.15, 0.3, 0.45, 0.57, 0.68, 0.73, 0.76, 0.765]
    prof = [(f + 0.15, _bat_r(f)) for f in fs]
    return lat(prof, pt(0, -0.15, 0), pt(0, 0.765, 0), mat, seg=seg, closed=True, name='batbody')

@reg
def w_bat_wood():
    begin('W_Bat_Wood', ['melee', 'wood', 'blunt'], len=0.77, hands=1, dmg='medium')
    _bat_body('wood_l')
    ribbed(pt(0, -0.095, 0), pt(0, 0.12, 0), 0.0215, 8, ('black', 'gun_d'), bump=0.1, seg=11)       # grip tape
    rod(pt(0, -0.098, 0), pt(0, -0.092, 0), 0.027, 0.027, 'black', seg=11, name='tapeend')
    for f in (0.50, 0.545):                                                                           # painted brand rings
        rod(pt(0, f, 0), pt(0, f + 0.016, 0), _bat_r(f + 0.008) + 0.0016, _bat_r(f + 0.008) + 0.0016, 'red', seg=11, name='ring')
    rod(pt(0, 0.572, 0), pt(0, 0.58, 0), _bat_r(0.575) + 0.0016, _bat_r(0.575) + 0.0016, 'red_d', seg=11, name='ring')
    for (f, a, ln) in ((0.64, 0.4, 0.07), (0.7, 2.6, 0.05), (0.60, 4.0, 0.06), (0.33, 1.2, 0.05)):   # dents / scuffs & grain
        d = Vector((math.sin(a), 0, math.cos(a))); b = Vector(pt(0, f, 0)) + d * (_bat_r(f) - 0.003)
        bar(b - Vector(pt(0, ln / 2, 0)) * -1, b + Vector(pt(0, ln / 2, 0)) * -1, 0.012, 0.004, 'wood_d', 0.0, up=tuple(d), name='scuff')
    grain(pt(0, 0.0, 0), pt(0, 0.74, 0), 0.02, 0.048, 7, 'wood', 9, tw=0.005)

@reg
def w_bat_nails():
    begin('W_Bat_Nails', ['melee', 'wood', 'blunt', 'nails'], len=0.77, hands=1, dmg='high')
    _bat_body('wood_d')
    ribbed(pt(0, -0.1, 0), pt(0, 0.13, 0), 0.0215, 9, ('cord', 'cord_d'), bump=0.16, seg=11)
    rng = random.Random(21)
    rows = [0.45, 0.52, 0.59, 0.66]
    for ri, f in enumerate(rows):
        for k in range(4):
            a = (k / 4) * 6.283 + ri * 0.8 + rng.uniform(-0.2, 0.2); d = Vector((math.sin(a), 0, math.cos(a)))
            tilt = Vector(pt(0, rng.uniform(-0.25, 0.25), 0)); dd = (d + tilt).normalized()
            nail(Vector(pt(0, f + rng.uniform(-0.01, 0.01), 0)) + d * (_bat_r(f) - 0.004), dd, rng.uniform(0.05, 0.075), 'steel_l' if (ri + k) % 3 else 'rust')
    for f in (0.40, 0.72):                                   # tape / wire bands
        ribbed(pt(0, f, 0), pt(0, f + 0.03, 0), _bat_r(f + 0.015) + 0.001, 3, ('steel_d', 'iron'), bump=0.12, seg=11)
    for (f, a) in ((0.52, 0.3), (0.58, 2.0), (0.66, 4.7), (0.3, 3.3)):    # cracks / blood-brown stains
        d = Vector((math.sin(a), 0, math.cos(a))); b = Vector(pt(0, f, 0)) + d * (_bat_r(f) - 0.002)
        bar(b - Vector(pt(0, 0.04, 0)) * -1, b + Vector(pt(0, 0.04, 0)) * -1, 0.016, 0.0045, 'blood_dummy' if False else 'bark_d', 0.0, up=tuple(d), name='crack')
    grain(pt(0, 0.0, 0), pt(0, 0.74, 0), 0.02, 0.048, 6, 'bark_d', 15, tw=0.0055)

# ============================================================================= (more groups are appended below)
# ============================================================================= 2. BLADES, AXES & HAND TOOLS
def _handle_tube(f0, f1, radii_keys, mat='wood', seg=10, bendz=0.0, seed=1, n=7):
    fs = [lp(f0, f1, i / (n - 1)) for i in range(n)]
    pts = [pt(0.0, f, bendz * math.sin((f - f0) / (f1 - f0) * math.pi * 1.4)) for f in fs]
    rs = [lerpk(radii_keys, (f - f0) / (f1 - f0)) for f in fs]
    t = tubep(pts, rs, mat, seg=seg, sm=False); noise_displace(t, 0.0012, 0.5, seed=seed); smooth(t, 45)
    return t

@reg
def w_machete():
    begin('W_Machete', ['melee', 'blade', 'chop'], len=0.66, hands=1, dmg='high', edge='down')
    blade(0.07, 0.66, 12, lambda t: lerpk([(0, 0.02), (0.72, 0.02), (0.92, 0.002), (1, -0.012)], t),
          lambda t: lerpk([(0, -0.034), (0.3, -0.048), (0.65, -0.058), (0.85, -0.05), (0.95, -0.03), (1, -0.022)], t),
          lambda t: lerpk([(0, 0.0055), (0.8, 0.0042), (1, 0.003)], t), name='blade')
    # handle: dark wood scales, flared pommel
    loft([oval_ring(-0.108, 0.020, 0.036, 0.004), oval_ring(-0.085, 0.017, 0.030, 0.0), oval_ring(-0.02, 0.0165, 0.026, 0.0), oval_ring(0.04, 0.0175, 0.028, 0.0), oval_ring(0.078, 0.019, 0.031, 0.0)],
         ['wood_d'], name='handle')
    for f in (-0.07, -0.015, 0.045):
        rod(pt(-0.021, f, 0.0), pt(0.021, f, 0.0), 0.0068, None, 'brass', seg=7, name='rivet')
    bx((0.034, 0.014, 0.066), pt(0, 0.082, 0.0), 'steel_d', bevel=0.004, name='guard')
    torus_ring(pt(0, -0.095, 0.004), (1, 0, 0), 0.011, 0.0032, 'leather', seg=10, tseg=4, name='lanyard')
    tubep([pt(0.0, -0.09, 0.0), pt(0.012, -0.13, -0.03), pt(0.03, -0.14, -0.07), pt(0.02, -0.12, -0.1)], [0.0045] * 4, 'leather_l', seg=4, name='cord')
    # blade character: fuller line, rust, nicks
    slab([(0.14, 0.01), (0.52, 0.012), (0.55, 0.004), (0.14, 0.0)], 0.0112, 'steel_d', 'FZ', bevel=0.0, name='fuller')
    for (f, z, r, sd) in ((0.16, -0.015, 0.018, 1), (0.34, -0.04, 0.016, 2), (0.5, 0.003, 0.014, 3)):
        lump(pt(0.0056, f, z), r, 'rust', 0.25, sd, (0.12, 1, 0.8), name='rust'); lump(pt(-0.0056, f + 0.05, z - 0.004), r * 0.8, 'rust_d', 0.25, sd + 5, (0.12, 1, 0.8), name='rust')

@reg
def w_knife_hunting():
    begin('W_Knife_Hunting', ['melee', 'blade', 'pierce'], len=0.24, hands=1, dmg='medium', edge='down')
    blade(0.06, 0.245, 9, lambda t: lerpk([(0, 0.018), (0.55, 0.018), (0.85, 0.008), (1, -0.003)], t),
          lambda t: lerpk([(0, -0.026), (0.45, -0.03), (0.8, -0.024), (1, -0.008)], t), lambda t: lerpk([(0, 0.0046), (1, 0.003)], t), name='blade')
    slab([(0.075, 0.012), (0.18, 0.013), (0.2, 0.004), (0.075, 0.0)], 0.0095, 'steel_d', 'FZ', bevel=0.0, name='fuller')
    ribbed(pt(0, -0.075, -0.002), pt(0, 0.052, -0.002), 0.0185, 7, ('leather', 'leather_d'), bump=0.15, seg=10)
    bx((0.026, 0.012, 0.075), pt(0, 0.057, -0.004), 'brass', bevel=0.004, name='guard')
    ball(pt(0, -0.082, -0.002), 0.0215, 'brass', (1, 0.7, 1), seg=8, name='pommel')
    lump(pt(0.005, 0.12, -0.012), 0.012, 'rust', 0.25, 9, (0.12, 1, 0.8), name='rust')
    scale_model(1.2)

def _axe_head(fc, sc, thick=1.0, edge_h=0.16, mats=('steel_d', 'steel_l', 'steel'), flare=1.0):
    """Felling-axe head (cheeks + convex bit) built as one loft along f. fc = f of the eye centre, sc = scale."""
    s = sc
    zs = lambda t: s * lerpk([(0, -0.10), (0.14, -0.07), (0.30, 0.05), (0.70, 0.05), (0.86, -0.07), (1, -0.10)], t)
    ze = lambda t: s * lerpk([(0, -0.11), (0.2, -edge_h + 0.01), (0.5, -edge_h), (0.8, -edge_h + 0.01), (1, -0.11)], t)
    ts = lambda t: s * thick * lerpk([(0, 0.004), (0.14, 0.012), (0.30, 0.026), (0.70, 0.026), (0.86, 0.012), (1, 0.004)], t)
    return blade(fc - 0.15 * s * flare, fc + 0.15 * s * flare, 14, zs, ze, ts, mats=mats, bel=0.32, name='axehead')

@reg
def w_axe_stone():
    begin('W_Axe_Stone', ['melee', 'tool', 'chop', 'stone'], len=0.9, hands=1, dmg='medium', edge='down', res='wood')
    _handle_tube(-0.10, 0.84, [(0, 0.03), (0.1, 0.024), (0.5, 0.022), (0.8, 0.026), (1, 0.028)], 'wood', seg=10, bendz=0.006, seed=3)
    grain(pt(0, 0.0, 0), pt(0, 0.7, 0), 0.022, 0.023, 5, 'wood_d', 4)
    rod(pt(0, -0.103, 0), pt(0, -0.097, 0), 0.03, 0.03, 'wood_pale', seg=10)
    # knapped stone head (loft along z, lumpy) wedged on the end
    zl = [0.05, 0.025, -0.015, -0.065, -0.11, -0.14]; th = [0.024, 0.032, 0.031, 0.02, 0.008, 0.003]
    fa = [0.725, 0.713, 0.70, 0.68, 0.66, 0.653]; fb = [0.815, 0.827, 0.84, 0.86, 0.878, 0.885]
    rings = []
    for z, t, a, b in zip(zl, th, fa, fb):
        m_ = (a + b) / 2
        rings.append([pt(-t * 0.6, a, z), pt(t * 0.6, a, z), pt(t, a + (b - a) * 0.2, z), pt(t, b - (b - a) * 0.2, z), pt(t * 0.6, b, z), pt(-t * 0.6, b, z), pt(-t, b - (b - a) * 0.2, z), pt(-t, a + (b - a) * 0.2, z)])
    h = loft(rings, ['stone', 'stone_l', 'stone_d'], rmat=[0, 0, 0, 0, 1, 1], name='stonehead'); noise_displace(h, 0.0035, 0.6, seed=2); flat(h)
    for (z, sd) in ((0.0, 5), (-0.06, 8)):            # chip scars
        lump(pt(0.034, 0.77, z), 0.03, 'stone_d', 0.2, sd, (0.2, 1, 0.8), name='scar'); lump(pt(-0.034, 0.79, z - 0.02), 0.026, 'stone_d', 0.2, sd + 3, (0.2, 1, 0.8), name='scar')
    # lashing: wraps on the handle + cord loops over the head
    ribbed(pt(0, 0.57, 0), pt(0, 0.70, 0), 0.032, 7, ('cord', 'cord_d'), bump=0.12, seg=10)
    ribbed(pt(0, 0.82, 0), pt(0, 0.86, 0), 0.03, 3, ('cord', 'cord_d'), bump=0.12, seg=10)
    for z in (0.03, 0.005, -0.02):
        loop_tube(0.77, z, 0.039 - (0.03 - z) * 0.1, 0.07, 0.0055, 'cord' if z > 0 else 'cord_d', wob=0.006)
    tubep([pt(0.03, 0.58, -0.02), pt(0.06, 0.52, -0.07), pt(0.05, 0.45, -0.13)], [0.0065, 0.006, 0.004], 'cord', seg=5, name='tail')
    tubep([pt(-0.03, 0.6, -0.02), pt(-0.07, 0.55, -0.06), pt(-0.07, 0.5, -0.115)], [0.0065, 0.006, 0.004], 'cord_d', seg=5, name='tail')

@reg
def w_axe_iron():
    begin('W_Axe_Iron', ['melee', 'tool', 'chop', 'axe'], len=0.92, hands=2, dmg='high', edge='down', res='wood')
    _handle_tube(-0.10, 0.80, [(0, 0.034), (0.08, 0.026), (0.5, 0.022), (0.85, 0.025), (1, 0.027)], 'wood_l', seg=10, bendz=0.007, seed=5)
    grain(pt(0, 0.0, 0), pt(0, 0.7, 0), 0.022, 0.025, 6, 'wood', 6)
    rod(pt(0, -0.103, 0), pt(0, -0.097, 0), 0.034, 0.034, 'wood_pale', seg=10)
    _axe_head(0.76, 1.0)
    bx((0.012, 0.09, 0.012), pt(0, 0.76, 0.056), 'wood_l', bevel=0.003, name='wedge')
    for (f, z, r, sd) in ((0.73, -0.03, 0.022, 1), (0.79, 0.02, 0.016, 2), (0.8, -0.08, 0.02, 4)):
        lump(pt(0.0278, f, z), r, 'rust', 0.25, sd, (0.12, 1, 1), name='rust'); lump(pt(-0.0278, f - 0.03, z + 0.01), r * 0.8, 'rust_d', 0.25, sd + 2, (0.12, 1, 1), name='rust')
    lat([(0, 0.0295), (0.03, 0.031), (0.06, 0.029)], pt(0, 0.62, 0), pt(0, 0.68, 0), 'wood_d', seg=10, closed=False, name='throat')
    ribbed(pt(0, -0.08, 0), pt(0, 0.0, 0), 0.0275, 3, ('wood_d', 'wood'), bump=0.08, seg=10)

@reg
def w_hatchet():
    begin('W_Hatchet', ['melee', 'tool', 'chop', 'axe'], len=0.52, hands=1, dmg='medium', edge='down', res='wood')
    _handle_tube(-0.07, 0.43, [(0, 0.032), (0.1, 0.026), (0.7, 0.024), (1, 0.026)], 'wood', seg=10, bendz=0.004, seed=9, n=5)
    ribbed(pt(0, -0.065, 0), pt(0, 0.17, 0), 0.0285, 8, ('orange', 'red_d'), bump=0.12, seg=10)
    rod(pt(0, -0.073, 0), pt(0, -0.066, 0), 0.034, 0.034, 'red_d', seg=10, name='buttcap')
    _axe_head(0.41, 0.66, thick=1.15, edge_h=0.15, mats=('steel', 'steel_l', 'steel_d'), flare=1.0)
    for (f, z, r, sd) in ((0.4, -0.03, 0.014, 1), (0.44, -0.06, 0.012, 3)):
        lump(pt(0.0215, f, z), r, 'rust', 0.25, sd, (0.12, 1, 1), name='rust')

@reg
def w_pickaxe():
    begin('W_Pickaxe', ['melee', 'tool', 'mine', 'pick'], len=0.9, hands=2, dmg='high', edge='down', res='stone')
    _handle_tube(-0.12, 0.84, [(0, 0.034), (0.08, 0.026), (0.5, 0.023), (0.9, 0.026), (1, 0.03)], 'wood', seg=10, bendz=0.005, seed=2)
    grain(pt(0, 0.0, 0), pt(0, 0.75, 0), 0.023, 0.025, 6, 'wood_d', 3)
    ribbed(pt(0, -0.1, 0), pt(0, 0.1, 0), 0.0275, 7, ('leather', 'leather_d'), bump=0.14, seg=10)
    rod(pt(0, -0.123, 0), pt(0, -0.117, 0), 0.034, 0.034, 'wood_pale', seg=10)
    zs = [-0.30, -0.24, -0.17, -0.09, 0.0, 0.09, 0.17, 0.24, 0.30]
    pts = [pt(0, 0.86 - 1.25 * z * z, z) for z in zs]
    rr = [0.004, 0.0095, 0.019, 0.028, 0.032, 0.028, 0.019, 0.0095, 0.004]
    tubep(pts[:4], rr[:4], 'steel_l', seg=8, name='pickA'); tubep(pts[3:6], rr[3:6], 'iron', seg=8, name='headmid'); tubep(pts[5:], rr[5:], 'steel_l', seg=8, name='pickB')
    bx((0.062, 0.085, 0.11), pt(0, 0.865, 0.0), 'steel_d', bevel=0.012, seg=2, name='collar')
    for (z, sd) in ((0.11, 1), (-0.12, 4)):
        lump(pt(0.032, 0.85, z), 0.02, 'rust', 0.25, sd, (0.15, 1, 1), name='rust'); lump(pt(-0.032, 0.86, -z), 0.018, 'rust_d', 0.25, sd + 2, (0.15, 1, 1), name='rust')

@reg
def w_hammer():
    begin('W_Hammer', ['melee', 'tool', 'blunt', 'build'], len=0.43, hands=1, dmg='medium', edge='down')
    _handle_tube(-0.10, 0.36, [(0, 0.028), (0.1, 0.021), (0.8, 0.02), (1, 0.022)], 'wood_l', seg=9, bendz=0.0, seed=4, n=5)
    ribbed(pt(0, -0.098, 0), pt(0, 0.16, 0), 0.0245, 8, ('black', 'gun_d'), bump=0.12, seg=9)
    rod(pt(0, -0.108, 0), pt(0, -0.098, 0), 0.03, 0.026, 'black', seg=9, name='butt')
    fc = 0.385
    lat([(0, 0.028), (0.008, 0.036), (0.05, 0.033), (0.065, 0.027)], pt(0, fc, -0.105), pt(0, fc, -0.04), 'steel', seg=10, name='face')        # striking face (down)
    bx((0.045, 0.062, 0.085), pt(0, fc, 0.0), 'steel', bevel=0.01, seg=2, name='neck')
    bx((0.047, 0.036, 0.016), pt(0, fc, 0.0), 'steel_d', bevel=0.004, name='eyeband')
    for sx in (-0.011, 0.011):                                                                        # claw (up): two curved prongs
        tubep([pt(sx, fc + 0.005, 0.04), pt(sx * 1.2, fc - 0.01, 0.085), pt(sx * 1.5, fc - 0.045, 0.118), pt(sx * 1.5, fc - 0.075, 0.12)], [0.017, 0.015, 0.011, 0.005], 'steel', seg=5, name='claw')
    lump(pt(0.023, fc + 0.005, 0.02), 0.012, 'rust', 0.25, 2, (0.15, 1, 1), name='rust')

@reg
def w_sledgehammer():
    begin('W_Sledgehammer', ['melee', 'tool', 'blunt', 'heavy'], len=0.95, hands=2, dmg='very_high', edge='down')
    _handle_tube(-0.16, 0.84, [(0, 0.036), (0.06, 0.027), (0.5, 0.025), (0.9, 0.028), (1, 0.03)], 'wood_l', seg=10, bendz=0.006, seed=8)
    grain(pt(0, 0.0, 0), pt(0, 0.7, 0), 0.025, 0.026, 5, 'wood', 12)
    ribbed(pt(0, -0.14, 0), pt(0, 0.05, 0), 0.029, 7, ('red', 'red_d'), bump=0.1, seg=10)
    rod(pt(0, -0.163, 0), pt(0, -0.155, 0), 0.037, 0.034, 'red_d', seg=10, name='butt')
    fc = 0.9
    lat([(0, 0.058), (0.012, 0.07), (0.04, 0.071), (0.1, 0.06), (0.2, 0.06), (0.26, 0.071), (0.288, 0.07), (0.3, 0.058)], pt(0, fc, -0.15), pt(0, fc, 0.15), 'iron', seg=8, sm=False, name='head')
    for (z, sd) in ((0.09, 1), (-0.1, 3), (0.0, 6)):
        lump(pt(0.0628, fc, z), 0.03, 'rust', 0.25, sd, (0.15, 1, 1), name='rust'); lump(pt(-0.0628, fc + 0.02, -z), 0.026, 'rust_d', 0.25, sd + 2, (0.15, 1, 1), name='rust')
    lump(pt(0.0, fc, 0.14), 0.045, 'steel_l', 0.15, 2, (1, 1, 0.12), name='shine'); lump(pt(0.0, fc, -0.14), 0.045, 'steel_l', 0.15, 4, (1, 1, 0.12), name='shine')

@reg
def w_crowbar():
    begin('W_Crowbar', ['melee', 'tool', 'pry', 'steel'], len=0.74, hands=1, dmg='medium', edge='down')
    path = [pt(0, -0.14, 0.012), pt(0, -0.1, 0.0), pt(0, 0.0, 0), pt(0, 0.3, 0), pt(0, 0.52, 0.0), pt(0, 0.62, -0.005), pt(0, 0.68, -0.03), pt(0, 0.705, -0.07), pt(0, 0.70, -0.105)]
    rr = [0.014, 0.019, 0.02, 0.02, 0.02, 0.019, 0.0175, 0.016, 0.0145]
    tubep(path, rr, 'steel_d', seg=6, sm=False, name='bar')
    lat([(0, 0.0212), (0.03, 0.0215), (0.37, 0.0215), (0.4, 0.0212)], pt(0, 0.0, 0), pt(0, 0.4, 0), 'red', seg=6, sm=False, closed=False, name='paint')   # painted section (hex, chipped)
    slab([(0.665, -0.095), (0.725, -0.11), (0.745, -0.135), (0.73, -0.15), (0.715, -0.14), (0.7, -0.17), (0.685, -0.14), (0.668, -0.125)], 0.017, 'steel', 'FZ', bevel=0.003, name='claw')   # claw foot w/ slot
    slab([(-0.16, 0.004), (-0.1, 0.024), (-0.095, 0.0), (-0.15, -0.016)], 0.014, 'steel', 'FZ', bevel=0.002, name='chisel')
    for (f, sd) in ((0.1, 1), (0.28, 2)):
        lump(pt(0.0, f, 0.021), 0.02, 'steel_l', 0.3, sd, (1, 1, 0.12), name='chip')
    lump(pt(0.0, 0.6, 0.017), 0.02, 'rust', 0.3, 5, (1, 1, 0.14), name='rust')

@reg
def w_wrench_pipe():
    begin('W_Wrench_Pipe', ['melee', 'tool', 'blunt', 'repair'], len=0.5, hands=1, dmg='medium', edge='down')
    slab([(-0.2, 0.014), (-0.2, -0.012), (-0.18, -0.02), (0.3, -0.026), (0.3, 0.036), (-0.18, 0.03)], 0.026, 'orange', 'FZ', bevel=0.006, name='handle')
    for sx in (-0.0135, 0.0135):
        bar(pt(sx, -0.19, 0.0), pt(sx, 0.29, 0.0), 0.004, 0.012, 'red_d', 0.0, name='groove')
    slab([(0.27, -0.03), (0.3, 0.07), (0.4, 0.085), (0.47, 0.06), (0.5, 0.0), (0.49, -0.08), (0.455, -0.095), (0.435, -0.07), (0.44, -0.03), (0.385, -0.04), (0.37, -0.1), (0.335, -0.105), (0.325, -0.05)],
         0.032, 'iron', 'FZ', bevel=0.005, name='head')
    for k in range(4):                                       # jaw teeth
        bx((0.034, 0.008, 0.008), pt(0, 0.405 + k * 0.011, -0.03), 'steel_l', bevel=0.0, rot=(0, 0, 0), name='tooth')
        bx((0.034, 0.008, 0.008), pt(0, 0.36 - 0.0, -0.062 - k * 0.011), 'steel_l', bevel=0.0, name='tooth')
    lat([(0, 0.039), (0.004, 0.044), (0.016, 0.044), (0.02, 0.039), (0.032, 0.039), (0.036, 0.044), (0.048, 0.044), (0.052, 0.039)], pt(0, 0.34, -0.012), pt(0, 0.34, 0.04), 'steel', seg=12, name='nut')
    for (f, z, sd) in ((0.1, 0.0, 1), (-0.06, 0.012, 3), (0.2, -0.01, 5)):
        lump(pt(0.0133, f, z), 0.02, 'rust', 0.3, sd, (0.1, 1, 0.7), name='rust'); lump(pt(-0.0133, f + 0.05, z), 0.018, 'rust_d', 0.3, sd + 1, (0.1, 1, 0.7), name='rust')

@reg
def w_shovel():
    begin('W_Shovel', ['melee', 'tool', 'dig', 'blunt'], len=0.98, hands=2, dmg='medium', edge='front', res='dirt')
    _handle_tube(-0.30, 0.66, [(0, 0.026), (0.5, 0.0245), (1, 0.026)], 'wood_l', seg=10, bendz=0.004, seed=14, n=5)
    grain(pt(0, -0.2, 0), pt(0, 0.6, 0), 0.0245, 0.025, 6, 'wood', 7)
    # D-grip loop (lying in the blade plane)
    loop = [pt(0.0, -0.285, 0), pt(0.05, -0.33, 0), pt(0.095, -0.385, 0), pt(0.1, -0.44, 0), pt(0.06, -0.475, 0), pt(0.0, -0.485, 0), pt(-0.06, -0.475, 0), pt(-0.1, -0.44, 0), pt(-0.095, -0.385, 0), pt(-0.05, -0.33, 0), pt(0.0, -0.285, 0)]
    tubep(loop, [0.0165] * len(loop), 'wood_l', seg=8, name='dgrip')
    # socket + blade
    lat([(0, 0.0255), (0.01, 0.035), (0.06, 0.039), (0.1, 0.031)], pt(0, 0.62, 0), pt(0, 0.72, 0), 'steel_d', seg=10, closed=False, name='socket')
    rings = []; widths = [(0, 0.036), (0.12, 0.085), (0.4, 0.108), (0.75, 0.1), (0.92, 0.065), (1.0, 0.018)]
    n = 10
    for i in range(n + 1):
        t = i / n; f = lp(0.7, 1.0, t); w = lerpk(widths, t); top = []; bot = []
        for k in range(7):
            u = -1 + 2 * k / 6; z = 0.0 + 0.016 * u * u * lerpk([(0, 0.2), (0.3, 1), (1, 0.6)], t)
            top.append(pt(w * u, f, z + 0.0035)); bot.append(pt(w * u, f, z - 0.0035))
        rings.append(top + bot[::-1])
    mats = ['steel'] + ['steel_l']; rm = [0] * 7 + [1] * 3
    loft(rings, ['steel_d', 'steel_l'], rmat=rm, name='blade')
    for (f, x, sd) in ((0.78, 0.04, 1), (0.86, -0.05, 2), (0.9, 0.02, 3)):
        lump(pt(x, f, 0.012), 0.022, 'rust', 0.3, sd, (1, 1, 0.1), name='rust')
    for sx in (-0.02, 0.02):
        rod(pt(sx, 0.7, -0.034), pt(sx, 0.7, 0.034), 0.007, None, 'steel_l', seg=6, name='rivet')

@reg
def w_saw():
    begin('W_Saw', ['melee', 'tool', 'saw', 'blade'], len=0.64, hands=1, dmg='medium', edge='down', res='wood')
    n = 17; step = 0.034; E = lambda f: lerpk([(0.04, -0.06), (0.66, 0.002)], f)
    out = [(0.04, 0.058), (0.64, 0.036), (0.67, 0.012)]
    for i in range(n):
        fa = 0.66 - i * step; out.append((fa - 0.004, E(fa - 0.004) - 0.015)); out.append((fa - step, E(fa - step)))
    out.append((0.04, -0.06))
    slab(out, 0.0045, 'steel', 'FZ', bevel=0.0, name='blade')
    slab([(0.09, 0.05), (0.57, 0.034), (0.6, 0.027), (0.09, 0.04)], 0.0062, 'steel_l', 'FZ', bevel=0.0, name='spine')
    # closed pistol-grip handle: C loop + heel plate
    loopf = [(0.07, 0.07), (0.0, 0.082), (-0.07, 0.08), (-0.13, 0.055), (-0.15, 0.0), (-0.135, -0.05), (-0.09, -0.085), (-0.03, -0.083), (0.03, -0.062)]
    tubep([pt(0, f, z) for f, z in loopf], [0.0175, 0.019, 0.02, 0.02, 0.019, 0.02, 0.02, 0.019, 0.0175], 'wood_d', seg=7, name='handleloop')
    slab([(-0.02, 0.07), (0.1, 0.062), (0.1, -0.07), (-0.02, -0.07)], 0.02, 'wood_d', 'FZ', bevel=0.006, name='plate')
    for (f, z) in ((0.03, 0.04), (0.07, 0.0), (0.03, -0.04)):
        rod(pt(-0.012, f, z), pt(0.012, f, z), 0.007, None, 'brass', seg=7, name='rivet')
    for (f, z, sd) in ((0.2, 0.0, 1), (0.4, 0.02, 3), (0.5, -0.01, 4)):
        lump(pt(0.0032, f, z), 0.02, 'rust', 0.3, sd, (0.1, 1, 0.9), name='rust'); lump(pt(-0.0032, f - 0.05, z - 0.01), 0.018, 'rust_d', 0.3, sd + 2, (0.1, 1, 0.9), name='rust')

# ============================================================================= 3. LIGHT, RANGED-PRIMITIVE & MISC
def _flame(base, axis, h, r, mat):
    base = Vector(base); axis = Vector(axis).normalized()
    return lat([(0, r * 0.45), (h * 0.1, r * 0.95), (h * 0.3, r), (h * 0.55, r * 0.72), (h * 0.78, r * 0.38), (h * 0.93, r * 0.13), (h, 0.012)], base, base + axis * h, mat, seg=8, name='flame')

@reg
def w_torch():
    begin('W_Torch', ['light', 'melee', 'fire', 'wood', 'blunt'], len=0.85, hands=1, dmg='low', light=True, ao=0.05)
    _handle_tube(-0.16, 0.52, [(0, 0.027), (0.15, 0.024), (0.7, 0.026), (1, 0.03)], 'wood', seg=9, bendz=0.004, seed=6, n=5)
    grain(pt(0, -0.05, 0), pt(0, 0.35, 0), 0.025, 0.026, 4, 'wood_d', 2)
    ribbed(pt(0, -0.08, 0), pt(0, 0.1, 0), 0.0275, 6, ('leather', 'leather_d'), bump=0.12, seg=9)
    rod(pt(0, -0.163, 0), pt(0, -0.157, 0), 0.027, 0.027, 'wood_pale', seg=9)
    ribbed(pt(0, 0.34, 0), pt(0, 0.41, 0), 0.033, 3, ('cord', 'cord_d'), bump=0.14, seg=9)
    ribbed(pt(0, 0.40, 0), pt(0, 0.63, 0), 0.047, 6, ('fabric', 'fabric_d'), bump=0.2, seg=10)                       # oil-soaked cloth head
    lat([(0, 0.046), (0.03, 0.05), (0.06, 0.044), (0.085, 0.028), (0.1, 0.007)], pt(0, 0.62, 0), pt(0, 0.72, 0), 'char', seg=10, name='charcap')
    lat([(0, 0.049), (0.02, 0.052), (0.045, 0.047)], pt(0, 0.40, 0), pt(0, 0.45, 0), 'char', seg=10, closed=False, name='charband')
    for (x, f, z, r) in ((0.04, 0.5, -0.02, 0.012), (-0.03, 0.46, -0.035, 0.01), (0.02, 0.56, -0.045, 0.009)):
        lump(pt(x, f, z), r, 'char', 0.25, int(f * 40), (0.8, 1, 1.6), name='resin')
    ax = (0, -0.3, 1)
    _flame(pt(0, 0.64, 0.02), ax, 0.22, 0.056, 'glow_flame')
    _flame(pt(0, 0.645, 0.02), ax, 0.1, 0.058, 'glow_flame_core')
    _flame(pt(0.03, 0.62, 0.03), (0.5, -0.1, 1), 0.12, 0.024, 'glow_flame'); _flame(pt(-0.03, 0.63, 0.03), (-0.5, -0.1, 1), 0.1, 0.021, 'glow_flame')
    for (x, f, z, r) in ((0.05, 0.7, 0.2, 0.01), (-0.04, 0.66, 0.26, 0.008), (0.01, 0.74, 0.3, 0.0075), (-0.07, 0.7, 0.16, 0.007)):
        ball(pt(x, f, z), r, 'glow_ember', seg=5, name='ember')
    lamp(pt(0, 0.67, 0.13))

@reg
def w_lantern_hand():
    begin('W_Lantern_Hand', ['light', 'tool', 'fire', 'metal'], len=0.16, hands=1, dmg='none', light=True, ao=0.05)
    ribbed(pt(0, -0.085, 0), pt(0, 0.085, 0), 0.0155, 6, ('leather', 'leather_d'), bump=0.12, seg=8)
    for sg in (-1, 1):
        tubep([pt(0, sg * 0.088, 0.0), pt(0, sg * 0.075, -0.04), pt(0, sg * 0.05, -0.085), pt(0, sg * 0.032, -0.118)], [0.0052] * 4, 'steel_d', seg=5, name='bail')
    torus_ring(pt(0, 0, -0.132), (0, 0, 1), 0.04, 0.0045, 'steel_d', seg=12, tseg=4, name='toprim')
    zc = -0.135
    # top cap (dome) sits above the cage, built downward->upward
    lat([(0, 0.066), (0.014, 0.07), (0.034, 0.05), (0.05, 0.028), (0.06, 0.016)], pt(0, 0, -0.205), pt(0, 0, -0.145), 'red', seg=12, name='cap')
    rod(pt(0, 0, -0.147), pt(0, 0, -0.118), 0.016, 0.012, 'steel_d', seg=8, name='vent')
    # cage
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2; x = 0.058 * math.cos(a); f = 0.058 * math.sin(a)
        rod(pt(x, f, -0.395), pt(x, f, -0.205), 0.0042, None, 'steel_d', seg=5, name='bar')
    torus_ring(pt(0, 0, -0.30), (0, 0, 1), 0.058, 0.0035, 'steel_d', seg=12, tseg=4, name='band')
    ball(pt(0, 0, -0.29), 0.04, 'glow_lamp', (1, 1, 1.35), seg=10, name='lamp')
    lat([(0, 0.05), (0.01, 0.062), (0.05, 0.07), (0.07, 0.055), (0.08, 0.04)], pt(0, 0, -0.47), pt(0, 0, -0.39), 'red_d', seg=12, name='tank')
    lat([(0, 0.02), (0.02, 0.026), (0.026, 0.02)], pt(0, 0, -0.39), pt(0, 0, -0.364), 'brass', seg=10, name='burner')
    rod(pt(0.065, 0, -0.43), pt(0.092, 0, -0.43), 0.008, None, 'brass', seg=7, name='wickknob', up=(0, 0, 1)); rod(pt(0.09, 0, -0.43), pt(0.097, 0, -0.43), 0.016, 0.016, 'brass', seg=8, name='wickdisc')
    lump(pt(0.04, 0.04, -0.44), 0.014, 'rust', 0.3, 3, (1, 1, 0.3), name='rust')
    lamp(pt(0, 0, -0.29))

@reg
def w_flashlight():
    begin('W_Flashlight', ['light', 'tool', 'plastic'], len=0.17, hands=1, dmg='low', light=True, ao=0.04)
    p0 = pt(0, -0.14, 0)
    lat([(0, 0.026), (0.006, 0.031), (0.022, 0.031), (0.03, 0.028)], p0, pt(0, -0.08, 0), 'gun_d', seg=11, closed=True, name='tail')
    lat([(0, 0.0295), (0.2, 0.0295)], pt(0, -0.09, 0), pt(0, 0.11, 0), 'yellow', seg=11, name='body')
    ribbed(pt(0, -0.075, 0), pt(0, 0.05, 0), 0.0305, 7, ('black', 'gun_d'), bump=0.07, seg=11)
    lat([(0, 0.0295), (0.025, 0.036), (0.04, 0.05)], pt(0, 0.11, 0), pt(0, 0.15, 0), 'yellow', seg=11, name='neck')
    lat([(0, 0.05), (0.035, 0.052), (0.04, 0.056)], pt(0, 0.15, 0), pt(0, 0.19, 0), 'black', seg=12, name='head')
    lat([(0, 0.055), (0.012, 0.0555)], pt(0, 0.19, 0), pt(0, 0.202, 0), 'steel_l', seg=12, name='bezel')
    rod(pt(0, 0.195, 0), pt(0, 0.2, 0), 0.048, 0.048, 'glow_lamp', seg=12, name='lens')
    lat([(0, 0.046), (0.01, 0.036)], pt(0, 0.185, 0), pt(0, 0.195, 0), 'steel_l', seg=12, name='reflector', closed=False)
    bx((0.018, 0.034, 0.014), pt(0, 0.0, 0.03), 'red', bevel=0.004, name='switch')
    tubep([pt(0, -0.135, 0.0), pt(0.0, -0.17, -0.02), pt(0.0, -0.2, -0.06), pt(0.02, -0.15, -0.09), pt(0.0, -0.13, -0.03)], [0.0045] * 5, 'black', seg=4, name='strap')
    lamp(pt(0, 0.22, 0))
    recenter(0.03, 0); scale_model(1.12)

@reg
def w_slingshot():
    begin('W_Slingshot', ['ranged', 'wood', 'primitive'], len=0.2, hands=1, dmg='low', ammo='stone')
    tubep([pt(0, -0.11, -0.01), pt(0, -0.04, -0.005), pt(0, 0.03, 0.0), pt(0, 0.07, 0.01)], [0.024, 0.021, 0.02, 0.024], 'wood', seg=9, name='handle')
    ribbed(pt(0, -0.09, -0.008), pt(0, 0.01, -0.002), 0.0235, 5, ('leather', 'leather_d'), bump=0.14, seg=9)
    rod(pt(0, -0.113, -0.01), pt(0, -0.107, -0.01), 0.025, 0.025, 'wood_pale', seg=9)
    for sg in (-1, 1):
        t = tubep([pt(0, 0.06, 0.008), pt(sg * 0.025, 0.09, 0.04), pt(sg * 0.052, 0.125, 0.095), pt(sg * 0.058, 0.14, 0.135)], [0.022, 0.0195, 0.0165, 0.0135], 'wood', seg=8, name='fork')
        ribbed(pt(sg * 0.054, 0.13, 0.105), pt(sg * 0.058, 0.142, 0.14), 0.0175, 3, ('cord', 'cord_d'), bump=0.14, seg=8)
        ball(pt(sg * 0.0585, 0.143, 0.14), 0.0145, 'wood_l', seg=7, name='tip')
        tubep([pt(sg * 0.058, 0.14, 0.14), pt(sg * 0.035, 0.07, 0.125), pt(sg * 0.015, 0.015, 0.108)], [0.0065, 0.0058, 0.0052], 'orange', seg=5, name='band')
    lump(pt(0, 0.008, 0.108), 0.03, 'leather_l', 0.15, 3, (1, 0.5, 0.7), name='pouch'); ball(pt(0, 0.013, 0.115), 0.0145, 'stone', seg=7, name='stone')
    lump(pt(0.0, 0.03, 0.02), 0.012, 'wood_d', 0.2, 2, name='knot')
    scale_model(1.15)

@reg
def w_bow_simple():
    begin('W_Bow_Simple', ['ranged', 'wood', 'primitive', 'bow'], len=0.62, hands=2, dmg='medium', ammo='arrow')
    zs = [-0.58, -0.45, -0.3, -0.15, -0.06, 0.06, 0.15, 0.3, 0.45, 0.58]
    fz = lambda z: -0.2 * (abs(z) / 0.58) ** 2.1
    rr = [0.0105, 0.014, 0.0175, 0.02, 0.024, 0.024, 0.02, 0.0175, 0.014, 0.0105]
    tubep([pt(0, fz(z), z) for z in zs], rr, 'wood', seg=8, name='stave')
    for sgn in (-1, 1):                                                                              # lighter belly streaks + tip nocks
        grain_p = [pt(0, fz(z) + 0.012, z) for z in ((0.1 * sgn), 0.25 * sgn, 0.4 * sgn)]
        tubep(grain_p, [0.004] * 3, 'wood_l', seg=4, name='streak')
        rod(pt(0, fz(0.57 * sgn) - 0.004, 0.57 * sgn), pt(0, fz(0.6 * sgn) - 0.012, 0.605 * sgn), 0.0105, 0.0085, 'bone', seg=7, name='nock')
    tubep([pt(0, fz(-0.6) - 0.012, -0.605), pt(0, fz(0.6) - 0.012, 0.605)], [0.0028, 0.0028], 'cord', seg=4, name='string')
    ribbed(pt(0, 0.0, -0.075), pt(0, 0.0, 0.075), 0.0235, 6, ('leather', 'leather_d'), bump=0.14, seg=9, up=(1, 0, 0))
    bx((0.012, 0.03, 0.02), pt(0.016, 0.0, 0.07), 'wood_d', bevel=0.003, name='rest')
    # nocked arrow (on the +X side = the archer's left)
    ax = 0.024
    rod(pt(ax, -0.19, 0.055), pt(ax, 0.5, 0.055), 0.0062, 0.0058, 'wood_l', seg=6, name='arrow')
    lens(0.5, 0.6, 5, lambda t: lerpk([(0, 0.017), (0.3, 0.019), (1, 0.003)], t), lambda t: 0.006 * (1 - t) + 0.002, ('steel', 'steel_l'), x=ax, z=0.055, name='head')
    # (vanes made as thin flat boxes instead, oriented radially)
    for k in range(3):
        a = k * 2.094; d = Vector((math.cos(a), 0, math.sin(a)))
        bar(pt(ax, -0.16, 0.055) + Vector((0, 0, 0)) if False else Vector(pt(ax, -0.18, 0.055)) + d * 0.006, Vector(pt(ax, -0.07, 0.055)) + d * 0.02, 0.003, 0.02, 'red' if k == 0 else 'white', 0.0, up=tuple(d), name='fletch')
    rod(pt(ax, -0.195, 0.055), pt(ax, -0.185, 0.055), 0.0085, 0.0062, 'bone', seg=6, name='arrownock')

@reg
def w_fishing_rod():
    begin('W_Fishing_Rod', ['tool', 'fishing', 'wood'], len=1.6, hands=1, dmg='low', res='fish')
    th = math.radians(9); d = Vector((0, -math.cos(th), math.sin(th)))
    def A(s, off=(0, 0, 0)):
        droop = -0.08 * max(0.0, (s - 0.5) / 1.1) ** 2
        return Vector((0, 0, 0)) + d * s + Vector((0, 0, droop)) + Vector(off)
    ribbed(A(-0.22), A(0.07), 0.0195, 9, ('wood_pale', 'wood_l'), bump=0.07, seg=9)
    lat([(0, 0.016), (0.01, 0.021), (0.04, 0.021)], A(-0.3), A(-0.255), 'black', seg=9, name='buttcap')
    lat([(0, 0.0195), (0.02, 0.019), (0.12, 0.0165), (0.14, 0.015)], A(0.07), A(0.21), 'steel_d', seg=9, name='seat')
    rod(A(0.215), A(0.25), 0.014, 0.0135, 'black', seg=8, name='fore')
    s_ = [0.25 + i * 0.19 for i in range(8)]; rs = [0.0135, 0.0115, 0.0098, 0.0082, 0.0068, 0.0056, 0.0046, 0.0036]
    tubep([tuple(A(s)) for s in s_ + [1.62]], rs + [0.0028], 'blank', seg=6, name='blank')
    for k in range(3):
        a = 0.5 + k * 2.1; s = 0.5 + k * 0.55
    for s in (0.42, 0.68, 0.95, 1.25, 1.52):
        r = lerpk([(0.25, 0.0135), (1.62, 0.003)], s) if False else 0.0135 - (s - 0.25) / 1.37 * 0.0105
        torus_ring(A(s, (0, 0, -(r + 0.0075))), tuple(d), 0.0095, 0.0021, 'steel_l', seg=10, tseg=4, name='guide')
        bar(A(s, (0, 0, -r)), A(s, (0, 0, -r - 0.004)), 0.004, 0.004, 'steel_d', 0.0, name='foot')
    torus_ring(A(1.625), tuple(d), 0.007, 0.002, 'steel_l', seg=10, tseg=4, name='tipring')
    c = A(0.13, (0, 0, -0.048))                                                                           # spinning reel
    ball(tuple(c), 0.03, 'gun', (0.8, 1, 1), seg=9, name='reelbody')
    lat([(0, 0.034), (0.006, 0.04), (0.034, 0.04), (0.04, 0.034)], tuple(c + Vector((-0.02, 0, 0.0))), tuple(c + Vector((0.025, 0, 0.0))), 'steel', seg=12, name='spool', up=(0, 1, 0))
    bar(tuple(A(0.13, (0, 0, -0.012))), tuple(c + Vector((0, 0, 0.018))), 0.014, 0.012, 'gun', 0.002, name='reelfoot')
    tubep([tuple(c + Vector((-0.03, 0, 0))), tuple(c + Vector((-0.06, 0.0, -0.025))), tuple(c + Vector((-0.075, -0.045, -0.045)))], [0.0042] * 3, 'steel_d', seg=4, name='crank')
    ball(tuple(c + Vector((-0.078, -0.05, -0.047))), 0.0125, 'red', seg=6, name='crankknob')
    tubep([tuple(c + Vector((0.034, 0.0, 0.01))), tuple(c + Vector((0.034, -0.045, -0.01))), tuple(c + Vector((0.034, -0.062, -0.0)))], [0.0035] * 3, 'steel_l', seg=4, name='bail')
    tip = A(1.625); lp_ = [tuple(tip), tuple(tip + Vector((0, 0.01, -0.12))), tuple(tip + Vector((0, 0.018, -0.26))), tuple(tip + Vector((0, 0.02, -0.4)))]
    tubep(lp_, [0.0022] * 4, 'white', seg=4, name='line')
    bp = tip + Vector((0, 0.02, -0.42))
    ball(tuple(bp), 0.03, 'red', (1, 1, 0.9), seg=8, name='bobber'); ball(tuple(bp + Vector((0, 0, -0.026))), 0.025, 'white', (1, 1, 0.7), seg=8, name='bobber2')
    tubep([tuple(bp + Vector((0, 0, -0.045))), tuple(bp + Vector((0, 0, -0.075))), tuple(bp + Vector((0.012, 0, -0.1))), tuple(bp + Vector((0.02, 0, -0.085)))], [0.003] * 4, 'steel_l', seg=4, name='hook')

@reg
def w_waterskin():
    begin('W_Waterskin', ['tool', 'water', 'leather'], len=0.42, hands=1, dmg='none', res='water')
    prof = [(0, 0.01), (0.012, 0.045), (0.06, 0.075), (0.15, 0.092), (0.24, 0.082), (0.31, 0.055), (0.345, 0.03), (0.36, 0.02)]
    o = lat(prof, pt(0, -0.1, 0), pt(0, 0.26, 0), 'leather', seg=12, name='skin'); o.scale.x = 0.62
    lat([(0, 0.0205), (0.01, 0.026), (0.05, 0.022)], pt(0, 0.26, 0), pt(0, 0.33, 0), 'leather_d', seg=9, name='neck')
    rod(pt(0, 0.31, 0), pt(0, 0.355, 0), 0.0225, 0.019, 'wood', seg=9, name='stopper'); rod(pt(0, 0.352, 0), pt(0, 0.362, 0), 0.0215, 0.0215, 'wood_l', seg=9, name='stoppertop')
    ribbed(pt(0, 0.27, 0), pt(0, 0.31, 0), 0.026, 3, ('cord', 'cord_d'), bump=0.12, seg=9)
    # seam + patches + strap
    for sg in (-1, 1):
        tubep([pt(sg * 0.052, -0.07 + i * 0.07, 0.0) for i in range(2)] + [pt(sg * 0.05, 0.09, 0.0), pt(sg * 0.044, 0.16, 0.0), pt(sg * 0.034, 0.22, 0.0)], [0.0055] * 5, 'leather_d', seg=4, name='seam')
    tubep([pt(0.0, 0.27, 0.01), pt(0.04, 0.24, 0.05), pt(0.06, 0.1, 0.1), pt(0.05, -0.02, 0.1), pt(0.035, -0.07, 0.07)], [0.0075] * 5, 'leather_l', seg=5, name='strap')
    rod(pt(0.0, -0.1, 0.0), pt(0.0, -0.096, 0.0), 0.012, 0.012, 'leather_d', seg=8, name='tail')
    recenter(0.1, 0.0)

# ============================================================================= 4. FIREARMS  (natural coords, then recenter() on the firing-hand grip)
def S(pts, th, mat, c=0.0, bevel=0.004, name='slab'):
    return slab(pts, th, mat, 'FZ', c=c, bevel=bevel, name=name)
def BX(f0, f1, z0, z1, w, mat, x=0.0, bevel=0.0, name='bx'):
    return bx((w, f1 - f0, z1 - z0), pt(x, (f0 + f1) / 2, (z0 + z1) / 2), mat, bevel=bevel, name=name)
def CY(f0, f1, x, z, r0, r1, mat, seg=10, name='cy', sm=True):
    return rod(pt(x, f0, z), pt(x, f1, z), r0, r1, mat, seg=seg, sm=sm, name=name)
def guard(pts_fz, r, mat, name='tguard'):
    return tubep([pt(0, f, z) for f, z in pts_fz], [r] * len(pts_fz), mat, seg=6, name=name)
def trigger(f0, z0, f1, z1, mat='gun_l'):
    return bar(pt(0, f0, z0), pt(0, f1, z1), 0.008, 0.011, mat, 0.0, up=(1, 0, 0), name='trigger')

@reg
def w_pistol():
    begin('W_Pistol', ['ranged', 'firearm', 'pistol', 'sidearm'], len=0.22, hands=1, dmg='medium', ammo='9mm', ao=0.04)
    S([(-0.040, 0.045), (-0.052, -0.112), (0.003, -0.112), (0.020, 0.0), (0.036, 0.03), (0.036, 0.045)], 0.036, 'polymer', bevel=0.005, name='grip')
    BX(0.0, 0.17, 0.028, 0.052, 0.03, 'polymer', bevel=0.003, name='frame')
    S([(-0.07, 0.05), (-0.07, 0.094), (-0.05, 0.1), (0.19, 0.1), (0.205, 0.09), (0.205, 0.05)], 0.032, 'gun', bevel=0.005, name='slide')
    BX(-0.045, 0.185, 0.1, 0.104, 0.013, 'gun_l', name='rib')
    for i in range(5):
        for sx in (-1, 1): BX(-0.06 + i * 0.01, -0.056 + i * 0.01, 0.056, 0.092, 0.0025, 'gun_d', x=sx * 0.0163, name='serr')
    CY(0.2, 0.22, 0, 0.074, 0.0115, 0.0115, 'gun_d', 8, 'muzzle')
    BX(-0.012, 0.052, 0.068, 0.09, 0.0025, 'black', x=-0.0163, name='port')
    BX(0.172, 0.186, 0.1, 0.113, 0.007, 'gun_d', name='fsight'); ball(pt(0, 0.179, 0.112), 0.0032, 'white', seg=5, name='dot')
    for sx in (-1, 1): BX(-0.064, -0.054, 0.1, 0.113, 0.007, 'gun_d', x=sx * 0.0105, name='rsight')
    guard([(0.034, 0.012), (0.045, -0.022), (0.085, -0.026), (0.106, 0.002), (0.106, 0.03)], 0.0065, 'polymer')
    trigger(0.07, 0.03, 0.058, -0.008)
    BX(-0.086, -0.068, 0.078, 0.094, 0.01, 'gun_l', name='hammer')
    BX(-0.058, 0.006, -0.124, -0.108, 0.04, 'gun_d', bevel=0.003, name='magbase')
    for z in (-0.02, -0.05, -0.08):
        for sx in (-1, 1): BX(-0.036, 0.012, z, z + 0.007, 0.0035, 'gun_d', x=sx * 0.0185, name='gripband')
    recenter(-0.012, -0.045); scale_model(1.25)

@reg
def w_revolver():
    begin('W_Revolver', ['ranged', 'firearm', 'pistol', 'sidearm'], len=0.25, hands=1, dmg='high', ammo='357', ao=0.04)
    S([(-0.045, 0.045), (-0.068, 0.0), (-0.075, -0.065), (-0.045, -0.105), (-0.005, -0.09), (0.012, -0.03), (0.02, 0.04)], 0.034, 'wood', bevel=0.006, name='grip')
    for sx in (-1, 1): rod(pt(sx * 0.0172, -0.035, -0.03), pt(sx * 0.0195, -0.035, -0.03), 0.01, None, 'brass', seg=8, up=(0, 1, 0), name='medallion')
    S([(-0.048, 0.035), (-0.052, 0.09), (-0.03, 0.108), (0.0, 0.108), (0.0, 0.035)], 0.028, 'gun', bevel=0.004, name='frame')
    lat([(0, 0.034), (0.004, 0.039), (0.066, 0.039), (0.07, 0.034)], pt(0, 0.0, 0.072), pt(0, 0.07, 0.072), 'gun_l', seg=12, name='cylinder')
    for k in range(6):
        a = k * math.pi / 3; x = 0.023 * math.sin(a); z = 0.072 + 0.023 * math.cos(a)
        rod(pt(x, 0.067, z), pt(x, 0.0715, z), 0.0075, None, 'black', seg=6, name='chamber')
        a2 = a + math.pi / 6; x2 = 0.0385 * math.sin(a2); z2 = 0.072 + 0.0385 * math.cos(a2)
        bar(pt(x2, 0.012, z2), pt(x2, 0.058, z2), 0.007, 0.005, 'gun_d', 0.0, up=(math.sin(a2), 0, math.cos(a2)), name='flute')
    BX(-0.045, 0.075, 0.106, 0.118, 0.024, 'gun', bevel=0.003, name='topstrap')
    CY(0.07, 0.235, 0, 0.088, 0.0195, 0.0175, 'gun', 10, 'barrel')
    CY(0.07, 0.205, 0, 0.056, 0.0125, 0.0115, 'gun_d', 8, 'underlug')
    CY(0.228, 0.24, 0, 0.088, 0.0205, 0.0205, 'gun_d', 10, 'muzzle')
    BX(0.205, 0.222, 0.103, 0.122, 0.007, 'gun_d', name='fsight')
    BX(-0.04, -0.028, 0.116, 0.126, 0.016, 'gun_d', name='rsight')
    guard([(-0.012, 0.04), (0.0, 0.0), (0.03, -0.034), (0.07, -0.034), (0.082, -0.005), (0.078, 0.038)], 0.0065, 'gun')
    trigger(0.044, 0.034, 0.038, 0.0)
    S([(-0.05, 0.1), (-0.07, 0.106), (-0.088, 0.126), (-0.072, 0.134), (-0.056, 0.122), (-0.04, 0.108)], 0.012, 'gun_l', bevel=0.002, name='hammer')
    recenter(-0.03, -0.04); scale_model(1.25)

@reg
def w_shotgun():
    begin('W_Shotgun', ['ranged', 'firearm', 'shotgun', 'twohand'], len=0.78, hands=2, dmg='very_high', ammo='shell', ao=0.05)
    S([(-0.13, 0.1), (-0.385, 0.095), (-0.405, 0.075), (-0.4, -0.04), (-0.37, -0.055), (-0.22, -0.02), (-0.15, -0.05), (-0.125, -0.095), (-0.07, -0.1), (-0.045, -0.085), (-0.05, 0.0), (-0.06, 0.045)],
      0.042, 'wood', bevel=0.007, name='stock')
    S([(-0.396, 0.1), (-0.417, 0.092), (-0.414, -0.044), (-0.396, -0.04)], 0.045, 'black', bevel=0.003, name='buttpad')
    S([(-0.14, 0.045), (-0.14, 0.108), (-0.1, 0.112), (0.14, 0.112), (0.17, 0.1), (0.17, 0.045)], 0.036, 'gun', bevel=0.006, name='receiver')
    BX(-0.12, 0.14, 0.112, 0.118, 0.02, 'gun_l', name='topflat')
    BX(0.0, 0.07, 0.08, 0.102, 0.0025, 'black', x=-0.0186, name='port')
    CY(0.12, 0.7, 0, 0.087, 0.0185, 0.0175, 'gun', 10, 'barrel')
    CY(0.69, 0.705, 0, 0.087, 0.0205, 0.0205, 'gun_d', 10, 'muzzle')
    ball(pt(0, 0.685, 0.109), 0.0065, 'brass', seg=6, name='bead')
    CY(0.14, 0.64, 0, 0.056, 0.0145, 0.0145, 'gun_d', 8, 'magtube')
    CY(0.63, 0.65, 0, 0.056, 0.0185, 0.0185, 'gun', 8, 'magcap')
    ribbed(pt(0, 0.2, 0.056), pt(0, 0.43, 0.056), 0.034, 8, ('wood', 'wood_d'), bump=0.07, seg=10)                         # pump forend with grooves
    CY(0.196, 0.204, 0, 0.056, 0.036, 0.036, 'gun_d', 10, 'forendcap'); CY(0.43, 0.438, 0, 0.056, 0.036, 0.036, 'gun_d', 10, 'forendcap')
    CY(0.56, 0.58, 0, 0.071, 0.024, 0.024, 'gun_d', 10, 'band')
    guard([(-0.05, 0.045), (-0.045, 0.0), (-0.02, -0.032), (0.04, -0.034), (0.07, -0.005), (0.075, 0.045)], 0.0065, 'gun')
    trigger(0.0, 0.03, -0.008, 0.0)
    torus_ring(pt(0.022, -0.3, -0.045), (1, 0, 0), 0.011, 0.0028, 'steel_d', seg=10, tseg=4, name='swivel')
    recenter(-0.088, -0.045)

@reg
def w_rifle_hunting():
    begin('W_Rifle_Hunting', ['ranged', 'firearm', 'rifle', 'twohand'], len=0.8, hands=2, dmg='very_high', ammo='rifle', ao=0.05)
    P = [(-0.43, 0.056), (-0.22, 0.054), (-0.12, 0.06), (0.12, 0.06), (0.43, 0.058), (0.445, 0.045), (0.445, 0.012), (0.1, 0.01), (0.04, 0.0), (0.025, -0.04), (0.0, -0.085), (-0.035, -0.105), (-0.075, -0.1), (-0.09, -0.055), (-0.11, -0.012), (-0.2, -0.02), (-0.33, -0.048), (-0.425, -0.07), (-0.44, -0.062)]
    S(P, 0.04, 'wood', bevel=0.007, name='stock')
    S([(-0.438, 0.052), (-0.455, 0.048), (-0.458, -0.066), (-0.442, -0.066)], 0.043, 'leather_d', bevel=0.003, name='buttpad')
    S([(0.4, 0.06), (0.44, 0.06), (0.447, 0.045), (0.447, 0.012), (0.4, 0.012)], 0.0415, 'black', bevel=0.003, name='forendtip')
    CY(-0.12, 0.12, 0, 0.083, 0.026, 0.026, 'gun', 10, 'receiver')
    CY(-0.17, -0.12, 0, 0.083, 0.0185, 0.0205, 'gun_d', 8, 'bolt')
    BX(-0.06, 0.06, 0.098, 0.112, 0.022, 'gun_d', name='rail')
    BX(-0.02, 0.07, 0.07, 0.092, 0.0025, 'black', x=-0.0255, name='port')
    tubep([pt(-0.024, -0.05, 0.086), pt(-0.058, -0.06, 0.078), pt(-0.074, -0.082, 0.06)], [0.0058] * 3, 'gun_l', seg=6, name='boltarm'); ball(pt(-0.077, -0.088, 0.054), 0.0155, 'gun_l', seg=8, name='boltknob')
    lat([(0, 0.0215), (0.2, 0.0215), (0.45, 0.0165), (0.64, 0.0135)], pt(0, 0.12, 0.083), pt(0, 0.76, 0.083), 'gun', seg=10, name='barrel')
    CY(0.755, 0.77, 0, 0.083, 0.0145, 0.0145, 'gun_d', 8, 'crown')
    CY(0.69, 0.725, 0, 0.083, 0.0175, 0.0175, 'gun_d', 8, 'sightbase'); BX(0.7, 0.714, 0.095, 0.108, 0.006, 'gun_d', name='fsight'); ball(pt(0, 0.707, 0.108), 0.0035, 'brass', seg=5, name='bead')
    lat([(0, 0.021), (0.025, 0.027), (0.055, 0.0195), (0.2, 0.0195), (0.245, 0.031), (0.285, 0.037), (0.31, 0.034)], pt(0, -0.07, 0.14), pt(0, 0.24, 0.14), 'gun_d', seg=12, name='scope')
    rod(pt(0, 0.238, 0.14), pt(0, 0.244, 0.14), 0.0335, 0.0335, 'glass_d', seg=12, name='objlens'); rod(pt(0, -0.074, 0.14), pt(0, -0.068, 0.14), 0.0175, 0.0175, 'glass_d', seg=10, name='eyelens')
    for f in (0.0, 0.15): BX(f, f + 0.022, 0.108, 0.125, 0.02, 'gun_l', bevel=0.002, name='mount')
    rod(pt(0, 0.075, 0.158), pt(0, 0.075, 0.178), 0.0095, None, 'gun_l', seg=8, name='turret'); rod(pt(0.019, 0.075, 0.14), pt(0.032, 0.075, 0.14), 0.0095, None, 'gun_l', seg=8, name='turret')
    guard([(-0.03, 0.012), (-0.02, -0.03), (0.02, -0.04), (0.06, -0.03), (0.075, 0.012)], 0.0062, 'gun_d')
    trigger(0.02, 0.01, 0.01, -0.022)
    BX(0.03, 0.11, 0.0, 0.013, 0.03, 'gun_d', bevel=0.002, name='floorplate')
    for f in (0.31, -0.3):
        torus_ring(pt(0, f, -0.005), (1, 0, 0), 0.011, 0.0028, 'steel_d', seg=10, tseg=4, name='swivel')
    recenter(-0.03, -0.045)

@reg
def w_rifle_assault():
    begin('W_Rifle_Assault', ['ranged', 'firearm', 'rifle', 'twohand', 'auto'], len=0.7, hands=2, dmg='very_high', ammo='rifle', ao=0.05)
    S([(-0.14, 0.1), (0.02, 0.108), (0.2, 0.108), (0.2, 0.04), (-0.14, 0.04)], 0.036, 'gun', bevel=0.006, name='receiver')
    S([(-0.13, 0.104), (-0.1, 0.12), (0.18, 0.12), (0.2, 0.104)], 0.03, 'gun', bevel=0.004, name='cover')
    CY(0.2, 0.66, 0, 0.082, 0.0125, 0.0125, 'gun_d', 8, 'barrel')
    CY(0.2, 0.5, 0, 0.114, 0.0145, 0.0145, 'gun', 8, 'gastube')
    S([(0.12, 0.04), (0.12, 0.1), (0.42, 0.097), (0.445, 0.07), (0.42, 0.04)], 0.042, 'wood', bevel=0.005, name='handguard')
    S([(0.22, 0.106), (0.22, 0.13), (0.4, 0.128), (0.42, 0.106)], 0.036, 'wood_d', bevel=0.004, name='upperguard')
    BX(0.45, 0.485, 0.068, 0.098, 0.03, 'gun_d', bevel=0.003, name='gasblock'); BX(0.455, 0.466, 0.098, 0.145, 0.006, 'gun_d', name='fsight')
    CY(0.62, 0.69, 0, 0.082, 0.0195, 0.0195, 'gun_d', 8, 'muzzle')
    S([(0.02, 0.045), (0.085, 0.045), (0.097, 0.0), (0.12, -0.045), (0.155, -0.085), (0.19, -0.105), (0.17, -0.138), (0.115, -0.118), (0.075, -0.085), (0.035, -0.045)], 0.03, 'gun_d', bevel=0.004, name='magazine')
    for (f, z) in ((0.06, 0.0), (0.085, -0.03), (0.11, -0.056)):
        for sx in (-1, 1): BX(f, f + 0.034, z - 0.003, z + 0.003, 0.003, 'gun_l', x=sx * 0.0155, name='magrib')
    S([(-0.065, 0.045), (-0.01, 0.045), (-0.025, -0.04), (-0.045, -0.1), (-0.1, -0.1), (-0.09, -0.04)], 0.033, 'wood_d', bevel=0.005, name='pgrip')
    S([(-0.14, 0.1), (-0.2, 0.097), (-0.43, 0.08), (-0.45, 0.068), (-0.44, -0.035), (-0.41, -0.045), (-0.2, 0.0), (-0.14, 0.04)], 0.04, 'wood', bevel=0.006, name='stock')
    S([(-0.445, 0.072), (-0.462, 0.066), (-0.454, -0.038), (-0.438, -0.036)], 0.042, 'gun_d', bevel=0.003, name='buttplate')
    guard([(-0.018, 0.04), (-0.022, 0.0), (0.01, -0.03), (0.06, -0.032), (0.085, 0.0), (0.09, 0.04)], 0.0065, 'gun_d')
    trigger(0.045, 0.034, 0.038, 0.002)
    BX(0.1, 0.13, 0.12, 0.132, 0.02, 'gun_d', name='rsight'); BX(0.0, 0.032, 0.094, 0.105, 0.011, 'gun_l', x=-0.0235, name='charge')
    BX(-0.11, 0.02, 0.07, 0.076, 0.004, 'gun_l', x=-0.0195, name='selector'); BX(0.01, 0.09, 0.082, 0.098, 0.0025, 'black', x=-0.0186, name='port')
    torus_ring(pt(0, 0.5, 0.058), (1, 0, 0), 0.01, 0.0026, 'steel_d', seg=8, tseg=4, name='swivel')
    for k in range(4):
        BX(0.64 + k * 0.012, 0.646 + k * 0.012, 0.0825, 0.1, 0.0045, 'black', x=0.0, name='slot')
    recenter(-0.06, -0.04)

# ============================================================================= 5. WORLD PICKUPS  (origin = ground centre, <= 0.3 m)
@reg
def w_pickup_can():
    begin('W_Pickup_Can', ['pickup', 'loot', 'food'], len=0.0, pickup=True, ao=0.03, h=0.12)
    lat([(0, 0.044), (0.004, 0.05), (0.012, 0.05), (0.016, 0.0455), (0.094, 0.0455), (0.098, 0.05), (0.106, 0.05), (0.11, 0.044)], pt(0, 0, 0), pt(0, 0, 0.11), 'tin', seg=14, name='can')
    lat([(0.02, 0.0462), (0.088, 0.0462)], pt(0, 0, 0), pt(0, 0, 0.11), 'red', seg=14, closed=False, name='label')
    lat([(0.047, 0.0466), (0.059, 0.0466)], pt(0, 0, 0), pt(0, 0, 0.11), 'paper', seg=14, closed=False, name='labelstripe')
    rod(pt(0, 0, 0.1085), pt(0, 0, 0.1105), 0.039, 0.039, 'steel_d', seg=14, name='lid')
    torus_ring(pt(0.008, 0.0, 0.113), (0, 0, 1), 0.012, 0.0028, 'steel_l', seg=10, tseg=4, name='pulltab')
    lump(pt(0.035, 0.03, 0.05), 0.014, 'rust', 0.3, 2, (1, 1, 0.5), name='rust')
    # recentre so that the can stands on z=0
@reg
def w_pickup_bottle():
    begin('W_Pickup_Bottle', ['pickup', 'loot', 'water'], len=0.0, pickup=True, ao=0.03, h=0.24)
    lat([(0, 0.026), (0.006, 0.034), (0.03, 0.036), (0.15, 0.036), (0.17, 0.03), (0.19, 0.018), (0.2, 0.0155), (0.205, 0.0)], pt(0, 0, 0), pt(0, 0, 0.205), 'plasticb', seg=12, name='body')
    lat([(0.052, 0.0372), (0.13, 0.0372)], pt(0, 0, 0), pt(0, 0, 0.205), 'white', seg=12, closed=False, name='label')
    lat([(0.082, 0.0376), (0.1, 0.0376)], pt(0, 0, 0), pt(0, 0, 0.205), 'blue', seg=12, closed=False, name='labelband')
    for z in (0.018, 0.03): lat([(z, 0.0345), (z + 0.004, 0.0372)], pt(0, 0, 0), pt(0, 0, 0.205), 'glass_d', seg=12, closed=False, name='rib')
    lat([(0, 0.019), (0.004, 0.0195), (0.022, 0.0195), (0.026, 0.0185)], pt(0, 0, 0.2), pt(0, 0, 0.226), 'blue_d', seg=10, name='cap')
@reg
def w_pickup_bandage():
    begin('W_Pickup_Bandage', ['pickup', 'loot', 'medical'], len=0.0, pickup=True, ao=0.03, h=0.09)
    ribbed(pt(-0.04, 0, 0.045), pt(0.04, 0, 0.045), 0.045, 7, ('fabric', 'fabric_d'), bump=0.05, seg=14, up=(0, 0, 1))
    rod(pt(-0.0405, 0, 0.045), pt(-0.0395, 0, 0.045), 0.02, 0.02, 'fabric_d', seg=10, name='hole'); rod(pt(0.0395, 0, 0.045), pt(0.0405, 0, 0.045), 0.02, 0.02, 'fabric_d', seg=10, name='hole')
    slab([(-0.04, 0.035), (0.04, 0.035), (0.04, 0.17), (-0.04, 0.17)], 0.005, 'fabric', 'XF', c=0.0035, bevel=0.0, name='tail')
    slab([(-0.04, 0.12), (0.04, 0.12), (0.04, 0.137), (-0.04, 0.137)], 0.0058, 'red', 'XF', c=0.0037, bevel=0.0, name='tailstripe')
    slab([(-0.04, 0.045), (0.04, 0.045), (0.04, 0.056), (-0.04, 0.056)], 0.0058, 'red', 'XF', c=0.0037, bevel=0.0, name='tailstripe')
    rod(pt(-0.012, 0.0, 0.0955), pt(0.012, 0.0, 0.0955), 0.0045, None, 'steel_l', seg=5, name='clip')
@reg
def w_pickup_bullets():
    begin('W_Pickup_Bullets', ['pickup', 'loot', 'ammo'], len=0.0, pickup=True, ao=0.03, h=0.07)
    bx((0.13, 0.075, 0.045), pt(0, 0, 0.0225), 'paper', bevel=0.005, seg=1, name='box')
    bx((0.1, 0.002, 0.026), pt(0, 0.0381, 0.026), 'orange', bevel=0.0, name='labelF'); bx((0.1, 0.002, 0.026), pt(0, -0.0381, 0.026), 'orange', bevel=0.0, name='labelB')
    bx((0.066, 0.004, 0.012), pt(0, 0.0382, 0.028), 'black', bevel=0.0, name='labeltext')
    rnd = random.Random(3)
    def cart(x, f, z=0.0, tilt=None):
        d = Vector((0, 0, 1)) if tilt is None else Vector(tilt).normalized()
        p0 = Vector(pt(x, f, z)); 
        lat([(0, 0.0112), (0.044, 0.0112), (0.052, 0.0098), (0.056, 0.0098)], p0, p0 + d * 0.056, 'brass', seg=8, name='case')
        lat([(0, 0.0098), (0.012, 0.0085), (0.024, 0.0045), (0.03, 0.001)], p0 + d * 0.056, p0 + d * 0.086, 'copper', seg=8, name='tip')
    for (x, f) in ((-0.075, 0.1), (-0.05, 0.12), (-0.02, 0.105), (0.01, 0.125)): cart(x, f)
    d = Vector((0.9, 0.3, 0.0)); 
    for (x, f, a) in ((0.07, 0.1, 0.3), (0.095, 0.075, -0.6), (0.06, 0.13, 1.2)):
        dd = (math.cos(a), -math.sin(a), 0.0); p0 = Vector(pt(x, f, 0.0112)) - Vector(dd) * 0.04
        lat([(0, 0.0112), (0.044, 0.0112), (0.052, 0.0098), (0.056, 0.0098)], p0, p0 + Vector(dd) * 0.056, 'brass', seg=8, name='case')
        lat([(0, 0.0098), (0.012, 0.0085), (0.024, 0.0045), (0.03, 0.001)], p0 + Vector(dd) * 0.056, p0 + Vector(dd) * 0.086, 'copper', seg=8, name='tip')
@reg
def w_pickup_rope():
    begin('W_Pickup_Rope', ['pickup', 'loot', 'material'], len=0.0, pickup=True, ao=0.03, h=0.09)
    pts = []; n = 54; turns = 2.7
    for i in range(n + 1):
        t = i / n; a = turns * 2 * math.pi * t; r = 0.058 + 0.065 * t; z = 0.0155 + 0.012 * math.sin(t * 9) * 0 + 0.0295 * (math.floor(t * 3) / 3 if False else t * 0.9)
        pts.append((r * math.cos(a), r * math.sin(a), z))
    ob = tubep(pts, [0.0155] * len(pts), 'cord', seg=6, name='coil')
    ob.data.materials.append(M('cord_d'))
    for p in ob.data.polygons:
        k = p.index // 6
        p.material_index = 1 if (k < n and k % 4 < 2) else 0
    tubep([pts[-1], (pts[-1][0] + 0.07, pts[-1][1] + 0.05, 0.0155), (pts[-1][0] + 0.12, pts[-1][1] - 0.02, 0.0125)], [0.0155, 0.0145, 0.012], 'cord', seg=6, name='tail')
    tubep([pts[0], (pts[0][0] - 0.02, pts[0][1] + 0.0, 0.05), (pts[0][0] + 0.0, pts[0][1] + 0.03, 0.06)], [0.0155, 0.0145, 0.013], 'cord_d', seg=6, name='tailin')
@reg
def w_pickup_scrap():
    begin('W_Pickup_Scrap', ['pickup', 'loot', 'material', 'metal'], len=0.0, pickup=True, ao=0.03, h=0.12)
    a = slab([(-0.1, -0.06), (0.09, -0.08), (0.12, 0.05), (-0.07, 0.09)], 0.012, 'steel_d', 'XF', c=0.007, bevel=0.002, name='plate')
    b = slab([(-0.05, -0.03), (0.07, -0.02), (0.09, 0.06), (-0.04, 0.07)], 0.01, 'rust', 'XF', c=0.0, bevel=0.002, name='plate2'); b.rotation_euler = (0.18, -0.12, 0.5); b.location = (0.01, 0.0, 0.032)
    rod(pt(-0.12, -0.04, 0.03), pt(0.04, 0.05, 0.03), 0.024, None, 'steel', seg=9, name='pipe'); rod(pt(0.04, 0.05, 0.03), pt(0.048, 0.054, 0.03), 0.024, 0.021, 'rust_d', seg=9, name='pipeend')
    # gear
    n = 9; pts = []
    for k in range(n):
        for (da, rr) in ((-0.30, 0.046), (-0.17, 0.062), (0.17, 0.062), (0.30, 0.046)): 
            ang = 2 * math.pi * k / n + da * 2 * math.pi / n; pts.append((rr * math.cos(ang), rr * math.sin(ang)))
    g = slab(pts, 0.016, 'steel', 'XF', c=0.0, bevel=0.0, name='gear'); g.rotation_euler = (0.25, 0.3, 0.2); g.location = (0.02, 0.07, 0.07)
    h = rod((0, 0, -0.012), (0, 0, 0.012), 0.017, None, 'iron', seg=8, name='hub'); h.rotation_euler = (0.25, 0.3, 0.2); h.location = (0.02, 0.07, 0.07)
    nt = rod(pt(-0.07, 0.07, 0.015), pt(-0.07, 0.07, 0.03), 0.02, None, 'steel_l', seg=6, sm=False, name='nut')
    rod(pt(-0.13, 0.02, 0.012), pt(-0.07, 0.04, 0.012), 0.008, None, 'steel_l', seg=6, name='bolt')
    lump(pt(0.09, -0.06, 0.02), 0.03, 'rust', 0.35, 4, (1, 1, 0.55), flat=True, name='chunk'); lump(pt(-0.02, 0.0, 0.015), 0.04, 'rust_d', 0.3, 7, (1, 1, 0.35), flat=True, name='chunk')

#__MORE__

# ============================================================================= export
def _tri_count(m):
    n = 0
    for o in m.meshes():
        o.data.calc_loop_triangles(); n += len(o.data.loop_triangles)
    return n

def run(only=None):
    new_scene()
    names = only or list(REG.keys())
    for nm in names:
        REG[nm]()
    bpy.context.view_layer.update()
    for m in MODELS:
        ys = [(o.matrix_world @ v.co).y for o in m.meshes() for v in o.data.vertices]
        zs = [(o.matrix_world @ v.co).z for o in m.meshes() for v in o.data.vertices]
        if not m.meta.get('pickup'):
            m.meta['len'] = round(-min(ys), 3); m.meta['back'] = round(max(ys), 3)
        m.meta['top'] = round(max(zs), 3); m.meta['bottom'] = round(min(zs), 3)
    for m in MODELS:
        ao = m.meta.pop('ao', 0.075) if 'ao' in m.meta else 0.075
        grad = 0.0 if not m.meta.get('pickup') else 0.12
        bake_colors(m, ao=0.6, ao_dist=ao, rays=12, gradient=grad, noise=0.035, hue_jitter=0.008)
    path = OUT_GLB if not only else PREV_GLB
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if only: export_preview(MODELS, path)
    man = export_models(MODELS, path, spacing=3.0, bake=False, meta_path='/tmp/weapons/_kitmeta.json') if not only else {m.name: dict(tags=m.tags, size=[0, 0, 0], polys=0) for m in MODELS}
    tri = 0
    for m in MODELS:
        t = _tri_count(m); man[m.name]['polys'] = t; tri += t
    print('TOTAL tris', tri, 'models', len(MODELS))
    for m in MODELS: print('  %-22s tris %5d  size %s' % (m.name, man[m.name]['polys'], man[m.name]['size']))
    if not only:
        out = {}
        for k, v in man.items():
            e = dict(tags=v['tags'], len=v.get('len', 0), size=v['size'], polys=v['polys'])
            for kk, vv in v.items():
                if kk not in ('collider', 'tags', 'size', 'polys', 'len'): e[kk] = vv
            out[k] = e
        out2 = dict(out); out2['models'] = out
        json.dump(out2, open(os.path.splitext(OUT_GLB)[0] + '.json', 'w'), indent=1)
    fix_lamp_names(path)

def export_preview(models, path, lift=None):
    lift = 0.0
    """preview only: lifts everything above the viewer's ground plane (grip origin is at z=0)."""
    for i, m in enumerate(models):
        m.root.location = (i * 3.0, 0, lift if not m.meta.get('pickup') else 0.0); m.root.rotation_euler = (0, 0, 0)
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action='DESELECT')
    for m in models:
        m.root.select_set(True)
        for o in m.parts: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=False, export_yup=True,
                              export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True, export_all_vertex_colors=False,
                              export_materials='EXPORT', export_cameras=False, export_lights=False, export_extras=False, export_animations=False)

def fix_lamp_names(path):
    """Blender suffixes duplicate node names (.001); the game looks up `Lamp_Light` exactly -> rename in the GLB JSON chunk."""
    b = open(path, 'rb').read(); ln = struct.unpack('<I', b[12:16])[0]; js = json.loads(b[20:20 + ln].decode('utf8'))
    ch = False
    for n in js.get('nodes', []):
        if n.get('name', '').startswith('Lamp_Light'): n['name'] = 'Lamp_Light'; ch = True
    if not ch: return
    jb = json.dumps(js, separators=(',', ':')).encode('utf8'); jb += b' ' * ((4 - len(jb) % 4) % 4)
    rest = b[20 + ln:]; total = 12 + 8 + len(jb) + len(rest)
    open(path, 'wb').write(b[:8] + struct.pack('<I', total) + struct.pack('<I', len(jb)) + b[16:20] + jb + rest)

if __name__ == '__main__':
    os.makedirs('/tmp/weapons', exist_ok=True)
    args = [a for a in sys.argv[1:] if not a.startswith('-')]
    only = [s for s in args[0].split(',')] if args else None
    run(only)
