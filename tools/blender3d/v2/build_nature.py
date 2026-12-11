"""
Gravewave 3D - NATURE category (trees, wood, plants, rocks, ground).  Re-runnable:

  /home/claude/bpyenv/bin/python build_nature.py                       # everything -> /home/claude/the-ii-zombie-game/3d/models/nature.glb/.json
  /home/claude/bpyenv/bin/python build_nature.py trees rocks --out /tmp/nature/part.glb      # only some groups (trees wood plants rocks ground)
"""
import sys, math, random, os, json, argparse
sys.path.insert(0, '/home/claude/the-ii-zombie-game/tools/blender3d/v2')
import gw_kit as K
from gw_kit import *
import bpy, bmesh
from mathutils import Vector, Quaternion, Matrix, Euler

V = Vector
OUT = '/home/claude/the-ii-zombie-game/3d/models/nature.glb'
TAU = math.tau

# ============================================================================ materials (one hex per name!)
_REG = {}
def M(name, hexc, **kw):
    if name in _REG:
        assert _REG[name][0] == hexc, f'material {name} redefined'
        return _REG[name][1]
    m = mat(name, hexc, **kw); _REG[name] = (hexc, m); return m

def lerp(a, b, t): return a + (b - a) * t

# ============================================================================ geometry helpers
def bez(p0, p1, p2, n):
    p0, p1, p2 = V(p0), V(p1), V(p2)
    return [p0 * (1 - t) ** 2 + p1 * (2 * t * (1 - t)) + p2 * (t * t) for t in [i / (n - 1) for i in range(n)]]

def limb(name, p0, p1, r0, r1, mt, bow=(0, 0, 0.2), n=3, seg=5, smooth=True):
    p0 = V(p0); p1 = V(p1); c = (p0 + p1) / 2 + V(bow)
    return tube(name, bez(p0, c, p1, n), [lerp(r0, r1, i / (n - 1)) for i in range(n)], mt, seg=seg, smooth=smooth)

def _frames(pts):
    fr = []; n = len(pts)
    for i in range(n):
        t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        ref = V((0, 0, 1)) if abs(t.z) < 0.95 else V((1, 0, 0))
        u = t.cross(ref).normalized(); v = u.cross(t).normalized(); fr.append((t, u, v))
    return fr

def loft(name, pts, secs, material, smooth=False, cap=True, loc=(0, 0, 0), rot=(0, 0, 0)):
    """Sweep per-station cross-sections [(u,v),..] (closed loops, lateral u / up v) along a polyline. Blades, fronds, bark tubes, ribbons."""
    pts = [V(p) for p in pts]; bm = bmesh.new(); fr = _frames(pts); rings = []
    for p, (t, u, v), sec in zip(pts, fr, secs):
        rings.append([bm.verts.new(p + u * a + v * b) for a, b in sec])
    k = len(rings[0])
    for i in range(len(rings) - 1):
        for j in range(k):
            try: bm.faces.new((rings[i][j], rings[i][(j + 1) % k], rings[i + 1][(j + 1) % k], rings[i + 1][j]))
            except ValueError: pass
    if cap:
        for ring in (rings[0], rings[-1]):
            try: bm.faces.new(ring)
            except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return K._from_bm(name, bm, material, loc, rot, smooth)

def blade_pts(base, phi, L, th0, curl, n=5):
    """Arc: heading angle from vertical th0 -> th0+curl, direction phi in XY."""
    h = V((math.cos(phi), math.sin(phi), 0)); p = V(base); pts = [V(p)]
    for i in range(1, n):
        t = (i - 0.5) / (n - 1); th = th0 + curl * t ** 1.4
        p = p + (h * math.sin(th) + V((0, 0, 1)) * math.cos(th)) * (L / (n - 1)); pts.append(V(p))
    return pts

def blade(name, base, phi, L, w, th0, curl, material, n=3, fold=0.3, th=0.012, tip=True, zig=0.0):
    """Low-poly grass blade: 3-vertex ridge cross-section, n stations (14 tris at n=3)."""
    pts = blade_pts(base, phi, L, th0, curl, n); secs = []
    for i in range(n):
        t = i / (n - 1); ww = w * (1 - t ** 1.3 if tip else 1 - 0.3 * t) + 0.004
        secs.append([(-ww, 0), (ww, 0), (0, fold * ww + 0.004)])
    return loft(name, pts, secs, material, smooth=False)

def fir_tier(name, r, h, loc, material, seg=10, seed=0, jag=0.24, hollow=0.28, rot=(0, 0, 0)):
    """Star-shaped drooping conifer skirt (jagged rim, hollow underside)."""
    rnd = random.Random(seed); bm = bmesh.new(); top = bm.verts.new((0, 0, h)); mid = []; base = []
    for i in range(seg):
        a = TAU * (i + rnd.random() * 0.3) / seg
        rm = r * 0.5 * (0.9 + 0.2 * rnd.random())
        mid.append(bm.verts.new((rm * math.cos(a), rm * math.sin(a), h * 0.55)))
        rb = r * (1 - jag * (i % 2) + (rnd.random() - 0.5) * 0.12)
        base.append(bm.verts.new((rb * math.cos(a), rb * math.sin(a), -0.05 * h * (i % 2))))
    hub = bm.verts.new((0, 0, h * hollow))
    for i in range(seg):
        j = (i + 1) % seg
        bm.faces.new((top, mid[i], mid[j])); bm.faces.new((mid[i], base[i], base[j], mid[j])); bm.faces.new((hub, base[j], base[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return K._from_bm(name, bm, material, loc, rot, False)

def conifer(name, z0, z1, r_base, r_top, tiers, mats, seed, seg=10, tier_h=(2.0, 1.2), jag=0.24, hollow=0.28, lean=(0, 0)):
    rnd = random.Random(seed); objs = []
    for i in range(tiers):
        k = i / max(1, tiers - 1)
        z = lerp(z0, z1, k ** 0.92); r = lerp(r_base, r_top, k ** 0.9) * (0.93 + 0.14 * rnd.random()); h = lerp(tier_h[0], tier_h[1], k)
        mt = mats[0] if k < 0.34 else (mats[1] if k < 0.72 else mats[2])
        objs.append(fir_tier(f'{name}_{i}', r, h, (lean[0] * k * k, lean[1] * k * k, z), mt, seg=seg, seed=rnd.randrange(9999), jag=jag, hollow=hollow,
                             rot=(0, 0, rnd.random() * TAU)))
    return join(objs, name)

def crown(name, c, rx, ry, rz, n, br, mats, seed, subdiv=1, noise=0.28, flat_z=0.78, shell=0.5, zr=None, bias=-0.55, smooth=False):
    """Lush crown: many overlapping blobs in 3 tones (dark low, mid, light top) inside an ellipsoid."""
    rnd = random.Random(seed); groups = [[], [], []]; zlo, zhi = zr if zr else (c[2] - rz, c[2] + rz)
    for i in range(n):
        u = rnd.uniform(bias, 1.0); a = rnd.random() * TAU; s = math.sqrt(max(0.0, 1 - u * u)); d = V((s * math.cos(a), s * math.sin(a), u))
        rad = shell + (1 - shell) * rnd.random()
        p = V((c[0] + d.x * rx * rad, c[1] + d.y * ry * rad, c[2] + d.z * rz * rad))
        t = (p.z - zlo) / max(0.01, zhi - zlo); k = 0 if t < 0.36 else (1 if t < 0.7 else 2)
        r = br * (0.72 + 0.5 * rnd.random())
        groups[k].append(blob(f'{name}_{i}', r, p, mats[k], subdiv=subdiv, noise=noise, seed=rnd.randrange(10 ** 6), scale=(1, 1, flat_z), smooth=smooth,
                              rot=(0, 0, rnd.random() * TAU)))
    objs = [join(g, f'{name}_m{k}') for k, g in enumerate(groups) if g]
    return objs

def trunk(name, H, r0, r1, mt, lean=(0, 0), n=6, flare=1.6, seg=7, wob=0.05, seed=0, power=1.8, noise=0.015):
    rnd = random.Random(seed); pts = []; rr = []
    for i in range(n):
        t = i / (n - 1); z = H * t ** 1.3 - (0.06 if i == 0 else 0.0); s = t ** power
        pts.append(V((lean[0] * s + (rnd.random() - .5) * wob * min(1, t * 4), lean[1] * s + (rnd.random() - .5) * wob * min(1, t * 4), z)))
        rr.append(lerp(r0, r1, t) * (1 + (flare - 1) * math.exp(-9 * t)))
    ob = tube(name, pts, rr, mt, seg=seg, smooth=True)
    if noise: noise_displace(ob, noise, 1.0, seed)
    return ob, pts

def roots(name, r, mt, n=4, seed=0, length=1.0, base_z=0.55, seg=4):
    rnd = random.Random(seed); out = []
    for k in range(n):
        a = TAU * k / n + rnd.random() * 0.7; Lr = r * (0.9 + rnd.random() * 0.9) * length; c, s = math.cos(a), math.sin(a)
        pts = [V((c * r * 0.3, s * r * 0.3, base_z)), V((c * (r + Lr * 0.4), s * (r + Lr * 0.4), base_z * 0.38)), V((c * (r + Lr), s * (r + Lr), -0.05))]
        out.append(tube(f'{name}_{k}', pts, [r * 0.5, r * 0.34, r * 0.1], mt, seg=seg))
    return out

def branchy(out, starts, mt, mt2, rnd, name, budget, spread=0.6, up=0.18, kids=(2, 3), shrink=0.72, rshrink=0.6, twist=0.35):
    """Breadth-first bare/dead branch system with a hard branch-count budget (keeps tris low). starts=[(p,d,L,r,depth)]."""
    q = [(V(p), V(d).normalized(), L, r, dep) for (p, d, L, r, dep) in starts]
    while q and budget > 0:
        p, d, L, r, dep = q.pop(0); budget -= 1; p1 = p + d * L
        c = (p + p1) / 2 + V((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-0.3, 0.5))) * L * twist * 0.3
        out.append(tube(f'{name}_{len(out)}', bez(p, c, p1, 3), [r, r * 0.8, r * rshrink * 1.05], mt if dep % 2 == 0 else mt2, seg=4 if r > 0.05 else 3))
        if dep <= 0 or r * rshrink < 0.012: continue
        for _ in range(rnd.randint(*kids)):
            dd = (d + V((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-0.6, 1))) * spread + V((0, 0, up))).normalized()
            q.append((p1, dd, L * shrink * rnd.uniform(0.8, 1.15), r * rshrink, dep - 1))
    return budget

# ---- common tree materials
def bark(): return M('bark', '#5e4532')
def bark_d(): return M('bark_d', '#43301f')
def bark_l(): return M('bark_l', '#7d5f44')


# ============================================================================ more helpers (placement, paint, low-poly primitives)
def xf(objs, loc=(0, 0, 0), rot=(0, 0, 0), s=1.0):
    """Bake a transform into mesh data of one/many objects (sub-assemblies built around the origin, then placed)."""
    objs = list(objs) if isinstance(objs, (list, tuple)) else [objs]
    T = Matrix.Translation(loc) @ Euler(rot, 'XYZ').to_matrix().to_4x4() @ Matrix.Scale(s, 4)
    for o in objs:
        o.data.transform(o.matrix_basis); o.matrix_basis = Matrix.Identity(4); o.data.transform(T); o.data.update()
    return objs

def snoise(c, s=0.0, f=1.0):
    """Cheap smooth spatial noise in [-1,1] (for clustered moss / lichen / vein patches instead of per-face randomness)."""
    return (math.sin(c.x * 3.1 * f + s) + math.sin(c.y * 2.7 * f + s * 1.7 + 1.3) + math.sin(c.z * 3.7 * f + s * 0.6 + 2.1) + math.sin((c.x + c.y) * 1.9 * f + s * 2.3)) / 4

def paint(ob, mats, fn, seed=0):
    """Assign extra materials to faces: fn(center, normal, rnd) -> index into mats (1-based; 0 = keep base material)."""
    rnd = random.Random(seed)
    for mt in mats: ob.data.materials.append(mt)
    for p in ob.data.polygons:
        k = fn(p.center, p.normal, rnd)
        if k: p.material_index = k
    return ob

def cone(name, r, h, loc, mt, seg=4, rot=(0, 0, 0), r2=0.012, smooth=False):
    return cyl(name, r, h, loc, mt, r2=r2, seg=seg, rot=rot, smooth=smooth)

def gem(name, r, loc, mt, scale=(1, 1, 1), rot=(0, 0, 0)):
    """Octahedron: 8 tris. Berries, dates, bees, nuggets, flower centres."""
    bm = bmesh.new(); P = [(r * scale[0], 0, 0), (-r * scale[0], 0, 0), (0, r * scale[1], 0), (0, -r * scale[1], 0), (0, 0, r * scale[2]), (0, 0, -r * scale[2])]
    vs = [bm.verts.new(p) for p in P]
    for a, b, c in [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)]: bm.faces.new((vs[a], vs[b], vs[c]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return K._from_bm(name, bm, mt, loc, rot, False)

def disc(name, r, seg, loc, nrm, mt, seed=0, jit=0.0):
    """Single flat n-gon facing nrm (seg-2 tris). Wood rings, lily pads, paw prints."""
    rnd = random.Random(seed); bm = bmesh.new()
    vs = [bm.verts.new((r * (1 + (rnd.random() - .5) * jit) * math.cos(TAU * i / seg), r * (1 + (rnd.random() - .5) * jit) * math.sin(TAU * i / seg), 0)) for i in range(seg)]
    bm.faces.new(vs); q = V((0, 0, 1)).rotation_difference(V(nrm).normalized())
    return K._from_bm(name, bm, mt, loc, q.to_euler(), False)

def leaf_card(name, c, L, W, rot, mt, bulge=0.02):
    """Double-sided diamond leaf (4 tris)."""
    bm = bmesh.new(); t = [bm.verts.new(p) for p in [(0, -L / 2, 0), (W / 2, 0, bulge), (0, L / 2, 0), (-W / 2, 0, bulge)]]
    b = [bm.verts.new((p.co.x, p.co.y, p.co.z - 0.004)) for p in t]
    bm.faces.new((t[0], t[1], t[2])); bm.faces.new((t[0], t[2], t[3])); bm.faces.new((b[0], b[2], b[1])); bm.faces.new((b[0], b[3], b[2]))
    return K._from_bm(name, bm, mt, c, rot, False)

def star(name, c, r, mt, n=5, rot=(0, 0, 0), peak=0.18):
    """Flower head: star fan (2n tris), slightly peaked."""
    bm = bmesh.new(); ctr = bm.verts.new((0, 0, r * peak)); ring = []
    for i in range(2 * n):
        a = TAU * i / (2 * n); rr = r if i % 2 == 0 else r * 0.55; ring.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), 0)))
    for i in range(2 * n): bm.faces.new((ctr, ring[i], ring[(i + 1) % (2 * n)]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return K._from_bm(name, bm, mt, c, rot, False)

def rock(name, r, loc, material, seed, scale=(1, 1, 0.8), cuts=5, noise=0.16, subdiv=2, fb=0.3, rot_z=0.0, cut_d=(0.6, 0.84), up=0.9):
    """Chunky faceted rock: noisy icosphere clipped by random planes, flat bottom. loc = ground centre."""
    rnd = random.Random(seed); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0)
    for v in bm.verts: v.co *= 1 + (rnd.random() - 0.5) * 2 * noise
    for _ in range(cuts):
        n = V((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-0.25, up))).normalized(); d = rnd.uniform(*cut_d)
        for v in bm.verts:
            dp = v.co.dot(n)
            if dp > d: v.co -= n * (dp - d)
    for v in bm.verts:
        v.co.x *= scale[0]; v.co.y *= scale[1]; v.co.z *= scale[2]
        if v.co.z < -fb * scale[2]: v.co.z = -fb * scale[2]
    mz = min(v.co.z for v in bm.verts)
    for v in bm.verts: v.co *= r
    return K._from_bm(name, bm, material, (loc[0], loc[1], loc[2] - mz * r - 0.02), (0, 0, rot_z), False)

def moss_cap(rr, loc, seed, mt, n=2):
    rnd = random.Random(seed); out = []
    for i in range(n):
        out.append(blob(f'moss{i}', rr * rnd.uniform(0.4, 0.7), (loc[0] + rnd.uniform(-1, 1) * rr * 0.5, loc[1] + rnd.uniform(-1, 1) * rr * 0.5, loc[2]), mt, subdiv=1, noise=0.25,
                        seed=rnd.randrange(999), scale=(1, 1, 0.3)))
    return out

def gmats(prefix, cols): return [M(f'{prefix}_lo', cols[0]), M(prefix, cols[1]), M(f'{prefix}_hi', cols[2])]

def grass_clump(name, mats, n, rad, Lr, wr, seed, th_r=(0.05, 0.45), curl_r=(0.3, 1.1), n_st=3, center=(0, 0), fold=0.35):
    rnd = random.Random(seed); groups = [[] for _ in mats]
    for i in range(n):
        a = rnd.random() * TAU; d = rad * math.sqrt(rnd.random())
        base = (center[0] + math.cos(a) * d, center[1] + math.sin(a) * d, -0.02); phi = a + rnd.uniform(-0.6, 0.6); L = rnd.uniform(*Lr)
        k = int(((L - Lr[0]) / (Lr[1] - Lr[0] + 1e-6) * 0.6 + rnd.random() * 0.4) * len(mats)); k = min(k, len(mats) - 1)
        groups[k].append(blade(f'{name}{i}', base, phi, L, rnd.uniform(*wr), rnd.uniform(*th_r), rnd.uniform(*curl_r), mats[k], n=n_st, fold=fold))
    return [join(g, f'{name}_g{k}') for k, g in enumerate(groups) if g]

def add_pebbles(m, n, area, seed, mats, rmin=0.04, rmax=0.09, z=0.0):
    rnd = random.Random(seed)
    for i in range(n):
        a = rnd.random() * TAU; d = area * math.sqrt(rnd.random()); r = rnd.uniform(rmin, rmax)
        m.add(rock(f'pb{i}', r, (math.cos(a) * d, math.sin(a) * d, z), mats[i % len(mats)], seed + i, scale=(1.2, 1, 0.7), cuts=2, subdiv=1, noise=0.12, rot_z=rnd.random() * 3))

def tri_count(model):
    return sum(len(p.vertices) - 2 for o in model.meshes() for p in o.data.polygons)

# ============================================================================ TREES  (budget: < 900 tris each)
def pine_a():
    m = Model('Prop_Pine_A', collider=[(0, 0, 0.42)], tags=['tree'], res='wood')
    tr, pts = trunk('trunk', 7.8, 0.40, 0.10, bark(), lean=(0.3, 0.1), seed=1)
    m.add(tr); m.add(*roots('root', 0.40, bark(), 4, 2, 1.0))
    mats = [M('pine_lo', '#2b5a3c'), M('pine', '#3c7a4c'), M('pine_hi', '#62a35c')]
    m.add(conifer('fol', 2.3, 7.4, 2.25, 0.5, 8, mats, 5, seg=11, tier_h=(2.2, 1.7), lean=(0.3, 0.1)))
    return m

def pine_b():
    m = Model('Prop_Pine_B', collider=[(0, 0, 0.36)], tags=['tree'], res='wood')
    tr, pts = trunk('trunk', 10.5, 0.34, 0.07, bark_d(), lean=(-0.4, 0.2), seed=3, flare=1.5)
    m.add(tr); m.add(*roots('root', 0.34, bark_d(), 4, 4, 0.9))
    mats = [M('pine_b_lo', '#2a5a52'), M('pine_b', '#3d7d6b'), M('pine_b_hi', '#6aa98c')]
    m.add(conifer('fol', 3.4, 9.6, 1.65, 0.3, 10, mats, 8, seg=9, tier_h=(2.0, 1.5), jag=0.3, lean=(-0.4, 0.2)))
    return m

def pine_c():
    """Scots-type pine: tall orange-brown crooked trunk, bare below, cloudy jagged crown of stacked pads."""
    m = Model('Prop_Pine_C', collider=[(0, 0, 0.4)], tags=['tree'], res='wood')
    sc = M('bark_scots', '#9a5f3b'); sc2 = M('bark_scots_d', '#6d4028')
    tr, pts = trunk('trunk', 6.6, 0.36, 0.13, sc, lean=(1.3, -0.5), seed=7, wob=0.3, power=1.4)
    m.add(tr); m.add(*roots('root', 0.36, sc2, 4, 6, 1.1))
    mats = [M('pine_lo', '#2b5a3c'), M('pine', '#3c7a4c'), M('pine_hi', '#62a35c')]
    top = pts[-1]; rnd = random.Random(21); objs = []
    spots = [(0.0, 0.0, 0.1, 2.0), (-1.5, 0.7, -0.9, 1.7), (1.4, 0.9, -1.2, 1.6), (0.5, -1.5, -1.6, 1.5), (-0.9, -1.0, -2.4, 1.2)]
    for i, (dx, dy, dz, rr) in enumerate(spots):
        p = V((top.x + dx, top.y + dy, top.z + dz))
        if i > 0:
            sp = min(pts, key=lambda q: abs(q.z - (top.z + dz - 0.5))); m.add(limb(f'arm{i}', sp, p - V((0, 0, 0.15)), 0.09, 0.04, sc2, seg=4))
        for q in range(2):
            objs.append(fir_tier(f'pad{i}{q}', rr * (1.0 - 0.3 * q), 1.0 - 0.15 * q, (p.x, p.y, p.z + 0.4 * q), mats[q + 1], seg=9, seed=rnd.randrange(999), jag=0.3, hollow=0.2, rot=(0, 0, rnd.random() * TAU)))
    m.add(join(objs, 'pads'))
    return m

def spruce_small():
    m = Model('Prop_Spruce_Small', collider=[(0, 0, 0.18)], tags=['tree'], res='wood')
    tr, pts = trunk('trunk', 2.2, 0.17, 0.05, bark_d(), seed=9, flare=1.7, seg=6, n=4)
    m.add(tr); m.add(*roots('root', 0.17, bark_d(), 3, 3, 1.0, base_z=0.3, seg=3))
    mats = [M('spruce_lo', '#2f6044'), M('spruce', '#3f7c52'), M('spruce_hi', '#66a272')]
    m.add(conifer('fol', 0.35, 2.9, 1.35, 0.3, 6, mats, 12, seg=10, tier_h=(1.25, 1.0), jag=0.2, hollow=0.12))
    return m

def oak_a():
    m = Model('Prop_Oak_A', collider=[(0, 0, 0.5)], tags=['tree'], res='wood')
    tr, pts = trunk('trunk', 3.4, 0.46, 0.27, bark(), lean=(0.25, 0.1), seed=2, flare=1.9, seg=8, wob=0.1)
    m.add(tr); m.add(*roots('root', 0.46, bark(), 5, 5, 1.0, base_z=0.7))
    top = pts[-1]
    mats = [M('oak_lo', '#55793a'), M('oak', '#7aa143'), M('oak_hi', '#a9c85a')]
    lobes = [(-1.7, 0.5, 4.9, 1.2), (1.8, 0.2, 5.0, 1.25), (0.1, -1.6, 4.7, 1.15), (0.0, 0.2, 6.2, 1.4)]
    for i, (x, y, z, br) in enumerate(lobes):
        m.add(limb(f'limb{i}', (top.x * 0.8, top.y * 0.8, 2.5 + i * 0.15), (x * 0.55, y * 0.55, z - 1.0), 0.17, 0.08, bark(), bow=(0, 0, 0.3), seg=5))
        m.add(*crown(f'cr{i}', (x, y, z), 1.25, 1.25, 0.85, 6, br, mats, 100 + i, zr=(3.9, 7.2)))
    return m

def oak_b():
    m = Model('Prop_Oak_B', collider=[(0, 0, 0.58)], tags=['tree'], res='wood')
    tr, pts = trunk('trunk', 2.6, 0.58, 0.34, bark_d(), lean=(-0.5, 0.3), seed=4, flare=1.8, seg=8, wob=0.15)
    m.add(tr); m.add(*roots('root', 0.58, bark_d(), 5, 8, 1.1, base_z=0.8))
    m.add(gem('knot', 0.17, (0.0, -0.52, 1.1), M('bark_hole', '#2a1c12'), scale=(1, 0.5, 1.5)))
    top = pts[-1]
    mats = [M('oak2_lo', '#5b7c33'), M('oak2', '#86a83f'), M('oak2_hi', '#b5cc56')]
    lobes = [(-2.4, 0.8, 4.2, 1.2), (2.3, -0.4, 4.4, 1.25), (0.2, -2.2, 4.0, 1.1), (-0.3, 2.2, 4.3, 1.15), (0.0, 0.0, 5.6, 1.5)]
    for i, (x, y, z, br) in enumerate(lobes):
        m.add(limb(f'limb{i}', (top.x * 0.8, top.y * 0.8, 2.0 + 0.1 * i), (x * 0.6, y * 0.6, z - 0.9), 0.2, 0.08, bark_d(), bow=(0, 0, 0.25), seg=5))
        m.add(*crown(f'cr{i}', (x, y, z), 1.1, 1.1, 0.7, 5, br, mats, 200 + i, zr=(3.2, 6.6)))
    return m

def acacia(name, seed, H=4.6, spread=2.5, trunks=2, pad_r=1.7, tone=0):
    m = Model(name, collider=[(0, 0, 0.3)], tags=['tree'], res='wood')
    rnd = random.Random(seed)
    cols = [('#566e2c', '#718c37', '#92aa4a'), ('#617a33', '#7f9840', '#9fb454')][tone]
    mats = [M(f'acacia{tone}_lo', cols[0]), M(f'acacia{tone}', cols[1]), M(f'acacia{tone}_hi', cols[2])]
    bk = M('bark_acacia', '#5a4636')
    tr, pts = trunk('trunk', H * 0.45, 0.3, 0.2, bk, lean=(0.3, -0.2), seed=seed, flare=1.8, wob=0.15, seg=7)
    m.add(tr); m.add(*roots('root', 0.3, bk, 4, seed + 1, 1.0))
    top = pts[-1]
    for i in range(trunks + 1):
        a = TAU * i / (trunks + 1) + rnd.random() * 0.8; dist = spread * 0.38 * (0.7 + rnd.random() * 0.6)
        end = V((top.x + math.cos(a) * dist, top.y + math.sin(a) * dist, H * 0.9 + rnd.random() * 0.3))
        m.add(limb(f'fork{i}', top, end, 0.17, 0.07, bk, bow=(0.2 * math.cos(a), 0.2 * math.sin(a), 0.3), seg=5))
    zc = H * 0.9
    m.add(*crown('padA', (top.x * 0.5, top.y * 0.5, zc), spread * 0.55, spread * 0.55, 0.15, 3, pad_r, mats, seed + 5, subdiv=2, flat_z=0.36, shell=0.35, zr=(zc - 0.4, zc + 1.0), bias=-0.2, noise=0.17))
    m.add(*crown('padB', (top.x * 0.5, top.y * 0.5, zc + 0.35), spread * 0.8, spread * 0.8, 0.15, 7, pad_r * 0.6, mats, seed + 9, subdiv=1, flat_z=0.4, shell=0.55, zr=(zc - 0.4, zc + 1.0), bias=-0.2, noise=0.2))
    return m

def acacia_a(): return acacia('Prop_Acacia_A', 3, H=5.2, spread=2.7, trunks=2, pad_r=1.7, tone=0)
def acacia_b(): return acacia('Prop_Acacia_B', 8, H=3.7, spread=2.1, trunks=3, pad_r=1.35, tone=1)

def palm(name, H, lean, nfr, seed, n_tr=14, rad=0.3, dates=3, fr_len=4.0, ndate=5, seg=6):
    """Single palm: ringed curved trunk, drooping fronds, date clusters. Returns (objs, top)."""
    rnd = random.Random(seed); objs = []
    bk = M('palm_bark', '#7a6049'); bk2 = M('palm_bark_d', '#574232'); pts = []; secs = []
    for i in range(n_tr):
        t = i / (n_tr - 1); z = H * t - (0.06 if i == 0 else 0.0)
        pts.append(V((lean[0] * t ** 1.8 + 0.1 * math.sin(t * 5 + seed), lean[1] * t ** 1.8 + 0.08 * math.cos(t * 4 + seed), z)))
        r = lerp(rad, rad * 0.66, t) * (1 + 0.55 * math.exp(-10 * t)) * (1.08 if i % 2 == 0 else 0.92)
        if t > 0.94: r *= 1.28
        secs.append([(r * math.cos(TAU * k / seg), r * math.sin(TAU * k / seg)) for k in range(seg)])
    tr = loft('trunk', pts, secs, bk, smooth=True); tr.data.materials.append(bk2)
    for pi, p in enumerate(tr.data.polygons):
        if pi < (n_tr - 1) * seg: p.material_index = 1 if (pi // seg) % 2 else 0
    objs.append(tr); top = pts[-1]
    fm = [M('palm_lo', '#3d6a2a'), M('palm', '#5a8c36'), M('palm_hi', '#7fab47')]; groups = [[], [], []]
    for i in range(nfr):
        phi = TAU * i * 0.618 + rnd.random() * 0.2; outer = (i % 3) / 2.0
        th0 = lerp(0.2, 1.1, outer) + rnd.random() * 0.1; curl = lerp(0.6, 2.0, outer)
        L = lerp(fr_len * 0.8, fr_len, outer) * (0.9 + 0.2 * rnd.random())
        n = 7; path = blade_pts(V((top.x, top.y, top.z + 0.05)), phi, L, th0, curl, n); secs = []
        for j in range(n):
            t = j / (n - 1); w = 0.8 * (math.sin(math.pi * min(1, 0.06 + 0.94 * t ** 0.65)) ** 0.8) * (0.6 if j % 2 else 1.0) + 0.03
            secs.append([(-w, -0.5 * w), (0, 0.1), (w, -0.5 * w)])
        mi = 0 if outer < 0.3 else (1 if outer < 0.9 else 2)
        if outer > 0.4 and i % 2: mi = 2
        groups[mi].append(loft(f'fr{i}', path, secs, fm[mi], smooth=False))
    for g in groups:
        if g: objs.append(join(g, 'frs'))
    objs.append(blob('bud', 0.3, (top.x, top.y, top.z + 0.05), fm[0], subdiv=1, noise=0.1, seed=3, scale=(1, 1, 0.8)))
    dm = M('date', '#c0661f'); dm2 = M('date_stalk', '#9a7a3a'); dobj = []
    for c in range(dates):
        a = TAU * c / max(1, dates) + rnd.random(); st = V((top.x + math.cos(a) * 0.3, top.y + math.sin(a) * 0.3, top.z - 0.2))
        end = st + V((math.cos(a) * 0.7, math.sin(a) * 0.7, -1.0)); dobj.append(tube(f'ds{c}', [st, end], [0.035, 0.02], dm2, seg=3))
        for q in range(ndate):
            t = rnd.uniform(0.3, 1.0); pp = st + (end - st) * t + V((rnd.uniform(-.12, .12), rnd.uniform(-.12, .12), rnd.uniform(-.1, .05)))
            dobj.append(gem(f'd{c}_{q}', 0.12, pp, dm, scale=(0.8, 0.8, 1.3)))
    objs.append(join(dobj, 'dates'))
    return objs, top

def palm_a():
    m = Model('Prop_DatePalm_A', collider=[(0, 0, 0.3)], tags=['tree'], res='wood', fruit='dates')
    o, t = palm('p', 7.0, (0.8, 0.3), 12, 1, n_tr=14, rad=0.3); m.add(*o); return m
def palm_b():
    m = Model('Prop_DatePalm_B', collider=[(0, 0, 0.3)], tags=['tree'], res='wood', fruit='dates')
    o, t = palm('p', 5.2, (-1.7, 0.6), 12, 7, n_tr=12, rad=0.32, dates=2, fr_len=3.6, ndate=6); m.add(*o); return m
def palm_c():
    m = Model('Prop_DatePalm_C', collider=[(-0.45, 0, 0.26), (0.55, 0.25, 0.26)], tags=['tree'], res='wood', fruit='dates')
    o, t = palm('pa', 6.4, (-0.9, 0.0), 6, 11, n_tr=9, rad=0.27, dates=1, fr_len=3.6, seg=5)
    for ob in o: ob.location = (-0.45, 0, 0)
    m.add(*o)
    o, t = palm('pb', 4.3, (1.1, 0.5), 6, 13, n_tr=8, rad=0.25, dates=1, fr_len=3.2, seg=5)
    for ob in o: ob.location = (0.55, 0.25, 0)
    m.add(*o); return m

def dead_tree(name, seed, H, r0, lean, budget=28, kids=(2, 3), nlimbs=4, snapped=False, tone=0, depth=2):
    m = Model(name, collider=[(0, 0, r0 * 0.9)], tags=['tree'], res='wood')
    cols = [('#7b6f5d', '#9b8d77'), ('#6a5f52', '#8c7f6c'), ('#74685a', '#a39682')][tone]
    d1 = M(f'dead{tone}', cols[0]); d2 = M(f'dead{tone}_l', cols[1]); rnd = random.Random(seed)
    tr, pts = trunk('trunk', H, r0, r0 * 0.4, d1, lean=lean, seed=seed, flare=1.7, wob=0.35, seg=6, power=1.3, noise=0.03)
    m.add(tr); m.add(*roots('root', r0, d1, 4, seed + 1, 1.2, base_z=0.5))
    starts = []
    for i in range(nlimbs):
        t = 0.45 + 0.55 * i / max(1, nlimbs - 1) if not snapped else 0.35 + 0.4 * i / max(1, nlimbs - 1)
        p = pts[min(len(pts) - 1, int(t * (len(pts) - 1)))]; a = TAU * i * 0.62 + rnd.random(); d = V((math.cos(a), math.sin(a), rnd.uniform(0.25, 0.9)))
        starts.append((p, d, H * lerp(0.42, 0.22, i / max(1, nlimbs - 1)), r0 * 0.5, depth))
    top = pts[-1]; out = []
    if not snapped: starts.append((top, V((lean[0] * 0.1, lean[1] * 0.1, 1)), H * 0.28, r0 * 0.42, depth))
    else:
        for q in range(4):
            a = TAU * q / 4 + 0.4
            out.append(cyl(f'spl{q}', r0 * 0.28, 0.9 + 0.5 * rnd.random(), (top.x + math.cos(a) * r0 * 0.22, top.y + math.sin(a) * r0 * 0.22, top.z + 0.2), d2, r2=0.012, seg=4, rot=(math.cos(a) * 0.18, math.sin(a) * 0.18, 0)))
    branchy(out, starts, d1, d2, rnd, 'b', budget, kids=kids)
    m.add(*out)
    return m

def dead_a(): return dead_tree('Prop_DeadTree_A', 5, 4.6, 0.34, (0.6, 0.2), budget=30, kids=(2, 3), nlimbs=5, tone=0)
def dead_b(): return dead_tree('Prop_DeadTree_B', 12, 3.4, 0.38, (-0.9, 0.5), budget=16, kids=(2, 2), nlimbs=4, snapped=True, tone=1, depth=1)
def dead_c(): return dead_tree('Prop_DeadTree_C', 21, 5.2, 0.3, (0.3, -0.7), budget=32, kids=(2, 3), nlimbs=6, tone=2)

def tree_burnt():
    m = Model('Prop_Tree_Burnt', collider=[(0, 0, 0.36)], tags=['tree'], res='wood')
    ch = M('charcoal', '#2a2623'); ch2 = M('charcoal_l', '#4d4640'); ash = M('ash', '#58544e'); em = M('ember_dull', '#c2491c')
    tr, pts = trunk('trunk', 4.3, 0.36, 0.2, ch, lean=(0.5, -0.2), seed=6, flare=1.5, wob=0.12, seg=7, noise=0.035)
    m.add(tr); m.add(*roots('root', 0.36, ch, 4, 9, 1.0))
    top = pts[-1]; rnd = random.Random(4)
    for q in range(5):
        a = TAU * q / 5 + 0.3
        m.add(cone(f'spl{q}', 0.12, 0.5 + 0.7 * rnd.random(), (top.x + math.cos(a) * 0.12, top.y + math.sin(a) * 0.12, top.z + 0.1), ch2, seg=4, rot=(math.cos(a) * 0.2, math.sin(a) * 0.2, 0)))
    for i, (t, a, L) in enumerate([(0.35, 0.5, 1.1), (0.5, 2.4, 0.9), (0.62, 4.0, 1.3), (0.75, 5.3, 0.7)]):
        p = pts[int(t * (len(pts) - 1))]; e = p + V((math.cos(a) * L, math.sin(a) * L, L * 0.55))
        m.add(limb(f'br{i}', p, e, 0.1, 0.04, ch, bow=(0, 0, 0.15), seg=4))
    m.add(blob('ashpile', 0.95, (0.1, 0.05, 0.02), ash, subdiv=1, noise=0.3, seed=3, scale=(1.2, 1, 0.1)))
    for q in range(3):
        a = TAU * q / 3; m.add(blob(f'coal{q}', 0.17, (math.cos(a) * 0.9, math.sin(a) * 0.9, 0.06), ch, subdiv=1, noise=0.3, seed=q, scale=(1.3, 0.8, 0.6)))
    for q in range(4):
        p = pts[1 + q]; a = q * 1.7
        m.add(gem(f'em{q}', 0.07, (p.x + math.cos(a) * 0.3, p.y + math.sin(a) * 0.3, p.z), em, scale=(1, 0.5, 1.4)))
    return m

def tree_sapling():
    m = Model('Prop_Tree_Sapling', collider=[(0, 0, 0.12)], tags=['tree', 'plant'], res='stick')
    bk = M('bark_young', '#7a6a47')
    tr, pts = trunk('trunk', 1.9, 0.055, 0.02, bk, lean=(0.15, 0.1), seed=3, flare=1.6, seg=5, n=5, noise=0.005)
    m.add(tr)
    mats = [M('sap_lo', '#6a9a3a'), M('sap', '#8cba45'), M('sap_hi', '#b5d85a')]
    rnd = random.Random(8); allc = []
    for i in range(5):
        a = TAU * i / 5 + rnd.random(); z = 0.7 + i * 0.22; p = pts[min(4, 1 + i // 2)]
        e = V((p.x + math.cos(a) * 0.55, p.y + math.sin(a) * 0.55, z + 0.4))
        m.add(limb(f'tw{i}', (p.x, p.y, z - 0.1), e, 0.02, 0.008, bk, seg=3))
        allc.append(blob(f'lf{i}', 0.27, e + V((0, 0, 0.05)), mats[i % 3], subdiv=1, noise=0.25, seed=i, scale=(1, 1, 0.8)))
    allc.append(blob('lft', 0.33, (pts[-1].x, pts[-1].y, pts[-1].z), mats[2], subdiv=1, noise=0.22, seed=17, scale=(1, 1, 0.9)))
    m.add(join(allc, 'leaves'))
    m.add(blob('mound', 0.4, (0, 0, 0.02), M('dirt', '#6b5238'), subdiv=1, noise=0.1, seed=2, scale=(1, 1, 0.22)))
    return m

def build_trees():
    return [pine_a(), pine_b(), pine_c(), spruce_small(), oak_a(), oak_b(), acacia_a(), acacia_b(), palm_a(), palm_b(), palm_c(), dead_a(), dead_b(), dead_c(), tree_burnt(), tree_sapling()]

# ============================================================================ WOOD
def end_face(name, r, loc, nrm, wl, wd, seg=8):
    """Cut-end of a log / stump top: concentric flat discs (rings) = 3 discs, ~16 tris."""
    n = V(nrm).normalized(); out = []
    for k, (rf, mt) in enumerate([(1.0, wl), (0.66, wd), (0.36, wl)]):
        out.append(disc(f'{name}{k}', r * rf, seg, V(loc) + n * (0.006 * (k + 1)), n, mt))
    return out

def log_parts(name, L, r, bark_m, wl, wd, seed=0, ends=(True, True), taper=0.9, seg=8, bumps=0.07, n=5):
    """Log lying along +X, centred at origin, axis at z=0 (place with xf). Returns objects."""
    rnd = random.Random(seed); pts = []; secs = []; out = []
    for i in range(n):
        t = i / (n - 1); pts.append(V((-L / 2 + L * t, rnd.uniform(-1, 1) * 0.03, rnd.uniform(-1, 1) * 0.02)))
        rr = r * lerp(1.0, taper, t) * (1 + rnd.uniform(-1, 1) * 0.04)
        secs.append([(rr * (1 + bumps * math.sin(k * 2.3 + i * 1.7)) * math.cos(TAU * k / seg), rr * (1 + bumps * math.sin(k * 2.3 + i * 1.7)) * math.sin(TAU * k / seg)) for k in range(seg)])
    out.append(loft(name + '_b', pts, secs, bark_m, smooth=True, cap=False))
    for side, on in zip((-1, 1), ends):
        if on: out += end_face(f'{name}_e{side}', r * (1.0 if side < 0 else taper) * 0.95, (side * L / 2, 0, 0), (side, 0, 0), wl, wd, seg)
    return out

def splinters(r, n, hmin, hmax, mt, seed, seg=4):
    rnd = random.Random(seed); out = []
    for i in range(n):
        a = TAU * i / n + rnd.random() * 0.4; rr = r * rnd.uniform(0.55, 0.85); h = rnd.uniform(hmin, hmax); tilt = 0.22 + rnd.random() * 0.2
        out.append(cone(f'spl{i}', r * 0.3, h, (math.cos(a) * rr, math.sin(a) * rr, h / 2 - 0.05), mt, seg=seg, rot=(math.sin(a) * tilt, -math.cos(a) * tilt, 0)))
    return out

def stump(name, r, h, bk, rings=True, res_n=4, seed=3, broken=False):
    m = Model(name, collider=[(0, 0, r * 0.85)], tags=['stump', 'resource'], res='wood')
    wl = M('wood_l', '#c8a56c'); wd = M('wood', '#a47c4a'); wdd = M('wood_d', '#7b5a36'); hole = M('bark_hole', '#2a1c12')
    body = lathe('body', [(r * 1.45, -0.03), (r * 1.2, h * 0.12), (r * 1.02, h * 0.4), (r * 0.95, h * 0.75), (r, h)], (0, 0, 0), bk, seg=10, smooth=True); noise_displace(body, 0.012, 1.0, seed)
    m.add(body); m.add(*roots('root', r * 0.95, bk, res_n, seed + 1, 0.55, base_z=h * 0.7))
    if not broken:
        m.add(*end_face('ring', r * 0.93, (0, 0, h), (0, 0, 1), wl, wd, 12)); m.add(disc('pith', r * 0.1, 6, (0, 0, h + 0.03), (0, 0, 1), wdd))
        rnd = random.Random(2)
        for i in range(3):
            a = TAU * i / 3 + 0.4; d = rnd.uniform(1.3, 1.7) * r
            m.add(box(f'chip{i}', (0.16, 0.07, 0.025), (math.cos(a) * d, math.sin(a) * d, 0.015), wl, rot=(0, 0, a + 0.5), bevel=0, segs=1))
    else:
        m.add(disc('hollow', r * 0.5, 7, (0, 0, h + 0.02), (0, 0, 1), hole))
        for sp in splinters(r * 0.95, 7, 0.25, 0.7, wl, 5): sp.location.z += h; m.add(sp)
        for sp in splinters(r * 0.6, 4, 0.12, 0.35, wd, 7): sp.location.z += h; m.add(sp)
        rnd = random.Random(3)
        for i in range(3):
            a = TAU * i / 3 + 0.8; d = rnd.uniform(1.2, 1.7) * r
            m.add(cone(f'frag{i}', 0.05, 0.5, (math.cos(a) * d, math.sin(a) * d, 0.04), wl, rot=(math.pi / 2, 0, a)))
    m.add(*moss_cap(r, (r * 0.7, -r * 0.8, h * 0.12), 5, M('moss', '#5f8c3c'), 2))
    return m

def stump_a(): return stump('Prop_Stump_A', 0.52, 0.62, bark())
def stump_b(): return stump('Prop_Stump_B', 0.42, 0.95, bark_d(), broken=True, seed=9)
def stump_pine():
    m = stump('Prop_Stump_Pine', 0.34, 0.5, M('bark_scots_d', '#6d4028'), seed=4, res_n=3); m.meta['variant_of'] = 'Prop_Pine_A'; return m

def log_fallen_a():
    m = Model('Prop_Log_Fallen_A', collider=[(-1.0, 0, 0.3), (0.0, 0, 0.32), (1.0, 0, 0.3)], tags=['log', 'resource'], res='wood')
    bk = bark(); wl = M('wood_l', '#c8a56c'); wd = M('wood', '#a47c4a'); mo = M('moss', '#5f8c3c')
    parts = log_parts('log', 3.2, 0.31, bk, wl, wd, seed=3, taper=0.86); xf(parts, (0, 0, 0.29)); m.add(*parts)
    for i, (x, a) in enumerate([(-0.7, 1.3), (0.6, -1.0), (1.1, 0.4)]):
        m.add(limb(f'stub{i}', (x, math.cos(a) * 0.24, 0.29 + math.sin(a) * 0.2 + 0.2), (x + 0.1, math.cos(a) * 0.65, 0.29 + math.sin(a) * 0.5 + 0.35), 0.06, 0.025, bark_d(), seg=4))
    m.add(*moss_cap(0.35, (-0.5, 0.05, 0.6), 8, mo, 2)); m.add(*moss_cap(0.3, (0.9, -0.1, 0.55), 9, mo, 2))
    for i, (x, y, z) in enumerate([(0.3, -0.27, 0.45), (-1.0, 0.25, 0.4)]): m.add(gem(f'fung{i}', 0.13, (x, y, z), M('fungus', '#d8c8a0'), scale=(1, 0.8, 0.5)))
    for i in range(2): m.add(box(f'chip{i}', (0.14, 0.06, 0.02), (1.8 + i * 0.25, -0.2 + 0.4 * i, 0.012), wl, rot=(0, 0, 0.7 + i), bevel=0, segs=1))
    return m

def log_fallen_b():
    m = Model('Prop_Log_Fallen_B', collider=[(-1.5, 0, 0.36), (-0.5, 0, 0.38), (0.5, 0, 0.38), (1.5, 0.05, 0.34)], tags=['log', 'resource'], res='wood')
    bk = M('bark_grey', '#6d5b4a'); wl = M('wood_l', '#c8a56c'); wd = M('wood', '#a47c4a'); mo = M('moss', '#5f8c3c'); hole = M('bark_hole', '#2a1c12')
    parts = log_parts('log', 4.4, 0.38, bk, wl, wd, seed=7, ends=(True, False), taper=0.78, bumps=0.1, n=6); xf(parts, (0, 0, 0.34)); m.add(*parts)
    sp = splinters(0.3, 6, 0.3, 0.8, wd, 11); xf(sp, (2.2, 0, 0.34), (0, math.pi / 2, 0)); m.add(*sp)
    m.add(disc('hollow', 0.17, 6, (2.21, 0, 0.34), (1, 0, 0), hole))
    for i, (x, a, L) in enumerate([(-1.0, 1.1, 0.9), (0.4, -0.9, 0.7)]):
        m.add(limb(f'br{i}', (x, math.sin(a) * 0.3, 0.34 + 0.25), (x + 0.15, math.sin(a) * (0.3 + L), 0.34 + 0.2 + L * 0.5), 0.07, 0.025, bark_d(), seg=4))
    m.add(*moss_cap(0.4, (-1.2, 0.0, 0.7), 12, mo, 3)); m.add(*moss_cap(0.4, (0.3, 0.1, 0.72), 13, mo, 2)); m.add(*moss_cap(0.3, (1.5, 0.0, 0.62), 14, mo, 1))
    for i, (x, y, z) in enumerate([(-0.3, -0.38, 0.45), (-0.1, -0.4, 0.58), (1.2, 0.36, 0.4)]): m.add(gem(f'fung{i}', 0.15 - i * 0.015, (x, y, z), M('fungus', '#d8c8a0'), scale=(1, 0.8, 0.5)))
    return m

def log_pile():
    m = Model('Prop_Log_Pile', collider=[(0, 0, 0.75)], tags=['log', 'resource', 'loot'], res='wood')
    bk = bark(); wl = M('wood_l', '#c8a56c'); wd = M('wood', '#a47c4a'); rnd = random.Random(5)
    for li, (n, sp, z) in enumerate([(3, 0.37, 0.19), (3, 0.34, 0.5), (2, 0.34, 0.78)]):
        for i in range(n):
            x = (i - (n - 1) / 2) * sp; r = 0.17 + rnd.uniform(-0.015, 0.02); L = 1.7 + rnd.uniform(-0.15, 0.15)
            parts = log_parts(f'l{li}{i}', L, r, bk, wl, wd, seed=rnd.randrange(999), taper=0.94, seg=7, bumps=0.05, n=3)
            xf(parts, (x, rnd.uniform(-0.06, 0.06), z), (0, 0, math.pi / 2 + rnd.uniform(-0.05, 0.05))); m.add(*parts)
    return m

def branch_pile():
    m = Model('Prop_Branch_Pile', collider=[], tags=['resource', 'deco'], res='stick')
    cols = [M('stick', '#9a8260'), M('stick_l', '#b79f78'), M('stick_d', '#7a6446')]; rnd = random.Random(9)
    for i in range(22):
        a = rnd.random() * TAU; d = 0.38 * math.sqrt(rnd.random()); layer = i // 8
        c = V((math.cos(a) * d, math.sin(a) * d, 0.05 + layer * 0.08 + rnd.random() * 0.03)); yaw = rnd.random() * math.pi; pitch = rnd.uniform(0, 0.55)
        L = rnd.uniform(0.8, 1.4); dv = V((math.cos(yaw) * math.cos(pitch), math.sin(yaw) * math.cos(pitch), math.sin(pitch))); r = rnd.uniform(0.03, 0.05)
        m.add(tube(f'st{i}', [c - dv * L / 2, c + dv * L / 2], [r, r * 0.55], cols[i % 3], seg=4, smooth=False))
    lm = M('leaf_dry', '#9a7a3a')
    for i in range(4):
        a = rnd.random() * TAU; d = rnd.uniform(0.1, 0.5); m.add(leaf_card(f'lf{i}', (math.cos(a) * d, math.sin(a) * d, 0.05), 0.2, 0.1, (0, 0, rnd.random() * 6), lm))
    return m

def driftwood():
    m = Model('Prop_Driftwood', collider=[(-0.3, 0, 0.3)], tags=['log', 'resource', 'deco'], res='wood')
    g1 = M('driftwood', '#b8ae9c'); g2 = M('driftwood_l', '#d6cebf'); g3 = M('driftwood_d', '#8c8372')
    n = 9; pts = []; secs = []
    for i in range(n):
        t = i / (n - 1); pts.append(V((-1.5 + 3.0 * t, 0.35 * math.sin(t * 3.2), 0.2 + 0.25 * math.sin(t * math.pi * 1.3) + 0.35 * t * t)))
        r = lerp(0.2, 0.07, t) * (1 + 0.18 * math.sin(t * 17)); ph = t * 4
        secs.append([(r * (1 + 0.15 * math.sin(k * 2 + ph)) * math.cos(TAU * k / 6 + ph * 0.3), r * (1 + 0.15 * math.sin(k * 2 + ph)) * math.sin(TAU * k / 6 + ph * 0.3)) for k in range(6)])
    body = loft('body', pts, secs, g1, smooth=True); noise_displace(body, 0.012, 1.0, 4); m.add(body)
    rnd = random.Random(5)
    for i in range(4):
        a = TAU * i / 4 + 0.2; p = V((-1.5, 0, 0.2)); L = rnd.uniform(0.45, 0.8)
        m.add(limb(f'rt{i}', p, p + V((-0.15 - math.cos(a) * 0.2, math.cos(a) * L, 0.1 + abs(math.sin(a)) * L * 0.8)), 0.08, 0.025, g3 if i % 2 else g1, seg=4))
    m.add(limb('arm1', pts[6], pts[6] + V((0.2, 0.75, 0.6)), 0.05, 0.016, g1, seg=4)); m.add(limb('arm2', pts[3], pts[3] + V((-0.1, -0.7, 0.45)), 0.05, 0.016, g2, seg=4))
    return m

def build_wood():
    return [stump_a(), stump_b(), stump_pine(), log_fallen_a(), log_fallen_b(), log_pile(), branch_pile(), driftwood()]

# ============================================================================ PLANTS  (budget: < ~300 tris each)
def leaf_flakes(name, c, rx, ry, rz, n, r, mats, seed, zr=None, umin=-0.25):
    """Leaf cards lying tangent on an ellipsoid surface: leafy, spiky bush silhouette (20 tris each)."""
    rnd = random.Random(seed); groups = [[], [], []]; zlo, zhi = zr if zr else (c[2] - rz, c[2] + rz)
    for i in range(n):
        u = rnd.uniform(umin, 1.0); a = rnd.random() * TAU; s_ = math.sqrt(1 - u * u); d = V((s_ * math.cos(a), s_ * math.sin(a), u))
        p = V((c[0] + d.x * rx, c[1] + d.y * ry, c[2] + d.z * rz)); nrm = V((d.x / rx, d.y / ry, d.z / rz)).normalized()
        t = (p.z - zlo) / max(0.01, zhi - zlo); k = 0 if t < 0.4 else (1 if t < 0.75 else 2)
        q = V((0, 0, 1)).rotation_difference(nrm) @ Quaternion((0, 0, 1), rnd.random() * TAU)
        groups[k].append(leaf_card(f'{name}{i}', p + nrm * 0.03, r * rnd.uniform(1.6, 2.4), r * rnd.uniform(1.0, 1.5), q.to_euler(), mats[k], bulge=0.05))
    return [join(g, f'{name}_m{k}') for k, g in enumerate(groups) if g]

def bush(name, c_mats, seed, rx, ry, rz, n, br, h0, res=None, tags=None, flat_z=0.8, stems=3, flakes=14, fr=0.2, **meta):
    m = Model(name, collider=[], tags=tags or ['bush', 'plant'], **({'res': res} if res else {}), **meta)
    rnd = random.Random(seed)
    for i in range(stems):
        a = TAU * i / stems + rnd.random(); m.add(tube(f'sm{i}', [V((math.cos(a) * 0.05, math.sin(a) * 0.05, 0)), V((math.cos(a) * rx * 0.35, math.sin(a) * ry * 0.35, h0 * 0.8))], [0.045, 0.02], bark_d(), seg=3))
    m.add(*crown('cr', (0, 0, h0), rx * 0.85, ry * 0.85, rz * 0.85, n, br, c_mats, seed + 1, flat_z=flat_z, shell=0.4, zr=(h0 - rz, h0 + rz), bias=-0.2))
    if flakes: m.add(*leaf_flakes('lf', (0, 0, h0), rx, ry, rz, flakes, fr, c_mats, seed + 2, zr=(h0 - rz, h0 + rz)))
    return m

def berries(name, c, rx, ry, rz, n, r, mt, seed, clusters=4):
    rnd = random.Random(seed); out = []
    for ci in range(clusters):
        u = rnd.uniform(0.1, 0.9); a = rnd.random() * TAU; s = math.sqrt(1 - u * u)
        cen = V((c[0] + s * math.cos(a) * rx * 1.04, c[1] + s * math.sin(a) * ry * 1.04, c[2] + u * rz * 1.04))
        for q in range(max(1, n // clusters)):
            out.append(gem(f'{name}{ci}_{q}', r, cen + V((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))) * r * 3.0, mt))
    return join(out, name)

def bush_a():
    return bush('Prop_Bush_A', gmats('bush', ('#3f6e2c', '#5f9136', '#86b647')), 3, 0.85, 0.85, 0.52, 9, 0.48, 0.62, flakes=10)
def bush_b():
    return bush('Prop_Bush_B', gmats('bush_ol', ('#566a33', '#788c3f', '#9cad55')), 6, 1.2, 0.9, 0.36, 10, 0.48, 0.42, flat_z=0.7, flakes=10, fr=0.22)

def bush_c():
    m = Model('Prop_Bush_C', collider=[], tags=['bush', 'plant'])
    fm = gmats('fern', ('#3f7a46', '#5a9a50', '#82bf62')); rnd = random.Random(14); groups = [[], [], []]
    for i in range(10):
        phi = TAU * i * 0.618 + rnd.random() * 0.3; outer = (i % 4) / 3.0; th0 = lerp(0.3, 1.05, outer); curl = lerp(0.6, 1.5, outer); L = lerp(1.0, 1.5, outer) * rnd.uniform(0.9, 1.1)
        n = 5; path = blade_pts(V((rnd.uniform(-1, 1) * 0.08, rnd.uniform(-1, 1) * 0.08, 0)), phi, L, th0, curl, n); secs = []
        for j in range(n):
            t = j / (n - 1); w = 0.3 * (math.sin(math.pi * min(1, 0.1 + 0.9 * t ** 0.7)) ** 0.8) * (0.6 if j % 2 else 1.0) + 0.01
            secs.append([(-w, -0.45 * w), (0, 0.04), (w, -0.45 * w)])
        k = 0 if outer < 0.3 else (1 if outer < 0.8 else 2)
        groups[k].append(loft(f'fr{i}', path, secs, fm[k]))
    for g in groups:
        if g: m.add(join(g, 'frs'))
    m.add(blob('core', 0.2, (0, 0, 0.12), fm[0], subdiv=1, noise=0.2, seed=2, scale=(1, 1, 0.6)))
    return m

def bush_berry(name='Prop_Bush_Berry', red=True, seed=4, leaf=('#4a7a32', '#6a9a3a', '#8cb94a')):
    tag = 'r' if red else 'u'
    m = bush(name, gmats('bush_b' + tag, leaf), seed, 0.8, 0.8, 0.5, 6, 0.5, 0.6, res='berry', tags=['bush', 'plant', 'resource'], flakes=3)
    m.add(berries('berry', (0, 0, 0.6), 0.84, 0.84, 0.52, 12, 0.105, M('berry_red' if red else 'berry_blue', '#d02a3c' if red else '#3f56c8'), seed + 7, clusters=4))
    m.add(berries('berry2', (0, 0, 0.6), 0.84, 0.84, 0.52, 4, 0.08, M('berry_red_l' if red else 'berry_blue_l', '#ee6060' if red else '#7a8ff0'), seed + 9, clusters=2))
    return m
def bush_berry_blue(): return bush_berry('Prop_Bush_BerryBlue', False, 8, ('#3a7a44', '#58a050', '#7cc468'))

def bush_dry():
    m = Model('Prop_Bush_Dry', collider=[], tags=['bush', 'plant', 'deco'], res='stick')
    cols = [M('thorn', '#a38a5c'), M('thorn_l', '#c4ad7c'), M('thorn_d', '#7a6644')]; rnd = random.Random(7)
    for i in range(20):
        d1 = V((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-0.6, 1))).normalized() * 0.5; d2 = V((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-0.6, 1))).normalized() * 0.5
        c = V((0, 0, 0.52)); mid = c + V((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))) * 0.12
        m.add(tube(f'tw{i}', bez(c + d1, mid, c + d2, 3), [0.02, 0.026, 0.018], cols[i % 3], seg=3, cap=False, smooth=False))
    for i in range(3):
        a = TAU * i / 3; m.add(tube(f'bs{i}', [V((0, 0, 0)), V((math.cos(a) * 0.15, math.sin(a) * 0.15, 0.3))], [0.035, 0.02], cols[2], seg=3, cap=False))
    return m

def tallgrass_a():
    m = Model('Prop_TallGrass_A', collider=[], tags=['grass', 'plant'], res='fiber')
    m.add(*grass_clump('g', gmats('grass', ('#5a7f33', '#7aa43e', '#a2c653')), 18, 0.32, (0.7, 1.25), (0.05, 0.075), 3)); return m

def tallgrass_b():
    m = Model('Prop_TallGrass_B', collider=[], tags=['grass', 'plant'], res='fiber')
    m.add(*grass_clump('g', gmats('grass_w', ('#7d8f3e', '#a5b24c', '#cfd067')), 10, 0.3, (0.6, 1.0), (0.045, 0.065), 5))
    rnd = random.Random(6); gold = M('wheat', '#d6b95e'); gold2 = M('wheat_d', '#b6963f'); st = M('stalk', '#a8a85a')
    for i in range(6):
        a = rnd.random() * TAU; d = 0.28 * math.sqrt(rnd.random()); L = rnd.uniform(1.05, 1.45); tilt = rnd.uniform(0.05, 0.3)
        p0 = V((math.cos(a) * d, math.sin(a) * d, 0)); p1 = p0 + V((math.cos(a) * math.sin(tilt) * L, math.sin(a) * math.sin(tilt) * L, math.cos(tilt) * L))
        m.add(tube(f'sk{i}', [p0, p1], [0.014, 0.008], st, seg=3, cap=False, smooth=False)); m.add(gem(f'hd{i}', 0.05, p1 + V((0, 0, 0.1)), gold if i % 2 else gold2, scale=(1, 1, 3.4)))
    return m

def tallgrass_c():
    m = Model('Prop_TallGrass_C', collider=[], tags=['grass', 'plant'], res='fiber')
    m.add(*grass_clump('g', gmats('grass_p', ('#9a9a52', '#b8b568', '#d9d28a')), 14, 0.28, (1.0, 1.7), (0.035, 0.055), 9, th_r=(0.02, 0.3), curl_r=(0.8, 1.9), fold=0.2))
    rnd = random.Random(10); pl = M('plume', '#e6dcc0'); pl2 = M('plume_d', '#c9b98e'); st = M('stalk', '#a8a85a')
    for i in range(3):
        a = rnd.random() * TAU; L = rnd.uniform(1.5, 1.9); tilt = rnd.uniform(0.1, 0.3); p0 = V((math.cos(a) * 0.12, math.sin(a) * 0.12, 0)); p1 = p0 + V((math.cos(a) * math.sin(tilt) * L, math.sin(a) * math.sin(tilt) * L, math.cos(tilt) * L))
        m.add(tube(f'sk{i}', [p0, p1], [0.016, 0.009], st, seg=3, cap=False, smooth=False)); m.add(gem(f'pl{i}', 0.08, p1 + V((0, 0, 0.12)), pl if i % 2 else pl2, scale=(1, 1, 3.0)))
    return m

def grass_patch():
    m = Model('Prop_Grass_Patch', collider=[], tags=['grass', 'plant', 'ground'])
    m.add(*grass_clump('g', gmats('grass_s', ('#55773a', '#76a042', '#9cc352')), 19, 0.7, (0.25, 0.5), (0.07, 0.1), 13, th_r=(0.1, 0.6), curl_r=(0.3, 1.0)))
    wh = M('clover', '#ece6d2'); rnd = random.Random(4)
    for i in range(3):
        a = rnd.random() * TAU; d = rnd.uniform(0.1, 0.55); m.add(gem(f'cl{i}', 0.05, (math.cos(a) * d, math.sin(a) * d, 0.3), wh))
    return m

def reeds():
    m = Model('Prop_Reeds', collider=[], tags=['plant', 'water', 'resource'], res='fiber')
    m.add(*grass_clump('rb', gmats('reed', ('#5b7d3a', '#7ea146', '#a5c35a')), 11, 0.4, (1.0, 1.7), (0.045, 0.06), 5, th_r=(0.03, 0.3), curl_r=(0.4, 1.4), fold=0.25))
    rnd = random.Random(8); br = M('cattail', '#6a4328'); st = M('reed_stem', '#8aa05a')
    for i in range(4):
        a = TAU * i / 4 + rnd.random() * 0.5; d = rnd.uniform(0.05, 0.3); L = rnd.uniform(1.2, 1.75); tilt = rnd.uniform(0.03, 0.18)
        p0 = V((math.cos(a) * d, math.sin(a) * d, 0)); p1 = p0 + V((math.cos(a) * math.sin(tilt) * L, math.sin(a) * math.sin(tilt) * L, math.cos(tilt) * L)); dirv = (p1 - p0).normalized()
        m.add(tube(f'st{i}', [p0, p1], [0.018, 0.01], st, seg=3, cap=False, smooth=False)); rot = V((0, 0, 1)).rotation_difference(dirv).to_euler()
        m.add(cyl(f'ct{i}', 0.055, 0.32, p1 - dirv * 0.1, br, r2=0.045, seg=5, rot=rot, smooth=False))
    m.add(blob('mud', 0.7, (0, 0, 0), M('mud', '#4a3f2f'), subdiv=1, noise=0.15, seed=2, scale=(1, 1, 0.12)))
    return m

def mushroom(name, r, h, cap_m, stem_m, spot_m=None, flat=0.55, seg=5, seed=0):
    ch = r * flat; out = [lathe(f'{name}_st', [(r * 0.33, -0.02), (r * 0.26, h * 0.5), (r * 0.3, h)], (0, 0, 0), stem_m, seg=4)]
    cap = lathe(f'{name}_cap', [(0.3 * r, h - 0.015), (1.0 * r, h + 0.04 * ch), (0.75 * r, h + 0.65 * ch), (0.06 * r, h + ch)], (0, 0, 0), cap_m, seg=seg)
    if spot_m: paint(cap, [spot_m], lambda c, n, rn: 1 if (n.z > 0.45 and rn.random() < 0.4) else 0, seed)
    return out + [cap]

def mush_group(m, specs, cap_m, stem_m, base_m, flat=0.55, spot_m=None, seed=0, area=0.4, tmat=None):
    rnd = random.Random(seed)
    for i, (r, h) in enumerate(specs):
        a = TAU * i / len(specs) + rnd.random(); d = area * (0.3 + 0.7 * rnd.random()) * (0 if i == 0 else 1)
        parts = mushroom(f'mu{i}', r, h, tmat[i % len(tmat)] if tmat else cap_m, stem_m, spot_m, flat, seed=seed + i)
        xf(parts, (math.cos(a) * d, math.sin(a) * d, 0.02), (rnd.uniform(-0.2, 0.2), rnd.uniform(-0.2, 0.2), rnd.random() * TAU)); m.add(*parts)
    m.add(blob('ground', area * 1.25, (0, 0, 0.0), base_m, subdiv=1, noise=0.3, seed=seed, scale=(1, 0.85, 0.15)))

def mushrooms_red():
    m = Model('Prop_Mushrooms_Red', collider=[], tags=['plant', 'resource'], res='mushroom')
    mush_group(m, [(0.2, 0.26), (0.15, 0.2), (0.11, 0.15), (0.17, 0.3)], M('shroom_red', '#c8372e'), M('shroom_stem', '#e6dcc4'), M('dirt_d', '#4e3b28'), flat=0.62, spot_m=M('shroom_spot', '#f3eee0'), seed=3, area=0.34)
    return m

def mushrooms_brown():
    m = Model('Prop_Mushrooms_Brown', collider=[], tags=['plant', 'resource'], res='mushroom')
    mush_group(m, [(0.17, 0.2), (0.13, 0.26), (0.12, 0.15), (0.16, 0.22), (0.1, 0.12)], M('shroom_brown', '#9a6840'), M('shroom_stem2', '#d4c3a2'), M('dirt_d', '#4e3b28'), flat=0.42, seed=8, area=0.36,
               tmat=[M('shroom_brown', '#9a6840'), M('shroom_tan', '#c09a66')])
    return m

def flower_set(m, n, seed, hmin, hmax, heads, area=0.38, leaf_m=None):
    rnd = random.Random(seed); st = M('flower_stem', '#5f8a3f')
    for i in range(n):
        a = rnd.random() * TAU; d = area * math.sqrt(rnd.random()); h = rnd.uniform(hmin, hmax); p0 = V((math.cos(a) * d, math.sin(a) * d, 0)); p1 = p0 + V((math.cos(a) * 0.06, math.sin(a) * 0.06, h))
        m.add(tube(f'fs{i}', [p0, p1], [0.014, 0.01], st, seg=3, cap=False, smooth=False))
        pm, cm, rr = heads[i % len(heads)]
        m.add(star(f'fh{i}', p1, rr, pm, n=5, rot=(rnd.uniform(-0.3, 0.3), rnd.uniform(-0.3, 0.3), rnd.random() * 6))); m.add(gem(f'fc{i}', rr * 0.3, p1 + V((0, 0, rr * 0.16)), cm))

def flowers_a():
    m = Model('Prop_Flowers_A', collider=[], tags=['plant', 'deco'], res='herb')
    m.add(*grass_clump('lf', gmats('leafy', ('#4f7f3a', '#6ea146', '#92c15a')), 7, 0.33, (0.2, 0.38), (0.05, 0.07), 4, th_r=(0.2, 0.7), curl_r=(0.3, 1.0)))
    flower_set(m, 7, 5, 0.35, 0.6, [(M('petal_white', '#f1ebdb'), M('flower_core', '#e0962a'), 0.13), (M('petal_yellow', '#efc23a'), M('flower_core2', '#b8631f'), 0.15)])
    return m

def flowers_b():
    m = Model('Prop_Flowers_B', collider=[], tags=['plant', 'deco'], res='herb')
    m.add(*grass_clump('lf', gmats('leafy2', ('#4d7d44', '#6a9f56', '#8dbd6c')), 7, 0.33, (0.25, 0.5), (0.04, 0.06), 6, th_r=(0.1, 0.5), curl_r=(0.3, 0.9)))
    rnd = random.Random(6); st = M('flower_stem', '#5f8a3f'); pu = [M('lavender', '#8a64c4'), M('lavender_d', '#6a46a8'), M('lavender_l', '#a98adb')]
    for i in range(5):
        a = rnd.random() * TAU; d = 0.32 * math.sqrt(rnd.random()); h = rnd.uniform(0.5, 0.85); p0 = V((math.cos(a) * d, math.sin(a) * d, 0)); p1 = p0 + V((math.cos(a) * 0.1, math.sin(a) * 0.1, h))
        m.add(tube(f'fs{i}', [p0, p1], [0.014, 0.01], st, seg=3, cap=False, smooth=False))
        spike = p0 + (p1 - p0) * 0.78; m.add(gem(f'sp{i}', 0.07, spike + V((0, 0, 0.0)), pu[i % 3], scale=(1, 1, 3.2)))
    flower_set(m, 2, 9, 0.25, 0.4, [(M('petal_pink', '#e46f9d'), M('flower_core3', '#f2d56a'), 0.12)], area=0.3)
    return m

def aloe():
    m = Model('Prop_Aloe', collider=[], tags=['plant', 'resource'], res='herb')
    am = gmats('aloe', ('#4f8a66', '#6fa985', '#9acaa3')); rnd = random.Random(5); groups = [[], [], []]
    for i in range(9):
        phi = TAU * i * 0.618 + rnd.random() * 0.2; th0 = lerp(0.25, 1.15, (i % 3) / 2.0); curl = lerp(0.25, 0.8, (i % 3) / 2.0); L = lerp(0.4, 0.68, 1 - (i % 3) / 4.0) * rnd.uniform(0.9, 1.1)
        pts = blade_pts((math.cos(phi) * 0.04, math.sin(phi) * 0.04, 0), phi, L, th0, curl, 3); secs = []
        for j in range(3):
            t = j / 2; w = 0.13 * (1 - t ** 1.4) + 0.01; secs.append([(-w, 0), (w, 0), (0, w * 0.9)])
        mi = 0 if (i % 3) == 2 else (1 if i % 3 == 1 else 2); groups[mi].append(loft(f'lf{i}', pts, secs, am[mi]))
    for g in groups:
        if g: m.add(join(g, 'lvs'))
    st = M('aloe_stalk', '#c7a84a'); fl = M('aloe_flower', '#e8782a'); p0 = V((0.02, 0, 0.1)); p1 = V((0.12, 0.05, 0.95))
    m.add(tube('stalk', [p0, p1], [0.025, 0.014], st, seg=3, cap=False))
    for q in range(5):
        t = 0.55 + 0.1 * q; pp = p0 + (p1 - p0) * t; aa = q * 2.4
        m.add(gem(f'fl{q}', 0.06, pp + V((math.cos(aa) * 0.05, math.sin(aa) * 0.05, 0)), fl, scale=(1, 1, 1.8)))
    return m

def herb_plant():
    m = Model('Prop_Herb_Plant', collider=[], tags=['plant', 'resource'], res='herb')
    lm = gmats('herb', ('#4b8a3c', '#6fb04a', '#98d66a')); rnd = random.Random(4); st = M('herb_stem', '#4f7f38'); fl = [M('herb_flower', '#b074d8'), M('herb_flower_l', '#d6a8ee')]
    for i in range(6):
        a = TAU * i / 6 + rnd.random() * 0.4; h = rnd.uniform(0.4, 0.62); tl = rnd.uniform(0.15, 0.4); p1 = V((math.cos(a) * tl * 0.7, math.sin(a) * tl * 0.7, h))
        m.add(tube(f'hs{i}', [V((0, 0, 0)), p1], [0.02, 0.012], st, seg=3, cap=False, smooth=False))
        for q in range(3):
            t = 0.4 + 0.3 * q; pp = p1 * t; side = 1 if q % 2 else -1; aa = a + side * 1.2
            m.add(leaf_card(f'lf{i}{q}', pp + V((math.cos(aa) * 0.05, math.sin(aa) * 0.05, 0.01)), 0.22, 0.14, (0.35 * side, 0, aa + 1.5), lm[(q + i) % 3], bulge=0.03))
        m.add(leaf_card(f'tl{i}', p1 + V((0, 0, 0.03)), 0.2, 0.13, (0.2, 0, a + 1.5), lm[2], bulge=0.03))
        if i % 3 == 0: m.add(gem(f'bu{i}', 0.05, p1 + V((0, 0, 0.12)), fl[i % 2], scale=(1, 1, 1.8)))
    xf(m.meshes(), (0, 0, 0), (0, 0, 0), 1.3)
    return m

def fiber_plant():
    m = Model('Prop_Fiber_Plant', collider=[], tags=['plant', 'resource'], res='fiber')
    sm = [M('flax_stalk', '#a5b56c'), M('flax_stalk_l', '#c4cc88')]; lf = gmats('flax_leaf', ('#6f9650', '#8ab35e', '#aed17a')); fl = M('flax_flower', '#6f94dc'); fl2 = M('flax_flower_l', '#a9c0ee'); rnd = random.Random(8)
    for i in range(9):
        a = rnd.random() * TAU; d = 0.26 * math.sqrt(rnd.random()); h = rnd.uniform(0.85, 1.35); tl = rnd.uniform(0.02, 0.3)
        p0 = V((math.cos(a) * d, math.sin(a) * d, 0)); p1 = p0 + V((math.cos(a) * tl, math.sin(a) * tl, h))
        m.add(tube(f'fs{i}', [p0, (p0 + p1) / 2 + V((math.cos(a) * 0.05, math.sin(a) * 0.05, 0)), p1], [0.018, 0.013, 0.008], sm[i % 2], seg=3, cap=False, smooth=False))
        if i % 3 == 0: m.add(blade(f'lb{i}', p0 + (p1 - p0) * 0.35, a, 0.3, 0.03, 0.9, 0.5, lf[i % 3], fold=0.2))
        if i % 2 == 0: m.add(gem(f'fw{i}', 0.055, p1 + V((0, 0, 0.02)), fl if i % 4 else fl2, scale=(1, 1, 0.8)))
    m.add(*grass_clump('lb', lf, 5, 0.2, (0.3, 0.55), (0.03, 0.05), 3))
    return m

def wild_root():
    m = Model('Prop_Wild_Root', collider=[], tags=['plant', 'resource'], res='herb', kind='root')
    lm = gmats('root_leaf', ('#4d8a3c', '#6bab48', '#92cf64')); dm = M('dirt', '#6b5238'); dl = M('dirt_l', '#85684a'); rt = M('root_tuber', '#e6c79c'); rt2 = M('root_tuber_d', '#b88a56')
    m.add(blob('mound', 0.42, (0, 0, 0), dm, subdiv=1, noise=0.2, seed=3, scale=(1, 1, 0.3))); rnd = random.Random(3)
    for i in range(5):
        phi = TAU * i / 5 + rnd.random() * 0.3; m.add(blade(f'lf{i}', (math.cos(phi) * 0.05, math.sin(phi) * 0.05, 0.08), phi, 0.5 + rnd.random() * 0.15, 0.12, 0.5 + 0.15 * (i % 2), 0.9, lm[i % 3], fold=0.4))
    t1 = lathe('tuber', [(0.02, 0.0), (0.1, 0.12), (0.1, 0.35), (0.03, 0.55), (0.012, 0.62)], (0, 0, 0), rt, seg=6); xf(t1, (0.0, -0.45, 0.12), (math.pi / 2 - 0.1, 0, 0.4)); m.add(t1)
    t2 = lathe('tuber2', [(0.02, 0.0), (0.09, 0.1), (0.08, 0.3), (0.025, 0.46), (0.01, 0.52)], (0, 0, 0), rt, seg=6); xf(t2, (-0.35, -0.3, 0.1), (math.pi / 2 - 0.1, 0, -0.8)); m.add(t2)
    m.add(blob('mound2', 0.5, (0.0, -0.45, 0.0), dm, subdiv=1, noise=0.25, seed=9, scale=(1.3, 0.7, 0.1)))
    for i in range(3): a = rnd.random() * TAU; m.add(blob(f'cl{i}', 0.05, (math.cos(a) * 0.5, math.sin(a) * 0.5, 0.02), dl, subdiv=1, noise=0.3, seed=i, scale=(1, 1, 0.7)))
    return m

def cactus_prickly():
    m = Model('Prop_Cactus_Prickly', collider=[(0, 0, 0.35)], tags=['plant', 'resource'], res='berry', kind='prickly_pear')
    pm = [M('cactus', '#5a9a62'), M('cactus_l', '#7bb678'), M('cactus_d', '#3f7a4e')]; fr = M('cactus_fruit', '#b8305c'); fr2 = M('cactus_fruit_l', '#e0568a'); sp = M('cactus_spine', '#efe6c6'); rnd = random.Random(5)
    def pad(i, attach, yaw, lean, r, k):
        R = Euler((0, lean, yaw), 'XYZ').to_matrix(); c = V(attach) + R @ V((0, 0, r * 1.12))
        ob = blob(f'pad{i}', r, (0, 0, 0), pm[k], subdiv=1, noise=0.08, seed=i, scale=(1.0, 0.22, 1.25), smooth=True); xf(ob, c, (0, lean, yaw)); m.add(ob)
        for q in range(2):
            m.add(cone(f'sp{i}{q}', 0.014, 0.08, c + R @ V((rnd.uniform(-0.5, 0.5) * r, (1 if q else -1) * r * 0.26, rnd.uniform(-0.6, 0.6) * r)), sp, seg=3, rot=(rnd.uniform(-.5, .5), rnd.uniform(-.5, .5), 0)))
        return c + R @ V((0, 0, r * 1.22 * 0.92)), R
    t0, R0 = pad(0, (0, 0, 0.0), 0.0, 0.0, 0.34, 0)
    for j, (yaw, lean, r, k) in enumerate([(0.4, 0.5, 0.3, 1), (3.6, 0.55, 0.28, 2), (2.0, 0.3, 0.27, 1)]):
        t1, R1 = pad(1 + j, t0 - V((0, 0, 0.12)), yaw, lean, r, k)
        if j < 2:
            t2, R2 = pad(10 + j, t1 - V((0, 0, 0.1)), yaw + 1.1 * (1 if j else -1), lean + 0.4, r * 0.85, (k + 1) % 3)
            m.add(gem(f'fr{j}', 0.085, t2 + V((0, 0, 0.02)), fr if j else fr2, scale=(1, 1, 1.3)))
        m.add(gem(f'frb{j}', 0.08, t1 + V((0.05, 0, 0.02)), fr2 if j else fr, scale=(1, 1, 1.3)))
    m.add(blob('mound', 0.45, (0, 0, 0), M('sand', '#b9a173'), subdiv=1, noise=0.2, seed=2, scale=(1, 1, 0.16)))
    return m

def vines():
    m = Model('Prop_Vines', collider=[], tags=['plant', 'ground'], res='fiber')
    lm = gmats('ivy', ('#3f7a40', '#5fa04a', '#86c45e')); st = M('vine_stem', '#4d3f2b'); rnd = random.Random(7)
    for t in range(5):
        a0 = TAU * t / 5 + rnd.random() * 0.3; L = rnd.uniform(1.1, 1.8); pts = []
        for i in range(4):
            s = i / 3; a = a0 + math.sin(s * 5 + t) * 0.35; pts.append(V((math.cos(a) * L * s, math.sin(a) * L * s, 0.03 + 0.04 * math.sin(s * 3 + t))))
        m.add(tube(f'vs{t}', pts, [0.025, 0.02, 0.014, 0.009], st, seg=3, cap=False, smooth=False))
        for i in range(1, 4):
            for side in (-1, 1):
                if rnd.random() < 0.2: continue
                aa = a0 + side * rnd.uniform(0.7, 1.5) + math.sin(i / 3 * 5 + t) * 0.35
                m.add(leaf_card(f'lf{t}{i}{side}', pts[i] + V((math.cos(aa) * 0.1, math.sin(aa) * 0.1, 0.03)), rnd.uniform(0.38, 0.5), rnd.uniform(0.28, 0.36), (0, 0, aa + 1.57), lm[rnd.randrange(3)], bulge=0.02))
    return m

def build_plants():
    return [bush_a(), bush_b(), bush_c(), bush_berry(), bush_berry_blue(), bush_dry(), tallgrass_a(), tallgrass_b(), tallgrass_c(), grass_patch(), reeds(), mushrooms_red(), mushrooms_brown(),
            flowers_a(), flowers_b(), aloe(), herb_plant(), fiber_plant(), wild_root(), cactus_prickly(), vines()]

# ============================================================================ ROCKS
def R_stone(): return M('stone', '#8f9193'), M('stone_l', '#b3b5b4'), M('stone_d', '#777b7f')
def moss(): return M('moss', '#5f8c3c')

def plane_stripe(n, d, w):
    n = V(n).normalized()
    return lambda c: abs(c.dot(n) - d) < w

def moss_fn(seed, thr=-0.1, zmin=0.58, extra=None):
    """Clustered moss on up-facing faces (spatial noise), optional other cases first."""
    def fn(c, n, rn):
        if extra:
            k = extra(c, n, rn)
            if k: return k
        return 1 if (n.z > zmin and snoise(c * 1.4, seed) > thr) else 0
    return fn

def rock_s_a():
    m = Model('Prop_Rock_S_A', collider=[(0, 0, 0.36)], tags=['rock', 'resource'], res='stone')
    st, sl, sd = R_stone()
    r = rock('r', 0.36, (0, 0, 0), st, 1, scale=(1.2, 1.0, 0.8), cuts=4, noise=0.13, subdiv=2)
    paint(r, [sl, sd], lambda c, n, rn: 1 if n.z > 0.62 else (2 if (n.z < 0.15 and rn.random() < 0.5) else 0)); m.add(r)
    add_pebbles(m, 2, 0.55, 11, [st, sd], 0.04, 0.08)
    return m

def rock_s_b():
    m = Model('Prop_Rock_S_B', collider=[(0, 0, 0.36)], tags=['rock', 'resource'], res='stone')
    sd = M('stone_dk', '#575b62'); sl = M('stone_dk_l', '#7c8189'); q = M('quartz', '#dcd8cc')
    r = rock('r', 0.4, (0, 0, 0), sd, 5, scale=(1.0, 0.85, 1.0), cuts=6, noise=0.2, subdiv=2, fb=0.2, cut_d=(0.55, 0.78))
    st = plane_stripe((0.7, 0.3, 0.6), 0.12, 0.09)
    paint(r, [sl, q], lambda c, n, rn: 2 if st(c / 0.4) else (1 if n.z > 0.6 else 0)); m.add(r)
    add_pebbles(m, 2, 0.5, 21, [sd], 0.04, 0.07)
    return m

def rock_s_c():
    m = Model('Prop_Rock_S_C', collider=[(0, 0, 0.38)], tags=['rock', 'resource'], res='stone')
    wm = M('stone_w', '#a39583'); wl = M('stone_w_l', '#c2b6a2'); li = M('lichen', '#b9bd6e'); wd = M('stone_w_d', '#7b6f60')
    r = rock('r', 0.4, (0, 0, 0), wm, 8, scale=(1.3, 1.0, 0.6), cuts=4, noise=0.14, subdiv=2, fb=0.4)
    paint(r, [wl, li, wd], lambda c, n, rn: (2 if snoise(c * 2.5, 3) > 0.05 else 1) if n.z > 0.6 else (3 if n.z < 0.1 else 0)); m.add(r)
    add_pebbles(m, 2, 0.6, 31, [wm, wd], 0.04, 0.08)
    return m

def rock_m_a():
    m = Model('Prop_Rock_M_A', collider=[(0, 0, 0.7)], tags=['rock', 'resource'], res='stone')
    st, sl, sd = R_stone(); mo = moss(); ml = M('moss_l', '#79a64a')
    r = rock('r', 0.75, (0, 0, 0), st, 2, scale=(1.25, 1.0, 0.9), cuts=5, noise=0.12, subdiv=3, fb=0.3)
    paint(r, [mo, ml, sd], lambda c, n, rn: (1 if snoise(c * 2, 5) > 0.2 else 2) if (n.z > 0.5 and snoise(c * 1.3, 1) > -0.2) else (3 if n.z < 0.1 else 0)); m.add(r)
    r2 = rock('r2', 0.32, (0.95, -0.35, 0), st, 4, scale=(1.1, 1, 0.8), cuts=4, subdiv=2); paint(r2, [sl], lambda c, n, rn: 1 if n.z > 0.65 else 0); m.add(r2)
    return m

def rock_m_b():
    m = Model('Prop_Rock_M_B', collider=[(0, 0, 0.8)], tags=['rock', 'resource'], res='stone')
    b1 = M('stone_b1', '#928d84'); b2 = M('stone_b2', '#77726a'); b3 = M('stone_b3', '#aaa597'); ck = M('crack', '#3a3835')
    r = rock('r', 0.8, (0, 0, 0), b1, 6, scale=(1.5, 1.05, 0.72), cuts=6, noise=0.1, subdiv=3, fb=0.35, cut_d=(0.65, 0.85))
    st = plane_stripe((0.5, 0.85, 0.0), 0.2, 0.035)
    def fn(c, n, rn):
        if st(c / 0.8) and n.z < 0.7: return 3
        return int((c.z + 0.5) / 0.22) % 3
    paint(r, [b2, b3, ck], fn); m.add(r)
    add_pebbles(m, 3, 1.1, 41, [b1, b2], 0.05, 0.1)
    return m

def rock_m_c():
    m = Model('Prop_Rock_M_C', collider=[(0, 0, 0.65)], tags=['rock', 'resource'], res='stone')
    c1 = M('stone_c1', '#7d8187'); c2 = M('stone_c2', '#9ea2a6'); c3 = M('stone_c3', '#5c6066'); mo = moss(); gm = gmats('grass_r', ('#55773a', '#76a042', '#9cc352'))
    r = rock('r', 0.7, (0, 0, 0), c1, 9, scale=(0.85, 0.8, 1.7), cuts=7, noise=0.1, subdiv=3, fb=0.2, cut_d=(0.6, 0.8), up=0.4)
    paint(r, [c2, c3, mo], lambda c, n, rn: 1 if n.z > 0.75 else (3 if (n.z > 0.2 and c.z < -0.1 and snoise(c * 2, 2) > -0.1) else (2 if n.z < 0.1 else 0))); m.add(r)
    r2 = rock('r2', 0.4, (0.7, 0.3, 0), c1, 3, scale=(1, 1, 1.0), cuts=5, subdiv=2); paint(r2, [c2], lambda c, n, rn: 1 if n.z > 0.65 else 0); m.add(r2)
    m.add(*grass_clump('g', gm, 6, 0.18, (0.35, 0.6), (0.04, 0.06), 5, center=(-0.6, -0.3)))
    return m

def rock_l_a():
    m = Model('Prop_Rock_L_A', collider=[(0, 0.0, 1.3), (-1.6, -0.7, 0.8), (1.5, -0.9, 0.7)], tags=['rock', 'resource'], res='stone')
    st, sl, sd = R_stone(); mo = moss(); ml = M('moss_l', '#79a64a'); ck = M('crack', '#3a3835')
    ck1 = plane_stripe((0.2, 0.9, 0.3), 0.15, 0.05); ck2 = plane_stripe((0.9, 0.1, 0.2), -0.2, 0.04)
    def fn(c, n, rn):
        if (ck1(c / 1.3) or ck2(c / 1.3)) and n.z < 0.75: return 4
        if n.z > 0.5 and snoise(c, 7) > -0.25: return 1 if snoise(c * 2, 3) > 0 else 2
        if n.z < 0.12: return 3
        return 0
    r = rock('r', 1.3, (0, 0, 0), st, 12, scale=(1.35, 1.0, 1.35), cuts=8, noise=0.1, subdiv=3, fb=0.3, cut_d=(0.62, 0.8), up=0.8, rot_z=0.3)
    paint(r, [mo, ml, sd, ck], fn); m.add(r)
    for i, (x, y, rr, sd_) in enumerate([(-1.7, -0.7, 0.8, 3), (1.6, -0.9, 0.7, 5), (1.0, 1.2, 0.6, 6)]):
        o = rock(f'sr{i}', rr, (x, y, 0), st, sd_, scale=(1.2, 1, 0.85), cuts=5, subdiv=2, rot_z=i)
        paint(o, [mo, ml, sd], lambda c, n, rn: (1 if snoise(c * 2, 2) > 0 else 2) if (n.z > 0.55 and snoise(c, 4) > -0.3) else (3 if n.z < 0.12 else 0)); m.add(o)
    add_pebbles(m, 3, 2.0, 51, [st, sd], 0.06, 0.14)
    return m

def rock_l_b():
    m = Model('Prop_Rock_L_B', collider=[(-0.2, 0, 1.2), (1.4, -0.6, 0.8)], tags=['rock', 'resource'], res='stone')
    w1 = M('stone_l1', '#9c9488'); w2 = M('stone_l2', '#bcb3a4'); w3 = M('stone_l3', '#6e675d'); lo = M('lichen_o', '#d79b3a'); li = M('lichen', '#b9bd6e'); mo = moss(); gm = gmats('grass_r', ('#55773a', '#76a042', '#9cc352'))
    ck = M('crack', '#3a3835'); ck1 = plane_stripe((0.8, -0.3, 0.2), 0.1, 0.045)
    def fn(c, n, rn):
        if ck1(c / 1.3) and n.z < 0.8: return 6
        if n.z > 0.6 and snoise(c * 1.2, 2) > -0.1: return 5
        if 0.2 < n.z < 0.75 and snoise(c * 2.2, 8) > 0.35: return 3
        if n.z > 0.5 and snoise(c * 2.2, 5) > 0.4: return 4
        if n.z < 0.12: return 2
        return int((c.z + 1.0) / 0.4) % 2
    r = rock('r', 1.25, (0, 0, 0), w1, 21, scale=(1.5, 0.95, 1.2), cuts=8, noise=0.1, subdiv=3, fb=0.3, cut_d=(0.62, 0.82), up=0.7, rot_z=-0.4)
    paint(r, [w2, w3, lo, li, mo, ck], fn); m.add(r)
    r2 = rock('r2', 0.8, (1.5, -0.6, 0), w1, 14, scale=(1.1, 1.0, 1.0), cuts=6, subdiv=2); paint(r2, [w2, w3, lo, li, mo], lambda c, n, rn: 5 if (n.z > 0.6 and snoise(c * 1.5, 3) > -0.2) else (1 if n.z > 0.55 else 0)); m.add(r2)
    m.add(*grass_clump('g', gm, 6, 0.2, (0.4, 0.8), (0.04, 0.06), 6, center=(-1.3, -0.7))); m.add(*grass_clump('g2', gm, 5, 0.18, (0.3, 0.6), (0.04, 0.06), 7, center=(0.5, -1.1)))
    return m

def boulder_cluster():
    m = Model('Prop_Boulder_Cluster', collider=[(0, 0, 1.0), (-1.3, -0.6, 0.65), (1.2, -0.7, 0.55), (0.3, 1.2, 0.5)], tags=['rock', 'resource'], res='stone')
    st, sl, sd = R_stone(); mo = moss(); w1 = M('stone_w', '#a39583'); wl = M('stone_w_l', '#c2b6a2')
    spec = [(0, 0.0, 1.0, st, 3, (1.3, 1.0, 1.05), 3), (-1.3, -0.6, 0.65, w1, 4, (1.2, 1.0, 0.85), 2), (1.2, -0.7, 0.55, st, 5, (1.1, 1.0, 0.9), 2), (0.3, 1.2, 0.5, w1, 6, (1.2, 1, 0.8), 2), (1.8, 0.4, 0.3, w1, 8, (1, 1, 0.8), 1)]
    for i, (x, y, r, mt, sd_, sc, sub) in enumerate(spec):
        o = rock(f'b{i}', r, (x, y, 0), mt, sd_, scale=sc, cuts=5, subdiv=sub, noise=0.12, rot_z=i * 1.3)
        paint(o, [sl if mt is st else wl, mo, sd], lambda c, n, rn: (2 if snoise(c, 4 + i) > -0.2 else 1) if (n.z > 0.62 and i == 0) else (1 if n.z > 0.62 else (3 if n.z < 0.1 else 0))); m.add(o)
    add_pebbles(m, 4, 1.9, 61, [st, w1, sd], 0.05, 0.11)
    return m

def stone_pile():
    m = Model('Prop_Stone_Pile', collider=[(0, 0, 0.5)], tags=['rock', 'resource', 'loot'], res='flint', kind='flint')
    mats = [M('flint', '#4b5058'), M('flint_l', '#6b727c'), M('flint_b', '#7b6a58'), M('flint_c', '#cfc5a8'), M('stone', '#8f9193')]; rnd = random.Random(7)
    m.add(blob('dirt', 0.7, (0, 0, 0), M('dirt_d', '#4e3b28'), subdiv=1, noise=0.15, seed=1, scale=(1, 0.9, 0.08)))
    for i in range(16):
        a = rnd.random() * TAU; d = 0.5 * math.sqrt(rnd.random()); h = 0.3 * (1 - (d / 0.5) ** 2) + 0.06 * rnd.random(); r = rnd.uniform(0.1, 0.17)
        m.add(rock(f's{i}', r, (math.cos(a) * d, math.sin(a) * d, h), mats[rnd.choice([0, 0, 1, 2, 3, 4])], 70 + i, scale=(rnd.uniform(1, 1.4), rnd.uniform(0.8, 1.1), rnd.uniform(0.6, 0.9)), cuts=3, subdiv=1, noise=0.15, rot_z=rnd.random() * 3, fb=0.2))
    return m

def ore_rock(name, vein, vein2, nug, nug2, seed, res, spots=7):
    m = Model(name, collider=[(0, 0, 0.75)], tags=['rock', 'resource'], res=res)
    st, sl, sd = R_stone()
    r = rock('r', 0.75, (0, 0, 0), st, seed, scale=(1.2, 1.0, 1.0), cuts=6, noise=0.12, subdiv=3, fb=0.3, cut_d=(0.6, 0.82))
    v1 = plane_stripe((0.6, 0.5, 0.7), 0.05, 0.1); v2 = plane_stripe((-0.5, 0.8, 0.3), 0.15, 0.08)
    def fn(c, n, rn):
        cc = c / 0.75
        if v1(cc): return 1 if snoise(cc * 3, 1) > -0.2 else 2
        if v2(cc) and n.z < 0.8: return 2
        if n.z > 0.65: return 3
        if n.z < 0.1: return 4
        return 0
    paint(r, [vein, vein2, sl, sd], fn); m.add(r)
    rnd = random.Random(seed + 1); polys = [p for p in r.data.polygons if 0.1 < p.normal.z < 0.92 and p.center.z > -0.1]
    for i in range(spots):
        p = rnd.choice(polys); c = V(r.location) + p.center
        q = V((0, 0, 1)).rotation_difference(p.normal) @ Quaternion((0, 0, 1), rnd.random() * TAU)
        o = rock(f'n{i}', rnd.uniform(0.1, 0.17), (0, 0, 0), nug if i % 3 else nug2, seed + 10 + i, scale=(1, 1, 0.9), cuts=3, subdiv=1, noise=0.12, fb=0.0)
        xf(o, c + p.normal * 0.03, q.to_euler()); m.add(o)
    add_pebbles(m, 3, 1.0, seed + 30, [sd, st], 0.05, 0.09)
    return m

def ore_iron(): return ore_rock('Prop_Ore_Iron', M('ore_rust', '#b5602b'), M('ore_rust_d', '#7e3f1c'), M('ore_iron_n', '#c96d2e'), M('ore_iron_n2', '#e08a45'), 13, 'ore_iron')
def ore_copper(): return ore_rock('Prop_Ore_Copper', M('ore_verdi', '#3fae8f'), M('ore_verdi_d', '#2a7c68'), M('ore_cu_n', '#d3753b'), M('ore_cu_n2', '#58c9a8'), 17, 'ore_copper')

def rock_sandstone():
    m = Model('Prop_Rock_Sandstone', collider=[(0, 0, 1.2), (0.3, 0.2, 0.8)], tags=['rock', 'resource'], res='stone')
    bands = [M('sand_b1', '#caa56b'), M('sand_b2', '#b5864f'), M('sand_b3', '#d9b985'), M('sand_b4', '#a07648'), M('sand_b5', '#c4975c')]
    for i, (x, y, z, r, sc, sd_) in enumerate([(0, 0, 0.0, 1.45, (1.25, 1.0, 0.42), 1), (0.1, 0.0, 0.45, 1.2, (1.15, 0.95, 0.4), 2), (-0.05, 0.1, 0.9, 0.95, (1.1, 0.9, 0.45), 3), (0.1, 0.0, 1.35, 0.8, (1.2, 1.0, 0.38), 4)]):
        o = rock(f'sl{i}', r, (x, y, z), bands[0], sd_, scale=sc, cuts=4, subdiv=2, noise=0.07, fb=0.55, cut_d=(0.65, 0.85), up=0.5, rot_z=i * 0.7)
        zo = o.location.z; paint(o, bands[1:], lambda c, n, rn, zo=zo: int(((c.z + zo) * 7.0) % 4 + 1) if n.z < 0.7 else 3); m.add(o)
    add_pebbles(m, 3, 1.6, 81, [bands[0], bands[3]], 0.05, 0.11)
    return m

def rock_ridge():
    m = Model('Prop_Rock_Ridge', collider=[(x, 0.0, 1.15) for x in (-3.2, -2.1, -1.0, 0.1, 1.2, 2.3, 3.4)], tags=['rock', 'wall'], res='stone')
    b = [M('ridge_1', '#8f8a80'), M('ridge_2', '#a8a294'), M('ridge_3', '#6f6a62')]; mo = moss(); rnd = random.Random(5)
    for i in range(5):
        x = -3.2 + i * 1.6 + rnd.uniform(-0.15, 0.15); h = rnd.uniform(0.95, 1.25)
        o = rock(f'bk{i}', 1.3, (x, rnd.uniform(0.2, 0.5), 0), b[0], 30 + i, scale=(1.3, 0.9, h), cuts=6, subdiv=2, noise=0.1, fb=0.3, rot_z=rnd.uniform(-0.2, 0.2))
        paint(o, [b[1], b[2], mo], lambda c, n, rn: 3 if (n.z > 0.6 and snoise(c, 3) > -0.2) else (1 + int((c.z * 2.6 + 9) % 2) if n.z < 0.6 else 0)); m.add(o)
    for i in range(5):
        x = -3.0 + i * 1.5 + rnd.uniform(-0.2, 0.2); h = rnd.uniform(0.55, 0.8)
        o = rock(f'fr{i}', 0.95, (x, -0.6 + rnd.uniform(-0.1, 0.1), 0), b[1], 50 + i, scale=(1.2, 0.8, h), cuts=5, subdiv=2, noise=0.1, fb=0.3, rot_z=rnd.uniform(-0.3, 0.3))
        paint(o, [b[0], b[2], mo], lambda c, n, rn: 3 if (n.z > 0.6 and snoise(c, 5) > 0) else (1 if (n.z < 0.5 and rn.random() < 0.5) else 0)); m.add(o)
    add_pebbles(m, 5, 3.6, 91, b, 0.06, 0.16)
    return m

def rock_rubble():
    m = Model('Prop_Rock_Rubble', collider=[], tags=['rock', 'ground', 'deco'], res='stone', variant_of='Prop_Rock_M_A')
    st, sl, sd = R_stone(); rnd = random.Random(3)
    for i in range(7):
        a = rnd.random() * TAU; d = 0.45 * math.sqrt(rnd.random()); m.add(rock(f'ch{i}', rnd.uniform(0.1, 0.22), (math.cos(a) * d, math.sin(a) * d, 0), [st, sd, sl][i % 3], 5 + i, scale=(1.3, 1, 0.6), cuts=3, subdiv=1, noise=0.18, rot_z=rnd.random() * 3))
    m.add(blob('dust', 0.7, (0, 0, 0), M('dust', '#8a8478'), subdiv=1, noise=0.2, seed=2, scale=(1, 1, 0.06)))
    return m

def pebbles():
    m = Model('Prop_Pebbles', collider=[], tags=['rock', 'ground', 'deco'], res='flint')
    mats = [M('stone', '#8f9193'), M('flint_l', '#6b727c'), M('flint_b', '#7b6a58'), M('flint_c', '#cfc5a8'), M('stone_w', '#a39583')]
    m.add(blob('bed', 0.65, (0, 0, 0), M('dirt', '#6b5238'), subdiv=1, noise=0.2, seed=3, scale=(1, 0.9, 0.06)))
    add_pebbles(m, 11, 0.5, 5, mats, 0.05, 0.13, z=0.01)
    return m

def build_rocks():
    return [rock_s_a(), rock_s_b(), rock_s_c(), rock_m_a(), rock_m_b(), rock_m_c(), rock_l_a(), rock_l_b(), boulder_cluster(), stone_pile(), ore_iron(), ore_copper(), rock_sandstone(), rock_ridge(), pebbles(), rock_rubble()]

# ============================================================================ GROUND
def irr(rx, ry, n, seed, jit=0.16):
    rnd = random.Random(seed)
    return [(rx * (1 + (rnd.random() - .5) * 2 * jit) * math.cos(TAU * i / n), ry * (1 + (rnd.random() - .5) * 2 * jit) * math.sin(TAU * i / n)) for i in range(n)]

def dirt_mound():
    m = Model('Prop_Dirt_Mound', collider=[(0, 0, 0.7)], tags=['ground', 'deco'])
    dm = M('dirt', '#6b5238'); dl = M('dirt_l', '#85684a'); dd = M('dirt_d', '#4e3b28')
    o = blob('mound', 1.0, (0, 0, 0.0), dm, subdiv=2, noise=0.14, seed=3, scale=(1.5, 1.15, 0.6), flat_bottom=0.1)
    paint(o, [dl, dd], lambda c, n, rn: (1 if snoise(c * 2, 2) > -0.1 else 0) if n.z > 0.65 else (2 if n.z < 0.3 and rn.random() < 0.5 else 0)); m.add(o)
    rnd = random.Random(4)
    for i in range(6):
        a = rnd.random() * TAU; d = rnd.uniform(0.8, 1.4); m.add(blob(f'clod{i}', 0.16, (math.cos(a) * d, math.sin(a) * d * 0.8, 0.04), [dm, dd][i % 2], subdiv=1, noise=0.25, seed=i, scale=(1.2, 1, 0.7)))
    m.add(limb('root1', (0.5, -0.5, 0.35), (0.95, -0.85, 0.5), 0.05, 0.015, bark_d(), seg=4)); m.add(limb('root2', (-0.6, 0.2, 0.3), (-1.0, 0.45, 0.2), 0.04, 0.012, bark_d(), seg=4))
    return m

def puddle():
    m = Model('Prop_Puddle', collider=[], tags=['water', 'ground'], res='water')
    mud = M('mud', '#4a3f2f'); wt = M('water', '#4b86a8', rough=0.2)
    m.add(prism('mud', irr(1.0, 0.72, 12, 3), 0.02, (0, 0, 0), mud)); m.add(prism('water', irr(0.8, 0.54, 12, 5, 0.12), 0.014, (0.02, 0, 0.014), wt))
    add_pebbles(m, 3, 0.95, 7, [M('stone', '#8f9193'), M('stone_d', '#777b7f')], 0.04, 0.08, z=0.0)
    return m

def pond():
    m = Model('Prop_Pond', collider=[], tags=['water', 'ground'], res='water')
    mud = M('mud', '#4a3f2f'); wt = M('water', '#4b86a8', rough=0.2); dm = M('dirt', '#6b5238'); gm = gmats('grass_r', ('#55773a', '#76a042', '#9cc352'))
    m.add(prism('water', irr(2.0, 1.4, 16, 2, 0.1), 0.05, (0, 0, 0), wt)); rnd = random.Random(6)
    for i in range(10):
        a = TAU * i / 10 + rnd.uniform(-0.1, 0.1); m.add(blob(f'bank{i}', rnd.uniform(0.5, 0.65), (math.cos(a) * 2.3, math.sin(a) * 1.7, 0.0), mud if i % 2 else dm, subdiv=1, noise=0.2, seed=i, scale=(1.2, 1, 0.3)))
    lily = M('lily', '#4f8a3a'); lily2 = M('lily_l', '#6aa84a')
    for i, (x, y, r) in enumerate([(-0.6, 0.2, 0.22), (0.5, -0.3, 0.26), (0.1, 0.6, 0.2), (-0.2, -0.5, 0.18)]): m.add(disc(f'lily{i}', r, 7, (x, y, 0.065), (0, 0, 1), lily if i % 2 else lily2, seed=i, jit=0.15))
    pk = M('petal_pink', '#e46f9d'); m.add(star('lf1', (0.5, -0.3, 0.09), 0.14, pk, n=5)); m.add(gem('lfc1', 0.04, (0.5, -0.3, 0.11), M('flower_core3', '#f2d56a')))
    st = M('stone', '#8f9193'); sd = M('stone_d', '#777b7f')
    for i, (a, r) in enumerate([(0.5, 0.3), (2.6, 0.24), (4.2, 0.34)]): m.add(rock(f'rk{i}', r, (math.cos(a) * 2.5, math.sin(a) * 1.85, 0), [st, sd][i % 2], 20 + i, scale=(1.2, 1, 0.8), cuts=3, subdiv=1, noise=0.15))
    m.add(*grass_clump('rd1', gm, 5, 0.3, (0.9, 1.5), (0.045, 0.065), 4, center=(-2.2, 0.6), th_r=(0.03, 0.3))); m.add(*grass_clump('rd2', gm, 5, 0.3, (0.8, 1.4), (0.045, 0.065), 5, center=(1.9, 1.4), th_r=(0.03, 0.3)))
    return m

def bones_pile():
    m = Model('Prop_Bones_Pile', collider=[], tags=['ground', 'deco', 'loot'], res='bone')
    bn = M('bone', '#d9ceb4'); bd = M('bone_d', '#b6a98c'); dk = M('bone_hole', '#2a241c'); rnd = random.Random(4)
    m.add(blob('dirt', 0.8, (0, 0, 0), M('dirt_d', '#4e3b28'), subdiv=1, noise=0.15, seed=2, scale=(1, 0.9, 0.06)))
    sk = [blob('cran', 0.15, (0, 0, 0.17), bn, subdiv=1, noise=0.1, seed=1, scale=(0.95, 1.15, 0.85)), cone('snout', 0.11, 0.26, (0, -0.2, 0.12), bn, seg=5, rot=(math.pi / 2, 0, 0), r2=0.06)]
    for s in (-1, 1):
        sk.append(limb(f'horn{s}', (s * 0.13, 0.02, 0.24), (s * 0.4, -0.05, 0.4), 0.04, 0.012, bd, bow=(s * 0.05, 0, 0.1), seg=4)); sk.append(gem(f'eye{s}', 0.04, (s * 0.1, -0.1, 0.21), dk))
    xf(sk, (-0.35, -0.35, 0.0), (0, 0, 0.5)); m.add(*sk)
    for i in range(5):
        y = 0.05 + i * 0.13; R = 0.3 - abs(i - 2) * 0.04; pts = [V((R * math.cos(t) * 1.0 + 0.1, y, 0.04 + R * math.sin(t) * 0.9)) for t in (0.05, 0.6, 1.2, 1.9, 2.5)]
        m.add(tube(f'rib{i}', pts, [0.03, 0.026, 0.024, 0.02, 0.012], bn if i % 2 else bd, seg=3, cap=False))
    for i in range(6): m.add(gem(f'vert{i}', 0.05, (0.1, 0.05 + i * 0.13 - 0.05, 0.05), bd, scale=(1, 1.2, 1)))
    for i, (x, y, a) in enumerate([(0.55, -0.3, 0.4), (0.4, 0.5, 2.0), (-0.6, 0.3, 1.0)]):
        bone = [cyl(f'bn{i}', 0.03, 0.5, (0, 0, 0), bn, seg=5, smooth=False), gem(f'k1{i}', 0.06, (0, 0, 0.26), bn), gem(f'k2{i}', 0.06, (0, 0, -0.26), bn)]
        xf(bone, (x, y, 0.05), (math.pi / 2, 0, a)); m.add(*bone)
    m.add(blob('pelvis', 0.13, (0.45, 0.15, 0.08), bn, subdiv=1, noise=0.2, seed=3, scale=(1.5, 0.8, 0.6)))
    return m

def dune_mound():
    m = Model('Prop_Dune_Mound', collider=[], tags=['ground', 'deco'], res='sand')
    sa = M('sand_d1', '#c9ae7c'); sl = M('sand_d2', '#d6bb86'); sd = M('sand_d3', '#a8905f')
    bm = bmesh.new(); rings, segs = 6, 14; ax, ay, H = 3.0, 2.0, 0.95; ctr = None; ring_v = []
    for k in range(rings + 1):
        rr = k / rings; row = []
        for i in range(segs if k else 1):
            th = TAU * i / segs; x = ax * rr * math.cos(th); y = ay * rr * math.sin(th)
            z = H * max(0.0, 1 - rr ** 2) ** 1.4 * (1 + 0.28 * math.cos(th - 0.6)) + 0.03 * math.sin(x * 4 + y * 2.5) * (1 - rr) if k < rings else 0.0
            row.append(bm.verts.new((x, y, z)))
        ring_v.append(row)
    for i in range(segs): bm.faces.new((ring_v[0][0], ring_v[1][i], ring_v[1][(i + 1) % segs]))
    for k in range(1, rings):
        for i in range(segs): bm.faces.new((ring_v[k][i], ring_v[k + 1][i], ring_v[k + 1][(i + 1) % segs], ring_v[k][(i + 1) % segs]))
    bm.faces.new(ring_v[rings]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = K._from_bm('dune', bm, sa, (0, 0, 0), (0, 0, 0), False)
    paint(o, [sl, sd], lambda c, n, rn: 1 if (n.z > 0.9 or n.x < -0.35) else (2 if n.x > 0.35 else 0)); m.add(o)
    return m

def fallen_leaves():
    m = Model('Prop_Fallen_Leaves', collider=[], tags=['ground', 'deco'])
    cols = [M('fleaf_or', '#c0742c'), M('fleaf_ye', '#d4a93a'), M('fleaf_ru', '#9a4a22'), M('fleaf_ol', '#7a7a35'), M('fleaf_br', '#6a4a2c')]; rnd = random.Random(3)
    for i in range(26):
        a = rnd.random() * TAU; d = 0.75 * math.sqrt(rnd.random()); m.add(leaf_card(f'lf{i}', (math.cos(a) * d, math.sin(a) * d, 0.012 + 0.006 * (i % 4)), rnd.uniform(0.22, 0.34), rnd.uniform(0.12, 0.2), (rnd.uniform(-0.1, 0.1), rnd.uniform(-0.1, 0.1), rnd.random() * TAU), cols[rnd.randrange(5)], bulge=0.015))
    for i in range(3):
        a = rnd.random() * TAU; d = rnd.uniform(0.1, 0.6); c = V((math.cos(a) * d, math.sin(a) * d, 0.03)); dv = V((math.cos(i * 2), math.sin(i * 2), 0))
        m.add(tube(f'tw{i}', [c - dv * 0.25, c + dv * 0.25], [0.02, 0.012], M('stick_d', '#7a6446'), seg=3, cap=False, smooth=False))
    return m

def clay_deposit():
    m = Model('Prop_Clay_Deposit', collider=[], tags=['ground', 'resource'], res='clay')
    c1 = M('clay', '#b0663f'); c2 = M('clay_l', '#c98355'); c3 = M('clay_d', '#8e4f30'); ck = M('clay_crack', '#6e3a24')
    o = blob('clay', 0.9, (0, 0, 0), c1, subdiv=3, noise=0.05, seed=4, scale=(1.4, 1.0, 0.3), flat_bottom=0.1, smooth=False)
    ck1 = plane_stripe((0.5, 0.8, 0.0), 0.1, 0.03); ck2 = plane_stripe((0.9, -0.3, 0.0), -0.3, 0.03); ck3 = plane_stripe((-0.2, 0.9, 0.0), -0.35, 0.03)
    paint(o, [c2, c3, ck], lambda c, n, rn: 3 if ((ck1(c) or ck2(c) or ck3(c)) and n.z > 0.5) else (1 if (n.z > 0.8 and snoise(c * 2, 3) > 0) else (2 if n.z < 0.5 else 0))); m.add(o)
    for i, (x, y, r) in enumerate([(0.9, -0.5, 0.16), (-0.8, 0.4, 0.13), (0.3, 0.75, 0.1)]): m.add(rock(f'ck{i}', r, (x, y, 0), c2 if i % 2 else c1, 3 + i, scale=(1.2, 1, 0.7), cuts=3, subdiv=1, noise=0.15))
    return m

def build_ground():
    return [dirt_mound(), puddle(), pond(), bones_pile(), dune_mound(), fallen_leaves(), clay_deposit()]

# ============================================================================ EXTRAS (resource nodes the survival loop needs)
def dates_cluster():
    m = Model('Prop_Dates_Cluster', collider=[], tags=['plant', 'resource'], res='berry', kind='dates')
    st = M('date_stalk', '#9a7a3a'); dm = M('date', '#c0661f'); dm2 = M('date_l', '#d98a32'); fr = M('palm_dry', '#8a9a42'); rnd = random.Random(5)
    pts = [V((-0.5, 0.0, 0.05)), V((-0.2, 0.05, 0.1)), V((0.15, -0.02, 0.09)), V((0.45, 0.04, 0.06))]
    m.add(tube('stalk', pts, [0.035, 0.03, 0.022, 0.012], st, seg=4))
    for i in range(14):
        t = rnd.uniform(0.15, 1.0); p = pts[min(3, int(t * 3))] + V((rnd.uniform(-0.1, 0.1), rnd.uniform(-0.1, 0.1), 0.05 + rnd.uniform(0, 0.08)))
        m.add(gem(f'd{i}', 0.07, p, dm if i % 3 else dm2, scale=(0.8, 0.8, 1.3), rot=(rnd.random(), rnd.random(), 0)))
    for i in range(2):
        path = blade_pts(V((-0.6 + i * 0.3, -0.45 + i * 0.9, 0.04)), 0.4 + i * 2.4, 1.1, 1.4, 0.3, 6); secs = []
        for j in range(6):
            t = j / 5; w = 0.32 * math.sin(math.pi * min(1, 0.06 + 0.94 * t ** 0.65)) * (0.6 if j % 2 else 1.0) + 0.02; secs.append([(-w, -0.4 * w), (0, 0.05), (w, -0.4 * w)])
        m.add(loft(f'fr{i}', path, secs, fr))
    return m

def bird_nest():
    m = Model('Prop_Bird_Nest', collider=[], tags=['ground', 'resource'], res='egg')
    tw = [M('nest_twig', '#8a6e46'), M('nest_twig_d', '#6a5234')]; egg = M('egg', '#a9d4d0'); egg2 = M('egg_l', '#e8e2c8'); rnd = random.Random(3)
    m.add(lathe('bowl', [(0.12, 0.02), (0.24, 0.05), (0.3, 0.12), (0.27, 0.17), (0.2, 0.12), (0.1, 0.07)], (0, 0, 0), tw[1], seg=8, smooth=False))
    for i in range(9):
        a = TAU * i / 9 + rnd.random() * 0.3; r = rnd.uniform(0.22, 0.3)
        m.add(tube(f'tw{i}', [V((math.cos(a) * 0.12, math.sin(a) * 0.12, 0.1)), V((math.cos(a + 0.3) * r * 1.35, math.sin(a + 0.3) * r * 1.35, 0.12 + rnd.random() * 0.06))], [0.014, 0.008], tw[i % 2], seg=3, cap=False, smooth=False))
    for i, (x, y) in enumerate([(-0.05, 0.03), (0.07, -0.03), (0.0, 0.09)]): m.add(blob(f'egg{i}', 0.065, (x, y, 0.14), egg if i % 2 == 0 else egg2, subdiv=1, noise=0.04, seed=i, scale=(0.8, 0.8, 1.1), rot=(0.5, rnd.random(), 0)))
    m.add(blob('pad', 0.45, (0, 0, 0), M('dirt', '#6b5238'), subdiv=1, noise=0.2, seed=2, scale=(1, 1, 0.05)))
    return m

def beehive_wild():
    m = Model('Prop_Beehive_Wild', collider=[(0, 0, 0.35)], tags=['resource', 'tree'], res='honey')
    bk = M('bark_hive', '#5a4636'); wl = M('wood_l', '#c8a56c'); hole = M('bark_hole', '#2a1c12'); cb = M('comb', '#d3a43c'); cb2 = M('comb_d', '#a8782a'); by = M('bee_y', '#e8c43a'); bb = M('bee_b', '#2a2218')
    body = lathe('log', [(0.42, -0.03), (0.34, 0.3), (0.3, 0.9), (0.28, 1.4), (0.3, 1.5)], (0, 0, 0), bk, seg=7, smooth=True); noise_displace(body, 0.02, 1.0, 4); m.add(body)
    m.add(disc('top', 0.27, 7, (0, 0, 1.52), (0, 0, 1), wl)); m.add(disc('hole', 0.11, 6, (0, -0.3, 0.9), (0, -1, 0.1), hole))
    comb = blob('comb', 0.32, (0.18, -0.26, 0.95), cb, subdiv=1, noise=0.2, seed=2, scale=(1, 0.7, 1.5)); paint(comb, [cb2], lambda c, n, rn: 1 if n.z < 0.1 else 0); m.add(comb)
    m.add(blob('drip', 0.07, (0.2, -0.45, 0.45), cb, subdiv=1, noise=0.1, seed=3, scale=(0.8, 0.8, 1.6)))
    rnd = random.Random(7)
    for i in range(6):
        a = rnd.random() * TAU; d = rnd.uniform(0.35, 0.7); m.add(gem(f'bee{i}', 0.035, (math.cos(a) * d, math.sin(a) * d - 0.1, 0.8 + rnd.random() * 0.6), by if i % 2 else bb, scale=(1, 1.4, 0.8)))
    m.add(*roots('root', 0.35, bk, 3, 5, 0.9, base_z=0.3))
    return m

def hare_tracks():
    m = Model('Prop_Hare_Tracks', collider=[], tags=['ground', 'deco', 'tracks'], res='hunt')
    m.add(blob('dust', 1.0, (0, 0, 0), M('dirt_l', '#85684a'), subdiv=2, noise=0.18, seed=3, scale=(1.5, 0.8, 0.03)))
    pr = M('track', '#4e3b28'); a = 0.35; dirv = V((math.cos(a), math.sin(a), 0)); side = V((-dirv.y, dirv.x, 0))
    for i in range(4):
        c = V((-1.1, -0.35, 0.03)) + dirv * (i * 0.55)
        for s in (-1, 1): m.add(disc(f'hind{i}{s}', 0.07, 6, c + side * (s * 0.08) + dirv * 0.0, (0, 0, 1), pr, seed=i * 2 + s, jit=0.2)); m.add(disc(f'ft{i}{s}', 0.04, 5, c + dirv * 0.28 + side * (s * 0.04), (0, 0, 1), pr, seed=i + s))
    return m

def rag_pile():
    m = Model('Prop_Rag_Pile', collider=[], tags=['loot', 'junk', 'resource'], res='cloth')
    cl = [M('rag_beige', '#cdbf9f'), M('rag_red', '#9a5048'), M('rag_blue', '#6a7f96'), M('rag_olive', '#7d8454'), M('rag_grey', '#8f8c86')]; rnd = random.Random(6)
    for i in range(6):
        a = TAU * i / 6 + rnd.random() * 0.5; d = 0.0 if i == 0 else 0.3 * rnd.uniform(0.5, 1.0)
        m.add(blob(f'rg{i}', 0.3, (math.cos(a) * d, math.sin(a) * d, 0.1 + 0.07 * (i % 3)), cl[i % 5], subdiv=1, noise=0.3, seed=i, scale=(1.3, 1, 0.45), rot=(0, 0, rnd.random() * 3)))
    for i in range(2):
        a = rnd.random() * TAU; d = rnd.uniform(0.3, 0.5); m.add(leaf_card(f'st{i}', (math.cos(a) * d, math.sin(a) * d, 0.02), rnd.uniform(0.4, 0.55), 0.18, (0, 0, rnd.random() * 6), cl[(i + 2) % 5], bulge=0.02))
    return m

def build_extras():
    return [dates_cluster(), bird_nest(), beehive_wild(), hare_tracks(), rag_pile()]

# ============================================================================ main
BUDGET = dict(tree=900, plant=300, bush=300, grass=300)
def finalize(models, path):
    tris = {m.name: tri_count(m) for m in models}
    man = export_models(models, path, rays=12)
    for k, v in man.items():
        v['quads'] = v['polys']; v['polys'] = tris[k]; v.setdefault('h', round(v['size'][2], 2))
    json.dump({'models': man}, open(os.path.splitext(path)[0] + '.json', 'w'), indent=1)
    tot = sum(v['polys'] for v in man.values()); print('models', len(man), 'total tris', tot)
    for k, v in man.items():
        lim = min([BUDGET[t] for t in v['tags'] if t in BUDGET] or [99999]); flag = '  <-- OVER BUDGET' if v['polys'] > lim else ''
        print(f"  {k:26s} tris={v['polys']:5d}  size={v['size']}{flag}")
    return man

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('groups', nargs='*'); ap.add_argument('--out', default=OUT); a = ap.parse_args()
    new_scene(); _REG.clear()
    G = {g: globals()['build_' + g] for g in ('trees', 'wood', 'plants', 'rocks', 'ground', 'extras') if 'build_' + g in globals()}
    sel = a.groups or list(G.keys()); models = []
    for gname in sel: models += G[gname]()
    finalize(models, a.out)
