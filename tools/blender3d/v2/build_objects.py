"""
Gravewave 3D - CAMP / CONTAINERS / LOOT / DECOR objects  ->  3d/models/objects.glb + objects.json
Run:   /home/claude/bpyenv/bin/python build_objects.py                 (everything)
       ONLY=Tent_Small,Campfire OUT=/tmp/objects/t.glb /home/claude/bpyenv/bin/python build_objects.py   (subset to a test file)
Every builder is a function b_<Name>() returning a Model 'Prop_<Name>'.  Helpers (panel, sweep, tent_cloth, torus, beam, pole, rope ...) are at the top.
"""
import sys, os, math, random, json
sys.path.insert(0, '/home/claude/the-ii-zombie-game/tools/blender3d/v2')
import gw_kit as K
from gw_kit import *
import bpy, bmesh
from mathutils import Vector

PI = math.pi
OUT_DEFAULT = '/home/claude/the-ii-zombie-game/3d/models/objects.glb'

# ============================================================================ colours / materials
_MC = {}
def tint(h, f):
    h = h.lstrip('#'); c = [min(255, max(0, int(int(h[i:i + 2], 16) * f))) for i in (0, 2, 4)]
    return '#%02x%02x%02x' % tuple(c)

def M(role, hexc, emit=None, estr=1.25):
    """Cached material per (role, colour). First colour of a role keeps the plain role name, others get a hex suffix (glow_* keep exact names)."""
    key = (role, hexc, emit)
    if key in _MC: return _MC[key]
    name = role if (role.startswith('glow_') or not any(k[0] == role for k in _MC)) else '%s_%s' % (role, hexc.lstrip('#'))
    if role.startswith('glow_') and any(k[0] == role and k != key for k in _MC): name = '%s_%s' % (role, hexc.lstrip('#'))
    m = mat(name, hexc, emit=emit, estr=estr); _MC[key] = m; return m

FLAME = lambda: M('glow_flame', '#ff9a3c', emit='#ff9a3c', estr=1.0)
FLAME2 = lambda: M('glow_flame', '#ffd25a', emit='#ffd25a', estr=1.0)
EMBER = lambda: M('glow_ember', '#ff5a1a', emit='#ff5a1a', estr=1.0)
LAMP = lambda: M('glow_lamp', '#ffd27a', emit='#ffd27a', estr=1.0)
DARK = lambda: M('dark', '#262320')

# ============================================================================ primitives (wrappers)
def bx(name, size, loc, m, rot=(0, 0, 0), bevel=None, taper=None, segs=1, smooth=False):
    if bevel is None: bevel = 0.0 if min(size) < 0.1 else min(0.022, min(size) * 0.2)
    elif bevel > min(size) * 0.48: bevel = min(size) * 0.48
    if min(size) < 0.045: bevel = 0.0
    return box(name, size, loc, m, rot=rot, bevel=bevel, taper=taper, smooth=smooth, segs=segs)

def pillow(name, size, loc, m, rot=(0, 0, 0), k=0.42, segs=1, seed=None, jit=0.0):
    """Soft rounded box (cushions, sacks, bags): big bevel + smooth shading."""
    o = box(name, size, loc, m, rot=rot, bevel=min(size) * k, smooth=True, segs=segs)
    if seed is not None and jit: jitter(o, jit, seed)
    return o

def cy(name, r, h, loc, m, r2=None, seg=None, rot=(0, 0, 0), cap=True, smooth=True, bevel=0.0):
    if seg is None:
        rr = max(r, r2 or 0); seg = 6 if rr < 0.045 else (8 if rr < 0.09 else (10 if rr < 0.2 else 12))
    return cyl(name, r, h, loc, m, r2=r2, seg=seg, rot=rot, cap=cap, smooth=smooth, bevel=bevel)

_kblob = K.blob
def blob(name, r, loc, material, subdiv=2, noise=0.22, seed=0, scale=(1, 1, 1), smooth=False, rot=(0, 0, 0), flat_bottom=0.0):
    """kit blob, but tiny blobs (r<0.07) use a 20-face icosphere (keeps the file small, still reads as a lumpy knob)."""
    if r * max(scale) < 0.075 and subdiv >= 1: subdiv = 0
    return _kblob(name, r, loc, material, subdiv=subdiv, noise=noise, seed=seed, scale=scale, smooth=smooth, rot=rot, flat_bottom=flat_bottom)

def jitter(ob, amt=0.01, seed=0, w=(1, 1, 1)):
    """Per-vertex random offset (hand-made irregularity)."""
    rnd = random.Random(seed)
    for v in ob.data.vertices:
        v.co += Vector(((rnd.random() - .5) * 2 * amt * w[0], (rnd.random() - .5) * 2 * amt * w[1], (rnd.random() - .5) * 2 * amt * w[2]))
    return ob

def squash(ob, s=(1, 1, 1)):
    for v in ob.data.vertices: v.co = Vector((v.co.x * s[0], v.co.y * s[1], v.co.z * s[2]))
    return ob

def _align(p0, p1):
    p0 = Vector(p0); p1 = Vector(p1); d = p1 - p0
    up = 'Y' if abs(d.normalized().y) < 0.95 else 'X'
    return (p0 + p1) / 2, d.length, d.to_track_quat('Z', up).to_euler()

def beam(name, p0, p1, w, t, m, bevel=None, segs=1):
    """Box from p0 to p1 (plank / stake / strut), cross-section w (local x) by t (local y)."""
    c, L, e = _align(p0, p1); return bx(name, (w, t, L), c, m, rot=e, bevel=bevel, segs=segs)

def pole(name, p0, p1, r, m, r2=None, seg=8, smooth=True):
    """Cylinder from p0 (radius r) to p1 (radius r2)."""
    c, L, e = _align(p0, p1); return cyl(name, r, L, c, m, r2=r2, seg=seg, rot=e, smooth=smooth)

def cord(name, p0, p1, r, m, sag=0.0, n=5, seg=5):
    p0 = Vector(p0); p1 = Vector(p1); pts = []
    for i in range(n + 1):
        t = i / n; p = p0.lerp(p1, t); p.z -= sag * 4 * t * (1 - t); pts.append(p)
    return tube(name, pts, [r] * len(pts), m, seg=seg, smooth=True)

def arc_pts(c, rx, rz, a0, a1, n, plane='xz'):
    pts = []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n; u = rx * math.cos(a); v = rz * math.sin(a)
        pts.append((c[0] + u, c[1], c[2] + v) if plane == 'xz' else (c[0], c[1] + u, c[2] + v))
    return pts

def handle(name, c, rx, rz, r, m, plane='xz', a0=0, a1=PI, n=8, seg=6):
    return tube(name, arc_pts(c, rx, rz, a0, a1, n, plane), [r] * (n + 1), m, seg=seg, smooth=True)

def torus(name, R, r, loc, m, rot=(0, 0, 0), seg=16, ring=8, sz=1.0, smooth=True):
    bm = bmesh.new(); rings = []
    for i in range(seg):
        a = 2 * PI * i / seg; rr = []
        for j in range(ring):
            b = 2 * PI * j / ring; rad = R + r * math.cos(b)
            rr.append(bm.verts.new((rad * math.cos(a), rad * math.sin(a), r * math.sin(b) * sz)))
        rings.append(rr)
    for i in range(seg):
        for j in range(ring):
            bm.faces.new((rings[i][j], rings[(i + 1) % seg][j], rings[(i + 1) % seg][(j + 1) % ring], rings[i][(j + 1) % ring]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return K._from_bm(name, bm, m, loc, rot, smooth)

def sweep(name, pts, length, loc, m, axis='y', smooth=False, bevel=0.0, rot=(0, 0, 0)):
    """Extrude polygon pts along an axis, centred on loc.  axis='y': pts=(x,z);  axis='x': pts=(y,z);  axis='z': pts=(x,y)."""
    bm = bmesh.new(); h = length / 2
    def Pt(a, b, t): return (a, t, b) if axis == 'y' else ((t, a, b) if axis == 'x' else (a, b, t))
    f = [bm.verts.new(Pt(a, b, -h)) for a, b in pts]; g = [bm.verts.new(Pt(a, b, h)) for a, b in pts]; n = len(pts)
    for fc in (f, g[::-1]):
        try: bm.faces.new(fc)
        except ValueError: pass
    for i in range(n):
        try: bm.faces.new((f[i], f[(i + 1) % n], g[(i + 1) % n], g[i]))
        except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel > 0: K._bevel(bm, bevel, 1)
    return K._from_bm(name, bm, m, loc, rot, smooth)

def arch_pts(w, h, base_h, n=8):
    """Closed profile (y,z) or (x,z): rectangle of height base_h topped by a half-ellipse (rounded lid)."""
    pts = [(-w / 2, 0), (w / 2, 0), (w / 2, base_h)]
    for i in range(1, n):
        a = i * PI / n; pts.append((w / 2 * math.cos(a), base_h + h * math.sin(a)))
    pts.append((-w / 2, base_h)); return pts
def arch_top(w, h, n=8, z0=0.0):
    pts = [(w / 2, z0)]
    for i in range(0, n + 1):
        a = i * PI / n; pts.append((w / 2 * math.cos(a), z0 + h * math.sin(a)))
    pts.append((-w / 2, z0)); return pts

def panel(m, name, c, w, h, t, n, mats, plane='xz', vertical=False, gap=0.012, seed=0, bevel=None, jit=0.004, rotj=0.012):
    """n planks filling a w x h face centred at c, thickness t.  plane 'xz' faces +-Y, 'yz' faces +-X.  Plank colours cycle through mats."""
    rnd = random.Random(seed)
    for k in range(n):
        if vertical: pw, ph, u, v = w / n - gap, h, -w / 2 + w / n * (k + .5), 0
        else: pw, ph, u, v = w, h / n - gap, 0, -h / 2 + h / n * (k + .5)
        jz = (rnd.random() - .5) * 2 * jit; jr = (rnd.random() - .5) * 2 * rotj
        mt = mats[rnd.randrange(len(mats))] if len(mats) > 1 else mats[0]
        if plane == 'xz': m.add(bx('%s_%d' % (name, k), (pw, t, ph), (c[0] + u, c[1] + jz, c[2] + v), mt, rot=(0, jr, 0) if not vertical else (jr, 0, 0), bevel=bevel))
        else: m.add(bx('%s_%d' % (name, k), (t, pw, ph), (c[0] + jz, c[1] + u, c[2] + v), mt, rot=(jr, 0, 0) if not vertical else (0, jr, 0), bevel=bevel))

def label(name, size, loc, m, rot=(0, 0, 0)):
    return bx(name, size, loc, m, rot=rot, bevel=0)

def stone(name, r, loc, m, seed, scale=(1, 1, 0.75), sub=1):
    return blob(name, r, loc, m, subdiv=sub, noise=0.22, seed=seed, scale=scale, smooth=False, rot=(0, 0, seed * 1.3), flat_bottom=0.3)

def flame(name, h, r, loc, m, bend_a=0.0, seed=0, seg=8):
    pr = [(r * .55, 0), (r, .25 * h), (r * .8, .5 * h), (r * .42, .78 * h), (r * .05, h)]
    o = lathe(name, pr, loc, m, seg=seg, smooth=True)
    if bend_a: bend(o, 'X', bend_a, 0, h)
    return jitter(o, r * 0.12, seed)

def tent_cloth(name, profile, d, m, loc=(0, 0, 0), sub=3, V=6, sag=0.06, bulge=0.04, crumple=0.0, seed=0, hmin=0.0):
    """Closed canvas tube along Y.  profile=[(x,z),...] left base -> ridge -> right base (z=0 at the ground)."""
    rnd = random.Random(seed)
    P = []
    for i in range(len(profile) - 1):
        a, b = Vector(profile[i]), Vector(profile[i + 1])
        for k in range(sub): P.append(a.lerp(b, k / sub))
    P.append(Vector(profile[-1])); N = len(P); zr = max(p[1] for p in P) or 1.0
    nrm = []
    for i in range(N):
        t = (P[min(i + 1, N - 1)] - P[max(i - 1, 0)]).normalized(); nrm.append(Vector((-t.y, t.x)))
    bm = bmesh.new(); rows = []
    noise = {}
    for j in range(V + 1):
        y = -d / 2 + d * j / V; s = 1 - (2 * y / d) ** 2; row = []
        for i in range(N):
            x, z = P[i]; hf = z / zr; edge = 0 if i in (0, N - 1) else 1
            if (i, j) not in noise: noise[(i, j)] = (rnd.random() - .5, rnd.random() - .5, rnd.random() - .5)
            nz = noise[(i, j)]
            x2 = x + nrm[i].x * bulge * s * edge + nz[0] * crumple * edge
            z2 = z - sag * s * hf * hf + nrm[i].y * bulge * s * edge + nz[2] * crumple * edge * hf
            y2 = y + nz[1] * crumple * edge * 0.5
            row.append(bm.verts.new((x2, y2, max(z2, 0.0) if z > 0.001 else z2)))
        rows.append(row)
    for j in range(V):
        for i in range(N - 1):
            bm.faces.new((rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]))
    for r_ in (rows[0], rows[-1]):
        try: bm.faces.new(r_)
        except ValueError: pass
    floor = [rows[j][0] for j in range(V + 1)] + [rows[j][-1] for j in range(V, -1, -1)]
    try: bm.faces.new(floor)
    except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return K._from_bm(name, bm, m, loc, (0, 0, 0), False)

# ============================================================================ model registry / finishing
BUILDERS = []
def reg(f): BUILDERS.append(f); return f

def new(name, col=None, tags=(), **meta):
    return Model('Prop_' + name, collider=col or [], tags=list(tags), **meta)

def consolidate(m):
    """Merge all single-material parts of a model into one mesh per material (fewer nodes, same look)."""
    apply_all_modifiers(m.meshes())
    groups = {}; keep = []
    for o in m.parts:
        if o.type == 'MESH' and len(o.data.materials) == 1 and o.data.materials[0] is not None: groups.setdefault(o.data.materials[0].name, []).append(o)
        else: keep.append(o)
    for k, objs in groups.items():
        j = join(objs, '%s__%s' % (m.name[5:], k)) if len(objs) > 1 else objs[0]
        if len(objs) == 1: j.name = '%s__%s' % (m.name[5:], k)
        keep.append(j)
    m.parts = keep

def check_ground(m):
    mn = 1e9
    bpy.context.view_layer.update()
    for o in m.meshes():
        for v in o.data.vertices: mn = min(mn, (o.matrix_world @ v.co).z)
    if mn < -0.055:
        d = -mn - 0.02
        for o in m.parts: o.location.z += d
        print('  lifted %s by %.3f (was %.3f below ground)' % (m.name, d, mn))

# ============================================================================ BUILDERS
# ---- camp batches follow -----------------------------------------------------

# ----------------------------------------------------------------------------- CAMP 1: tents, bedding, fire
def slope_pt(w, h, side, u, y, off=0.03):
    """Point on an A-frame slope: u=0 base .. 1 ridge. side=-1 left, +1 right. Returns (x,y,z) pushed outwards by off."""
    L = math.hypot(w / 2, h); n = Vector((-side * h / L, w / 2 / L)) if side < 0 else Vector((h / L, w / 2 / L))
    x = side * (w / 2) * (1 - u); z = h * u
    return (x + n.x * off, y, z + n.y * off), -side * math.atan2(h, w / 2) * (1 if side < 0 else 1)

def pegs(m, items, mt, mr, r=0.02):
    """items = [(ridge_or_edge_point, peg_xy)] -> cord + peg."""
    for i, (p0, (px, py)) in enumerate(items):
        m.add(cord('guy%d' % i, p0, (px, py, 0.07), r, mr, sag=0.03, n=5, seg=4))
        sx = 1 if px > 0 else -1
        m.add(pole('peg%d' % i, (px, py, -0.03), (px + sx * 0.05, py, 0.2), 0.026, mt, r2=0.018, seg=5))

@reg
def b_Tent_Small():
    m = new('Tent_Small', col=[(0, -0.6, 0.8), (0, 0.6, 0.8)], tags=['camp'], kind='tent')
    cv = M('canvas', '#c4ae74'); cvd = M('canvas', '#9c8856'); wd = M('wood', '#7a5a3a'); rp = M('rope', '#d8caa0'); st = M('stone', '#8a8d8f')
    w, d, h = 2.3, 2.7, 1.65
    m.add(tent_cloth('canvas', [(-w / 2, 0), (0, h), (w / 2, 0)], d, cv, sub=3, V=6, sag=0.08, bulge=0.07, crumple=0.012, seed=3))
    for s_ in (-1, 1):   # frame poles (inverted V at both gables)
        for yy in (-d / 2 - 0.045, d / 2 + 0.045):
            m.add(pole('fp', (s_ * 0.95, yy, 0.0), (0, yy, h + 0.1), 0.035, wd, seg=6))
    m.add(sweep('door', [(-0.5, 0), (0.5, 0), (0, 1.02)], 0.04, (0, -d / 2 - 0.012, 0), DARK(), axis='y'))
    m.add(sweep('flapL', [(-0.58, 0), (-0.22, 0), (-0.58, 0.78)], 0.03, (0, -d / 2 - 0.028, 0), cvd, axis='y'))
    m.add(sweep('flapR', [(0.58, 0), (0.22, 0), (0.58, 0.78)], 0.03, (0, -d / 2 - 0.028, 0), cvd, axis='y'))
    for side in (-1, 1):   # patches on the slopes
        p, a = slope_pt(w, h, side, 0.45, 0.35, 0.05); m.add(label('patch', (0.55, 0.5, 0.025), p, cvd, rot=(0, a, 0)))
        p, a = slope_pt(w, h, side, 0.3, -0.7, 0.05); m.add(label('patch', (0.3, 0.3, 0.025), p, M('canvas', '#8c6f45'), rot=(0, a, 0)))
    pegs(m, [((0, -d / 2 - 0.05, h + 0.02), (0, -d / 2 - 1.15)), ((0, d / 2 + 0.05, h + 0.02), (0, d / 2 + 1.15)),
             (slope_pt(w, h, -1, 0.4, -0.75, 0.0)[0], (-1.75, -0.75)), (slope_pt(w, h, 1, 0.4, 0.75, 0.0)[0], (1.75, 0.75)),
             (slope_pt(w, h, 1, 0.4, -0.75, 0.0)[0], (1.75, -0.75)), (slope_pt(w, h, -1, 0.4, 0.75, 0.0)[0], (-1.75, 0.75))], wd, rp)
    for i, (x, y, s) in enumerate([(-1.3, -1.2, 0.2), (1.28, 1.15, 0.17), (1.2, -1.25, 0.14)]):
        m.add(stone('rock%d' % i, s, (x, y, s * 0.5), st, 5 + i, sub=0))
    return m

@reg
def b_Tent_Large():
    m = new('Tent_Large', col=[(0, -1.5, 1.25), (0, 0, 1.6), (0, 1.5, 1.25)], tags=['camp'], kind='tent')
    cv = M('canvas', '#6c7a47'); cvd = M('canvas', '#566338'); trim = M('canvas', '#c9b98a'); wd = M('wood', '#7a5a3a'); rp = M('rope', '#d8caa0'); red = M('flag', '#b0443a')
    w, d, wh, rh = 3.6, 4.6, 1.2, 2.5
    m.add(tent_cloth('canvas', [(-w / 2, 0), (-w / 2, wh), (0, rh), (w / 2, wh), (w / 2, 0)], d, cv, sub=2, V=8, sag=0.1, bulge=0.05, crumple=0.01, seed=4))
    # eave trims + ridge trim
    for s_ in (-1, 1):
        m.add(bx('eave', (0.09, d + 0.05, 0.08), (s_ * (w / 2 + 0.035), 0, wh), trim, bevel=0.015))
    m.add(bx('door', (1.1, 0.04, 1.6), (0, -d / 2 - 0.012, 0.8), DARK(), bevel=0))
    m.add(sweep('doorTop', [(-0.55, 1.6), (0.55, 1.6), (0, 1.95)], 0.04, (0, -d / 2 - 0.012, 0), DARK(), axis='y'))
    for s_ in (-1, 1):
        m.add(sweep('flap', [(s_ * 0.62, 0), (s_ * 0.28, 0), (s_ * 0.62, 1.5)], 0.03, (0, -d / 2 - 0.03, 0), cvd, axis='y'))
    # porch awning
    m.add(bx('awning', (2.5, 1.25, 0.05), (0, -d / 2 - 0.55, 1.95), trim, rot=(0.26, 0, 0), bevel=0.01))
    m.add(bx('valance', (2.5, 0.04, 0.2), (0, -d / 2 - 1.14, 1.78), red, bevel=0.01))
    for s_ in (-1, 1): m.add(pole('porchpole', (s_ * 1.15, -d / 2 - 1.1, 0), (s_ * 1.15, -d / 2 - 1.1, 1.85), 0.045, wd, seg=6))
    # window flaps (dark) on the sides
    for s_ in (-1, 1): m.add(label('win', (0.04, 0.7, 0.5), (s_ * (w / 2 + 0.05), 0.4, 0.75), DARK()))
    # pennant on the ridge pole
    m.add(pole('flagpole', (0, -d / 2 + 0.2, rh - 0.1), (0, -d / 2 + 0.2, rh + 0.95), 0.03, wd, seg=6))
    m.add(sweep('flag', [(0, 0), (0.55, 0.12), (0, 0.3)], 0.025, (0.03, -d / 2 + 0.2, rh + 0.62), red, axis='y'))
    corners = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            corners.append(((sx * (w / 2 + 0.07), sy * (d / 2 - 0.15), wh * 0.9), (sx * (w / 2 + 1.1), sy * (d / 2 + 0.55))))
    pegs(m, corners + [((0, d / 2 + 0.05, rh - 0.05), (0, d / 2 + 1.5))], wd, rp, r=0.022)
    # sack of supplies at the back wall
    m.add(pillow('sack', (0.5, 0.4, 0.55), (w / 2 + 0.45, 1.3, 0.28), M('burlap', '#b69b66'), k=0.4, seed=2, jit=0.01))
    return m

@reg
def b_Tent_Torn():
    m = new('Tent_Torn', col=[(-0.2, 0, 1.0), (0.5, 0.1, 0.9)], tags=['camp', 'ruin'], kind='tent')
    cv = M('canvas', '#b4ac92'); cvd = M('canvas', '#7e775f'); wd = M('wood', '#6a5036'); wl = M('wood', '#b59a68'); rp = M('rope', '#cbbd95'); dk = DARK()
    w, d = 2.3, 2.7
    prof = [(-w / 2, 0), (-0.55, 0.85), (-0.1, 1.2), (0.45, 0.62), (0.85, 0.3), (w / 2 + 0.1, 0.0)]
    m.add(tent_cloth('canvas', prof, d, cv, sub=3, V=7, sag=0.22, bulge=0.05, crumple=0.07, seed=9))
    # holes (dark jagged patches) on the intact slope and the fallen part
    j1 = [(-0.2, -0.15), (0.05, -0.3), (0.28, -0.1), (0.2, 0.18), (-0.02, 0.32), (-0.24, 0.12)]
    a = -math.atan2(0.85, 0.6); m.add(sweep('hole', j1, 0.03, (-0.82, 0.25, 0.5), dk, axis='z', rot=(0, a, 0)))
    j2 = [(-0.15, -0.12), (0.12, -0.2), (0.3, 0.05), (0.1, 0.22), (-0.14, 0.14)]
    m.add(sweep('hole2', j2, 0.03, (0.45, -0.55, 0.57), dk, axis='z', rot=(0, 0.35, 0)))
    m.add(sweep('hole3', j2, 0.03, (-0.5, -0.8, 0.5), dk, axis='z', rot=(0, a, 0.5)))
    # front door hole + sagging flap
    m.add(sweep('door', [(-0.62, 0), (0.15, 0), (-0.25, 0.85)], 0.04, (0, -d / 2 - 0.012, 0), dk, axis='y'))
    # broken poles
    m.add(pole('pole_broken', (1.1, -1.0, 0.08), (0.1, 0.8, 0.62), 0.04, wd, r2=0.03, seg=6))
    m.add(pole('splinter', (0.1, 0.8, 0.62), (-0.15, 1.18, 0.78), 0.03, wl, r2=0.008, seg=5))
    m.add(pole('pole_up', (-0.78, -d / 2 - 0.05, 0), (-0.5, -d / 2 - 0.05, 1.3), 0.04, wd, seg=6))
    m.add(pole('pole_stick', (0.6, 0.1, 0.35), (1.0, 0.55, 1.35), 0.04, wd, r2=0.03, seg=6)); m.add(pole('pole_stick_tip', (1.0, 0.55, 1.35), (1.08, 0.64, 1.56), 0.03, wl, r2=0.006, seg=5))
    m.add(bx('banner', (0.14, 0.02, 0.5), (-0.46, -d / 2 - 0.08, 1.0), M('canvas', '#8a3b30'), rot=(0, 0.1, 0.1), bevel=0, taper=(0.6, 1.0)))
    m.add(pole('pole_up2', (-0.75, d / 2 + 0.05, 0), (-0.45, d / 2 + 0.05, 1.15), 0.035, wd, seg=6))
    # rags hanging from the rips
    for i, (x, y, z, l) in enumerate([(-0.9, -0.1, 0.45, 0.45), (-0.65, 0.5, 0.72, 0.4), (0.9, -0.2, 0.22, 0.3)]):
        m.add(bx('rag%d' % i, (0.1, 0.02, l), (x, y, z), cvd, rot=(0.0, 0.12 * i, 0.15), bevel=0.004))
    # cut guy rope + loose pegs
    m.add(cord('cutrope', (-0.05, -d / 2 - 0.1, 1.0), (-0.9, -d / 2 - 1.4, 0.05), 0.022, rp, sag=0.12, n=6, seg=4))
    m.add(pole('peg1', (-1.1, -1.9, 0.03), (-0.95, -1.7, 0.1), 0.026, wd, seg=5))
    m.add(pole('peg2', (1.5, -1.6, 0.03), (1.65, -1.45, 0.08), 0.026, wd, seg=5))
    m.add(cord('rope2', (1.0, d / 2 + 0.05, 0.3), (1.6, d / 2 + 1.0, 0.04), 0.022, rp, sag=0.04, n=4, seg=4))
    m.add(pole('peg3', (1.6, d / 2 + 1.0, -0.03), (1.65, d / 2 + 1.0, 0.18), 0.026, wd, r2=0.018, seg=5))
    # scattered: tin cup + scorch patch
    m.add(cy('cup', 0.07, 0.1, (-1.4, -1.0, 0.05), M('steel', '#7f878e'), r2=0.06, seg=8))
    m.add(cy('scorch', 0.45, 0.012, (1.5, 0.3, 0.006), M('ash', '#3b3732'), seg=10))
    return m

@reg
def b_Bedroll():
    m = new('Bedroll', tags=['camp', 'loot'], kind='bedding')
    bl = M('blanket', '#4f6f86'); bd = M('blanket', '#2f475a'); orn = M('stripe', '#c9772e'); lt = M('leather', '#6a4a30'); cr = M('cloth', '#d8cfb4')
    R, L = 0.2, 0.95
    m.add(cy('roll', R, L, (0, 0, R), bl, rot=(0, PI / 2, 0), seg=14))
    for s_ in (-1, 1):
        m.add(cy('endring', R - 0.01, 0.03, (s_ * (L / 2 + 0.005), 0, R), bd, rot=(0, PI / 2, 0), seg=14))
        m.add(cy('endmid', 0.13, 0.04, (s_ * (L / 2 + 0.012), 0, R), bl, rot=(0, PI / 2, 0), seg=12))
        m.add(cy('endcore', 0.06, 0.05, (s_ * (L / 2 + 0.018), 0, R), bd, rot=(0, PI / 2, 0), seg=10))
    for x in (-0.12, 0.0, 0.12): m.add(cy('stripe', R + 0.006, 0.05, (x, 0, R), orn, rot=(0, PI / 2, 0), seg=14))
    for s_ in (-1, 1):
        m.add(cy('strap', R + 0.014, 0.075, (s_ * 0.3, 0, R), lt, rot=(0, PI / 2, 0), seg=14))
        m.add(bx('buckle', (0.05, 0.05, 0.03), (s_ * 0.3, 0, 2 * R + 0.02), M('brass', '#c9a24a'), bevel=0.006))
    return m

@reg
def b_Bed_Makeshift():
    m = new('Bed_Makeshift', col=[(0, -0.5, 0.55), (0, 0.5, 0.55)], tags=['camp', 'deco'], kind='bed')
    wd = M('wood', '#7a5a3a'); wl = M('plank', '#b39363'); straw = M('straw', '#cdb261'); blk = M('blanket', '#a5694c'); blk2 = M('blanket', '#7b4a36')
    pil = M('cloth', '#d6cfb8'); w, l = 1.0, 2.0
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.add(pole('post', (sx * w / 2, sy * (l / 2 - 0.05), 0.0), (sx * w / 2, sy * (l / 2 - 0.05), 0.5 + (0.28 if sy > 0 else 0.0)), 0.055, wd, seg=7))
        m.add(beam('rail', (sx * w / 2, -l / 2 + 0.05, 0.38), (sx * w / 2, l / 2 - 0.05, 0.38), 0.07, 0.11, wd))
    for sy in (-1, 1): m.add(beam('endrail', (-w / 2, sy * (l / 2 - 0.05), 0.38), (w / 2, sy * (l / 2 - 0.05), 0.38), 0.07, 0.11, wd))
    m.add(beam('headboard', (-w / 2, l / 2 - 0.05, 0.7), (w / 2, l / 2 - 0.05, 0.7), 0.08, 0.14, wd))
    for i in range(7): m.add(bx('slat', (w - 0.02, 0.2, 0.035), (0, -0.84 + i * 0.28, 0.4), wl, rot=(0, 0, 0.0), bevel=0.008))
    m.add(pillow('straw', (w - 0.1, l - 0.3, 0.2), (0, -0.02, 0.52), straw, k=0.35, seed=1, jit=0.02))
    m.add(pillow('blanket', (w - 0.02, 1.15, 0.1), (0, -0.35, 0.62), blk, k=0.4, seed=2, jit=0.008))
    m.add(bx('cuff', (w - 0.005, 0.16, 0.03), (0, 0.18, 0.66), M('blanket', '#d9c9a5'), bevel=0))
    m.add(pillow('pillow', (0.6, 0.34, 0.15), (0, 0.76, 0.66), pil, k=0.42, seed=3, jit=0.01))
    for i, (x, y) in enumerate([(-0.42, 0.95), (0.35, -0.95), (0.46, 0.3)]):   # straw tufts
        m.add(blob('tuft%d' % i, 0.09, (x, y, 0.45), straw, subdiv=1, noise=0.3, seed=i, scale=(1.4, 1, 0.8)))
    return m

def fire_tongues(m, c, k=1.0, seg=6):
    """Cluster of pointed flame tongues (orange outside, yellow core in front)."""
    x, y, z = c
    for i, (dx, dy, h, r, b) in enumerate([(0, 0.02, 1.0, 0.2, 0.1), (-0.17, 0.08, 0.62, 0.13, -0.5), (0.17, 0.05, 0.7, 0.14, 0.5), (0.02, 0.17, 0.55, 0.12, -0.2), (-0.06, -0.15, 0.48, 0.12, 0.3)]):
        m.add(flame('flame%d' % i, h * k, r * k, (x + dx * k, y + dy * k, z), FLAME(), b, i + 1, seg=seg))
    for i, (dx, dy, h, r, b) in enumerate([(0.0, -0.1, 0.62, 0.11, 0.15), (-0.12, -0.12, 0.38, 0.08, -0.4), (0.13, -0.08, 0.34, 0.08, 0.4)]):
        m.add(flame('flamecore%d' % i, h * k, r * k, (x + dx * k, y + dy * k, z + 0.02 * k), FLAME2(), b, i + 7, seg=seg))

@reg
def b_Campfire():
    m = new('Campfire', col=[(0, 0, 0.55)], tags=['camp', 'light'], kind='fire')
    st = [M('stone', '#8a8d8f'), M('stone', '#62666a'), M('stone', '#aeb1b2')]; ash = M('ash', '#3b3732'); ch = M('charcoal', '#2d2420'); chl = M('charcoal', '#4a3a2e')
    for i in range(8):
        a = 2 * PI * i / 8 + 0.15 * math.sin(i * 3); r = 0.62 + 0.04 * math.sin(i * 1.7)
        s = 0.19 + 0.05 * ((i * 7) % 3) / 2
        m.add(stone('ringstone%d' % i, s * 1.12, (r * math.cos(a), r * math.sin(a), s * 0.6), st[i % 3], i + 11, scale=(1.15, 1.0, 0.8)))
    m.add(cy('ash', 0.56, 0.05, (0, 0, 0.025), ash, seg=12))
    for i in range(5):    # logs leaning inwards
        a = 2 * PI * i / 5 + 0.4; p0 = (0.45 * math.cos(a), 0.45 * math.sin(a), 0.1); p1 = (0.05 * math.cos(a + 0.7), 0.05 * math.sin(a + 0.7), 0.5 - 0.04 * (i % 2))
        m.add(pole('log%d' % i, p0, p1, 0.075, ch if i % 2 else chl, r2=0.06, seg=7))
        m.add(blob('ember%d' % i, 0.055, ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2 + 0.04), EMBER(), subdiv=1, noise=0.25, seed=i, scale=(1, 1, 0.7)))
    fire_tongues(m, (0, 0, 0.3), 1.0)
    return m

@reg
def b_Fire_Spit():
    m = new('Fire_Spit', col=[(-0.85, 0, 0.2), (0.85, 0, 0.2)], tags=['camp'], kind='spit')
    wd = M('wood', '#6a4f33'); wl = M('wood', '#9a7449'); iron = M('iron', '#3b3f44'); st = M('stone', '#8a8d8f'); fish = M('fish', '#b9bfc2'); fd = M('fish', '#7e868a')
    for s_ in (-1, 1):
        x = s_ * 0.85
        m.add(pole('leg', (s_ * 0.93, 0, 0), (x, 0, 1.0), 0.055, wd, r2=0.045, seg=7))
        m.add(pole('forkA', (x, 0, 0.82), (x - s_ * 0.0, 0.13, 1.14), 0.035, wd, r2=0.03, seg=6))
        m.add(pole('forkB', (x, 0, 0.82), (x, -0.13, 1.14), 0.035, wd, r2=0.03, seg=6))
        for i, (px, py) in enumerate([(0.1, 0.12), (-0.1, 0.1), (0.0, -0.14)]):
            m.add(stone('foot', 0.12, (s_ * 0.93 + px, py, 0.05), st, 20 + i + (3 if s_ > 0 else 0), sub=0))
    m.add(pole('rod', (-1.12, 0, 1.08), (1.12, 0, 1.08), 0.035, iron, seg=8))
    for s_ in (-1, 1): m.add(cy('rodcap', 0.05, 0.05, (s_ * 1.12, 0, 1.08), wl, rot=(0, PI / 2, 0), seg=8))
    # hook + pot
    m.add(handle('hook', (0.0, 0, 0.96), 0.06, 0.12, 0.018, iron, a0=PI * 0.1, a1=PI, n=6))
    m.add(cy('chain', 0.014, 0.28, (0, 0, 0.82), iron, seg=5))
    pot = lathe('pot', [(0.2, 0), (0.28, 0.06), (0.31, 0.22), (0.3, 0.38), (0.33, 0.4), (0.33, 0.43), (0.28, 0.43), (0.28, 0.38), (0.03, 0.38)], (0, 0, 0.36), iron, seg=12)
    m.add(pot)
    m.add(cy('stew', 0.275, 0.02, (0, 0, 0.745), M('stew', '#7a4a2a'), seg=12))
    m.add(handle('bail', (0, 0, 0.76), 0.33, 0.28, 0.018, iron, a0=0, a1=PI, n=8))
    # skewered fish on the left half of the rod
    m.add(blob('fish', 0.12, (-0.62, 0, 0.93), fish, subdiv=1, noise=0.05, seed=1, scale=(1.9, 0.5, 0.8), smooth=True))
    m.add(sweep('fishtail', [(0, 0), (0.12, 0.1), (0.12, -0.1)], 0.02, (-0.9, 0, 0.93), fd, axis='y'))
    m.add(blob('fish2', 0.12, (0.65, 0, 0.93), fish, subdiv=1, noise=0.05, seed=2, scale=(1.7, 0.5, 0.75), smooth=True))
    m.add(sweep('fishtail2', [(0, 0), (-0.12, 0.1), (-0.12, -0.1)], 0.02, (0.88, 0, 0.93), fd, axis='y'))
    return m

@reg
def b_Cooking_Pot():
    m = new('Cooking_Pot', tags=['camp', 'junk'], kind='cookware')
    iron = M('iron', '#3b3f44'); ird = M('iron', '#2a2d31'); stew = M('stew', '#8a4f2c'); wd = M('wood', '#8a6840'); grn = M('veg', '#5f8a3c'); org = M('veg', '#d9772b')
    pot = lathe('pot', [(0.19, 0), (0.27, 0.05), (0.31, 0.22), (0.31, 0.34), (0.34, 0.36), (0.34, 0.39), (0.29, 0.39), (0.29, 0.33), (0.03, 0.33)], (0, 0, 0.0), iron, seg=14)
    m.add(pot)
    m.add(torus('rim', 0.31, 0.025, (0, 0, 0.375), ird, seg=14, ring=6))
    m.add(cy('stew', 0.295, 0.02, (0, 0, 0.335), stew, seg=14))
    for i, (x, y, c) in enumerate([(0.1, 0.08, grn), (-0.12, 0.05, org), (0.02, -0.14, org), (-0.05, 0.16, grn)]):
        m.add(blob('veg%d' % i, 0.05, (x, y, 0.345), c, subdiv=1, noise=0.2, seed=i, scale=(1, 1, 0.7)))
    m.add(handle('bail', (0, 0, 0.36), 0.35, 0.3, 0.018, ird, a0=0.05, a1=PI - 0.05, n=8))
    for i in range(3):
        a = i * 2 * PI / 3 + 0.5; m.add(pole('leg', (0.2 * math.cos(a), 0.2 * math.sin(a), 0.03), (0.26 * math.cos(a), 0.26 * math.sin(a), -0.0), 0.03, ird, seg=5))
    m.add(pole('ladle', (0.05, -0.1, 0.35), (0.42, -0.32, 0.5), 0.02, wd, seg=6))
    m.add(cy('ladlebowl', 0.055, 0.04, (0.04, -0.1, 0.34), wd, seg=8))
    return m


# ----------------------------------------------------------------------------- CAMP 2: workbenches, storage, water, food, light, defence
def barrel_prof(r=0.38, h=0.95, bulge=1.08):
    return [(r * 0.8, 0), (r * 0.93, 0.05 * h), (r * 1.02, 0.25 * h), (r * bulge, 0.5 * h), (r * 1.02, 0.75 * h), (r * 0.93, 0.95 * h), (r * 0.86, h)]
def prof_r(prof, z):
    for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
        if z0 <= z <= z1: return r0 + (r1 - r0) * (z - z0) / max(1e-6, z1 - z0)
    return prof[-1][0]

def stave_barrel(m, name, r, h, wood, hoop, loc=(0, 0, 0), open_top=True, hoops=(0.12, 0.38, 0.62, 0.86), seg=16):
    pr = barrel_prof(r, h)
    prof = pr + ([(pr[-1][0] - 0.035, h), (pr[-1][0] - 0.035, h - 0.07), (0.03, h - 0.07)] if open_top else [])
    m.add(lathe(name, prof, loc, wood, seg=seg, smooth=False))
    for i, f in enumerate(hoops):
        z = f * h; m.add(cy('%s_hoop%d' % (name, i), prof_r(pr, z) + 0.014, 0.055, (loc[0], loc[1], loc[2] + z), hoop, seg=seg, cap=False, smooth=False))
    return pr

@reg
def b_Workbench_L1():
    m = new('Workbench_L1', col=[(-0.5, 0, 0.5), (0.5, 0, 0.5)], tags=['camp', 'workbench'], level=1)
    wd = M('wood', '#7e6849'); wl = M('plank', '#a58a5e'); wk = M('plank', '#8f774f'); iron = M('iron', '#3b3f44'); st = M('steel', '#8a9298'); hd = M('wood', '#8a6840')
    L, D, Z = 1.6, 0.8, 0.9
    for i in range(5):
        m.add(bx('top%d' % i, (L + (i % 2) * 0.06 - 0.03, 0.15, 0.05), (0.02 * (i % 3 - 1), -0.32 + i * 0.16, Z), [wl, wk][i % 2], rot=(0, 0.015 * (i - 2), 0.01 * (i - 2))))
    for s_ in (-1, 1): m.add(bx('batten', (0.08, D - 0.02, 0.05), (s_ * 0.55, 0, Z - 0.06), wd))
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.add(beam('leg', (sx * 0.68, sy * 0.3, 0.0), (sx * (0.66 - 0.03 * sy), sy * 0.28, Z - 0.03), 0.08, 0.08, wd))
    m.add(beam('brace', (-0.66, -0.31, 0.15), (0.0, -0.31, 0.72), 0.05, 0.04, wd))
    m.add(beam('brace2', (0.67, 0.31, 0.12), (0.67, -0.29, 0.5), 0.05, 0.04, wd))
    m.add(beam('lowbar', (-0.68, 0.3, 0.3), (0.68, 0.3, 0.3), 0.06, 0.05, wd))
    # tools: hammer, saw, nail jar
    m.add(cy('hammer_h', 0.018, 0.34, (-0.45, -0.1, Z + 0.045), hd, rot=(0, PI / 2, 0.3), seg=6)); m.add(bx('hammer_head', (0.05, 0.05, 0.11), (-0.34, -0.14, Z + 0.07), iron, rot=(0, 0, 0.3), bevel=0.008))
    m.add(sweep('saw', [(0, 0), (0.5, 0.0), (0.5, 0.07), (0.0, 0.1)], 0.012, (0.1, 0.12, Z + 0.027), st, axis='z', rot=(0, 0, -0.15)))
    m.add(bx('sawgrip', (0.13, 0.05, 0.04), (0.06, 0.14, Z + 0.06), hd, rot=(0, 0, -0.15), bevel=0.01))
    m.add(cy('jar', 0.065, 0.13, (0.52, 0.0, Z + 0.115), M('glass', '#9fc5d6'), seg=8)); m.add(cy('jarlid', 0.068, 0.025, (0.52, 0.0, Z + 0.19), iron, seg=8))
    m.add(bx('offcut', (0.3, 0.08, 0.04), (0.45, -0.22, Z + 0.045), wl, rot=(0, 0, 0.5)))
    return m

@reg
def b_Workbench_L2():
    m = new('Workbench_L2', col=[(-0.55, 0, 0.55), (0.55, 0, 0.55)], tags=['camp', 'workbench'], level=2)
    wd = M('wood', '#6f5233'); wl = M('plank', '#b0915f'); wk = M('plank', '#9c7e50'); iron = M('iron', '#3b3f44'); st = M('steel', '#8a9298'); hd = M('wood', '#8a6840'); red = M('paint', '#a63a32'); jar = M('glass', '#9fc5d6')
    L, D, Z = 1.9, 0.85, 0.92
    for i in range(3): m.add(bx('top%d' % i, (L, 0.28, 0.08), (0, -0.28 + i * 0.28, Z), [wl, wk, wl][i], bevel=0.012))
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('leg', (0.11, 0.11, Z - 0.04), (sx * 0.8, sy * 0.32, (Z - 0.04) / 2), wd, bevel=0.012))
        m.add(bx('sideApron', (0.07, D - 0.1, 0.12), (sx * 0.8, 0, Z - 0.12), wd))
    for sy in (-1, 1):
        m.add(bx('apron', (1.5, 0.06, 0.12), (0, sy * 0.32, Z - 0.12), wd)); m.add(bx('lowrail', (1.5, 0.06, 0.07), (0, sy * 0.32, 0.22), wd))
    for i in range(4): m.add(bx('shelf', (1.5, 0.14, 0.035), (0, -0.31 + i * 0.2, 0.26), wk if i % 2 else wl, bevel=0.008))
    # back board with hanging tools
    for sx in (-1, 1): m.add(bx('backpost', (0.07, 0.07, 0.75), (sx * 0.85, 0.38, Z + 0.34), wd))
    m.add(bx('backboard', (1.8, 0.04, 0.6), (0, 0.4, Z + 0.45), wd, bevel=0.008))
    m.add(bx('hang_hammer', (0.04, 0.03, 0.3), (-0.5, 0.36, Z + 0.45), hd)); m.add(bx('hh', (0.14, 0.04, 0.06), (-0.5, 0.36, Z + 0.6), iron, bevel=0.008))
    m.add(sweep('hang_saw', [(-0.09, -0.2), (0.09, -0.2), (0.07, 0.2), (-0.09, 0.2)], 0.012, (-0.15, 0.36, Z + 0.45), st, axis='y'))
    m.add(bx('hs_grip', (0.1, 0.04, 0.12), (-0.15, 0.36, Z + 0.7), hd, bevel=0.01))
    m.add(bx('hang_wrench', (0.04, 0.02, 0.32), (0.25, 0.37, Z + 0.46), st, bevel=0.006)); m.add(torus('wr_ring', 0.045, 0.015, (0.25, 0.37, Z + 0.64), st, rot=(PI / 2, 0, 0), seg=10, ring=5))
    m.add(bx('hang_plane', (0.12, 0.04, 0.2), (0.6, 0.36, Z + 0.4), red, bevel=0.01))
    # vise, front-left corner of the top
    m.add(bx('vise_body', (0.2, 0.2, 0.14), (-0.78, -0.42, Z + 0.11), iron, bevel=0.012)); m.add(bx('vise_jaw', (0.17, 0.05, 0.1), (-0.78, -0.55, Z + 0.15), st, bevel=0.01))
    m.add(cy('vise_screw', 0.014, 0.28, (-0.78, -0.68, Z + 0.12), st, rot=(PI / 2, 0, 0), seg=6)); m.add(cy('vise_bar', 0.012, 0.18, (-0.78, -0.8, Z + 0.12), iron, rot=(0, PI / 2, 0), seg=6))
    m.add(blob('vise_knob', 0.03, (-0.69, -0.8, Z + 0.12), iron, subdiv=1, noise=0.0, seed=1, smooth=True)); m.add(blob('vise_knob2', 0.03, (-0.87, -0.8, Z + 0.12), iron, subdiv=1, noise=0.0, seed=1, smooth=True))
    # top items: board, jar, tin
    m.add(bx('board', (0.55, 0.2, 0.05), (0.15, -0.15, Z + 0.065), wl, rot=(0, 0, 0.12)))
    m.add(cy('jar', 0.07, 0.15, (0.72, -0.2, Z + 0.115), jar, seg=8)); m.add(cy('jarlid', 0.073, 0.03, (0.72, -0.2, Z + 0.205), iron, seg=8))
    m.add(bx('tin', (0.2, 0.14, 0.09), (0.45, 0.2, Z + 0.085), M('tin', '#a8a28f'), bevel=0.01))
    m.add(bx('box_shelf', (0.32, 0.22, 0.14), (0.35, -0.3, 0.355), red, bevel=0.012)); m.add(cy('jar2', 0.065, 0.16, (-0.35, -0.3, 0.37), jar, seg=8))
    return m

@reg
def b_Workbench_L3():
    m = new('Workbench_L3', col=[(-0.3, 0, 0.6), (0.4, 0, 0.6), (1.3, 0, 0.55)], tags=['camp', 'workbench'], level=3)
    steel = M('steel', '#7f878e'); sd = M('steel', '#555c62'); iron = M('iron', '#33373c'); blue = M('paint', '#3a5f7d'); brick = M('brick', '#9c5b45'); brd = M('brick', '#774434')
    bark = M('bark', '#5a4230'); wl = M('wood', '#9a7449'); red = M('paint', '#a63a32'); rv = M('steel', '#aab0b5'); hd = M('wood', '#8a6840')
    L, D, Z = 2.0, 0.9, 0.95
    m.add(bx('top', (L, D, 0.07), (0, 0, Z), steel, bevel=0.015)); m.add(bx('rim', (L + 0.04, D + 0.04, 0.04), (0, 0, Z - 0.05), sd, bevel=0.01))
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('leg', (0.1, 0.1, Z - 0.05), (sx * 0.9, sy * 0.38, (Z - 0.05) / 2), blue, bevel=0.012))
    for sy in (-1, 1): m.add(bx('railL', (1.7, 0.06, 0.1), (0, sy * 0.38, 0.55), blue)); m.add(bx('railLow', (1.7, 0.06, 0.08), (0, sy * 0.38, 0.14), blue))
    for sx in (-1, 1): m.add(bx('railS', (0.06, 0.7, 0.1), (sx * 0.9, 0, 0.55), blue))
    m.add(bx('shelf', (1.7, 0.7, 0.04), (0, 0, 0.5), sd, bevel=0.01))
    for i in range(7): m.add(cy('rivet%d' % i, 0.018, 0.015, (-0.84 + i * 0.28, -0.4, Z + 0.043), rv, seg=6))
    # drawer-ish front panel
    m.add(bx('drawer', (0.7, 0.04, 0.2), (0.4, -0.46, 0.72), blue, bevel=0.008)); m.add(bx('dh', (0.2, 0.04, 0.03), (0.4, -0.5, 0.72), sd, bevel=0.006))
    # vise
    m.add(bx('vise_body', (0.2, 0.2, 0.14), (-0.55, -0.3, Z + 0.1), iron, bevel=0.012)); m.add(bx('vise_jaw', (0.17, 0.05, 0.1), (-0.55, -0.43, Z + 0.13), sd, bevel=0.01))
    m.add(cy('vise_screw', 0.014, 0.25, (-0.55, -0.55, Z + 0.1), steel, rot=(PI / 2, 0, 0), seg=6))
    # tools: hammer, tongs
    m.add(cy('hammer_h', 0.02, 0.4, (0.1, -0.25, Z + 0.055), hd, rot=(0, PI / 2, 0.4), seg=6)); m.add(bx('hammer_head', (0.07, 0.07, 0.15), (0.24, -0.3, Z + 0.09), iron, rot=(0, 0, 0.4), bevel=0.01))
    m.add(bx('tongA', (0.5, 0.03, 0.02), (0.45, 0.15, Z + 0.045), iron, rot=(0, 0, 0.15), bevel=0.005)); m.add(bx('tongB', (0.5, 0.03, 0.02), (0.45, 0.2, Z + 0.045), iron, rot=(0, 0, -0.1), bevel=0.005))
    # anvil on a stump (left of the bench)
    m.add(cy('stump', 0.3, 0.55, (-1.5, 0, 0.275), bark, seg=10, r2=0.32)); m.add(cy('stumptop', 0.28, 0.02, (-1.5, 0, 0.555), wl, seg=10))
    m.add(bx('anv_base', (0.36, 0.26, 0.1), (-1.5, 0, 0.61), iron, bevel=0.015)); m.add(bx('anv_waist', (0.2, 0.18, 0.12), (-1.5, 0, 0.72), iron, bevel=0.02))
    m.add(bx('anv_face', (0.62, 0.2, 0.1), (-1.5, 0, 0.83), sd, bevel=0.018))
    m.add(cy('anv_horn', 0.1, 0.3, (-1.9, 0, 0.83), sd, r2=0.02, rot=(0, -PI / 2, 0), seg=8))
    m.add(bx('anv_step', (0.14, 0.2, 0.05), (-1.12, 0, 0.81), sd, bevel=0.01))
    # forge on the right (brick hearth + hood + chimney) with glowing coals
    fx = 1.45
    m.add(bx('hearth', (0.95, 0.85, 0.75), (fx, 0.05, 0.375), brick, bevel=0.03, segs=1))
    for i in range(4): m.add(bx('brline', (0.97, 0.87, 0.02), (fx, 0.05, 0.14 + i * 0.17), brd, bevel=0.0))
    m.add(bx('hearthrim', (0.99, 0.89, 0.07), (fx, 0.05, 0.78), brd, bevel=0.015))
    m.add(bx('coalbed', (0.7, 0.6, 0.03), (fx, -0.02, 0.83), M('charcoal', '#2d2420'), bevel=0.01))
    for i, (dx, dy) in enumerate([(-0.2, -0.12), (0.1, 0.1), (0.22, -0.1), (-0.1, 0.12), (0.0, -0.05), (0.28, 0.14), (-0.28, 0.02)]):
        m.add(blob('coal%d' % i, 0.075, (fx + dx, -0.02 + dy, 0.85), EMBER(), subdiv=1, noise=0.28, seed=i, scale=(1, 1, 0.7)))
    m.add(sweep('hood', [(-0.46, 1.25), (0.46, 1.25), (0.2, 1.95), (-0.2, 1.95)], 0.7, (fx, 0.25, 0), sd, axis='y', bevel=0.01))
    m.add(bx('chimney', (0.32, 0.32, 1.0), (fx, 0.38, 2.4), brd, bevel=0.02))
    m.add(bx('chimcap', (0.42, 0.42, 0.08), (fx, 0.38, 2.92), sd, bevel=0.015))
    for sx in (-1, 1): m.add(bx('hoodpost', (0.07, 0.07, 0.5), (fx + sx * 0.42, -0.28, 1.0), iron, bevel=0.008))
    # water bucket + bellows
    m.add(cy('bucket', 0.14, 0.22, (0.88, 0.58, 0.11), M('steel', '#7f878e'), r2=0.17, seg=10)); m.add(cy('water', 0.15, 0.01, (0.88, 0.58, 0.215), M('water', '#4b86a8'), seg=10))
    m.add(bx('bellows', (0.24, 0.3, 0.14), (fx - 0.1, -0.68, 0.14), M('leather', '#6a4a30'), rot=(0, 0, 0.3), bevel=0.03, taper=(0.6, 0.8)))
    return m

@reg
def b_Storage_Chest():
    m = new('Storage_Chest', col=[(0, 0, 0.55)], tags=['camp', 'container'], kind='chest')
    wd = M('wood', '#8a5f38'); wl = M('plank', '#a9794a'); wk = M('plank', '#74502f'); iron = M('iron', '#33363a'); brass = M('brass', '#c9a24a')
    W, D, H = 1.05, 0.64, 0.36
    panel(m, 'front', (0, -D / 2, H / 2 + 0.03), W, H - 0.04, 0.05, 3, [wl, wd, wk], seed=3, bevel=0.01)
    panel(m, 'back', (0, D / 2, H / 2 + 0.03), W, H - 0.04, 0.05, 3, [wl, wd, wk], seed=4, bevel=0.01)
    for s_ in (-1, 1): panel(m, 'side%d' % s_, (s_ * (W / 2 - 0.025), 0, H / 2 + 0.03), D - 0.1, H - 0.04, 0.05, 3, [wd, wk], plane='yz', seed=5, bevel=0.01)
    m.add(bx('bottom', (W, D, 0.06), (0, 0, 0.06), wk))
    m.add(sweep('lid', arch_top(D + 0.02, 0.22, 10, 0.0), W + 0.02, (0, 0, H + 0.03), wd, axis='x'))
    for x in (-0.36, 0.36):   # iron bands
        m.add(sweep('band', arch_top(D + 0.07, 0.235, 10, 0.0), 0.075, (x, 0, H + 0.02), iron, axis='x'))
        m.add(bx('bandbody', (0.075, D + 0.03, H + 0.02), (x, 0, (H + 0.02) / 2 + 0.02), iron, bevel=0.008))
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('foot', (0.1, 0.1, 0.07), (sx * (W / 2 - 0.06), sy * (D / 2 - 0.06), 0.035), wk))
    m.add(bx('lockplate', (0.13, 0.03, 0.16), (0, -D / 2 - 0.03, H + 0.01), brass, bevel=0.008)); m.add(bx('keyhole', (0.025, 0.012, 0.05), (0, -D / 2 - 0.05, H + 0.0), DARK(), bevel=0))
    for s_ in (-1, 1): m.add(bx('handle', (0.14, 0.04, 0.04), (s_ * (W / 2 + 0.03), 0, H - 0.04), iron, rot=(0, 0, PI / 2), bevel=0.008))
    return m

@reg
def b_Storage_Crate_Camp():
    m = new('Storage_Crate_Camp', col=[(0, 0, 0.5)], tags=['camp', 'container'], kind='crate')
    pl = M('plank', '#c4a874'); pk = M('plank', '#a88b5c'); wd = M('wood', '#6f5233'); rp = M('rope', '#d8caa0'); cl = M('cloth', '#8e4a3b'); gr = M('paint', '#4f7a55'); wh = M('paint', '#e8e6df')
    W, D, H = 0.95, 0.7, 0.62
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('post', (0.09, 0.09, H), (sx * (W / 2 - 0.045), sy * (D / 2 - 0.045), H / 2), wd, bevel=0.012))
    panel(m, 'front', (0, -D / 2 + 0.02, H / 2), W - 0.12, H - 0.03, 0.04, 4, [pl, pk], seed=1)
    panel(m, 'back', (0, D / 2 - 0.02, H / 2), W - 0.12, H - 0.03, 0.04, 4, [pl, pk], seed=2)
    for s_ in (-1, 1): panel(m, 'end%d' % s_, (s_ * (W / 2 - 0.02), 0, H / 2), D - 0.12, H - 0.03, 0.04, 4, [pk, pl], plane='yz', seed=3)
    m.add(bx('floor', (W - 0.1, D - 0.1, 0.05), (0, 0, 0.04), wd))
    # lid slightly open (pushed back)
    for i in range(4): m.add(bx('lid%d' % i, (W + 0.04, 0.19, 0.04), (0.0, -0.27 + i * 0.185 + 0.1, H + 0.02), pl if i % 2 else pk, bevel=0.01))
    for s_ in (-1, 1): m.add(bx('cleat', (0.08, D - 0.1, 0.05), (s_ * 0.3, 0.1, H + 0.065), wd))
    # cloth + bundle poking out
    m.add(pillow('cloth', (0.4, 0.22, 0.2), (-0.15, -0.28, H + 0.05), cl, k=0.4, seed=4, jit=0.02, rot=(0.0, 0.0, 0.3)))
    m.add(pillow('cloth2', (0.3, 0.2, 0.14), (0.2, -0.3, H + 0.02), M('cloth', '#c9bba0'), k=0.4, seed=5, jit=0.015, rot=(0, 0, -0.4)))
    for s_ in (-1, 1):   # rope handles
        m.add(handle('rope_h', (s_ * (W / 2 + 0.01), 0, H - 0.1), 0.09, 0.07, 0.014, rp, plane='yz', a0=0, a1=PI, n=6, seg=4))
    m.add(cy('mark', 0.09, 0.01, (0, -D / 2 - 0.005, 0.32), wh, rot=(PI / 2, 0, 0), seg=10)); m.add(cy('mark2', 0.055, 0.012, (0, -D / 2 - 0.008, 0.32), gr, rot=(PI / 2, 0, 0), seg=10))
    return m

@reg
def b_Rain_Collector():
    m = new('Rain_Collector', col=[(0, 0, 0.5)], tags=['camp', 'water'], kind='water')
    wood = M('wood', '#7e5a37'); hoop = M('iron', '#3b3f44'); tin = M('tin', '#9aa3a8'); tind = M('tin', '#6d767b'); wd = M('wood', '#6f5233'); water = M('water', '#4b86a8')
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('stand', (0.14, 0.14, 0.22), (sx * 0.26, sy * 0.26, 0.11), wd))
    m.add(bx('standtop', (0.74, 0.74, 0.05), (0, 0, 0.235), wd))
    pr = stave_barrel(m, 'barrel', 0.37, 0.88, wood, hoop, (0, 0, 0.26), open_top=False, hoops=(0.1, 0.4, 0.7, 0.92))
    # funnel (lathe) sitting on top of the barrel
    fz = 0.26 + 0.88
    m.add(lathe('funnel', [(0.12, 0.0), (0.14, 0.15), (0.3, 0.4), (0.5, 0.72), (0.54, 0.76), (0.5, 0.76), (0.28, 0.46), (0.1, 0.18), (0.04, 0.03)], (0, 0, fz), tin, seg=14, smooth=True))
    m.add(cy('funnelrim', 0.55, 0.05, (0, 0, fz + 0.73), tind, seg=14, cap=False, smooth=True))
    m.add(cy('water_in', 0.43, 0.01, (0, 0, fz + 0.6), water, seg=14))
    # tap + cup
    m.add(cy('tap', 0.025, 0.14, (0, -0.4, 0.45), M('brass', '#c9a24a'), rot=(PI / 2, 0, 0), seg=6)); m.add(bx('tapknob', (0.08, 0.03, 0.03), (0, -0.46, 0.5), M('brass', '#c9a24a'), bevel=0.006))
    m.add(cy('cup', 0.06, 0.1, (0.0, -0.62, 0.3), tin, r2=0.075, seg=8))
    return m

@reg
def b_Water_Barrel():
    m = new('Water_Barrel', col=[(0, 0, 0.45)], tags=['camp', 'water'], kind='water')
    wood = M('wood', '#8a6840'); hoop = M('iron', '#3b3f44'); wl = M('plank', '#b39363'); water = M('water', '#4b86a8'); wd = M('wood', '#6f5233')
    r, h = 0.4, 0.98
    pr = stave_barrel(m, 'barrel', r, h, wood, hoop, open_top=True, hoops=(0.1, 0.36, 0.64, 0.9))
    m.add(cy('water', 0.3, 0.02, (0, 0, h - 0.1), water, seg=14))
    # half lid: two planks laid over the back half
    for i, (y, l) in enumerate([(0.1, 0.62), (0.22, 0.62)]): m.add(bx('lidplank%d' % i, (l, 0.13, 0.035), (0.0, y, h + 0.005), wl if i else M('plank', '#a58a5e'), rot=(0, 0, 0.08 * (i - 0.5)), bevel=0.006))
    m.add(bx('lidplank2', (0.5, 0.13, 0.035), (0.0, 0.33, h + 0.005), wl, rot=(0, 0, 0.1), bevel=0.006))
    # ladle hooked on the rim
    m.add(pole('ladle_h', (0.0, -0.36, h + 0.12), (0.0, -0.2, h - 0.35), 0.016, wd, seg=6)); m.add(cy('ladle_b', 0.06, 0.05, (0.0, -0.42, h + 0.15), wd, seg=8))
    return m

@reg
def b_Drying_Rack():
    m = new('Drying_Rack', col=[(-0.85, 0, 0.25), (0.85, 0, 0.25)], tags=['camp'], kind='rack')
    wd = M('wood', '#7a5a3a'); wl = M('wood', '#a98558'); jk = M('jerky', '#7b3a2c'); jk2 = M('jerky', '#9a5a3a'); fish = M('fish', '#aeb6b8'); fd = M('fish', '#7e868a'); herb = M('herb', '#6f8a46'); cl = M('cloth', '#d8cfb4'); rp = M('rope', '#d8caa0')
    for s_ in (-1, 1):
        x = s_ * 0.85
        m.add(pole('legA', (x, -0.38, 0), (x, 0.0, 1.55), 0.05, wd, r2=0.04, seg=7)); m.add(pole('legB', (x, 0.38, 0), (x, 0.0, 1.55), 0.05, wd, r2=0.04, seg=7))
        m.add(beam('spread', (x, -0.25, 0.5), (x, 0.25, 0.5), 0.06, 0.05, wd))
    m.add(pole('ridge', (-1.1, 0, 1.52), (1.1, 0, 1.52), 0.04, wl, seg=7)); m.add(pole('low', (-0.88, -0.2, 0.9), (0.88, -0.2, 0.9), 0.03, wl, seg=6))
    for i, x in enumerate([-0.8, -0.55, -0.15, 0.1, 0.35]):
        l = 0.42 + 0.1 * ((i * 5) % 3) / 2
        m.add(bx('jerky%d' % i, (0.11, 0.03, l), (x, 0, 1.5 - l / 2), jk if i % 2 else jk2, rot=(0.0, 0.03 * i - 0.05, 0.0), bevel=0.008, taper=(0.7, 1.0)))
        m.add(cord('hang%d' % i, (x, 0, 1.52), (x, 0, 1.5), 0.01, rp, n=1, seg=4))
    for i, x in enumerate([0.6, 0.78]):   # fish hung by the tail
        m.add(blob('fish%d' % i, 0.1, (x, 0, 1.22 - 0.03 * i), fish, subdiv=1, noise=0.05, seed=i, scale=(0.38, 0.22, 1.7), smooth=True))
        m.add(sweep('ftail%d' % i, [(0, 0), (0.07, 0.11), (-0.07, 0.11)], 0.015, (x, 0, 1.38 - 0.03 * i + 0.0), fd, axis='y'))
    for i, x in enumerate([-0.62, -0.28, 0.02, 0.4]):   # herb bundles + cloth strip on the lower pole
        m.add(cy('herb%d' % i, 0.02, 0.3, (x, -0.2, 0.75), herb, r2=0.1, seg=6))
    m.add(bx('cloth', (0.34, 0.025, 0.4), (0.62, -0.2, 0.7), cl, rot=(0, 0.05, 0), bevel=0.006, taper=(0.9, 1.0)))
    return m

@reg
def b_Garden_Bed():
    m = new('Garden_Bed', col=[(-0.5, 0, 0.5), (0.5, 0, 0.5)], tags=['camp', 'plant'], kind='garden')
    wd = M('wood', '#7a5a3a'); wl = M('plank', '#a58a5e'); soil = M('dirt', '#4e3b28'); soil2 = M('dirt', '#5d4630'); lf = M('leaf', '#5f9a3c'); lf2 = M('leaf', '#7fb04c'); cab = M('leaf', '#8fb86a'); st = M('wood', '#9a7449'); rp = M('rope', '#d8caa0')
    W, D = 1.9, 0.95
    for sy in (-1, 1):
        for k, z in enumerate((0.09, 0.26)): m.add(bx('boardL%d' % k, (W, 0.07, 0.15), (0, sy * (D / 2 - 0.035), z), [wl, wd][(k + (sy > 0)) % 2], bevel=0))
    for sx in (-1, 1):
        for k, z in enumerate((0.09, 0.26)): m.add(bx('boardS%d' % k, (0.07, D - 0.14, 0.15), (sx * (W / 2 - 0.035), 0, z), [wd, wl][k % 2], bevel=0))
        for sy in (-1, 1): m.add(bx('cpost', (0.1, 0.1, 0.4), (sx * (W / 2 - 0.05), sy * (D / 2 - 0.05), 0.2), wd, bevel=0))
    m.add(blob('soil', 0.5, (0, 0, 0.2), soil, subdiv=2, noise=0.06, seed=2, scale=(1.75, 0.82, 0.22), smooth=True))
    for i in range(4): m.add(blob('clod%d' % i, 0.08, (-0.7 + i * 0.28, -0.05 + 0.1 * math.sin(i * 2), 0.27), soil2, subdiv=1, noise=0.3, seed=i, scale=(1.4, 1, 0.5)))
    for r_, y in enumerate((-0.22, 0.2)):
        for i in range(5):
            x = -0.72 + i * 0.36 + (0.1 if r_ else 0.0)
            if i == 4 and r_: continue
            if (r_, i) in ((0, 1), (1, 3)):   # cabbage
                m.add(blob('cab%d%d' % (r_, i), 0.15, (x, y, 0.36), cab, subdiv=1, noise=0.12, seed=i + r_, scale=(1, 1, 0.9), smooth=True))
                for k in range(3):
                    a = k * 2.1 + 0.3; m.add(blob('cabl', 0.08, (x + 0.12 * math.cos(a), y + 0.12 * math.sin(a), 0.33), lf, subdiv=0, noise=0.1, seed=k, scale=(1.1, 0.5, 0.5), rot=(0, 0, a)))
                continue
            for k in range(2):   # sprout: stem + 2 leaves
                a = k * 2.1 + i; m.add(blob('leaf', 0.075, (x + 0.07 * math.cos(a), y + 0.07 * math.sin(a), 0.33 + 0.03 * k), [lf, lf2][k % 2], subdiv=0, noise=0.1, seed=i * 3 + k, scale=(1.5, 0.55, 0.5), rot=(0.4, 0, a)))
            m.add(cy('stem', 0.012, 0.12, (x, y, 0.3), lf, seg=5))
    for s_ in (-1, 1):   # tomato stakes + string
        m.add(pole('stake', (s_ * 0.85, 0.2, 0.2), (s_ * 0.85, 0.2, 0.95), 0.02, st, seg=5))
    m.add(cord('string', (-0.85, 0.2, 0.9), (0.85, 0.2, 0.9), 0.008, rp, sag=0.05, n=6, seg=4))
    return m

@reg
def b_Torch_Stand():
    m = new('Torch_Stand', col=[(0, 0, 0.2)], tags=['camp', 'light'], kind='torch')
    wd = M('wood', '#7a5a3a'); iron = M('iron', '#33373c'); st = [M('stone', '#8a8d8f'), M('stone', '#62666a'), M('stone', '#aeb1b2')]; cl = M('cloth', '#bda985'); cd = M('charcoal', '#2d2420')
    for i in range(4):
        a = i * 2 * PI / 4 + 0.4; m.add(stone('cairn%d' % i, 0.15, (0.15 * math.cos(a), 0.15 * math.sin(a), 0.07), st[i % 3], 30 + i, sub=0))
    m.add(stone('cairn_top', 0.12, (0, 0, 0.18), st[1], 40, sub=0))
    m.add(pole('pole', (0, 0, 0.1), (0.0, 0, 1.55), 0.055, wd, r2=0.045, seg=7))
    m.add(cy('wrap', 0.065, 0.2, (0, 0, 1.4), cl, seg=8, r2=0.075))
    m.add(lathe('cup', [(0.05, 0), (0.1, 0.08), (0.2, 0.28), (0.22, 0.3), (0.19, 0.3), (0.16, 0.22), (0.03, 0.05)], (0, 0, 1.45), iron, seg=10))
    m.add(torus('cuprim', 0.21, 0.018, (0, 0, 1.75), iron, seg=10, ring=5))
    for z in (0.5, 1.0): m.add(cy('band', 0.062, 0.05, (0, 0, z), iron, seg=8))
    m.add(cy('coal', 0.17, 0.04, (0, 0, 1.72), cd, seg=8))
    fire_tongues(m, (0, 0, 1.72), 0.62, seg=6)
    return m

@reg
def b_Lantern_Hanging():
    m = new('Lantern_Hanging', col=[(0, 0, 0.12)], tags=['camp', 'light'], kind='lantern')
    wd = M('wood', '#7a5a3a'); iron = M('iron', '#33373c'); st = [M('stone', '#8a8d8f'), M('stone', '#62666a')]; brass = M('brass', '#b08d3c')
    for i in range(4):
        a = i * PI / 2 + 0.4; m.add(stone('base%d' % i, 0.13, (0.13 * math.cos(a), 0.13 * math.sin(a), 0.06), st[i % 2], 50 + i, sub=0))
    m.add(pole('post', (0, 0, 0.05), (0, 0, 1.95), 0.05, wd, r2=0.04, seg=7))
    crook = [(0, 0, 1.9)] + [(0.14 + 0.16 * math.sin(a), 0, 2.0 + 0.16 * math.cos(a) - 0.0) for a in (-1.2, -0.7, -0.2, 0.3, 0.8, 1.3)]
    pts = [(0, 0, 1.92), (0.03, 0, 2.05), (0.15, 0, 2.15), (0.3, 0, 2.15), (0.42, 0, 2.08), (0.46, 0, 1.98)]
    m.add(tube('crook', pts, [0.04, 0.038, 0.034, 0.03, 0.028, 0.026], wd, seg=7))
    lx, lz = 0.46, 1.64
    m.add(cy('chain', 0.012, 0.22, (lx, 0, 1.87), iron, seg=5)); m.add(torus('ring', 0.045, 0.012, (lx, 0, 1.76), iron, rot=(PI / 2, 0, 0), seg=10, ring=5))
    m.add(cy('lcapcone', 0.17, 0.1, (lx, 0, lz + 0.2), iron, r2=0.05, seg=8))
    m.add(bx('glass', (0.2, 0.2, 0.26), (lx, 0, lz + 0.03), LAMP(), bevel=0.0, taper=(0.9, 0.9)))
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('lpost', (0.025, 0.025, 0.3), (lx + sx * 0.105, sy * 0.105, lz + 0.03), iron, bevel=0.004))
    m.add(bx('lbase', (0.24, 0.24, 0.05), (lx, 0, lz - 0.12), iron, bevel=0.01))
    m.add(bx('ltop', (0.24, 0.24, 0.04), (lx, 0, lz + 0.17), iron, bevel=0.01))
    return m

@reg
def b_Sandbags():
    m = new('Sandbags', col=[(-1.1, 0, 0.55), (0, 0, 0.55), (1.1, 0, 0.55)], tags=['camp', 'wall'], kind='barricade')
    cols = [M('sand', '#c2aa78'), M('sand', '#b49a68'), M('sand', '#a89a74'), M('sand', '#9e9468')]; tie = M('rope', '#6a5a40')
    rnd = random.Random(7)
    for r_, (n, z) in enumerate([(5, 0.13), (4, 0.37), (3, 0.6)]):
        for i in range(n):
            x = (i - (n - 1) / 2) * 0.6 + (rnd.random() - .5) * 0.03
            m.add(pillow('bag%d%d' % (r_, i), (0.63, 0.4, 0.27), (x, (rnd.random() - .5) * 0.05, z), cols[(i + r_ * 2) % 4], rot=(0, 0, (rnd.random() - .5) * 0.12), k=0.44, segs=1, seed=r_ * 10 + i, jit=0.012))
            m.add(bx('tie%d%d' % (r_, i), (0.07, 0.04, 0.04), (x + 0.3, 0.0, z + 0.02), tie, bevel=0.0))
    m.add(pillow('bag_front', (0.63, 0.4, 0.27), (0.5, -0.36, 0.13), cols[1], rot=(0, 0, 0.35), k=0.44, segs=1, seed=77, jit=0.012))
    return m

@reg
def b_Spike_Barricade():
    m = new('Spike_Barricade', col=[(-0.9, 0, 0.5), (0, 0, 0.5), (0.9, 0, 0.5)], tags=['camp', 'wall'], kind='barricade')
    bark = [M('bark', '#6a4e36'), M('bark', '#5a4230'), M('bark', '#7a5c42')]; wl = M('wood', '#c9a46a'); rp = M('rope', '#d8caa0'); wd = M('wood', '#6f5233')
    m.add(pole('baselog', (-1.35, 0.3, 0.14), (1.35, 0.3, 0.14), 0.14, bark[1], seg=8)); m.add(pole('baselog2', (-1.3, -0.25, 0.1), (1.3, -0.25, 0.1), 0.1, bark[0], seg=8))
    n = 9
    for i in range(n):
        x = -1.2 + 2.4 * i / (n - 1); j = math.sin(i * 2.3) * 0.05
        hh = 1.15 + 0.12 * math.sin(i * 1.7) + (0.1 if i % 2 else 0)
        p0 = (x, 0.3 + (0.06 if i % 2 else -0.05), 0.12); p1 = (x + j, -0.55 - 0.04 * (i % 3), hh)
        p0v = Vector(p0); p1v = Vector(p1); tipstart = p0v.lerp(p1v, 0.8)
        m.add(pole('stake%d' % i, p0, tipstart, 0.095, bark[i % 3], r2=0.075, seg=7))
        m.add(pole('tip%d' % i, tipstart, p1, 0.075, wl, r2=0.008, seg=7))
    for s_ in (-1, 1): m.add(pole('post', (s_ * 1.3, 0.35, 0), (s_ * 1.3, 0.3, 0.8), 0.07, wd, seg=7))
    m.add(cord('bind', (-1.25, -0.02, 0.5), (1.25, -0.02, 0.5), 0.02, rp, sag=0.02, n=8, seg=4)); m.add(cord('bind2', (-1.25, -0.2, 0.75), (1.25, -0.2, 0.75), 0.02, rp, sag=0.02, n=8, seg=4))
    return m

@reg
def b_Bench_Log():
    m = new('Bench_Log', col=[(-0.5, 0, 0.35), (0.5, 0, 0.35)], tags=['camp', 'deco'], kind='bench')
    bark = M('bark', '#6a4e36'); wl = M('plank', '#c9a46a'); bd = M('bark', '#4a3828')
    for s_ in (-1, 1): m.add(cy('stump', 0.15, 0.32, (s_ * 0.68, 0, 0.16), bd, r2=0.17, seg=8))
    c, r, zt = 0.38, 0.27, 0.55; a0 = math.asin((zt - c) / r)
    pts = [(r * math.cos(a), c + r * math.sin(a)) for a in [(PI - a0) + (PI + 2 * a0) * i / 16 for i in range(17)]]
    lg = sweep('log', pts, 1.9, (0, 0, 0), bark, axis='x'); smooth(lg, 35); m.add(lg)
    m.add(bx('top', (1.88, 2 * r * math.cos(a0) - 0.01, 0.02), (0, 0, zt - 0.005), wl, bevel=0.006))
    pts2 = [(x * 0.95, c + (z - c) * 0.95) for x, z in pts]
    for i, x in enumerate((-0.945, 0.945)): m.add(sweep('endcap%d' % i, pts2, 0.03, (x, 0, 0), M('plank', '#b08d58'), axis='x'))
    for i, x in enumerate((-0.4, 0.5)): m.add(blob('knot%d' % i, 0.05, (x, -0.2, 0.42), bd, subdiv=1, noise=0.2, seed=i, scale=(1.2, 0.5, 1)))
    return m

@reg
def b_Sleeping_Bag():
    m = new('Sleeping_Bag', tags=['camp', 'loot'], kind='bedding')
    bag = M('bag', '#3e6a63'); bd = M('bag', '#d17a2e'); zip_ = M('iron', '#2a2d31'); pil = M('cloth', '#d8cfb4'); lin = M('bag', '#c88b4a')
    prof = [(0.12, 0.0), (0.21, 0.04), (0.27, 0.22), (0.31, 0.55), (0.32, 0.9), (0.3, 1.35), (0.24, 1.7), (0.15, 1.88), (0.07, 1.95)]
    def rad(t):
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
            if z0 <= t <= z1: return r0 + (r1 - r0) * (t - z0) / (z1 - z0)
        return prof[-1][0]
    th = 0.42; ly = 0.975; lz = 0.32 * th
    o = lathe('bag', prof, (0, ly, lz), bag, seg=14, smooth=True)
    squash(o, (1, th, 1)); o.rotation_euler = (PI / 2, 0, 0); m.add(o)
    for i, t in enumerate((0.7, 1.15)):
        b = lathe('band%d' % i, [(rad(t) + 0.008, t - 0.04), (rad(t + 0.1) + 0.008, t + 0.1)], (0, ly, lz), bd, seg=14, smooth=True); squash(b, (1, th, 1)); b.rotation_euler = (PI / 2, 0, 0); m.add(b)
    hood = lathe('hood', [(0.125, -0.012), (0.215, 0.02), (0.18, 0.04)], (0, ly, lz), lin, seg=14, smooth=True); squash(hood, (1, th, 1)); hood.rotation_euler = (PI / 2, 0, 0); m.add(hood)
    zp = [(0.03, ly - t, lz + rad(t) * th + 0.004) for t in (0.1, 0.3, 0.6, 0.9, 1.2, 1.5, 1.75)]
    m.add(tube('zip', zp, [0.012] * len(zp), zip_, seg=5))
    m.add(pillow('pillow', (0.42, 0.3, 0.1), (0, ly + 0.12, 0.05), pil, k=0.42, seed=6, jit=0.008))
    return m


# ----------------------------------------------------------------------------- CONTAINERS / LOOT
def rx_center(hinge, off, th):
    """Centre of a part hinged about an X axis at `hinge`; `off` = its centre relative to the hinge before rotating by th about X."""
    c, s = math.cos(th), math.sin(th)
    return (hinge[0] + off[0], hinge[1] + off[1] * c - off[2] * s, hinge[2] + off[1] * s + off[2] * c)

def rz_center(hinge, off, th):
    c, s = math.cos(th), math.sin(th)
    return (hinge[0] + off[0] * c - off[1] * s, hinge[1] + off[0] * s + off[1] * c, hinge[2] + off[2])

def rrect(w, h, r, n=3):
    """Rounded-rectangle polygon points (x,z), centred."""
    pts = []
    for cx, cz, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, PI / 2), (-w / 2 + r, -h / 2 + r, PI), (w / 2 - r, -h / 2 + r, 1.5 * PI)):
        for i in range(n + 1):
            a = a0 + (PI / 2) * i / n; pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    return pts

def drum(m, name, r, h, body, rib, top, loc=(0, 0, 0), seg=14):
    pr = [(r * .94, 0), (r, .03 * h), (r, .3 * h), (r * 1.035, .335 * h), (r, .37 * h), (r, .63 * h), (r * 1.035, .665 * h), (r, .7 * h), (r, .965 * h), (r * 1.025, h), (r * .93, h), (r * .93, h - .02), (0.04, h - .02)]
    o = lathe(name, pr, loc, body, seg=seg, smooth=False); m.add(o)
    m.add(cy(name + '_lid', r * .93, 0.02, (loc[0], loc[1], loc[2] + h - 0.005), top, seg=seg, smooth=False))
    for z in (.335, .665): m.add(cy(name + '_rib', r * 1.037, 0.035 * h, (loc[0], loc[1], loc[2] + z * h), rib, seg=seg, cap=False, smooth=False))
    return o

@reg
def b_Crate_Wood_A():
    m = new('Crate_Wood_A', col=[(0, 0, 0.6)], tags=['container', 'loot'], kind='crate')
    pa = M('plank', '#a98558'); pb = M('plank', '#9a7449'); pc = M('plank', '#b8935f'); wd = M('wood', '#6f5233'); nail = M('iron', '#3b3f44')
    W, H = 0.95, 0.85
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('post', (0.12, 0.12, H), (sx * (W / 2 - 0.06), sy * (W / 2 - 0.06), H / 2), wd, bevel=0.015))
    panel(m, 'front', (0, -W / 2 + 0.03, H / 2), W - 0.2, H - 0.12, 0.05, 3, [pa, pb, pc], seed=1, gap=0.02)
    panel(m, 'back', (0, W / 2 - 0.03, H / 2), W - 0.2, H - 0.12, 0.05, 3, [pa, pb, pc], seed=2, gap=0.02)
    panel(m, 'left', (-W / 2 + 0.03, 0, H / 2), W - 0.2, H - 0.12, 0.05, 3, [pb, pc, pa], plane='yz', seed=3, gap=0.02)
    panel(m, 'right', (W / 2 - 0.03, 0, H / 2), W - 0.2, H - 0.12, 0.05, 3, [pc, pa, pb], plane='yz', seed=4, gap=0.02)
    for sy in (-1, 1): m.add(bx('rail', (W - 0.04, 0.09, 0.09), (0, sy * (W / 2 - 0.045), H - 0.05), wd)); m.add(bx('rail_b', (W - 0.04, 0.09, 0.09), (0, sy * (W / 2 - 0.045), 0.07), wd))
    for sx in (-1, 1): m.add(bx('rail2', (0.09, W - 0.04, 0.09), (sx * (W / 2 - 0.045), 0, H - 0.05), wd)); m.add(bx('rail2_b', (0.09, W - 0.04, 0.09), (sx * (W / 2 - 0.045), 0, 0.07), wd))
    for i in range(4): m.add(bx('lid%d' % i, (W - 0.02, 0.22, 0.05), (0, -0.36 + i * 0.24, H + 0.01), [pa, pc, pb, pa][i], rot=(0, 0, 0.012 * (i - 1.5))))
    m.add(beam('brace', (-0.3, -W / 2 - 0.0, 0.18), (0.3, -W / 2 - 0.0, H - 0.2), 0.09, 0.035, wd))
    m.add(beam('brace2', (W / 2 + 0.0, 0.3, 0.18), (W / 2 + 0.0, -0.3, H - 0.2), 0.09, 0.035, wd))
    for i in range(3):
        for sx in (-0.3, 0.3): m.add(cy('nail', 0.014, 0.02, (sx, -W / 2 - 0.045, 0.22 + i * 0.22), nail, rot=(PI / 2, 0, 0), seg=5, cap=True))
    return m

@reg
def b_Crate_Wood_B():
    m = new('Crate_Wood_B', col=[(-0.3, 0, 0.45), (0.3, 0, 0.45)], tags=['container', 'loot'], kind='crate')
    pa = M('plank', '#bfae8c'); pb = M('plank', '#a69673'); pc = M('plank', '#cfc09f'); wd = M('wood', '#7e6e50'); red = M('paint', '#b0443a'); blk = M('paint', '#2f2c28'); rp = M('rope', '#d8caa0'); cl = M('cloth', '#5f8a5a'); cl2 = M('cloth', '#c9bba0')
    L, D, H = 1.35, 0.75, 0.6
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('post', (0.1, 0.1, H), (sx * (L / 2 - 0.05), sy * (D / 2 - 0.05), H / 2), wd, bevel=0.012))
    panel(m, 'front', (0, -D / 2 + 0.025, H / 2), L - 0.12, H - 0.04, 0.045, 6, [pa, pb, pc], vertical=True, seed=1, gap=0.018)
    panel(m, 'back', (0, D / 2 - 0.025, H / 2), L - 0.12, H - 0.04, 0.045, 6, [pa, pb, pc], vertical=True, seed=2, gap=0.018)
    for s_ in (-1, 1): panel(m, 'end%d' % s_, (s_ * (L / 2 - 0.025), 0, H / 2), D - 0.12, H - 0.04, 0.045, 3, [pb, pa], plane='yz', seed=3, gap=0.018)
    m.add(bx('floor', (L - 0.1, D - 0.1, 0.05), (0, 0, 0.04), wd))
    for s_ in (-1, 1): m.add(bx('hbat', (L - 0.04, 0.07, 0.07), (0, s_ * (D / 2 - 0.035), H - 0.04), wd)); m.add(bx('hbat2', (L - 0.04, 0.07, 0.07), (0, s_ * (D / 2 - 0.035), 0.08), wd))
    # lid: back board, middle board in place; front board levered open (leans up)
    m.add(bx('lidB', (L, 0.24, 0.045), (0, 0.24, H + 0.0), pa)); m.add(bx('lidM', (L, 0.24, 0.045), (0, 0.0, H + 0.0), pc))
    ctr = rx_center((0, -0.12, H), (0, -0.12, 0.0), -0.75)
    m.add(bx('lidF', (L, 0.24, 0.045), ctr, pb, rot=(-0.75, 0, 0.02)))
    m.add(pillow('goods', (0.5, 0.26, 0.14), (-0.28, -0.24, H - 0.02), cl, k=0.35, seed=2, jit=0.015, rot=(0, 0, 0.1))); m.add(pillow('goods2', (0.4, 0.26, 0.12), (0.3, -0.24, H - 0.03), cl2, k=0.35, seed=3, jit=0.015, rot=(0, 0, -0.1)))
    # stencil: red patch + three dark bars
    m.add(label('stencil', (0.34, 0.012, 0.18), (0.3, -D / 2 - 0.01, 0.34), red))
    for i in range(3): m.add(label('txt', (0.05, 0.014, 0.1), (0.2 + i * 0.1, -D / 2 - 0.012, 0.34), blk))
    for s_ in (-1, 1): m.add(handle('rope_h', (s_ * (L / 2 + 0.01), 0, H - 0.12), 0.1, 0.08, 0.016, rp, plane='yz', n=6, seg=4))
    return m

@reg
def b_Crate_Wood_C():
    m = new('Crate_Wood_C', col=[(0, 0, 0.5)], tags=['container', 'loot'], kind='crate')
    pa = M('plank', '#c49a5a'); pb = M('plank', '#b08a50'); wd = M('wood', '#8a5a3a'); gr = M('paint', '#4f7a55'); ap = M('apple', '#b8372e'); ap2 = M('apple', '#d9a02b'); lf = M('leaf', '#5f8a3c'); wh = M('paint', '#e8e6df')
    L, D, H = 0.95, 0.62, 0.5
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('post', (0.07, 0.07, H), (sx * (L / 2 - 0.035), sy * (D / 2 - 0.035), H / 2), wd))
    panel(m, 'front', (0, -D / 2 + 0.02, H / 2), L - 0.1, H - 0.02, 0.03, 8, [pa, pb], vertical=True, seed=1, gap=0.03)
    panel(m, 'back', (0, D / 2 - 0.02, H / 2), L - 0.1, H - 0.02, 0.03, 8, [pa, pb], vertical=True, seed=2, gap=0.03)
    for s_ in (-1, 1): panel(m, 'end%d' % s_, (s_ * (L / 2 - 0.02), 0, H / 2), D - 0.1, H - 0.02, 0.03, 5, [pb, pa], plane='yz', vertical=True, seed=3, gap=0.03)
    for z in (0.1, H - 0.05):
        for sy in (-1, 1): m.add(bx('hband', (L, 0.04, 0.07), (0, sy * (D / 2 + 0.0), z), wd))
        for sx in (-1, 1): m.add(bx('hband2', (0.04, D, 0.07), (sx * (L / 2 + 0.0), 0, z), wd))
    m.add(bx('floor', (L - 0.08, D - 0.08, 0.04), (0, 0, 0.03), wd))
    m.add(blob('fruit_base', 0.3, (0, 0, H - 0.1), pa, subdiv=1, noise=0.0, seed=1, scale=(1.5, 0.95, 0.35)) if False else bx('fruit_fill', (L - 0.1, D - 0.1, 0.1), (0, 0, H - 0.1), M('dirt', '#4e3b28')))
    rnd = random.Random(4)
    for i in range(8):
        x = -0.3 + (i % 4) * 0.2 + (0.05 if i // 4 else 0); y = -0.1 + (i // 4) * 0.22 + (rnd.random() - .5) * 0.04
        m.add(blob('apple%d' % i, 0.085, (x, y, H + 0.02 + 0.02 * (i % 2)), ap if i % 3 else ap2, subdiv=1, noise=0.07, seed=i, scale=(1, 1, 0.95), smooth=True))
    for i in range(3): m.add(blob('lf%d' % i, 0.07, (-0.3 + i * 0.3, 0.05, H + 0.1), lf, subdiv=1, noise=0.1, seed=i, scale=(1.3, 0.6, 0.35), rot=(0, 0, i)))
    m.add(label('tag', (0.24, 0.012, 0.1), (-0.2, -D / 2 - 0.02, 0.28), wh)); m.add(label('tagb', (0.2, 0.014, 0.05), (-0.2, -D / 2 - 0.025, 0.28), gr))
    return m

@reg
def b_Crate_Military():
    m = new('Crate_Military', col=[(-0.25, 0, 0.45), (0.25, 0, 0.45)], tags=['container', 'loot'], kind='military')
    ol = M('olive', '#5f6b3a'); od = M('olive', '#46502b'); olt = M('olive', '#7b8650'); st = M('steel', '#7f878e'); sd = M('steel', '#555c62'); ye = M('stencil', '#d9b44a'); wh = M('stencil', '#e8e6df'); rp = M('rope', '#2f3326')
    L, D, H = 1.1, 0.66, 0.62
    m.add(bx('body', (L, D, H - 0.14), (0, 0, (H - 0.14) / 2), ol, bevel=0.03, segs=2))
    m.add(bx('lid', (L + 0.04, D + 0.04, 0.16), (0, 0, H - 0.08), olt, bevel=0.03, segs=2))
    m.add(bx('seam', (L + 0.03, D + 0.03, 0.025), (0, 0, H - 0.17), od, bevel=0.0))
    for x in (-0.33, 0.33): m.add(bx('rib', (0.07, 0.03, H - 0.3), (x, -D / 2 - 0.012, 0.28), od, bevel=0.005))
    for x in (-0.33, 0.33): m.add(bx('ribB', (0.07, 0.03, H - 0.3), (x, D / 2 + 0.012, 0.28), od, bevel=0.005))
    for x in (-0.27, 0.27):   # latches
        m.add(bx('latch', (0.12, 0.04, 0.12), (x, -D / 2 - 0.035, H - 0.2), st, bevel=0.01)); m.add(bx('latch_h', (0.08, 0.03, 0.04), (x, -D / 2 - 0.06, H - 0.14), sd, bevel=0.005))
    for sx in (-1, 1):
        m.add(handle('hnd', (sx * (L / 2 + 0.03), 0, H - 0.28), 0.12, 0.09, 0.018, sd, plane='yz', a0=PI, a1=2 * PI, n=6, seg=5) if False else
              handle('hnd', (sx * (L / 2 + 0.02), 0, H - 0.2), 0.1, 0.07, 0.018, sd, plane='yz', a0=0, a1=PI, n=6, seg=5))
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('corner', (0.09, 0.09, 0.09), (sx * (L / 2 - 0.02), sy * (D / 2 - 0.02), 0.04), od, bevel=0.012))
    m.add(label('stencil', (0.42, 0.012, 0.09), (0.12, -D / 2 - 0.0, 0.34), ye))
    m.add(label('stencil2', (0.16, 0.012, 0.06), (-0.3, -D / 2 - 0.0, 0.34), wh)); m.add(label('stencil3', (0.5, 0.012, 0.03), (0.12, -D / 2 - 0.0, 0.25), wh))
    m.add(label('top_stencil', (0.34, 0.3, 0.012), (0.2, 0.0, H + 0.005), ye))
    return m

@reg
def b_Crate_Supply():
    m = new('Crate_Supply', col=[(0, 0, 0.45)], tags=['container', 'loot'], kind='supply')
    bl = M('plastic', '#3d72b0'); bd = M('plastic', '#2d5788'); bll = M('plastic', '#6a9fd8'); dk = M('dark', '#1d2b3a'); ye = M('label', '#e0b93a'); wh = M('label', '#e8e6df')
    L, D, H = 0.9, 0.62, 0.52
    m.add(bx('body', (L, D, H - 0.06), (0, 0, (H - 0.06) / 2), bl, bevel=0.04, segs=2, taper=(1.04, 1.04)))
    m.add(bx('lid', (L + 0.05, D + 0.05, 0.07), (0, 0, H - 0.035), bll, bevel=0.025, segs=2))
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('pillar', (0.07, 0.04, H - 0.14), (sx * (L / 2 - 0.05), sy * (D / 2 + 0.005), (H - 0.14) / 2 + 0.03), bd, bevel=0.01))
    for sy in (-1, 1):
        for i, x in enumerate((-0.22, 0.0, 0.22)): m.add(label('slot', (0.14, 0.015, 0.05), (x, sy * (D / 2 + 0.012), 0.12), dk))
    for sx in (-1, 1): m.add(label('hcut', (0.015, 0.22, 0.07), (sx * (L / 2 + 0.012), 0, H - 0.17), dk))
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('stack', (0.1, 0.1, 0.025), (sx * 0.3, sy * 0.2, H + 0.012), bd, bevel=0.0))
    m.add(label('lab', (0.26, 0.012, 0.16), (0.12, -D / 2 - 0.016, 0.3), ye)); m.add(label('lab2', (0.18, 0.014, 0.03), (0.12, -D / 2 - 0.02, 0.33), dk)); m.add(label('lab3', (0.12, 0.014, 0.03), (0.12, -D / 2 - 0.02, 0.26), dk))
    for s_ in (-1, 1): m.add(bx('latch', (0.08, 0.03, 0.12), (s_ * 0.3, -D / 2 - 0.035, H - 0.1), wh, bevel=0.008))
    return m

@reg
def b_Barrel_Rust():
    m = new('Barrel_Rust', col=[(0, 0, 0.45)], tags=['container', 'loot'], kind='barrel')
    rs = M('rust', '#9b5a36'); rsd = M('rust', '#6e3d26'); rl = M('rust', '#b8703f'); bl = M('paint', '#4f6b83'); bk = M('iron', '#2f2f33')
    r, h = 0.42, 1.0
    o = drum(m, 'drum', r, h, rs, rsd, rl, seg=14); jitter(o, 0.006, 3)
    for i, (a, z, w, hh) in enumerate([(0.3, 0.5, 0.22, 0.34), (2.4, 0.75, 0.16, 0.3), (4.1, 0.38, 0.2, 0.28), (5.2, 0.8, 0.14, 0.2)]):
        m.add(blob('streak%d' % i, 0.1, (r * 0.99 * math.cos(a), r * 0.99 * math.sin(a), z), rsd, subdiv=1, noise=0.15, seed=i, scale=(0.45, 0.1, 1.9 if i % 2 else 1.4), rot=(0, 0, a + PI / 2)))
    m.add(blob('paintpatch', 0.14, (r * 0.995 * math.cos(-PI / 2), r * 0.995 * math.sin(-PI / 2), 0.55), bl, subdiv=1, noise=0.12, seed=7, scale=(1.4, 0.08, 0.8), rot=(0, 0, 0)))
    m.add(cy('bung1', 0.05, 0.04, (0.15, 0.1, h + 0.01), bk, seg=8)); m.add(cy('bung2', 0.035, 0.035, (-0.17, -0.1, h + 0.01), rsd, seg=8))
    m.add(blob('puddle', 0.45, (0.08, -0.12, 0.008), M('stain', '#3b2a1f'), subdiv=1, noise=0.2, seed=4, scale=(1.2, 1.0, 0.03)))
    return m

@reg
def b_Barrel_Toxic():
    m = new('Barrel_Toxic', col=[(0, 0, 0.45)], tags=['container', 'loot'], kind='toxic')
    ye = M('paint', '#c9b53a'); yd = M('paint', '#a08f2a'); bk = M('paint', '#25262a'); gr = M('toxic', '#8fd13a'); grd = M('toxic', '#5f9a2a'); lid = M('paint', '#7d7425')
    r, h = 0.42, 1.0
    o = drum(m, 'drum', r, h, ye, yd, lid, seg=14)
    for i in range(10):   # hazard stripe band: tilted black slats around the middle
        a = 2 * PI * i / 10
        m.add(bx('stripe%d' % i, (0.2, 0.025, 0.1), (r * 1.005 * math.cos(a), r * 1.005 * math.sin(a), 0.5), bk, rot=(0, 0.6, a + PI / 2), bevel=0.0))
    m.add(label('sign', (0.26, 0.012, 0.26), (0.0, -r - 0.003, 0.72), bk)); m.add(sweep('tri', [(-0.1, -0.07), (0.1, -0.07), (0, 0.1)], 0.012, (0.0, -r - 0.012, 0.72), ye, axis='y'))
    # toxic ooze: drips down the front + puddle
    m.add(blob('drip1', 0.07, (0.18, -r + 0.02, 0.82), gr, subdiv=1, noise=0.1, seed=1, scale=(0.7, 0.35, 2.0), smooth=True)); m.add(blob('drip2', 0.05, (-0.2, -r + 0.01, 0.3), gr, subdiv=1, noise=0.1, seed=2, scale=(0.7, 0.35, 1.8), smooth=True))
    m.add(blob('rimgoo', 0.12, (0.15, -0.3, h + 0.02), gr, subdiv=1, noise=0.15, seed=3, scale=(1.6, 1.2, 0.35), smooth=True))
    m.add(blob('puddle', 0.5, (0.05, -0.28, 0.02), gr, subdiv=2, noise=0.18, seed=5, scale=(1.3, 1.0, 0.07), smooth=True)); m.add(blob('puddle2', 0.28, (-0.5, -0.1, 0.015), grd, subdiv=1, noise=0.2, seed=6, scale=(1.2, 1.0, 0.06), smooth=True))
    return m

@reg
def b_Barrel_Fire():
    m = new('Barrel_Fire', col=[(0, 0, 0.45)], tags=['container', 'light', 'camp'], kind='fire')
    bk = M('iron', '#2b2d31'); bd = M('iron', '#1f2124'); rs = M('rust', '#7a4a2e'); cd = M('charcoal', '#2d2420'); wd = M('wood', '#8a6840'); wl = M('wood', '#6f5233')
    r, h = 0.4, 0.95
    pr = [(r * .94, 0), (r, .03 * h), (r, .3 * h), (r * 1.035, .335 * h), (r, .37 * h), (r, .63 * h), (r * 1.035, .665 * h), (r, .7 * h), (r, h - 0.01), (r * 1.025, h), (r * .93, h), (r * .93, h - .1), (0.04, h - .1)]
    m.add(lathe('drum', pr, (0, 0, 0), bk, seg=14, smooth=False))
    for z in (.335, .665): m.add(cy('rib', r * 1.037, 0.035 * h, (0, 0, z * h), bd, seg=14, cap=False, smooth=False))
    for i in range(3): m.add(cy('rustband', r * 1.005, 0.07, (0, 0, 0.06 + i * 0.0), rs, seg=14, cap=False, smooth=False)) if i == 0 else None
    for i, a in enumerate([-PI / 2 - 0.5, -PI / 2, -PI / 2 + 0.5, -PI / 2 + 1.0, -PI / 2 - 1.0]):   # air holes with glow
        z = 0.2 + 0.07 * (i % 2)
        m.add(cy('hole%d' % i, 0.045, 0.02, (r * 1.0 * math.cos(a), r * 1.0 * math.sin(a), z), bd, rot=(PI / 2, 0, a + PI / 2), seg=7))
        m.add(cy('holeglow%d' % i, 0.03, 0.02, (r * 1.005 * math.cos(a), r * 1.005 * math.sin(a), z), EMBER(), rot=(PI / 2, 0, a + PI / 2), seg=6))
    m.add(cy('coals', 0.34, 0.03, (0, 0, h - 0.12), EMBER(), seg=10, smooth=False))
    for i, (a, tilt) in enumerate([(0.4, 0.5), (2.4, 0.45), (4.3, 0.55)]):
        p0 = (0.08 * math.cos(a), 0.08 * math.sin(a), h - 0.15); p1 = (0.38 * math.cos(a), 0.38 * math.sin(a), h + 0.42 - 0.1 * i)
        m.add(pole('stick%d' % i, p0, p1, 0.04, [wd, wl, cd][i], seg=6))
    fire_tongues(m, (0, 0, h - 0.1), 0.95, seg=6)
    return m

@reg
def b_Cabinet_Metal():
    m = new('Cabinet_Metal', col=[(0, 0, 0.35)], tags=['container', 'loot'], kind='cabinet')
    bg = M('steel', '#a8a699'); bgd = M('steel', '#7e7c70'); bgl = M('steel', '#c3c1b3'); dk = M('dark', '#2a2825'); wh = M('paper', '#ece8da'); rs = M('rust', '#8a5a3a'); hd = M('steel', '#4a4d52')
    W, D, H = 0.56, 0.68, 1.4
    m.add(bx('body', (W, D, H - 0.08), (0, 0, 0.04 + (H - 0.08) / 2), bgd, bevel=0.02))
    m.add(bx('plinth', (W - 0.04, D - 0.04, 0.05), (0, 0, 0.025), dk, bevel=0.0)); m.add(bx('top', (W + 0.02, D + 0.02, 0.04), (0, 0, H - 0.02), bg, bevel=0.012))
    dh = 0.31
    for i in range(4):
        z = 0.12 + dh * (i + 0.5) - 0.0
        out = 0.24 if i == 1 else 0.0
        m.add(bx('drawer%d' % i, (W - 0.04, 0.03, dh - 0.03), (0, -D / 2 - 0.02 - out, z), [bg, bgl][i % 2], bevel=0.01))
        m.add(bx('dhandle%d' % i, (0.2, 0.05, 0.035), (0, -D / 2 - 0.055 - out, z + 0.06), hd, bevel=0.008))
        m.add(label('dlabel%d' % i, (0.13, 0.012, 0.05), (0, -D / 2 - 0.045 - out, z - 0.03), wh))
    # the open drawer: box + papers
    m.add(bx('opendrawer', (W - 0.06, 0.24, dh - 0.06), (0, -D / 2 - 0.12 + 0.0 - 0.0, 0.12 + dh * 1.5 - 0.0), bgd, bevel=0.01))
    for i, (x, y, rz) in enumerate([(-0.1, -D / 2 - 0.1, 0.2), (0.1, -D / 2 - 0.16, -0.3), (0.0, -D / 2 - 0.06, 0.05)]):
        m.add(bx('paper%d' % i, (0.2, 0.26, 0.02), (x, y, 0.12 + dh * 1.5 + 0.1 + 0.02 * i), wh, rot=(0.0, 0.0, rz), bevel=0.0))
    m.add(blob('rust1', 0.1, (0.15, -D / 2 - 0.01, 0.12), rs, subdiv=1, noise=0.15, seed=1, scale=(1.5, 0.1, 0.5)))
    return m

@reg
def b_Locker():
    m = new('Locker', col=[(0, 0, 0.45)], tags=['container', 'loot'], kind='locker')
    bl = M('steel', '#4a6f8f'); bd = M('steel', '#355572'); bll = M('steel', '#6a90b0'); dk = M('dark', '#1d2630'); st = M('steel', '#aab0b5'); ye = M('label', '#d9b44a'); rs = M('rust', '#7a4a2e')
    W, D, H = 0.9, 0.5, 1.85
    m.add(bx('body', (W, D, H - 0.1), (0, 0.0, 0.1 + (H - 0.1) / 2), bd, bevel=0.015))
    m.add(bx('top', (W + 0.03, D + 0.03, 0.05), (0, 0, H - 0.015), bl, bevel=0.01)); m.add(bx('base', (W, D - 0.02, 0.1), (0, 0, 0.05), dk, bevel=0))
    dw = W / 2 - 0.02
    for i, sx in enumerate((-1, 1)):
        hx = sx * (W / 2 - 0.01) * (1 if i else 1)
        ctr_x = sx * 0.225
        if i == 0:   # left door ajar, hinged on the far-left edge
            th = -0.75; hinge = (-W / 2 + 0.015, -D / 2, 0.0)
            c = rz_center(hinge, (dw / 2, 0.0, 0.0), th); c = (c[0], c[1], 0.1 + (H - 0.2) / 2 + 0.05)
            m.add(bx('door_open', (dw, 0.03, H - 0.2), c, bll, rot=(0, 0, th), bevel=0.01))
            for k in range(3): m.add(label('vent_o%d' % k, (0.22, 0.012, 0.025), (c[0] + 0.0, c[1] - 0.02, c[2] + 0.78 - k * 0.06), dk, rot=(0, 0, th)))
            m.add(bx('inside', (dw - 0.04, 0.02, H - 0.3), (ctr_x, -D / 2 + 0.28, 0.1 + (H - 0.3) / 2 + 0.05), dk, bevel=0))
            m.add(bx('shelf', (dw - 0.04, 0.3, 0.025), (ctr_x, -D / 2 + 0.15, 1.3), bgd if False else bd, bevel=0))
            m.add(pillow('jacket', (0.2, 0.1, 0.5), (ctr_x, -D / 2 + 0.22, 1.5), M('cloth', '#8e4a3b'), k=0.3, seed=5, jit=0.01))
        else:
            m.add(bx('door', (dw, 0.03, H - 0.2), (ctr_x, -D / 2 - 0.015, 0.1 + (H - 0.2) / 2 + 0.05), bll, bevel=0.01))
            for k in range(4): m.add(label('vent%d' % k, (0.24, 0.012, 0.025), (ctr_x, -D / 2 - 0.036, 1.62 - k * 0.07), dk)); m.add(label('ventL%d' % k, (0.24, 0.012, 0.025), (ctr_x, -D / 2 - 0.036, 0.3 + k * 0.07), dk))
            m.add(bx('handle', (0.03, 0.04, 0.2), (ctr_x - 0.14, -D / 2 - 0.05, 1.0), st, bevel=0.006)); m.add(label('num', (0.1, 0.012, 0.06), (ctr_x, -D / 2 - 0.036, 1.4), ye))
            m.add(bx('lock', (0.05, 0.03, 0.08), (ctr_x - 0.14, -D / 2 - 0.05, 0.9), st, bevel=0.008))
    m.add(blob('rust', 0.12, (0.3, -D / 2 - 0.036, 0.2), rs, subdiv=1, noise=0.2, seed=2, scale=(1.5, 0.08, 0.9)))
    return m

@reg
def b_Wardrobe_Wood():
    m = new('Wardrobe_Wood', col=[(-0.3, 0, 0.35), (0.3, 0, 0.35)], tags=['container', 'loot'], kind='wardrobe')
    wd = M('wood', '#6b4a30'); wl = M('wood', '#80593a'); wk = M('wood', '#4a3322'); dk = M('dark', '#1d1712'); br = M('brass', '#c9a24a'); c1 = M('cloth', '#8e3b32'); c2 = M('cloth', '#c9bba0'); c3 = M('cloth', '#3f5f7a')
    W, D, H = 1.3, 0.58, 2.0
    for s_ in (-1, 1): m.add(cy('foot', 0.06, 0.12, (s_ * (W / 2 - 0.08), -D / 2 + 0.08, 0.06), wk, r2=0.04, seg=7)); m.add(cy('foot', 0.06, 0.12, (s_ * (W / 2 - 0.08), D / 2 - 0.08, 0.06), wk, r2=0.04, seg=7))
    m.add(bx('carcass', (W, D, H - 0.3), (0, 0, 0.12 + (H - 0.3) / 2), wd, bevel=0.02))
    m.add(bx('plinth', (W + 0.04, D + 0.04, 0.08), (0, 0, 0.14), wk, bevel=0.012))
    m.add(bx('crown', (W + 0.1, D + 0.08, 0.1), (0, 0, H - 0.1), wk, bevel=0.015)); m.add(bx('crown2', (W + 0.04, D + 0.02, 0.1), (0, 0, H - 0.2), wl, bevel=0.012))
    dh = H - 0.5
    # left door closed with raised panels
    for i, ctr in enumerate((-W / 4,)):
        m.add(bx('doorL', (W / 2 - 0.03, 0.04, dh), (-W / 4, -D / 2 - 0.02, 0.2 + dh / 2 + 0.0), wl, bevel=0.01))
        m.add(bx('panelL1', (W / 2 - 0.2, 0.04, dh * 0.52), (-W / 4, -D / 2 - 0.045, 0.2 + dh * 0.7), wd, bevel=0.012)); m.add(bx('panelL2', (W / 2 - 0.2, 0.04, dh * 0.28), (-W / 4, -D / 2 - 0.045, 0.2 + dh * 0.2), wd, bevel=0.012))
    m.add(blob('knobL', 0.035, (-0.07, -D / 2 - 0.07, 0.2 + dh * 0.5), br, subdiv=1, noise=0, seed=1, smooth=True))
    # right door ajar
    th = -0.9; hinge = (W / 2 - 0.0, -D / 2, 0.0); c = rz_center(hinge, (-(W / 4 - 0.015), 0.0, 0.0), th)
    m.add(bx('doorR', (W / 2 - 0.03, 0.04, dh), (c[0], c[1], 0.2 + dh / 2), wl, rot=(0, 0, th), bevel=0.01))
    m.add(bx('panelR1', (W / 2 - 0.2, 0.04, dh * 0.52), (c[0] - 0.02, c[1] - 0.025, 0.2 + dh * 0.7), wd, rot=(0, 0, th), bevel=0.012))
    m.add(bx('inside', (W / 2 - 0.06, 0.04, dh - 0.06), (W / 4, -D / 2 + 0.4, 0.2 + dh / 2), dk, bevel=0))
    m.add(bx('rail', (0.5, 0.03, 0.03), (W / 4, -D / 2 + 0.18, 0.2 + dh - 0.1), br, bevel=0))
    for i, (x, c_) in enumerate([(0.12, c1), (0.28, c3), (0.42, c2)]):
        m.add(bx('hang%d' % i, (0.1, 0.07, 0.6 - 0.08 * i), (x - 0.02, -D / 2 + 0.18, 0.2 + dh - 0.1 - (0.6 - 0.08 * i) / 2 - 0.02), c_, bevel=0.0, taper=(1.2, 1.0)))
    return m

@reg
def b_Dresser():
    m = new('Dresser', col=[(-0.3, 0, 0.35), (0.3, 0, 0.35)], tags=['container', 'loot'], kind='dresser')
    sg = M('paint', '#9fae8e'); sgd = M('paint', '#7d8a6d'); wd = M('wood', '#8a6840'); br = M('brass', '#c9a24a'); dk = M('dark', '#2a2218'); gl = M('glass', '#b9d0d6'); wh = M('cloth', '#e8e1cd'); vz = M('paint', '#b0443a')
    W, D, H = 1.15, 0.5, 0.88
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(cy('leg', 0.045, 0.2, (sx * (W / 2 - 0.07), sy * (D / 2 - 0.07), 0.1), wd, r2=0.03, seg=7))
    m.add(bx('body', (W, D, H - 0.28), (0, 0, 0.2 + (H - 0.28) / 2), sg, bevel=0.02)); m.add(bx('top', (W + 0.05, D + 0.05, 0.05), (0, 0, H - 0.05), wd, bevel=0.012))
    dh = (H - 0.3) / 3
    for i in range(3):
        z = 0.22 + dh * (i + 0.5)
        m.add(bx('drawer%d' % i, (W - 0.1, 0.03, dh - 0.035), (0, -D / 2 - 0.02 + (0.12 if i == 1 else 0) * -1, z), sgd if i % 2 else sg, bevel=0.008))
        for sx in (-1, 1): m.add(blob('knob%d' % i, 0.03, (sx * 0.28, -D / 2 - 0.05 - (0.12 if i == 1 else 0), z), br, subdiv=1, noise=0, seed=1, smooth=True))
    # mirror frame (oval) + glass behind, small vase + doily on top
    m.add(sweep('mframe', [(math.cos(a) * 0.32, math.sin(a) * 0.4) for a in [i * PI / 6 for i in range(12)]], 0.05, (0, D / 2 - 0.05, H + 0.5), wd, axis='y'))
    m.add(sweep('mglass', [(math.cos(a) * 0.26, math.sin(a) * 0.34) for a in [i * PI / 6 for i in range(12)]], 0.02, (0, D / 2 - 0.08 - 0.0 + 0.0 - 0.0, H + 0.5), gl, axis='y').__class__ and sweep('mglass', [(math.cos(a) * 0.26, math.sin(a) * 0.34) for a in [i * PI / 6 for i in range(12)]], 0.02, (0, D / 2 - 0.08, H + 0.5), gl, axis='y')) if False else m.add(sweep('mglass', [(math.cos(a) * 0.26, math.sin(a) * 0.34) for a in [i * PI / 6 for i in range(12)]], 0.02, (0, D / 2 - 0.08, H + 0.5), gl, axis='y'))
    m.add(cy('doily', 0.15, 0.01, (-0.3, 0.0, H - 0.02), wh, seg=10)); m.add(lathe('vase', [(0.04, 0), (0.07, 0.06), (0.06, 0.14), (0.03, 0.2), (0.04, 0.24), (0.02, 0.24)], (-0.3, 0.0, H - 0.015), vz, seg=8))
    return m

@reg
def b_Toolbox_Red():
    m = new('Toolbox_Red', tags=['container', 'loot'], kind='tools')
    rd = M('paint', '#c0392b'); rdd = M('paint', '#8f2a20'); st = M('steel', '#aab0b5'); sd = M('steel', '#555c62'); ye = M('paint', '#d9b44a'); hd = M('wood', '#8a6840'); bk = M('iron', '#2a2d31'); tray = M('paint', '#6f2a22')
    L, D, H = 0.7, 0.3, 0.26
    m.add(bx('body', (L, D, H), (0, 0, H / 2), rd, bevel=0.03, segs=2)); m.add(bx('trim', (L + 0.01, D + 0.01, 0.03), (0, 0, 0.1), rdd, bevel=0.0))
    m.add(bx('tray', (L - 0.1, D - 0.1, 0.03), (0, 0, H - 0.02), tray, bevel=0.0))
    th = -0.95; c = rx_center((0, D / 2, H), (0, -D / 2, 0.06), th)
    m.add(bx('lid', (L, D, 0.1), c, rd, rot=(th, 0, 0), bevel=0.03, segs=2))
    for s_ in (-1, 1): m.add(bx('latch', (0.07, 0.03, 0.09), (s_ * 0.22, -D / 2 - 0.02, H - 0.05), st, bevel=0.008))
    # tools lying in the tray
    m.add(bx('wrench', (0.5, 0.035, 0.02), (0.0, -0.05, H + 0.0), st, rot=(0, 0, 0.1), bevel=0.0)); m.add(bx('wrench_h', (0.09, 0.07, 0.02), (-0.28, -0.07, H), st, bevel=0.0))
    m.add(cy('hammer_h', 0.02, 0.32, (0.12, 0.06, H + 0.01), hd, rot=(0, PI / 2, -0.15), seg=6)); m.add(bx('hammer_hd', (0.05, 0.05, 0.1), (0.28, 0.04, H + 0.03), sd, rot=(0, 0, -0.15), bevel=0.008))
    m.add(cy('sd_h', 0.025, 0.12, (-0.18, 0.07, H + 0.02), ye, rot=(0, PI / 2, 0.05), seg=6)); m.add(cy('sd_s', 0.008, 0.16, (-0.31, 0.07, H + 0.02), st, rot=(0, PI / 2, 0.05), seg=5))
    # handle (rear, flipped back)
    m.add(handle('handle', (0, D / 2 + 0.02, H - 0.02), 0.2, 0.0, 0.0, bk, plane='xz', n=2) if False else bx('handle_bar', (0.3, 0.035, 0.035), (0, D / 2 + 0.07, H + 0.02), bk, bevel=0.0))
    for s_ in (-1, 1): m.add(bx('handle_leg', (0.03, 0.08, 0.04), (s_ * 0.15, D / 2 + 0.035, H + 0.0), bk, bevel=0.0))
    return m

@reg
def b_Suitcase_A():
    m = new('Suitcase_A', tags=['container', 'loot'], kind='luggage')
    br = M('leather', '#7a4a2a'); brd = M('leather', '#5a3420'); brl = M('leather', '#96603a'); bz = M('brass', '#c9a24a'); rd = M('label', '#b0443a'); bl = M('label', '#3f6f9e'); ye = M('label', '#d9b44a'); wh = M('label', '#e8e6df')
    L, D, H = 0.78, 0.52, 0.24
    m.add(bx('lower', (L, D, H * 0.55), (0, 0, H * 0.275), br, bevel=0.03, segs=2)); m.add(bx('upper', (L, D, H * 0.5), (0, 0, H * 0.75), brl, bevel=0.03, segs=2))
    m.add(bx('seam', (L + 0.012, D + 0.012, 0.025), (0, 0, H * 0.53), brd, bevel=0.0))
    for sx in (-1, 1):
        for sy in (-1, 1):
            for z in (0.03, H - 0.03): m.add(bx('cap', (0.08, 0.08, 0.05), (sx * (L / 2 - 0.035), sy * (D / 2 - 0.035), z), bz, bevel=0.01))
    for x in (-0.22, 0.22): m.add(bx('latch', (0.1, 0.03, 0.08), (x, -D / 2 - 0.012, H * 0.55), bz, bevel=0.008)); m.add(bx('latchd', (0.04, 0.034, 0.03), (x, -D / 2 - 0.02, H * 0.55), brd, bevel=0.0))
    m.add(handle('handle', (0, -D / 2 - 0.0, H * 0.6), 0.1, 0.07, 0.022, brd, plane='xz', a0=PI, a1=2 * PI, n=6, seg=5) if False else bx('handle', (0.22, 0.05, 0.04), (0, -D / 2 - 0.04, H * 0.78), brd, bevel=0.01))
    for x in (-0.3, 0.3): m.add(bx('strap', (0.06, D + 0.015, H + 0.015), (x, 0, H / 2), brd, bevel=0.01)); m.add(bx('buckle', (0.05, 0.02, 0.05), (x, -D / 2 - 0.0, H - 0.04), bz, bevel=0.005)) if False else m.add(bx('buckle', (0.05, 0.02, 0.05), (x, -D / 2 - 0.012, H - 0.05), bz, bevel=0.005))
    m.add(cy('stk1', 0.07, 0.01, (-0.18, 0.05, H + 0.005), rd, seg=8)); m.add(label('stk2', (0.14, 0.1, 0.01), (0.05, 0.02, H + 0.006), bl, rot=(0, 0, 0.15))); m.add(cy('stk3', 0.05, 0.01, (0.22, -0.08, H + 0.005), ye, seg=7)); m.add(label('stk4', (0.1, 0.07, 0.01), (-0.1, -0.12, H + 0.006), wh, rot=(0, 0, -0.2)))
    return m

@reg
def b_Suitcase_B():
    m = new('Suitcase_B', tags=['container', 'loot'], kind='luggage')
    tl = M('fabric', '#2f8a8c'); tld = M('fabric', '#215f61'); org = M('fabric', '#d9772b'); bk = M('iron', '#2a2d31'); st = M('steel', '#aab0b5'); wh = M('fabric', '#cfe0dc')
    W, D, H = 0.46, 0.27, 0.68
    sx = 0.0
    body = pillow('body', (W, D, H), (0, 0, H / 2 + 0.04), tl, k=0.2, segs=2, seed=3, jit=0.004); m.add(body)
    m.add(pillow('pocket', (W - 0.1, 0.07, H * 0.5), (0, -D / 2 - 0.0, H * 0.35 + 0.04), tld, k=0.3, segs=1)); m.add(bx('stripe', (0.05, D + 0.03, H - 0.1), (0.0, 0, H / 2 + 0.04), org, bevel=0.0)) if False else m.add(bx('stripe', (0.06, 0.02, H - 0.12), (0, -D / 2 - 0.045, H / 2 + 0.04), org, bevel=0.0))
    m.add(tube('zip', [(-W / 2 + 0.03, -D / 2 - 0.0, H * 0.62), (0.0, -D / 2 - 0.018, H * 0.6), (W / 2 - 0.03, -D / 2 - 0.0, H * 0.62)], [0.01] * 3, bk, seg=4))
    for sx_ in (-1, 1):
        m.add(cy('wheel', 0.04, 0.04, (sx_ * (W / 2 - 0.05), D / 2 - 0.04, 0.04), bk, rot=(0, PI / 2, 0), seg=8)); m.add(bx('foot', (0.08, 0.06, 0.04), (sx_ * (W / 2 - 0.05), -D / 2 + 0.05, 0.02), bk, bevel=0.0))
        m.add(pole('tele', (sx_ * 0.1, D / 2 - 0.04, H), (sx_ * 0.1, D / 2 - 0.04, H + 0.3), 0.014, st, seg=6))
    m.add(bx('grip', (0.28, 0.05, 0.045), (0, D / 2 - 0.04, H + 0.32), bk, bevel=0.01))
    m.add(bx('topgrip', (0.12, 0.04, 0.03), (0, 0, H + 0.06), bk, bevel=0.008))
    m.add(label('tag', (0.07, 0.01, 0.1), (0.14, -D / 2 - 0.02, H * 0.85), wh))
    return m

@reg
def b_Duffel_Bag():
    m = new('Duffel_Bag', tags=['container', 'loot'], kind='luggage')
    nv = M('fabric', '#34506b'); nvd = M('fabric', '#24394f'); ye = M('fabric', '#d9a02b'); bk = M('iron', '#2a2d31'); wh = M('fabric', '#cfd3d0')
    o = capsule('bag', 0.23, 1.0, (0, 0, 0.21), nv, rot=(0, PI / 2, 0), seg=12); squash(o, (1.0, 1.0, 1.0)); m.add(o)
    for s_ in (-1, 1): m.add(cy('endpatch', 0.17, 0.02, (s_ * 0.495, 0, 0.21), nvd, rot=(0, PI / 2, 0), seg=10))
    m.add(tube('zip', [(-0.38, 0.0, 0.435), (-0.15, 0.0, 0.445), (0.15, 0.0, 0.445), (0.38, 0.0, 0.435)], [0.012] * 4, bk, seg=4))
    for x in (-0.16, 0.16): m.add(handle('hnd', (x, 0, 0.44), 0.0, 0.0, 0.0, ye, plane='yz') if False else handle('hnd', (x, 0, 0.43), 0.07, 0.06, 0.02, ye, plane='yz', a0=0, a1=PI, n=6, seg=5))
    m.add(tube('strap', [(-0.35, 0.05, 0.4), (-0.2, 0.34, 0.3), (0.0, 0.4, 0.12), (0.2, 0.34, 0.06), (0.35, 0.12, 0.2)], [0.025] * 5, ye, seg=5))
    m.add(pillow('pocket', (0.4, 0.1, 0.2), (0.0, -0.21, 0.2), nvd, k=0.4, segs=1)); m.add(label('logo', (0.14, 0.012, 0.06), (0.0, -0.265, 0.22), ye))
    for s_ in (-1, 1): m.add(bx('foot', (0.1, 0.1, 0.03), (s_ * 0.3, 0.0, 0.015), bk, bevel=0.0))
    return m

@reg
def b_Backpack_Ground():
    m = new('Backpack_Ground', tags=['container', 'loot'], kind='luggage')
    oc = M('fabric', '#b9772f'); ocd = M('fabric', '#8a5522'); br = M('leather', '#4a3322'); gr = M('fabric', '#6f7f8a'); bz = M('brass', '#c9a24a'); bk = M('iron', '#2a2d31')
    m.add(pillow('body', (0.46, 0.3, 0.52), (0, 0.0, 0.28), oc, k=0.4, segs=2, seed=2, jit=0.01, rot=(-0.12, 0, 0.1)))
    m.add(pillow('flap', (0.44, 0.3, 0.13), (0.0, 0.01, 0.57), ocd, k=0.4, segs=2, seed=3, jit=0.008, rot=(-0.12, 0, 0.1)))
    m.add(pillow('pocket', (0.34, 0.12, 0.26), (0.0, -0.2, 0.2), ocd, k=0.35, segs=1, rot=(-0.12, 0, 0.1)))
    for s_ in (-1, 1): m.add(pillow('side', (0.1, 0.16, 0.28), (s_ * 0.27, -0.03, 0.2), ocd, k=0.35, segs=1))
    m.add(cy('mat', 0.08, 0.5, (0.0, 0.0, 0.07), gr, rot=(0, PI / 2, 0.0), seg=10) if False else cy('mat', 0.085, 0.46, (0.0, -0.12, 0.085), gr, rot=(0, PI / 2, 0.0), seg=8))
    for s_ in (-1, 1): m.add(bx('buckle', (0.05, 0.02, 0.05), (s_ * 0.09, -0.34, 0.2), bz, bevel=0.005)); m.add(bx('strapF', (0.04, 0.02, 0.3), (s_ * 0.09, -0.265, 0.2), br, bevel=0.0))
    m.add(tube('shoulder1', [(-0.12, 0.17, 0.5), (-0.25, 0.3, 0.2), (-0.3, 0.45, 0.04), (-0.2, 0.58, 0.03)], [0.035] * 4, br, seg=5)); m.add(tube('shoulder2', [(0.12, 0.17, 0.5), (0.22, 0.32, 0.2), (0.34, 0.46, 0.04), (0.3, 0.6, 0.03)], [0.035] * 4, br, seg=5))
    m.add(handle('top', (0, 0.0, 0.64), 0.09, 0.07, 0.015, br, plane='xz', n=6, seg=4))
    return m

@reg
def b_First_Aid_Box():
    m = new('First_Aid_Box', tags=['container', 'loot'], kind='medical')
    wh = M('paint', '#e8e6df'); wd = M('paint', '#c9c7bf'); rd = M('paint', '#c2403a'); st = M('steel', '#aab0b5'); gr = M('paint', '#7f878e')
    L, D, H = 0.5, 0.2, 0.38
    m.add(bx('body', (L, D, H - 0.08), (0, 0, (H - 0.08) / 2), wh, bevel=0.025, segs=2)); m.add(bx('lid', (L + 0.02, D + 0.02, 0.1), (0, 0, H - 0.05), wh, bevel=0.025, segs=2)); m.add(bx('seam', (L + 0.01, D + 0.01, 0.015), (0, 0, H - 0.1), wd, bevel=0))
    m.add(sweep('mark', rrect(0.3, 0.2, 0.06), 0.012, (0, -D / 2 - 0.004, 0.18), rd, axis='y'))
    m.add(sweep('markT', rrect(0.2, 0.05, 0.02, 2), 0.012, (0, -D / 2 - 0.004, H - 0.05), rd, axis='y'))
    m.add(sweep('markTop', rrect(0.3, 0.12, 0.04), 0.012, (0, 0.0, H + 0.0), rd, axis='z'))
    m.add(handle('hnd', (0, 0, H + 0.01), 0.09, 0.1, 0.018, gr, plane='xz', n=6, seg=5))
    for s_ in (-1, 1): m.add(bx('latch', (0.06, 0.03, 0.08), (s_ * 0.17, -D / 2 - 0.012, H - 0.1), st, bevel=0.008))
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('foot', (0.06, 0.05, 0.02), (sx * (L / 2 - 0.05), sy * (D / 2 - 0.04), 0.01), gr, bevel=0))
    return m

@reg
def b_Ammo_Box():
    m = new('Ammo_Box', col=[(0, 0.0, 0.32)], tags=['container', 'loot'], kind='ammo')
    ol = M('olive', '#5f6b3a'); od = M('olive', '#46502b'); olt = M('olive', '#7b8650'); st = M('steel', '#7f878e'); ye = M('stencil', '#d9b44a'); wh = M('stencil', '#e8e6df'); br = M('brass', '#c9a24a'); brd = M('brass', '#8f7430')
    L, D, H = 0.52, 0.24, 0.3
    m.add(bx('body', (L, D, H - 0.07), (0, 0.12, (H - 0.07) / 2), ol, bevel=0.02)); m.add(bx('lid', (L + 0.02, D + 0.02, 0.09), (0, 0.12, H - 0.045), olt, bevel=0.02))
    m.add(bx('ridge', (L - 0.1, 0.03, 0.03), (0, 0.12, H + 0.012), od, bevel=0.0))
    m.add(handle('hnd', (L / 2 + 0.03, 0.12, H - 0.1), 0.06, 0.07, 0.015, st, plane='yz', n=6, seg=5) if False else handle('hnd', (L / 2 + 0.015, 0.12, H - 0.12), 0.08, 0.07, 0.015, st, plane='yz', n=6, seg=5))
    m.add(bx('latch', (0.08, 0.03, 0.1), (0, 0.12 - D / 2 - 0.012, H - 0.1), st, bevel=0.006))
    m.add(label('stencil', (0.26, 0.012, 0.06), (0.05, 0.12 - D / 2 - 0.0, 0.1), ye)); m.add(label('stencil2', (0.1, 0.012, 0.04), (-0.17, 0.12 - D / 2 - 0.0, 0.1), wh))
    # second box, open, in front: lid propped back, brass rounds inside
    oy = -0.32
    m.add(bx('body2', (0.44, 0.22, 0.2), (0.0, oy, 0.1), od, bevel=0.015)); m.add(bx('fill', (0.38, 0.17, 0.02), (0.0, oy, 0.2), M('dark', '#2a2d22'), bevel=0.0))
    th = -1.7; c = rx_center((0, oy + 0.11, 0.2), (0, -0.11, 0.0), th)
    m.add(bx('lid2', (0.46, 0.24, 0.05), (c[0], c[1] + 0.0, c[2] + 0.0), olt, rot=(th, 0, 0), bevel=0.012))
    for r_ in range(2):
        for i in range(8):
            m.add(cy('round', 0.014, 0.07, (-0.14 + i * 0.04, oy - 0.04 + r_ * 0.08, 0.235), br, seg=5)); m.add(cy('tip', 0.011, 0.02, (-0.14 + i * 0.04, oy - 0.04 + r_ * 0.08, 0.28), brd, r2=0.005, seg=5))
    return m

@reg
def b_Medical_Cabinet():
    m = new('Medical_Cabinet', col=[(0, 0, 0.35)], tags=['container', 'loot'], kind='medical')
    wh = M('paint', '#e4e2d9'); wd = M('paint', '#c4c2b8'); gl = M('glass', '#a9d0dc'); rd = M('paint', '#c2403a'); st = M('steel', '#aab0b5'); dk = M('dark', '#3a3f44'); gr = M('paint', '#7fb5a0')
    b1 = M('bottle', '#8a5a30'); b2 = M('bottle', '#3f7aa8'); b3 = M('bottle', '#5f9a5a'); b4 = M('bottle', '#e8e6df'); b5 = M('bottle', '#d9a02b')
    W, D, H = 0.72, 0.36, 1.75
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('leg', (0.06, 0.06, 0.16), (sx * (W / 2 - 0.05), sy * (D / 2 - 0.05), 0.08), dk, bevel=0))
    m.add(bx('body', (W, D, H - 0.18), (0, 0, 0.16 + (H - 0.18) / 2), wh, bevel=0.015)); m.add(bx('top', (W + 0.04, D + 0.03, 0.04), (0, 0, H - 0.02), gr, bevel=0.01))
    m.add(bx('lowerdoorL', (W / 2 - 0.03, 0.03, 0.62), (-W / 4, -D / 2 - 0.015, 0.5), wd, bevel=0.01)); m.add(bx('lowerdoorR', (W / 2 - 0.03, 0.03, 0.62), (W / 4, -D / 2 - 0.015, 0.5), wd, bevel=0.01))
    for sx in (-1, 1): m.add(bx('lh', (0.03, 0.04, 0.2), (sx * 0.05, -D / 2 - 0.045, 0.62), st, bevel=0.005))
    m.add(bx('midband', (W - 0.02, 0.035, 0.1), (0, -D / 2 - 0.018, 0.92), wh, bevel=0.01)); m.add(sweep('mark', rrect(0.2, 0.07, 0.025, 2), 0.012, (0, -D / 2 - 0.04, 0.92), rd, axis='y'))
    # glass doors with bottles
    m.add(bx('inner', (W - 0.1, 0.02, 0.66), (0, -D / 2 + 0.1, 1.38), dk, bevel=0))
    for z in (1.18, 1.42): m.add(bx('shelf', (W - 0.1, 0.22, 0.02), (0, -D / 2 + 0.2, z), wd, bevel=0))
    cols = [b1, b2, b3, b4, b5]
    for r_, z in enumerate((1.2, 1.44, 1.66 - 0.0)):
        if r_ == 2: continue
        for i in range(5): m.add(cy('btl', 0.032, 0.14 + 0.02 * ((i + r_) % 3), (-0.25 + i * 0.125, -D / 2 + 0.18, z + 0.08), cols[(i + r_ * 2) % 5], seg=6))
    for sx in (-1, 1):
        m.add(bx('frameL', (0.03, 0.03, 0.7), (sx * (W / 2 - 0.04), -D / 2 - 0.0, 1.38), wh, bevel=0)); m.add(bx('frameM', (0.04, 0.03, 0.7), (0.0, -D / 2 - 0.0, 1.38), wh, bevel=0))
    m.add(bx('glassL', (W / 2 - 0.08, 0.012, 0.66), (-W / 4 + 0.0, -D / 2 - 0.006, 1.38), gl, bevel=0)); m.add(bx('glassR', (W / 2 - 0.08, 0.012, 0.66), (W / 4, -D / 2 - 0.006, 1.38), gl, bevel=0))
    m.add(bx('ftop', (W - 0.02, 0.035, 0.04), (0, -D / 2 - 0.0, 1.73), wh, bevel=0)); m.add(bx('fbot', (W - 0.02, 0.035, 0.04), (0, -D / 2 - 0.0, 1.04), wh, bevel=0))
    return m

@reg
def b_Fridge_Old():
    m = new('Fridge_Old', col=[(0, 0, 0.45)], tags=['container', 'loot'], kind='fridge')
    mt = M('paint', '#9bc7b2'); mtd = M('paint', '#74a08c'); cr = M('steel', '#c9ced0'); dk = M('dark', '#2a3330'); br = M('brass', '#c9a24a'); rs = M('rust', '#8a5a3a'); st = M('steel', '#8a9298')
    W, D, H = 0.8, 0.78, 1.72
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(cy('foot', 0.04, 0.1, (sx * (W / 2 - 0.1), sy * (D / 2 - 0.1), 0.05), st, seg=6))
    m.add(bx('body', (W, D, H - 0.1), (0, 0, 0.1 + (H - 0.1) / 2), mt, bevel=0.09, segs=2, smooth=True))
    m.add(bx('doorL', (W - 0.06, 0.04, 1.1), (0, -D / 2 - 0.005, 0.62), mt, bevel=0.025, segs=1)); m.add(bx('doorU', (W - 0.06, 0.04, 0.46), (0, -D / 2 - 0.005, 1.43), mt, bevel=0.025, segs=1))
    m.add(bx('gapmid', (W - 0.02, 0.05, 0.03), (0, -D / 2 - 0.0, 1.2), dk, bevel=0)); m.add(bx('base', (W - 0.1, D - 0.1, 0.1), (0, 0, 0.09), dk, bevel=0))
    m.add(cy('hndL', 0.02, 0.5, (W / 2 - 0.1, -D / 2 - 0.07, 0.85), cr, seg=6)); m.add(cy('hndU', 0.02, 0.28, (W / 2 - 0.1, -D / 2 - 0.07, 1.42), cr, seg=6))
    for z in (0.85 + 0.2, 0.85 - 0.2): m.add(bx('hndmount', (0.04, 0.06, 0.04), (W / 2 - 0.1, -D / 2 - 0.035, z), cr, bevel=0))
    m.add(bx('badge', (0.14, 0.02, 0.05), (-0.18, -D / 2 - 0.03, 1.15), br, bevel=0.005))
    m.add(blob('rust1', 0.12, (-0.25, -D / 2 - 0.028, 0.18), rs, subdiv=1, noise=0.2, seed=1, scale=(1.6, 0.08, 0.8))); m.add(blob('rust2', 0.1, (0.3, -D / 2 - 0.028, 0.3), rs, subdiv=1, noise=0.2, seed=2, scale=(1.0, 0.08, 1.6)))
    return m

@reg
def b_Trash_Bin():
    m = new('Trash_Bin', col=[(0, 0, 0.38)], tags=['container', 'loot'], kind='bin')
    gn = M('plastic', '#3d6648'); gd = M('plastic', '#2a4a33'); bk = M('iron', '#2a2d31'); ye = M('label', '#d9b44a'); wh = M('trash', '#d9d6cc'); tb = M('trash', '#2a2c30'); gy = M('trash', '#8a8d8f'); rd = M('trash', '#a63a32')
    W, D, H = 0.62, 0.72, 1.0
    m.add(bx('body', (W, D, H - 0.1), (0, 0, 0.05 + (H - 0.1) / 2), gn, bevel=0.04, segs=2, taper=(1.12, 1.1)))
    m.add(bx('rim', (W * 1.13, D * 1.11, 0.04), (0, 0, H - 0.05), gd, bevel=0.012))
    th = -0.7; c = rx_center((0, D / 2 * 1.1, H - 0.03), (0, -D / 2 * 1.1, 0.0), th)
    m.add(bx('lid', (W * 1.16, D * 1.14, 0.06), c, gn, rot=(th, 0, 0), bevel=0.02, segs=1)); m.add(bx('lidstripe', (W * 0.5, 0.02, 0.07), rx_center((0, D / 2 * 1.1, H - 0.03), (0, -D * 0.55 - 0.0, 0.01), th), ye, rot=(th, 0, 0), bevel=0))
    m.add(bx('handleBar', (W * 0.8, 0.05, 0.05), (0, D / 2 * 1.1 + 0.03, H - 0.12), gd, bevel=0.01))
    for s_ in (-1, 1): m.add(cy('wheel', 0.09, 0.07, (s_ * (W / 2 * 1.0), D / 2 - 0.06, 0.09), bk, rot=(0, PI / 2, 0), seg=8))
    m.add(bx('ribs', (W * 0.9, 0.03, 0.05), (0, -D / 2 * 1.05, 0.55), gd, bevel=0))
    m.add(pillow('bag1', (0.36, 0.3, 0.22), (-0.06, 0.0, H - 0.04), tb, k=0.4, seed=1, jit=0.02)); m.add(pillow('bag2', (0.28, 0.24, 0.18), (0.14, -0.1, H + 0.0), wh, k=0.4, seed=2, jit=0.02, rot=(0, 0, 0.4)))
    m.add(pillow('bag_spill', (0.34, 0.26, 0.15), (0.2, -0.52, 0.08), tb, k=0.4, seed=3, jit=0.02, rot=(0, 0, 0.6))); m.add(cy('can', 0.045, 0.1, (-0.25, -0.5, 0.05), gy, seg=7)); m.add(bx('box', (0.14, 0.1, 0.1), (-0.05, -0.58, 0.05), rd, rot=(0, 0, 0.3), bevel=0.01))
    return m

@reg
def b_Dumpster():
    m = new('Dumpster', col=[(-0.6, 0, 0.6), (0.6, 0, 0.6)], tags=['container', 'loot'], kind='dumpster')
    bl = M('paint', '#2f5f8a'); bd = M('paint', '#234a6b'); bll = M('paint', '#4a7aa5'); bk = M('iron', '#2a2d31'); rs = M('rust', '#7a4a2e'); ye = M('paint', '#d9b44a'); rd = M('paint', '#a63a32')
    tb = M('trash', '#2a2c30'); wh = M('trash', '#d9d6cc'); gy = M('trash', '#8a8d8f'); gr = M('trash', '#5f8a5a')
    L, D, H = 2.1, 1.05, 1.3
    # trapezoid body (y,z profile) swept along x
    m.add(sweep('body', [(-0.46, 0.22), (0.46, 0.22), (0.52, H - 0.1), (-0.52, H - 0.1)], L, (0, 0, 0), bl, axis='x'))
    m.add(bx('rimF', (L + 0.04, 0.05, 0.08), (0, -0.54, H - 0.1), bd, bevel=0.012)); m.add(bx('rimB', (L + 0.04, 0.05, 0.08), (0, 0.54, H - 0.1), bd, bevel=0.012))
    for sx in (-1, 1): m.add(bx('rimS', (0.05, D + 0.04, 0.08), (sx * (L / 2 + 0.01), 0, H - 0.1), bd, bevel=0.012))
    for i in range(6):
        x = -0.85 + i * 0.34
        m.add(bx('ribF', (0.08, 0.04, 0.8), (x, -0.52 + 0.0, 0.62), bd, rot=(0.0, 0, 0), bevel=0.008)); m.add(bx('ribB', (0.08, 0.04, 0.8), (x, 0.52, 0.62), bd, bevel=0.008))
    m.add(bx('skid', (L + 0.1, D - 0.2, 0.08), (0, 0, 0.18), bd, bevel=0.01))
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(cy('wheel', 0.1, 0.08, (sx * (L / 2 - 0.15), sy * 0.38, 0.1), bk, rot=(0, PI / 2, 0), seg=8))
    for x in (-0.55, 0.55): m.add(label('pocket', (0.4, 0.012, 0.08), (x, -0.53, 0.32), M('dark', '#14202c')))
    # lids: one closed slanted, one open leaning back
    m.add(bx('lid1', (1.0, 1.12, 0.05), (-0.52, -0.0, H + 0.12), bll, rot=(0.0, 0.0, 0.0), bevel=0.012) if False else bx('lid1', (1.02, 1.1, 0.05), (-0.53, 0.0, H + 0.02), bll, rot=(0.08, 0.0, 0.0), bevel=0.012))
    th = -1.9; c = rx_center((0.53, 0.54, H - 0.06), (0, -0.55, 0.0), th)
    m.add(bx('lid2', (1.02, 1.1, 0.05), c, bll, rot=(th, 0, 0), bevel=0.012))
    # overflow trash + grime
    m.add(pillow('t1', (0.6, 0.5, 0.35), (0.35, 0.05, H - 0.1), tb, k=0.4, seed=1, jit=0.03)); m.add(pillow('t2', (0.4, 0.35, 0.3), (0.62, -0.1, H + 0.0), wh, k=0.4, seed=2, jit=0.03, rot=(0, 0, 0.5)))
    m.add(pillow('t3', (0.35, 0.3, 0.25), (0.15, -0.2, H - 0.02), gr, k=0.4, seed=3, jit=0.03)); m.add(bx('box', (0.3, 0.2, 0.2), (0.75, 0.2, H - 0.0), M('cardboard', '#b89564'), rot=(0, 0.2, 0.4), bevel=0.01))
    m.add(blob('rust1', 0.2, (0.5, -0.53, 0.3), rs, subdiv=1, noise=0.2, seed=1, scale=(2.0, 0.08, 1.0))); m.add(label('graf1', (0.4, 0.012, 0.2), (-0.7, -0.535, 0.7), ye, rot=(0, 0.0, 0.0))); m.add(label('graf2', (0.24, 0.014, 0.12), (-0.62, -0.54, 0.7), rd))
    m.add(bx('hinge', (L - 0.2, 0.05, 0.05), (0, 0.55, H - 0.04), bk, bevel=0))
    return m

@reg
def b_Cardboard_Boxes():
    m = new('Cardboard_Boxes', col=[(0, 0, 0.6)], tags=['container', 'loot'], kind='boxes')
    c1 = M('cardboard', '#b89564'); c2 = M('cardboard', '#a07c4e'); c3 = M('cardboard', '#cbaa77'); tp = M('tape', '#d9c89a'); wh = M('label', '#e8e6df'); dk = M('label', '#3a342c'); rd = M('label', '#b0443a')
    def box_(n, size, loc, c, rz=0.0, tape=True):
        m.add(bx(n, size, loc, c, rot=(0, 0, rz), bevel=0.01))
        if tape: m.add(bx(n + '_tape', (size[0] * 0.14, size[1] + 0.01, 0.012), (loc[0], loc[1], loc[2] + size[2] / 2 + 0.003), tp, rot=(0, 0, rz), bevel=0))
    box_('b1', (0.62, 0.48, 0.42), (-0.32, 0.12, 0.21), c1, 0.12); box_('b2', (0.5, 0.5, 0.36), (0.36, 0.1, 0.18), c2, -0.2)
    box_('b3', (0.52, 0.4, 0.3), (-0.18, 0.1, 0.57), c3, -0.3)
    # open box on top with flaps
    m.add(bx('b4', (0.46, 0.36, 0.26), (0.32, 0.12, 0.49), c1, rot=(0, 0, 0.5), bevel=0.01))
    for i, (dy, tilt) in enumerate([(-0.2, 0.9), (0.2, -0.9)]):
        c = rx_center((0.32, 0.12 + dy * 0.9, 0.62), (0, dy * 0.15, 0.0), tilt)
        m.add(bx('flap%d' % i, (0.42, 0.18, 0.012), (0.32, 0.12 + dy + 0.0, 0.68), c3, rot=(tilt * 0.8, 0, 0.5), bevel=0))
    m.add(bx('b5', (0.4, 0.34, 0.28), (0.05, -0.38, 0.14), c3, rot=(0, 0, 0.4), bevel=0.01)); m.add(bx('b5tape', (0.06, 0.36, 0.012), (0.05, -0.38, 0.286), tp, rot=(0, 0, 0.4), bevel=0))
    m.add(label('lab', (0.16, 0.012, 0.1), (-0.3, -0.13, 0.22), wh, rot=(0, 0, 0.12))); m.add(label('labbar', (0.1, 0.014, 0.025), (-0.3, -0.135, 0.22), dk, rot=(0, 0, 0.12))); m.add(label('frag', (0.09, 0.012, 0.06), (0.4, -0.18, 0.18), rd, rot=(0, 0, -0.2)))
    m.add(bx('flat', (0.7, 0.04, 0.55), (0.62, 0.35, 0.28), c2, rot=(-0.12, 0.0, -0.5), bevel=0))
    return m

@reg
def b_Cooler_Box():
    m = new('Cooler_Box', col=[(0, 0, 0.4)], tags=['container', 'loot'], kind='cooler')
    tl = M('plastic', '#2f8f93'); tld = M('plastic', '#216a6d'); wh = M('plastic', '#e8e6df'); gr = M('plastic', '#aab0b5'); bk = M('iron', '#2a2d31')
    L, D, H = 0.8, 0.46, 0.46
    m.add(bx('body', (L, D, H - 0.1), (0, 0, (H - 0.1) / 2), tl, bevel=0.04, segs=2, taper=(1.05, 1.05))); m.add(bx('band', (L + 0.01, D + 0.01, 0.06), (0, 0, 0.14), tld, bevel=0.0))
    m.add(bx('lid', (L + 0.05, D + 0.05, 0.1), (0, 0, H - 0.05), wh, bevel=0.035, segs=2)); m.add(bx('lidinset', (L - 0.25, D - 0.2, 0.02), (0, 0, H + 0.005), gr, bevel=0.006))
    for s_ in (-1, 1):
        m.add(handle('hnd', (s_ * (L / 2 + 0.03), 0, H - 0.17), 0.12, 0.07, 0.022, wh, plane='yz', a0=0, a1=PI, n=6, seg=5) if False else bx('hndB', (0.05, 0.22, 0.05), (s_ * (L / 2 + 0.045), 0, H - 0.16), wh, bevel=0.01))
        m.add(bx('hnds', (0.04, 0.05, 0.1), (s_ * (L / 2 + 0.03), 0.1, H - 0.12), wh, bevel=0)); m.add(bx('hnds2', (0.04, 0.05, 0.1), (s_ * (L / 2 + 0.03), -0.1, H - 0.12), wh, bevel=0))
    m.add(bx('latch', (0.1, 0.035, 0.1), (0, -D / 2 - 0.02, H - 0.1), gr, bevel=0.008)); m.add(cy('plug', 0.03, 0.04, (L / 2 + 0.02, -0.12, 0.08), bk, rot=(0, PI / 2, 0), seg=6))
    m.add(label('logo', (0.26, 0.012, 0.05), (-0.18, -D / 2 - 0.012, 0.22), wh)); m.add(label('logo2', (0.14, 0.012, 0.05), (0.1, -D / 2 - 0.012, 0.22), wh))
    return m

@reg
def b_Safe():
    m = new('Safe', col=[(0, 0, 0.45)], tags=['container', 'loot'], kind='safe')
    cs = M('iron', '#3b4046'); cl = M('iron', '#4d545c'); cd = M('iron', '#2a2e33'); br = M('brass', '#c9a24a'); st = M('steel', '#8a9298'); rs = M('rust', '#6e4a30')
    W, D, H = 0.8, 0.68, 1.0
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(bx('foot', (0.1, 0.1, 0.06), (sx * (W / 2 - 0.08), sy * (D / 2 - 0.08), 0.03), cd, bevel=0.005))
    m.add(bx('body', (W, D, H - 0.06), (0, 0, 0.06 + (H - 0.06) / 2), cs, bevel=0.045, segs=2))
    m.add(bx('door', (W - 0.14, 0.06, H - 0.2), (0, -D / 2 - 0.01, 0.06 + (H - 0.06) / 2), cl, bevel=0.03, segs=1))
    m.add(bx('doorInset', (W - 0.3, 0.03, H - 0.4), (0, -D / 2 - 0.045, 0.06 + (H - 0.06) / 2), cs, bevel=0.02))
    for z in (0.28, 0.78): m.add(cy('hinge', 0.035, 0.18, (-W / 2 + 0.07, -D / 2 - 0.03, z), st, seg=8))
    # dial (upper left) and 3-spoke wheel handle
    m.add(cy('dial', 0.085, 0.05, (-0.12, -D / 2 - 0.08, 0.7), br, rot=(PI / 2, 0, 0), seg=14)); m.add(cy('dialin', 0.055, 0.03, (-0.12, -D / 2 - 0.11, 0.7), cd, rot=(PI / 2, 0, 0), seg=12))
    m.add(bx('tick', (0.012, 0.012, 0.05), (-0.12, -D / 2 - 0.135, 0.73), br, bevel=0))
    hc = (0.12, -D / 2 - 0.09, 0.42)
    m.add(cy('hub', 0.055, 0.06, hc, st, rot=(PI / 2, 0, 0), seg=10))
    for i in range(3):
        a = PI / 2 + i * 2 * PI / 3; m.add(pole('spoke%d' % i, (hc[0], hc[1] - 0.03, hc[2]), (hc[0] + 0.14 * math.cos(a), hc[1] - 0.03, hc[2] + 0.14 * math.sin(a)), 0.016, st, seg=6)); m.add(blob('spokeknob%d' % i, 0.03, (hc[0] + 0.15 * math.cos(a), hc[1] - 0.03, hc[2] + 0.15 * math.sin(a)), br, subdiv=1, noise=0, seed=1, smooth=True))
    m.add(bx('plate', (0.16, 0.012, 0.05), (0.12, -D / 2 - 0.045, 0.82), br, bevel=0)); m.add(bx('platetext', (0.1, 0.014, 0.012), (0.12, -D / 2 - 0.048, 0.82), cd, bevel=0))
    m.add(blob('rust', 0.12, (-0.2, -D / 2 - 0.045, 0.2), rs, subdiv=1, noise=0.2, seed=2, scale=(1.5, 0.08, 0.7)))
    return m

@reg
def b_Picnic_Basket():
    m = new('Picnic_Basket', tags=['container', 'loot'], kind='basket')
    st = M('wicker', '#c49a54'); sd = M('wicker', '#9a7440'); sl = M('wicker', '#d9b574'); rd = M('cloth', '#b0443a'); wh = M('cloth', '#e8e1cd'); gn = M('glass', '#3f6a45'); bd = M('bread', '#c9a05a')
    R, H = 0.3, 0.3
    o = cy('body', R, H, (0, 0, H / 2), st, r2=R * 1.1, seg=14, smooth=False); squash(o, (1.0, 0.68, 1.0)); m.add(o)
    for z in (0.05, 0.13, 0.21, 0.28):
        rr = R * (1 + 0.1 * z / H) + 0.008; o = cy('weave', rr, 0.035, (0, 0, z), sd, seg=14, cap=False, smooth=False); squash(o, (1.0, 0.68, 1.0)); m.add(o)
    o = cy('rim', R * 1.1 + 0.015, 0.03, (0, 0, H), sl, seg=14, cap=False, smooth=False); squash(o, (1.0, 0.68, 1.0)); m.add(o)
    # lids: left half closed, right half flipped open
    m.add(bx('lidL', (R * 1.1, 0.4, 0.04), (-R * 0.55, 0.0, H + 0.025), sl, bevel=0.01))
    m.add(bx('lidR', (R * 1.1, 0.4, 0.04), (0.08, 0.0, H + 0.19), sl, rot=(0, -1.1, 0), bevel=0.01))
    # picnic cloth + goodies peeking out
    for i in range(4):
        for j in range(2): m.add(bx('chk', (0.1, 0.12, 0.012), (0.04 + i * 0.1, -0.1 + j * 0.2, H + 0.0), rd if (i + j) % 2 else wh, bevel=0))
    m.add(lathe('bottle', [(0.0 + 0.001, 0), (0.05, 0), (0.05, 0.22), (0.035, 0.27), (0.02, 0.3), (0.02, 0.4), (0.001 + 0.02, 0.4)], (-0.1, 0.0, H - 0.1), gn, seg=8))
    m.add(cy('bread', 0.035, 0.42, (0.12, 0.02, H + 0.03), bd, rot=(0.0, 1.0, 0.3), seg=7))
    m.add(handle('handle', (0, 0, H + 0.0), 0.28, 0.36, 0.02, sd, plane='xz', n=8, seg=5) if False else handle('handle', (0, 0, H + 0.0), 0.0, 0.0, 0.0, sd, plane='xz', n=1) if False else handle('hnd', (0, 0, H + 0.02), 0.3, 0.3, 0.022, sd, plane='xz', a0=0, a1=PI, n=10, seg=5))
    return m

@reg
def b_Sack_Grain():
    m = new('Sack_Grain', col=[(0, 0, 0.3)], tags=['container', 'loot'], kind='sack')
    bp = M('burlap', '#b69b66'); bd = M('burlap', '#8f7a4c'); rp = M('rope', '#6a5a40'); dk = M('label', '#3a342c'); rd = M('label', '#a63a32'); gr = M('grain', '#d6b556')
    prof = [(0.17, 0.0), (0.26, 0.06), (0.31, 0.22), (0.3, 0.42), (0.24, 0.62), (0.15, 0.78), (0.09, 0.86)]
    o = lathe('sack', prof, (0, 0, 0), bp, seg=12, smooth=True); jitter(o, 0.014, 4); m.add(o)
    m.add(blob('ear1', 0.08, (0.04, 0.0, 0.96), bp, subdiv=1, noise=0.15, seed=1, scale=(1.4, 1.0, 1.2), smooth=True)); m.add(blob('ear2', 0.07, (-0.06, 0.03, 0.93), bd, subdiv=1, noise=0.15, seed=2, scale=(1.2, 1.0, 1.4), smooth=True))
    m.add(cy('tie', 0.1, 0.05, (0, 0, 0.87), rp, seg=8, r2=0.09))
    m.add(label('stencil', (0.2, 0.012, 0.18), (0.0, -0.305, 0.34), dk)); m.add(label('stencil2', (0.14, 0.014, 0.04), (0.0, -0.31, 0.34), M('label', '#e8e6df'))); m.add(label('stripe', (0.2, 0.012, 0.03), (0.0, -0.296, 0.5), rd))
    m.add(blob('spill', 0.2, (0.18, -0.26, 0.03), gr, subdiv=1, noise=0.22, seed=3, scale=(1.4, 1.0, 0.25), smooth=True))
    return m

@reg
def b_Gas_Can():
    m = new('Gas_Can', tags=['container', 'loot'], kind='fuel')
    rd = M('paint', '#d9622b'); rdd = M('paint', '#a8421c'); bk = M('iron', '#2a2d31'); ye = M('paint', '#d9b44a'); st = M('steel', '#8a9298')
    W, D, H = 0.4, 0.2, 0.52
    m.add(bx('body', (W, D, H), (0, 0, H / 2), rd, bevel=0.03, segs=2))
    for z in (0.12, 0.3, 0.42): m.add(bx('rib', (W + 0.02, D + 0.02, 0.025), (0, 0, z), rdd, bevel=0))
    m.add(bx('handleTop', (0.2, D - 0.03, 0.06), (-0.08, 0, H + 0.03), rd, bevel=0.015)); m.add(bx('handleHole', (0.1, D + 0.01, 0.04), (-0.08, 0, H + 0.015), DARK(), bevel=0))
    m.add(cy('neck', 0.04, 0.07, (0.13, 0, H + 0.035), bk, seg=8)); m.add(cy('cap', 0.05, 0.04, (0.13, 0, H + 0.09), ye, seg=8)); m.add(pole('spout', (0.1, -0.08, H - 0.02), (0.13, -0.0, H + 0.04), 0.0, bk, seg=4) if False else pole('spout', (0.13, 0.0, H + 0.06), (0.2, 0.0, H + 0.1), 0.02, bk, r2=0.012, seg=6))
    m.add(label('lab', (0.2, 0.012, 0.15), (0.0, -D / 2 - 0.0, 0.26), ye)); m.add(label('labd', (0.12, 0.014, 0.03), (0.0, -D / 2 - 0.0, 0.3), bk)); m.add(label('labd2', (0.12, 0.014, 0.03), (0.0, -D / 2 - 0.0, 0.22), bk))
    return m

@reg
def b_Propane_Tank():
    m = new('Propane_Tank', col=[(0, 0, 0.22)], tags=['container', 'loot'], kind='fuel')
    wh = M('paint', '#cfd3d0'); gn = M('paint', '#5c9a6a'); bk = M('iron', '#2a2d31'); br = M('brass', '#c9a24a'); st = M('steel', '#8a9298'); rs = M('rust', '#8a5a3a')
    r, H = 0.2, 0.62
    prof = [(0.17, 0.06), (0.2, 0.1), (0.21, 0.16), (0.21, 0.42), (0.2, 0.5), (0.16, 0.56), (0.1, 0.6), (0.07, 0.61)]
    m.add(lathe('tank', prof, (0, 0, 0), wh, seg=14, smooth=True))
    m.add(cy('band', 0.213, 0.1, (0, 0, 0.3), gn, seg=14, cap=False, smooth=True))
    m.add(cy('foot', 0.17, 0.07, (0, 0, 0.035), bk, seg=12, cap=False, smooth=False)); m.add(cy('foot2', 0.18, 0.02, (0, 0, 0.065), bk, seg=12, smooth=False))
    m.add(cy('collar', 0.13, 0.12, (0, 0, 0.7), bk, seg=10, r2=0.12, cap=False, smooth=False))
    for i in range(3): a = i * 2 * PI / 3; m.add(bx('collarbar', (0.03, 0.03, 0.12), (0.13 * math.cos(a), 0.13 * math.sin(a), 0.7), bk, rot=(0, 0, a), bevel=0))
    m.add(cy('collartop', 0.135, 0.02, (0, 0, 0.76), bk, seg=10, smooth=False))
    m.add(cy('valve', 0.04, 0.1, (0, 0, 0.66), br, seg=8)); m.add(cy('valve2', 0.055, 0.03, (0, 0, 0.72), br, seg=8)); m.add(cy('wheel', 0.07, 0.015, (0, 0, 0.745), M('paint', '#a63a32'), seg=8))
    m.add(blob('rust', 0.1, (0.0, -0.21, 0.18), rs, subdiv=1, noise=0.2, seed=2, scale=(1.4, 0.1, 0.8)))
    return m


# ----------------------------------------------------------------------------- DECOR / JUNK
def corrugated(name, w, l, amp, waves, loc, m, rot=(0, 0, 0), t=0.014):
    n = waves * 4; top = [(-w / 2 + w * i / n, amp * math.sin(2 * PI * i / 4)) for i in range(n + 1)]
    pts = top + [(x, z - t) for x, z in reversed(top)]
    return sweep(name, pts, l, loc, m, axis='y', rot=rot)

@reg
def b_Table_Wood():
    m = new('Table_Wood', col=[(-0.45, 0, 0.45), (0.45, 0, 0.45)], tags=['deco', 'junk'], kind='table')
    wa = M('plank', '#a98558'); wb = M('plank', '#98744a'); wc = M('plank', '#b8935f'); wd = M('wood', '#6f5233'); tin = M('tin', '#a8a28f'); cn = M('wax', '#e0d6b4'); cl = M('cloth', '#8e4a3b'); fl = M('fire', '#ff9a3c', emit='#ff9a3c', estr=1.0)
    L, D, Z = 1.6, 0.9, 0.84
    for i in range(3): m.add(bx('top%d' % i, (L, 0.3, 0.06), (0, -0.3 + i * 0.3, Z), [wa, wb, wc][i], rot=(0, 0.004 * (i - 1), 0.006 * (i - 1)), bevel=0.012))
    for s_ in (-1, 1): m.add(bx('cleat', (0.07, D - 0.1, 0.05), (s_ * 0.62, 0, Z - 0.055), wd))
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(cy('leg', 0.052, Z - 0.03, (sx * 0.7, sy * 0.34, (Z - 0.03) / 2), wd, r2=0.038, seg=7))
    for sy in (-1, 1): m.add(bx('apron', (1.3, 0.04, 0.1), (0, sy * 0.34, Z - 0.1), wd))
    for sx in (-1, 1): m.add(bx('apronS', (0.04, 0.6, 0.1), (sx * 0.7, 0, Z - 0.1), wd))
    m.add(bx('runner', (0.4, 0.8, 0.012), (0.0, 0, Z + 0.036), cl, rot=(0, 0, 0.0), bevel=0))
    m.add(cy('plate', 0.12, 0.015, (-0.05, 0.1, Z + 0.05), tin, seg=10)); m.add(cy('candle', 0.025, 0.12, (0.45, -0.15, Z + 0.09), cn, seg=6)); m.add(blob('flame', 0.025, (0.45, -0.15, Z + 0.17), fl, subdiv=1, noise=0.0, seed=1, scale=(0.7, 0.7, 1.5)))
    return m

@reg
def b_Chair_Wood():
    m = new('Chair_Wood', col=[(0, 0, 0.27)], tags=['deco', 'junk'], kind='chair')
    wd = M('wood', '#7a5a3a'); wl = M('wood', '#a98558'); st = M('plank', '#b8935f')
    S, Z = 0.48, 0.5
    m.add(bx('seat', (S, S - 0.02, 0.05), (0, 0, Z), wl, bevel=0.012))
    for sx in (-1, 1):
        for sy in (-1, 1):
            if sy > 0: m.add(pole('legB', (sx * 0.22, sy * 0.21, 0.0), (sx * 0.2, sy * 0.2, Z - 0.02), 0.032, wd, r2=0.028, seg=6)); m.add(pole('post', (sx * 0.2, sy * 0.2, Z), (sx * 0.2, sy * 0.24, Z + 0.46), 0.03, wd, r2=0.026, seg=6))
            else: m.add(pole('legF', (sx * 0.23, sy * 0.23, 0.0), (sx * 0.2, sy * 0.2, Z - 0.02), 0.034, wd, r2=0.03, seg=6))
    for z in (Z + 0.26, Z + 0.4): m.add(bx('slat', (0.4, 0.03, 0.07), (0, 0.235, z), st, rot=(-0.06, 0, 0), bevel=0))
    m.add(beam('rung', (-0.22, -0.22, 0.18), (0.22, -0.22, 0.18), 0.03, 0.03, wd)); m.add(beam('rungS', (-0.21, -0.2, 0.2), (-0.21, 0.2, 0.2), 0.03, 0.03, wd)); m.add(beam('rungS2', (0.21, -0.2, 0.2), (0.21, 0.2, 0.2), 0.03, 0.03, wd))
    return m

@reg
def b_Bench_Park():
    m = new('Bench_Park', col=[(-0.7, 0, 0.35), (0.7, 0, 0.35)], tags=['deco', 'junk'], kind='bench')
    gn = M('paint', '#4f7a55'); gn2 = M('paint', '#5f8a60'); wd = M('wood', '#9a7449'); ir = M('iron', '#2f3438')
    L = 1.9
    for s_ in (-1, 1):
        x = s_ * 0.82
        m.add(tube('frame', [(x, -0.3, 0.0), (x, -0.3, 0.42), (x, 0.0, 0.46), (x, 0.2, 0.55), (x, 0.28, 0.95)], [0.032] * 5, ir, seg=6))
        m.add(tube('leg2', [(x, 0.26, 0.0), (x, 0.24, 0.46)], [0.03, 0.03], ir, seg=6)); m.add(tube('arm', [(x, -0.28, 0.65), (x, -0.05, 0.68), (x, 0.2, 0.6)], [0.028] * 3, ir, seg=6))
        m.add(tube('armpost', [(x, -0.28, 0.42), (x, -0.28, 0.65)], [0.028] * 2, ir, seg=6))
    for i in range(4): m.add(bx('seat%d' % i, (L, 0.1, 0.04), (0, -0.27 + i * 0.16, 0.47 + 0.01 * i), [gn, gn2][i % 2], rot=(0.04, 0, 0), bevel=0.01))
    for i in range(3): m.add(bx('back%d' % i, (L, 0.04, 0.12), (0, 0.24 + 0.012 * i, 0.64 + i * 0.15), [gn2, gn, gn2][i], rot=(-0.22, 0, 0), bevel=0.01))
    m.add(bx('patch', (0.25, 0.1, 0.045), (0.3, -0.11, 0.486), wd, rot=(0.04, 0, 0), bevel=0))
    return m

@reg
def b_Sofa_Old():
    m = new('Sofa_Old', col=[(-0.5, 0, 0.5), (0.5, 0, 0.5)], tags=['deco', 'junk'], kind='sofa')
    fb = M('fabric', '#8e4a45'); fd = M('fabric', '#6e3633'); fl = M('fabric', '#a8625a'); wd = M('wood', '#4a3322'); st = M('cloth', '#e0d6b4'); sp = M('metal', '#7f878e')
    L, D = 2.1, 0.95
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(cy('foot', 0.05, 0.12, (sx * (L / 2 - 0.1), sy * (D / 2 - 0.1), 0.06), wd, r2=0.035, seg=6))
    m.add(pillow('base', (L - 0.3, D - 0.1, 0.3), (0, 0, 0.27), fd, k=0.25, segs=1))
    m.add(pillow('back', (L - 0.3, 0.26, 0.55), (0, D / 2 - 0.15, 0.62), fb, k=0.3, segs=2, seed=1, jit=0.008))
    for s_ in (-1, 1): m.add(pillow('arm', (0.3, D, 0.55), (s_ * (L / 2 - 0.15), 0, 0.4), fb, k=0.35, segs=2, seed=2 + s_, jit=0.008))
    for i, s_ in enumerate((-1, 1)):
        m.add(pillow('seat', (0.78, 0.65, 0.2), (s_ * 0.4, -0.08, 0.5 - 0.02 * i), fl, k=0.38, segs=2, seed=4 + i, jit=0.01))
        m.add(pillow('bcush', (0.74, 0.22, 0.4), (s_ * 0.4, 0.26, 0.78), fl, k=0.4, segs=2, seed=7 + i, jit=0.012, rot=(-0.22, 0, 0.03 * s_)))
    m.add(blob('stuff', 0.11, (-0.9, -0.38, 0.66), st, subdiv=1, noise=0.3, seed=3, scale=(1.4, 1.0, 0.6), smooth=True)); m.add(blob('stuff2', 0.07, (-0.97, -0.3, 0.7), st, subdiv=1, noise=0.3, seed=4, smooth=True))
    m.add(bx('patch', (0.3, 0.015, 0.2), (0.45, -D / 2 - 0.012, 0.35), M('fabric', '#6f6a3a'), rot=(0, 0, 0.05), bevel=0))
    return m

@reg
def b_Mattress_Old():
    m = new('Mattress_Old', tags=['deco', 'junk'], kind='mattress')
    cr = M('ticking', '#d8cfb4'); bl = M('ticking', '#4f6f9a'); st = M('stain', '#8a6a3f'); dk = M('stain', '#5a4630'); sp = M('metal', '#7f878e')
    W, L, T = 1.0, 1.95, 0.22
    m.add(pillow('mat', (W, L, T), (0, 0, T / 2), cr, k=0.3, segs=2, seed=1, jit=0.01))
    for i in range(7): m.add(bx('stripe%d' % i, (W + 0.012, 0.07, T - 0.04), (0, -0.84 + i * 0.28, T / 2), bl, bevel=0)) if False else m.add(bx('stripe%d' % i, (W - 0.1, 0.07, 0.01), (0, -0.84 + i * 0.28, T + 0.004), bl, bevel=0))
    for i in range(9): m.add(bx('sstripe%d' % i, (0.012, 0.9 if False else 0.07, T - 0.08), (-W / 2 - 0.002, -0.9 + i * 0.225, T / 2), bl, bevel=0)); m.add(bx('sstripe_r%d' % i, (0.012, 0.07, T - 0.08), (W / 2 + 0.002, -0.9 + i * 0.225, T / 2), bl, bevel=0))
    m.add(blob('stain1', 0.22, (-0.15, 0.3, T + 0.003), st, subdiv=1, noise=0.25, seed=1, scale=(1.3, 1.0, 0.02))); m.add(blob('stain2', 0.15, (0.2, -0.45, T + 0.003), dk, subdiv=1, noise=0.25, seed=2, scale=(1.2, 1.0, 0.02)))
    for i in range(3):
        for j in range(2): m.add(cy('tuft', 0.02, 0.012, (-0.22 + j * 0.44, -0.55 + i * 0.5, T + 0.003), dk, seg=5))
    m.add(pillow('fold', (0.5, 0.4, 0.2), (0.3, 0.8, T + 0.1), cr, k=0.3, segs=1, rot=(-0.35, 0, 0.3)))
    m.add(tube('spring', [(0.45, -0.98, 0.1), (0.5, -1.05, 0.14), (0.42, -1.1, 0.1)], [0.012] * 3, sp, seg=4))
    return m

@reg
def b_TV_Old():
    m = new('TV_Old', col=[(0, 0, 0.3)], tags=['deco', 'junk'], kind='tv')
    wd = M('wood', '#6b4a30'); wl = M('wood', '#8a6840'); sc = M('glass', '#2f4a4f'); sh = M('glass', '#6a8f94'); bk = M('iron', '#2a2d31'); cr = M('steel', '#c9ced0'); gl = M('glass', '#cfe0dc')
    W, D, H = 0.66, 0.5, 0.56
    m.add(bx('body', (W, D * 0.55, H), (0, -D * 0.22, H / 2 + 0.04), wd, bevel=0.03, segs=2)); m.add(bx('back', (W * 0.75, D * 0.5, H * 0.75), (0, D * 0.25, H * 0.42 + 0.04), bk, bevel=0.03, taper=(0.7, 0.7)))
    m.add(bx('bezel', (W - 0.04, 0.04, H - 0.06), (0, -D / 2 + 0.01, H / 2 + 0.04), bk, bevel=0.015))
    m.add(bx('screen', (W * 0.62, 0.05, H - 0.18), (-0.06, -D / 2 - 0.0, H / 2 + 0.04), sc, bevel=0.04, segs=2, smooth=True))
    m.add(bx('glare', (0.16, 0.012, 0.07), (-0.2, -D / 2 - 0.026, H * 0.7), sh, rot=(0, 0.4, 0), bevel=0))
    m.add(tube('crack', [(-0.12, -D / 2 - 0.03, H * 0.62), (-0.04, -D / 2 - 0.03, H * 0.45), (-0.1, -D / 2 - 0.03, H * 0.35), (0.0, -D / 2 - 0.03, H * 0.22)], [0.006] * 4, gl, seg=3))
    for i in range(5): m.add(bx('grille', (0.1, 0.012, 0.012), (W / 2 - 0.1, -D / 2 - 0.01, 0.2 + i * 0.03), bk, bevel=0))
    m.add(cy('knob1', 0.03, 0.03, (W / 2 - 0.1, -D / 2 - 0.02, H - 0.05), cr, rot=(PI / 2, 0, 0), seg=8)); m.add(cy('knob2', 0.03, 0.03, (W / 2 - 0.1, -D / 2 - 0.02, H - 0.17), cr, rot=(PI / 2, 0, 0), seg=8))
    m.add(pole('ant1', (0.0, 0.0, H + 0.05), (-0.22, 0.05, H + 0.5), 0.008, cr, seg=4)); m.add(pole('ant2', (0.0, 0.0, H + 0.05), (0.2, 0.0, H + 0.46), 0.008, cr, seg=4))
    m.add(blob('anttip1', 0.02, (-0.22, 0.05, H + 0.5), cr, subdiv=1, noise=0, seed=1, smooth=True)); m.add(blob('anttip2', 0.02, (0.2, 0.0, H + 0.46), cr, subdiv=1, noise=0, seed=1, smooth=True))
    m.add(bx('antbase', (0.14, 0.1, 0.05), (0, 0.0, H + 0.065), bk, bevel=0.01))
    for sx in (-1, 1): m.add(bx('foot', (0.07, 0.07, 0.04), (sx * 0.26, -0.1, 0.02), bk, bevel=0))
    return m

@reg
def b_Bucket():
    m = new('Bucket', tags=['deco', 'junk'], kind='bucket')
    tn = M('tin', '#9aa3a8'); td = M('tin', '#6d767b'); rs = M('rust', '#8a5a3a'); wd = M('wood', '#8a6840'); ir = M('iron', '#3b3f44')
    prof = [(0.17, 0.0), (0.2, 0.15), (0.24, 0.33), (0.25, 0.35), (0.235, 0.35), (0.225, 0.3), (0.165, 0.04), (0.03, 0.04)]
    o = lathe('bucket', prof, (0, 0, 0), tn, seg=12, smooth=True); jitter(o, 0.006, 5); m.add(o)
    m.add(cy('rim', 0.253, 0.04, (0, 0, 0.335), td, seg=12, cap=False, smooth=True)); m.add(cy('rustband', 0.178, 0.07, (0, 0, 0.04), rs, r2=0.186, seg=12, cap=False, smooth=True))
    m.add(handle('hnd', (0, 0, 0.34), 0.25, 0.22, 0.014, ir, plane='xz', a0=0.05, a1=PI - 0.05, n=8, seg=4)); m.add(cy('grip', 0.025, 0.12, (0, 0, 0.56), wd, rot=(0, PI / 2, 0), seg=6))
    m.add(cy('water', 0.19, 0.01, (0, 0, 0.17), M('water', '#4b86a8'), seg=12))
    return m

@reg
def b_Tire_Stack():
    m = new('Tire_Stack', col=[(0, 0, 0.42)], tags=['deco', 'junk'], kind='tires')
    tr = M('rubber', '#2b2d31'); tl = M('rubber', '#3b3e43'); st = M('steel', '#7f878e'); rs = M('rust', '#8a5a3a')
    R, r = 0.27, 0.125
    for i, (dx, dy, rz, mt) in enumerate([(0, 0, 0.0, tr), (0.03, -0.02, 0.8, tl), (-0.03, 0.03, 2.0, tr)]):
        m.add(torus('tire%d' % i, R, r, (dx, dy, r + 0.0 + i * 2 * r * 0.98), mt, rot=(0, 0, rz), seg=14, ring=6, sz=1.0))
    m.add(cy('hubdisc', 0.16, 0.02, (0.03, 0.03, 0.04), st, seg=10, smooth=False))
    # leaning tire against the stack with a rim visible
    c = (0.12, -0.66, 0.41); m.add(torus('tireL', R, r, c, tl, rot=(1.15, 0, 0.0), seg=14, ring=6)); m.add(cy('rim', 0.19, 0.05, (c[0], c[1] - 0.03, c[2] + 0.015), st, rot=(1.15, 0, 0), seg=10))
    m.add(cy('rimhub', 0.07, 0.07, (c[0], c[1] - 0.05, c[2] + 0.02), rs, rot=(1.15, 0, 0), seg=8))
    return m

@reg
def b_Cable_Spool():
    m = new('Cable_Spool', col=[(0, 0, 0.45)], tags=['deco', 'junk'], kind='spool')
    wa = M('plank', '#b08d58'); wb = M('plank', '#9a7449'); cb = M('cable', '#d9772b'); cd = M('cable', '#a8561c'); st = M('steel', '#7f878e')
    R, Wd = 0.52, 0.66
    for s_, mt in ((-1, wa), (1, wb)):
        m.add(cy('flange', R, 0.06, (s_ * (Wd / 2), 0, R), mt, rot=(0, PI / 2, 0), seg=12, smooth=False))
        m.add(cy('flangeIn', R * 0.93, 0.02, (s_ * (Wd / 2 - 0.03 * (-1 if s_ < 0 else 1) * -1 + (-0.0)), 0, R), mt if False else wb if s_ < 0 else wa, rot=(0, PI / 2, 0), seg=12, smooth=False) if False else cy('flangeIn', R * 0.62, 0.02, (s_ * (Wd / 2 + 0.035), 0, R), st, rot=(0, PI / 2, 0), seg=10, smooth=False))
        for i in range(4):
            a = i * PI / 2 + 0.4; m.add(cy('bolt', 0.022, 0.03, (s_ * (Wd / 2 + 0.04), math.cos(a) * 0.38, R + math.sin(a) * 0.38), st, rot=(0, PI / 2, 0), seg=5))
    m.add(cy('core', 0.17, Wd, (0, 0, R), wb, rot=(0, PI / 2, 0), seg=10, smooth=False))
    o = cy('wound', 0.36, Wd - 0.06, (0, 0, R), cb, rot=(0, PI / 2, 0), seg=12, smooth=False); m.add(o)
    for i in range(4): m.add(cy('ridge', 0.365, 0.03, (-0.22 + i * 0.15, 0, R), cd, rot=(0, PI / 2, 0), seg=12, cap=False, smooth=False))
    m.add(tube('tail', [(0.1, -0.36, R + 0.12), (0.05, -0.6, 0.4), (0.0, -0.85, 0.1), (-0.15, -1.0, 0.03)], [0.03] * 4, cb, seg=6))
    return m

@reg
def b_Cinder_Blocks():
    m = new('Cinder_Blocks', col=[(0, 0, 0.55)], tags=['deco', 'junk'], kind='blocks')
    g1 = M('concrete', '#9a9892'); g2 = M('concrete', '#8a8882'); g3 = M('concrete', '#a8a69f'); dk = M('dark', '#3a3835')
    def blk(n, loc, c, rz=0.0, up=False):
        L, D, H = 0.42, 0.2, 0.2
        m.add(bx(n, (L, D, H), loc, c, rot=(0, 0, rz), bevel=0.012))
        if not up:
            for s_ in (-1, 1):
                ox, oy = s_ * 0.1, 0.0
                cz, sz = math.cos(rz), math.sin(rz)
                m.add(bx(n + 'h', (0.12, 0.1, 0.015), (loc[0] + ox * cz - oy * sz, loc[1] + ox * sz + oy * cz, loc[2] + H / 2 + 0.001), dk, rot=(0, 0, rz), bevel=0))
    for i in range(3): blk('b0%d' % i, (-0.44 + i * 0.44, 0.0, 0.1), [g1, g2, g3][i % 3], 0.02 * (i - 1))
    for i in range(2): blk('b1%d' % i, (-0.22 + i * 0.44, 0.0, 0.3), [g2, g3][i], 0.03 * (1 - i))
    blk('b2', (0.0, 0.0, 0.5), g1, 0.05)
    blk('l1', (0.55, -0.45, 0.1), g3, 0.5); blk('l2', (-0.7, -0.4, 0.1), g2, -0.3)
    m.add(bx('l3', (0.2, 0.2, 0.42), (-0.45, -0.75, 0.21), g1, rot=(0, 0, 0.7), bevel=0.012)); m.add(bx('l3h', (0.1, 0.12, 0.015), (-0.45, -0.75, 0.427), dk, rot=(0, 0, 0.7), bevel=0)) if False else None
    return m

@reg
def b_Scrap_Metal_Pile():
    m = new('Scrap_Metal_Pile', col=[(0, 0, 0.7)], tags=['deco', 'junk'], kind='scrap')
    rs = M('rust', '#9b5a36'); rd = M('rust', '#6e3d26'); st = M('steel', '#7f878e'); sd = M('steel', '#555c62'); bl = M('paint', '#3f6f9e'); ye = M('paint', '#d9b44a')
    m.add(blob('heap', 0.75, (0, 0, 0.2), rd, subdiv=1, noise=0.25, seed=3, scale=(1.2, 1.0, 0.45)))
    m.add(corrugated('sheet1', 1.5, 1.1, 0.03, 5, (-0.1, 0.1, 0.5), rs, rot=(0.0, 0.35, 0.5)))
    m.add(corrugated('sheet2', 1.2, 1.0, 0.03, 4, (0.35, -0.2, 0.42), st, rot=(0.2, -0.3, -0.6)))
    m.add(corrugated('sheet3', 1.0, 0.9, 0.03, 4, (-0.55, -0.35, 0.3), rs, rot=(-0.2, 0.25, 1.4)))
    m.add(bx('panel', (0.8, 0.04, 0.5), (0.1, 0.45, 0.45), bl, rot=(0.7, 0.2, 0.4), bevel=0.012)); m.add(bx('panelstripe', (0.7, 0.045, 0.06), (0.1, 0.45, 0.45), ye, rot=(0.7, 0.2, 0.4), bevel=0))
    for i, (p0, p1) in enumerate([((-0.6, 0.2, 0.2), (0.7, -0.5, 0.75)), ((0.3, 0.5, 0.15), (-0.5, -0.6, 0.55)), ((0.5, 0.3, 0.2), (0.9, 0.9, 0.3))]):
        m.add(pole('pipe%d' % i, p0, p1, 0.06, [st, sd, rs][i], seg=7))
    for i, (x, y) in enumerate([(0.0, 0.1), (-0.3, -0.1), (0.25, 0.25)]): m.add(tube('rebar%d' % i, [(x, y, 0.4), (x + 0.1, y - 0.1, 0.8), (x + 0.35, y - 0.15, 1.05)], [0.017] * 3, sd, seg=4))
    m.add(torus('ring', 0.22, 0.04, (0.55, -0.5, 0.18), rs, rot=(0.3, 0.2, 0), seg=10, ring=4))
    m.add(cy('gear', 0.18, 0.05, (-0.7, 0.5, 0.12), sd, seg=9, smooth=False))
    return m

@reg
def b_Planks_Pile():
    m = new('Planks_Pile', col=[(-0.55, 0, 0.45), (0.55, 0, 0.45)], tags=['deco', 'junk'], kind='planks')
    cols = [M('plank', '#a98558'), M('plank', '#b8935f'), M('plank', '#8f6f48'), M('plank', '#9c9486'), M('plank', '#c4a874')]; rnd = random.Random(5); nail = M('iron', '#3b3f44')
    k = 0
    for layer in range(4):
        z = 0.03 + layer * 0.065
        for i in range(3 if layer % 2 == 0 else 2):
            L = 2.0 - 0.25 * ((i + layer) % 3)
            if layer % 2 == 0: loc = (rnd.uniform(-0.1, 0.1), -0.25 + i * 0.26 + rnd.uniform(-0.03, 0.03), z); rz = rnd.uniform(-0.05, 0.05)
            else: loc = (-0.5 + i * 1.0 + rnd.uniform(-0.05, 0.05), rnd.uniform(-0.05, 0.05), z); rz = PI / 2 + rnd.uniform(-0.06, 0.06); L = 0.85
            m.add(bx('plank%d' % k, (L, 0.22, 0.05), loc, cols[k % 5], rot=(0, 0, rz), bevel=0.006)); k += 1
    m.add(bx('lean1', (1.8, 0.2, 0.045), (0.0, 0.55, 0.45), cols[2], rot=(-0.95, 0.0, 0.03), bevel=0)); m.add(bx('lean2', (1.6, 0.18, 0.045), (0.3, 0.62, 0.4), cols[4], rot=(-1.0, 0.0, -0.05), bevel=0))
    for i, x in enumerate((-0.5, 0.2, 0.7)): m.add(cy('nail', 0.012, 0.1, (x, -0.2 + 0.1 * i, 0.31), nail, rot=(0.5, 0.2, 0), seg=4))
    return m

@reg
def b_Pallet_Stack():
    m = new('Pallet_Stack', col=[(0, 0, 0.62)], tags=['deco', 'junk'], kind='pallets')
    wa = M('plank', '#a98558'); wb = M('plank', '#b8935f'); wc = M('plank', '#8f6f48'); wd = M('wood', '#6f5233')
    def pallet(i, loc, rz=0.0, rx=0.0):
        cz, sz = math.cos(rz), math.sin(rz)
        def P(x, y, z): return (loc[0] + x * cz - y * sz, loc[1] + x * sz + y * cz, loc[2] + z)
        for k in range(3): m.add(bx('str%d_%d' % (i, k), (0.1, 1.2, 0.1), P(-0.45 + k * 0.45, 0, 0.055), wd, rot=(rx, 0, rz), bevel=0))
        for k in range(5): m.add(bx('top%d_%d' % (i, k), (1.0, 0.14, 0.025), P(0, -0.54 + k * 0.27, 0.12), [wa, wb, wc][(k + i) % 3], rot=(rx, 0, rz), bevel=0))
        for k in range(3): m.add(bx('bot%d_%d' % (i, k), (1.0, 0.12, 0.022), P(0, -0.52 + k * 0.52, 0.011), [wb, wc, wa][(k + i) % 3], rot=(rx, 0, rz), bevel=0))
    pallet(0, (0, 0, 0.0), 0.0); pallet(1, (0.03, 0.02, 0.145), 0.06); pallet(2, (-0.04, -0.02, 0.29), -0.05)
    pallet(3, (0.95, -0.35, 0.0), 0.4, 0.0)
    m.add(bx('lean', (1.0, 0.12, 0.06), (-0.65, 0.5, 0.5), wa, rot=(0.0, -1.1, 0.0), bevel=0)) if False else None
    return m

@reg
def b_Skeleton_Remains():
    m = new('Skeleton_Remains', tags=['deco', 'junk'], kind='bones')
    bn = M('bone', '#d9cfb4'); bd = M('bone', '#b9ae92'); dk = M('dark', '#2a241c'); st = M('stain', '#4f4331'); cl = M('cloth', '#6b6050'); sh = M('leather', '#4a3322')
    m.add(blob('stain', 0.6, (0, 0.05, 0.008), st, subdiv=1, noise=0.35, seed=2, scale=(0.8, 1.5, 0.03)))
    m.add(blob('skull', 0.12, (0, 0.82, 0.12), bn, subdiv=1, noise=0.04, seed=1, scale=(0.9, 1.0, 0.95), smooth=True, rot=(0, 0, 0.2)))
    m.add(bx('jaw', (0.1, 0.1, 0.04), (0.02, 0.71, 0.05), bd, bevel=0.01, rot=(0, 0, 0.2)))
    for s_ in (-1, 1): m.add(blob('eye', 0.03, (s_ * 0.05 + 0.02, 0.73, 0.15), dk, subdiv=1, noise=0, seed=1, scale=(1, 0.5, 1), smooth=True))
    m.add(blob('nose', 0.015, (0.03, 0.725, 0.11), dk, subdiv=1, noise=0, seed=1))
    for i in range(7): m.add(cy('vert%d' % i, 0.03, 0.05, (0.0, 0.62 - i * 0.075, 0.04), bn, seg=5))
    for i in range(5):
        y = 0.52 - i * 0.075; w = 0.19 - 0.015 * abs(i - 1.5)
        for s_ in (-1, 1): m.add(tube('rib', [(s_ * 0.02, y, 0.05), (s_ * w * 0.7, y, 0.14), (s_ * w, y, 0.05), (s_ * w * 0.95, y, 0.015)], [0.014, 0.013, 0.012, 0.01], bn, seg=4, cap=True))
    m.add(bx('pelvis', (0.26, 0.12, 0.05), (0.0, 0.05, 0.035), bn, bevel=0.015));
    for s_ in (-1, 1): m.add(blob('hipwing', 0.09, (s_ * 0.13, 0.08, 0.05), bd, subdiv=0, noise=0.1, seed=3, scale=(0.8, 0.7, 0.5)))
    def bone(n, p0, p1, r=0.018, c=bn):
        m.add(pole(n, p0, p1, r, c, seg=5)); dn = (Vector(p1) - Vector(p0)).normalized() * r * 1.3
        m.add(pole(n + 'k0', Vector(p0) - dn, Vector(p0) + dn, r * 1.7, c, seg=5)); m.add(pole(n + 'k1', Vector(p1) - dn, Vector(p1) + dn, r * 1.7, c, seg=5))
    bone('femurL', (0.1, 0.0, 0.03), (0.24, -0.4, 0.03), 0.022); bone('shinL', (0.24, -0.4, 0.03), (0.2, -0.8, 0.025), 0.018)
    bone('femurR', (-0.1, 0.0, 0.03), (-0.36, -0.33, 0.03), 0.022); bone('shinR', (-0.36, -0.33, 0.03), (-0.62, -0.62, 0.025), 0.018)
    bone('humL', (0.2, 0.5, 0.04), (0.4, 0.2, 0.03), 0.017); bone('ulnaL', (0.4, 0.2, 0.03), (0.38, -0.08, 0.025), 0.013)
    bone('humR', (-0.2, 0.52, 0.04), (-0.46, 0.62, 0.03), 0.017); bone('ulnaR', (-0.46, 0.62, 0.03), (-0.72, 0.5, 0.025), 0.013)
    for i, (x, y) in enumerate([(0.36, -0.14), (0.4, -0.12), (-0.8, 0.46), (-0.78, 0.42), (0.18, -0.86)]): m.add(cy('smallbone%d' % i, 0.015, 0.07, (x, y, 0.02), bd, rot=(0, PI / 2, i), seg=5))
    m.add(pillow('rag', (0.5, 0.35, 0.025), (0.06, 0.3, 0.015), cl, k=0.4, segs=1, rot=(0, 0, 0.4), seed=1, jit=0.01)); m.add(pillow('boot', (0.12, 0.28, 0.1), (0.21, -0.93, 0.05), sh, k=0.4, segs=1, rot=(0, 0, 0.2)))
    return m

# ==== DRIVER ====

def main():
    only = [s for s in os.environ.get('ONLY', '').split(',') if s]
    out = os.environ.get('OUT') or OUT_DEFAULT
    new_scene(); _MC.clear()
    models = []
    for f in BUILDERS:
        nm = f.__name__[2:]
        if only and nm not in only: continue
        try:
            m = f()
        except Exception as e:
            import traceback; traceback.print_exc(); print('FAILED', nm); continue
        consolidate(m); check_ground(m); models.append(m)
        if os.environ.get('DEBUG'):
            print('  [%s] ' % nm + ', '.join('%s:%d' % (o.name.split('__')[-1], len(o.data.polygons)) for o in sorted(m.meshes(), key=lambda o: -len(o.data.polygons))[:8]))
    man = export_models(models, out, rays=int(os.environ.get('RAYS', 12)))
    jp = os.path.splitext(out)[0] + '.json'
    for k, v in man.items(): v.setdefault('h', v['size'][2])
    json.dump({'models': man}, open(jp, 'w'), indent=1)
    tp = sum(v['polys'] for v in man.values())
    print('MODELS', len(man), 'POLYS', tp)
    for k, v in man.items():
        if v['polys'] > 1600 or v['polys'] < 60: print('  note: %s polys=%d' % (k, v['polys']))

if __name__ == '__main__':
    main()
