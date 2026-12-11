"""
Gravewave 3D - ZOMBIES: 10 skinned variants (Z_*) sharing ONE Rig + clips Idle/Walk/Run/Attack/Hit/Death.
Run:  /home/claude/bpyenv/bin/python build_zombies.py            (full build -> 3d/models/zombies.glb + zombies.json)
      ZOMBIE_ONLY=Walker_A,Brute /home/claude/bpyenv/bin/python build_zombies.py   (subset -> /tmp/zombies/test.glb, quick iteration)

Design notes
 * Everything is authored in rig space (rig height 1.8 m, feet on z=0, front = -Y).  Body parts are lofted rings (see loft()).
 * One skinned mesh per variant; shared materials with EXACT role names: skin, shirt, pants, hair, cloth, glow_eye(_red/_yellow).
   Variant colours (skin tone, camo, hi-vis, stains, patches...) live in COLOR_0 = AO x per-vertex tint, material base colours are pale,
   so the game can still multiply-tint a role per instance.
 * Per-vertex weights are written by small z-based functions (smooth blends at hip/knee/elbow/wrist/waist/neck), then all parts are joined.
 * Animations are procedural; feet are auto-grounded with a sphere/point FK probe (Hips_loc), so nothing sinks in the floor.
"""
import sys, os, math, json, random
sys.path.insert(0, '/home/claude/the-ii-zombie-game/tools/blender3d/v2')
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix, Euler
from gw_kit import *
from gw_char import *

OUT_GLB = '/home/claude/the-ii-zombie-game/3d/models/zombies.glb'
OUT_JSON = '/home/claude/the-ii-zombie-game/3d/models/zombies.json'
ONLY = [s for s in os.environ.get('ZOMBIE_ONLY', '').split(',') if s]
if ONLY:
    OUT_GLB = '/tmp/zombies/test.glb'; OUT_JSON = '/tmp/zombies/test.json'
    os.makedirs('/tmp/zombies', exist_ok=True)
AO_RAYS = int(os.environ.get('ZOMBIE_RAYS', '12'))

# ======================================================================================= small math helpers
def clamp(x, a=0.0, b=1.0): return a if x < a else (b if x > b else x)
def sst(a, b, x):
    """smoothstep from a to b (works when a > b)."""
    if a == b: return 0.0
    t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t)
def lerp(a, b, t): return a + (b - a) * t
def pw(pts, x):
    if x <= pts[0][0]: return pts[0][1]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x <= x1: return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return pts[-1][1]
def bump(z, c, w): return max(0.0, 1.0 - ((z - c) / w) ** 2)

def _h(ix, iy, iz):
    n = (ix * 73856093) ^ (iy * 19349663) ^ (iz * 83492791); n &= 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65535.0
def vnoise(x, y, z):
    ix, iy, iz = math.floor(x), math.floor(y), math.floor(z); fx, fy, fz = x - ix, y - iy, z - iz
    fx, fy, fz = [t * t * (3 - 2 * t) for t in (fx, fy, fz)]
    def l(a, b, t): return a + (b - a) * t
    c = lambda dx, dy, dz: _h(ix + dx, iy + dy, iz + dz)
    return l(l(l(c(0, 0, 0), c(1, 0, 0), fx), l(c(0, 1, 0), c(1, 1, 0), fx), fy), l(l(c(0, 0, 1), c(1, 0, 1), fx), l(c(0, 1, 1), c(1, 1, 1), fx), fy), fz)

# ======================================================================================= colour helpers (linear triples)
L = hex2lin
def mixl(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def mulc(a, f): return tuple(min(1.0, a[i] * f) for i in range(3))

def T_skin(base, dark=None, alt=None, seed=0.0, scale=8.0, amt=1.0):
    """Skin colour with darker bruise/vein patches and an alternate-hue (yellow/green) patch layer."""
    b = L(base); d = L(dark) if dark else mulc(b, 0.55); a = L(alt) if alt else mixl(b, L('#b3a15a'), 0.5)
    def f(p):
        n1 = vnoise(p.x * scale + seed, p.y * scale, p.z * scale); n2 = vnoise(p.x * scale * 1.9 + 9.1, p.y * scale * 1.9 + seed, p.z * scale * 1.9)
        c = mixl(b, d, sst(0.56, 0.82, n1) * amt); c = mixl(c, a, sst(0.58, 0.8, n2) * 0.8 * amt); return c
    return f
def T_cloth(base, dark=None, seed=0.0, scale=6.0, grime=0.5, ztop=1.6):
    """Cloth colour with dirt noise + darker towards the ground (hems are filthy)."""
    b = L(base); d = L(dark) if dark else mulc(b, 0.45)
    def f(p):
        n = vnoise(p.x * scale + seed, p.y * scale, p.z * scale * 0.8)
        g = clamp((1.0 - p.z / ztop)) ** 1.5 * grime
        return mixl(mixl(b, d, sst(0.5, 0.85, n) * 0.8), d, g)
    return f
def T_grad(top, bot, z0, z1):
    a = L(top); b = L(bot)
    return lambda p: mixl(b, a, sst(z0, z1, p.z))
def T_camo(cols, scale=9.0, seed=0.0):
    cs = [L(c) for c in cols]
    def f(p):
        n = vnoise(p.x * scale + seed, p.y * scale * 0.9, p.z * scale) * 0.7 + vnoise(p.x * scale * 2.1, p.y * scale * 2.1 + seed, p.z * scale * 2.1) * 0.3
        i = 0 if n < 0.42 else (1 if n < 0.55 else (2 if n < 0.68 else 3)); return cs[min(i, len(cs) - 1)]
    return f

# ======================================================================================= materials
ROLE_BASE = dict(skin='#ebe6cf', shirt='#f2f2f2', pants='#f2f2f2', hair='#f2f2f2', cloth='#f2f2f2')
MAT = {}; BASE_LIN = {}
def make_mats():
    MAT.clear()
    for r, h in ROLE_BASE.items(): MAT[r] = mat(r, h, rough=0.88); BASE_LIN[r] = L(h)
    MAT['glow_eye'] = mat('glow_eye', '#243307', emit='#c8ff3c', estr=4.0)
    MAT['glow_eye_red'] = mat('glow_eye_red', '#3a0a05', emit='#ff4a28', estr=4.0)
    MAT['glow_eye_yellow'] = mat('glow_eye_yellow', '#3a3005', emit='#ffd83a', estr=4.0)
    for g in ('glow_eye', 'glow_eye_red', 'glow_eye_yellow'): BASE_LIN[g] = (1.0, 1.0, 1.0)

# ======================================================================================= geometry primitives
def mk(name, bm, smooth_=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth_
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob

def place(ob, M=None):
    """Bake the object's own transform (+ optional extra matrix M applied after it) into the mesh."""
    A = ob.matrix_basis.copy()
    if M is not None: A = M @ A
    ob.data.transform(A); ob.matrix_basis = Matrix.Identity(4)
    return ob

def R(z, rx, ry=None, cx=0.0, cy=0.0, dz=0.0):
    return dict(z=z, rx=rx, ry=rx if ry is None else ry, cx=cx, cy=cy, dz=dz)

def jag(n, amp, seed=0, notch=0.35):
    """Sawtooth hem offsets for a ring of n verts: long 'teeth' hanging down (negative z) and short notches."""
    rnd = random.Random(seed); out = []
    for k in range(n):
        out.append(-amp * (0.55 + 0.45 * rnd.random()) if k % 2 == 0 else amp * notch * rnd.random())
    return out

def loft(name, rings, seg=8, caps=(True, True), sq=2.0, smooth_=True, noise=0.0, seed=0, ang0=0.0, M=None):
    """Loft elliptical (or superelliptical, sq>2 = boxier) rings stacked along z. Rings = [R(z, rx, ry, cx, cy, dz)].
    dz may be a number, a list of seg offsets (jagged hems) or a function of the angle."""
    rng = random.Random(seed); rs = list(rings)
    if rs[-1]['z'] < rs[0]['z']: rs.reverse()
    bm = bmesh.new(); vr = []
    for r in rs:
        dz = r.get('dz', 0.0); row = []
        for k in range(seg):
            th = ang0 + 2 * math.pi * k / seg; c = math.cos(th); s = math.sin(th)
            if sq != 2.0: c = math.copysign(abs(c) ** (2.0 / sq), c); s = math.copysign(abs(s) ** (2.0 / sq), s)
            d = dz[k] if isinstance(dz, (list, tuple)) else (dz(th) if callable(dz) else dz)
            nz = 1 + (rng.random() - 0.5) * 2 * noise if noise else 1.0
            row.append(bm.verts.new((r['cx'] + r['rx'] * c * nz, r['cy'] + r['ry'] * s * nz, r['z'] + d)))
        vr.append(row)
    for i in range(len(vr) - 1):
        for k in range(seg):
            a, b, c, d = vr[i][k], vr[i][(k + 1) % seg], vr[i + 1][(k + 1) % seg], vr[i + 1][k]
            try: bm.faces.new((a, b, c, d))
            except ValueError: pass
    if caps[0]: bm.faces.new(vr[0][::-1])
    if caps[1]: bm.faces.new(vr[-1])
    ob = mk(name, bm, smooth_)
    if M is not None: place(ob, M)
    return ob

def cones(name, items, seg=3, smooth_=False):
    """Many small cones/pyramids/claws/teeth/spikes in one mesh. items = [(base_centre, tip, base_radius), ...]"""
    bm = bmesh.new()
    for (b, t, r) in items:
        b = Vector(b); t = Vector(t); ax = (t - b)
        if ax.length < 1e-6: continue
        ax = ax.normalized(); u = ax.cross(Vector((0, 0, 1)) if abs(ax.z) < 0.9 else Vector((1, 0, 0))).normalized(); v = ax.cross(u)
        ring = [bm.verts.new(b + (u * math.cos(2 * math.pi * k / seg) + v * math.sin(2 * math.pi * k / seg)) * r) for k in range(seg)]
        tip = bm.verts.new(t)
        for k in range(seg):
            try: bm.faces.new((ring[k], ring[(k + 1) % seg], tip))
            except ValueError: pass
        try: bm.faces.new(ring[::-1])
        except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mk(name, bm, smooth_)

def ell(name, c, r, seg=6, rot=(0, 0, 0), smooth_=True):
    """Ellipsoid. r = (rx, ry, rz)."""
    ob = sphere(name, 1.0, (0, 0, 0), None, seg=seg, scale=r, smooth=smooth_, rot=rot); ob.location = c; return ob

def strand(name, pts, radii, seg=3, cap=True):
    return tube(name, pts, radii, None, seg=seg, smooth=True, cap=cap)

# ======================================================================================= zombie assembly
BODY_DEF = dict(tw=1.0, td=1.0, aw=1.0, lw=1.0, lean=7.0, hump=0.0, belly=0.0, hs=1.0, hw=1.0, hfwd=0.045, hpitch=8.0, jaw=24.0,
                shl=0.0, shr=0.0, eye='glow_eye', skin='#93a483', skin_dark='#5d6a55', skin_alt='#b0a765', seed=1.0, claw=1.0, tdz=0.0)

class Zed:
    def __init__(self, name, **sp):
        self.name = name; self.sp = dict(BODY_DEF); self.sp.update(sp); self.items = []
        h = self.sp
        P = Vector((0, -h['hfwd'], 1.58))
        self.Mh = (Matrix.Translation(P) @ Matrix.Rotation(math.radians(h['hpitch']), 4, 'X') @
                   Matrix.Diagonal((h['hs'] * h['hw'], h['hs'], h['hs'], 1.0)))
        self.skin = T_skin(h['skin'], h['skin_dark'], h['skin_alt'], seed=h['seed'] * 3.7)
    def add(self, ob, role, tint, w):
        """role = material role; tint = hex | callable(Vector)->linear rgb; w = bone name | callable(Vector)->{bone: weight}"""
        self.items.append(dict(ob=ob, role=role, tint=tint, w=w)); return ob
    def skinp(self, ob, w, tint=None):
        return self.add(ob, 'skin', tint or self.skin, w)

# ---------------------------------------------------------------------------------------- weight functions
def W_torso(p):
    z = p.z; a = sst(0.97, 1.13, z); b = sst(1.17, 1.33, z); c = sst(1.43, 1.53, z)
    return {'Hips': 1 - a, 'Spine': a * (1 - b), 'Chest': a * b * (1 - c), 'Neck': a * b * c}
def W_neck(p):
    z = p.z; a = sst(1.44, 1.52, z); b = sst(1.55, 1.63, z)
    return {'Chest': 1 - a, 'Neck': a * (1 - b), 'Head': b}
def W_arm(s):
    def f(p):
        z = p.z; wc = sst(1.40, 1.52, z) * 0.45; wu = sst(1.07, 1.19, z); wh = sst(0.93, 0.85, z); r = 1 - wc
        return {'Chest': wc, 'UpperArm_' + s: r * wu, 'LowerArm_' + s: r * (1 - wu) * (1 - wh), 'Hand_' + s: r * (1 - wu) * wh}
    return f
def W_leg(s):
    def f(p):
        z = p.z; wh = sst(0.84, 0.99, z); wu = sst(0.43, 0.57, z); wf = sst(0.12, 0.05, z) * 0.35
        return {'Hips': wh, 'UpperLeg_' + s: (1 - wh) * wu, 'LowerLeg_' + s: (1 - wh) * (1 - wu) * (1 - wf), 'Foot_' + s: (1 - wh) * (1 - wu) * wf}
    return f
def W_foot(s):
    def f(p):
        wl = sst(0.075, 0.15, p.z) * 0.6; return {'Foot_' + s: 1 - wl, 'LowerLeg_' + s: wl}
    return f
def W_skirt(zhem=0.3, reach=0.75):
    """long garment (coat/robe/dress): torso weights above the hips, below them a blend of Hips and the legs (left/right split by x)."""
    def f(p):
        z = p.z
        if z > 1.0: return W_torso(p)
        wl = reach * sst(1.0, zhem, z) ; side = sst(-0.07, 0.07, p.x)
        wk = sst(0.6, 0.3, z) * 0.5   # lower portion also follows the shins a little
        d = {'Hips': 1 - wl, 'UpperLeg_L': wl * side * (1 - wk), 'UpperLeg_R': wl * (1 - side) * (1 - wk), 'LowerLeg_L': wl * side * wk, 'LowerLeg_R': wl * (1 - side) * wk}
        if z > 0.92:
            t = sst(1.0, 0.92, z); b = W_torso(p); d = {k: d.get(k, 0) * t + b.get(k, 0) * (1 - t) for k in set(d) | set(b)}
        return d
    return f
def W_head(p): return {'Head': 1.0}
def W_hair_long(ztop=1.5, zbot=1.22):
    """long hair hanging behind the neck: top follows the head, tips follow the chest."""
    def f(p):
        t = sst(ztop, zbot, p.z); return {'Head': 1 - t, 'Chest': t}
    return f

# ---------------------------------------------------------------------------------------- body shape tables
TORSO = [(0.86, .150, .112), (0.95, .165, .124), (1.06, .150, .114), (1.18, .156, .118), (1.30, .180, .134), (1.40, .192, .138), (1.47, .172, .118), (1.53, .100, .085)]
def torso_R(z, sp, infl=0.0, dz=0.0):
    rx = pw([(a, b) for a, b, c in TORSO], z) * sp['tw']; ry = pw([(a, c) for a, b, c in TORSO], z) * sp['td']
    cy = -math.tan(math.radians(sp['lean'])) * max(0.0, z - 0.95)
    back = sp['hump'] * bump(z, 1.40, 0.13); front = sp['belly'] * bump(z, 1.10, 0.22)
    return R(z, rx + infl, ry + infl + (back + front) / 2, 0.0, cy + (back - front) / 2, dz)

ARM_CX = [(0.74, .29), (0.88, .28), (1.13, .25), (1.43, .21), (1.62, .21)]
def arm_cx(z, s): return s * pw(ARM_CX, z)
def arm_cy(z): return -0.012 - 0.05 * clamp((1.43 - z) / 0.7)
ARM_RAD = [(0.88, .034), (0.96, .039), (1.06, .044), (1.13, .045), (1.20, .048), (1.32, .054), (1.40, .060), (1.455, .056), (1.49, .028)]
def arm_R(z, sp, s, infl=0.0, dz=0.0, rmul=1.0):
    r = pw(ARM_RAD, z) * sp['aw'] * rmul + infl; sx = 1 if s == 'L' else -1
    return R(z, r, r * 0.95, arm_cx(z, sx), arm_cy(z), dz)
def arm_rings(sp, s, z0=0.90, z1=1.49, infl=0.0, rmul=1.0, dz0=0.0, dz1=0.0, zs=None):
    zs = zs or [z for z in (0.90, 0.98, 1.06, 1.13, 1.20, 1.32, 1.40, 1.455, 1.49) if z0 - 1e-6 <= z <= z1 + 1e-6]
    rs = [arm_R(z, sp, s, infl, 0.0, rmul) for z in zs]; rs[0]['dz'] = dz0; rs[-1]['dz'] = dz1; return rs

LEG_RAD = [(0.10, .043), (0.16, .045), (0.28, .052), (0.42, .062), (0.50, .066), (0.58, .072), (0.74, .086), (0.88, .092), (0.98, .092)]
def leg_R(z, sp, s, infl=0.0, dz=0.0, rmul=1.0):
    r = pw(LEG_RAD, z) * sp['lw'] * rmul + infl; sx = 1 if s == 'L' else -1
    return R(z, r, r * 0.97, sx * 0.1, 0.0, dz)
def leg_rings(sp, s, z0=0.10, z1=0.98, infl=0.0, rmul=1.0, dz0=0.0, dz1=0.0, zs=None):
    zs = zs or [z for z in (0.10, 0.16, 0.28, 0.42, 0.50, 0.58, 0.74, 0.88, 0.98) if z0 - 1e-6 <= z <= z1 + 1e-6]
    rs = [leg_R(z, sp, s, infl, 0.0, rmul) for z in zs]; rs[0]['dz'] = dz0; rs[-1]['dz'] = dz1; return rs

# ---------------------------------------------------------------------------------------- body part builders (all add to the Zed)
def add_torso_skin(Z, name='torso', z0=0.86, z1=1.53, infl=0.0):
    zs = [z for z in (0.86, 0.95, 1.06, 1.18, 1.30, 1.40, 1.47, 1.53) if z0 - 1e-6 <= z <= z1 + 1e-6]
    ob = loft(Z.name + name, [torso_R(z, Z.sp, infl) for z in zs], seg=10, sq=2.4, noise=0.012, seed=3)
    return Z.skinp(ob, W_torso)

def add_neck(Z, tint=None):
    sp = Z.sp
    ob = loft(Z.name + 'neck', [R(1.44, .056 * sp['tw'], .052, 0, -0.012), R(1.53, .048, .046, 0, -0.025), R(1.62, .05, .048, 0, -0.04)], seg=8)
    return Z.skinp(ob, W_neck, tint)

def add_arm_skin(Z, s, z0=0.90, z1=1.49, **kw):
    ob = loft(Z.name + 'arm' + s, arm_rings(Z.sp, s, z0, z1, **kw), seg=8, noise=0.01, seed=11 if s == 'L' else 12)
    return Z.skinp(ob, W_arm(s))

def add_leg_skin(Z, s, z0=0.10, z1=0.98, **kw):
    ob = loft(Z.name + 'leg' + s, leg_rings(Z.sp, s, z0, z1, **kw), seg=8, noise=0.01, seed=21 if s == 'L' else 22)
    return Z.skinp(ob, W_leg(s))

def add_hand(Z, s, role='skin', tint=None, curl=1.0, scale=1.0, claws=True, fist=False):
    """Hand = flat palm + 4 long clawed fingers + thumb (fingers curl inward). fist=True makes a big closed fist (brute)."""
    sx = 1 if s == 'L' else -1; sp = Z.sp; sc = scale * (0.5 + 0.5 * sp['aw'])
    xc = arm_cx(0.84, sx); yc = arm_cy(0.84) - 0.004; wf = 'Hand_' + s; tint = tint or Z.skin
    if fist:
        ob = loft(Z.name + 'fist' + s, [R(0.90, .030 * sc, .036 * sc, xc, yc), R(0.84, .05 * sc, .062 * sc, xc, yc - 0.004), R(0.74, .054 * sc, .066 * sc, xc, yc - 0.012), R(0.66, .04 * sc, .05 * sc, xc, yc - 0.014)], seg=8, noise=0.03, seed=5)
        Z.add(ob, role, tint, wf); return
    palm = loft(Z.name + 'palm' + s, [R(0.905, .022 * sc, .034 * sc, xc, yc), R(0.84, .025 * sc, .043 * sc, xc, yc - 0.002), R(0.785, .02 * sc, .039 * sc, xc, yc - 0.004)], seg=6)
    Z.add(palm, role, tint, wf)
    fl = [.074, .088, .082, .064]; yo = [-.027, -.009, .009, .026]; items = []
    for i in range(4):
        L_ = fl[i] * scale * sp['claw']; y0 = yc + yo[i] * sc; z0 = 0.79
        pts = [(xc, y0, z0), (xc - sx * .004 * curl, y0 - .002, z0 - .45 * L_), (xc - sx * .017 * curl, y0 - .006, z0 - .82 * L_), (xc - sx * .036 * curl, y0 - .010, z0 - L_)]
        items.append(strand(Z.name + f'f{s}{i}', pts, [.0105 * sc, .009 * sc, .0068 * sc, .0022], seg=3))
    th = [(xc - sx * .004, yc - .040 * sc, .865), (xc - sx * .012 * curl, yc - .060 * sc, .83), (xc - sx * .026 * curl, yc - .068 * sc, .80), (xc - sx * .040 * curl, yc - .068 * sc, .775)]
    items.append(strand(Z.name + f'th{s}', th, [.012 * sc, .0105 * sc, .0085 * sc, .003], seg=3))
    ob = join(items, Z.name + 'fing' + s); Z.add(ob, role, tint, wf)

def add_shoe(Z, s, role='cloth', tint='#2a2522', height=1.0, long_=1.0, wide=1.0, name='shoe', toe=0.0):
    sx = 1 if s == 'L' else -1; k = long_
    rings = [R(-0.075 * k, .036 * wide, .040 * height), R(-0.04 * k, .046 * wide, .052 * height, 0, 0.0), R(0.03 * k, .050 * wide, .042 * height), R(0.11 * k, .052 * wide, .034 * height),
             R(0.18 * k, .040 * wide, .028 * height), R(0.215 * k, .022 * wide, .020 * height)]
    cys = [0.050, 0.056, 0.044, 0.036, 0.030, 0.026 + toe]
    for r, c in zip(rings, cys): r['cy'] = c
    M = Matrix.Translation((sx * 0.1, 0, 0)) @ Matrix.Rotation(math.radians(90), 4, 'X')
    ob = loft(Z.name + name + s, rings, seg=8, M=M)
    return Z.add(ob, role, tint, W_foot(s))

def add_foot_bare(Z, s, big=1.0):
    return add_shoe(Z, s, 'skin', Z.skin, height=0.8 * big, long_=1.0, wide=0.85 * big, name='foot')

# ---------------------------------------------------------------------------------------- head
def add_head(Z, teeth=True, mouth_dark='#3a1414', eye_size=1.0, brow=1.0, nose=1.0, ears=True, jaw_extra=0.0, tongue=False, socket='#3a3640', teeth_col='#e4dcb8', tilt_eyes=0.0, skull_tint=None):
    sp = Z.sp; Mh = Z.Mh; skull_t = skull_tint or Z.skin
    jaw = math.radians(sp['jaw'] + jaw_extra); Hh = Vector((0, 0.05, 0.14))
    Mj = Mh @ Matrix.Translation(Hh) @ Matrix.Rotation(jaw, 4, 'X') @ Matrix.Translation(-Hh); Z.Mj = Mj
    # skull (open at the bottom, closed by the dark mouth interior)
    sk = loft(Z.name + 'skull', [R(0.13, .098, .092), R(0.18, .118, .108), R(0.23, .124, .115), R(0.28, .115, .112, 0, 0.002), R(0.33, .088, .095, 0, 0.006), R(0.36, .045, .055, 0, 0.008)],
              seg=10, caps=(False, True), sq=2.3, noise=0.012, seed=int(sp['seed'] * 7), M=Mh)
    Z.add(sk, 'skin', skull_t, W_head)
    mi = loft(Z.name + 'mouth', [R(0.075, .075, .07, 0, 0.0), R(0.135, .093, .087, 0, 0.0)], seg=10, caps=(True, True), M=Mh)
    Z.add(mi, 'skin', mouth_dark, W_head)
    jw = loft(Z.name + 'jaw', [R(0.03, .045, .052, 0, -0.04), R(0.06, .068, .074, 0, -0.026), R(0.098, .09, .087, 0, -0.008), R(0.135, .098, .09, 0, 0.0)], seg=10, caps=(True, False), sq=2.3, M=Mj)
    Z.add(jw, 'skin', skull_t, W_head)
    jc = loft(Z.name + 'jawfloor', [R(0.118, .082, .076, 0, -0.004), R(0.122, .082, .076, 0, -0.004)], seg=10, caps=(True, True), M=Mj)   # dark mouth floor inside the jaw
    Z.add(jc, 'skin', '#2a0e0e' if not tongue else '#8a3a3a', W_head)
    if teeth:
        up = []; lo = []
        for i, a in enumerate((-62, -34, -11, 11, 34, 62)):
            th = math.radians(270 + a); x = math.cos(th) * 0.088; y = math.sin(th) * 0.082
            ln = 0.030 if i in (2, 3) else 0.022; up.append(((x, y, 0.133), (x * 0.98, y * 0.98, 0.133 - ln), 0.0125))
            if i in (1, 4): lo.append(((x * 0.98, y * 0.98, 0.128), (x * 0.98, y * 0.98, 0.128 + 0.024), 0.011))
            elif i in (0, 2, 5): lo.append(((x * 0.98, y * 0.98, 0.128), (x * 0.98, y * 0.98, 0.128 + 0.018), 0.010))
        t1 = cones(Z.name + 'teethU', up, seg=3); place(t1, Mh); Z.add(t1, 'skin', teeth_col, W_head)
        t2 = cones(Z.name + 'teethL', lo, seg=3); place(t2, Mj); Z.add(t2, 'skin', teeth_col, W_head)
    # eyes: dark sockets + glowing eyes under a heavy brow
    for sx in (1, -1):
        so = ell(Z.name + 'sock', (sx * 0.053, -0.101, 0.215), (0.038, 0.02, 0.033 * eye_size), seg=6, rot=(0, math.radians(sx * -12 * tilt_eyes), 0)); place(so, Mh); Z.add(so, 'skin', socket, W_head)
        ey = ell(Z.name + 'eye', (sx * 0.054, -0.108, 0.216), (0.026 * eye_size, 0.018, 0.021 * eye_size), seg=6, rot=(0, math.radians(sx * -16 * tilt_eyes), 0)); place(ey, Mh); Z.add(ey, Z.sp['eye'], (1, 1, 1), W_head)
    if brow > 0:
        bz = 0.252
        br = strand(Z.name + 'brow', [(-0.104, -0.088, bz + 0.012), (-0.052, -0.113, bz - 0.004), (0.052, -0.113, bz - 0.004), (0.104, -0.088, bz + 0.012)], [.016 * brow, .019 * brow, .019 * brow, .016 * brow], seg=4)
        place(br, Mh); Z.add(br, 'skin', skull_t, W_head)
    if nose > 0:
        ns = cones(Z.name + 'nose', [((0, -0.104, 0.188), (0, -0.138 * nose - 0.0, 0.158), 0.024 * nose)], seg=4); place(ns, Mh); Z.add(ns, 'skin', skull_t, W_head)
    if ears:
        for sx in (1, -1):
            e = ell(Z.name + 'ear', (sx * 0.122, 0.012, 0.195), (0.013, 0.027, 0.04), seg=5, rot=(0, 0, math.radians(sx * 15))); place(e, Mh); Z.add(e, 'skin', skull_t, W_head)

# ======================================================================================= finalize: weights, tint, join, bind, AO
def finalize(Z, rig):
    for it in Z.items:
        ob = it['ob']; me = ob.data; role = it['role']
        me.materials.clear(); me.materials.append(MAT[role])
        ta = me.color_attributes.new('Tint', 'FLOAT_COLOR', 'POINT'); base = BASE_LIN[role]; tt = it['tint']
        for v in me.vertices:
            if callable(tt): c = tt(Vector(v.co))
            elif isinstance(tt, str): c = L(tt)
            else: c = tt
            ta.data[v.index].color = (min(1.0, c[0] / base[0]), min(1.0, c[1] / base[1]), min(1.0, c[2] / base[2]), 1.0)
        w = it['w']; groups = {}
        for v in me.vertices:
            d = {w: 1.0} if isinstance(w, str) else w(Vector(v.co))
            d = sorted(((b, x) for b, x in d.items() if x > 1e-3), key=lambda t: -t[1])[:4]; tot = sum(x for b, x in d) or 1.0
            for b, x in d: groups.setdefault(b, []).append((v.index, x / tot))
        for b, lst in groups.items():
            vg = ob.vertex_groups.get(b) or ob.vertex_groups.new(name=b)
            for i, x in lst: vg.add([i], x, 'REPLACE')
    obs = [it['ob'] for it in Z.items]
    # NOTE: join keeps vertex groups by name, merges identical materials into one slot
    ob = join(obs, 'Z_' + Z.name); ob.name = 'Z_' + Z.name; ob.data.name = 'Z_' + Z.name
    ob.parent = rig; ob.matrix_parent_inverse = rig.matrix_world.inverted()
    for m in list(ob.modifiers): ob.modifiers.remove(m)
    md = ob.modifiers.new('Armature', 'ARMATURE'); md.object = rig
    return ob

def bake_ao_and_tint(ob, ao=0.72, ao_dist=0.26, seed=1):
    bake_colors([ob], mode='ao', ao=ao, ao_dist=ao_dist, rays=AO_RAYS, gradient=0.14, noise=0.025, hue_jitter=0.0, seed=seed)
    me = ob.data; col = me.color_attributes['Col']; tint = me.color_attributes['Tint']
    nl = len(me.loops); nv = len(me.vertices)
    c = np.zeros(nl * 4, dtype=np.float32); col.data.foreach_get('color', c); c = c.reshape(nl, 4)
    t = np.zeros(nv * 4, dtype=np.float32); tint.data.foreach_get('color', t); t = t.reshape(nv, 4)
    vi = np.zeros(nl, dtype=np.int32); me.loops.foreach_get('vertex_index', vi)
    c[:, :3] *= t[vi, :3]
    col.data.foreach_set('color', c.reshape(-1)); me.color_attributes.remove(tint)
    me.color_attributes.active_color = col

def tri_count(ob):
    me = ob.data; return sum(len(p.vertices) - 2 for p in me.polygons)

# ======================================================================================= accessories / clothing helpers
def hair_cap(Z, tint, z0=0.215, front=0.05, back=0.07, grow=0.012, tufts=6, tuft_len=0.05, seed=3, name='hair'):
    """Short messy hair: a cap hugging the skull (higher hairline at the front, longer at the nape) + spiky tufts."""
    Mh = Z.Mh
    dz = lambda th: -front * math.sin(th) * 0.0 + (front if math.sin(th) < -0.3 else (-back if math.sin(th) > 0.3 else 0.0))
    rings = [R(z0, .121 + grow, .112 + grow, 0, 0.0, dz), R(0.26, .126 + grow, .119 + grow), R(0.31, .108 + grow, .108 + grow, 0, 0.004), R(0.352, .064, .074, 0, 0.007), R(0.375, .028, .036, 0, 0.008)]
    ob = loft(Z.name + name, rings, seg=10, caps=(False, True), noise=0.02, seed=seed, M=Mh); Z.add(ob, 'hair', tint, W_head)
    rnd = random.Random(seed); items = []
    for i in range(tufts):
        a = rnd.random() * 2 * math.pi; r = 0.04 + rnd.random() * 0.05; b = (math.cos(a) * r, math.sin(a) * r * 0.9 + 0.005, 0.345 - r * 0.5)
        tip = (b[0] + math.cos(a) * 0.03, b[1] + math.sin(a) * 0.03, b[2] + tuft_len * (0.7 + 0.6 * rnd.random())); items.append((b, tip, 0.022))
    t = cones(Z.name + name + 'tuft', items, seg=4, smooth_=False); place(t, Mh); Z.add(t, 'hair', tint, W_head)

def sleeve(Z, s, zs, role, tint, infl=0.012, hem_amp=0.05, seed=0, rmul=1.0, top_cap=True):
    sp = Z.sp; rs = [arm_R(z, sp, s, infl, 0.0, rmul) for z in zs]; rs[0]['dz'] = jag(8, hem_amp, seed)
    ob = loft(Z.name + 'sleeve' + s, rs, seg=8, caps=(False, top_cap), noise=0.01, seed=seed + 5)
    return Z.add(ob, role, tint, W_arm(s))

def trouser(Z, s, zs, role, tint, infl=0.012, hem_amp=0.03, seed=0, rmul=1.0, flare=0.0, top=0.98):
    sp = Z.sp; rs = [leg_R(z, sp, s, infl + flare * clamp((0.5 - z) / 0.4), 0.0, rmul) for z in zs]; rs[0]['dz'] = jag(8, hem_amp, seed)
    ob = loft(Z.name + 'trs' + s, rs, seg=8, caps=(False, False), noise=0.01, seed=seed + 7)
    return Z.add(ob, role, tint, W_leg(s))

def pelvis_cloth(Z, role, tint, z0=0.86, z1=1.05, infl=0.012, name='pelvis'):
    zs = [z for z in (0.86, 0.95, 1.0, 1.05, 1.1) if z0 - 1e-6 <= z <= z1 + 1e-6]
    ob = loft(Z.name + name, [torso_R(z, Z.sp, infl) for z in zs], seg=10, sq=2.4, caps=(True, False)); return Z.add(ob, role, tint, W_torso)

def shirt_torso(Z, role, tint, z0=1.0, z1=1.515, infl=0.018, hem_amp=0.05, seed=0, collar=True, hem_dz=None, zs=None):
    zs = zs or [z for z in (1.0, 1.1, 1.2, 1.3, 1.4, 1.47, 1.515) if z0 - 1e-6 <= z <= z1 + 1e-6]
    if zs[0] > z0 + 1e-6: zs = [z0] + zs
    rs = [torso_R(z, Z.sp, infl) for z in zs]; rs[0]['dz'] = hem_dz if hem_dz is not None else jag(10, hem_amp, seed)
    if collar:
        c1 = torso_R(1.53, Z.sp, 0.0); rs.append(R(1.55, .078, .072, 0, c1['cy'] - 0.02)); rs.append(R(1.585, .066, .062, 0, c1['cy'] - 0.035))
    ob = loft(Z.name + 'shirt', rs, seg=10, sq=2.4, caps=(False, False), noise=0.012, seed=seed + 2); return Z.add(ob, role, tint, W_torso)

def patch(Z, c, r, tint, w, rot=(0, 0, 0), seg=5):
    """Flat blob stuck on a surface (wound, stain, exposed flesh, bandage scrap, pustule)."""
    return Z.add(ell(Z.name + 'patch', c, r, seg=seg, rot=rot), 'skin', tint, w)

# ======================================================================================= VARIANTS
def v_walker_a():
    Z = Zed('Walker_A', lean=7, skin='#8f9f80', skin_dark='#5b6852', skin_alt='#b0aa66', seed=1.0, hpitch=8, jaw=24)
    sp = Z.sp; shirt_c = T_cloth('#d8d3c0', '#8d8266', seed=1.0, grime=0.6); pants_c = T_cloth('#3a3e49', '#1e2128', seed=2.0, grime=0.5)
    add_neck(Z); add_head(Z); add_torso_skin(Z)
    add_arm_skin(Z, 'L'); add_arm_skin(Z, 'R'); add_hand(Z, 'L'); add_hand(Z, 'R')
    # shirt, torn sleeves, tie
    shirt_torso(Z, 'shirt', shirt_c, z0=1.0, hem_amp=0.06, seed=4)
    sleeve(Z, 'L', [1.20, 1.32, 1.40, 1.455, 1.485], 'shirt', shirt_c, hem_amp=0.05, seed=2)
    sleeve(Z, 'R', [1.06, 1.13, 1.20, 1.32, 1.40, 1.455, 1.485], 'shirt', shirt_c, hem_amp=0.06, seed=9)
    zt = [1.52, 1.44, 1.33, 1.22, 1.13]; widths = [.017, .022, .034, .03, .012]; rings = []
    for z, wd in zip(zt, widths):
        tr = torso_R(z, sp, 0.0); rings.append(R(z, wd, 0.007, 0, tr['cy'] - tr['ry'] - 0.026))
    tie = loft('tie', rings, seg=4, ang0=math.pi / 4, sq=2.0); Z.add(tie, 'cloth', '#a8322e', W_torso)
    # trousers + belt + shoes; left leg torn off at the knee
    pelvis_cloth(Z, 'pants', pants_c, z1=1.06)
    belt = loft('belt', [torso_R(1.01, sp, 0.016), torso_R(1.055, sp, 0.016)], seg=10, sq=2.4, caps=(False, False)); Z.add(belt, 'cloth', '#3b2a1f', W_torso)
    trouser(Z, 'R', [0.14, 0.28, 0.42, 0.50, 0.58, 0.74, 0.88, 0.98], 'pants', pants_c, hem_amp=0.025, seed=3)
    trouser(Z, 'L', [0.46, 0.50, 0.58, 0.74, 0.88, 0.98], 'pants', pants_c, hem_amp=0.07, seed=5)
    add_leg_skin(Z, 'L', 0.10, 0.52); add_shoe(Z, 'L'); add_shoe(Z, 'R')
    hair_cap(Z, T_cloth('#3a2c22', '#241a14', seed=3, grime=0.1), tufts=5)
    patch(Z, (0.262, -0.07, 1.0), (0.03, 0.014, 0.045), '#6b1c1c', W_arm('L'), rot=(0, 0.2, 0))
    return Z

# ---------------------------------------------------------------------------------------- more helpers
def T_plaid(c1, c2, scale=24.0):
    a = L(c1); b = L(c2)
    def f(p):
        c = a
        if math.sin(p.x * scale) > 0.45: c = mixl(c, b, 0.55)
        if math.sin(p.z * scale) > 0.45: c = mixl(c, b, 0.55)
        return c
    return f

def front_y(z, x, sp, infl=0.0):
    tr = torso_R(z, sp, infl); u = min(0.999, abs(x) / tr['rx']); return tr['cy'] - tr['ry'] * (1 - u ** 2.4) ** (1 / 2.4)

def pouch(Z, x, z, w, h, d, role, tint, infl=0.034):
    y = front_y(z, x, Z.sp, infl) - d * 0.35
    ob = loft(Z.name + 'pouch', [R(z - h / 2, w / 2, d / 2, x, y), R(z + h / 2, w / 2, d / 2, x, y)], seg=4, ang0=math.pi / 4, sq=2.0, smooth_=False)
    return Z.add(ob, role, tint, W_torso)

def bands(Z, s, kind, zs, role, tint, infl=0.01, step=0.034):
    """Bandage / strap bands wrapped around an arm or leg at the given z's."""
    sp = Z.sp
    for i, z in enumerate(zs):
        f = arm_R if kind == 'arm' else leg_R
        rs = [f(z, sp, s, infl * 0.6), f(z + step * 0.5, sp, s, infl * 1.5), f(z + step, sp, s, infl * 0.6)]
        ob = loft(Z.name + 'band', rs, seg=8, caps=(False, False), noise=0.02, seed=i); Z.add(ob, role, tint, W_arm(s) if kind == 'arm' else W_leg(s))

def head_part(Z, rings, role, tint, seg=10, caps=(False, True), sq=2.0, name='hat', noise=0.0, seed=0):
    ob = loft(Z.name + name, rings, seg=seg, caps=caps, sq=sq, noise=noise, seed=seed, M=Z.Mh); return Z.add(ob, role, tint, W_head)

def spikes(Z, tint, n, seed, length=(0.07, 0.12), r=0.022, zmin=0.2, name='spk'):
    rnd = random.Random(seed); items = []
    for i in range(n):
        a = rnd.random() * 2 * math.pi; e = 0.15 + rnd.random() * 0.8   # elevation factor
        d = Vector((math.cos(a) * (1 - e) * 1.2, math.sin(a) * (1 - e) * 1.0, e)).normalized(); base = Vector((math.cos(a) * 0.105 * (1 - e * 0.75), math.sin(a) * 0.1 * (1 - e * 0.75), zmin + 0.04 + e * 0.12))
        ln = length[0] + (length[1] - length[0]) * rnd.random(); items.append((tuple(base), tuple(base + d * ln), r))
    t = cones(Z.name + name, items, seg=4); place(t, Z.Mh); Z.add(t, 'hair', tint, W_head)

def boot_shaft(Z, s, ztop, role, tint, infl=0.014, hem_amp=0.0, seed=0):
    sp = Z.sp; zs = [z for z in (0.09, 0.16, 0.28, 0.42) if z < ztop - 0.02] + [ztop]
    rs = [leg_R(z, sp, s, infl) for z in zs]
    if hem_amp: rs[-1]['dz'] = jag(8, hem_amp, seed)
    ob = loft(Z.name + 'shaft' + s, rs, seg=8, caps=(False, False)); return Z.add(ob, role, tint, W_leg(s))

# ---------------------------------------------------------------------------------------- Walker_B : woman in a long torn coat
def v_walker_b():
    Z = Zed('Walker_B', lean=6, tw=0.92, td=0.95, lw=0.92, aw=0.9, hpitch=7, skin='#9aa58f', skin_dark='#606c5e', skin_alt='#b9ae78', seed=2.0)
    sp = Z.sp; coat = T_cloth('#8a3b42', '#431a20', seed=5, grime=0.65); hairc = T_cloth('#241a1a', '#120c0c', seed=2, grime=0.1)
    add_neck(Z); add_head(Z, tongue=True); add_arm_skin(Z, 'L', 0.90, 1.10); add_arm_skin(Z, 'R', 0.90, 1.10); add_hand(Z, 'L'); add_hand(Z, 'R')
    rs = [R(0.44, .262, .20, 0, 0.0, jag(10, 0.07, 6)), R(0.60, .235, .176), R(0.80, .207, .152), R(0.95, .19, .14)] + [torso_R(z, sp, 0.02) for z in (1.06, 1.18, 1.30, 1.40, 1.47, 1.515)]
    c1 = torso_R(1.53, sp, 0.0); rs.append(R(1.55, .08, .075, 0, c1['cy'] - 0.02)); rs.append(R(1.59, .068, .064, 0, c1['cy'] - 0.036))
    Z.add(loft('coat', rs, seg=10, sq=2.4, caps=(False, False), noise=0.012, seed=3), 'shirt', coat, W_skirt(0.3, 0.7))
    Z.add(loft('belt', [torso_R(1.05, sp, 0.03), torso_R(1.11, sp, 0.03)], seg=10, sq=2.4, caps=(False, False)), 'cloth', '#3a2024', W_torso)
    sleeve(Z, 'L', [0.95, 1.06, 1.13, 1.20, 1.32, 1.40, 1.455, 1.485], 'shirt', coat, infl=0.02, hem_amp=0.05, seed=2, rmul=1.08)
    sleeve(Z, 'R', [1.10, 1.13, 1.20, 1.32, 1.40, 1.455, 1.485], 'shirt', coat, infl=0.02, hem_amp=0.07, seed=7, rmul=1.08)
    for s in 'LR':
        Z.add(loft('tights' + s, leg_rings(sp, s, 0.10, 0.62, infl=0.004), seg=8, caps=(True, False)), 'pants', T_cloth('#2d2931', '#17141a', seed=3, grime=0.4), W_leg(s)); add_shoe(Z, s, 'cloth', '#3a2a2c', height=0.85)
    patch(Z, (-0.1, -0.06, 0.28), (0.03, 0.014, 0.05), Z.skin, W_leg('R')); patch(Z, (0.1, -0.056, 0.36), (0.026, 0.012, 0.04), '#6b1c1c', W_leg('L'))
    hair_cap(Z, hairc, front=0.04, back=0.05, tufts=4, tuft_len=0.03)
    Z.add(loft('hairback', [R(1.22, .07, .035, 0, .15), R(1.32, .10, .045, 0, .165), R(1.43, .12, .06, 0, .14), R(1.55, .125, .075, 0, .105), R(1.66, .125, .09, 0, .06)], seg=8, caps=(True, False), noise=0.03, seed=2), 'hair', hairc, W_hair_long(1.62, 1.25))
    for sx in (1, -1):
        Z.add(strand('lock', [(sx * 0.115, -0.03, 1.66), (sx * 0.14, -0.05, 1.52), (sx * 0.15, -0.075, 1.38), (sx * 0.125, -0.085, 1.28)], [.03, .034, .03, .012], seg=4), 'hair', hairc, W_hair_long(1.62, 1.3))
    return Z

# ---------------------------------------------------------------------------------------- Walker_C : stooped elderly in a long thobe-like robe, bald
def v_walker_c():
    Z = Zed('Walker_C', lean=17, hump=0.07, tw=0.86, td=0.9, aw=0.85, lw=0.85, hs=1.08, hfwd=0.08, hpitch=10, jaw=28, skin='#a3a893', skin_dark='#555e4c', skin_alt='#b2a070', seed=3.0)
    sp = Z.sp; robe = T_cloth('#ddd3b8', '#6e5f44', seed=8, grime=0.7)
    add_neck(Z); add_head(Z, tongue=False, brow=1.2); add_arm_skin(Z, 'L', 0.90, 1.10); add_arm_skin(Z, 'R', 0.90, 1.10); add_hand(Z, 'L'); add_hand(Z, 'R')
    rs = [R(0.22, .245, .185, 0, 0.0, jag(12, 0.07, 3)), R(0.45, .225, .17), R(0.70, .21, .158), R(0.95, .19, .14)] + [torso_R(z, sp, 0.016) for z in (1.06, 1.18, 1.30, 1.40, 1.47, 1.515)]
    c1 = torso_R(1.53, sp, 0.0); rs.append(R(1.55, .078, .072, 0, c1['cy'] - 0.02)); rs.append(R(1.585, .066, .062, 0, c1['cy'] - 0.034))
    Z.add(loft('robe', rs, seg=12, sq=2.4, caps=(False, False), noise=0.012, seed=4), 'shirt', robe, W_skirt(0.3, 1.0))
    sleeve(Z, 'L', [0.94, 1.06, 1.13, 1.20, 1.32, 1.40, 1.455, 1.485], 'shirt', robe, infl=0.022, hem_amp=0.06, seed=2, rmul=1.35)
    sleeve(Z, 'R', [1.02, 1.06, 1.13, 1.20, 1.32, 1.40, 1.455, 1.485], 'shirt', robe, infl=0.022, hem_amp=0.07, seed=5, rmul=1.35)
    for s in 'LR': add_leg_skin(Z, s, 0.10, 0.34); add_foot_bare(Z, s)
    # sparse wisps of white hair + bushy brows
    hc = '#cfcabb'
    for sx in (1, -1):
        Z.add(strand('wisp', [(sx * 0.118, 0.01, 0.17), (sx * 0.135, 0.015, 0.12), (sx * 0.12, 0.02, 0.07)], [.014, .012, .004], seg=3), 'hair', hc, W_head); place(Z.items[-1]['ob'], Z.Mh)
    Z.add(strand('wisp', [(0.0, 0.1, 0.30), (0.0, 0.135, 0.22), (0.0, 0.14, 0.13)], [.018, .014, .004], seg=3), 'hair', hc, W_head); place(Z.items[-1]['ob'], Z.Mh)
    tb = torso_R(1.36, sp, 0.016); patch(Z, (0.0, tb['cy'] + tb['ry'] - 0.004, 1.36), (0.11, 0.018, 0.06), '#6d5a3c', W_torso)   # stained back patch on the robe
    for k in (-1, 0, 1):
        bd = strand('beard', [(k * 0.03, -0.045, 0.045), (k * 0.045, -0.05, -0.04), (k * 0.055, -0.04 + 0.01 * k * k, -0.13), (k * 0.05, -0.03, -0.19)], [.02, .017, .01, .003], seg=4); place(bd, Z.Mj); Z.add(bd, 'hair', hc, W_head)
    rg = [((math.cos(a) * 0.235, math.sin(a) * 0.178, 0.25), (math.cos(a) * 0.245, math.sin(a) * 0.185, 0.07 + 0.05 * math.sin(a * 3)), 0.03) for a in [i * 2 * math.pi / 9 + 0.2 for i in range(9)]]
    Z.add(cones('rags', rg, seg=4), 'shirt', robe, W_skirt(0.3, 1.0))
    return Z

# ---------------------------------------------------------------------------------------- Worker : hi-vis vest, hard hat, jeans, gloves
def v_worker():
    Z = Zed('Worker', lean=8, tw=1.05, td=1.05, hpitch=7, skin='#8c9a76', skin_dark='#575f49', skin_alt='#a9a35e', seed=4.0)
    sp = Z.sp; under = T_cloth('#6f7683', '#34383f', seed=3, grime=0.6); jeans = T_cloth('#3f5c88', '#1b2640', seed=4, grime=0.6); vest = T_cloth('#e2681c', '#8b3a0e', seed=6, grime=0.5)
    add_neck(Z); add_head(Z); add_torso_skin(Z, z1=1.2)
    shirt_torso(Z, 'shirt', under, z0=1.0, hem_amp=0.04, seed=5, infl=0.014)
    sleeve(Z, 'L', [1.0, 1.06, 1.13, 1.20, 1.32, 1.40, 1.455, 1.485], 'shirt', under, infl=0.012, hem_amp=0.05, seed=2)
    sleeve(Z, 'R', [1.12, 1.2, 1.32, 1.40, 1.455, 1.485], 'shirt', under, infl=0.012, hem_amp=0.07, seed=7)
    add_arm_skin(Z, 'L', 0.90, 1.06); add_arm_skin(Z, 'R', 0.90, 1.16); add_hand(Z, 'L', 'cloth', '#b8975e'); add_hand(Z, 'R', 'cloth', '#b8975e')
    # vest with reflective stripes
    Z.add(loft('vest', [torso_R(z, sp, 0.032, jag(10, 0.04, 9) if z < 1.1 else 0.0) for z in (1.04, 1.12, 1.22, 1.32, 1.41, 1.48)], seg=10, sq=2.4, caps=(False, False), noise=0.01, seed=6), 'cloth', vest, W_torso)
    for z in (1.18, 1.33):
        Z.add(loft('stripe', [torso_R(z - 0.022, sp, 0.037), torso_R(z + 0.022, sp, 0.037)], seg=10, sq=2.4, caps=(False, False)), 'cloth', '#dcdcc4', W_torso)
    pelvis_cloth(Z, 'pants', jeans, z1=1.06)
    Z.add(loft('belt', [torso_R(1.0, sp, 0.016), torso_R(1.05, sp, 0.016)], seg=10, sq=2.4, caps=(False, False)), 'cloth', '#4a3524', W_torso)
    trouser(Z, 'L', [0.28, 0.42, 0.50, 0.58, 0.74, 0.88, 0.98], 'pants', jeans, hem_amp=0.03, seed=3, infl=0.014)
    trouser(Z, 'R', [0.30, 0.42, 0.50, 0.58, 0.74, 0.88, 0.98], 'pants', jeans, hem_amp=0.045, seed=8, infl=0.014)
    for s in 'LR': boot_shaft(Z, s, 0.30, 'cloth', '#5b4630', hem_amp=0.01, seed=2); add_shoe(Z, s, 'cloth', '#5b4630', height=1.1, wide=1.08)
    for sx, s in ((1, 'L'), (-1, 'R')): patch(Z, (sx * 0.1, -0.085, 0.5), (0.05, 0.02, 0.06), Z.skin, W_leg(s))
    # hard hat
    hh = T_cloth('#e2b524', '#8a6a10', seed=1, grime=0.2)
    head_part(Z, [R(0.215, .137, .13), R(0.27, .142, .135), R(0.33, .127, .124, 0, 0.003), R(0.378, .087, .091), R(0.402, .035, .04)], 'cloth', hh, name='hardhat', noise=0.006)
    head_part(Z, [R(0.214, .142, .136), R(0.226, .16, .19, 0, -0.04), R(0.236, .146, .142)], 'cloth', hh, name='brim', seg=12, caps=(True, True))
    rid = strand('ridge', [(0, 0.06, 0.4), (0, -0.0, 0.415), (0, -0.07, 0.395)], [.012, .014, .012], seg=4); place(rid, Z.Mh); Z.add(rid, 'cloth', hh, W_head)
    return Z

# ---------------------------------------------------------------------------------------- Soldier : helmet, plate-carrier vest, camo
def v_soldier():
    Z = Zed('Soldier', lean=8, tw=1.1, td=1.08, aw=1.1, lw=1.08, hpitch=6, eye='glow_eye_yellow', skin='#8b9488', skin_dark='#4f574f', skin_alt='#a79e72', seed=5.0)
    sp = Z.sp; camo = T_camo(['#5b6a45', '#7d7a4c', '#46523a', '#3a3a2d'], scale=11.0, seed=2.0); vestc = T_cloth('#4a5540', '#262d22', seed=3, grime=0.4); boots = '#26231f'
    add_neck(Z); add_head(Z, jaw_extra=-4); add_torso_skin(Z, z1=1.2)
    shirt_torso(Z, 'shirt', camo, z0=0.98, hem_amp=0.04, seed=3, infl=0.016)
    sleeve(Z, 'L', [0.98, 1.06, 1.13, 1.20, 1.32, 1.40, 1.455, 1.485], 'shirt', camo, infl=0.014, hem_amp=0.03, seed=2)
    sleeve(Z, 'R', [1.10, 1.13, 1.20, 1.32, 1.40, 1.455, 1.485], 'shirt', camo, infl=0.014, hem_amp=0.07, seed=4)
    add_arm_skin(Z, 'L', 0.90, 1.06); add_arm_skin(Z, 'R', 0.90, 1.14); add_hand(Z, 'L', 'cloth', '#2f332b'); add_hand(Z, 'R', 'cloth', '#2f332b')
    Z.add(loft('vest', [torso_R(z, sp, 0.036) for z in (1.10, 1.2, 1.3, 1.4, 1.475)], seg=10, sq=2.6, caps=(False, False), noise=0.008, seed=6), 'cloth', vestc, W_torso)
    for x in (-0.09, 0.0, 0.09): pouch(Z, x, 1.18, 0.07, 0.08, 0.035, 'cloth', '#39412f')
    pouch(Z, -0.1, 1.33, 0.08, 0.06, 0.03, 'cloth', '#39412f'); pouch(Z, 0.1, 1.33, 0.08, 0.06, 0.03, 'cloth', '#39412f')
    for sx in (1, -1):   # shoulder pads
        Z.add(loft('pad', [R(1.44, .08, .075, sx * 0.205, -0.01), R(1.49, .075, .07, sx * 0.2, -0.01), R(1.52, .04, .04, sx * 0.19, -0.01)], seg=8, caps=(True, True)), 'cloth', vestc, W_arm('L' if sx > 0 else 'R'))
    pelvis_cloth(Z, 'pants', camo, z1=1.06)
    Z.add(loft('belt', [torso_R(1.0, sp, 0.02), torso_R(1.055, sp, 0.02)], seg=10, sq=2.4, caps=(False, False)), 'cloth', '#2b2b22', W_torso)
    trouser(Z, 'L', [0.28, 0.42, 0.50, 0.58, 0.74, 0.88, 0.98], 'pants', camo, hem_amp=0.03, seed=3, infl=0.016)
    trouser(Z, 'R', [0.34, 0.42, 0.50, 0.58, 0.74, 0.88, 0.98], 'pants', camo, hem_amp=0.07, seed=8, infl=0.016)
    for s, sx in (('L', 1), ('R', -1)):
        boot_shaft(Z, s, 0.30, 'cloth', boots, hem_amp=0.008); add_shoe(Z, s, 'cloth', boots, height=1.12, wide=1.1)
        Z.add(ell('kneepad', (sx * 0.1, -0.1, 0.5), (0.062, 0.03, 0.07), seg=6), 'cloth', vestc, W_leg(s))
    hc = T_camo(['#4e5b3a', '#6b6a42', '#3a4530', '#2e3326'], scale=14.0, seed=7.0)
    head_part(Z, [R(0.20, .142, .133), R(0.26, .152, .144), R(0.33, .137, .132, 0, 0.003), R(0.385, .092, .094), R(0.412, .04, .045)], 'cloth', hc, name='helmet', noise=0.006)
    head_part(Z, [R(0.203, .15, .144), R(0.214, .165, .19, 0, -0.035), R(0.226, .152, .146)], 'cloth', hc, name='visor', seg=12, caps=(True, True))
    for sx in (1, -1):
        st = strand('strap', [(sx * 0.14, 0.0, 0.2), (sx * 0.125, -0.02, 0.1), (sx * 0.07, -0.07, 0.035), (0.0, -0.08, 0.025)], [.008, .008, .008, .008], seg=3); place(st, Z.Mh); Z.add(st, 'cloth', '#222219', W_head)
    return Z

# ---------------------------------------------------------------------------------------- Runner : thin, athletic, torn tracksuit, wild hair, mouth wide open
def v_runner():
    Z = Zed('Runner', lean=15, tw=0.84, td=0.82, aw=0.82, lw=0.82, hs=1.1, hpitch=6, jaw=44, eye='glow_eye_red', skin='#a7a97d', skin_dark='#5f6248', skin_alt='#bfa07a', seed=6.0, claw=1.15)
    sp = Z.sp; jacket = T_cloth('#2d5ca3', '#142a52', seed=2, grime=0.55); pants = T_cloth('#262d3b', '#12161e', seed=5, grime=0.5); hairc = T_cloth('#2a2119', '#14100c', seed=4, grime=0.1)
    add_neck(Z); add_head(Z, brow=1.2, tilt_eyes=1.0); add_torso_skin(Z)
    shirt_torso(Z, 'shirt', jacket, z0=1.12, hem_amp=0.07, seed=7, infl=0.014)
    Z.add(strand('zip', [(0, front_y(1.5, 0, sp, 0.016) - 0.006, 1.52), (0, front_y(1.3, 0, sp, 0.016) - 0.006, 1.3), (0, front_y(1.14, 0, sp, 0.016) - 0.006, 1.14)], [.006, .006, .006], seg=3), 'cloth', '#d0d0c0', W_torso)
    sleeve(Z, 'L', [1.02, 1.06, 1.13, 1.20, 1.32, 1.40, 1.455, 1.485], 'shirt', jacket, infl=0.01, hem_amp=0.05, seed=3)
    sleeve(Z, 'R', [1.28, 1.32, 1.40, 1.455, 1.485], 'shirt', jacket, infl=0.01, hem_amp=0.07, seed=9)
    add_arm_skin(Z, 'L', 0.90, 1.08); add_arm_skin(Z, 'R', 0.90, 1.34); add_hand(Z, 'L'); add_hand(Z, 'R')
    pelvis_cloth(Z, 'pants', pants, z1=1.1)
    trouser(Z, 'R', [0.14, 0.28, 0.42, 0.50, 0.58, 0.74, 0.88, 0.98], 'pants', pants, hem_amp=0.03, seed=3, infl=0.01)
    trouser(Z, 'L', [0.40, 0.50, 0.58, 0.74, 0.88, 0.98], 'pants', pants, hem_amp=0.08, seed=5, infl=0.01); add_leg_skin(Z, 'L', 0.10, 0.44)
    for s, sx in (('L', 1), ('R', -1)):
        add_shoe(Z, s, 'cloth', '#d8d4c6', height=1.0, long_=1.05)
    for s, sx in (('L', 1), ('R', -1)):
        zz = [0.96, 0.8, 0.62, 0.45] + ([0.28] if s == 'R' else []); pts = [(sx * (0.1 + leg_R(z, sp, s, 0.01)['rx'] + 0.002), 0.0, z) for z in zz]
        Z.add(strand('stripe' + s, pts, [.011] * len(pts), seg=3), 'cloth', '#e0e0d0', W_leg(s))
    hair_cap(Z, hairc, front=0.03, back=0.03, tufts=3); spikes(Z, hairc, 16, 5, length=(0.07, 0.14), r=0.024)
    return Z

# ---------------------------------------------------------------------------------------- Brute : huge, tiny head, torn pants, bandaged fists
def v_brute():
    Z = Zed('Brute', lean=11, hump=0.10, tw=1.5, td=1.3, aw=1.6, lw=1.45, hs=0.8, hw=1.05, hfwd=0.10, hpitch=2, jaw=30, eye='glow_eye_red', skin='#7b8a70', skin_dark='#47543f', skin_alt='#8e8a5a', seed=7.0)
    sp = Z.sp; pants = T_cloth('#6a5d4c', '#2f2820', seed=9, grime=0.6); wrap = T_cloth('#d4ccb0', '#7d6a48', seed=3, grime=0.5)
    add_neck(Z); add_head(Z, brow=1.4, nose=0.7); add_torso_skin(Z)
    add_arm_skin(Z, 'L', 0.90, 1.49); add_arm_skin(Z, 'R', 0.90, 1.49)
    add_hand(Z, 'L', 'cloth', wrap, fist=True, scale=1.35); add_hand(Z, 'R', 'cloth', wrap, fist=True, scale=1.35)
    bands(Z, 'L', 'arm', [0.93, 0.99, 1.05], 'cloth', wrap, infl=0.02); bands(Z, 'R', 'arm', [0.93, 0.99, 1.05, 1.1], 'cloth', wrap, infl=0.02)
    for sx in (1, -1):   # exposed ribs on the chest
        for z in (1.20, 1.27, 1.34):
            pts = []
            for f in (0.12, 0.4, 0.68, 0.9):
                x = sx * f * torso_R(z, sp)['rx']; pts.append((x, front_y(z, x, sp) - 0.004, z - 0.03 * f))
            Z.add(strand('rib', pts, [.012, .013, .011, .006], seg=3), 'skin', '#d6cfae', W_torso)
    pelvis_cloth(Z, 'pants', pants, z1=1.06, infl=0.014)
    Z.add(strand('rope', [], [], seg=3), 'cloth', '#7a6a4a', W_torso) if False else None
    Z.add(loft('rope', [torso_R(1.03, sp, 0.02), torso_R(1.07, sp, 0.02)], seg=10, sq=2.4, caps=(False, False)), 'cloth', '#7a6a4a', W_torso)
    trouser(Z, 'L', [0.30, 0.42, 0.50, 0.58, 0.74, 0.88, 0.98], 'pants', pants, hem_amp=0.09, seed=3, infl=0.016)
    trouser(Z, 'R', [0.40, 0.50, 0.58, 0.74, 0.88, 0.98], 'pants', pants, hem_amp=0.1, seed=6, infl=0.016)
    add_leg_skin(Z, 'L', 0.10, 0.34); add_leg_skin(Z, 'R', 0.10, 0.44); add_foot_bare(Z, 'L', 1.35); add_foot_bare(Z, 'R', 1.35)
    patch(Z, (0.19, -0.1, 1.38), (0.05, 0.02, 0.07), '#6b2a22', W_torso, rot=(0, 0.3, 0)); patch(Z, (-0.1, -0.12, 1.1), (0.07, 0.02, 0.05), '#4a5a45', W_torso)
    return Z

# ---------------------------------------------------------------------------------------- Bloated : fat belly, swollen, sickly green
def v_bloated():
    Z = Zed('Bloated', lean=10, belly=0.34, tw=1.3, td=1.15, aw=1.15, lw=1.12, hs=1.12, hw=1.18, hpitch=6, jaw=30, eye='glow_eye_yellow', skin='#a3b063', skin_dark='#5d6a34', skin_alt='#c9c96c', seed=8.0, hump=0.05)
    sp = Z.sp; shirt = T_cloth('#6f87a3', '#2c3a4d', seed=4, grime=0.5); shorts = T_cloth('#5a5560', '#27242b', seed=2, grime=0.55)
    add_neck(Z); add_head(Z, brow=0.8, nose=0.8); add_torso_skin(Z); add_arm_skin(Z, 'L', 0.90, 1.49); add_arm_skin(Z, 'R', 0.90, 1.49); add_hand(Z, 'L'); add_hand(Z, 'R')
    shirt_torso(Z, 'shirt', shirt, z0=1.27, hem_amp=0.06, seed=4, infl=0.016)
    sleeve(Z, 'L', [1.30, 1.36, 1.40, 1.455, 1.485], 'shirt', shirt, infl=0.014, hem_amp=0.05, seed=3); sleeve(Z, 'R', [1.28, 1.34, 1.40, 1.455, 1.485], 'shirt', shirt, infl=0.014, hem_amp=0.05, seed=6)
    pelvis_cloth(Z, 'pants', shorts, z1=1.08, infl=0.016)
    for s, zs, amp in (('L', [0.50, 0.58, 0.74, 0.88, 0.98], 0.07), ('R', [0.46, 0.50, 0.58, 0.74, 0.88, 0.98], 0.06)): trouser(Z, s, zs, 'pants', shorts, hem_amp=amp, seed=4, infl=0.016)
    for s in 'LR': add_leg_skin(Z, s, 0.10, 0.54); add_shoe(Z, s, 'cloth', '#4b3a2c', height=0.8, wide=1.15)
    rnd = random.Random(9)
    for i in range(9):   # pustules / boils on the belly and chest
        z = 1.0 + rnd.random() * 0.28; x = (rnd.random() - 0.5) * 0.3; y = front_y(z, x, sp) - 0.01
        patch(Z, (x, y, z), (0.022 + rnd.random() * 0.02,) * 2 + (0.022 + rnd.random() * 0.02,), '#e0e286' if i % 3 else '#6a7a2a', W_torso, seg=5)
    patch(Z, (0.0, front_y(1.1, 0, sp) - 0.004, 1.1), (0.02, 0.01, 0.02), '#3a4020', W_torso)
    patch(Z, (0.22, -0.01, 0.95), (0.04, 0.03, 0.04), '#d6d880', W_leg('L'))
    return Z

# ---------------------------------------------------------------------------------------- Farmer : overalls, plaid shirt, straw hat
def v_farmer():
    Z = Zed('Farmer', lean=8, tw=1.05, hpitch=7, skin='#8f9a66', skin_dark='#555d3a', skin_alt='#a9a05c', seed=9.0)
    sp = Z.sp; plaid = T_cloth('#a8483a', '#4a1e18', seed=2, grime=0.5); denim = T_cloth('#46628a', '#1c2a44', seed=3, grime=0.65); straw = T_cloth('#d3b66d', '#7a6232', seed=2, grime=0.3)
    add_neck(Z); add_head(Z); add_torso_skin(Z, z1=1.2)
    pl = T_plaid('#a8483a', '#e8dcc0')
    shirt_torso(Z, 'shirt', T_cloth('#a8483a', '#4a1e18', seed=2, grime=0.7), z0=1.0, hem_amp=0.04, seed=3, infl=0.014)
    sleeve(Z, 'L', [1.10, 1.13, 1.20, 1.32, 1.40, 1.455, 1.485], 'shirt', T_cloth('#a8483a', '#4a1e18', seed=2, grime=0.7), infl=0.012, hem_amp=0.06, seed=2)
    sleeve(Z, 'R', [1.20, 1.32, 1.40, 1.455, 1.485], 'shirt', T_cloth('#a8483a', '#4a1e18', seed=2, grime=0.7), infl=0.012, hem_amp=0.07, seed=5)
    add_arm_skin(Z, 'L', 0.90, 1.16); add_arm_skin(Z, 'R', 0.90, 1.24); add_hand(Z, 'L'); add_hand(Z, 'R')
    pelvis_cloth(Z, 'pants', denim, z1=1.1, infl=0.016)
    for s in 'LR': trouser(Z, s, [0.14, 0.28, 0.42, 0.50, 0.58, 0.74, 0.88, 0.98], 'pants', denim, hem_amp=0.03, seed=3 if s == 'L' else 6, infl=0.016, flare=0.01)
    # bib + straps
    yb = lambda z: front_y(z, 0, sp, 0.026)
    Z.add(loft('bib', [R(1.12, .12, .012, 0, yb(1.12)), R(1.26, .115, .012, 0, yb(1.26)), R(1.40, .105, .012, 0, yb(1.40))], seg=4, ang0=math.pi / 4, sq=2.0, smooth_=False), 'pants', denim, W_torso)
    for sx in (1, -1):
        Z.add(strand('strap', [(sx * 0.085, yb(1.4) - 0.004, 1.40), (sx * 0.11, -0.03, 1.52), (sx * 0.12, 0.05, 1.5), (sx * 0.09, front_y(1.3, 0.09, sp, 0.026) * -1 + 0.0, 1.3)], [.016, .016, .016, .016], seg=3), 'pants', denim, W_torso)
    Z.add(strand('pocket', [(-0.05, yb(1.2) - 0.008, 1.23), (0.05, yb(1.2) - 0.008, 1.23)], [.01, .01], seg=3), 'cloth', '#2a2f3a', W_torso)
    for s, sx in (('L', 1), ('R', -1)):
        boot_shaft(Z, s, 0.26, 'cloth', '#46462f', hem_amp=0.01, seed=3); add_shoe(Z, s, 'cloth', '#46462f', height=1.1, wide=1.1)
        patch(Z, (sx * 0.1, -0.09, 0.5), (0.05, 0.02, 0.055), '#6a5a3a', W_leg(s))
    # straw hat
    head_part(Z, [R(0.222, .125, .12), R(0.236, .21, .205, 0, 0.0, lambda th: 0.0), R(0.222, .31, .30, 0, -0.01, lambda th: -0.03 * (1 + math.sin(th)) * 0.0)], 'cloth', straw, name='brim', seg=12, caps=(True, True))
    head_part(Z, [R(0.226, .124, .12), R(0.3, .116, .112), R(0.345, .1, .097), R(0.362, .08, .08)], 'cloth', straw, name='crown', noise=0.01)
    head_part(Z, [R(0.255, .127, .123), R(0.285, .124, .12)], 'cloth', '#5a3a28', name='hatband', caps=(False, False))
    return Z

# ---------------------------------------------------------------------------------------- Patient : hospital gown, bandages
def v_patient():
    Z = Zed('Patient', lean=9, tw=0.9, td=0.9, aw=0.88, lw=0.88, hpitch=8, skin='#a1b1a8', skin_dark='#5f7168', skin_alt='#b7b88a', seed=10.0)
    sp = Z.sp; gown = T_cloth('#a8c4d6', '#4f6676', seed=7, grime=0.55); wrap = T_cloth('#e2ddc8', '#8a6a52', seed=5, grime=0.4)
    add_neck(Z); add_head(Z, tongue=True); add_arm_skin(Z, 'L', 0.90, 1.49); add_arm_skin(Z, 'R', 0.90, 1.49); add_hand(Z, 'L'); add_hand(Z, 'R'); add_torso_skin(Z, z1=1.1)
    rs = [R(0.50, .235, .18, 0, 0.0, jag(10, 0.07, 4)), R(0.70, .21, .16), R(0.92, .185, .14)] + [torso_R(z, sp, 0.016) for z in (1.06, 1.18, 1.30, 1.40, 1.47, 1.515)]
    c1 = torso_R(1.53, sp, 0.0); rs.append(R(1.55, .08, .075, 0, c1['cy'] - 0.02)); rs.append(R(1.58, .07, .066, 0, c1['cy'] - 0.03))
    Z.add(loft('gown', rs, seg=10, sq=2.4, caps=(False, False), noise=0.012, seed=3), 'shirt', gown, W_skirt(0.35, 0.65))
    sleeve(Z, 'L', [1.14, 1.20, 1.32, 1.40, 1.455, 1.485], 'shirt', gown, infl=0.02, hem_amp=0.05, seed=2, rmul=1.15)
    sleeve(Z, 'R', [1.22, 1.32, 1.40, 1.455, 1.485], 'shirt', gown, infl=0.02, hem_amp=0.06, seed=5, rmul=1.15)
    for s in 'LR': add_leg_skin(Z, s, 0.10, 0.62); add_foot_bare(Z, s)
    bands(Z, 'L', 'arm', [0.94, 0.99, 1.04], 'cloth', wrap, infl=0.012); bands(Z, 'L', 'arm', [0.90], 'cloth', '#e8e8e0', infl=0.008, step=0.02)
    bands(Z, 'R', 'leg', [0.22, 0.27, 0.32, 0.37, 0.42], 'cloth', wrap, infl=0.012)
    for z, tl, rr in ((0.19, 0.0, 1.0), (0.215, 0.35, 1.02), (0.24, -0.3, 1.0), (0.275, 0.15, 0.94)):   # head bandage turns
        head_part(Z, [R(z - 0.014, .128 * rr, .12 * rr, 0, 0.0), R(z + 0.002, .136 * rr, .127 * rr, 0, 0.004), R(z + 0.018 + tl * 0.04, .128 * rr, .12 * rr, 0, 0.0)], 'cloth', wrap, name='hwrap', caps=(False, False), noise=0.015, seed=int(z * 100))
    head_part(Z, [R(0.32, .075, .08), R(0.345, .08, .085), R(0.37, .05, .055)], 'cloth', wrap, name='hcap', noise=0.015)
    patch(Z, (-0.07, 0.12, 1.3), (0.06, 0.015, 0.07), '#9a8a6a', W_torso)
    patch(Z, (0.0, 0.07, 1.40), (0.06, 0.012, 0.05), '#7a1c1c', W_torso)   # stain on the gown
    return Z

VARIANTS = dict(Walker_A=v_walker_a, Walker_B=v_walker_b, Walker_C=v_walker_c, Worker=v_worker, Soldier=v_soldier, Runner=v_runner, Brute=v_brute, Bloated=v_bloated, Farmer=v_farmer, Patient=v_patient)

# ======================================================================================= ANIMATION
SPH = []
def _sp(bone, p, r): SPH.append((bone, Vector(p), r))
for _s, _x in (('L', 1), ('R', -1)):
    _sp('Foot_' + _s, (_x * 0.1, 0.075, 0.0), 0.0); _sp('Foot_' + _s, (_x * 0.1, -0.07, 0.0), 0.0); _sp('Foot_' + _s, (_x * 0.1, -0.20, 0.0), 0.0)
    _sp('Foot_' + _s, (_x * 0.1, 0.0, 0.09), 0.055)
    _sp('LowerLeg_' + _s, (_x * 0.1, 0, 0.30), 0.06); _sp('LowerLeg_' + _s, (_x * 0.1, 0, 0.45), 0.07)
    _sp('UpperLeg_' + _s, (_x * 0.1, 0, 0.62), 0.08); _sp('UpperLeg_' + _s, (_x * 0.1, 0, 0.80), 0.095)
    _sp('UpperArm_' + _s, (_x * 0.23, -0.02, 1.28), 0.06); _sp('LowerArm_' + _s, (_x * 0.265, -0.04, 1.0), 0.05); _sp('Hand_' + _s, (_x * 0.285, -0.05, 0.78), 0.05)
_sp('Hips', (0, 0, 0.98), 0.15); _sp('Spine', (0, -0.02, 1.15), 0.15); _sp('Chest', (0, -0.04, 1.35), 0.17); _sp('Head', (0, -0.03, 1.72), 0.175)

def apply_pose(rig, pose):
    for pb in rig.pose.bones:
        r = pose.get(pb.name, (0, 0, 0)); pb.rotation_euler = Euler([math.radians(a) for a in r], 'XYZ'); pb.location = (0, 0, 0)
    bpy.context.view_layer.update()
def lowest_z(rig, pose):
    apply_pose(rig, pose); m = 1e9
    for bn, p, r in SPH:
        pb = rig.pose.bones[bn]; M = pb.matrix @ pb.bone.matrix_local.inverted(); m = min(m, (M @ p).z - r)
    return m

def sn(x): return math.sin(x)
def padd(*ps):
    out = {}
    for p in ps:
        for k, v in p.items():
            o = out.get(k, (0, 0, 0)); out[k] = (o[0] + v[0], o[1] + v[1], o[2] + v[2])
    return out
def leg_pose(s, hip, knee, toe=0.0, abd=0.0, twist=0.0):
    z = -abd if s == 'L' else abd
    return {'UpperLeg_' + s: (hip, twist, z), 'LowerLeg_' + s: (knee, 0, 0), 'Foot_' + s: (-(hip + knee) + toe, 0, 0)}
def arm_pose(s, up, lo, hand, out=0.0, twist=0.0):
    z = -out if s == 'L' else out
    return {'UpperArm_' + s: (up, twist, z), 'LowerArm_' + s: (lo, 0, 0), 'Hand_' + s: (hand, 0, 0)}
def spine_pose(spine=0, chest=0, neck=0, head=0, twist=0, tilt=0, htilt=0, htwist=0, hips=(0, 0, 0)):
    return {'Hips': hips, 'Spine': (spine, 0, tilt * 0.5), 'Chest': (chest, twist, tilt * 0.5), 'Neck': (neck, 0, htilt * 0.4), 'Head': (head, htwist, htilt * 0.6)}
def blend(a, b, u):
    out = {}
    for k in set(a) | set(b):
        pa = a.get(k, (0, 0, 0)); pb_ = b.get(k, (0, 0, 0)); out[k] = tuple(pa[i] + (pb_[i] - pa[i]) * u for i in range(3))
    return out
def ease(u, e):
    if e == 'in': return u * u
    if e == 'out': return 1 - (1 - u) ** 2
    if e == 'lin': return u
    return u * u * (3 - 2 * u)
def keys_pose(keys, t):
    if t <= keys[0][0]: return dict(keys[0][1])
    for (t0, p0, e0), (t1, p1, e1) in zip(keys, keys[1:]):
        if t <= t1: return blend(p0, p1, ease((t - t0) / (t1 - t0), e1))
    return dict(keys[-1][1])
def HL(gx=0.0, up=0.0, fwd=0.0): return {'Hips_loc': (gx, up, fwd)}   # global x, global up, forward (-Y)

def leg_gait(s, ph, amp, kmax, toe_sw, push, hipbase=-4.0, kbase=7.0):
    f = sn(ph); hip = -amp * f + hipbase; sw = max(0.0, math.cos(ph - 0.1)) ** 1.4; knee = kbase + kmax * sw
    toe = toe_sw * sw + push * max(0.0, -f) ** 2
    return leg_pose(s, hip, knee, toe)

def idle_pose(t):
    ph = 2 * math.pi * t; tw = math.exp(-((t - 0.72) / 0.02) ** 2)
    p = spine_pose(4 + 1.5 * sn(ph), 3 + 2 * sn(ph + 0.5), 3 + 1.5 * sn(2 * ph + 0.3), 4 + 3 * sn(ph + 1.2) + 6 * tw, twist=3 * sn(ph), tilt=1.5 * sn(ph + 1), htilt=7 * sn(ph + 0.8), htwist=7 * sn(ph - 0.4) + 14 * tw,
                   hips=(0, 2 * sn(ph), 2.5 * sn(ph)))
    return padd(p, arm_pose('L', -22 + 4 * sn(ph + 0.6), -40 + 5 * sn(ph + 1), 20, out=8), arm_pose('R', -9 + 3 * sn(ph + 1.5), -20 + 3 * sn(ph), 14, out=6),
                leg_pose('L', -3 + 1.5 * sn(ph), 7), leg_pose('R', -6 - 1.5 * sn(ph), 11), HL(0.012 * sn(ph)))

def walk_pose(t):
    ph = 2 * math.pi * t
    p = spine_pose(7 + 3 * math.cos(2 * ph + 0.4), 6 + 4 * sn(2 * ph + 0.6), 4 + 4 * sn(2 * ph + 1.2), 6 + 6 * sn(2 * ph + 1.8), twist=9 * sn(ph), tilt=-4 * sn(ph), htilt=6 * sn(ph + 0.7), htwist=-6 * sn(ph),
                   hips=(0, -7 * sn(ph), 3.5 * sn(ph)))
    return padd(p, leg_gait('L', ph, 13, 18, 22, 14), leg_gait('R', ph + math.pi, 24, 44, -6, 10),
                arm_pose('L', -58 + 10 * sn(ph + math.pi + 0.3), -34 + 10 * sn(ph + 1), 18, out=7), arm_pose('R', -24 + 20 * sn(ph + 0.3), -26 + 8 * sn(ph + 1.4), 16, out=5), HL(0.03 * sn(ph)))

def run_pose(t):
    ph = 2 * math.pi * t
    p = spine_pose(16 + 4 * sn(2 * ph), 12 + 3 * sn(2 * ph + 0.5), 4, 2 + 4 * sn(2 * ph + 1), twist=14 * sn(ph), tilt=-5 * sn(ph), htilt=8 * sn(ph), htwist=12 * sn(2 * ph), hips=(0, -9 * sn(ph), 4 * sn(ph)))
    return padd(p, leg_gait('L', ph, 42, 85, -10, 20, hipbase=-6, kbase=10), leg_gait('R', ph + math.pi, 42, 85, -10, 20, hipbase=-6, kbase=10),
                arm_pose('L', -58 + 32 * sn(ph + math.pi + 0.3), -50 - 18 * sn(ph + math.pi), 10, out=16), arm_pose('R', -58 + 32 * sn(ph + 0.3), -50 - 18 * sn(ph), 10, out=16), HL(0.02 * sn(ph)))

def attack_pose(t):
    rest = idle_pose(0.0)
    wind = padd(spine_pose(-6, -12, -8, -28, hips=(0, 0, 0)), arm_pose('L', -150, -20, 0, out=-30), arm_pose('R', -140, -25, 0, out=-34), leg_pose('L', 12, 20), leg_pose('R', -8, 15), HL(0, 0, -0.05))
    hit = padd(spine_pose(26, 22, 14, 16), arm_pose('L', -85, -14, 25, out=-10), arm_pose('R', -90, -12, 25, out=-12), leg_pose('R', -38, 30), leg_pose('L', 22, 25, 14), HL(0, 0, 0.22))
    follow = padd(spine_pose(34, 26, 12, 22, twist=12), arm_pose('L', -60, -10, 30, out=-22), arm_pose('R', -55, -10, 30, out=-24), leg_pose('R', -34, 30), leg_pose('L', 20, 25, 14), HL(0, 0, 0.26))
    return keys_pose([(0.0, rest, 'ss'), (0.28, wind, 'out'), (0.46, hit, 'in'), (0.62, follow, 'out'), (1.0, rest, 'ss')], t)

def hit_pose(t):
    rest = idle_pose(0.0); e = sst(0, 0.22, t) * (1 - sst(0.22, 1.0, t))
    h = padd(spine_pose(-8, -16, -10, -26, tilt=0, htilt=14, hips=(0, 0, 6)), arm_pose('L', -5, -18, 5, out=28), arm_pose('R', 10, -12, 5, out=30), leg_pose('L', -3, 20), leg_pose('R', -6, 22), HL(0, 0, -0.06))
    return blend(rest, h, e)

def death_pose(t):
    rest = idle_pose(0.0)
    k1 = padd(spine_pose(-8, -14, -10, -30), arm_pose('L', -10, -10, 0, out=35), arm_pose('R', 6, -8, 0, out=38), leg_pose('L', -3, 20), leg_pose('R', -6, 22), HL(0, 0, -0.05))
    k2 = padd(spine_pose(14, 16, 10, 24), arm_pose('L', -8, -14, 12, out=14), arm_pose('R', -6, -16, 12, out=16), leg_pose('L', -44, 88, 10), leg_pose('R', -52, 96, 10), HL(0, 0, 0.05))
    k3 = padd(spine_pose(-6, -8, -10, -18, htilt=10, hips=(-50, 0, 0)), arm_pose('L', 20, -25, 0, out=55), arm_pose('R', 20, -25, 0, out=55), leg_pose('L', -30, 55), leg_pose('R', -26, 60), HL(0, 0, -0.10))
    k4 = padd(spine_pose(-5, -5, -6, -22, htilt=12, hips=(-88, 0, 0)), arm_pose('L', 25, -20, 0, out=62), arm_pose('R', 25, -20, 0, out=62), leg_pose('L', -8, 30, abd=6), leg_pose('R', -10, 34, abd=-4), HL(0, 0, -0.25))
    k5 = padd(spine_pose(-4, -4, -6, -20, htilt=14, htwist=8, hips=(-90, 0, 0)), arm_pose('L', 22, -18, 0, out=58), arm_pose('R', 28, -22, 0, out=64), leg_pose('L', -12, 20, abd=10), leg_pose('R', -10, 28, abd=-6), HL(0, 0, -0.27))
    return keys_pose([(0.0, rest, 'ss'), (0.10, k1, 'out'), (0.34, k2, 'ss'), (0.60, k3, 'in'), (0.86, k4, 'out'), (1.0, k5, 'ss')], t)

CLIPS = [('Idle', 48, True, idle_pose, None), ('Walk', 24, True, walk_pose, None), ('Run', 16, True, run_pose, lambda t: 0.045 * max(0.0, math.cos(4 * math.pi * t - 0.4)) ** 2),
         ('Attack', 20, False, attack_pose, None), ('Hit', 12, False, hit_pose, None), ('Death', 30, False, death_pose, lambda t: 0.035 * bump(t, 0.89, 0.06))]

def add_clip(rig, name, poses, fps=24):
    """Like gw_char.add_anim but frames start at 0 (so the exported clip starts at t=0) and loop clips carry a closing key (= first pose),
    so duration is exactly frames/fps and the loop is seamless."""
    act = bpy.data.actions.new(name); act.use_fake_user = True
    if rig.animation_data is None: rig.animation_data_create()
    rig.animation_data.action = act
    for i, pose in enumerate(poses):
        for pb in rig.pose.bones:
            r = pose.get(pb.name, (0, 0, 0)); pb.rotation_euler = Euler([math.radians(a) for a in r], 'XYZ'); pb.keyframe_insert('rotation_euler', frame=i)
            if pb.name == 'Hips':
                pb.location = pose.get('Hips_loc', (0, 0, 0)); pb.keyframe_insert('location', frame=i)
    act.frame_range = (0, len(poses) - 1)
    tr = rig.animation_data.nla_tracks.new(); tr.name = name; st = tr.strips.new(name, 0, act); st.name = name
    rig.animation_data.action = None
    for pb in rig.pose.bones: pb.rotation_euler = (0, 0, 0); pb.location = (0, 0, 0)

def build_clips(rig):
    # 1) pre-compute every pose (FK probing must run while the rig has no animation data, otherwise the depsgraph overwrites the probe pose)
    baked = {}
    for name, frames, loop, fn, extra in CLIPS:
        lst = []
        for i in range(frames + 1):
            t = i / frames; pose = fn(1.0 if (loop and i == frames) else t) if not (loop and i == frames) else dict(lst[0])
            if not (loop and i == frames):
                hl = pose.get('Hips_loc', (0, 0, 0)); low = lowest_z(rig, pose)
                pose['Hips_loc'] = (hl[0], hl[1] - low + 0.002 + (extra(t) if extra else 0.0), hl[2])
            lst.append(pose)
        baked[name] = lst
    apply_pose(rig, {})
    # 2) write the actions
    for name, frames, loop, fn, extra in CLIPS: add_clip(rig, name, baked[name])


VARIANT_META = {
    'Walker_A': dict(speed=1.0, scale=1.0, move_clip='Walk', desc='office worker: torn white shirt + red tie, torn sleeves, dark trousers (one leg ripped off at the knee), bite wound on the left forearm, messy hair'),
    'Walker_B': dict(speed=1.0, scale=1.0, move_clip='Walk', desc='woman in a long torn burgundy coat with belt, long matted black hair, dark torn tights, flats'),
    'Walker_C': dict(speed=0.7, scale=1.0, move_clip='Walk', desc='stooped elderly man in a long ragged thobe-like robe with wide sleeves, bald with wisps and a thin beard, bare feet'),
    'Worker': dict(speed=0.95, scale=1.0, move_clip='Walk', desc='construction worker: yellow hard hat, orange hi-vis vest with reflective stripes, grey long-sleeve shirt, torn jeans, gloves, work boots'),
    'Soldier': dict(speed=1.1, scale=1.0, move_clip='Walk', desc='soldier: camo helmet with strap, plate-carrier vest with pouches, camo fatigues, shoulder + knee pads, black boots, yellow eyes'),
    'Runner': dict(speed=1.9, scale=1.0, move_clip='Run', desc='thin athletic zombie: torn blue tracksuit (one sleeve gone, ripped trouser leg), spiky wild hair, mouth wide open, red eyes; use the Run clip to chase'),
    'Brute': dict(speed=0.8, scale=1.3, move_clip='Walk', desc='huge hunched brute (apply scale 1.3): tiny head, massive arms, bare torso with exposed ribs, torn pants with rope belt, big bandaged fists, bare feet, red eyes'),
    'Bloated': dict(speed=0.55, scale=1.0, move_clip='Walk', desc='swollen sickly yellow-green zombie with a huge pustule-covered belly, stretched torn shirt, ragged shorts'),
    'Farmer': dict(speed=0.9, scale=1.0, move_clip='Walk', desc='farmer: wide straw hat, torn red work shirt, denim overalls with bib + straps, patched knees, rubber boots'),
    'Patient': dict(speed=0.85, scale=1.0, move_clip='Walk', desc='hospital patient: pale-blue torn gown, head bandage wraps, bandaged forearm and shin, bare feet'),
}
CLIP_INFO = {'Idle': dict(frames=48, loop=True), 'Walk': dict(frames=24, loop=True, nominal_speed_mps=1.1), 'Run': dict(frames=16, loop=True, nominal_speed_mps=3.3),
             'Attack': dict(frames=20, loop=False, hit_time_s=0.38), 'Hit': dict(frames=12, loop=False), 'Death': dict(frames=30, loop=False, ends_lying_on_back=True)}

def write_json(info, bones):
    out = {'rig': 'Rig', 'bones': bones, 'clips': [c[0] for c in CLIPS], 'clip_info': {}, 'variants': {}, 'materials': sorted(MAT.keys()),
           'notes': {'facing': 'front = Blender -Y (three.js +Z); feet on y=0', 'scale': 'apply variants[...].scale uniformly to the cloned object; h = displayed height after scale',
                     'speed': 'relative movement speed (1.0 = normal walker); move_clip = clip to loop while chasing',
                     'tint': 'materials use exact role names (skin, shirt, pants, hair, cloth, glow_eye*); per-variant colours are baked in COLOR_0 (white-ish base materials), so a game-side multiply tint still works',
                     'clips': 'Idle/Walk/Run loop (closing key = first pose); Attack/Hit/Death are one-shots (Death ends lying on its back and must be held)'}}
    for n, d in CLIP_INFO.items():
        d = dict(d); d['fps'] = 24; d['duration_s'] = round(d['frames'] / 24.0, 3); out['clip_info'][n] = d
    for k, v in info.items():
        n = k[2:]; m = VARIANT_META[n]
        out['variants'][k] = dict(h=round(v['zmax'] * m['scale'], 2), scale=m['scale'], speed=m['speed'], move_clip=m['move_clip'], tris=v['tris'], materials=v['mats'], desc=m['desc'])
    json.dump(out, open(OUT_JSON, 'w'), indent=1); print('wrote', OUT_JSON)

# ======================================================================================= MAIN
def main():
    new_scene(); make_mats(); rig = make_humanoid_rig(1.8)
    names = ONLY or list(VARIANTS.keys()); meshes = []; info = {}
    for i, n in enumerate(names):
        Z = VARIANTS[n](); ob = finalize(Z, rig); bake_ao_and_tint(ob, seed=i + 1); meshes.append(ob)
        zmax = max(v.co.z for v in ob.data.vertices); info[ob.name] = dict(tris=tri_count(ob), zmax=round(zmax, 3), mats=[m.name for m in ob.data.materials])
        print(ob.name, info[ob.name])
    for ob in meshes:
        for m in ob.modifiers: m.show_viewport = False
    build_clips(rig)
    for ob in meshes:
        for m in ob.modifiers: m.show_viewport = True
    if os.environ.get('ZOMBIE_CHECK'): check_ground(rig, meshes)
    export_character(OUT_GLB, rig, meshes)
    write_json(info, [b.name for b in rig.data.bones])
    return info

def check_ground(rig, meshes, names=None):
    """Blender-side sanity check: lowest vertex of the evaluated skinned mesh over every frame of every clip."""
    ad = rig.animation_data; saved = [(t, t.mute) for t in ad.nla_tracks]
    for t in ad.nla_tracks: t.mute = True
    for ob in meshes:
        if names and ob.name not in names: continue
        for o in meshes: o.hide_viewport = o is not ob
        for act in sorted(bpy.data.actions, key=lambda a: a.name):
            if os.environ.get('ZOMBIE_CHECK') != '2' and act.name not in ('Death', 'Walk', 'Run'): continue
            ad.action = act
            try: ad.action_slot = act.slots[0]
            except Exception: pass
            f0, f1 = [int(x) for x in act.frame_range]; lo = 9; at = None
            for f in range(f0, f1 + 1):
                bpy.context.scene.frame_set(f); dg = bpy.context.evaluated_depsgraph_get(); e = ob.evaluated_get(dg); me = e.to_mesh()
                pl = min(((e.matrix_world @ v.co) for v in me.vertices), key=lambda p: p.z); z = pl.z; e.to_mesh_clear()
                if z < lo: lo = z; at = (f, tuple(round(c, 2) for c in pl))
            print(f'CHECK {ob.name} {act.name:7s} lowest vertex z {lo:+.3f} at {at}')
    ad.action = None
    for t, m in saved: t.mute = m
    for o in meshes: o.hide_viewport = False

if __name__ == '__main__':
    main()
