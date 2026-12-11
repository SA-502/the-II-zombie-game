"""
Gravewave 3D - BUILDINGS & STRUCTURES (build_buildings.py)
Re-runnable:   /home/claude/bpyenv/bin/python build_buildings.py
Env:  ONLY=Najdi_House_A,Villa_A   build just those;   OUT=/tmp/x.glb   output path (default = game models folder)
All parts are built in a *wall-local frame* (u = along the wall, y=0 outer face, outward = -Y, z up) and then placed.
"""
import sys, os, math, random
sys.path.insert(0, '/home/claude/the-ii-zombie-game/tools/blender3d/v2')
from gw_kit import *
import bpy, bmesh
from mathutils import Vector, Matrix, Euler

OUT = os.environ.get('OUT', '/home/claude/the-ii-zombie-game/3d/models/buildings.glb')
ONLY = [s for s in os.environ.get('ONLY', '').split(',') if s]
PI = math.pi
REG = []; MODELS = []; CUR = None
def model(fn):
    REG.append((fn.__name__, fn)); return fn

# ------------------------------------------------------------------ materials (unique name per role+colour)
_MC = {}
def M(role, hexc, rough=0.9, metal=0.0, emit=None, estr=3.0):
    key = (role, hexc, rough, metal, emit)
    if key in _MC: return _MC[key]
    clash = any(k[0] == role for k in _MC)
    _MC[key] = mat(role if not clash else f'{role}_{hexc[1:]}', hexc, rough=rough, metal=metal, emit=emit, estr=estr)
    return _MC[key]
def GW(): return M('glow_window', '#ffd27a', emit='#ffcf70', estr=1.5)
def GL(): return M('glow_lamp', '#ffe3a0', emit='#ffd27a', estr=2.5)

# ------------------------------------------------------------------ primitives wrappers (return objects, NOT yet added)
_k = [0]
def _n(p): _k[0] += 1; return f'{p}{_k[0]}'
def bx(size, loc, m, rot=(0, 0, 0), bevel=0.0, taper=None, smooth=False, segs=1):
    return box(_n('b'), size, loc, m, rot, bevel, taper, smooth, segs)
def cy(r, h, loc, m, r2=None, seg=10, rot=(0, 0, 0), cap=True, smooth=True, bevel=0.0):
    return cyl(_n('c'), r, h, loc, m, r2=r2, seg=seg, rot=rot, cap=cap, bevel=bevel, smooth=smooth)
def sp(r, loc, m, seg=10, scale=(1, 1, 1), smooth=True, rot=(0, 0, 0)):
    return sphere(_n('s'), r, loc, m, seg, scale, smooth, rot)
def bl(r, loc, m, subdiv=1, noise=0.2, seed=0, scale=(1, 1, 1), smooth=False, rot=(0, 0, 0), flat_bottom=0.0):
    return blob(_n('o'), r, loc, m, subdiv, noise, seed, scale, smooth, rot, flat_bottom)
def pr(pts, h, loc, m, rot=(0, 0, 0), bevel=0.0, smooth=False):
    return prism(_n('p'), pts, h, loc, m, rot, bevel, smooth)
def lt(prof, loc, m, seg=12, smooth=True, rot=(0, 0, 0), closed=True):
    return lathe(_n('l'), prof, loc, m, seg, smooth, rot, closed)
def tb(pts, radii, m, seg=6, smooth=True, cap=True):
    return tube(_n('t'), pts, radii, m, seg, smooth, cap)
def fp(pts, depth, y0, m, x=0.0, z=0.0):
    """Polygon in the XZ plane [(x,z)...] extruded toward -Y by `depth`, starting at y=y0 (front-facing profile: arches, gables, merlons)."""
    return pr(pts, depth, (x, y0, z), m, rot=(PI / 2, 0, 0))
def beam(p0, p1, w, d, m, bevel=0.0):
    a, b = Vector(p0), Vector(p1); v = b - a
    ob = box(_n('m'), (v.length, w, d), (a + b) / 2, m, (0, 0, 0), bevel)
    ob.rotation_euler = Vector((1, 0, 0)).rotation_difference(v.normalized()).to_euler()
    return ob
def rod(p0, p1, r, m, seg=6):
    """round pole/pipe between two points"""
    a, b = Vector(p0), Vector(p1); v = b - a
    ob = cyl(_n('r'), r, v.length, (a + b) / 2, m, seg=seg)
    ob.rotation_euler = Vector((0, 0, 1)).rotation_difference(v.normalized()).to_euler()
    return ob

def fl(*a):
    out = []
    for x in a:
        if x is None: continue
        if isinstance(x, (list, tuple)): out += fl(*x)
        else: out.append(x)
    return out
def at(objs, loc=(0, 0, 0), rz=0.0, rot=None, mtx=None):
    objs = fl(objs)
    T = mtx if mtx is not None else Matrix.Translation(loc) @ (Matrix.Rotation(rz, 4, 'Z') if rot is None else Euler(rot).to_matrix().to_4x4())
    for o in objs: o.matrix_basis = T @ o.matrix_basis
    return objs
def begin(name, collider=None, tags=None, **meta):
    global CUR
    CUR = Model('Prop_' + name, collider, tags or ['building'], **meta); MODELS.append(CUR); return CUR
def put(objs, loc=(0, 0, 0), rz=0.0, rot=None, mtx=None):
    objs = at(objs, loc, rz, rot, mtx)
    if objs: CUR.add(*objs)
    return objs
def add(*objs):
    objs = fl(objs)
    if objs: CUR.add(*objs)
    return objs
def joined(objs, name):
    objs = fl(objs); return join(objs, name) if objs else None

def perim_coll(W, D, r, cx=0.0, cy_=0.0, inset=0.7):
    nx = max(2, math.ceil((W - 2 * r * inset) / (1.8 * r)) + 1); ny = max(2, math.ceil((D - 2 * r * inset) / (1.8 * r)) + 1)
    xs = [-W / 2 + r * inset + i * (W - 2 * r * inset) / (nx - 1) for i in range(nx)]
    ys = [-D / 2 + r * inset + j * (D - 2 * r * inset) / (ny - 1) for j in range(ny)]
    return [(round(cx + x, 3), round(cy_ + y, 3), r) for i, x in enumerate(xs) for j, y in enumerate(ys) if i in (0, nx - 1) or j in (0, ny - 1)]
def line_coll(x0, y0, x1, y1, r, step=None):
    L = math.hypot(x1 - x0, y1 - y0); n = max(1, math.ceil(L / (step or 1.6 * r)))
    return [(round(x0 + (x1 - x0) * i / n, 3), round(y0 + (y1 - y0) * i / n, 3), r) for i in range(n + 1)]

# ------------------------------------------------------------------ wall-local frame helpers
def side_xf(side, W, D, off=0.0):
    return {'f': ((0, -D / 2 - off, 0), 0.0), 'b': ((0, D / 2 + off, 0), PI), 'l': ((-W / 2 - off, 0, 0), -PI / 2), 'r': ((W / 2 + off, 0, 0), PI / 2)}[side]
def onside(objs, side, W, D, u=0.0, z=0.0, off=0.0, c=(0.0, 0.0)):
    loc, rz = side_xf(side, W, D, off); cs, sn = math.cos(rz), math.sin(rz)
    return put(objs, (loc[0] + u * cs + c[0], loc[1] + u * sn + c[1], z), rz)

def arch_pts(cx, w, zb, zs, n=8, rise=None):
    r = w / 2; rise = r if rise is None else rise
    return [(cx - r, zb)] + [(cx + r * math.cos(PI - PI * i / n), zs + rise * math.sin(PI - PI * i / n)) for i in range(n + 1)] + [(cx + r, zb)]
def arch_ring(cx, w, f, zb, zs, n=8, rise=None):
    ro = w / 2 + f; ri = w / 2; rise = ri if rise is None else rise
    outer = [(cx - ro, zb)] + [(cx + ro * math.cos(PI - PI * i / n), zs + (rise + f) * math.sin(PI - PI * i / n)) for i in range(n + 1)] + [(cx + ro, zb)]
    inner = [(cx + ri, zb)] + [(cx + ri * math.cos(PI * i / n), zs + rise * math.sin(PI * i / n)) for i in range(n + 1)] + [(cx - ri, zb)]
    return outer + inner

def wall_asm(L, H, t, wm, feats=(), z0=0.0, bevel=0.0):
    """Wall with REAL openings. local frame: x in [-L/2,L/2], outer face y=0, body y in [0,t], z in [z0,H].
    feats: dicts(u, w, h, zb, asm) -> opening cut; asm = objs built with origin at opening bottom-centre on the outer face."""
    out = []; x = -L / 2
    def piece(xa, xb, za, zb_):
        if xb - xa < 0.02 or zb_ - za < 0.02: return
        out.append(bx((xb - xa, t, zb_ - za), ((xa + xb) / 2, t / 2, (za + zb_) / 2), wm, bevel=bevel))
    for f in sorted([f for f in feats if f.get('cut', True)], key=lambda f: f['u']):
        l, r = f['u'] - f['w'] / 2, f['u'] + f['w'] / 2
        piece(x, l, z0, H); piece(l, r, z0, f['zb']); piece(l, r, f['zb'] + f['h'], H); x = r
    piece(x, L / 2, z0, H)
    for f in feats:
        if f.get('asm'): out += at(f['asm'], (f['u'], 0, f['zb']))
    return out

def shell(W, D, H, t, wm, feats, c=(0.0, 0.0), z0=0.0, bevel=0.0):
    """four walls (f,b,l,r) with feats dict side->list. Side walls fit between front/back."""
    for s in 'fblr':
        L = W if s in 'fb' else D - 2 * t
        objs = wall_asm(L, H, t, wm, feats.get(s, []), bevel=bevel)
        loc, rz = side_xf(s, W, D); put(objs, (loc[0] + c[0], loc[1] + c[1], z0), rz)

def band(W, D, z, h, over, m, c=(0.0, 0.0), t=0.2, bevel=0.0):
    """rectangular ring (plinth / cornice / parapet): outer size W x D (+over each side), thickness t"""
    ww, dd = W + 2 * over, D + 2 * over; o = []
    o.append(bx((ww, t, h), (c[0], c[1] - dd / 2 + t / 2, z + h / 2), m, bevel=bevel)); o.append(bx((ww, t, h), (c[0], c[1] + dd / 2 - t / 2, z + h / 2), m, bevel=bevel))
    o.append(bx((t, dd - 2 * t, h), (c[0] - ww / 2 + t / 2, c[1], z + h / 2), m, bevel=bevel)); o.append(bx((t, dd - 2 * t, h), (c[0] + ww / 2 - t / 2, c[1], z + h / 2), m, bevel=bevel))
    return add(o)

# ------------------------------------------------------------------ windows / doors (assemblies; origin = opening bottom centre on the outer face, outward -Y)
def win(w, h, fm, gm, sm=None, shut=None, shm=None, bars=None, mull=False, f=0.07, recess=0.12, boards=False, lit=False, bm=None, cracked=False):
    o = [bx((w, 0.05, h), (0, recess, h / 2), GW() if lit else gm)]
    o += [bx((f, 0.08, h + 2 * f), (-(w / 2 + f / 2), -0.03, h / 2), fm), bx((f, 0.08, h + 2 * f), ((w / 2 + f / 2), -0.03, h / 2), fm), bx((w + 2 * f, 0.08, f), (0, -0.03, h + f / 2), fm)]
    if sm: o.append(bx((w + 2 * f + 0.14, 0.17, 0.06), (0, -0.07, -0.02), sm))
    if mull: o.append(bx((0.04, 0.05, h), (0, recess - 0.03, h / 2), fm))
    if bars:
        n = max(2, int(w / 0.13));
        for i in range(n): o.append(cy(0.011, h, (-w / 2 + (i + 0.5) * w / n, -0.025, h / 2), bars, seg=4))
        o.append(bx((w, 0.025, 0.03), (0, -0.025, h * 0.5), bars))
    if boards:
        for zc, ang in ((0.2, -0.07), (0.5, 0.05), (0.8, -0.04)):
            o.append(bx((w + 0.34, 0.05, h * 0.19), (0, -0.05, zc * h), bm or fm, rot=(0, ang, 0)))
    if shut:
        shm = shm or fm; lw = w / 2 + 0.02
        if shut == 'closed':
            for sx in (-1, 1):
                o.append(bx((lw, 0.05, h + 0.02), (sx * lw / 2, -0.075, h / 2), shm))
        else:
            a = 0.55
            for sx in (-1, 1):
                hx = sx * (w / 2 + f); cx_ = hx + sx * math.cos(a) * lw / 2; cy_ = -math.sin(a) * lw / 2 - 0.05
                o.append(bx((lw, 0.05, h), (cx_, cy_, h / 2), shm, rot=(0, 0, -sx * a)))
    return o

def door(w=1.0, h=2.0, wood=None, frame=None, kind='plank', trim=None, knob=None, step=None, lit_pane=False):
    wood = wood or M('wood_d', '#6f5233'); frame = frame or wood; o = []
    if kind == 'plank':
        n = 4
        for i in range(n): o.append(bx((w / n - 0.012, 0.07, h - 0.02), (-w / 2 + (i + 0.5) * w / n, 0.12, (h - 0.02) / 2), wood))
        for zc in (0.3, h - 0.3): o.append(bx((w, 0.05, 0.12), (0, 0.075, zc), trim or frame))
    elif kind == 'panel':
        o.append(bx((w, 0.06, h - 0.02), (0, 0.12, (h - 0.02) / 2), wood))
        for zc, hh in ((h * 0.27, h * 0.36), (h * 0.73, h * 0.36)):
            for sx in (-1, 1): o.append(bx((w * 0.38, 0.035, hh), (sx * w * 0.22, 0.085, zc), trim or frame))
    elif kind == 'arch':
        zs = h - w / 2
        o.append(fp(arch_pts(0, w, 0, zs, 8), 0.07, 0.17, wood))
        for sx in (-1, 0, 1): o.append(bx((0.03, 0.03, zs), (sx * w * 0.3, 0.1, zs / 2), trim or frame))
        for zc in (0.45, 1.2): o.append(bx((w, 0.04, 0.1), (0, 0.095, zc), trim or frame))
    if kind != 'arch':
        o += [bx((0.09, 0.1, h + 0.09), (-(w / 2 + 0.045), -0.03, (h + 0.09) / 2), frame), bx((0.09, 0.1, h + 0.09), ((w / 2 + 0.045), -0.03, (h + 0.09) / 2), frame),
              bx((w + 0.18, 0.1, 0.09), (0, -0.03, h + 0.045), frame)]
    else:
        o.append(fp(arch_ring(0, w, 0.1, 0, h - w / 2, 8), 0.1, 0.02, frame))
    if knob is not False: o.append(sp(0.035, (w * 0.36, -0.01, h * 0.48), knob or M('brass', '#b08a3c', metal=0.4), seg=6))
    if step: o.append(bx((w + 0.5, 0.55, 0.14), (0, -0.3, 0.07), step, bevel=0.02))
    return o

def steps(w, n, rise, run, m, y0=0.0, bevel=0.015):
    """n steps ascending toward +Y (toward the wall): local, origin = centre of the bottom step's front edge... front edge at y=y0, going back"""
    return [bx((w, run * (n - i), rise), (0, y0 - run * (n - i) / 2 + run * n * 0.0 - run * 0.0, rise * (i + 0.5)), m, bevel=bevel) for i in range(n)]

# ------------------------------------------------------------------ roofs
def gable(w, d, h, ox, oy, m, m2=None, rows=7, thick=0.12, ridge=True, rm=None, ribs=0.0, trim=None):
    """gable roof (ridge along Y). eaves at z=0 on x=+-(w/2+ox); ridge at z=h. Local, centred on origin."""
    a = w / 2 + ox; phi = math.atan2(h, a); Ls = math.hypot(a, h); dd = d + 2 * oy; out = []
    for s in (1, -1):
        pan = [bx((Ls, dd, thick), (Ls / 2, 0, -thick / 2), m)]
        if ribs:
            n = int(dd / ribs)
            for i in range(n): pan.append(bx((Ls, 0.05, 0.05), (Ls / 2, -dd / 2 + (i + 0.5) * dd / n, 0.025), m2 or m))
        else:
            for i in range(rows):
                pan.append(bx((Ls / rows * 0.86, dd + 0.01, 0.07), ((i + 0.6) * Ls / rows, 0, 0.03), m if i % 2 == 0 else (m2 or m)))
        if trim: pan.append(bx((0.09, dd + 0.08, 0.1), (Ls - 0.02, 0, -0.04), trim))
        mt = Matrix.Translation((0, 0, h)) @ (Matrix.Rotation(PI, 4, 'Z') if s < 0 else Matrix.Identity(4)) @ Matrix.Rotation(phi, 4, 'Y')
        out += at(pan, mtx=mt)
    if ridge: out.append(cy(0.12, dd + 0.06, (0, 0, h + 0.02), rm or m2 or m, seg=6, rot=(PI / 2, 0, 0)))
    return out

def gable_end(w, h, t, m, z0=0.0, y=0.0):
    """triangular gable wall filling the roof end; ridge height h above z0"""
    return fp([(-w / 2, 0), (w / 2, 0), (0, h)], t, y, m, z=z0)

def flat_roof(W, D, z, m, parapet=0.6, pt=0.22, pm=None, cap=None, c=(0.0, 0.0), slab=0.22):
    add(bx((W - 0.02, D - 0.02, slab), (c[0], c[1], z + slab / 2), m))
    if parapet > 0:
        band(W, D, z + slab, parapet, 0, pm or m, c, t=pt)
        if cap: band(W, D, z + slab + parapet, 0.07, 0.04, cap, c, t=pt + 0.08, bevel=0.015)

# ------------------------------------------------------------------ roof / wall decor
def ac_unit(m_body=None, m_dark=None):
    mb = m_body or M('acwhite', '#dedcd4'); md = m_dark or M('acdark', '#3c4146')
    return [bx((0.85, 0.32, 0.55), (0, -0.16, 0.0), mb, bevel=0.03, segs=1), bx((0.7, 0.03, 0.1), (0, -0.33, 0.1), md), bx((0.7, 0.03, 0.04), (0, -0.33, -0.05), md),
            bx((0.7, 0.03, 0.04), (0, -0.33, -0.12), md), bx((0.1, 0.1, 0.08), (0.33, -0.05, -0.31), md)]
def ac_outdoor():
    mb = M('acwhite', '#dedcd4'); md = M('acdark', '#3c4146')
    return [bx((0.8, 0.38, 0.62), (0, 0, 0.31), mb, bevel=0.03), cy(0.22, 0.04, (-0.05, -0.2, 0.33), md, seg=10, rot=(PI / 2, 0, 0)), bx((0.1, 0.03, 0.5), (0.3, -0.2, 0.31), md)]
def water_tank(r=0.6, h=1.1, body=None, leg=None, stand=0.5):
    body = body or M('tank', '#2e3033'); leg = leg or M('steel_d', '#555c62', metal=0.3); o = []
    for sx in (-1, 1):
        for sy in (-1, 1): o.append(bx((0.07, 0.07, stand), (sx * r * 0.6, sy * r * 0.6, stand / 2), leg))
    o.append(bx((r * 2.0, r * 2.0, 0.06), (0, 0, stand + 0.02), leg))
    o.append(lt([(r * 0.95, stand + 0.05), (r, stand + 0.12), (r, stand + h - 0.1), (r * 0.9, stand + h), (r * 0.45, stand + h + 0.04), (r * 0.4, stand + h + 0.12), (0.01, stand + h + 0.12)], (0, 0, 0), body, seg=14))
    return o
def dish(m_dish=None, m_arm=None, r=0.38):
    md = m_dish or M('dish', '#d8d6cf'); ma = m_arm or M('steel_d', '#555c62', metal=0.3)
    o = [lt([(0.0, 0.0), (r * 0.45, 0.04), (r * 0.8, 0.12), (r, 0.22), (r * 0.96, 0.24), (r * 0.75, 0.15), (r * 0.4, 0.07), (0.0, 0.04)], (0, 0, 0), md, seg=12, closed=False)]
    o[0].rotation_euler = (-0.9, 0, 0); o[0].location = (0, 0, 0.75)
    o.append(cy(0.035, 0.75, (0, 0.08, 0.37), ma, seg=6)); o.append(rod((0, 0.08, 0.7), (0, -0.28, 0.9), 0.012, ma, 4)); o.append(sp(0.035, (0, -0.28, 0.9), ma, seg=6))
    return o
def antenna(h=1.8, m=None):
    m = m or M('steel_d', '#555c62', metal=0.3)
    return [cy(0.025, h, (0, 0, h / 2), m, r2=0.012, seg=6), cy(0.05, 0.08, (0, 0, 0.04), m, seg=6)] + [bx((0.5 - 0.12 * i, 0.012, 0.012), (0, 0, h * (0.55 + 0.14 * i)), m) for i in range(3)]
def chimney(w, h, m, m2=None, cap=None, loc=(0, 0, 0)):
    cap = cap or M('stone_d', '#62666a'); fl_ = M('soot', '#26231f')
    return at([bx((w, w, h), (0, 0, h / 2), m, bevel=0.02, taper=(0.9, 0.9)), bx((w * 1.28, w * 1.28, 0.1), (0, 0, h + 0.05), cap, bevel=0.02), bx((w * 0.6, w * 0.6, 0.04), (0, 0, h + 0.1), fl_),
               bx((w * 1.12, w * 1.12, 0.12), (0, 0, h * 0.62), m2 or m, bevel=0.02)], loc)
def merlon(s=1.0, depth=0.34, m=None):
    """stepped triangular crenellation (Najdi), faces -Y, base centre at origin"""
    p = [(-.17, 0), (.17, 0), (.17, .15), (.09, .15), (.09, .3), (-.09, .3), (-.09, .15), (-.17, .15)]
    return fp([(x * s, z * s) for x, z in p], depth * s, depth * s / 2, m)
def vent_tri(m):
    return [fp([(-.09, 0), (.09, 0), (0, .2)], 0.05, 0.08, m)]
def crack(p0, p1, m=None, w=0.025, wob=0.05, seed=1):
    """thin dark crack polyline on a wall (local frame, y=-0.012)"""
    m = m or M('crack', '#2a2723'); rnd = random.Random(seed); pts = [Vector(p0), Vector(p1)]; o = []
    segs = 4; chain = [pts[0].lerp(pts[1], i / segs) + Vector(((rnd.random() - 0.5) * wob if 0 < i < segs else 0, 0, (rnd.random() - 0.5) * wob * 0.5 if 0 < i < segs else 0)) for i in range(segs + 1)]
    for a, b in zip(chain[:-1], chain[1:]): o.append(beam((a.x, -0.012, a.z), (b.x, -0.012, b.z), 0.015, w, m))
    return o
def rpoly(w, h, seed, n=7, jit=0.28):
    rnd = random.Random(seed)
    return [(math.cos(2 * PI * k / n) * w / 2 * (1 - jit * rnd.random()), math.sin(2 * PI * k / n) * h / 2 * (1 - jit * rnd.random())) for k in range(n)]
def patch(w, h, m, m2=None, seed=0, rim=None):
    """irregular damage patch (fallen plaster exposing brick), wall-local frame, centre at origin on the surface"""
    o = [fp(rpoly(w, h, seed), 0.045, 0.0, m)]
    if m2: o.append(fp(rpoly(w * 0.62, h * 0.6, seed + 7), 0.03, -0.04, m2, x=w * 0.05, z=-h * 0.03))
    return o
def stain(w, h, m=None):
    m = m or M('stain', '#7c6c55'); return [fp([(-w / 2, 0), (w / 2, 0), (w * 0.3, -h), (-w * 0.25, -h * 0.8)], 0.012, 0.0, m)]
def vine(p0, p1, leaf=None, seed=0, n=7):
    leaf = leaf or M('leaf', '#4d7a38'); st = M('bark_d', '#3e2d20'); rnd = random.Random(seed); a, b = Vector(p0), Vector(p1)
    pts = []
    for i in range(n):
        t = i / (n - 1); p = a.lerp(b, t); p.x += math.sin(t * 7 + seed) * 0.12; p.y = a.y - 0.05; pts.append(tuple(p))
    o = [tb(pts, [0.02] * n, st, seg=4, smooth=False)]
    for i in range(1, n):
        p = pts[i]; o.append(bl(0.17 + rnd.random() * 0.1, (p[0] + (rnd.random() - 0.5) * 0.12, p[1] - 0.03, p[2]), leaf, subdiv=1, noise=0.35, seed=seed + i, scale=(1, 0.5, 1)))
    return o
def rubble(n, ax, ay, m1, m2=None, seed=0, s0=0.18, s1=0.45, c=(0.0, 0.0), zbase=0.0):
    rnd = random.Random(seed); o = []
    for i in range(n):
        s = s0 + rnd.random() * (s1 - s0); x = c[0] + (rnd.random() - 0.5) * ax; y = c[1] + (rnd.random() - 0.5) * ay
        mm = m1 if (m2 is None or rnd.random() < 0.6) else m2
        if rnd.random() < 0.55: o.append(bl(s, (x, y, zbase + s * 0.35), mm, subdiv=1, noise=0.3, seed=seed + i, scale=(1, 0.9, 0.7), smooth=False, flat_bottom=0.5))
        else: o.append(bx((s * 1.5, s * 0.8, s * 0.6), (x, y, zbase + s * 0.3), mm, rot=(rnd.random() * .5, rnd.random() * .5, rnd.random() * PI), bevel=0.02))
    return add(o)

def planks(w, h, pw, m_list, gap=0.012, d=0.05, seed=0, jitter=0.0, y=0.0, bevel=0.0):
    """vertical plank wall in local frame: spans x in [-w/2,w/2], z in [0,h], front face at y=0 going back by d"""
    rnd = random.Random(seed); n = max(1, int(round(w / pw))); o = []; ww = w / n
    for i in range(n):
        hh = h - (rnd.random() * jitter if jitter else 0)
        o.append(bx((ww - gap, d, hh), (-w / 2 + (i + 0.5) * ww, y + d / 2, hh / 2), m_list[(i + rnd.randint(0, 5)) % len(m_list)] if len(m_list) > 1 else m_list[0], bevel=bevel))
    return o

def corr_panel(w, h, m, pitch=0.26, amp=0.04, th=0.022):
    """corrugated sheet in the XZ plane, wave in Y (outer crest at y=-amp), width w along X (centred), height h along Z (from 0)."""
    n = max(1, int(round(w / pitch))); p = w / n; top = []; bot = []
    for i in range(n):
        x0 = -w / 2 + i * p
        for (fx, fy) in ((0.0, 0.0), (0.25, -amp), (0.75, -amp), (1.0, 0.0)):
            if fx == 1.0 and i < n - 1: continue
            top.append((x0 + fx * p, fy))
    bot = [(x, y + th) for x, y in top][::-1]
    pts = top + bot
    ob = pr(pts, h, (0, 0, 0), m, rot=(0, 0, 0))
    return ob   # polygon is in XY; extruded along Z (height)

def logs_wall(L, rows, r, m_list, y=0.0, z0=0.0, ends=0.2, seg=8, seed=0, along='x'):
    """horizontal logs along x (local): returns list; log ends protrude by `ends`"""
    rnd = random.Random(seed); o = []
    for i in range(rows):
        rr = r * (0.95 + rnd.random() * 0.1)
        o.append(cy(rr, L + 2 * ends * (1 if rnd.random() > 0.2 else 0.3), (0, y, z0 + r + i * r * 1.82), m_list[i % len(m_list)], seg=seg, rot=(0, PI / 2, 0), smooth=True))
    return o

def finish_model():
    pass

# ====================================================================== HOUSES
def merlons(W, D, z, m, c=(0.0, 0.0), step=1.9, t=0.22, s=1.0):
    nx = max(1, round((W - 0.4) / step)); ny = max(1, round((D - 0.4) / step))
    for i in range(nx + 1):
        x = -W / 2 + 0.2 + i * (W - 0.4) / nx
        for yy in (-D / 2 + t / 2, D / 2 - t / 2): put(merlon(s, 0.3, m), (c[0] + x, c[1] + yy, z), 0.0)
    for j in range(1, ny):
        y = -D / 2 + 0.2 + j * (D - 0.4) / ny
        for xx in (-W / 2 + t / 2, W / 2 - t / 2): put(merlon(s, 0.3, m), (c[0] + xx, c[1] + y, z), PI / 2)

def najdi_door(w, h, wood, wood2, wash, brass):
    o = door(w, h, wood2, wash, 'plank', trim=wood, knob=brass)
    o += [bx((w * 0.96, 0.03, 0.05), (0, 0.06, zc), brass) for zc in (0.6, 1.5)]
    o += [bx((w + 0.95, 0.3, 0.17), (0, -0.1, h + 0.14), wood), bx((w + 0.7, 0.26, 0.11), (0, -0.09, h + 0.3), wood2)]
    return o

def najdi_ladder(h, wood):
    o = [bx((0.07, 0.07, h), (sx * 0.28, 0, h / 2), wood) for sx in (-1, 1)]
    for i in range(int(h / 0.32)): o.append(bx((0.56, 0.05, 0.05), (0, 0, 0.3 + i * 0.32), wood))
    return o

def najdi_body(W, D, H, t, c, z0, feats, mud, mud_d, wash, cap, mer_step=1.9, corner=True):
    shell(W, D, H, t, mud, feats, c, z0, bevel=0.0)
    if corner:
        for sx in (-1, 1):
            for sy in (-1, 1): add(cy(0.24, H, (c[0] + sx * (W / 2 - 0.02), c[1] + sy * (D / 2 - 0.02), z0 + H / 2), mud, r2=0.2, seg=8))
    band(W, D, z0, 0.5, 0.1, mud_d, c, t=0.28)              # plinth
    band(W, D, z0 + H - 0.5, 0.5, 0.06, wash, c, t=0.26)    # whitewashed top band
    flat_roof(W, D, z0 + H, mud_d, parapet=0.55, pt=0.26, pm=wash, cap=cap, c=c)
    merlons(W, D, z0 + H + 0.22 + 0.55 + 0.07, wash, c, mer_step)

@model
def Najdi_House_A():
    W, D, H1, t = 8.4, 6.8, 3.3, 0.45
    m = begin('Najdi_House_A', perim_coll(W, D, 1.15), ['building'], h=6.6, kind='house')
    mud = M('mudbrick', '#c4a57a'); mud_d = M('mudbrick_d', '#a0825e'); wash = M('plaster', '#eadfc2'); wash_d = M('plaster_d', '#c9b992')
    wood = M('wood_d', '#5b4330'); wood2 = M('wood', '#7a5a3b'); glass = M('glass_dark', '#26231f'); brass = M('brass', '#b08a3c', metal=0.4)
    tw = lambda u, zb, w=0.5, h=0.75, sh='open': dict(u=u, w=w, h=h, zb=zb, asm=win(w, h, wash, glass, wash_d, shut=sh, shm=wood2, recess=0.28, f=0.08))
    low = {'f': [dict(u=1.3, w=1.0, h=2.0, zb=0, asm=najdi_door(1.0, 2.0, wood, wood2, wash, brass)), tw(-1.2, 1.4), tw(-2.9, 1.4, 0.45, 0.6, 'closed'), tw(3.4, 2.0, 0.4, 0.5, None)],
           'r': [tw(0.0, 1.5)], 'l': [tw(-1.2, 1.5, 0.45, 0.6, None), tw(1.5, 1.5)], 'b': [tw(0.0, 1.6, 0.45, 0.6, 'closed')]}
    najdi_body(W, D, H1, t, (0, 0), 0.0, low, mud, mud_d, wash, wash_d)
    # triangular vents under the top band (front + back)
    for u in range(-3, 4): onside(vent_tri(glass), 'f', W, D, u=u * 1.0 + 0.1, z=H1 - 1.1)
    # upper storey
    W2, D2, H2, c2 = 6.0, 4.6, 2.7, (0.0, 0.85)
    tl = lambda u, w=0.55, h=1.0, sh='open': dict(u=u, w=w, h=h, zb=0.95, asm=win(w, h, wash, glass, wash_d, shut=sh, shm=wood2, recess=0.28, f=0.08))
    up = {'f': [tl(-1.5), tl(1.5, sh='closed')], 'r': [tl(0.3, 0.45, 0.7, None)], 'l': [tl(-0.5), tl(1.0, 0.45, 0.6, 'closed')], 'b': [tl(0.0, 0.5, 0.8, None)]}
    najdi_body(W2, D2, H2, 0.4, c2, H1 + 0.22, up, mud, mud_d, wash, wash_d, 1.9)
    # terrace-level details: door to terrace, drains, ladder, bench
    for u in (-2.8, 0.6, 3.0): onside([cy(0.07, 0.45, (u, -0.2, 0), wood2, seg=6, rot=(PI / 2, 0, 0)), *at(stain(0.2, 0.9), (u, 0, -0.05))], 'f', W, D, z=H1 - 0.05, off=0.0)
    onside(najdi_ladder(3.5, wood2), 'f', W, D, u=3.5, z=0.0, off=0.5)
    onside([bx((3.4, 0.6, 0.12), (0, -0.3, 0.5), wash, bevel=0.03), bx((3.4, 0.5, 0.5), (0, -0.28, 0.25), mud_d, bevel=0.03)], 'f', W, D, u=-1.4, off=0.0)   # bench (mastaba)
    onside(patch(1.2, 0.9, wash_d, mud, seed=2), 'r', W, D, u=-1.5, z=2.2)
    onside(crack((-0.3, 0, 2.9), (0.3, 0, 1.2)), 'r', W, D, u=1.3)
    put(water_tank(0.55, 0.9, M('tank', '#c9c5b8'), stand=0.35), (W2 / 2 - 1.0, c2[1] + 0.8, H1 + 0.22 + H2 + 0.22))
    put(chimney(0.5, 0.7, mud_d, wash), (-W2 / 2 + 0.9, c2[1] - 0.2, H1 + H2 + 0.44))

@model
def Najdi_House_B():
    W, D, H1, t = 7.4, 8.2, 3.0, 0.45
    m = begin('Najdi_House_B', perim_coll(W, D, 1.15) + perim_coll(2.8, 2.8, 1.0, -W / 2 - 0.6, D / 2 - 0.4), ['building'], h=7.4, kind='house')
    mud = M('mudbrick', '#c4a57a'); mud_d = M('mudbrick_d', '#a0825e'); wash = M('plaster', '#eadfc2'); wash_d = M('plaster_d', '#c9b992')
    wood = M('wood_d', '#5b4330'); wood2 = M('wood', '#7a5a3b'); glass = M('glass_dark', '#26231f'); brass = M('brass', '#b08a3c', metal=0.4)
    teal = M('paint_teal', '#3b7a78')
    tw = lambda u, zb, w=0.5, h=0.75, sh='open': dict(u=u, w=w, h=h, zb=zb, asm=win(w, h, wash, glass, wash_d, shut=sh, shm=teal, recess=0.28, f=0.08))
    low = {'f': [dict(u=-1.6, w=1.0, h=2.0, zb=0, asm=najdi_door(1.0, 2.0, teal, M('wood_t', '#2f6260'), wash, brass)), tw(1.2, 1.4), tw(2.7, 1.4, 0.45, 0.6, 'closed')],
           'r': [tw(-1.5, 1.5, 0.45, 0.6, None), tw(1.8, 1.5)], 'l': [tw(1.0, 1.5)], 'b': [tw(1.0, 1.5, 0.45, 0.6, 'closed')]}
    najdi_body(W, D, H1, t, (0, 0), 0.0, low, mud, mud_d, wash, wash_d)
    for u in range(-2, 3): onside(vent_tri(glass), 'f', W, D, u=u * 1.1 + 0.1, z=H1 - 1.0)
    # corner tower (taller, off the back-left corner)
    TW = 3.0; tc = (-W / 2 + 0.2, D / 2 - 0.4); HT = 4.6
    tl = lambda u, w=0.5, h=0.9, zb=1.0, sh='open': dict(u=u, w=w, h=h, zb=zb, asm=win(w, h, wash, glass, wash_d, shut=sh, shm=teal, recess=0.28, f=0.08))
    najdi_body(TW, TW, HT, 0.42, tc, 0.0, {'f': [tl(0.0, 0.45, 0.7, 1.8, None), tl(0.0, 0.5, 0.9, 3.0)], 'l': [tl(0.0, 0.5, 0.8, 1.6, 'closed'), tl(0.0, 0.5, 0.9, 3.0)], 'b': [tl(0.0, 0.45, 0.7, 2.0, None)], 'r': [tl(0.0, 0.45, 0.7, 3.0, None)]},
               mud, mud_d, wash, wash_d, 1.9)
    # upper storey over the main body (front part)
    W2, D2, H2, c2 = 4.2, 3.6, 2.5, (1.2, -1.3)
    up = {'f': [tl(-0.8, 0.5, 1.0, 0.9), tl(0.9, 0.5, 1.0, 0.9, sh='closed')], 'r': [tl(0.0, 0.45, 0.8, 1.0, None)], 'l': [tl(0.0, 0.45, 0.8, 1.0)], 'b': [tl(0.0, 0.5, 0.9, 1.0, 'closed')]}
    najdi_body(W2, D2, H2, 0.38, c2, H1 + 0.22, up, mud, mud_d, wash, wash_d, 1.9)
    # carved wooden window-bay (rowshan) projecting from the upper storey
    z = H1 + 0.22 + 1.1
    for u in (-0.5, 2.4): onside([cy(0.07, 0.45, (u, -0.2, 0), wood2, seg=6, rot=(PI / 2, 0, 0)), *at(stain(0.2, 0.9), (u, 0, -0.05))], 'f', W, D, z=H1 - 0.05)
    onside(najdi_ladder(3.3, wood2), 'f', W, D, u=-3.0, off=0.5)
    onside([bx((2.4, 0.55, 0.12), (0, -0.28, 0.46), wash, bevel=0.03), bx((2.4, 0.45, 0.46), (0, -0.25, 0.23), mud_d, bevel=0.03)], 'f', W, D, u=1.8)
    onside(patch(1.4, 1.1, wash_d, mud, seed=4), 'r', W, D, u=0.0, z=1.4)
    onside(crack((0.0, 0, 3.0), (-0.4, 0, 1.0), seed=3), 'l', W, D, u=-1.0)
    put(dish(), (W2 / 2 - 0.9 + c2[0], c2[1] + 0.3, H1 + H2 + 0.44 + 0.0), rz=0.3)
    put(water_tank(0.5, 0.8, M('tank', '#2e3033'), stand=0.4), (-W / 2 + 1.6, -D / 2 + 1.4, H1 + 0.22))

# ---------------------------------------------------------------- shared house parts
def roof_clutter(W, D, z, tank=True, dish_=True, ac=0, seed=0, c=(0.0, 0.0), tank_col='#2e3033'):
    rnd = random.Random(seed); xs = [-1, 1]
    if tank: put(water_tank(0.5, 0.85, M('tank', tank_col), stand=0.4), (c[0] + W / 2 - 1.2, c[1] + D / 2 - 1.2, z))
    if dish_: put(dish(), (c[0] - W / 2 + 1.2, c[1] + D / 2 - 1.0, z), rz=rnd.random() * 0.8 - 0.4)
    for i in range(ac): put(ac_outdoor(), (c[0] - W / 2 + 2.2 + i * 1.1, c[1] - D / 2 + 1.2, z), rz=0.0)

def grid_bars(w, h, n, m, d=-0.02):
    return [bx((0.025, 0.025, h), (-w / 2 + (i + 0.5) * w / n, d, h / 2), m) for i in range(n)]

# ====================================================================== VILLAS
@model
def Villa_A():
    W, D, H1, t = 10.2, 8.0, 3.1, 0.3
    m = begin('Villa_A', perim_coll(W, D, 1.2), ['building'], h=7.2, kind='villa')
    cream = M('plaster', '#f1e9d3'); trim = M('plaster_d', '#cdbf9f'); stone = M('stone_cladding', '#9a8e78'); roof = M('concrete', '#a8a59c'); cap = M('concrete_cap', '#cfccc2')
    glass = M('glass', '#587482', metal=0.2); fm = M('frame_white', '#f0ede4'); dark = M('iron', '#3b3f44'); wood = M('wood_d', '#6a4a33'); acc = M('accent', '#b86f4c')
    bw = lambda u, zb=0.95, w=1.5, h=1.3, lit=False: dict(u=u, w=w, h=h, zb=zb, asm=win(w, h, fm, glass, fm, mull=True, recess=0.14, lit=lit))
    low = {'f': [dict(u=2.0, w=1.2, h=2.2, zb=0, asm=door(1.2, 2.2, wood, fm, 'panel', trim=M('wood', '#8a623f'))), bw(-3.0), bw(-0.6, w=1.2), bw(4.0, w=0.9, h=1.1)],
           'r': [bw(-1.8), bw(1.5, w=1.0, h=1.1)], 'l': [bw(-1.8), bw(1.5, w=1.0, h=1.1), bw(0.0, zb=1.2, w=0.6, h=0.6)], 'b': [bw(-2.5), bw(0.0, 0, 1.2, 2.2), bw(2.8, w=1.0, h=1.0)]}
    shell(W, D, H1, t, cream, low)
    band(W, D, 0, 0.8, 0.07, stone, t=0.36)
    band(W, D, H1 - 0.22, 0.22, 0.1, trim, t=0.34)
    flat_roof(W, D, H1, roof, parapet=0.0)
    # portico (canopy + 2 columns + steps) over the entrance
    put([bx((3.6, 2.0, 0.2), (0, -1.0, 0), cream, bevel=0.02), bx((3.7, 2.1, 0.07), (0, -1.0, 0.13), trim)], (2.0, -D / 2, H1 - 0.05 - 0.0))
    for sx in (-1.4, 1.4): put(cy(0.16, H1 - 0.2, (2.0 + sx, -D / 2 - 1.8, (H1 - 0.2) / 2), cream, seg=10), (0, 0, 0))
    put(steps(3.0, 3, 0.17, 0.35, stone), (2.0, -D / 2 - 0.1 - 0.0, 0.0), 0)
    # upper floor (set back) + balcony railing on the lower roof
    W2, D2, H2, c2 = 7.6, 5.0, 2.9, (0.0, 1.5)
    bu = lambda u, zb=0.9, w=1.4, h=1.3, lit=False: dict(u=u, w=w, h=h, zb=zb, asm=win(w, h, fm, glass, fm, mull=True, recess=0.14, lit=lit))
    up = {'f': [bu(-2.4), bu(0.0, 0.0, 1.8, 2.2), bu(2.4, lit=True)], 'r': [bu(-0.5, w=1.2)], 'l': [bu(-0.5, w=1.2), bu(1.2, 1.3, 0.6, 0.6)], 'b': [bu(-1.5), bu(1.5)]}
    shell(W2, D2, H2, 0.28, cream, up, c2, H1 + 0.22)
    band(W2, D2, H1 + 0.22, 0.45, 0.06, trim, c2, t=0.34)
    band(W2, D2, H1 + 0.22 + H2 - 0.22, 0.22, 0.1, trim, c2, t=0.34)
    flat_roof(W2, D2, H1 + 0.22 + H2, roof, parapet=0.55, pt=0.25, pm=cream, cap=cap, c=c2)
    # balcony rail on the lower roof front edge (glass panel + top rail) and side parapets
    z = H1 + 0.22
    add(bx((W - 0.4, 0.05, 0.85), (0, -D / 2 + 0.25, z + 0.43), glass), bx((W - 0.3, 0.08, 0.06), (0, -D / 2 + 0.25, z + 0.88), dark), *[bx((0.07, 0.07, 0.9), (x, -D / 2 + 0.25, z + 0.45), dark) for x in (-W / 2 + 0.25, -2.5, 0, 2.5, W / 2 - 0.25)])
    band(W, D - 0.5, z, 0.7, 0.0, cream, c=(0, 0.25), t=0.22) if False else None
    add(bx((0.22, D - 0.5, 0.7), (-W / 2 + 0.11, 0.25, z + 0.35), cream), bx((0.22, D - 0.5, 0.7), (W / 2 - 0.11, 0.25, z + 0.35), cream), bx((W, 0.22, 0.7), (0, D / 2 - 0.11, z + 0.35), cream))
    # AC units, tank, dish, accent panel
    onside(ac_unit(), 'f', W2, D2, u=-2.4, z=H1 + 0.22 + 0.45 - 0.0 + 0.0, off=0.0, c=c2) if False else None
    onside(at(ac_unit(), (0, 0, 0)), 'l', W, D, u=-0.2, z=H1 - 0.7)
    onside(at(ac_unit(), (0, 0, 0)), 'r', W2, D2, u=1.4, z=H1 + 0.22 + 2.0, c=c2)
    onside(at(ac_outdoor(), (0, -0.05, 0)), 'b', W, D, u=-3.5, z=0.0, off=0.35)
    onside([bx((1.4, 0.06, 2.6), (0, -0.03, 1.3), acc)], 'f', W2, D2, u=-0.0, z=H1 + 0.22, c=c2) if False else None
    roof_clutter(W2, D2, H1 + 0.22 + H2 + 0.22, tank=True, dish_=True, ac=2, seed=1, c=c2, tank_col='#2e3033')
    onside(crack((0, 0, 2.7), (0.3, 0, 1.0), seed=5), 'r', W, D, u=2.4)

@model
def Villa_B():
    W, D, H, t = 8.6, 7.2, 3.3, 0.3
    GX = -W / 2 - 2.2                       # garage block centre-x (to the left)
    m = begin('Villa_B', perim_coll(W, D, 1.2) + perim_coll(4.4, 6.0, 1.1, GX, 0.6), ['building'], h=5.6, kind='villa')
    wall = M('plaster', '#efe9da'); peach = M('plaster_peach', '#d9b595'); dk = M('panel_dark', '#4b5158'); roof = M('concrete', '#a8a59c'); cap = M('concrete_cap', '#cfccc2')
    glass = M('glass', '#587482', metal=0.2); fm = M('frame_dark', '#3b3f44'); wood = M('wood_slat', '#8a6540'); wood_d = M('wood_d', '#6a4a33'); stone = M('stone_cladding', '#9a8e78')
    wl = lambda u, w=1.4, h=1.4, zb=0.9, lit=False: dict(u=u, w=w, h=h, zb=zb, asm=win(w, h, fm, glass, wall, mull=True, recess=0.14, f=0.06, lit=lit))
    feats = {'f': [dict(u=-1.8, w=1.3, h=2.4, zb=0, asm=door(1.3, 2.4, wood_d, fm, 'panel', trim=wood)), wl(1.8, 2.4, 2.0, 0.5), wl(-3.4, 0.9, 1.0, 1.4)],
             'r': [wl(-1.0, 1.8), wl(1.8, 0.9, 1.0, 1.4)], 'l': [wl(0.0, 1.2, 1.2)], 'b': [wl(-2.0), wl(1.5, 1.2, 1.2), wl(3.0, 0.8, 0.8, 1.5)]}
    shell(W, D, H, t, wall, feats)
    band(W, D, 0, 0.6, 0.06, stone, t=0.34)
    flat_roof(W, D, H, roof, parapet=0.5, pt=0.24, pm=wall, cap=cap)
    # dark cladding panel + wood slat feature on the front, cantilever canopy
    add(bx((2.8, 0.08, 3.1), (-1.8, -D / 2 - 0.05, 1.55), wood))
    add(*[bx((0.05, 0.05, 3.1), (-1.8 - 1.4 + k * 0.2, -D / 2 - 0.1, 1.55), wood_d) for k in range(15)][::2])
    add(bx((4.4, 2.4, 0.2), (-1.8, -D / 2 - 1.2, H + 0.0), dk, bevel=0.02), bx((0.14, 0.14, H - 0.1), (-3.8, -D / 2 - 2.2, (H - 0.1) / 2), dk))
    add(steps(2.4, 2, 0.16, 0.35, stone, y0=0)[0:0] or [])
    put(steps(2.4, 2, 0.16, 0.35, stone), (-1.8, -D / 2 - 0.0, 0))
    # garage block with striped roll-up door
    gw, gd, gh = 4.4, 6.0, 2.9
    gdoor = [bx((2.9, 0.08, 2.4), (0, 0.15, 1.2), M('metal_door', '#8c9096', metal=0.3))] + [bx((2.9, 0.04, 0.05), (0, 0.1, 0.2 + k * 0.28), M('steel_d', '#555c62')) for k in range(8)]
    gf = {'f': [dict(u=0.0, w=3.0, h=2.45, zb=0, asm=gdoor + [bx((0.1, 0.1, 2.5), (-1.55, -0.02, 1.25), fm), bx((0.1, 0.1, 2.5), (1.55, -0.02, 1.25), fm), bx((3.2, 0.1, 0.1), (0, -0.02, 2.5), fm)])],
          'l': [wl(0.0, 0.8, 0.7, 1.6)], 'b': [], 'r': []}
    shell(gw, gd, gh, 0.28, peach, gf, (GX, 0.6))
    band(gw, gd, 0, 0.5, 0.05, stone, (GX, 0.6), t=0.3)
    flat_roof(gw, gd, gh, roof, parapet=0.45, pt=0.22, pm=peach, cap=cap, c=(GX, 0.6))
    # upper volume on the main block (offset) + roof gear
    W2, D2, H2, c2 = 5.4, 4.2, 2.8, (1.2, 1.2)
    up = {'f': [wl(-1.4, 1.6, 1.3, 0.9), wl(1.4, 1.0, 1.0, 1.0)], 'r': [wl(0.0, 1.2, 1.2, 0.9)], 'l': [wl(0.0, 1.2, 1.2, 0.9, lit=True)], 'b': [wl(0.0, 1.8, 1.3, 0.9)]}
    shell(W2, D2, H2, 0.26, peach, up, c2, H + 0.22)
    flat_roof(W2, D2, H + 0.22 + H2, roof, parapet=0.5, pt=0.24, pm=peach, cap=cap, c=c2)
    add(bx((W2 + 0.9, 0.3, 0.18), (c2[0], c2[1] - D2 / 2 - 0.4, H + 0.22 + H2 - 0.05), dk))
    roof_clutter(W2, D2, H + 0.22 + H2 + 0.22, tank=True, dish_=False, ac=2, seed=3, c=c2, tank_col='#d9d5c8')
    put(antenna(2.0), (GX + 1.2, 1.8, gh + 0.22))
    onside(ac_outdoor(), 'b', W, D, u=2.2, z=0.0, off=0.35)
    onside(crack((0, 0, 3.0), (-0.3, 0, 1.2), seed=9), 'r', W, D, u=2.6)

# ====================================================================== CONCRETE HOUSES (1 storey, parapet roofs)
def conc_house(name, W, D, H, wall, trim, roofm, feats, tank_col='#3f6f9e', seed=1, coll_r=1.1, parapet=0.55, base=None):
    m = begin(name, perim_coll(W, D, coll_r), ['building'], h=H + 1.8, kind='house')
    shell(W, D, H, 0.28, wall, feats)
    band(W, D, 0, 0.45, 0.05, base or trim, t=0.32)
    band(W, D, H - 0.2, 0.2, 0.07, trim, t=0.3)
    flat_roof(W, D, H, roofm, parapet=parapet, pt=0.24, pm=wall, cap=trim)
    return m

@model
def House_Concrete_A():
    W, D, H = 7.4, 6.0, 3.0
    wall = M('plaster', '#d9c48f'); trim = M('plaster_d', '#b69f6c'); roof = M('concrete', '#a8a59c'); iron = M('iron', '#3b3f44'); wood = M('wood_d', '#6f5233'); glass = M('glass_dark', '#33444d'); fm = M('frame_white', '#f0ede4'); shm = M('shutter_green', '#4f7a5a')
    w_ = lambda u, w=1.1, h=1.2, zb=1.0, sh='open': dict(u=u, w=w, h=h, zb=zb, asm=win(w, h, fm, glass, trim, shut=sh, shm=shm, bars=iron if sh is None else None, recess=0.14))
    f = {'f': [dict(u=-0.4, w=1.0, h=2.1, zb=0, asm=door(1.0, 2.1, wood, trim, 'plank', step=trim)), w_(-2.4), w_(1.8, sh='closed'), w_(3.0, 0.7, 0.9, 1.3, None)],
         'r': [w_(-1.2), w_(1.4, 0.9, 1.0, 1.1, None)], 'l': [w_(0.0)], 'b': [w_(-1.8), w_(1.8, sh='closed')]}
    conc_house('House_Concrete_A', W, D, H, wall, trim, roof, f)
    put(water_tank(0.55, 0.9, M('tank', '#3f6f9e'), stand=0.45), (W / 2 - 1.1, D / 2 - 1.1, H + 0.22))
    put(dish(), (-W / 2 + 1.0, D / 2 - 1.0, H + 0.22), rz=0.4)
    put(ac_outdoor(), (-W / 2 + 2.3, -D / 2 + 0.9, H + 0.22))
    onside(ac_unit(), 'l', W, D, u=-1.9, z=2.4)
    # rebar stubs + stair hut on the roof (typical unfinished extension)
    for sx in (-0.9, 0.9, 0.0): add(cy(0.012, 0.8, (0.2 + sx * 0.3, 0.6 + sx * 0.5, H + 0.22 + 0.4), M('rust', '#9b5a36'), seg=4))
    onside(patch(1.3, 1.0, trim, M('brick', '#9c5b45'), seed=3), 'r', W, D, u=-0.5, z=2.0) if False else None
    onside(patch(1.0, 0.9, trim, M('brick', '#9c5b45'), seed=3), 'b', W, D, u=0.2, z=0.9)
    onside(crack((0, 0, 2.7), (-0.2, 0, 1.6), seed=4), 'f', W, D, u=3.4)

@model
def House_Concrete_B():
    W, D, H = 6.8, 6.6, 3.1
    wall = M('plaster', '#a9bfae'); trim = M('plaster_d', '#8aa090'); roof = M('concrete', '#9a9892'); wood = M('wood_d', '#6f5233'); glass = M('glass_dark', '#33444d'); fm = M('frame_white', '#e4e1d6'); brick = M('brick', '#9c5b45')
    plank = M('plank', '#a88455')
    w_ = lambda u, w=1.0, h=1.2, zb=1.0, **k: dict(u=u, w=w, h=h, zb=zb, asm=win(w, h, fm, glass, trim, recess=0.14, **k))
    f = {'f': [dict(u=1.6, w=1.0, h=2.1, zb=0, asm=door(1.0, 2.1, wood, trim, 'panel', trim=M('wood', '#8a623f')) + [bx((1.8, 0.9, 0.14), (0, -0.55, 2.25), trim), bx((0.12, 0.12, 2.2), (-0.78, -1.0, 1.1), trim), bx((0.12, 0.12, 2.2), (0.78, -1.0, 1.1), trim)]), w_(-1.6, boards=True, bm=plank), w_(-3.0, 0.8, 1.0, 1.1)],
         'r': [w_(-1.0, shut='open', shm=M('shutter_green', '#4f7a5a'))], 'l': [w_(0.0, 1.4, 1.2)], 'b': [w_(0.0)]}
    conc_house('House_Concrete_B', W, D, H, wall, trim, roof, f, base=M('stone_cladding', '#8a8d8f'))
    onside(patch(1.8, 1.4, trim, brick, seed=11), 'f', W, D, u=-0.2, z=2.0)
    onside(patch(1.1, 1.3, trim, brick, seed=12), 'r', W, D, u=1.6, z=1.3)
    onside(crack((0, 0, 2.9), (0.4, 0, 0.9), seed=6), 'l', W, D, u=1.6)
    onside(crack((0, 0, 2.7), (-0.5, 0, 1.4), seed=8), 'f', W, D, u=3.0)
    for u in (-2.9, -1.9): onside(vine((u, 0, 0.3), (u + 0.5, 0, 3.0), seed=int(u * 10) % 7 + 2), 'r', W, D)
    put(water_tank(0.5, 0.85, M('tank', '#d9d5c8'), stand=0.4), (-W / 2 + 1.0, -D / 2 + 1.1, H + 0.22))
    put(antenna(2.2), (W / 2 - 1.0, D / 2 - 1.0, H + 0.22))
    add(*rubble(5, 1.8, 0.9, M('concrete_d', '#74726d'), brick, seed=5, s0=0.12, s1=0.28, c=(-1.0, -D / 2 - 0.5)))

@model
def House_Concrete_C():
    W, D, H = 8.0, 6.4, 3.0
    wall = M('concrete', '#9a9892'); trim = M('concrete_d', '#7d7b76'); roof = M('concrete_cap', '#8a8882'); wood = M('wood_d', '#6f5233'); glass = M('glass_dark', '#2b343a'); fm = M('frame_dark', '#4a4f55'); brick = M('brick', '#9c5b45'); rust = M('rust', '#9b5a36'); brick_d = M('brick_d', '#774434')
    w_ = lambda u, w=1.0, h=1.2, zb=1.0, **k: dict(u=u, w=w, h=h, zb=zb, asm=win(w, h, fm, glass, None, recess=0.14, f=0.05, **k))
    f = {'f': [dict(u=-1.8, w=1.0, h=2.1, zb=0, asm=door(1.0, 2.1, M('metal_door', '#6d7378', metal=0.3), fm, 'panel', trim=trim)), w_(1.2, 1.4, 1.2), w_(3.0, 0.8, 0.8, 1.3, boards=True, bm=M('plank', '#a88455'))],
         'r': [w_(-1.0)], 'l': [w_(1.2, 0.9, 1.0)], 'b': [w_(-1.8, 1.4, 1.2)]}
    conc_house('House_Concrete_C', W, D, H, wall, trim, roof, f, parapet=0.0, base=trim)
    # unfinished upper floor: columns + rebar + partial brick infill + a half slab
    for sx in (-1, 1):
        for sy in (-1, 0, 1):
            x, y = sx * (W / 2 - 0.3), sy * (D / 2 - 0.3)
            add(bx((0.32, 0.32, 2.2), (x, y, H + 0.22 + 1.1), wall)); add(*[cy(0.012, 0.8, (x + a, y + b, H + 0.22 + 2.4), rust, seg=4) for a, b in ((-0.1, -0.1), (0.1, -0.1), (-0.1, 0.1), (0.1, 0.1))])
    add(bx((W - 0.6, 0.2, 0.2), (0, -D / 2 + 0.3, H + 0.22 + 1.0), wall)) if False else None
    add(bx((0.26, D - 0.6, 1.1), (-W / 2 + 0.3, 0, H + 0.22 + 0.55), brick), bx((W - 0.6, 0.26, 0.8), (0, D / 2 - 0.3, H + 0.22 + 0.4), brick_d))
    add(bx((W / 2, D - 0.5, 0.18), (-W / 4 + 0.3, 0, H + 0.22 + 2.3), wall, bevel=0.0))
    add(bx((1.4, 1.0, 1.5), (W / 2 - 1.2, -D / 2 + 1.0, H + 0.22 + 0.75), brick, bevel=0.0), bx((1.5, 1.1, 0.12), (W / 2 - 1.2, -D / 2 + 1.0, H + 0.22 + 1.55), wall))
    put(steps(1.0, 4, 0.2, 0.3, wall), (W / 2 + 0.3, 0.0, 0.0), PI / 2) if False else None
    onside(patch(2.2, 1.7, trim, brick, seed=21), 'b', W, D, u=-1.0, z=1.4)
    onside(patch(1.4, 1.5, M('hole', '#26211e'), brick_d, seed=22), 'r', W, D, u=1.4, z=1.7)       # blast hole
    onside(crack((0, 0, 2.9), (0.5, 0, 1.4), seed=23), 'r', W, D, u=-0.3)
    onside(stain(1.0, 1.6), 'f', W, D, u=0.0, z=H - 0.2)
    add(*rubble(7, 3.0, 1.2, M('concrete_d', '#74726d'), brick, seed=7, s0=0.12, s1=0.35, c=(W / 2 + 0.6, 1.2)))
    put(water_tank(0.5, 0.8, M('tank', '#2e3033'), stand=0.35), (-W / 2 + 0.9, D / 2 - 0.9, H + 0.22 + 2.4 + 0.1), 0) if False else None

# ====================================================================== GABLE HOUSES
def gable_house(name, W, D, H, t, wall, feats, roofm, roofm2, ridge_along='y', over=(0.4, 0.45), rh=None, rm=None, trim=None, coll_r=1.1, base=None, **meta):
    m = begin(name, perim_coll(W, D, coll_r), ['building'], h=H + (rh or 2.4), kind='house', **meta)
    shell(W, D, H, t, wall, feats)
    if base: band(W, D, 0, 0.4, 0.05, base, t=0.32)
    if ridge_along == 'y':
        rh = rh or W * 0.34
        put(gable(W, D, rh, over[0], over[1], roofm, roofm2, rm=rm or roofm2, trim=trim), (0, 0, H))
        for s, y in ((-1, -D / 2), (1, D / 2 - t)): put(gable_end(W, rh * (W / 2) / (W / 2 + over[0]) , t, wall, z0=H, y=y + t if s < 0 else y + t), (0, 0, 0)) if False else None
        put(gable_end(W, rh * 0.98, t, wall, z0=H, y=-D / 2 + t), (0, 0, 0)); put(gable_end(W, rh * 0.98, t, wall, z0=H, y=D / 2), (0, 0, 0))
    else:
        rh = rh or D * 0.34
        put(gable(D, W, rh, over[1], over[0], roofm, roofm2, rm=rm or roofm2, trim=trim), (0, 0, H), PI / 2)
        for sx in (-1, 1): put(gable_end(D, rh * 0.98, t, wall, z0=H, y=0.0), (sx * (W / 2 - t), 0, 0) if False else (sx * (W / 2 - t / 2), 0, 0), PI / 2 * (1 if sx > 0 else -1))
    return m

@model
def House_Gable_A():
    W, D, H = 7.6, 5.8, 2.7
    wall = M('plaster', '#e2d8c0'); trim = M('plaster_d', '#bfb08e'); tile = M('roof_tile', '#b25a40'); tile2 = M('roof_tile_d', '#9a4b35'); wood = M('wood_d', '#6f5233'); glass = M('glass_dark', '#33444d'); shm = M('shutter_blue', '#4a6f8c'); fm = M('frame_white', '#f0ede4')
    w_ = lambda u, w=1.0, h=1.25, zb=0.95, sh='open': dict(u=u, w=w, h=h, zb=zb, asm=win(w, h, fm, glass, trim, shut=sh, shm=shm, recess=0.13))
    f = {'f': [dict(u=0.6, w=1.0, h=2.1, zb=0, asm=door(1.0, 2.1, wood, fm, 'plank', step=trim)), w_(-1.9), w_(-3.1, 0.8, 1.0, 1.1, 'closed'), w_(2.6, 1.0, 1.25, 0.95, 'closed')],
         'r': [w_(0.0)], 'l': [w_(-0.8), w_(1.4, 0.8, 1.0, 1.1, None)], 'b': [w_(-1.8), w_(1.8)]}
    gable_house('House_Gable_A', W, D, H, 0.3, wall, f, tile, tile2, 'x', rh=2.3, base=trim, rm=M('roof_ridge', '#8a4331'))
    put(chimney(0.7, 1.3, M('brick', '#9c5b45'), cap=M('stone_d', '#62666a')), (-W / 2 + 1.4, 0.8, H + 1.0))
    # little gabled porch over the door
    px = 0.6
    put(gable(1.9, 1.2, 0.55, 0.12, 0.15, tile, tile2, rows=3, ridge=True, rm=M('roof_ridge', '#8a4331')), (px, -D / 2 - 0.7, 2.55))
    put(gable_end(1.9, 0.54, 0.1, wall, z0=2.55, y=-D / 2 - 0.15), (px, 0, 0))
    for sx in (-0.85, 0.85): add(cy(0.07, 2.5, (px + sx, -D / 2 - 1.25, 1.25), wood, seg=6))
    onside(vine((-3.2, 0, 0.3), (-3.5, 0, 2.5), seed=3), 'f', W, D)
    onside(crack((0, 0, 2.5), (-0.3, 0, 1.3), seed=2), 'r', W, D, u=-1.5)

@model
def House_Gable_B():
    W, D, H = 6.6, 7.8, 2.8
    wall = M('brick', '#9c5b45'); trim = M('stone_l', '#b9b2a2'); tile = M('roof_slate', '#5b4a44'); tile2 = M('roof_slate_d', '#4a3c37'); wood = M('wood_d', '#4e3a2a'); glass = M('glass_dark', '#26323a'); fm = M('frame_white', '#e4e1d6')
    w_ = lambda u, w=0.9, h=1.2, zb=1.0, **k: dict(u=u, w=w, h=h, zb=zb, asm=win(w, h, fm, glass, trim, recess=0.13, mull=True, **k))
    f = {'f': [dict(u=0.0, w=1.1, h=2.2, zb=0, asm=door(1.1, 2.2, wood, trim, 'panel', trim=M('wood', '#7a5a3b'), step=trim)), w_(-2.0, boards=True, bm=M('plank', '#a88455')), w_(2.0)],
         'r': [w_(-1.8), w_(1.6, shut='open', shm=M('shutter_green', '#4f7a5a'))], 'l': [w_(-1.6), w_(1.8)], 'b': [w_(0.0, 1.2, 1.3)]}
    gable_house('House_Gable_B', W, D, H, 0.32, wall, f, tile, tile2, 'y', rh=2.5, over=(0.45, 0.4), base=M('stone', '#7d7b76'), rm=tile2, trim=M('wood_d', '#3e2d20'))
    # quoins + attic window in the front gable + chimney + hole in the roof + vines
    for sx in (-1, 1):
        for k in range(5): add(bx((0.45 if k % 2 else 0.6, 0.12, 0.28), (sx * (W / 2 - 0.1), -D / 2 - 0.0, 0.5 + k * 0.52), trim))
    put(win(0.7, 0.7, trim, glass, trim, recess=0.1), (0, -D / 2, H + 0.5))
    put(chimney(0.65, 1.4, M('brick_d', '#774434'), cap=M('stone_d', '#62666a')), (W / 2 - 1.2, 1.0, H + 1.1))
    put([bx((1.1, 0.8, 0.1), (0, 0, 0), M('wood_d', '#3e2d20'), rot=(0.2, 0.0, 0.0))], (-1.2, -1.0, H + 1.55), 0) if False else None
    put([bx((1.2, 0.9, 0.05), (0, 0, 0), M('hole', '#1f1a17'))], (-1.3, -1.2, H + 1.0 + 0.45), rot=(0.0, -0.99, 0.0)) if False else None
    for u in (2.6, 3.2): onside(vine((u - 3.0, 0, 0.2), (u - 3.4, 0, 3.4), seed=int(u * 10) % 5 + 1), 'l', W, D)
    onside(patch(1.3, 1.1, trim, M('plaster_d', '#c9b992'), seed=14), 'r', W, D, u=0.0, z=1.6)

# ====================================================================== LOG CABINS / SHELTERS / SHACKS
def logs_asm(L, rows, r, mats, feats=(), ends=0.22, z_off=0.0, seed=0, seg=8):
    """horizontal log wall in the wall-local frame (outer surface y=0, log axes along x, z from 0). gaps cut for feats (door/window openings)."""
    rnd = random.Random(seed); o = []; p = r * 1.82
    for i in range(rows):
        zc = r + z_off + i * p; rr = r * (0.94 + rnd.random() * 0.12); mm = mats[(i + rnd.randint(0, 2)) % len(mats)]
        segs = [(-L / 2 - ends, L / 2 + ends)]
        for f in feats:
            if f['zb'] - r * 0.4 < zc < f['zb'] + f['h'] + r * 0.4:
                a, b = f['u'] - f['w'] / 2, f['u'] + f['w'] / 2; ns = []
                for (s0, s1) in segs:
                    if b <= s0 or a >= s1: ns.append((s0, s1)); continue
                    if a - s0 > 0.1: ns.append((s0, a))
                    if s1 - b > 0.1: ns.append((b, s1))
                segs = ns
        for (s0, s1) in segs:
            o.append(cy(rr, s1 - s0, ((s0 + s1) / 2, r, zc), mm, seg=seg, rot=(0, PI / 2, 0)))
    for f in feats:
        if f.get('asm'): o += at(f['asm'], (f['u'], 0, f['zb']))
    return o

def log_cabin(W, D, rows, r, feats, mats, ends=0.22, seed=0):
    # sides are shifted by half a log so corners interlock
    for s in 'fblr':
        L = W - 2 * r if s in 'fb' else D - 2 * r
        objs = logs_asm(L, rows if s in 'fb' else rows, r, mats, feats.get(s, []), ends, 0.0 if s in 'fb' else r * 0.91, seed + ord(s))
        loc, rz = side_xf(s, W, D); put(objs, loc, rz)

def shingle_roof(W, D, h, ox, oy, m, m2, ridge_m, z, rows=6):
    return put(gable(W, D, h, ox, oy, m, m2, rows=rows, rm=ridge_m, thick=0.14), (0, 0, z))

@model
def Cabin_Wood_A():
    W, D, r, rows = 6.0, 5.0, 0.19, 8
    m = begin('Cabin_Wood_A', perim_coll(W, D, 1.0), ['building'], h=4.6, kind='cabin')
    lg = [M('log', '#8a6a45'), M('log_d', '#7a5a3b'), M('log_l', '#9a7a52')]; wood = M('wood_d', '#5a4230'); glass = M('glass_dark', '#26323a'); fm = M('wood_l', '#c09a63')
    shake = M('roof_shake', '#6a5340'); shake2 = M('roof_shake_d', '#574433'); rid = M('bark_d', '#3e2d20'); stone = M('stone', '#8a8d8f'); stone_d = M('stone_d', '#62666a')
    w_ = lambda u, w=0.9, h=0.9, zb=1.1, **k: dict(u=u, w=w, h=h, zb=zb, asm=win(w, h, fm, glass, fm, recess=0.1, **k))
    f = {'f': [dict(u=-0.9, w=1.0, h=2.0, zb=0, asm=door(1.0, 2.0, wood, fm, 'plank', step=stone)), w_(1.5, 1.0, 0.9, 1.1, shut='open', shm=wood)],
         'r': [w_(0.0, 1.0, 0.8)], 'l': [w_(-0.6, 0.8, 0.8)], 'b': [w_(0.0, 0.9, 0.8)]}
    log_cabin(W, D, rows, r, f, lg, seed=2)
    add(bx((W + 0.5, D + 0.5, 0.25), (0, 0, 0.1), stone_d))   # stone sill
    H = rows * r * 1.82 + 0.3
    put(gable_end(W, 1.8, 0.28, M('plank', '#a88455'), z0=H, y=-D / 2 + 0.28), (0, 0, 0)); put(gable_end(W, 1.8, 0.28, M('plank', '#a88455'), z0=H, y=D / 2), (0, 0, 0))
    shingle_roof(W, D, 1.9, 0.6, 0.75, shake, shake2, rid, H - 0.05)
    # porch roof extension posts + woodpile + chimney
    for sx in (-1, 1): add(cy(0.1, 2.5, (sx * (W / 2 - 0.2), -D / 2 - 0.65, 1.25), M('log', '#8a6a45'), seg=6))
    add(bx((W + 0.5, 1.2, 0.12), (0, -D / 2 - 0.5, 0.06), M('plank', '#a88455')))
    put(chimney(0.7, 2.0, stone, stone_d), (W / 2 - 0.1, 0.5, H - 0.3))
    for i in range(8): add(cy(0.11, 0.7, (-W / 2 - 0.6, -0.8 + (i % 4) * 0.23, 0.12 + (i // 4) * 0.2), M('wood_l', '#c09a63'), seg=6, rot=(PI / 2, 0, 0)))
    onside(patch(0.9, 0.6, M('moss', '#5c7a3c'), None, seed=1), 'f', W, D, u=1.8, z=0.5)

@model
def Cabin_Wood_B():
    W, D, r, rows = 7.4, 5.4, 0.2, 8
    m = begin('Cabin_Wood_B', perim_coll(W, D, 1.0) + [(W / 2 + 0.55, 0.3, 0.6)], ['building'], h=4.5, kind='cabin')
    lg = [M('log', '#7e5f3e'), M('log_d', '#6b4f33'), M('log_l', '#92724a')]; wood = M('wood_d', '#4e3a2a'); glass = M('glass_dark', '#26323a'); fm = M('wood_l', '#b08c58')
    tile = M('roof_slate', '#5b4a44'); tile2 = M('roof_slate_d', '#4a3c37'); stone = M('stone', '#8a8d8f'); stone_d = M('stone_d', '#62666a'); moss = M('moss', '#5c7a3c')
    w_ = lambda u, w=1.0, h=0.9, zb=1.1, **k: dict(u=u, w=w, h=h, zb=zb, asm=win(w, h, fm, glass, fm, recess=0.1, **k))
    f = {'f': [dict(u=1.8, w=1.0, h=2.0, zb=0, asm=door(1.0, 2.0, wood, fm, 'plank', step=stone)), w_(-0.6, 1.4, 1.0, shut='closed', shm=wood), w_(-2.6, 0.8, 0.8)], 'r': [w_(0.0, 0.9, 0.8)], 'l': [w_(-0.5, 0.8, 0.8), w_(1.4, 0.8, 0.8, boards=True, bm=wood)], 'b': [w_(-1.5, 1.0, 0.9), w_(1.5, 1.0, 0.9)]}
    log_cabin(W, D, rows, r, f, lg, seed=5)
    add(bx((W + 0.4, D + 0.4, 0.25), (0, 0, 0.1), stone_d))
    H = rows * r * 1.82 + 0.3
    put(gable(D, W, 1.7, 0.7, 0.55, tile, tile2, rows=6, rm=tile2), (0, 0, H - 0.05), PI / 2)
    for sx in (-1, 1): put(gable_end(D, 1.62, 0.28, M('plank', '#a88455'), z0=H, y=0.0), (sx * (W / 2 - 0.14), 0, 0), PI / 2 * sx)
    put(chimney(0.8, 2.6, stone, stone_d), (W / 2 + 0.35, 0.3, 0.0))     # big exterior stone chimney
    add(bx((1.0, 1.0, 0.3), (W / 2 + 0.35, 0.3, 0.15), stone_d))
    # shed lean-to for wood + log pile
    add(bx((0.14, 0.14, 1.9), (-W / 2 - 1.5, -D / 2 + 0.5, 0.95), wood), bx((0.14, 0.14, 1.9), (-W / 2 - 1.5, D / 2 - 0.5, 0.95), wood), bx((1.9, D - 0.6, 0.1), (-W / 2 - 0.5, 0, 2.05), wood, rot=(0, 0.1, 0)))
    for i in range(12): add(cy(0.13, 1.2, (-W / 2 - 0.7, -1.3 + (i % 6) * 0.3, 0.13 + (i // 6) * 0.26), M('wood_l', '#c09a63'), seg=6, rot=(PI / 2, 0, 0)))
    for k in range(3): onside(patch(0.8, 0.5, moss, None, seed=k + 4), 'b', W, D, u=-2.0 + k * 1.7, z=0.4 + 0.3 * k)
    # rain barrel
    add(cy(0.35, 0.8, (-1.6, -D / 2 - 0.5, 0.4), M('wood_d', '#4e3a2a'), r2=0.31, seg=10), cy(0.3, 0.03, (-1.6, -D / 2 - 0.5, 0.78), M('water', '#4b86a8'), seg=10))

# ---- STARTING SHELTER (hero) ----
@model
def Shelter_Cabin():
    W, D, r, rows = 5.6, 4.6, 0.21, 8
    m = begin('Shelter_Cabin', perim_coll(W, D, 1.0) + [(-W / 2 - 0.8, -0.2, 0.55)], ['building', 'camp'], h=4.4, kind='shelter')
    lg = [M('log', '#8f6d46'), M('log_d', '#7d5d3c'), M('log_l', '#a07e53')]; wood = M('wood_d', '#5a4230'); glass = M('glass_dark', '#26323a'); fm = M('wood_l', '#c4a068')
    shake = M('roof_shake', '#75583f'); shake2 = M('roof_shake_d', '#5f4631'); rid = M('bark_d', '#3e2d20'); stone = M('stone', '#8f9193'); stone_d = M('stone_d', '#62666a'); iron = M('iron', '#3b3f44'); moss = M('moss', '#5c7a3c')
    plank = M('plank', '#a88455'); plank_d = M('plank_d', '#8a6a40')
    door_ = door(1.05, 2.0, wood, fm, 'plank', step=stone, knob=iron) + [bx((1.0, 0.03, 0.1), (0, 0.04, zc), iron) for zc in (0.5, 1.6)]
    f = {'f': [dict(u=-1.0, w=1.05, h=2.0, zb=0, asm=door_), dict(u=1.4, w=1.1, h=0.9, zb=1.1, asm=win(1.1, 0.9, fm, glass, fm, recess=0.1, shut='open', shm=wood, lit=False))],
         'r': [dict(u=0.0, w=1.0, h=0.9, zb=1.1, asm=win(1.0, 0.9, fm, glass, fm, recess=0.1, boards=True, bm=plank_d))],     # boarded window
         'l': [dict(u=0.4, w=0.9, h=0.8, zb=1.2, asm=win(0.9, 0.8, fm, glass, fm, recess=0.1))], 'b': [dict(u=0.0, w=0.9, h=0.8, zb=1.2, asm=win(0.9, 0.8, fm, glass, fm, recess=0.1))]}
    log_cabin(W, D, rows, r, f, lg, seed=11)
    add(bx((W + 0.5, D + 0.5, 0.28), (0, 0, 0.1), stone_d, bevel=0.0))
    for k in range(10): add(bl(0.24, (-W / 2 - 0.2 + k * (W + 0.4) / 9, -D / 2 - 0.22, 0.12), stone, subdiv=1, noise=0.25, seed=k, scale=(1.3, 0.8, 0.6), flat_bottom=0.4))
    H = rows * r * 1.82 + 0.3
    put(gable_end(W, 1.85, 0.3, plank, z0=H, y=-D / 2 + 0.3), (0, 0, 0)); put(gable_end(W, 1.85, 0.3, plank, z0=H, y=D / 2), (0, 0, 0))
    put(win(0.6, 0.6, fm, glass, fm, recess=0.1), (0, -D / 2, H + 0.45))
    shingle_roof(W, D, 2.0, 0.55, 1.5, shake, shake2, rid, H - 0.05)      # long front overhang = porch roof
    # porch: deck, posts, bench, lantern
    px = 0.0; add(bx((W + 0.2, 1.5, 0.14), (0, -D / 2 - 0.85, 0.12), plank, bevel=0.0))
    for sx in (-1, 1): add(cy(0.1, 2.7, (sx * (W / 2 - 0.1), -D / 2 - 1.45, 1.4), M('log', '#8f6d46'), seg=6), bx((0.18, 0.18, 0.12), (sx * (W / 2 - 0.1), -D / 2 - 1.45, 0.2), wood))
    # bench to the right of the door
    add(bx((1.6, 0.42, 0.07), (2.0, -D / 2 - 0.35, 0.5), plank_d), bx((0.08, 0.38, 0.4), (1.3, -D / 2 - 0.35, 0.27), wood), bx((0.08, 0.38, 0.4), (2.7, -D / 2 - 0.35, 0.27), wood))
    # lantern with warm glow hanging from the porch beam (glow_lamp)
    gx = -1.0; ly = -D / 2 - 1.3
    add(bx((0.05, 0.05, 0.5), (gx, ly, 2.4), iron), bx((0.05, 0.3, 0.05), (gx, ly + 0.15, 2.15), iron))
    add(cy(0.2, 0.06, (gx, ly, 1.98), iron, r2=0.12, seg=6), cy(0.14, 0.34, (gx, ly, 1.78), GL(), seg=8), cy(0.2, 0.06, (gx, ly, 1.58), iron, r2=0.2, seg=6), cy(0.04, 0.08, (gx, ly, 2.14), iron, seg=6))
    add(bx((W - 0.4, 0.14, 0.14), (0, -D / 2 - 1.45, 2.65), M('log', '#8f6d46')))
    put(chimney(0.75, 2.6, stone, stone_d), (W / 2 - 0.2, 0.7, H - 0.3))
    add(bx((0.2, 0.9, 1.6), (W / 2 + 0.3, 0.7, 0.8), stone_d))
    # woodpile and an axe stump at the left
    for i in range(10): add(cy(0.11, 0.8, (-W / 2 - 0.9, -0.6 + (i % 5) * 0.24, 0.11 + (i // 5) * 0.21), M('wood_l', '#c09a63'), seg=6, rot=(PI / 2, 0, 0)))
    add(cy(0.3, 0.4, (-W / 2 - 0.8, 1.3, 0.2), M('bark', '#5a4230'), r2=0.27, seg=8))
    # warm lit window is NOT used (welcoming = lantern + chimney)
    onside(patch(0.9, 0.5, moss, None, seed=3), 'l', W, D, u=-1.2, z=0.5)

@model
def Shelter_Bunker():
    W, D, H = 5.0, 4.2, 2.5
    m = begin('Shelter_Bunker', perim_coll(W + 1.5, D + 1.0, 1.1), ['building', 'camp'], h=3.4, kind='bunker')
    conc = M('concrete', '#9a9892'); conc_d = M('concrete_d', '#74726d'); steel = M('steel', '#7f878e', metal=0.4); steel_d = M('steel_d', '#555c62', metal=0.4); rust = M('rust', '#9b5a36'); iron = M('iron', '#3b3f44')
    dirt = M('dirt', '#6b5238'); grass = M('grass', '#5d7a3a'); red = M('red', '#a63a32')
    # earth mound covering the sides/back
    add(bl(1.0, (0, 1.4, 0.2), dirt, subdiv=2, noise=0.1, seed=3, scale=(4.2, 3.4, 1.9), smooth=True, flat_bottom=0.1))
    add(bl(1.0, (-1.5, 1.8, 0.9), grass, subdiv=2, noise=0.12, seed=4, scale=(2.6, 2.4, 1.0), smooth=True, flat_bottom=0.1), bl(1.0, (1.6, 1.4, 0.9), grass, subdiv=2, noise=0.12, seed=7, scale=(2.2, 2.0, 0.9), smooth=True, flat_bottom=0.1))
    # concrete front block with a recessed door bay
    fw = 4.4
    feats = [dict(u=0.0, w=1.4, h=2.1, zb=0, asm=[])]
    objs = wall_asm(fw, H, 0.7, conc, feats); put(objs, (0, -D / 2 + 0.3, 0), 0)
    add(bx((fw + 0.4, 0.5, 0.3), (0, -D / 2 + 0.15, H + 0.15), conc_d), bx((fw + 0.1, 0.5, 0.35), (0, -D / 2 + 0.15, 0.17), conc_d))
    add(bx((fw + 0.6, 3.0, 0.4), (0, 1.0, H + 0.1), conc))        # roof slab sticking out of the mound
    # steel hatch door in a steel frame
    dz = -D / 2 + 0.3 + 0.7 - 0.2
    add(bx((1.3, 0.16, 2.0), (0, dz, 1.0), steel, bevel=0.02), bx((1.5, 0.22, 0.14), (0, dz - 0.05, 2.1), steel_d), bx((0.14, 0.22, 2.1), (-0.72, dz - 0.05, 1.05), steel_d), bx((0.14, 0.22, 2.1), (0.72, dz - 0.05, 1.05), steel_d))
    for k in range(3): add(bx((1.2, 0.04, 0.09), (0, dz - 0.1, 0.4 + k * 0.6), steel_d))
    for sx in (-1, 1):
        for k in range(4): add(sp(0.035, (sx * 0.55, dz - 0.1, 0.3 + k * 0.5), iron, seg=5))
    add(bx((0.38, 0.1, 0.07), (0.38, dz - 0.14, 1.0), iron), cy(0.06, 0.1, (0.38, dz - 0.16, 1.0), iron, seg=6, rot=(PI / 2, 0, 0)))
    # stencil number plate + caged lamp (red, glowing)
    add(bx((0.7, 0.03, 0.28), (0, -D / 2 + 0.3 - 0.37, H - 0.2), M('yellow', '#d9b44a')))
    add(cy(0.08, 0.14, (-1.4, -D / 2 + 0.3 - 0.45, 2.3), M('glow_lamp_red', '#ff6a4a', emit='#ff4a2a', estr=2.0), seg=8), bx((0.2, 0.2, 0.05), (-1.4, -D / 2 + 0.3 - 0.4, 2.42), iron))
    # concrete steps up/in front + side handrail
    put(steps(2.2, 3, 0.16, 0.4, conc), (0, -D / 2 - 0.1, 0))
    add(rod((-1.15, -D / 2 - 1.1, 0.95), (-1.15, -D / 2 - 0.2, 0.95), 0.03, iron, 5), rod((-1.15, -D / 2 - 1.1, 0.0), (-1.15, -D / 2 - 1.1, 0.95), 0.03, iron, 5))
    # vent pipes on top
    for x, y, h in ((-1.2, 1.5, 1.2), (1.3, 1.2, 0.9)):
        add(cy(0.15, h, (x, y, H + 0.3 + h / 2), steel_d, seg=8), cy(0.2, 0.08, (x, y, H + 0.3 + h + 0.04), steel, seg=8))
    add(rod((0.4, 0.8, H + 0.3), (0.4, 0.8, H + 2.2), 0.025, iron, 5), cy(0.03, 0.6, (0.4, 0.8, H + 2.0), iron, seg=4))
    rubble(6, 3.5, 1.4, conc_d, rust, seed=4, s0=0.1, s1=0.3, c=(2.3, -2.2))
    # sandbag stack by the steps
    for i in range(6): add(bl(0.3, (-2.2 + (i % 3) * 0.55, -D / 2 - 0.4 - (i // 3) * 0.1, 0.17 + (i // 3) * 0.22), M('cloth', '#c9bba0'), subdiv=1, noise=0.12, seed=i, scale=(1.3, 0.8, 0.6)))

# ====================================================================== SHACKS & SMALL STRUCTURES
def tyre(R, r, loc, rot=(0, 0, 0), m=None, seg=9):
    m = m or M('tyre', '#26282b')
    prof = [(R + r * math.cos(a * PI / 3), r * math.sin(a * PI / 3)) for a in range(7)]
    return lt(prof, loc, m, seg=seg, smooth=True, rot=rot, closed=False)

def sheet_wall(L, H, mats, gaps=(), seed=0, wmin=0.7, wmax=1.1, pitch=0.3, z0=0.0):
    """patchwork corrugated wall in wall-local frame (outer y=0)."""
    rnd = random.Random(seed); o = []; x = -L / 2
    while x < L / 2 - 0.05:
        w = min(wmin + rnd.random() * (wmax - wmin), L / 2 - x)
        if w < 0.2: break
        xc = x + w / 2
        if not any(g0 - 0.05 < xc < g1 + 0.05 for g0, g1 in gaps):
            h = H - rnd.random() * 0.25; ob = corr_panel(w - 0.02, h, mats[rnd.randrange(len(mats))], pitch=pitch)
            ob.rotation_euler = (0, rnd.uniform(-0.015, 0.015), 0); ob.location = (xc, 0, z0 + rnd.uniform(0, 0.12)); o.append(ob)
        x += w
    return o

def shed_roof(W, D, hf, hb, mats, ov=0.35, seed=0, ribs=True):
    """mono-pitch corrugated roof (low at the front -Y). returns list"""
    rnd = random.Random(seed); Dd = D + 2 * ov; s = math.atan2(hb - hf, Dd); Ls = math.hypot(Dd, hb - hf); n = max(1, round((W + 2 * ov) / 1.1)); w = (W + 2 * ov) / n; o = []
    for i in range(n):
        ob = corr_panel(w + 0.03, Ls, mats[i % len(mats)], pitch=0.3); ob.rotation_euler = (s - PI / 2, 0, 0); ob.location = (-(W + 2 * ov) / 2 + (i + 0.5) * w, -D / 2 - ov, hf + rnd.uniform(0, 0.04)); o.append(ob)
    return o

@model
def Shack_A():
    W, D, H = 3.8, 3.0, 2.0
    m = begin('Shack_A', perim_coll(W, D, 0.9), ['building'], h=2.9, kind='shack')
    rust = M('rust', '#9b5a36'); blue = M('sheet_blue', '#6f8ea5'); grey = M('sheet_grey', '#7a8085'); beige = M('sheet_beige', '#b9a98a'); green = M('sheet_green', '#6f8a6a'); wood = M('wood_d', '#6f5233'); wood_l = M('wood', '#9a7449'); iron = M('iron', '#3b3f44')
    mats = [rust, blue, grey, beige, green]
    # posts + back + sides of scrap sheet
    for sx in (-1, 1):
        for sy in (-1, 1): add(bx((0.12, 0.12, 2.2 if sy < 0 else 2.7), (sx * (W / 2 - 0.05), sy * (D / 2 - 0.05), 1.1 if sy < 0 else 1.35), wood))
    for s, L in (('b', W), ('l', D), ('r', D), ('f', W)):
        objs = sheet_wall(L, H + (0.5 if s == 'b' else 0.15 if s in 'lr' else 0.0), mats, gaps=[(-0.2, 0.9)] if s == 'f' else [], seed=ord(s))
        loc, rz = side_xf(s, W, D); put(objs, loc, rz)
    # door: planks with a rope handle, left of the open gap; small window hole with flap
    put(planks(1.0, 1.85, 0.2, [wood_l, wood], seed=2, d=0.07) + [bx((1.0, 0.05, 0.12), (0, 0.03, 0.5), wood), bx((1.0, 0.05, 0.12), (0, 0.03, 1.5), wood)], (0.35, -D / 2 - 0.02, 0.0))
    put(win(0.7, 0.5, wood, M('glass_dark', '#26323a'), None, boards=True, bm=wood_l, recess=0.1), (-1.1, -D / 2 - 0.0, 1.0))
    put(shed_roof(W, D, 2.25, 2.85, [rust, grey, blue], 0.4, seed=1))
    for i, (x, y) in enumerate(((-1.2, 0.6), (0.9, -0.4), (0.3, 1.0))): add(bl(0.22, (x, y, 2.75 + 0.1 * (i % 2)), M('stone', '#8a8d8f'), subdiv=1, noise=0.25, seed=i, scale=(1, 1, 0.7)))
    put(tyre(0.3, 0.1, (0, 0, 0), m=None), (-1.4, 0.0, 2.9))
    add(cy(0.07, 0.9, (1.2, 0.9, 3.2), iron, seg=6), cy(0.12, 0.06, (1.2, 0.9, 3.66), iron, seg=6))                  # stovepipe
    add(cy(0.35, 0.8, (W / 2 + 0.8, -D / 2 + 0.2, 0.4), M('rust', '#9b5a36'), seg=10), cy(0.33, 0.03, (W / 2 + 0.8, -D / 2 + 0.2, 0.81), iron, seg=10))     # barrel
    add(bx((0.7, 0.6, 0.6), (-W / 2 - 0.7, -D / 2 - 0.3, 0.3), wood_l, rot=(0, 0, 0.3)))

@model
def Shack_B():
    W, D, H = 4.4, 3.4, 2.3
    m = begin('Shack_B', perim_coll(W, D, 1.0), ['building'], h=3.0, kind='shack')
    p1 = M('plank', '#a88455'); p2 = M('plank_d', '#8a6a40'); p3 = M('plank_g', '#8d8575'); wood = M('wood_d', '#6f5233'); tarp = M('tarp', '#3f6f9e'); tarp_d = M('tarp_d', '#2f5273'); iron = M('iron', '#3b3f44'); rope = M('rope', '#b9a173')
    for s, L in (('f', W), ('b', W), ('l', D), ('r', D)):
        objs = planks(L, H + (0.0 if s in 'fb' else 0.0), 0.22, [p1, p2, p3], seed=ord(s), jitter=0.35, d=0.08)
        loc, rz = side_xf(s, W, D); put(objs, loc, rz)
    # corner posts + door (front) + window (side) with boards
    for sx in (-1, 1):
        for sy in (-1, 1): add(bx((0.14, 0.14, H + 0.3), (sx * (W / 2 + 0.02), sy * (D / 2 + 0.02), (H + 0.3) / 2), wood))
    put(door(0.95, 1.95, M('wood', '#7a5a3b'), wood, 'plank', trim=wood, knob=iron, step=None) + [bx((0.14, 0.04, 0.2), (0.35, -0.04, 1.0), iron)], (-0.8, -D / 2 - 0.02, 0))
    onside(win(0.8, 0.7, wood, M('glass_dark', '#26323a'), wood, boards=True, bm=p1, recess=0.06), 'r', W, D, u=0.4, z=1.1)
    onside(win(0.6, 0.6, wood, M('glass_dark', '#26323a'), wood, recess=0.06), 'f', W, D, u=1.2, z=1.2)
    # tarp roof (sagging) + ropes + tyres
    s = math.atan2(0.6, D + 0.8)
    add(bx((W + 0.9, D + 0.9, 0.05), (0, 0, H + 0.45), tarp, rot=(-s, 0, 0)), bx((W + 0.9, 0.4, 0.05), (0, -D / 2 - 0.2, H + 0.2), tarp_d, rot=(0.7, 0, 0)))
    add(bx((W + 0.5, 0.1, 0.12), (0, -D / 2 - 0.35, H + 0.22), wood), bx((W + 0.5, 0.1, 0.12), (0, D / 2 + 0.35, H + 0.75), wood))
    for x in (-1.6, 0, 1.6): add(bx((0.03, 0.03, 0.6), (x, -D / 2 - 0.4, H - 0.1), rope))
    put(tyre(0.32, 0.11, (0, 0, 0)), (-1.2, 0.4, H + 0.62)); put(tyre(0.32, 0.11, (0, 0, 0)), (1.3, -0.7, H + 0.5)); add(bl(0.25, (0.2, 0.9, H + 0.62), M('stone', '#8a8d8f'), subdiv=1, noise=0.25, seed=3, scale=(1, 1, 0.7)))
    add(cy(0.07, 1.1, (-W / 2 + 0.6, D / 2 - 0.6, H + 1.0), iron, seg=6), cy(0.12, 0.06, (-W / 2 + 0.6, D / 2 - 0.6, H + 1.58), iron, seg=6))
    # stacked pallets / crates by the wall
    for i in range(3): add(bx((1.0, 0.8, 0.12), (W / 2 + 0.7, -0.6 + 0.0, 0.07 + i * 0.2), p1, rot=(0, 0, 0.1 * i)))

@model
def Shack_C():
    W, D, H = 4.2, 3.6, 2.2
    m = begin('Shack_C', perim_coll(W, D, 1.0), ['building'], h=3.5, kind='shack')
    rust = M('rust', '#9b5a36'); rust_d = M('rust_d', '#6e3d26'); grey = M('sheet_grey', '#7a8085'); wood = M('wood_d', '#6f5233'); p1 = M('plank', '#a88455'); p2 = M('plank_g', '#8d8575'); iron = M('iron', '#3b3f44'); cloth = M('cloth', '#c9bba0')
    glass = M('glass_dark', '#26323a')
    f = {'f': [dict(u=0.6, w=1.0, h=1.9, zb=0, asm=door(1.0, 1.9, M('sheet_grey', '#7a8085', metal=0.3), wood, 'panel', trim=rust, knob=iron)), dict(u=-1.2, w=0.8, h=0.7, zb=1.0, asm=win(0.8, 0.7, wood, glass, wood, shut='open', shm=rust, recess=0.1))],
         'r': [dict(u=0.0, w=0.8, h=0.7, zb=1.0, asm=win(0.8, 0.7, wood, glass, wood, bars=iron, recess=0.1))], 'l': [], 'b': []}
    for s in 'fblr':
        L = W if s in 'fb' else D - 0.2
        objs = wall_asm(L, H, 0.14, p1 if s in 'fb' else p2, f.get(s, [])); loc, rz = side_xf(s, W, D); put(objs, loc, rz)
    # corrugated horizontal "stripes" over the lower wall on the sides (scrap)
    for s, L in (('l', D), ('r', D)): 
        objs = sheet_wall(L - 0.4, 1.1, [rust, grey, rust_d], seed=ord(s), wmin=0.8, wmax=1.3); loc, rz = side_xf(s, W, D, off=0.0); put(objs, loc, rz)
    for sx in (-1, 1):
        for sy in (-1, 1): add(bx((0.16, 0.16, H), (sx * (W / 2), sy * (D / 2), H / 2), wood))
    # gabled corrugated roof with ribs
    put(gable(W, D, 1.0, 0.35, 0.4, rust, rust_d, ribs=0.5, rm=iron, thick=0.08), (0, 0, H))
    put(gable_end(W, 0.95, 0.14, p2, z0=H, y=-D / 2 + 0.14), (0, 0, 0)); put(gable_end(W, 0.95, 0.14, p2, z0=H, y=D / 2), (0, 0, 0))
    # lean-to awning in front + stovepipe + junk
    add(bx((2.0, 1.2, 0.05), (1.0, -D / 2 - 0.6, 2.35), grey, rot=(-0.18, 0, 0)), bx((0.08, 0.08, 2.1), (1.95, -D / 2 - 1.1, 1.05), wood), bx((0.08, 0.08, 2.1), (-0.0, -D / 2 - 1.1, 1.05), wood))
    add(cy(0.08, 1.2, (-W / 2 + 0.8, 0.3, H + 1.2), iron, seg=6), cy(0.13, 0.06, (-W / 2 + 0.8, 0.3, H + 1.82), iron, seg=6), cy(0.09, 0.4, (-W / 2 + 0.8, 0.3, H + 0.5), iron, seg=6))
    add(cy(0.35, 0.8, (-W / 2 - 0.7, -D / 2 + 0.4, 0.4), M('blue_barrel', '#3f6f9e'), seg=10), cy(0.35, 0.8, (-W / 2 - 0.7, -D / 2 + 1.2, 0.4), rust, seg=10))
    put(tyre(0.3, 0.1, (0, 0, 0), rot=(PI / 2, 0, 0)), (W / 2 + 0.2, D / 2 - 0.4, 0.3))
    onside(stain(0.6, 1.4), 'f', W, D, u=-1.8, z=H)

@model
def Outhouse():
    W, D, H = 1.3, 1.3, 2.2
    m = begin('Outhouse', [(0, 0, 0.85)], ['building'], h=2.9, kind='outhouse')
    p1 = M('plank', '#a88455'); p2 = M('plank_d', '#8a6a40'); wood = M('wood_d', '#6f5233'); iron = M('iron', '#3b3f44'); roof = M('roof_metal', '#6d7378', metal=0.3); dark = M('glass_dark', '#26211e')
    for s, L in (('f', W), ('b', W), ('l', D), ('r', D)):
        objs = planks(L, H - (0.15 if s in 'fb' else 0.0), 0.2, [p1, p2], seed=ord(s), d=0.07); loc, rz = side_xf(s, W, D); put(objs, loc, rz)
    for sx in (-1, 1):
        for sy in (-1, 1): add(bx((0.1, 0.1, H + 0.2), (sx * (W / 2), sy * (D / 2), (H + 0.2) / 2), wood))
    put(door(0.8, 1.75, M('wood', '#7a5a3b'), wood, 'plank', trim=wood, knob=iron, step=wood) + [bx((0.34, 0.03, 0.1), (0, 0.06, 1.6), dark), bx((0.34, 0.03, 0.04), (0, 0.06, 1.5), dark)], (0, -D / 2 - 0.02, 0))
    # slanted metal roof, vent pipe
    put(shed_roof(W, D, 2.25, 2.6, [roof], 0.2, seed=1))
    add(cy(0.05, 0.6, (0.4, 0.4, 2.9), iron, seg=6))
    add(bl(0.2, (0.9, 0.2, 0.12), M('grass', '#5d7a3a'), subdiv=1, noise=0.3, seed=2, scale=(1.3, 1, 0.5)))

@model
def Generator_Shed():
    W, D, H = 3.4, 2.6, 2.2
    m = begin('Generator_Shed', perim_coll(W, D, 0.9), ['building'], h=3.0, kind='generator')
    olive = M('sheet_olive', '#6f7a55'); olive_d = M('sheet_olive_d', '#566040'); iron = M('iron', '#3b3f44'); steel = M('steel', '#7f878e', metal=0.4); yellow = M('yellow', '#d9b44a'); red = M('red', '#a63a32'); conc = M('concrete', '#9a9892'); glass = M('glass_dark', '#26323a')
    add(bx((W + 0.5, D + 0.5, 0.18), (0, 0, 0.09), conc))
    f = {'f': [dict(u=-0.6, w=1.3, h=1.9, zb=0.18, asm=[bx((1.3, 0.06, 1.9), (0, 0.1, 0.95), olive_d)] + [bx((1.2, 0.03, 0.05), (0, 0.05, 0.3 + 0.18 * k), iron) for k in range(9)] + [bx((0.1, 0.12, 2.0), (-0.7, -0.02, 1.0), iron), bx((0.1, 0.12, 2.0), (0.7, -0.02, 1.0), iron)]), dict(u=1.0, w=0.7, h=0.6, zb=1.1, asm=win(0.7, 0.6, iron, glass, None, bars=iron, recess=0.1))]}
    for s in 'fblr':
        L = W if s in 'fb' else D - 0.1
        objs = wall_asm(L, H, 0.1, olive, f.get(s, []), z0=0.18)
        loc, rz = side_xf(s, W, D); put(objs, loc, rz)
    # corrugation ribs on the sides
    for s, L in (('l', D), ('r', D), ('b', W)):
        objs = sheet_wall(L - 0.1, H - 0.2, [olive, olive_d], seed=ord(s), wmin=1.2, wmax=1.5, z0=0.2); loc, rz = side_xf(s, W, D, off=0.05); put(objs, loc, rz)
    put(shed_roof(W, D, 2.45, 2.75, [olive_d, olive], 0.25, seed=2))
    # exhaust stack with rain cap, cables, fuel drums, warning plate
    add(cy(0.09, 1.6, (W / 2 - 0.6, D / 2 - 0.5, 3.3), iron, seg=8), cy(0.16, 0.05, (W / 2 - 0.6, D / 2 - 0.5, 4.15), iron, seg=8, r2=0.02))
    add(cy(0.3, 0.85, (W / 2 + 0.6, -0.6, 0.42), red, seg=10), cy(0.3, 0.85, (W / 2 + 0.6, 0.2, 0.42), yellow, seg=10), cy(0.29, 0.03, (W / 2 + 0.6, -0.6, 0.86), iron, seg=10))
    add(tb([(-W / 2 - 0.1, 0.2, 0.2), (-W / 2 - 0.7, 0.3, 0.05), (-W / 2 - 1.6, 0.9, 0.05)], [0.04] * 3, iron, seg=5))
    add(bx((0.5, 0.04, 0.4), (-1.6, -D / 2 - 0.0, 1.5), yellow), bx((0.3, 0.02, 0.2), (-1.6, -D / 2 - 0.03, 1.5), iron))

def ribbed_side(L, H, m, pitch=0.46, amp=0.07):
    return corr_panel(L, H, m, pitch=pitch, amp=amp)

def container(name, body, body_d, door_c, tag_col, seed, damaged=False):
    L, Wd, H = 6.06, 2.44, 2.6
    m = begin(name, [(0, -2.2, 1.0), (0, 0, 1.15), (0, 2.2, 1.0)], ['building', 'container'], h=2.9, kind='container')
    iron = M('iron', '#3b3f44'); steel_d = M('steel_d', '#555c62', metal=0.3); rust = M('rust', '#9b5a36'); rust_d = M('rust_d', '#6e3d26')
    add(bx((Wd, L, H - 0.12), (0, 0, H / 2 + 0.01), body_d, bevel=0.0))                       # core
    # ribbed side walls (left/right): panels in the wall-local frame, rotated to face +-X
    for sx in (-1, 1):
        o = [ribbed_side(L - 0.3, H - 0.4, body, pitch=0.46)]; o[0].location = (0, 0, 0.2)
        put(o, (sx * Wd / 2, 0, 0), sx * PI / 2 * 1.0 if False else (-PI / 2 if sx < 0 else PI / 2))
    # roof ribs + top rails and base rails
    for k in range(6): add(bx((Wd - 0.2, 0.1, 0.07), (0, -L / 2 + 0.7 + k * 0.97, H + 0.01), body))
    add(bx((0.12, L, 0.14), (-Wd / 2 + 0.05, 0, H - 0.05), steel_d), bx((0.12, L, 0.14), (Wd / 2 - 0.05, 0, H - 0.05), steel_d), bx((0.14, L, 0.18), (-Wd / 2 + 0.05, 0, 0.1), steel_d), bx((0.14, L, 0.18), (Wd / 2 - 0.05, 0, 0.1), steel_d))
    for sx in (-1, 1):
        for sy in (-1, 1):
            add(bx((0.2, 0.2, 0.2), (sx * (Wd / 2 - 0.05), sy * (L / 2 - 0.1), H - 0.06), iron), bx((0.2, 0.2, 0.2), (sx * (Wd / 2 - 0.05), sy * (L / 2 - 0.1), 0.1), iron))
    # door end (front -Y): two leaves with locking bars
    for sx in (-1, 1):
        add(bx((Wd / 2 - 0.12, 0.1, H - 0.4), (sx * (Wd / 4 - 0.0), -L / 2 - 0.0, H / 2), door_c))
        for k in range(3): add(bx((0.03, 0.03, H - 0.3), (sx * (0.2 + k * 0.28), -L / 2 - 0.08, H / 2), iron)) if False else None
        for k in range(2): add(cy(0.025, H - 0.3, (sx * (0.25 + k * 0.5), -L / 2 - 0.09, H / 2), iron, seg=5))
        add(bx((0.09, 0.07, 0.35), (sx * 0.1, -L / 2 - 0.12, 1.1), steel_d))
    add(bx((Wd - 0.15, 0.08, 0.14), (0, -L / 2 - 0.02, H - 0.2), steel_d), bx((Wd - 0.15, 0.08, 0.14), (0, -L / 2 - 0.02, 0.2), steel_d))
    # back end plain plate
    add(bx((Wd - 0.1, 0.08, H - 0.3), (0, L / 2 + 0.0, H / 2), body_d))
    # tag stripe, rust patches
    onside_ = lambda objs, side, **k: onside(objs, side, Wd, L, **k)
    for sx in ('l', 'r'): onside_(fp([(-1.3, 0), (1.3, 0), (1.3, 0.26), (-1.3, 0.26)], 0.03, 0.0, M('stripe', tag_col)), sx, u=0.2, z=1.6, off=0.07)
    onside_(patch(0.8, 0.5, rust, rust_d, seed=seed), 'r', u=1.0, z=0.7, off=0.07); onside_(patch(0.6, 0.9, rust, rust_d, seed=seed + 3), 'l', u=-1.0, z=1.1, off=0.07)
    if damaged: onside_(patch(1.4, 0.9, M('hole', '#1f1a17'), rust_d, seed=seed + 8), 'r', u=-1.0, z=1.2, off=0.07)

@model
def Container_A(): container('Container_A', M('container_red', '#9a4235'), M('container_red_d', '#6f2f27'), M('container_red_l', '#b35546'), '#d9d4c3', 3, damaged=False)
@model
def Container_B(): container('Container_B', M('container_blue', '#5a7c9c'), M('container_blue_d', '#40586f'), M('container_blue_l', '#6f93b5'), '#d9b44a', 5, damaged=True)

# ---------------------------------------------------------------- wells
@model
def Well_Stone():
    m = begin('Well_Stone', [(0, 0, 1.0)], ['building', 'water'], h=2.7, kind='well')
    st = M('stone', '#8a8d8f'); st_d = M('stone_d', '#62666a'); st_l = M('stone_l', '#aeb1b2'); wood = M('wood_d', '#6f5233'); water = M('water', '#2f5a73'); shake = M('roof_shake', '#6a5340'); rope = M('rope', '#b9a173'); iron = M('iron', '#3b3f44')
    n = 14; R = 0.95
    for row in range(3):
        for i in range(n):
            a = 2 * PI * (i + 0.5 * (row % 2)) / n; mm = (st, st_d, st_l)[(i * 7 + row * 3) % 3]
            add(bx((0.62, 0.42, 0.3), (R * math.cos(a), R * math.sin(a), 0.16 + row * 0.3), mm, rot=(0, 0, a + PI / 2), bevel=0.03))
    add(cy(0.82, 0.05, (0, 0, 0.6), water, seg=14), cy(0.9, 0.04, (0, 0, 0.05), st_d, seg=14))
    for sx in (-1, 1): add(bx((0.12, 0.12, 2.0), (sx * 1.0, 0, 1.55), wood), bx((0.1, 0.1, 0.7), (sx * 1.0, 0.35, 1.2), wood, rot=(0.0, 0.0, 0.0)) if False else bx((0.1, 0.1, 0.1), (sx * 1.0, 0.0, 0.5), wood))
    add(cy(0.09, 2.2, (0, 0, 1.55), wood, seg=8, rot=(0, PI / 2, 0)), bx((0.4, 0.06, 0.06), (1.35, -0.2, 1.55), wood))      # windlass + handle
    add(rod((-0.4, 0, 1.55), (-0.4, 0, 0.75), 0.015, rope, 4), cy(0.17, 0.26, (-0.4, 0, 0.62), wood, r2=0.14, seg=8))
    put(gable(2.6, 1.9, 0.75, 0.2, 0.25, shake, shake, rows=4, rm=wood, thick=0.08), (0, 0, 2.5), PI / 2 if False else 0.0)

@model
def Well_Wood():
    m = begin('Well_Wood', [(0, 0, 0.85)], ['building', 'water'], h=2.6, kind='well')
    wood = M('wood_d', '#6f5233'); wood_l = M('wood', '#9a7449'); water = M('water', '#2f5a73'); shake = M('roof_shake', '#6a5340'); rope = M('rope', '#b9a173'); iron = M('iron', '#3b3f44'); dirt = M('dirt_d', '#4e3b28')
    n = 8; R = 0.78
    for i in range(n):
        a = 2 * PI * i / n; add(bx((0.62, 0.1, 0.8), (R * math.cos(a), R * math.sin(a), 0.4), wood_l if i % 2 else wood, rot=(0, 0, a + PI / 2)))
    add(cy(0.82, 0.12, (0, 0, 0.84), wood_l, seg=8, r2=0.82), cy(0.62, 0.04, (0, 0, 0.55), water, seg=10), bl(1.0, (0, 0, 0.05), dirt, subdiv=1, noise=0.1, seed=2, scale=(1.5, 1.5, 0.3), smooth=True))
    for sx in (-1, 1): add(bx((0.12, 0.12, 1.9), (sx * 0.9, 0, 1.0), wood), beam((sx * 0.9, 0, 0.6), (sx * 0.9, 0.0, 0.6), 0.05, 0.05, wood)) if False else add(bx((0.12, 0.12, 1.9), (sx * 0.9, 0, 1.0), wood))
    add(bx((2.1, 0.1, 0.1), (0, 0, 1.85), wood), cy(0.07, 1.8, (0, 0, 1.55), wood_l, seg=8, rot=(0, PI / 2, 0)), bx((0.06, 0.4, 0.06), (1.05, 0.2, 1.55), wood))
    add(rod((0.0, 0, 1.55), (0.0, 0, 0.8), 0.015, rope, 4), cy(0.16, 0.24, (0.0, 0, 0.68), M('wood_b', '#4e3a2a'), r2=0.13, seg=8))
    put(gable(2.2, 1.7, 0.6, 0.15, 0.2, shake, shake, rows=4, rm=wood, thick=0.07), (0, 0, 1.9), 0.0)

# ====================================================================== COMMERCIAL / FARM / INDUSTRIAL
def ribbed_wall(L, H, m, rib, pitch=0.75, t=0.2, z0=0.0, ribw=0.1, ribt=0.05):
    """cheap corrugated look: slab + thin vertical ribs (wall-local frame, outer y=0)"""
    o = [bx((L, t, H), (0, t / 2, z0 + H / 2), m)]
    n = max(1, int(L / pitch))
    for i in range(n + 1): o.append(bx((ribw, ribt, H), (-L / 2 + i * L / n, -ribt / 2, z0 + H / 2), rib))
    return o

def striped_awning(w, d, drop, ca, cb, n=8, z=0.0):
    """striped fabric awning sloping down away from the wall (wall-local, outer face y=0). top edge at z"""
    o = []; s = math.atan2(drop, d); Ls = math.hypot(d, drop)
    for i in range(n):
        o.append(bx((w / n, Ls, 0.04), (-w / 2 + (i + 0.5) * w / n, -d / 2, z - drop / 2), ca if i % 2 == 0 else cb, rot=(s, 0, 0)))
    o.append(bx((w, 0.04, 0.22), (0, -d, z - drop - 0.08), ca))
    return o

@model
def Shop_Minimart():
    W, D, H, t = 9.0, 6.4, 3.3, 0.3
    m = begin('Shop_Minimart', perim_coll(W, D, 1.2), ['building'], h=4.6, kind='shop')
    wall = M('plaster', '#d9cfae'); base = M('plaster_teal', '#4f7f7a'); trim = M('plaster_d', '#b0a283'); roof = M('concrete', '#a8a59c'); cap = M('concrete_cap', '#cfccc2'); glass = M('glass', '#7fa6b6', metal=0.2); dark = M('glass_dark', '#26323a')
    fm = M('frame_steel', '#555c62'); red = M('red', '#a63a32'); white = M('white', '#e8e6df'); wood = M('wood_d', '#6f5233'); iron = M('iron', '#3b3f44')
    big = dict(u=-1.9, w=4.2, h=1.9, zb=0.8, asm=[bx((4.2, 0.05, 1.9), (0, 0.12, 0.95), glass), bx((0.07, 0.06, 1.9), (-1.0, 0.1, 0.95), fm), bx((0.07, 0.06, 1.9), (1.0, 0.1, 0.95), fm),
                                                    bx((4.4, 0.1, 0.1), (0, -0.02, 1.95), fm), bx((4.4, 0.16, 0.08), (0, -0.07, -0.02), trim), bx((0.1, 0.1, 2.0), (-2.15, -0.02, 0.95), fm), bx((0.1, 0.1, 2.0), (2.15, -0.02, 0.95), fm)])
    brk = dict(u=0.1, w=0, h=0, zb=0, cut=False, asm=[])
    f = {'f': [big, dict(u=2.3, w=1.4, h=2.2, zb=0, asm=[bx((1.2, 0.05, 2.1), (0, 0.12, 1.05), glass), bx((0.1, 0.1, 2.3), (-0.65, -0.02, 1.1), fm), bx((0.1, 0.1, 2.3), (0.65, -0.02, 1.1), fm), bx((1.4, 0.1, 0.1), (0, -0.02, 2.25), fm), bx((0.05, 0.05, 0.6), (0.4, -0.04, 1.0), iron)]),
               dict(u=-4.0, w=0.0, h=0.0, zb=0, cut=False, asm=[])],
         'r': [dict(u=-0.5, w=1.2, h=1.0, zb=1.3, asm=win(1.2, 1.0, fm, dark, trim, bars=iron, recess=0.12))], 'l': [dict(u=0.0, w=1.2, h=1.0, zb=1.3, asm=win(1.2, 1.0, fm, dark, trim, recess=0.12, boards=True, bm=M('plank', '#a88455')))], 'b': [dict(u=-1.5, w=1.0, h=2.0, zb=0, asm=door(1.0, 2.0, M('metal_door', '#6d7378', metal=0.3), fm, 'panel', trim=trim))]}
    shell(W, D, H, t, wall, f)
    band(W, D, 0, 0.55, 0.05, base, t=0.34)
    flat_roof(W, D, H, roof, parapet=0.5, pt=0.24, pm=wall, cap=cap)
    # awning (red/white) over the shop window + sign box on the parapet
    onside(striped_awning(5.4, 1.4, 0.55, red, white, n=10, z=3.05), 'f', W, D, u=-1.9, z=0.0)
    onside([bx((3.6, 0.3, 0.9), (0, -0.15, 0), M('sign_green', '#3f7a4f'), bevel=0.02), bx((3.3, 0.05, 0.55), (0, -0.32, 0.0), M('sign_light', '#efe9d2'))], 'f', W, D, u=-1.9, z=H + 0.9)
    # props out front: crates, bench, vending machine, drums
    for i in range(3): add(bx((0.7, 0.5, 0.4), (-3.6 + (i % 2) * 0.1, -D / 2 - 0.5 - (i // 2) * 0.0, 0.2 + i * 0.4), M('plank', '#a88455'), rot=(0, 0, 0.1 * i)))
    add(bx((0.9, 0.8, 1.9), (W / 2 + 0.55, -1.2, 0.95), red, bevel=0.03), bx((0.6, 0.04, 1.2), (W / 2 + 0.55, -1.62, 1.1), M('glow_sign_dim', '#d8d2b4')), bx((0.5, 0.05, 0.3), (W / 2 + 0.55, -1.62, 0.35), M('iron', '#3b3f44')))
    add(bx((1.6, 0.4, 0.08), (1.0, -D / 2 - 0.5, 0.5), M('plank', '#a88455')), bx((0.08, 0.36, 0.5), (0.4, -D / 2 - 0.5, 0.25), wood), bx((0.08, 0.36, 0.5), (1.6, -D / 2 - 0.5, 0.25), wood))
    onside(ac_unit(), 'r', W, D, u=1.8, z=2.2); put(ac_outdoor(), (-W / 2 + 1.2, D / 2 - 1.0, H + 0.22)); put(antenna(2.4), (W / 2 - 1.0, D / 2 - 1.0, H + 0.22))
    onside(patch(1.6, 1.1, trim, M('brick', '#9c5b45'), seed=31), 'r', W, D, u=-2.2, z=1.9); onside(crack((0, 0, 3.0), (0.3, 0, 1.2), seed=32), 'b', W, D, u=2.4)

@model
def Gas_Station():
    m = begin('Gas_Station', [(-3.9, 5.2, 0.4)], ['building'], h=5.8, kind='gas_station')   # replaced below
    CW, CD = 10.5, 6.2; cc = (0.0, -1.2)
    conc = M('concrete', '#a8a59c'); conc_d = M('concrete_d', '#74726d'); red = M('red', '#a63a32'); white = M('white', '#e8e6df'); steel = M('steel', '#aab0b5', metal=0.3); steel_d = M('steel_d', '#555c62', metal=0.3); iron = M('iron', '#3b3f44')
    wall = M('plaster', '#e0d8c2'); glass = M('glass', '#7fa6b6', metal=0.2); dark = M('glass_dark', '#26323a'); yellow = M('yellow', '#d9b44a'); roof = M('concrete_cap', '#8a8882')
    cols = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = cc[0] + sx * (CW / 2 - 1.1), cc[1] + sy * (CD / 2 - 0.8); add(cy(0.28, 4.3, (x, y, 2.15), conc, seg=10), cy(0.36, 0.3, (x, y, 0.15), conc_d, seg=10), cy(0.34, 0.2, (x, y, 4.2), conc_d, seg=10)); cols.append((x, y, 0.4))
    # canopy: slab + red/white fascia + lights underneath
    add(bx((CW, CD, 0.35), (cc[0], cc[1], 4.5), roof, bevel=0.02))
    add(bx((CW + 0.2, CD + 0.2, 0.55), (cc[0], cc[1], 4.85), white, bevel=0.0), bx((CW + 0.25, CD + 0.25, 0.14), (cc[0], cc[1], 4.82), red))
    add(bx((CW + 0.25, 0.06, 0.12), (cc[0], cc[1] - CD / 2 - 0.12, 5.05), red), bx((CW - 0.5, CD - 0.5, 0.08), (cc[0], cc[1], 5.2), conc_d))
    for x in (-3.0, 0.0, 3.0): add(bx((0.8, 0.3, 0.05), (cc[0] + x, cc[1] + 0.0, 4.3), GL()))
    # island + 2 pumps
    add(bx((1.2, 3.8, 0.22), (cc[0] - 2.4, cc[1], 0.11), conc, bevel=0.03), bx((1.2, 3.8, 0.22), (cc[0] + 2.4, cc[1], 0.11), conc, bevel=0.03))
    pumps = []
    for k, px in enumerate((-2.4, 2.4)):
        for py in (-0.9, 0.9):
            x, y = cc[0] + px, cc[1] + py
            add(bx((0.62, 0.5, 1.5), (x, y, 0.22 + 0.75), red if k == 0 else M('red_d', '#7b2a26'), bevel=0.04), bx((0.64, 0.52, 0.34), (x, y, 1.65), white), bx((0.5, 0.04, 0.22), (x, y - 0.27, 1.65), dark), bx((0.2, 0.06, 0.3), (x + 0.36, y - 0.1, 1.2), iron),
                tb([(x + 0.36, y, 1.25), (x + 0.5, y + 0.1, 0.9), (x + 0.45, y + 0.2, 0.5)], [0.025] * 3, iron, seg=5))
            pumps.append((x, y, 0.4))
    # kiosk
    KW, KD, KH = 4.4, 3.4, 3.1; kc = (-1.0, 4.6)
    kf = {'f': [dict(u=-0.8, w=2.4, h=1.6, zb=0.9, asm=[bx((2.4, 0.05, 1.6), (0, 0.12, 0.8), glass), bx((0.07, 0.06, 1.6), (0, 0.1, 0.8), steel_d), bx((2.6, 0.1, 0.1), (0, -0.02, 1.65), steel_d), bx((2.7, 0.2, 0.08), (0, -0.08, -0.02), wall)]),
                dict(u=1.4, w=0.95, h=2.1, zb=0, asm=door(0.95, 2.1, M('metal_door', '#6d7378', metal=0.3), steel_d, 'panel', trim=steel_d))], 'r': [dict(u=0.0, w=0.9, h=0.8, zb=1.3, asm=win(0.9, 0.8, steel_d, dark, None, bars=iron, recess=0.1))], 'l': [], 'b': []}
    shell(KW, KD, KH, 0.26, wall, kf, kc)
    band(KW, KD, 0, 0.45, 0.05, conc_d, kc, t=0.3); flat_roof(KW, KD, KH, roof, parapet=0.35, pt=0.22, pm=wall, cap=conc, c=kc)
    add(bx((KW + 0.3, 0.9, 0.12), (kc[0], kc[1] - KD / 2 - 0.45, 3.0), red, rot=(0.12, 0, 0)))
    # tall price sign pole with plain sign plates
    sx_, sy_ = 5.6, -1.2
    add(cy(0.14, 7.0, (sx_, sy_, 3.5), steel_d, seg=8), bx((1.6, 0.25, 1.9), (sx_, sy_, 6.4), white, bevel=0.03), bx((1.7, 0.28, 0.5), (sx_, sy_, 7.05), red), bx((1.3, 0.04, 0.34), (sx_, sy_ - 0.14, 6.7), yellow), bx((1.3, 0.04, 0.34), (sx_, sy_ - 0.14, 6.2), M('glow_sign_dim', '#d8d2b4')))
    # drums, tyres, oil can rack
    add(cy(0.3, 0.85, (-5.3, 4.0, 0.42), red, seg=10), cy(0.3, 0.85, (-5.3, 4.7, 0.42), M('blue_barrel', '#3f6f9e'), seg=10), cy(0.3, 0.85, (-5.9, 4.3, 0.42), M('rust', '#9b5a36'), seg=10))
    put(tyre(0.32, 0.11, (0, 0, 0)), (1.6, 6.0, 0.13)); put(tyre(0.32, 0.11, (0, 0, 0)), (1.6, 6.0, 0.35))
    m.collider = cols + pumps + perim_coll(KW, KD, 1.0, kc[0], kc[1]) + [(sx_, sy_, 0.3)]

@model
def Garage_Workshop():
    W, D, H, t = 8.2, 7.0, 3.8, 0.28
    m = begin('Garage_Workshop', perim_coll(W, D, 1.2), ['building'], h=5.0, kind='workshop')
    blk = M('concrete_block', '#a39f94'); blk_d = M('concrete_block_d', '#85817a'); steel = M('steel', '#7f878e', metal=0.4); steel_d = M('steel_d', '#555c62', metal=0.4); iron = M('iron', '#3b3f44'); roof = M('roof_metal', '#6d7378', metal=0.3); rust = M('rust', '#9b5a36'); glass = M('glass_dark', '#26323a')
    door_asm = [bx((3.6, 0.1, 3.0), (0, 0.15, 1.5), M('metal_door', '#8c9096', metal=0.3))] + [bx((3.5, 0.05, 0.06), (0, 0.08, 0.1 + k * 0.25), steel_d) for k in range(12)] + \
               [bx((0.2, 0.14, 3.2), (-1.9, -0.02, 1.6), steel_d), bx((0.2, 0.14, 3.2), (1.9, -0.02, 1.6), steel_d), bx((4.0, 0.14, 0.25), (0, -0.02, 3.15), steel_d), bx((0.4, 0.08, 0.1), (0, 0.04, 0.3), iron)]
    f = {'f': [dict(u=-0.9, w=3.7, h=3.05, zb=0, asm=door_asm), dict(u=2.7, w=0.95, h=2.0, zb=0, asm=door(0.95, 2.0, rust, steel_d, 'panel', trim=steel_d, step=blk_d)), dict(u=2.7, w=0.0, h=0, zb=0, cut=False)],
         'r': [dict(u=-1.0, w=1.6, h=0.9, zb=1.8, asm=win(1.6, 0.9, steel_d, glass, None, bars=iron, recess=0.12)), dict(u=1.5, w=1.6, h=0.9, zb=1.8, asm=win(1.6, 0.9, steel_d, glass, None, recess=0.12, boards=True, bm=M('plank', '#a88455')))], 'l': [dict(u=0.0, w=1.6, h=0.9, zb=1.8, asm=win(1.6, 0.9, steel_d, glass, None, bars=iron, recess=0.12))], 'b': []}
    f['f'] = [x for x in f['f'] if x.get('cut', True)]
    shell(W, D, H, t, blk, f)
    band(W, D, 0, 0.5, 0.05, blk_d, t=0.32); band(W, D, H - 0.25, 0.25, 0.08, blk_d, t=0.32)
    # painted stripe + low-pitch corrugated gable roof
    onside([bx((W - 0.6, 0.03, 0.3), (0, -0.02, 0), M('stripe_yellow', '#d9b44a'))], 'f', W, D, z=H - 0.8)
    put(gable(W, D, 1.05, 0.35, 0.5, roof, M('roof_metal_d', '#585d62', metal=0.3), ribs=0.5, rm=iron, thick=0.08), (0, 0, H))
    put(gable_end(W, 1.0, t, blk, z0=H, y=-D / 2 + t), (0, 0, 0)); put(gable_end(W, 1.0, t, blk, z0=H, y=D / 2), (0, 0, 0))
    # tyre stack, drums, bench, oil stain, hanging sign board
    for i in range(4): put(tyre(0.34, 0.12, (0, 0, 0)), (W / 2 + 0.9, -D / 2 + 0.7, 0.13 + i * 0.22))
    add(cy(0.3, 0.85, (W / 2 + 0.8, 0.3, 0.42), M('blue_barrel', '#3f6f9e'), seg=10), cy(0.3, 0.85, (W / 2 + 0.8, 1.0, 0.42), rust, seg=10))
    add(bl(1.0, (-0.9, -D / 2 - 1.3, 0.01), M('oil', '#2a2623'), subdiv=1, noise=0.2, seed=3, scale=(1.5, 1.0, 0.02), smooth=True))
    add(bx((2.0, 0.08, 0.7), (-3.2, -D / 2 - 0.5, 3.4), M('sign_yellow', '#d9b44a')), bx((0.05, 0.05, 0.6), (-4.1, -D / 2 - 0.3, 3.3), iron), bx((0.05, 0.05, 0.6), (-2.3, -D / 2 - 0.3, 3.3), iron))
    put(chimney(0.6, 1.2, blk_d, blk), (-W / 2 + 1.2, D / 2 - 1.2, H + 0.3)); put(ac_outdoor(), (W / 2 - 1.2, 0, H + 0.3))
    onside(patch(1.3, 0.9, blk_d, M('brick', '#9c5b45'), seed=41), 'b', W, D, u=1.0, z=1.6)

@model
def Warehouse_A():
    W, D, H = 15.0, 10.5, 5.4
    m = begin('Warehouse_A', perim_coll(W, D, 1.4), ['building'], h=7.3, kind='warehouse')
    sheet = M('sheet_beige', '#b5ac98'); rib = M('sheet_beige_d', '#9a917d'); base = M('concrete', '#9a9892'); steel = M('steel_d', '#555c62', metal=0.4); iron = M('iron', '#3b3f44'); roof = M('roof_metal', '#7a8085', metal=0.3); roof_d = M('roof_metal_d', '#5f656a', metal=0.3)
    rust = M('rust', '#9b5a36'); glass = M('glass_dark', '#26323a'); yellow = M('yellow', '#d9b44a'); door_m = M('metal_door', '#6d7378', metal=0.3)
    for s in 'fblr':
        L = W if s in 'fb' else D - 0.4
        objs = ribbed_wall(L, H - 1.0, sheet, rib, 0.8, t=0.25, z0=1.0); loc, rz = side_xf(s, W, D); put(objs, loc, rz)
    for s in 'fblr':
        L = W if s in 'fb' else D - 0.4
        objs = [bx((L, 0.3, 1.0), (0, 0.15, 0.5), base)]; loc, rz = side_xf(s, W, D); put(objs, loc, rz)
    # big sliding door on the front + rail, pedestrian door, loading dock with ramp on the side
    onside([bx((5.0, 0.18, 4.2), (0, -0.09, 2.1), door_m)] + [bx((0.08, 0.05, 4.0), (-2.2 + k * 0.88, -0.2, 2.1), steel) for k in range(6)] + [bx((5.6, 0.15, 0.18), (0, -0.2, 4.35), steel), bx((5.6, 0.12, 0.1), (1.5, -0.14, 4.3), iron), bx((0.3, 0.1, 0.5), (-2.2, -0.2, 1.0), yellow)], 'f', W, D, u=-2.5, off=0.0)
    onside(door(1.0, 2.1, door_m, steel, 'panel', trim=steel, step=base), 'f', W, D, u=3.2, off=0.0)
    onside([bx((6.0, 1.6, 1.1), (0, -0.8, 0.55), base), bx((6.0, 0.14, 0.1), (0, -1.6, 1.1), yellow)], 'r', W, D, u=-1.0)
    onside([bx((2.6, 0.18, 3.0), (0, -0.09, 1.5), door_m), bx((2.8, 0.2, 0.14), (0, -0.1, 3.05), steel)] + [bx((0.06, 0.05, 2.9), (-1.0 + k * 0.5, -0.2, 1.5), steel) for k in range(5)], 'r', W, D, u=-1.0, z=1.1, off=0.0)
    # high clerestory windows
    for s, us in (('l', (-3, -1, 1, 3)), ('r', (3.4,)), ('b', (-5, -2.5, 0, 2.5, 5))):
        for u in us: onside(win(1.4, 0.7, steel, glass, None, recess=0.1, f=0.05), s, W, D, u=u, z=4.0)
    # gable roof with ribs + ridge vent + skylight strips + gable ends
    put(gable(W, D, 2.3, 0.5, 0.6, roof, roof_d, ribs=0.9, rm=steel, thick=0.1), (0, 0, H))
    put(gable_end(W, 2.2, 0.25, sheet, z0=H, y=-D / 2 + 0.25), (0, 0, 0)); put(gable_end(W, 2.2, 0.25, sheet, z0=H, y=D / 2), (0, 0, 0))
    add(bx((1.0, D - 1.0, 0.4), (0, 0, H + 2.5), steel, bevel=0.02), bx((1.2, D - 0.8, 0.08), (0, 0, H + 2.74), roof_d))
    add(*[bx((1.2, 1.6, 0.06), (sx * 3.8, y, H + 0.4 + 2.3 * (1 - 3.8 / (W / 2 + 0.5)) - 0.0), M('skylight', '#9fb3b8')) for sx in () for y in ()])
    # pallets, barrels, forklift-ish crates outside
    for i in range(6): add(bx((1.1, 1.1, 0.14), (-W / 2 - 1.6, -D / 2 + 1.2 + (i % 3) * 1.2, 0.09 + (i // 3) * 0.7), M('plank', '#a88455')), bx((0.9, 0.9, 0.5), (-W / 2 - 1.6, -D / 2 + 1.2 + (i % 3) * 1.2, 0.4 + (i // 3) * 0.7), M('cloth', '#c9bba0'), bevel=0.03))
    for i in range(4): add(cy(0.3, 0.85, (W / 2 + 1.5, D / 2 - 1.2 - i * 0.7, 0.42), (M('red', '#a63a32'), rust, M('blue_barrel', '#3f6f9e'), M('green', '#4f8a4a'))[i], seg=10))
    onside(patch(2.0, 1.6, rib, rust, seed=51), 'l', W, D, u=1.5, z=2.5); onside(stain(1.0, 3.0), 'l', W, D, u=-2.5, z=5.0)

def gambrel(W, D, hk, hr, kx, ox, oy, m, m2, thick=0.1, ridge_m=None, z=0.0):
    """barn roof: eave at x=+-(W/2+ox), knee at x=+-kx z=hk, ridge z=hr"""
    o = []; a = W / 2 + ox
    for s in (1, -1):
        for (x0, z0, x1, z1, mm) in ((a, 0.0, kx, hk, m), (kx, hk, 0.0, hr, m2)):
            p0 = (s * x0, 0, z0); p1 = (s * x1, 0, z1); v = Vector(p1) - Vector(p0); ang = math.atan2(v.z, v.x)
            o.append(bx((v.length + 0.08, D + 2 * oy, thick), ((p0[0] + p1[0]) / 2, 0, (p0[2] + p1[2]) / 2 + thick / 2), mm, rot=(0, -ang, 0)))
    o.append(cy(0.14, D + 2 * oy + 0.05, (0, 0, hr + 0.05), ridge_m or m2, seg=6, rot=(PI / 2, 0, 0)))
    return at(o, (0, 0, z))

@model
def Barn():
    W, D, H = 9.0, 12.0, 4.0
    m = begin('Barn', perim_coll(W, D, 1.5), ['building'], h=8.0, kind='barn')
    red = M('barn_red', '#8e3d33'); red_d = M('barn_red_d', '#6f2f27'); white = M('white', '#e8e6df'); wood = M('wood_d', '#5a4230'); roof = M('roof_metal', '#7a8085', metal=0.3); roof2 = M('roof_metal_d', '#5f656a', metal=0.3); iron = M('iron', '#3b3f44'); stone = M('stone_d', '#62666a'); hay = M('hay', '#c9aa55')
    for s in 'fblr':
        L = W if s in 'fb' else D - 0.3
        objs = planks(L, H, 0.28, [red, red_d, red], seed=ord(s), d=0.12, jitter=0.0); loc, rz = side_xf(s, W, D); put(objs, loc, rz)
    for s in 'fblr':
        L = W if s in 'fb' else D - 0.3
        put([bx((L, 0.16, 0.45), (0, 0.04, 0.22), stone)], *side_xf(s, W, D))
    # gambrel roof + gable end (pentagon) front/back
    pent = [(-W / 2, 0), (W / 2, 0), (W / 2 - 0.0, 0.0), (3.0, 2.2), (0, 3.7), (-3.0, 2.2)]
    put(gambrel(W, D, 2.2, 3.7, 3.0, 0.5, 0.7, roof, roof2, z=H), (0, 0, 0))
    for y in (-D / 2 + 0.12, D / 2 + 0.0): put(fp([(-W / 2, 0), (W / 2, 0), (3.0 * 0.98, 2.15), (0, 3.62), (-3.0 * 0.98, 2.15)], 0.14, y, red, z=H), (0, 0, 0))
    # big sliding doors w/ white trim and a Z brace (no X), hayloft door, lamp
    onside([bx((3.4, 0.12, 3.3), (0, -0.06, 1.65), red_d), bx((3.7, 0.16, 0.18), (0, -0.07, 3.35), white), bx((0.18, 0.16, 3.4), (-1.78, -0.07, 1.7), white), bx((0.18, 0.16, 3.4), (1.78, -0.07, 1.7), white), bx((0.12, 0.16, 3.3), (0, -0.09, 1.65), white),
            beam((-1.5, -0.1, 0.3), (-0.2, -0.1, 3.0), 0.0, 0.18, white) if False else beam((-1.6, -0.12, 0.35), (-0.15, -0.12, 3.0), 0.14, 0.06, white), beam((0.15, -0.12, 0.35), (1.6, -0.12, 3.0), 0.14, 0.06, white)], 'f', W, D, u=0.0)
    onside([bx((1.3, 0.14, 1.5), (0, -0.07, 0), red_d), bx((1.5, 0.18, 0.14), (0, -0.08, 0.8), white), bx((1.5, 0.18, 0.14), (0, -0.08, -0.8), white), bx((0.14, 0.18, 1.6), (-0.7, -0.08, 0), white), bx((0.14, 0.18, 1.6), (0.7, -0.08, 0), white)], 'f', W, D, u=0.0, z=H + 1.9, off=0.0)
    onside([bx((0.08, 0.5, 0.08), (0, -0.25, 0), iron), bx((0.5, 0.08, 0.06), (0, -0.5, 0.0), iron)], 'f', W, D, u=0.0, z=H + 3.2) if False else None
    for s, us in (('l', (-3.5, -0.5, 2.5)), ('r', (-3.5, -0.5, 2.5))): 
        for u in us: onside(win(0.9, 0.7, white, M('glass_dark', '#26323a'), None, recess=0.1, f=0.08), s, W, D, u=u, z=2.3)
    # hay bales + wheelbarrow + trough
    for i in range(5): add(bx((0.9, 0.5, 0.5), (W / 2 + 0.8 + 0.1 * (i % 2), -2.5 + (i % 3) * 1.0, 0.25 + (i // 3) * 0.5), hay, rot=(0, 0, 0.1 * i), bevel=0.04), bx((0.92, 0.04, 0.52), (W / 2 + 0.8 + 0.1 * (i % 2), -2.5 + (i % 3) * 1.0, 0.27 + (i // 3) * 0.5), wood, rot=(0, 0, 0.1 * i)))
    add(bx((1.8, 0.5, 0.5), (-W / 2 - 1.1, -3.0, 0.3), wood), bx((1.6, 0.34, 0.1), (-W / 2 - 1.1, -3.0, 0.52), M('water', '#4b86a8')))
    onside(patch(1.8, 1.3, red_d, wood, seed=61), 'r', W, D, u=2.0, z=2.0); onside(crack((0, 0, 3.8), (0.3, 0, 0.8), seed=62), 'l', W, D, u=3.5)

@model
def Farmhouse():
    W, D, H, t = 9.0, 7.0, 3.0, 0.3
    m = begin('Farmhouse', perim_coll(W, D, 1.2), ['building'], h=6.2, kind='house')
    cream = M('plaster', '#ece3cd'); trim = M('plaster_w', '#f1eee4'); roof = M('roof_shingle', '#7b4a3a'); roof2 = M('roof_shingle_d', '#66392d'); wood = M('wood_d', '#6a4a33'); glass = M('glass_dark', '#33444d'); green = M('shutter_green', '#4f7a5a'); stone = M('stone', '#8a8d8f')
    w_ = lambda u, w=1.0, h=1.4, zb=0.9, **k: dict(u=u, w=w, h=h, zb=zb, asm=win(w, h, trim, glass, trim, recess=0.12, mull=True, shut='open', shm=green, **k))
    f = {'f': [dict(u=0.0, w=1.1, h=2.2, zb=0, asm=door(1.1, 2.2, wood, trim, 'panel', trim=M('wood', '#8a623f'), step=stone)), w_(-2.4), w_(2.4), w_(-3.7, 0.9, 1.3), w_(3.7, 0.9, 1.3)], 'r': [w_(-1.2), w_(1.6)], 'l': [w_(-1.2), w_(1.6)], 'b': [w_(-2.2), w_(0.0, 1.0, 2.2, 0.0), w_(2.2)]}
    f['b'][1] = dict(u=0.0, w=1.0, h=2.1, zb=0, asm=door(1.0, 2.1, wood, trim, 'plank', step=stone))
    shell(W, D, H, t, cream, f)
    for k in range(7): add(bx((W + 0.04, D + 0.04, 0.03), (0, 0, 0.55 + k * 0.4), M('siding', '#e0d6bf')) if False else bx((W + 0.04, 0.02, 0.03), (0, -D / 2 - 0.01, 0.55 + k * 0.4), M('siding', '#d8cdb5')))
    band(W, D, 0, 0.45, 0.04, stone, t=0.34)
    put(gable(W, D, 3.0, 0.5, 0.45, roof, roof2, rows=8, rm=roof2), (0, 0, H))
    put(gable_end(W, 2.95, t, cream, z0=H, y=-D / 2 + t), (0, 0, 0)); put(gable_end(W, 2.95, t, cream, z0=H, y=D / 2), (0, 0, 0))
    put(win(0.9, 1.0, trim, glass, trim, recess=0.1, shut='open', shm=green), (0, -D / 2, H + 0.5))
    # dormers on the back + chimney
    put(chimney(0.8, 1.6, M('brick', '#9c5b45'), cap=M('stone_d', '#62666a')), (W / 2 - 1.6, 0.0, H + 1.3))
    # porch: deck + posts + railing + shed roof
    pw = W - 1.0; add(bx((pw, 2.0, 0.16), (0, -D / 2 - 1.0, 0.14), M('plank', '#a88455')))
    add(bx((pw + 0.4, 2.3, 0.12), (0, -D / 2 - 1.05, 2.9), roof, rot=(0.08, 0, 0)), bx((pw + 0.4, 0.14, 0.2), (0, -D / 2 - 2.18, 2.7), trim))
    for x in np_linspace(-pw / 2 + 0.15, pw / 2 - 0.15, 5): add(bx((0.14, 0.14, 2.7), (x, -D / 2 - 1.95, 1.5), trim)); add(bx((0.05, 0.05, 0.8), (x, -D / 2 - 1.95, 0.6), trim)) if False else None
    add(bx((pw - 0.4, 0.06, 0.06), (0, -D / 2 - 1.95, 0.95), trim), bx((pw - 0.4, 0.06, 0.06), (0, -D / 2 - 1.95, 0.45), trim))
    put(steps(1.8, 3, 0.15, 0.35, stone), (0, -D / 2 - 2.0, 0.0))
    # porch swing + mailbox + a water barrel
    add(bx((1.3, 0.4, 0.07), (2.6, -D / 2 - 1.3, 0.55), M('wood', '#9a7449')), bx((0.03, 0.03, 1.4), (1.95, -D / 2 - 1.3, 1.8), M('iron', '#3b3f44')), bx((0.03, 0.03, 1.4), (3.25, -D / 2 - 1.3, 1.8), M('iron', '#3b3f44')))
    add(bx((0.1, 0.1, 1.0), (-W / 2 - 0.9, -D / 2 - 1.8, 0.5), wood), bx((0.4, 0.22, 0.24), (-W / 2 - 0.9, -D / 2 - 1.8, 1.1), M('metal_box', '#555c62')))
    onside(patch(1.5, 1.2, trim, cream, seed=7), 'r', W, D, u=0.2, z=1.8)
    onside(vine((-3.0, 0, 0.2), (-3.4, 0, 3.0), seed=2), 'l', W, D)

def np_linspace(a, b, n): return [a + (b - a) * i / (n - 1) for i in range(n)]

# ====================================================================== GREENHOUSE / TOWERS / SILO
@model
def Greenhouse_Ruined():
    W, D, H = 7.2, 4.6, 2.3
    m = begin('Greenhouse_Ruined', perim_coll(W, D, 1.0), ['building'], h=3.6, kind='greenhouse')
    frame = M('frame_white', '#cfcbbd'); frame_d = M('frame_rust', '#8d6f55'); glass = M('glass_pane', '#a9cfd9', rough=0.2); glass_d = M('glass_pane_d', '#7fa6b4', rough=0.2); brick = M('brick', '#9c5b45'); brick_d = M('brick_d', '#774434')
    leaf = M('leaf', '#4d7a38'); leaf_d = M('leaf_d', '#3b5f2c'); leaf_l = M('leaf_l', '#6e9a45'); dirt = M('dirt_d', '#4e3b28'); wood = M('wood_d', '#6f5233'); pot = M('pot', '#a8553d')
    rnd = random.Random(7)
    # brick base wall + dirt floor
    band(W, D, 0, 0.5, 0, brick, t=0.28); add(bx((W - 0.5, D - 0.5, 0.08), (0, 0, 0.04), dirt))
    for k in range(8): add(bx((0.3, 0.3, 0.12), (rnd.uniform(-W / 2, W / 2), rnd.uniform(-D / 2, D / 2) if False else -D / 2 + 0.1, 0.25 + 0.05 * (k % 3)), brick_d, rot=(0, 0, rnd.random()))) if False else None
    # posts + glazing bars
    nx = 5; ny = 3
    for i in range(nx + 1):
        x = -W / 2 + i * W / nx
        for y in (-D / 2, D / 2): add(bx((0.07, 0.07, H), (x, y, 0.5 + (H - 0.5) / 2), frame if i % 2 == 0 else frame_d))
    for j in range(1, ny):
        y = -D / 2 + j * D / ny
        for x in (-W / 2, W / 2): add(bx((0.07, 0.07, H), (x, y, 0.5 + (H - 0.5) / 2), frame))
    add(bx((W, 0.08, 0.08), (0, -D / 2, H), frame), bx((W, 0.08, 0.08), (0, D / 2, H), frame), bx((0.08, D, 0.08), (-W / 2, 0, H), frame), bx((0.08, D, 0.08), (W / 2, 0, H), frame))
    # glass panes (some missing / broken)
    def pane(x, y, z, sx, sy, sz, key):
        if rnd.random() < 0.38: return
        add(bx((sx, sy, sz), (x, y, z), glass if key % 2 else glass_d))
    for i in range(nx):
        x = -W / 2 + (i + 0.5) * W / nx
        for y in (-D / 2, D / 2): pane(x, y, 1.4, W / nx - 0.1, 0.025, 1.7, i + (1 if y > 0 else 0))
    for j in range(ny):
        y = -D / 2 + (j + 0.5) * D / ny
        for x in (-W / 2, W / 2): pane(x, y, 1.4, 0.025, D / ny - 0.1, 1.7, j)
    # gable roof of glass on frames (ridge along X)
    rh = 1.3; a = D / 2 + 0.1; phi = math.atan2(rh, a); Ls = math.hypot(a, rh)
    for s in (1, -1):
        pan = [bx((0.07, 0.07, 0.0001), (0, 0, 0), frame)] if False else []
        for i in range(nx + 1): pan.append(bx((0.06, Ls, 0.06), (-W / 2 + i * W / nx, Ls / 2, 0.0), frame))
        for i in range(nx):
            for j in range(2):
                if rnd.random() < 0.45: continue
                pan.append(bx((W / nx - 0.1, Ls / 2 - 0.1, 0.02), (-W / 2 + (i + 0.5) * W / nx, (j + 0.5) * Ls / 2, 0.0), glass if (i + j) % 2 else glass_d))
        mt = Matrix.Translation((0, 0, H)) @ Matrix.Rotation((PI + phi) if s > 0 else -phi, 4, 'X')
        put(pan, mtx=mt)
    add(bx((W + 0.1, 0.1, 0.1), (0, 0, H + rh), frame))
    # plants inside, vines over the frame, fallen frame piece, shards on the ground
    for k in range(9):
        add(bl(0.4 + rnd.random() * 0.3, (rnd.uniform(-W / 2 + 0.6, W / 2 - 0.6), rnd.uniform(-D / 2 + 0.6, D / 2 - 0.6), 0.4), (leaf, leaf_d, leaf_l)[k % 3], subdiv=1, noise=0.3, seed=k, scale=(1, 1, 0.9)))
    for k in range(6): add(cy(0.2, 0.25, (-2.5 + k * 1.0, 0.0, 0.14), pot, r2=0.15, seg=8))
    for k in range(7): add(bl(0.3, (W / 2 - 0.4, -D / 2 + 0.4 + k * 0.7, 1.0 + (k % 3) * 0.4), leaf, subdiv=1, noise=0.35, seed=k + 20, scale=(0.5, 1, 1.0)))
    add(bx((0.07, 0.07, 2.4), (W / 2 + 0.6, 0.3, 0.9), frame, rot=(0, 0.9, 0.3)), bx((1.0, 0.8, 0.025), (W / 2 + 0.6, -1.3, 0.02), glass, rot=(0, 0, 0.5)), bx((0.7, 0.6, 0.025), (W / 2 + 1.3, 0.8, 0.02), glass_d, rot=(0, 0, 1.0)))
    add(bx((1.3, 0.8, 0.3), (-W / 2 + 1.0, 0.0, 0.7), wood), bx((1.2, 0.7, 0.05), (-W / 2 + 1.0, 0.0, 0.88), dirt))     # potting bench
    put(win(1.0, 1.6, frame_d, glass_d, None, recess=0.0, f=0.07, boards=True, bm=wood), (1.2, -D / 2 - 0.02, 0.5)) if False else None
    put(door(0.9, 1.9, frame_d, frame_d, 'plank', trim=frame_d, knob=False), (-1.4, -D / 2 - 0.0, 0.0))

@model
def Water_Tower():
    m = begin('Water_Tower', [(sx * 1.55, sy * 1.55, 0.45) for sx in (-1, 1) for sy in (-1, 1)], ['building', 'tower'], h=12.0, kind='tower')
    steel = M('steel', '#8a9aa3', metal=0.4); steel_d = M('steel_d', '#555c62', metal=0.4); rust = M('rust', '#9b5a36'); tank = M('tank_blue', '#8fa6b2', metal=0.3); tank_d = M('tank_blue_d', '#6f8794', metal=0.3); conc = M('concrete', '#9a9892'); iron = M('iron', '#3b3f44')
    base = 1.75; top = 1.35; H = 7.0
    for sx in (-1, 1):
        for sy in (-1, 1):
            add(rod((sx * base, sy * base, 0.0), (sx * top, sy * top, H), 0.12, steel_d, 6), bx((0.6, 0.6, 0.35), (sx * base, sy * base, 0.17), conc))
    for z in (2.4, 4.7, H - 0.15):
        r = base - (base - top) * z / H
        for (a, b) in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))):
            add(rod((a[0] * r, a[1] * r, z), (b[0] * r, b[1] * r, z), 0.06, steel, 5))
    for k, (z0, z1) in enumerate(((0.4, 2.4), (2.4, 4.7), (4.7, H - 0.15))):
        r0 = base - (base - top) * z0 / H; r1 = base - (base - top) * z1 / H
        for i, (a, b) in enumerate((((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1)))):
            if (i + k) % 2: add(rod((a[0] * r0, a[1] * r0, z0), (b[0] * r1, b[1] * r1, z1), 0.035, rust, 4))
            else: add(rod((b[0] * r0, b[1] * r0, z0), (a[0] * r1, a[1] * r1, z1), 0.035, rust, 4))
    # platform + tank
    add(cy(2.3, 0.2, (0, 0, H + 0.1), steel_d, seg=14), cy(2.4, 0.06, (0, 0, H + 0.23), iron, seg=14))
    add(lt([(2.05, H + 0.2), (2.15, H + 0.5), (2.15, H + 3.1), (2.05, H + 3.3), (1.4, H + 3.75), (0.5, H + 4.1), (0.45, H + 4.3), (0.01, H + 4.3)], (0, 0, 0), tank, seg=16))
    for z in (H + 0.9, H + 1.9, H + 2.8): add(cy(2.2, 0.1, (0, 0, z), tank_d, seg=16))
    add(cy(0.12, 0.5, (0, 0, H + 4.4), steel_d, seg=8), cy(0.2, 0.06, (0, 0, H + 4.62), iron, seg=8))
    # railing, ladder, pipe, rust streaks
    for k in range(14): add(bx((0.04, 0.04, 0.8), (2.25 * math.cos(2 * PI * k / 14), 2.25 * math.sin(2 * PI * k / 14), H + 0.7), iron))
    add(tb([(2.35, 0.0, H + 1.1), (2.35, 0.0, H + 1.1)], [0.0, 0.0], iron, cap=False) if False else cy(0.03, 0.0001, (0, 0, 0), iron))
    for i in range(int((H + 0.6) / 0.35)): add(bx((0.5, 0.05, 0.05), (0.0, -1.78 + (1.75 - 1.55) * 0 - 0.1 * 0, 0.4 + i * 0.35), iron)) if False else None
    ly = -1.95
    add(bx((0.06, 0.06, H + 0.5), (-0.28, ly, (H + 0.5) / 2), iron), bx((0.06, 0.06, H + 0.5), (0.28, ly, (H + 0.5) / 2), iron))
    for i in range(int((H + 0.3) / 0.36)): add(bx((0.56, 0.04, 0.04), (0, ly, 0.5 + i * 0.36), iron))
    add(cy(0.18, H, (0.0, 1.25, H / 2), steel, seg=8) if False else cy(0.12, H - 0.5, (1.2, 1.9, (H - 0.5) / 2 + 0.2), steel, seg=8))
    onside_ = lambda objs, **k: put(objs, k.get('loc', (0, 0, 0)))
    for k, a in enumerate((0.3, 2.2, 4.0)): add(fp([(-0.1, 0), (0.1, 0), (0.18, -1.6 - k * 0.5), (-0.14, -1.2 - k * 0.3)], 0.02, 0.0, M('rust_stain', '#7c5a3a'), x=0, z=H + 0.8 + k * 0.4) if False else None)

@model
def Watchtower_Wood():
    m = begin('Watchtower_Wood', [(sx * 1.2, sy * 1.2, 0.4) for sx in (-1, 1) for sy in (-1, 1)], ['building', 'tower'], h=8.6, kind='tower')
    log = M('log', '#7e5f3e'); log_d = M('log_d', '#6b4f33'); plank = M('plank', '#a88455'); plank_d = M('plank_d', '#8a6a40'); shake = M('roof_shake', '#6a5340'); shake2 = M('roof_shake_d', '#574433'); iron = M('iron', '#3b3f44'); rope = M('rope', '#b9a173'); stone = M('stone_d', '#62666a')
    PH = 5.2; b = 1.35; t_ = 1.0
    for sx in (-1, 1):
        for sy in (-1, 1):
            add(rod((sx * b, sy * b, 0), (sx * t_, sy * t_, PH + 0.3), 0.15, log, 7), bl(0.3, (sx * b, sy * b, 0.05), stone, subdiv=1, noise=0.2, seed=sx + sy + 3, scale=(1.1, 1.1, 0.5)))
    for z, r in ((1.4, 1.22), (3.0, 1.12)):
        for (a, c) in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))): add(rod((a[0] * r, a[1] * r, z), (c[0] * r, c[1] * r, z), 0.07, log_d, 6))
    for k, (z0, z1, r0, r1) in enumerate(((0.2, 1.4, 1.33, 1.22), (1.4, 3.0, 1.22, 1.12), (3.0, PH, 1.12, 1.0))):
        for i, (a, c) in enumerate((((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1)))):
            p, q = (a, c) if (i + k) % 2 else (c, a)
            add(rod((p[0] * r0, p[1] * r0, z0), (q[0] * r1, q[1] * r1, z1), 0.05, log_d, 5))
    # platform + railing planks
    add(bx((3.0, 3.0, 0.16), (0, 0, PH), plank, bevel=0.0), bx((3.1, 0.14, 0.2), (0, -1.5, PH - 0.05), log_d), bx((3.1, 0.14, 0.2), (0, 1.5, PH - 0.05), log_d))
    for (x, y, sx, sy) in ((0, 1.45, 3.0, 0.08), (-1.45, 0, 0.08, 3.0), (1.45, 0, 0.08, 3.0)):
        add(bx((sx, sy, 0.7), (x, y, PH + 0.6), plank_d), bx((sx + (0.06 if sx > 0.5 else 0), sy + (0.06 if sy > 0.5 else 0), 0.08), (x, y, PH + 1.0), log))
    add(bx((1.0, 0.08, 0.08), (-1.0, -1.45, PH + 1.0), log), bx((1.0, 0.08, 0.08), (1.0, -1.45, PH + 1.0), log), bx((0.08, 0.08, 0.7), (-1.45, -1.45, PH + 0.6), log), bx((0.08, 0.08, 0.7), (1.45, -1.45, PH + 0.6), log))
    # roof on 4 posts
    for sx in (-1, 1):
        for sy in (-1, 1): add(rod((sx * 1.35, sy * 1.35, PH + 0.1), (sx * 1.35, sy * 1.35, PH + 2.5), 0.07, log, 6))
    rz = PH + 2.5
    add(cy(1.85, 1.0, (0, 0, rz + 0.5), shake, r2=0.05, seg=4, rot=(0, 0, PI / 4), smooth=False), cy(1.9, 0.08, (0, 0, rz + 0.04), shake2, r2=1.9, seg=4, rot=(0, 0, PI / 4), smooth=False))
    add(cy(0.07, 0.5, (0, 0, rz + 1.2), log, seg=6))
    # ladder + lantern + rope + sandbag-like bundles
    ly = -1.75
    add(bx((0.07, 0.07, PH + 0.3), (-0.3, ly, (PH + 0.3) / 2), log), bx((0.07, 0.07, PH + 0.3), (0.3, ly, (PH + 0.3) / 2), log))
    for i in range(int(PH / 0.38)): add(bx((0.6, 0.05, 0.05), (0, ly, 0.45 + i * 0.38), log_d))
    add(bx((0.03, 0.03, 0.35), (-1.0, -1.3, rz - 0.2), iron), cy(0.1, 0.18, (-1.0, -1.3, rz - 0.5), GL(), seg=6), cy(0.13, 0.04, (-1.0, -1.3, rz - 0.38), iron, seg=6))
    add(tb([(1.45, -1.6, PH + 0.4), (1.6, -1.8, 3.0), (1.5, -1.5, 1.2)], [0.025] * 3, rope, seg=4))

@model
def Silo():
    m = begin('Silo', [(0, 0, 2.15), (0.0, -2.0, 0.5)], ['building', 'tower'], h=11.0, kind='silo')
    body = M('silo_concrete', '#b9b6ac'); body_d = M('silo_band', '#9a978d'); dome = M('silo_dome', '#8a9298', metal=0.3); rust = M('rust', '#9b5a36'); iron = M('iron', '#3b3f44'); conc = M('concrete', '#9a9892'); red = M('red', '#a63a32')
    R = 2.0; H = 8.2
    add(cy(R + 0.25, 0.3, (0, 0, 0.15), conc, seg=16), cy(R, H, (0, 0, 0.3 + H / 2), body, seg=16))
    for k in range(7): add(cy(R + 0.06, 0.14, (0, 0, 0.9 + k * 1.15), body_d, seg=16))
    add(lt([(R, H + 0.3), (R + 0.12, H + 0.4), (R * 0.92, H + 0.9), (R * 0.65, H + 1.5), (R * 0.3, H + 1.95), (0.12, H + 2.1), (0.01, H + 2.1)], (0, 0, 0), dome, seg=16))
    add(cy(0.28, 0.5, (0, 0, H + 2.3), iron, seg=8), cy(0.4, 0.1, (0, 0, H + 2.6), dome, seg=8, r2=0.05))
    # caged ladder on the front-right + hatch door + chute + rust streaks
    lx = 0.9; ly = -R - 0.15
    add(bx((0.06, 0.06, H + 0.8), (lx - 0.3, ly, (H + 0.8) / 2 + 0.3), iron), bx((0.06, 0.06, H + 0.8), (lx + 0.3, ly, (H + 0.8) / 2 + 0.3), iron))
    for i in range(int((H + 0.3) / 0.36)): add(bx((0.6, 0.04, 0.04), (lx, ly, 0.6 + i * 0.36), iron))
    for z in range(3, int(H), 2):
        add(cy(0.5, 0.05, (lx, ly - 0.05, z + 0.5), iron, seg=8, r2=0.5, cap=False) if False else bx((0.74, 0.04, 0.04), (lx, ly - 0.32, z + 0.5), iron))
    add(bx((0.9, 0.1, 1.5), (-0.9, -R + 0.02, 0.9), M('metal_door', '#6d7378', metal=0.3)), bx((1.1, 0.14, 0.12), (-0.9, -R - 0.02, 1.7), iron), bx((0.1, 0.14, 1.6), (-1.42, -R - 0.02, 0.9), iron), bx((0.1, 0.14, 1.6), (-0.46, -R - 0.02, 0.9), iron))
    add(tb([(-0.9, -R - 0.1, 1.2), (-0.9, -R - 0.9, 0.9), (-0.9, -R - 1.4, 0.2)], [0.18, 0.22, 0.26], M('steel_d', '#555c62', metal=0.4), seg=8))
    for k in range(4): add(fp([(-0.12, 0), (0.12, 0), (0.2, -1.8 - k * 0.4), (-0.16, -1.4 - k * 0.3)], 0.02, 0.0, M('rust_stain', '#7c5a3a'), x=-0.8 + k * 0.55, z=H - 0.3 + 0.0) if False else None)
    for k in range(4):
        a = -PI / 2 + 0.4 + k * 0.45
        add(bx((0.3, 0.03, 2.0 - k * 0.3), (R * math.cos(a), R * math.sin(a), H - 1.2 - k * 0.2), M('rust_stain', '#8a6a4a'), rot=(0, 0, a + PI / 2)))
    add(bl(0.9, (2.8, 1.4, 0.4), M('hay', '#c9aa55'), subdiv=1, noise=0.25, seed=2, scale=(1, 1, 0.6)))

# ====================================================================== RUINS
def ragged(L, z0, zmax, t, m, seed=0, step=(0.35, 0.85), m2=None, bias=1.0):
    rnd = random.Random(seed); o = []; x = -L / 2
    while x < L / 2 - 0.05:
        w = min(rnd.uniform(*step), L / 2 - x)
        if L / 2 - x - w < 0.2: w = L / 2 - x
        h = (rnd.random() ** bias) * (zmax - z0)
        if h > 0.06: o.append(bx((w, t * rnd.uniform(0.8, 1.0), h), (x + w / 2, t / 2, z0 + h / 2), m2 if (m2 and rnd.random() < 0.3) else m))
        x += w
    return o

def ruin_opening(u, w, h, zb, frame, remain='sill'):
    a = []
    if remain in ('sill', 'both'): a.append(bx((w + 0.2, 0.14, 0.07), (0, -0.05, -0.02), frame))
    if remain in ('jamb', 'both'): a.append(bx((0.08, 0.1, h * 0.8), (-w / 2 - 0.04, -0.03, h * 0.4), frame))
    return dict(u=u, w=w, h=h, zb=zb, asm=a)

def ruin_shell(W, D, H, t, wall, feats, seed, m2=None, top=1.1, c=(0.0, 0.0), skip=()):
    for s in 'fblr':
        L = W if s in 'fb' else D - 2 * t
        loc, rz = side_xf(s, W, D)
        if s in skip: put(ragged(L, 0.0, 0.7, t, wall, seed + ord(s), (0.5, 1.2), m2), (loc[0] + c[0], loc[1] + c[1], 0), rz); continue
        put(wall_asm(L, H, t, wall, feats.get(s, [])), (loc[0] + c[0], loc[1] + c[1], 0), rz)
        put(ragged(L, H, H + top, t, wall, seed + ord(s) * 3, m2=m2, bias=1.0), (loc[0] + c[0], loc[1] + c[1], 0), rz)

@model
def Ruin_House_A():
    W, D, H, t = 7.4, 6.0, 2.2, 0.3
    m = begin('Ruin_House_A', perim_coll(W, D, 1.1), ['building', 'ruin'], h=3.6, kind='ruin')
    wall = M('plaster_ruin', '#c3ae88'); brick = M('brick', '#9c5b45'); brick_d = M('brick_d', '#774434'); wood = M('wood_d', '#4e3a2a'); soot = M('soot', '#3a342e'); dirt = M('dirt_d', '#4e3b28'); conc = M('concrete_d', '#74726d'); fm = M('frame_white', '#cfcbbd'); leaf = M('leaf', '#4d7a38')
    f = {'f': [ruin_opening(-1.8, 1.1, 1.2, 0.95, fm, 'both'), dict(u=1.2, w=1.0, h=2.0, zb=0, asm=[bx((0.1, 0.12, 1.5), (-0.55, -0.03, 0.75), wood)]), ruin_opening(2.8, 0.8, 1.0, 1.1, fm, 'sill')],
         'r': [ruin_opening(-0.8, 1.1, 1.2, 0.95, fm, 'jamb'), ruin_opening(1.6, 0.9, 1.0, 1.1, fm, 'sill')], 'l': [ruin_opening(0.2, 1.2, 1.2, 0.95, fm, 'both')], 'b': [ruin_opening(-1.6, 1.1, 1.2, 0.95, fm, 'sill'), ruin_opening(1.6, 1.1, 1.2, 0.95, fm, 'jamb')]}
    ruin_shell(W, D, H, t, wall, f, 3, brick, top=1.1)
    band(W, D, 0, 0.35, 0.04, conc, t=0.34)
    add(bx((W - 0.5, D - 0.5, 0.1), (0, 0, 0.05), dirt))
    for s, u in (('f', -1.8), ('r', -0.8), ('b', -1.6)): onside(stain(0.9, 1.2, soot), s, W, D, u=u, z=2.4)
    onside(patch(2.2, 1.5, brick, brick_d, seed=71), 'f', W, D, u=-0.2, z=1.3); onside(patch(1.6, 1.8, brick, brick_d, seed=72), 'r', W, D, u=1.4, z=1.0); onside(patch(1.8, 1.0, brick, brick_d, seed=73), 'b', W, D, u=-0.3, z=1.7)
    # leftover roof beams + a fallen beam inside + chimney stub + rubble + vines
    for k in range(3): add(beam((-W / 2 + 0.2, -1.4 + k * 1.4, H + 0.5), (-W / 2 + 2.6, -1.4 + k * 1.4, H + 1.9), 0.16, 0.2, wood))
    add(beam((-1.2, 1.4, 0.3), (2.4, -1.0, 0.9), 0.18, 0.22, wood), bx((0.8, 0.8, 1.3), (W / 2 - 1.1, D / 2 - 1.0, 0.75), brick_d))
    rubble(11, W - 1.5, D - 1.5, conc, brick, seed=4, s0=0.14, s1=0.4); rubble(8, 3.5, 1.6, conc, brick, seed=5, s0=0.12, s1=0.3, c=(-0.5, -D / 2 - 0.7)); rubble(6, 1.8, 3.0, conc, brick, seed=6, s0=0.1, s1=0.28, c=(W / 2 + 0.8, 0.5))
    onside(vine((-3.0, 0, 0.2), (-3.2, 0, 2.6), seed=4), 'r', W, D); onside(vine((2.0, 0, 0.2), (1.8, 0, 2.3), seed=6), 'b', W, D)
    add(bl(0.5, (-2.3, 1.7, 0.4), leaf, subdiv=1, noise=0.35, seed=3, scale=(1, 1, 0.8)))

@model
def Ruin_House_B():
    W, D, H, t = 7.0, 6.4, 2.9, 0.42
    m = begin('Ruin_House_B', perim_coll(W, D, 1.1), ['building', 'ruin'], h=4.0, kind='ruin')
    mud = M('mudbrick_ruin', '#a98c66'); mud_d = M('mudbrick_d', '#8a6f4f'); wash = M('plaster_ruin_w', '#cbbd9d'); wood = M('wood_d', '#5b4330'); soot = M('soot', '#3a342e'); sand = M('sand', '#b9a173'); stone = M('stone_d', '#62666a')
    # arched doorway ring remains + low openings
    fr = lambda u, w, h, zb: dict(u=u, w=w, h=h, zb=zb, asm=[bx((w + 0.3, 0.2, 0.1), (0, -0.08, -0.04), wash)])
    f = {'f': [dict(u=-0.6, w=1.1, h=1.9, zb=0, asm=[fp(arch_ring(0, 1.1, 0.14, 0, 1.45, 8), 0.14, 0.0, wash)]), fr(2.2, 0.5, 0.7, 1.4)], 'r': [fr(-1.0, 0.5, 0.7, 1.5), fr(1.4, 0.45, 0.6, 1.6)], 'l': [fr(0.0, 0.5, 0.7, 1.5)], 'b': [fr(0.0, 0.5, 0.7, 1.5)]}
    ruin_shell(W, D, H, t, mud, f, 5, mud_d, top=1.3, skip=('l',))
    # remains of the Najdi stepped crenellations on the intact corner + palm-log beam ends sticking out
    for (x, y) in ((-W / 2 + 0.3, -D / 2 + 0.3), (W / 2 - 0.3, -D / 2 + 0.3)): put(merlon(1.3, 0.3, wash), (x, y, H + 0.9 if False else H + 0.2), 0.0)
    for k in range(5): add(cy(0.09, 1.2, (-W / 2 + 0.2 + k * 0.4 if False else -2.6 + k * 0.75, -D / 2 + 0.1, H - 0.35), wood, seg=6, rot=(PI / 2, 0, 0)))
    for k in range(4): add(cy(0.09, 1.2, (W / 2 - 0.1, -2.2 + k * 1.3, H - 0.4), wood, seg=6, rot=(0, PI / 2, 0)))
    add(bx((W - 0.5, D - 0.5, 0.1), (0, 0, 0.05), sand))
    band(W, D, 0, 0.4, 0.08, mud_d, t=0.3)
    onside(stain(1.0, 1.4, soot), 'f', W, D, u=-0.6, z=2.9); onside(patch(2.0, 1.4, wash, mud_d, seed=81), 'f', W, D, u=-2.4, z=1.6); onside(patch(1.6, 1.8, wash, mud_d, seed=82), 'b', W, D, u=1.2, z=1.4)
    add(beam((-1.0, 1.3, 0.3), (2.0, -0.9, 0.7), 0.2, 0.2, wood))
    rubble(10, W - 1.5, D - 1.5, mud_d, stone, seed=8, s0=0.14, s1=0.4); rubble(10, 3.0, 5.0, mud_d, mud, seed=9, s0=0.2, s1=0.5, c=(-W / 2 - 1.0, 0.0)); rubble(6, 3.5, 1.5, mud_d, stone, seed=10, s0=0.12, s1=0.3, c=(1.0, -D / 2 - 0.7))
    add(bl(1.0, (-W / 2 - 0.8, 0.2, 0.2), mud_d, subdiv=1, noise=0.2, seed=2, scale=(1.4, 2.2, 0.5), smooth=True))

def ruin_wall(name, L, H, t, wall, m2, seed, opening=None, arch=False, rebar=False, coll_r=0.7):
    m = begin(name, line_coll(-L / 2 + 0.3, 0, L / 2 - 0.3, 0, coll_r), ['building', 'ruin', 'wall'], h=H + 1.0, kind='ruin_wall')
    feats = [opening] if opening else []
    put(wall_asm(L, H * 0.78, t, wall, feats), (0, -t / 2, 0))
    put(ragged(L, H * 0.78, H, t, wall, seed, (0.3, 0.9), m2, bias=1.3), (0, -t / 2, 0))
    return m

@model
def Ruin_Wall_A():
    wall = M('plaster_ruin', '#c3ae88'); brick = M('brick', '#9c5b45'); brick_d = M('brick_d', '#774434'); fm = M('frame_white', '#cfcbbd'); conc = M('concrete_d', '#74726d'); soot = M('soot', '#3a342e')
    L, H, t = 5.0, 3.0, 0.32
    ruin_wall('Ruin_Wall_A', L, H, t, wall, brick, 91, opening=ruin_opening(0.2, 1.2, 1.2, 1.0, fm, 'both'))
    put(patch(2.0, 1.5, brick, brick_d, seed=92), (-1.4, -t / 2, 1.5)); put(stain(1.0, 1.2, soot), (0.2, -t / 2, 2.6)); put(crack((0, 0, 2.2), (0.3, 0, 0.5), seed=93), (1.6, -t / 2, 0.0))
    add(bx((0.5, 0.5, 2.2), (-L / 2 + 0.25, 0, 1.1), brick_d), bx((0.6, 0.6, 0.2), (-L / 2 + 0.25, 0, 2.3), conc))
    rubble(9, L, 1.6, conc, brick, seed=11, s0=0.12, s1=0.35, c=(0, -0.7)); rubble(6, 3.0, 1.2, conc, brick, seed=12, s0=0.1, s1=0.3, c=(0.5, 0.8))
    put(vine((1.0, 0, 0.2), (1.2, 0, 2.4), seed=3), (0, -t / 2, 0))

@model
def Ruin_Wall_B():
    st = M('stone', '#8a8d8f'); st_d = M('stone_d', '#62666a'); st_l = M('stone_l', '#aeb1b2'); moss = M('moss', '#5c7a3c'); sand = M('sandstone', '#b09b74')
    L, H, t = 4.6, 3.2, 0.55
    m = begin('Ruin_Wall_B', line_coll(-L / 2 + 0.3, 0, -0.9, 0, 0.7) + line_coll(0.9, 0, L / 2 - 0.3, 0, 0.7), ['building', 'ruin', 'wall'], h=H + 0.5, kind='ruin_wall')
    rnd = random.Random(5)
    # stone-block wall with a pointed-arch gate opening that is half collapsed
    for side in (-1, 1):
        x0 = side * 0.9; w = L / 2 - 0.9
        for row in range(6):
            n = 3 if row % 2 == 0 else 4; hh = 0.5
            xs = [x0 + side * (w * i / n) for i in range(n + 1)]
            if row >= (5 if side > 0 else 3) + (1 if row > 4 else 0) and False: continue
            top_cut = (6 if side < 0 else 4)
            if row >= top_cut: continue
            for i in range(n):
                a, b = xs[i], xs[i + 1]; add(bx((abs(b - a) - 0.03, t - rnd.random() * 0.06, hh - 0.03), ((a + b) / 2, 0, 0.27 + row * hh), (st, st_d, st_l)[(i + row) % 3], bevel=0.02, rot=(0, 0, rnd.uniform(-0.02, 0.02))))
    add(fp(arch_ring(0, 1.8, 0.3, 0.0, 1.8, 8), t, t / 2, sand), bx((0.5, t, 0.6), (-0.2, 0, 3.0), st_d, rot=(0.0, 0.3, 0.1)))
    add(bx((0.5, 0.4, 0.4), (-0.6, -0.9, 0.2), st_l, rot=(0, 0, 0.5)), bx((0.6, 0.5, 0.3), (0.8, -1.2, 0.15), st, rot=(0, 0, 1.1)))
    rubble(10, 4.5, 2.0, st, st_d, seed=21, s0=0.15, s1=0.4, c=(0, -1.1)); rubble(6, 3.0, 1.2, st, st_d, seed=22, s0=0.12, s1=0.3, c=(0.3, 0.9))
    put(patch(1.2, 0.5, moss, None, seed=5), (-1.8, -t / 2, 0.9)); put(patch(1.4, 0.6, moss, None, seed=6), (1.7, -t / 2, 1.9))
    put(vine((-1.6, 0, 0.2), (-1.4, 0, 2.2), seed=5), (0, -t / 2, 0))

@model
def Ruin_Wall_C():
    blk = M('concrete_block', '#a39f94'); blk_d = M('concrete_block_d', '#85817a'); rust = M('rust', '#9b5a36'); brick = M('brick', '#9c5b45'); soot = M('soot', '#3a342e'); conc = M('concrete_d', '#74726d')
    A, B, H, t = 4.0, 3.2, 2.8, 0.3
    m = begin('Ruin_Wall_C', line_coll(-A / 2, 0, A / 2, 0, 0.7) + line_coll(A / 2, 0, A / 2, B, 0.7)[1:], ['building', 'ruin', 'wall'], h=H + 1.2, kind='ruin_wall')
    # L-shaped corner of a concrete-block building: long wall + short return, with exposed rebar columns
    put(wall_asm(A, H * 0.8, t, blk, [dict(u=-0.8, w=1.0, h=1.0, zb=1.0, asm=[bx((1.2, 0.14, 0.07), (0, -0.05, -0.02), blk_d)])]), (0, -t / 2, 0))
    put(ragged(A, H * 0.8, H, t, blk, 31, (0.3, 0.7), brick, bias=1.4), (0, -t / 2, 0))
    put(wall_asm(B, H * 0.65, t, blk_d, []), (A / 2 - t / 2 - 0.0, B / 2 - t / 2 + 0.0, 0), -PI / 2 * -1 if False else PI / 2)
    put(ragged(B, H * 0.65, H * 0.95, t, blk_d, 32, (0.3, 0.7), brick, bias=1.4), (A / 2 - t / 2, B / 2 - t / 2, 0), PI / 2)
    for (x, y, hh) in ((-A / 2 + 0.2, 0.0, H + 0.9), (A / 2 - 0.2, 0.0, H + 0.6), (A / 2 - 0.2, B - 0.3, H * 0.95 + 0.4)):
        add(bx((0.3, 0.3, hh), (x, y, hh / 2), conc))
        for a, b in ((-0.08, -0.08), (0.08, -0.08), (-0.08, 0.08), (0.08, 0.08)): add(cy(0.012, 0.9, (x + a, y + b, hh + 0.4), rust, seg=4))
    add(bx((3.2, 0.3, 0.3), (-0.2, 1.2, 0.3), conc, rot=(0, 0.05, 0.9)))
    put(patch(1.6, 1.2, blk_d, brick, seed=33), (1.0, -t / 2, 1.2)); put(stain(0.9, 1.5, soot), (-1.2, -t / 2, 2.3))
    rubble(10, 4.0, 2.0, conc, blk, seed=13, s0=0.12, s1=0.38, c=(0, -1.0)); rubble(8, 2.5, 3.0, conc, blk, seed=14, s0=0.12, s1=0.3, c=(A / 2 - 1.2, B / 2))

@model
def Ruin_Pillars():
    conc = M('concrete', '#9a9892'); conc_d = M('concrete_d', '#74726d'); rust = M('rust', '#9b5a36'); st = M('stone', '#8a8d8f'); moss = M('moss', '#5c7a3c'); brick = M('brick', '#9c5b45')
    m = begin('Ruin_Pillars', [(x, 0, 0.55) for x in (-3.3, -1.1, 1.1, 3.3)], ['building', 'ruin'], h=4.2, kind='ruin_pillars')
    add(bx((8.2, 2.0, 0.22), (0, 0, 0.11), conc_d))                  # slab
    hs = (3.3, 2.1, 3.0, 1.5)
    for i, x in enumerate((-3.3, -1.1, 1.1, 3.3)):
        h = hs[i]
        if i % 2 == 0: add(bx((0.7, 0.7, 0.3), (x, 0, 0.37), conc), bx((0.5, 0.5, h), (x, 0, 0.22 + h / 2), conc, bevel=0.03))
        else: add(cy(0.4, 0.3, (x, 0, 0.37), conc, seg=10), cy(0.28, h, (x, 0, 0.22 + h / 2), conc, r2=0.26, seg=10))
        top = 0.22 + h
        if i in (0, 2): add(bx((0.7, 0.7, 0.2), (x, 0, top + 0.1), conc_d, bevel=0.03)); [add(cy(0.012, 0.7, (x + a, b, top + 0.55), rust, seg=4)) for a, b in ((-0.12, -0.12), (0.12, -0.12), (-0.12, 0.12), (0.12, 0.12))] if i == 2 else None
        else: [add(cy(0.012, 0.6, (x + a, b, top + 0.3), rust, seg=4)) for a, b in ((-0.1, 0), (0.1, 0), (0, 0.1))]
    # fallen beam leaning on a pillar + fallen capital + rubble + moss
    add(bx((4.0, 0.4, 0.4), (-1.9, -0.9, 0.55), conc, rot=(0, 0.12, 0.15), bevel=0.03), bx((0.7, 0.7, 0.2), (2.0, -0.8, 0.32), conc_d, rot=(0.1, 0.2, 0.7)))
    add(cy(0.28, 1.2, (0.2, 0.9, 0.38), conc, r2=0.26, seg=10, rot=(0, PI / 2, 0.4)))
    rubble(12, 8.0, 2.0, conc_d, brick, seed=15, s0=0.1, s1=0.35, c=(0, 0.1))
    for k in range(3): add(bl(0.5, (-3.0 + k * 3.0, 0.6, 0.3), moss, subdiv=1, noise=0.3, seed=k + 1, scale=(1.3, 1, 0.4)))

@model
def Collapsed_Roof():
    tile = M('roof_tile', '#a8553d'); tile_d = M('roof_tile_d', '#8a4331'); wood = M('wood_d', '#5a4230'); wood_l = M('wood', '#9a7449'); wall = M('plaster_ruin', '#c3ae88'); brick = M('brick', '#9c5b45'); conc = M('concrete_d', '#74726d'); dirt = M('dirt_d', '#4e3b28')
    m = begin('Collapsed_Roof', [(-1.5, 0.0, 1.2), (0.5, 0.2, 1.3), (2.2, 0.0, 1.2), (0.3, -1.6, 0.9)], ['building', 'ruin'], h=2.8, kind='ruin_roof')
    add(bx((6.6, 5.0, 0.08), (0, 0, 0.04), dirt))
    # low wall stumps
    for s, (x, y, sx, sy, hh) in enumerate(((-3.0, 0, 0.3, 4.4, 0.9), (3.0, 0.3, 0.3, 3.4, 1.4), (0, 2.3, 5.6, 0.3, 0.6))): add(bx((sx, sy, hh), (x, y, hh / 2), wall), bx((sx + 0.02, sy + 0.02, 0.1), (x, y, hh + 0.0), brick))
    # two slabs of tiled roof fallen against each other (A-shape) + broken rafters + loose tiles
    def tiled_slab(lx, ly, ang, ax, loc, rows=5, seed=0):
        o = [bx((lx, ly, 0.1), (0, 0, 0), wood)]
        for i in range(rows): o.append(bx((lx / rows * 0.9, ly, 0.07), (-lx / 2 + (i + 0.6) * lx / rows, 0, 0.07), tile if i % 2 == 0 else tile_d))
        for i in range(4): o.append(bx((lx, 0.14, 0.18), (0, -ly / 2 + 0.4 + i * (ly - 0.8) / 3, -0.14), wood_l))
        return at(o, loc, rot=ax)
    put(tiled_slab(3.6, 3.8, 0, (0.0, -0.75, 0.15), (-1.3, 0.0, 1.0), seed=1))
    put(tiled_slab(3.2, 3.2, 0, (0.0, 0.55, -0.1), (1.6, 0.2, 0.85), seed=2))
    put(tiled_slab(2.6, 2.4, 0, (0.15, 0.12, 0.5), (-0.2, -1.9, 0.35), rows=4, seed=3))
    for k in range(5): add(beam((-2.5 + k * 1.2, -1.0, 0.3), (-2.0 + k * 1.1, 1.8, 1.0 + 0.2 * (k % 2)), 0.16, 0.2, wood))
    add(beam((-2.6, 2.0, 0.1), (-0.4, 1.0, 1.6), 0.2, 0.22, wood_l), beam((3.2, -1.8, 0.1), (1.6, -0.2, 0.9), 0.18, 0.2, wood))
    for k in range(10):
        r = random.Random(k); add(bx((0.4, 0.3, 0.05), (r.uniform(-3.4, 3.4), r.uniform(-2.6, 2.6), 0.07), tile, rot=(r.uniform(-.3, .3), r.uniform(-.3, .3), r.random() * PI)))
    rubble(12, 6.0, 4.5, conc, brick, seed=16, s0=0.12, s1=0.36)

# ====================================================================== WALLS / FENCES / GATES
def stone_wall(L, H, t, rows, seed, mats, x0=0.0, y0=0.0, skip=None, cap=True, rot_jit=0.015, core=None, z0=0.0, bevel=0.02):
    """dry-stone course wall along X (centred), returns list of objs. skip(row, xc)->True removes a block."""
    rnd = random.Random(seed); o = []; hh = H / rows
    if core: o.append(bx((L - 0.1, t - 0.12, H - 0.1), (x0, y0, z0 + H / 2 - 0.05), core))
    for r in range(rows):
        x = -L / 2 + (0.0 if r % 2 == 0 else -rnd.uniform(0.15, 0.4))
        while x < L / 2 - 0.05:
            w = rnd.uniform(0.45, 0.9); xa = max(x, -L / 2); xb = min(x + w, L / 2); x += w
            if xb - xa < 0.15: continue
            xc = (xa + xb) / 2
            if skip and skip(r, xc): continue
            h = hh * rnd.uniform(0.9, 1.02)
            o.append(bx((xb - xa - 0.035, t * rnd.uniform(0.88, 1.0), h - 0.03), (x0 + xc, y0, z0 + r * hh + h / 2), mats[rnd.randrange(len(mats))], rot=(0, 0, rnd.uniform(-rot_jit, rot_jit)), bevel=bevel))
    return o

@model
def Wall_Stone_Straight():
    L, H, t = 4.0, 1.5, 0.55
    m = begin('Wall_Stone_Straight', line_coll(-L / 2 + 0.2, 0, L / 2 - 0.2, 0, 0.45, 0.8), ['wall'], h=H + 0.2, kind='wall')
    st = [M('stone', '#8a8d8f'), M('stone_d', '#6b6f72'), M('stone_l', '#aeb1b2')]; moss = M('moss', '#5c7a3c'); dirt = M('dirt_d', '#4e3b28')
    add(stone_wall(L, H, t, 3, 3, st, core=M('stone_core', '#4a4c4e')))
    for k in range(5): add(bl(0.3, (-L / 2 + 0.4 + k * 0.8 + (0.1 if k % 2 else 0), 0, H + 0.04), st[k % 3], subdiv=1, noise=0.2, seed=k, scale=(1.4, 0.9, 0.55), smooth=False))
    put(patch(1.0, 0.35, moss, None, seed=2), (-0.9, -t / 2 - 0.0, 0.6)); put(patch(0.8, 0.3, moss, None, seed=3), (1.2, -t / 2, 1.1))
    add(bl(0.3, (L / 2 - 0.3, -t / 2 - 0.05, 0.06), M('grass', '#4a6830'), subdiv=1, noise=0.3, seed=4, scale=(1.3, 0.8, 0.35)))

@model
def Wall_Stone_Corner():
    A, H, t = 2.6, 1.5, 0.55
    m = begin('Wall_Stone_Corner', line_coll(-A / 2 - 0.0, 0, A / 2, 0, 0.45, 0.8) + line_coll(A / 2, 0.8, A / 2, A, 0.45, 0.8), ['wall'], h=H + 0.3, kind='wall')
    st = [M('stone', '#8a8d8f'), M('stone_d', '#6b6f72'), M('stone_l', '#aeb1b2')]; core = M('stone_core', '#4a4c4e'); moss = M('moss', '#5c7a3c')
    # leg 1 along X (front), leg 2 along +Y at the right end
    add(stone_wall(A + t, H, t, 3, 5, st, core=core, x0=0, y0=0))
    for o in stone_wall(A, H, t, 3, 6, st, core=core): pass
    objs = stone_wall(A, H, t, 3, 6, st, core=core); put(objs, (A / 2, A / 2, 0), PI / 2)
    for k in range(3): add(bl(0.32, (A / 2 - 0.2 + 0.1 * k, 0.0 + k * 0.0, H + 0.04), st[k % 3], subdiv=1, noise=0.2, seed=k + 7, scale=(1.2, 1.2, 0.55)))
    for k in range(4): add(bl(0.3, (-A / 2 + 0.4 + k * 0.85, 0, H + 0.04), st[k % 3], subdiv=1, noise=0.2, seed=k + 20, scale=(1.4, 0.9, 0.55)))
    for k in range(4): add(bl(0.3, (A / 2, 0.8 + k * 0.5, H + 0.04), st[k % 3], subdiv=1, noise=0.2, seed=k + 30, scale=(0.9, 1.4, 0.55)))
    add(bx((0.75, 0.75, 1.75), (A / 2, 0.0, 0.875), st[1], bevel=0.03), bl(0.5, (A / 2, 0.0, 1.78), st[2], subdiv=1, noise=0.15, seed=3, scale=(1, 1, 0.5)))
    put(patch(1.0, 0.35, moss, None, seed=2), (-0.7, -t / 2, 0.6))

@model
def Wall_Stone_Broken():
    L, H, t = 4.0, 1.5, 0.55
    m = begin('Wall_Stone_Broken', line_coll(-L / 2 + 0.2, 0, -0.6, 0, 0.45, 0.8) + line_coll(1.1, 0, L / 2 - 0.2, 0, 0.45, 0.8), ['wall', 'ruin'], h=H + 0.1, kind='wall')
    st = [M('stone', '#8a8d8f'), M('stone_d', '#6b6f72'), M('stone_l', '#aeb1b2')]; moss = M('moss', '#5c7a3c')
    def skip(r, xc): return (-0.5 < xc < 1.0 and r >= 1) or (xc < -1.3 and r >= 2) or (1.0 <= xc < 1.7 and r >= 2)
    add(stone_wall(L, H, t, 3, 8, st, core=None, skip=skip))
    add(bx((0.6, 0.5, 0.3), (0.0, -0.7, 0.18), st[0], rot=(0, 0, 0.5), bevel=0.02), bx((0.7, 0.45, 0.32), (0.7, 0.8, 0.18), st[1], rot=(0, 0, 1.2), bevel=0.02), bx((0.5, 0.4, 0.3), (-0.3, -1.3, 0.16), st[2], rot=(0, 0, 0.2), bevel=0.02))
    rubble(10, 3.2, 2.4, st[0], st[1], seed=9, s0=0.15, s1=0.4); put(patch(1.0, 0.35, moss, None, seed=2), (-1.4, -t / 2, 0.5))
    add(bl(0.5, (0.2, 0, 0.15), M('grass', '#5d7a3a'), subdiv=1, noise=0.3, seed=4, scale=(1.5, 1.0, 0.4)))

@model
def Wall_Mud_Straight():
    L, H, t = 4.0, 2.1, 0.5
    m = begin('Wall_Mud_Straight', line_coll(-L / 2 + 0.2, 0, L / 2 - 0.2, 0, 0.45, 0.8), ['wall'], h=H + 0.4, kind='wall')
    mud = M('mudbrick', '#b99b73'); mud_d = M('mudbrick_d', '#97795a'); wash = M('plaster', '#e2d6b8'); soot = M('stain', '#7c6c55')
    body = bx((L, t, H), (0, 0, H / 2), mud, taper=(0.99, 0.82), bevel=0.07, segs=2)
    noise_displace(body, 0.012, 1.0, 3); add(body)
    add(bx((L + 0.14, t + 0.1, 0.4), (0, 0, 0.2), mud_d, bevel=0.05), bx((L + 0.05, t * 0.86, 0.14), (0, 0, H + 0.07), wash, bevel=0.04))
    for k in range(5): put(merlon(1.0, 0.3, wash), (-L / 2 + 0.3 + k * (L - 0.6) / 4, 0, H + 0.14))
    put(patch(1.4, 0.8, mud_d, None, seed=5), (-0.6, -t / 2 + 0.03, 1.2)); put(patch(0.9, 0.6, M('plaster_d', '#c9b992'), None, seed=6), (1.2, -t / 2 + 0.03, 1.4))
    put(stain(0.4, 0.8, soot), (1.7, -t / 2 + 0.03, H - 0.1)); add(cy(0.07, 0.3, (-1.4, -t / 2 - 0.1, H - 0.3), M('wood', '#7a5a3b'), seg=6, rot=(PI / 2, 0, 0)))

def post(x, y, h, m, r=0.07, lean=(0, 0), seg=6):
    o = cy(r, h, (x, y, h / 2), m, r2=r * 0.85, seg=seg); o.rotation_euler = (lean[0], lean[1], 0); return o

@model
def Fence_Wood_A():
    L = 4.0; m = begin('Fence_Wood_A', line_coll(-L / 2 + 0.2, 0, L / 2 - 0.2, 0, 0.3, 0.7), ['fence'], h=1.25, kind='fence')
    wood = M('wood_d', '#6f5233'); wood_l = M('wood', '#9a7449'); wood_g = M('wood_g', '#8d8575'); rnd = random.Random(2)
    for i in range(4): add(post(-L / 2 + 0.1 + i * (L - 0.2) / 3, 0, 1.25, wood if i % 2 else wood_g, 0.09, (rnd.uniform(-.04, .04), rnd.uniform(-.04, .04))))
    for z, jit in ((0.5, 0.02), (0.95, -0.02)):
        for i in range(3):
            xa = -L / 2 + 0.1 + i * (L - 0.2) / 3; xb = xa + (L - 0.2) / 3
            add(rod((xa - 0.05, -0.1, z + rnd.uniform(-.04, .04)), (xb + 0.05, 0.1, z + jit + rnd.uniform(-.04, .04)), 0.05, wood_l if i % 2 else wood, 6))
    add(bl(0.3, (L / 2 - 0.2, -0.2, 0.08), M('grass', '#5d7a3a'), subdiv=1, noise=0.3, seed=2, scale=(1.4, 1, 0.4)))

@model
def Fence_Wood_B():
    L = 4.0; m = begin('Fence_Wood_B', line_coll(-L / 2 + 0.2, 0, L / 2 - 0.2, 0, 0.3, 0.7), ['fence'], h=1.15, kind='fence')
    paint = M('paint_white', '#d8d2bd'); paint_d = M('paint_white_d', '#bfb8a1'); wood = M('wood_d', '#6f5233'); rnd = random.Random(3)
    for i in range(3): add(bx((0.12, 0.12, 1.2), (-L / 2 + 0.1 + i * (L - 0.2) / 2, 0.05, 0.6), paint_d), bx((0.16, 0.16, 0.06), (-L / 2 + 0.1 + i * (L - 0.2) / 2, 0.05, 1.22), paint))
    add(bx((L, 0.05, 0.1), (0, 0.06, 0.3), paint_d), bx((L, 0.05, 0.1), (0, 0.06, 0.85), paint_d))
    n = 21
    for i in range(n):
        x = -L / 2 + 0.1 + i * (L - 0.2) / (n - 1); h = 0.95 + rnd.uniform(-0.04, 0.02)
        if i in (7, 15): continue
        add(fp([(-0.045, 0), (0.045, 0), (0.045, h), (0, h + 0.1), (-0.045, h)], 0.03, -0.02, paint if i % 3 else paint_d, x=x, z=0.1))
    add(fp([(-0.045, 0), (0.045, 0), (0.045, 0.6), (0, 0.7), (-0.045, 0.62)], 0.03, -0.1, paint_d, x=-L / 2 + 7 * (L - 0.2) / 20 + 0.1, z=0.05))

@model
def Fence_Mesh():
    L = 4.0; H = 1.8; m = begin('Fence_Mesh', line_coll(-L / 2 + 0.2, 0, L / 2 - 0.2, 0, 0.3, 0.7), ['fence'], h=H + 0.1, kind='fence')
    steel = M('steel', '#8a9298', metal=0.4); steel_d = M('steel_d', '#555c62', metal=0.4); wire = M('wire', '#9aa1a6', metal=0.5); rust = M('rust', '#9b5a36')
    for i in range(3): add(cy(0.045, H + 0.1, (-L / 2 + 0.1 + i * (L - 0.2) / 2, 0, (H + 0.1) / 2), steel_d, seg=6), sp(0.06, (-L / 2 + 0.1 + i * (L - 0.2) / 2, 0, H + 0.1), steel_d, seg=6))
    add(rod((-L / 2, 0, H), (L / 2, 0, H), 0.03, steel, 5), rod((-L / 2, 0, 0.1), (L / 2, 0, 0.1), 0.025, steel, 5))
    for i in range(1, 19): 
        if i in (14, 15): continue
        add(bx((0.014, 0.014, H - 0.15), (-L / 2 + i * L / 19, 0, 0.1 + (H - 0.15) / 2), wire))
    for k in range(1, 6):
        z = 0.1 + k * (H - 0.15) / 6
        if k >= 4: add(bx((L * 0.72, 0.014, 0.014), (-L * 0.14, 0, z), wire), bx((0.5, 0.014, 0.014), (L / 2 - 0.25, 0.0, z - 0.1 * (k - 3)), wire, rot=(0, 0.5, 0)))
        else: add(bx((L - 0.1, 0.014, 0.014), (0, 0, z), wire))
    add(bx((0.5, 0.014, 0.014), (1.3, 0.0, 1.0), wire, rot=(0, 0.8, 0)), bx((0.6, 0.014, 0.014), (1.35, 0.0, 0.5), wire, rot=(0, -0.5, 0)))
    add(bx((0.3, 0.03, 0.2), (-1.2, -0.06, 1.2), M('yellow', '#d9b44a'))); add(bl(0.3, (-L / 2 + 0.5, -0.2, 0.1), M('grass', '#5d7a3a'), subdiv=1, noise=0.3, seed=5, scale=(1.4, 1, 0.4)))

@model
def Fence_Broken():
    L = 4.2; m = begin('Fence_Broken', line_coll(-L / 2 + 0.2, 0, -0.5, 0, 0.3, 0.7) + [(1.7, -0.4, 0.3)], ['fence', 'ruin'], h=1.2, kind='fence')
    wood = M('wood_d', '#6f5233'); wood_g = M('wood_g', '#8d8575'); paint = M('paint_white_w', '#c8c0aa'); rnd = random.Random(8)
    xs = [-L / 2 + 0.1 + i * (L - 0.2) / 3 for i in range(4)]
    add(post(xs[0], 0, 1.2, wood_g, 0.09), post(xs[1], 0, 1.1, wood, 0.09, (0.0, 0.12)), post(xs[2], 0.1, 0.5, wood_g, 0.09, (0.5, 0.0)), post(xs[3], 0, 1.2, wood, 0.09, (0.0, -0.08)))
    add(rod((xs[0], 0.08, 0.5), (xs[1] + 0.1, 0.08, 0.55), 0.05, wood_g, 5), rod((xs[0], 0.08, 0.95), (xs[1] + 0.05, 0.08, 1.0), 0.05, wood, 5), rod((xs[1] + 0.1, 0.08, 0.5), (xs[2], 0.2, 0.12), 0.05, wood_g, 5))
    add(rod((xs[3] - 0.1, 0.08, 0.9), (xs[2] + 0.4, 0.3, 0.05), 0.05, wood, 5))
    for i in range(9):
        x = xs[0] + 0.2 + i * 0.22
        if 0.25 < i < 6: continue
        add(fp([(-0.05, 0), (0.05, 0), (0.05, 0.9), (0, 1.0), (-0.05, 0.9)], 0.03, 0.02, paint, x=x, z=0.1))
    for i in range(6): add(bx((0.1, 0.9 - 0.1 * (i % 3), 0.03), (xs[2] - 0.7 + i * 0.35, -0.4 + 0.3 * (i % 2) - 0.2, 0.03), paint if i % 2 else wood_g, rot=(0, 0, rnd.uniform(-0.8, 0.8) + 1.57)))
    add(bl(0.3, (xs[2] - 0.4, 0.4, 0.08), M('grass', '#5d7a3a'), subdiv=1, noise=0.3, seed=6, scale=(1.5, 1, 0.4)))

def iron_bars(w, h, n, m, top_m=None, y=0.0, spear=True):
    o = []
    for i in range(n):
        x = -w / 2 + (i + 0.5) * w / n; o.append(bx((0.03, 0.03, h), (x, y, h / 2), m))
        if spear: o.append(fp([(-0.04, 0), (0.04, 0), (0, 0.16)], 0.03, y + 0.015, top_m or m, x=x, z=h))
    return o

@model
def Gate_Metal():
    W = 3.4; m = begin('Gate_Metal', line_coll(-W / 2 - 0.1, 0, W / 2 + 0.1, 0, 0.3, 0.7), ['gate', 'wall'], h=2.4, kind='gate')
    conc = M('concrete', '#9a9892'); conc_d = M('concrete_d', '#74726d'); iron = M('iron', '#3b3f44'); rust = M('rust', '#9b5a36'); rust_d = M('rust_d', '#6e3d26'); steel = M('steel_d', '#555c62', metal=0.4)
    for sx in (-1, 1): add(bx((0.4, 0.4, 2.3), (sx * (W / 2 + 0.2), 0, 1.15), conc, bevel=0.02), bx((0.5, 0.5, 0.14), (sx * (W / 2 + 0.2), 0, 2.37), conc_d), sp(0.12, (sx * (W / 2 + 0.2), 0, 2.5), conc, seg=8))
    for sx in (-1, 1):
        lw = W / 2 - 0.05; cx = sx * (lw / 2 + 0.03)
        add(bx((lw, 0.05, 0.08), (cx, 0, 0.3), iron), bx((lw, 0.05, 0.08), (cx, 0, 1.9), iron), bx((0.08, 0.05, 1.7), (cx - sx * (lw / 2 - 0.05), 0, 1.1), iron), bx((0.08, 0.05, 1.7), (cx + sx * (lw / 2 - 0.05), 0, 1.1), iron))
        add(iron_bars(lw - 0.2, 1.55, 8, rust_d if sx > 0 else iron, iron, 0.0)[0:0] or [])
        for o in iron_bars(lw - 0.2, 1.55, 8, iron, iron, 0.0): o.location.x += cx; o.location.z += 0.32; add(o)
        add(rod((cx - sx * (lw / 2 - 0.1), 0.0, 0.35), (cx + sx * (lw / 2 - 0.1), 0.0, 1.85), 0.025, rust, 4))
        add(bx((0.1, 0.1, 0.1), (sx * 0.0 + sx * 0.0, -0.06, 1.1), steel) if False else bx((0.06, 0.06, 0.06), (sx * (W / 2 - 0.05), -0.05, 0.9), steel))
    add(tb([(-0.15, -0.07, 1.0), (0.0, -0.1, 0.85), (0.15, -0.07, 1.0)], [0.02] * 3, steel, seg=4), bx((0.1, 0.05, 0.12), (0.0, -0.1, 0.78), M('brass', '#b08a3c', metal=0.4)))
    for k in range(3): put(patch(0.4, 0.3, rust, None, seed=k), (-0.8 + k * 0.8, -0.04, 0.9 + 0.2 * (k % 2)))

@model
def Gate_Wood():
    W = 3.2; m = begin('Gate_Wood', line_coll(-W / 2 - 0.1, 0, W / 2 + 0.1, 0, 0.3, 0.7), ['gate', 'wall'], h=1.9, kind='gate')
    log = M('log', '#7e5f3e'); log_d = M('log_d', '#6b4f33'); plank = M('plank', '#a88455'); plank_d = M('plank_d', '#8a6a40'); iron = M('iron', '#3b3f44')
    for sx in (-1, 1): add(cy(0.16, 2.0, (sx * (W / 2 + 0.15), 0, 1.0), log, r2=0.14, seg=8), bl(0.2, (sx * (W / 2 + 0.15), 0, 2.03), log_d, subdiv=1, noise=0.1, seed=2, scale=(1, 1, 0.5)))
    for sx in (-1, 1):
        lw = W / 2 - 0.05; cx = sx * (lw / 2 + 0.03)
        for k, z in enumerate((0.3, 0.7, 1.1, 1.5)): add(bx((lw, 0.07, 0.17), (cx, 0, z), plank if (k + (sx > 0)) % 2 else plank_d, rot=(0, 0, 0.005 * ((k * 3) % 5 - 2))))
        for x in (-1, 1): add(bx((0.12, 0.09, 1.55), (cx + x * (lw / 2 - 0.08), -0.04, 0.9), log_d))
        add(beam((cx - sx * (lw / 2 - 0.1), -0.09, 0.32), (cx + sx * (lw / 2 - 0.1), -0.09, 1.5), 0.13, 0.05, plank_d))
        add(bx((0.36, 0.1, 0.05), (sx * (W / 2 - 0.12), -0.07, 0.4), iron), bx((0.36, 0.1, 0.05), (sx * (W / 2 - 0.12), -0.07, 1.4), iron))
    add(bx((0.1, 0.06, 0.1), (0.0, -0.1, 0.9), iron), tb([(-0.1, -0.1, 0.9), (0.0, -0.14, 0.8), (0.1, -0.1, 0.9)], [0.015] * 3, iron, seg=4))

@model
def Barricade_Planks():
    L = 3.8; m = begin('Barricade_Planks', line_coll(-L / 2 + 0.2, 0, L / 2 - 0.2, 0, 0.4, 0.8), ['wall', 'junk'], h=1.5, kind='barricade')
    p1 = M('plank', '#a88455'); p2 = M('plank_d', '#8a6a40'); p3 = M('plank_g', '#8d8575'); wood = M('wood_d', '#6f5233'); cloth = M('cloth', '#c9bba0'); cloth_d = M('cloth_d', '#8c7f69'); iron = M('iron', '#3b3f44'); rnd = random.Random(4)
    for x in (-1.5, 0.0, 1.5): add(beam((x, 0.55, 0.0), (x, -0.2, 1.4), 0.12, 0.12, wood), beam((x, 0.55, 0.0), (x, 0.7, 1.3), 0.1, 0.1, wood))
    z = 0.25
    for k in range(6):
        l = rnd.uniform(2.6, 3.7); xo = rnd.uniform(-0.15, 0.15); a = rnd.uniform(-0.05, 0.05)
        add(bx((l, 0.07, 0.22), (xo, -0.05 - 0.02 * (k % 2), z), (p1, p2, p3)[k % 3], rot=(0, a, 0)))
        z += 0.23
    add(bx((2.2, 0.08, 0.2), (0.4, -0.12, 0.55), p2, rot=(0, 0.6, 0)))
    for k in range(6): add(bl(0.3, (-1.6 + k * 0.62, -0.62 - 0.05 * (k % 2), 0.2), cloth if k % 2 else cloth_d, subdiv=1, noise=0.15, seed=k, scale=(1.5, 0.85, 0.65)))
    for k in range(4): add(bl(0.27, (-1.2 + k * 0.7, -0.62, 0.55), cloth_d if k % 2 else cloth, subdiv=1, noise=0.15, seed=k + 9, scale=(1.4, 0.8, 0.6)))
    # coiled barbed wire on top
    for k in range(3): add(tyre(0.2, 0.012, (0, 0, 0), m=iron, seg=8) and put(tyre(0.2, 0.012, (0, 0, 0), m=iron, seg=8), (-1.2 + k * 1.2, -0.18, 1.5), rot=(0.3, 0.2, 0.4)) if False else None)
    for k in range(3): put(tyre(0.2, 0.014, (0, 0, 0), m=iron, seg=8), (-1.2 + k * 1.2, -0.15, 1.5), rot=(0.4, 0.0, 0.3 * k))

@model
def Gate_Pillars_Arch():
    W = 5.6; m = begin('Gate_Pillars_Arch', [(-2.2, 0, 0.75), (2.2, 0, 0.75)], ['gate', 'wall'], h=4.3, kind='gate')
    st = M('plaster', '#d8c9a4'); st_d = M('plaster_d', '#b5a47e'); mud = M('mudbrick_d', '#97795a'); wash = M('plaster_w', '#ebe2c9'); dark = M('glass_dark', '#26211e'); wood = M('wood_d', '#5b4330')
    for sx in (-1, 1):
        x = sx * 2.2
        add(bx((1.2, 1.2, 0.4), (x, 0, 0.2), mud, bevel=0.05), bx((1.0, 1.0, 3.0), (x, 0, 1.9), st, bevel=0.04, taper=(0.92, 0.92)), bx((1.3, 1.3, 0.2), (x, 0, 3.5), wash, bevel=0.03))
        for k in range(2): put(merlon(1.4, 0.3, wash), (x + (k - 0.5) * 0.5, 0.0, 3.6)) if False else None
        put(merlon(1.6, 0.4, wash), (x, 0, 3.6))
    # arch beam between the pillars: flat span with an arched soffit
    add(bx((W - 0.2, 1.0, 0.8), (0, 0, 3.2), st, bevel=0.03), bx((W + 0.2, 1.2, 0.2), (0, 0, 3.7), wash, bevel=0.03))
    add(fp(arch_ring(0, 3.4, 0.35, 2.4, 2.4, 10, 0.9), 1.0, 0.5, wash_ := M('plaster_w', '#ebe2c9')))
    for k in range(7): put(merlon(1.0, 0.3, wash), (-2.4 + k * 0.8, 0.0, 3.8))
    add(bx((3.0, 0.9, 0.15), (0, 0, 0.08), mud))     # worn threshold

# ====================================================================== GRAVEYARD (no crosses)
def round_top(w, h, r_seg=8):
    r = w / 2; pts = [(-r, 0), (r, 0), (r, h - r)]
    pts += [(r * math.cos(PI * i / r_seg), h - r + r * math.sin(PI * i / r_seg)) for i in range(1, r_seg)]
    pts += [(-r, h - r)]
    return pts

def grave_mats():
    return [M('stone_l', '#aeb1b2'), M('stone', '#8a8d8f'), M('stone_d', '#62666a')], M('moss', '#5c7a3c'), M('engrave', '#3d4043'), M('dirt_d', '#4e3b28')

@model
def Gravestone_A():
    st, moss, eng, dirt = grave_mats()
    m = begin('Gravestone_A', [(0, 0, 0.35)], ['grave'], h=1.15, kind='gravestone')
    add(bx((0.9, 0.5, 0.14), (0, 0, 0.07), st[2], bevel=0.02), fp(round_top(0.7, 1.0), 0.16, 0.08, st[1], z=0.12))
    add(fp(round_top(0.5, 0.75), 0.02, -0.08, st[2], x=0, z=0.3))
    put(patch(0.4, 0.2, moss, None, seed=2), (-0.15, -0.09, 0.2)); add(bl(0.14, (0.4, -0.12, 0.06), M('grass', '#4a6830'), subdiv=1, noise=0.3, seed=4, scale=(1, 0.8, 0.5)))
    m.root.rotation_euler = (0, 0, 0)

@model
def Gravestone_B():
    st, moss, eng, dirt = grave_mats()
    m = begin('Gravestone_B', [(0, 0, 0.45)], ['grave'], h=0.85, kind='gravestone')
    add(bx((1.1, 0.45, 0.12), (0, 0, 0.06), st[2], bevel=0.02), bx((0.95, 0.17, 0.78), (0, 0, 0.51), st[0], bevel=0.04, segs=1), bx((0.12, 0.2, 0.12), (0.4, -0.01, 0.92), st[2], rot=(0, 0, 0.4)))
    add(bx((0.62, 0.02, 0.05), (0, -0.09, 0.62), eng), bx((0.46, 0.02, 0.05), (0, -0.09, 0.5), eng), bx((0.54, 0.02, 0.05), (0, -0.09, 0.38), eng))
    put(patch(0.5, 0.25, moss, None, seed=3), (0.1, -0.1, 0.2))

@model
def Gravestone_C():
    st, moss, eng, dirt = grave_mats()
    m = begin('Gravestone_C', [(0, 0, 0.4)], ['grave'], h=1.65, kind='gravestone')
    add(bx((0.85, 0.5, 0.18), (0, 0, 0.09), st[2], bevel=0.02), bx((0.7, 0.4, 0.14), (0, 0, 0.25), st[1], bevel=0.02), fp(round_top(0.6, 1.4), 0.2, 0.1, st[0], z=0.32))
    add(bx((0.62, 0.025, 0.07), (0, -0.115, 1.0), eng), bx((0.44, 0.025, 0.05), (0, -0.115, 0.88), eng), bx((0.52, 0.025, 0.05), (0, -0.115, 0.76), eng), bx((0.36, 0.025, 0.05), (0, -0.115, 0.64), eng))
    add(sp(0.11, (0, -0.1, 1.38), eng, seg=6, scale=(1, 0.2, 1)))        # carved roundel
    put(patch(0.45, 0.3, moss, None, seed=4), (-0.15, -0.11, 0.45)); put(crack((0, 0, 1.1), (0.1, 0, 0.7), seed=2), (0.0, -0.11, 0.4))

@model
def Gravestone_D():
    st, moss, eng, dirt = grave_mats()
    m = begin('Gravestone_D', [(0, 0, 0.5)], ['grave'], h=0.75, kind='gravestone')
    add(bx((1.2, 0.6, 0.12), (0, 0, 0.06), st[2], bevel=0.02), bx((1.0, 0.2, 0.64), (0, 0, 0.44), st[1], bevel=0.03))
    for (x, z, sx, sz) in ((0, 0.73, 0.94, 0.07), (0, 0.17, 0.94, 0.07), (-0.44, 0.45, 0.07, 0.56), (0.44, 0.45, 0.07, 0.56)): add(bx((sx, 0.03, sz), (x, -0.11, z), st[0]))
    add(bx((0.8, 0.02, 0.38), (0, -0.105, 0.45), st[2]), bx((0.5, 0.02, 0.05), (0, -0.12, 0.5), eng), bx((0.36, 0.02, 0.05), (0, -0.12, 0.4), eng))
    add(bl(1.0, (0, -0.55, 0.0), dirt, subdiv=1, noise=0.12, seed=2, scale=(0.5, 0.55, 0.14), smooth=True))
    put(patch(0.5, 0.25, moss, None, seed=5), (0.3, -0.12, 0.2))

@model
def Gravestone_Broken():
    st, moss, eng, dirt = grave_mats()
    m = begin('Gravestone_Broken', [(0, 0, 0.4)], ['grave', 'ruin'], h=0.8, kind='gravestone')
    add(bx((0.9, 0.5, 0.12), (0, 0, 0.06), st[2], bevel=0.02, rot=(0, 0.0, 0.05)))
    add(fp([(-0.33, 0), (0.33, 0), (0.33, 0.5), (0.12, 0.62), (-0.05, 0.48), (-0.33, 0.58)], 0.16, 0.08, st[1], z=0.12))
    add(fp([(-0.3, 0), (0.28, 0), (0.28, 0.2), (0.0, 0.36), (-0.3, 0.3)], 0.16, 0.0, st[0], x=0.0, z=0.0), ) if False else None
    chunk = fp([(-0.26, 0), (0.26, 0), (0.22, 0.28), (0.0, 0.4), (-0.26, 0.24)], 0.15, 0.0, st[0]); at([chunk], (0.55, -0.5, 0.1), rot=(0.0, 0.0, 0.0)); chunk.rotation_euler = (-1.35, 0.3, 0.5); add(chunk)
    add(bx((0.2, 0.15, 0.12), (-0.5, -0.35, 0.07), st[1], rot=(0, 0, 0.8)), bx((0.15, 0.12, 0.1), (0.0, -0.7, 0.06), st[2], rot=(0, 0, 0.3)))
    put(crack((0, 0, 0.55), (0.1, 0, 0.2), seed=3), (0.0, -0.09, 0.15)); put(patch(0.4, 0.22, moss, None, seed=6), (-0.1, -0.09, 0.2))

@model
def Grave_Mound():
    st, moss, eng, dirt = grave_mats()
    m = begin('Grave_Mound', [], ['grave', 'deco'], h=1.0, kind='grave_mound')
    add(bl(1.0, (0, 0.1, 0.02), M('dirt', '#6b5238'), subdiv=2, noise=0.08, seed=3, scale=(0.62, 1.15, 0.32), smooth=True, flat_bottom=0.1))
    add(bl(1.0, (0, 0.1, 0.03), dirt, subdiv=1, noise=0.15, seed=5, scale=(0.5, 0.85, 0.2), smooth=True))
    for i in range(7):
        y = -0.85 + i * 0.3
        for sx in (-1, 1): add(bl(0.13, (sx * 0.62, y + 0.2, 0.08), st[i % 3], subdiv=1, noise=0.25, seed=i + sx * 4, scale=(1, 1, 0.8), flat_bottom=0.3))
    # plank marker on a post, slightly leaning
    wood = M('wood_d', '#6f5233'); plank = M('plank', '#a88455')
    marker = [bx((0.08, 0.06, 0.9), (0, 0, 0.45), wood), bx((0.5, 0.05, 0.3), (0, -0.04, 0.75), plank, rot=(0, 0, 0.0)), bx((0.52, 0.03, 0.05), (0, -0.07, 0.8), M('engrave', '#3d4043')), bx((0.4, 0.03, 0.04), (0, -0.07, 0.7), M('engrave', '#3d4043'))]
    put(marker, (0, 1.0, 0.0), rot=(0.0, 0.12, 0.0))
    for k in range(5): add(cy(0.015, 0.35, (-0.3 + k * 0.2, 0.3 + 0.2 * (k % 2), 0.28), M('dead', '#6e6252'), r2=0.004, seg=4, rot=(0.2 * (k - 2), 0.1, 0)))
    add(bl(0.2, (0.0, -0.9, 0.1), M('grass', '#5d7a3a'), subdiv=1, noise=0.3, seed=8, scale=(1.3, 1, 0.5)))

@model
def Crypt_A():
    W, D, H, t = 3.6, 3.4, 2.5, 0.35
    m = begin('Crypt_A', perim_coll(W, D, 1.0), ['building', 'grave'], h=3.6, kind='crypt')
    st = M('stone', '#8a8d8f'); st_d = M('stone_d', '#62666a'); st_l = M('stone_l', '#aeb1b2'); moss = M('moss', '#5c7a3c'); dark = M('glass_dark', '#1f1d1b'); iron = M('iron', '#3b3f44'); rust = M('rust', '#9b5a36')
    door_ = [fp(arch_pts(0, 1.3, 0, 1.4, 9), 0.1, 0.2, dark), fp(arch_ring(0, 1.3, 0.22, 0, 1.4, 9), 0.34, 0.02, st_l)] + [bx((0.03, 0.04, 2.0 - 0.0 * k), (-0.5 + k * 0.25, 0.0, 1.0), iron) for k in range(5)] + [bx((1.3, 0.04, 0.05), (0, 0.0, 0.5), iron), bx((1.3, 0.04, 0.05), (0, 0.0, 1.5), iron)]
    f = {'f': [dict(u=0.0, w=1.3, h=1.4, zb=0, asm=door_)]}
    rnd = random.Random(2)
    for s in 'fblr':
        L = W if s in 'fb' else D - 2 * t
        o = wall_asm(L, H, t, st, f.get(s, []) if s == 'f' else []); loc, rz = side_xf(s, W, D); put(o, loc, rz)
    # stone blocks relief (courses) on the walls
    for s in 'fblr':
        L = (W if s in 'fb' else D) - 0.4
        o = [bx((L, 0.04, 0.05), (0, -0.01, 0.8 + k * 0.7), st_d) for k in range(3)] if s != 'f' else [bx((L, 0.04, 0.05), (0, -0.01, 0.8 + k * 0.7), st_d) for k in (1, 2)]
        loc, rz = side_xf(s, W, D); put(o, loc, rz)
    for sx in (-1, 1):
        for sy in (-1, 1): add(bx((0.4, 0.4, H + 0.05), (sx * (W / 2 - 0.1), sy * (D / 2 - 0.1), (H + 0.05) / 2), st_l, bevel=0.03))
    add(bx((W + 0.3, D + 0.3, 0.22), (0, 0, 0.11), st_d), bx((W + 0.2, D + 0.2, 0.2), (0, 0, H + 0.1), st_d, bevel=0.03))
    put(gable(W, D, 0.9, 0.3, 0.35, st_l, st, rows=5, rm=st_d, thick=0.2), (0, 0, H + 0.2), 0)
    put(gable_end(W, 0.88, 0.3, st, z0=H + 0.2, y=-D / 2 + 0.3), (0, 0, 0)); put(gable_end(W, 0.88, 0.3, st, z0=H + 0.2, y=D / 2), (0, 0, 0))
    put(steps(2.0, 3, 0.13, 0.38, st_d), (0, -D / 2 - 0.15, 0))
    add(sp(0.16, (0, -D / 2 - 0.05, H + 1.0), st_l, seg=8))
    onside(patch(1.0, 0.8, moss, None, seed=3), 'f', W, D, u=-1.3, z=0.6); onside(patch(1.4, 0.9, moss, None, seed=4), 'l', W, D, u=0.5, z=0.5); onside(crack((0, 0, 2.2), (0.3, 0, 1.4), seed=5), 'l', W, D, u=-0.8)
    onside(vine((1.0, 0, 0.2), (1.3, 0, 2.2), seed=2), 'f', W, D)

@model
def Mausoleum_B():
    W, D, H = 3.8, 3.8, 2.6
    m = begin('Mausoleum_B', perim_coll(W, D, 1.0), ['building', 'grave'], h=5.2, kind='mausoleum')
    st = M('marble', '#c9c5b8'); st_d = M('marble_d', '#a7a396'); st_l = M('marble_l', '#e2ded0'); dome = M('copper_patina', '#5a8a7a', metal=0.3); dome_d = M('copper_patina_d', '#46705f', metal=0.3); dark = M('glass_dark', '#1f1d1b'); iron = M('iron', '#3b3f44'); moss = M('moss', '#5c7a3c')
    add(bx((W + 0.5, D + 0.5, 0.22), (0, 0, 0.11), st_d), bx((W, D, H), (0, 0, 0.22 + H / 2), st, bevel=0.03))
    for sx in (-1, 1):
        for sy in (-1, 1): add(bx((0.36, 0.36, H), (sx * (W / 2 - 0.05), sy * (D / 2 - 0.05), 0.22 + H / 2), st_l, bevel=0.03))
    add(bx((W + 0.3, D + 0.3, 0.3), (0, 0, 0.22 + H + 0.15), st_d, bevel=0.03), bx((W - 0.2, D - 0.2, 0.18), (0, 0, 0.22 + H + 0.39), st, bevel=0.02))
    # arched entrance with an iron door and flanking columns
    z0 = 0.22
    put([fp(arch_pts(0, 1.3, 0, 1.4, 9), 0.1, 0.0, dark), fp(arch_ring(0, 1.3, 0.25, 0, 1.4, 9), 0.3, 0.0, st_l)] + [bx((0.03, 0.04, 1.95), (-0.5 + k * 0.25, 0.08, 0.98), iron) for k in range(5)], (0, -D / 2 - 0.0, z0), 0)
    for sx in (-1, 1): put([cy(0.15, 2.1, (sx * 1.2, -0.4, 1.05), st_l, seg=10), cy(0.2, 0.15, (sx * 1.2, -0.4, 0.08), st_d, seg=10), cy(0.2, 0.15, (sx * 1.2, -0.4, 2.15), st_d, seg=10)], (0, -D / 2, z0))
    add(bx((W - 0.6, 0.7, 0.18), (0, -D / 2 - 0.45, z0 + 2.25), st_d))
    # drum + dome + finial (ball and spike, no cross)
    zt = 0.22 + H + 0.48
    add(cy(1.35, 0.7, (0, 0, zt + 0.35), st, seg=14), cy(1.45, 0.12, (0, 0, zt + 0.72), st_l, seg=14))
    add(lt([(1.4, zt + 0.78), (1.42, zt + 0.95), (1.25, zt + 1.5), (0.9, zt + 2.0), (0.45, zt + 2.35), (0.12, zt + 2.5), (0.01, zt + 2.52)], (0, 0, 0), dome, seg=14))
    for k in range(5): add(bx((0.05, 0.1, 1.2), (0, 0, 0), dome_d, rot=(0, 0.0, 0)) if False else None)
    add(sp(0.16, (0, 0, zt + 2.65), M('brass', '#b08a3c', metal=0.4), seg=8), cy(0.03, 0.5, (0, 0, zt + 3.0), M('brass', '#b08a3c', metal=0.4), r2=0.005, seg=5))
    for k in range(4): put(win(0.35, 0.5, st_d, dark, None, recess=0.05, f=0.05), (0, 0, 0), 0) if False else None
    put(steps(2.6, 3, 0.12, 0.4, st_d), (0, -D / 2 - 0.6, 0.0))
    onside(patch(1.2, 0.9, moss, None, seed=3), 'l', W, D, u=-0.3, z=0.7, off=0.0); onside(crack((0, 0, 2.4), (0.2, 0, 1.2), seed=3), 'r', W, D, u=0.6, z=0.22)
    onside(patch(1.0, 0.8, moss, None, seed=7), 'b', W, D, u=0.8, z=0.6)

@model
def Graveyard_Gate():
    W = 4.0; m = begin('Graveyard_Gate', line_coll(-W / 2 - 0.1, 0, W / 2 + 0.1, 0, 0.3, 0.7), ['gate', 'grave'], h=3.0, kind='gate')
    st = M('stone', '#8a8d8f'); st_d = M('stone_d', '#62666a'); st_l = M('stone_l', '#aeb1b2'); iron = M('iron', '#3b3f44'); rust = M('rust', '#9b5a36'); moss = M('moss', '#5c7a3c')
    for sx in (-1, 1):
        x = sx * (W / 2 + 0.3)
        add(bx((0.8, 0.8, 0.3), (x, 0, 0.15), st_d, bevel=0.03), bx((0.62, 0.62, 2.1), (x, 0, 1.35), st, bevel=0.04, taper=(0.92, 0.92)), bx((0.78, 0.78, 0.16), (x, 0, 2.48), st_l, bevel=0.03), sp(0.24, (x, 0, 2.82), st_l, seg=10))
        put(patch(0.4, 0.5, moss, None, seed=sx + 3), (x, -0.31, 0.7))
    for sx in (-1, 1):
        lw = W / 2 - 0.04; cx = sx * (lw / 2 + 0.02)
        add(bx((lw, 0.05, 0.07), (cx, 0, 0.35), iron), bx((lw, 0.05, 0.07), (cx, 0, 1.55), iron), bx((lw, 0.05, 0.06), (cx, 0, 1.9), iron), bx((0.07, 0.05, 1.8), (cx - sx * (lw / 2 - 0.04), 0, 1.1), iron), bx((0.07, 0.05, 1.8), (cx + sx * (lw / 2 - 0.04), 0, 1.1), iron))
        for o in iron_bars(lw - 0.2, 1.6, 8, iron, iron, 0.0): o.location.x += cx; o.location.z += 0.3; add(o)
        # decorative arc (scroll) at the top of each leaf: a half ring made from a tube
        n = 8; arc = [(cx - sx * (lw / 2 - 0.1) + sx * (lw - 0.2) * i / n * 0.5 * 2 / 2 * 0 + (sx * (lw - 0.2)) * i / n, 0.0, 1.9 + 0.25 * math.sin(PI * i / n)) for i in range(n + 1)]
        add(tb(arc, [0.018] * (n + 1), iron, seg=4))
    add(bx((0.1, 0.12, 0.12), (0.0, -0.05, 1.0), iron), tb([(-0.12, -0.08, 1.0), (0.0, -0.12, 0.88), (0.12, -0.08, 1.0)], [0.02] * 3, rust, seg=4))
    add(bl(0.25, (W / 2 + 0.9, -0.5, 0.06), M('grass', '#4a6830'), subdiv=1, noise=0.3, seed=5, scale=(1.4, 1, 0.4)))

@model
def Bridge_Small():
    L, Wd = 5.0, 1.9
    m = begin('Bridge_Small', line_coll(-L / 2 + 0.3, -Wd / 2 + 0.1, L / 2 - 0.3, -Wd / 2 + 0.1, 0.18, 0.6) + line_coll(-L / 2 + 0.3, Wd / 2 - 0.1, L / 2 - 0.3, Wd / 2 - 0.1, 0.18, 0.6), ['deco'], h=1.2, kind='bridge')
    plank = M('plank', '#a88455'); plank_d = M('plank_d', '#8a6a40'); plank_g = M('plank_g', '#8d8575'); log = M('log', '#7e5f3e'); log_d = M('log_d', '#6b4f33'); rope = M('rope', '#b9a173'); stone = M('stone_d', '#62666a'); rnd = random.Random(6)
    z = 0.35
    for sy in (-0.65, 0.0, 0.65): add(rod((-L / 2 - 0.3, sy, z - 0.12), (L / 2 + 0.3, sy, z - 0.12), 0.12, log_d, 7))
    n = 23
    for i in range(n):
        x = -L / 2 + 0.1 + i * (L - 0.2) / (n - 1)
        if i == 12: continue
        add(bx((0.2, Wd + rnd.uniform(-0.1, 0.1), 0.07), (x, rnd.uniform(-0.04, 0.04), z + 0.0 + rnd.uniform(-0.01, 0.015)), (plank, plank_d, plank_g)[i % 3], rot=(0, 0, rnd.uniform(-0.03, 0.03))))
    for sx in (-1, 1):
        for k in range(4):
            x = -L / 2 + 0.25 + k * (L - 0.5) / 3
            add(cy(0.07, 1.05, (x, sx * (Wd / 2 - 0.02), z + 0.5), log, r2=0.06, seg=6))
        add(rod((-L / 2 + 0.25, sx * (Wd / 2 - 0.02), z + 0.95), (L / 2 - 0.25, sx * (Wd / 2 - 0.02), z + 0.95), 0.05, log_d, 6), rod((-L / 2 + 0.25, sx * (Wd / 2 - 0.02), z + 0.55), (L / 2 - 0.25, sx * (Wd / 2 - 0.02), z + 0.52), 0.035, rope, 4))
    for sx in (-1, 1):
        for ex in (-1, 1): add(bl(0.45, (ex * (L / 2 + 0.3), sx * 0.6, 0.15), stone, subdiv=1, noise=0.25, seed=int(ex * 3 + sx), scale=(1.2, 1, 0.5)))
    add(bx((0.6, 0.12, 0.04), (0.2, 0.2, z + 0.04), plank_d, rot=(0, 0, 0.2)))

# ====================================================================== MAIN
def consolidate(m):
    """join all parts of a model by material (fewer nodes, same geometry)"""
    groups = {}
    for o in m.meshes():
        key = o.data.materials[0].name if o.data.materials and o.data.materials[0] else 'none'
        groups.setdefault(key, []).append(o)
    parts = []
    for key, objs in groups.items():
        parts.append(join(objs, f'{m.name}__{key}') if len(objs) > 1 else objs[0])
    m.parts = parts

def tris(m):
    return sum(len(p.vertices) - 2 for o in m.meshes() for p in o.data.polygons)

def main():
    new_scene()
    for name, fn in REG:
        if ONLY and name not in ONLY: continue
        fn()
    for m in MODELS: consolidate(m)
    for m in MODELS: m.meta['tris'] = tris(m)
    man = export_models(MODELS, OUT, spacing=26.0, rays=10)
    print('models:', len(MODELS), 'tris:', sum(v['tris'] for v in man.values()))
    for k, v in man.items(): print(f"  {k:34s} tris={v['tris']:5d} size={v['size']} coll={len(v['collider'])}")

if __name__ == '__main__':
    main()
