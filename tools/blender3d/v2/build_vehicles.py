#!/usr/bin/env python3
"""Gravewave 3D - VEHICLES / STREET FURNITURE / INFRASTRUCTURE (headless Blender 4.5).
  /home/claude/bpyenv/bin/python build_vehicles.py                       -> /home/claude/the-ii-zombie-game/3d/models/vehicles.glb (+ .json)
  /home/claude/bpyenv/bin/python build_vehicles.py --only Sedan_A,Bus_A --out /tmp/veh/part.glb [--rays 10] [--nobake]
Front of every model faces Blender -Y.  Origin = footprint centre on the ground.  1 unit = 1 m.
Lamp posts carry an Empty named `Lamp_Light` at the bulb (meta 'lights' also lists the Blender-space position).
"""
import sys, os, math, random, json, struct, argparse
sys.path.insert(0, '/home/claude/the-ii-zombie-game/tools/blender3d/v2')
import gw_kit as K
from gw_kit import *
from mathutils import Vector, Matrix, Euler
import bpy, bmesh

OUT = '/home/claude/the-ii-zombie-game/3d/models/vehicles.glb'
PI = math.pi

_kit_box = K.box
def box(name, size, loc, material, rot=(0, 0, 0), bevel=0.02, taper=None, smooth=False, segs=2):
    """kit box with poly-budget guards: tiny / thin parts get no or single-segment bevels."""
    if bevel <= 0.006 or min(size) < 0.07: bevel = 0.0
    elif max(size) < 0.5: segs = 1
    bevel = min(bevel, min(size) / 2.4)
    return _kit_box(name, size, loc, material, rot=rot, bevel=bevel, taper=taper, smooth=smooth, segs=segs)

# ============================================================================ colour helpers
def hexrgb(h): h = h.lstrip('#'); return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
def tohex(c): return '#%02x%02x%02x' % tuple(max(0, min(255, int(round(v)))) for v in c)
def mix(a, b, t): ra, rb = hexrgb(a), hexrgb(b); return tohex([ra[i] * (1 - t) + rb[i] * t for i in range(3)])
def lit(h, t=0.15): return mix(h, '#f4efe2', t)
def drk(h, t=0.3): return mix(h, '#14161a', t)

# shared role colours (dusty, faded, post-apocalyptic but friendly)
VC = dict(glass='#668290', glass_d='#3a474f', cavity='#242a2e', tire='#2b2d30', rim='#8e9399', rim_d='#5a5f64', chrome='#b3b8bb',
          plastic='#383b3f', lamp='#cfc8b2', tail='#8f2e2a', amber='#c8952f', rust='#9a5a34', rust_d='#6a3a22', dust='#cdb990',
          dust_d='#b59f77', seat='#7f6b54', plate='#d9d3bd', steel='#7f878e', steel_d='#575e64', galv='#9aa1a6', iron='#3b3f44',
          asphalt='#4a4c50', asphalt_d='#3a3c40', line_w='#cfcbbd', line_y='#c9a53a', concrete='#a19f98', soot='#2a2623', soot_l='#47403a',
          rubber='#26282b', wood='#9a7449', wood_d='#6f5233', wood_l='#c09a63', rope='#b59a6a', canvas='#b8a982', canvas_d='#8c7f59',
          cell='#2a4a80', cell_l='#3a5f94', cell_line='#9fb0c4', alu='#aeb5ba', copper='#b8733f', white='#dedacd', copper_d='#8d5430')
def S(role, **kw): return mat('v_' + role, VC[role], **kw)
def GLOW(name, hexc, st=3.0): return mat('glow_' + name, hexc, emit=hexc, estr=st)

class Mats:
    """Per-model unique materials (the game only uses the baked vertex colours, so unique role names are fine)."""
    def __init__(self, tag): self.tag = tag
    def __call__(self, role, hexc, **kw): return mat(f'{self.tag}_{role}', hexc, **kw)

# ============================================================================ noise / geometry helpers
def _hash(ix, iy, iz, seed):
    h = (ix * 374761393 + iy * 668265263 + iz * 1442695041 + seed * 2246822519) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFF) / 65535.0
def vnoise(x, y, z, seed=0):
    ix, iy, iz = math.floor(x), math.floor(y), math.floor(z); fx, fy, fz = x - ix, y - iy, z - iz
    sx, sy, sz = [t * t * (3 - 2 * t) for t in (fx, fy, fz)]
    l = lambda a, b, t: a + (b - a) * t
    c = lambda dx, dy, dz: _hash(ix + dx, iy + dy, iz + dz, seed)
    return l(l(l(c(0, 0, 0), c(1, 0, 0), sx), l(c(0, 1, 0), c(1, 1, 0), sx), sy), l(l(c(0, 0, 1), c(1, 0, 1), sx), l(c(0, 1, 1), c(1, 1, 1), sx), sy), sz)

def bake_xf(ob):
    """Bake the object's own transform into its mesh data (identity afterwards)."""
    ob.data.transform(ob.matrix_basis); ob.matrix_basis = Matrix.Identity(4); return ob

def xf_mesh(ob, M):
    ob.data.transform(M); return ob

def finalize(ob):
    """Apply modifiers (boolean / subsurf) -> plain mesh."""
    if not ob.modifiers: return ob
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev); old = ob.data
    ob.modifiers.clear(); ob.data = me
    if old.users == 0: bpy.data.meshes.remove(old)
    return ob

def sm(ob, deg=38):
    """Smooth shading with sharp edges where the dihedral angle exceeds deg."""
    bm = bmesh.new(); bm.from_mesh(ob.data); th = math.radians(deg)
    for f in bm.faces: f.smooth = True
    for e in bm.edges:
        if len(e.link_faces) == 2: e.smooth = e.calc_face_angle(0.0) < th
    bm.to_mesh(ob.data); bm.free(); return ob

def add_mat(ob, m):
    names = [x.name if x else None for x in ob.data.materials]
    if m.name in names: return names.index(m.name)
    ob.data.materials.append(m); return len(ob.data.materials) - 1

def smoothstep(a, b, x):
    if b <= a: return 1.0 if x >= b else 0.0
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

def wmark(ob, rust=0.0, dust=0.0, dirt=0.0, seed=1, rust_c='#9a5a34', rust2_c='#6a3a22', dust_c='#cdb990', dirt_c='#5e4f3c', sill=0.5, sc=1.0, body=(0,), da=.85):
    """Flag a mesh for the smooth vertex-colour weathering pass (rust blotches, sand dust on upward faces, ground dirt on the lower part)."""
    ob['wthr'] = dict(rust=rust, dust=dust, dirt=dirt, seed=seed, rust_c=rust_c, rust2_c=rust2_c, dust_c=dust_c, dirt_c=dirt_c, sill=sill, sc=sc, body=list(body), da=da)
    return ob

def tint_pass(m):
    """After bake_colors: blend rust / dust / dirt into the baked COLOR (keeps the AO shading ratio). Smooth across faces."""
    for o in m.meshes():
        wt = o.get('wthr')
        if not wt: continue
        me = o.data
        if 'Col' not in me.color_attributes: continue
        ca = me.color_attributes['Col']; B = o.matrix_basis; B3 = B.to_3x3(); sc = wt['sc']; seed = wt['seed']
        rc, rc2, dc, gc = [hex2lin(wt[k]) for k in ('rust_c', 'rust2_c', 'dust_c', 'dirt_c')]
        bodyset = set(wt['body']); cache = {}
        for p in me.polygons:
            if p.material_index not in bodyset: continue
            mt = me.materials[p.material_index]; base = mat_color(mt) if mt else (.5, .5, .5); bs = sum(base) + 1e-5
            for li in p.loop_indices:
                vi = me.loops[li].vertex_index
                v = me.vertices[vi]; key = (vi, -1 if p.use_smooth else p.index)
                if key not in cache:
                    pos = B @ v.co; n = B3 @ (v.normal if p.use_smooth else p.normal)
                    x, y, z = pos.x * sc, pos.y * sc, pos.z * sc
                    nz = 0.65 * vnoise(x * 1.5, y * 1.5, z * 2.2, seed) + 0.35 * vnoise(x * 4.1, y * 4.1, z * 5.3, seed + 2)
                    bias = (0.22 if pos.z < wt['sill'] else 0.0) + (0.06 if abs(n.z) < 0.5 and pos.z < wt['sill'] + 0.4 else 0.0)
                    ar = smoothstep(1 - wt['rust'] - 0.10, 1 - wt['rust'] + 0.06, nz + bias) if wt['rust'] > 0 else 0.0
                    d2 = vnoise(x * 3.3, y * 3.3, z * 3.3, seed + 4)
                    rcol = [rc[k] * (1 - 0.6 * smoothstep(.45, .8, d2)) + rc2[k] * 0.6 * smoothstep(.45, .8, d2) for k in range(3)]
                    nd = 0.7 * vnoise(x * 1.2 + 9, y * 1.2, z * 1.2, seed + 7) + 0.3 * vnoise(x * 3.7, y * 3.7, z * 3.7, seed + 8)
                    ad = (smoothstep(1 - wt['dust'] - 0.12, 1 - wt['dust'] + 0.14, nd) * smoothstep(.35, .8, n.z) * wt.get('da', .85)) if wt['dust'] > 0 else 0.0
                    ag = wt['dirt'] * max(0.0, 1 - pos.z / 0.55) ** 1.3 * (0.6 + 0.4 * vnoise(x * 2.5, y * 2.5, 0, seed + 9))
                    cache[key] = (ar, rcol, ad, ag)
                ar, rcol, ad, ag = cache[key]
                col = ca.data[li].color; f = (col[0] + col[1] + col[2]) / bs
                c = [col[0], col[1], col[2]]
                for (a_, tgt) in ((ag, gc), (ad, dc), (ar, rcol)):
                    if a_ > 0.001: c = [c[k] * (1 - a_) + min(1.0, tgt[k] * f) * a_ for k in range(3)]
                ca.data[li].color = (c[0], c[1], c[2], 1.0)

def consolidate(m):
    """Join all mesh parts of a model into ONE mesh object (one glTF primitive per material): fewer nodes/accessors, smaller GLB."""
    ms = m.meshes()
    if len(ms) < 2: return
    others = [o for o in m.parts if o.type != 'MESH']
    for o in ms: bake_xf(o)
    name = m.name + '_mesh'; j = join(ms, name); j.parent = m.root
    m.parts = [j] + others

def bake_model(m, rays=12, **kw):
    ms = m.meshes(); apply_all_modifiers(ms); bpy.context.view_layer.update()
    zmax = max(max((o.matrix_world @ v.co).z for v in o.data.vertices) for o in ms)
    kw.setdefault('ao_dist', max(0.25, min(1.2, zmax * 0.22)))
    kw.setdefault('hue_jitter', 0.0); bake_colors(m, rays=rays, **kw); tint_pass(m)

# ============================================================================ lofts
def full_ring(half, y):
    pts = [(x, y, z) for x, z in half]
    pts += [(-x, y, z) for x, z in reversed(half[1:-1])]
    return pts

def loft(name, rings, material, caps=(True, True), facemat=None, extra_mats=(), smooth_deg=38, loc=(0, 0, 0)):
    """Loft closed rings (lists of (x,y,z), same count). facemat(i,k)->material slot index (extra_mats appended after `material`)."""
    bm = bmesh.new(); vr = [[bm.verts.new(p) for p in ring] for ring in rings]; n = len(vr[0])
    for i in range(len(vr) - 1):
        for k in range(n):
            a, b, c, d = vr[i][k], vr[i][(k + 1) % n], vr[i + 1][(k + 1) % n], vr[i + 1][k]
            try: f = bm.faces.new((a, b, c, d))
            except ValueError: continue
            if facemat: f.material_index = facemat(i, k)
    if caps[0]:
        try: bm.faces.new(vr[0])
        except ValueError: pass
    if caps[1]:
        try: bm.faces.new(list(reversed(vr[-1])))
        except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = K._from_bm(name, bm, material, loc, (0, 0, 0), True)
    for m in extra_mats: ob.data.materials.append(m)
    return sm(ob, smooth_deg)

def hull_half(w, zb, zs, zt):
    d = zs - zb; c = zt - zs
    return [(0, zb), (.82 * w, zb), (.97 * w, zb + .18 * d), (w, zb + .5 * d), (w, zs - .02), (.93 * w, zs + .4 * c), (.5 * w, zt - .08 * c), (0, zt)]

def cabin_half(wb, wt, zb, zr, sq, crown=0.025):
    z = lambda t: zb + (zr - zb) * t * sq
    return [(0, zb - .06), (wb, zb - .06), (wb, zb), (wb + (wt - wb) * .55, z(.5)), (wt + .012, z(.93)), (wt * .84, z(1.0)), (wt * .45, z(1.0) + crown * sq * .6), (0, z(1.0) + crown * sq)]

# ============================================================================ small part helpers
def rod(a, b, r, material, seg=5, r2=None):
    return tube('rod', [a, b], [r, r if r2 is None else r2], material, seg=seg, smooth=True, cap=True)

def rodpts(pts, r, material, seg=5):
    return tube('rodp', pts, [r] * len(pts), material, seg=seg, smooth=True, cap=True)

def bbox(name, a, b, material, bevel=0.015, thick=None):
    """Box spanning axis-aligned corners a..b"""
    s = (abs(b[0] - a[0]), abs(b[1] - a[1]), abs(b[2] - a[2])); c = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
    return box(name, s, c, material, bevel=min(bevel, min(s) / 2.5))

def poly_prism(name, pts, height, loc, material, rot=(0, 0, 0)):
    return prism(name, pts, height, loc, material, rot=rot)

def ngon(n, r, rot=0.0, sx=1.0, sy=1.0):
    return [(r * math.cos(rot + 2 * PI * i / n) * sx, r * math.sin(rot + 2 * PI * i / n) * sy) for i in range(n)]

def arc_pts(cx, cz, r, a0, a1, n, plane='yz', x=0.0, y=0.0):
    out = []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        if plane == 'yz': out.append((x, cx + r * math.cos(a), cz + r * math.sin(a)))
        else: out.append((cx + r * math.cos(a), y, cz + r * math.sin(a)))
    return out

def catenary(p0, p1, sag, n=8):
    out = []
    for i in range(n + 1):
        t = i / n; p = Vector(p0).lerp(Vector(p1), t); p.z -= sag * 4 * t * (1 - t); out.append(tuple(p))
    return out

def merge(objs, name):
    objs = [o for o in objs if o is not None]
    return join(objs, name) if len(objs) > 1 else objs[0]

def rotz_loc(obs, ang, pivot=(0, 0, 0)):
    """rotate list of objects about world Z around pivot by baking into mesh"""
    M = Matrix.Translation(pivot) @ Matrix.Rotation(ang, 4, 'Z') @ Matrix.Translation(-Vector(pivot))
    for o in obs: o.data.transform(o.matrix_basis); o.matrix_basis = Matrix.Identity(4); o.data.transform(M)
    return obs

def xform_all(obs, M):
    for o in obs:
        o.data.transform(M @ o.matrix_basis); o.matrix_basis = Matrix.Identity(4)
    return obs

def drop_to_ground(m, sink=0.0):
    zmin = 1e9
    for o in m.meshes():
        for v in o.data.vertices: zmin = min(zmin, (o.matrix_basis @ v.co).z)
    for o in m.meshes():
        o.data.transform(o.matrix_basis); o.matrix_basis = Matrix.Identity(4); o.data.transform(Matrix.Translation((0, 0, -zmin - sink)))

# ============================================================================ wheels
def wheel(name, R, wd, tire_m, rim_m, rim_d_m, hub_m, flat=0.0, lugs=0, seg=12, bare=False, tread=0, rim_r=0.60):
    """Wheel with the axle along X, centred on the origin. Returns (object, sag): lower the wheel centre by `sag` when flat."""
    parts = []; sag = 0.0
    if not bare:
        prof = [(R * .62, -wd / 2), (R * .88, -wd / 2), (R * .985, -wd * .30), (R, -wd * .08), (R, wd * .08), (R * .985, wd * .30), (R * .88, wd / 2), (R * .62, wd / 2)]
        t = lathe(name + '_t', prof, (0, 0, 0), tire_m, seg=seg, smooth=True)
        if flat > 0:
            sag = flat * 0.30 * R
            for v in t.data.vertices:
                if v.co.x > 0:
                    k = v.co.x / R; v.co.x *= (1 - 0.30 * flat); v.co.z *= 1 + 0.2 * flat * k
        parts.append(t)
        if tread:
            for i in range(tread):
                a = 2 * PI * i / tread
                parts.append(box(name + '_tr', (R * 0.075, R * 0.085, wd * 0.80), (R * 1.005 * math.cos(a), R * 1.005 * math.sin(a), 0), tire_m, rot=(0, 0, a), bevel=0, segs=1))
    rr = R * (rim_r if not bare else 0.70)
    parts.append(cyl(name + '_rim', rr, wd + 0.014, (0, 0, 0), rim_m, seg=seg))
    parts.append(cyl(name + '_rd', rr * 0.74, wd + 0.026, (0, 0, 0), rim_d_m, seg=seg))
    parts.append(cyl(name + '_hub', rr * 0.34, wd + 0.06, (0, 0, 0), hub_m, seg=8, r2=rr * 0.28))
    for i in range(min(lugs, 5)):
        a = 2 * PI * i / min(lugs, 5) + 0.3
        parts.append(cyl(name + '_lug', 0.02 + R * 0.01, wd + 0.075, (rr * 0.55 * math.cos(a), rr * 0.55 * math.sin(a), 0), hub_m, seg=4))
    ob = merge(parts, name)
    ob.data.transform(Matrix.Rotation(PI / 2, 4, 'Y'))
    return ob, sag

# ============================================================================ builders registry
BUILDERS = []
def model(name):
    def deco(fn): BUILDERS.append((name, fn)); return fn
    return deco

# ============================================================================ generic passenger-car builder
HULLS = {
 'van': [(0.000, .80, .46, .70, .78), (0.012, .92, .36, .78, .90), (0.050, .99, .32, .84, .98), (0.160, 1.0, .31, .88, 1.00), (0.240, 1.0, .31, .92, .98),
         (0.500, 1.0, .31, .94, .96), (0.970, 1.0, .31, .94, .96), (0.992, .96, .34, .90, .95), (1.000, .88, .46, .82, .88)],
 'pickup': [(0.000, .78, .52, .76, .84), (0.012, .92, .42, .86, .96), (0.050, .99, .36, .92, 1.02), (0.160, 1.0, .35, .94, 1.06), (0.260, 1.0, .35, .96, 1.08),
            (0.320, 1.0, .35, .96, .99), (0.560, 1.0, .35, .96, .99), (0.636, 1.0, .35, .95, .97), (0.652, 1.0, .35, .88, .90), (0.985, 1.0, .35, .88, .90), (1.000, .92, .45, .84, .86)],
 'pickup_sc': [(0.000, .78, .52, .76, .84), (0.012, .92, .42, .86, .96), (0.050, .99, .36, .92, 1.02), (0.160, 1.0, .35, .94, 1.06), (0.260, 1.0, .35, .96, 1.08),
               (0.320, 1.0, .35, .96, .99), (0.470, 1.0, .35, .96, .99), (0.540, 1.0, .35, .95, .97), (0.556, 1.0, .35, .88, .90), (0.985, 1.0, .35, .88, .90), (1.000, .92, .45, .84, .86)],
 'sedan': [(0.000, .72, .44, .62, .68), (0.012, .88, .33, .68, .77), (0.050, .98, .28, .74, .84), (0.200, 1.0, .27, .78, .90), (0.350, 1.0, .27, .80, .93),
           (0.500, 1.0, .27, .83, .87), (0.650, 1.0, .27, .83, .88), (0.760, 1.0, .27, .84, .97), (0.930, 1.0, .27, .83, .95), (0.985, .95, .30, .78, .88), (1.000, .80, .42, .68, .74)],
 'sedan2': [(0.000, .74, .44, .64, .70), (0.012, .90, .33, .72, .80), (0.050, .99, .28, .78, .86), (0.220, 1.0, .27, .80, .88), (0.360, 1.0, .27, .82, .91),
            (0.500, 1.0, .27, .84, .88), (0.680, 1.0, .27, .84, .90), (0.790, 1.0, .27, .85, .96), (0.940, 1.0, .27, .84, .95), (0.990, .94, .30, .80, .88), (1.000, .80, .42, .70, .76)],
 'hatch': [(0.000, .76, .42, .60, .66), (0.014, .90, .32, .68, .76), (0.060, .98, .28, .74, .82), (0.230, 1.0, .27, .78, .87), (0.380, 1.0, .27, .80, .90),
           (0.500, 1.0, .27, .82, .86), (0.800, 1.0, .27, .84, .88), (0.950, 1.0, .27, .84, .90), (0.990, .94, .30, .80, .88), (1.000, .82, .44, .74, .80)],
 'suv': [(0.000, .78, .50, .74, .82), (0.012, .92, .38, .82, .94), (0.050, .99, .34, .88, .98), (0.200, 1.0, .33, .90, 1.02), (0.320, 1.0, .33, .92, 1.06),
         (0.480, 1.0, .33, .94, .98), (0.940, 1.0, .33, .94, .98), (0.985, .96, .38, .90, .96), (1.000, .86, .50, .82, .88)],
}

def densify(st, max_dt):
    out = [st[0]]
    for a, b in zip(st, st[1:]):
        n = max(1, int(math.ceil((b[0] - a[0]) / max_dt)))
        for i in range(1, n + 1):
            t = i / n; out.append(tuple(a[k] + (b[k] - a[k]) * t for k in range(5)))
    return out

def car(m, tag, s):
    mm = Mats(tag); L, W = s['L'], s['W']; w = W / 2; paint = s['paint']
    mp = mm('paint', paint); mt = mm('trim', s.get('trim', drk(paint, .55))); mg = mm('glass', s.get('glass', VC['glass']))
    mchr = S('chrome'); mcav = S('cavity'); mtire = S('tire'); mrim = mm('rim', s.get('rim', VC['rim'])); mrimd = S('rim_d')
    seed = s.get('seed', 1); ctx = dict(mm=mm, mp=mp, mt=mt, mg=mg, L=L, W=W, w=w, tag=tag)
    # ---- hull
    rings = [full_ring(hull_half(w * ws, zb, zs, zt), -L / 2 + t * L) for (t, ws, zb, zs, zt) in s['hull']]
    hull = loft(tag + '_hull', rings, mp, extra_mats=())
    subsurf(hull, 1); finalize(hull)
    # ---- wheel arches (boolean)
    R, wd = s['R'], s['wd']; yf, yr = s['yf'], s['yr']; wx = w - wd / 2 - s.get('wsink', 0.04)
    cut = []
    for (x, y) in ((1, yf), (-1, yf), (1, yr), (-1, yr)):
        cut.append(cyl('cut', R + .065, 0.34, (x * (wx + 0.02), y, R + 0.005), mcav, seg=16, rot=(0, PI / 2, 0)))
    cutter = merge(cut, 'cutter'); bake_xf(cutter)
    md = hull.modifiers.new('arch', 'BOOLEAN'); md.object = cutter; md.operation = 'DIFFERENCE'; md.solver = 'EXACT'; md.material_mode = 'TRANSFER'
    cutter.hide_viewport = False; finalize(hull); bpy.data.objects.remove(cutter)
    iu = add_mat(hull, mm('under', '#3b342d'))
    for p_ in hull.data.polygons:
        if p_.normal.z < -.55 and p_.material_index == 0: p_.material_index = iu
    sm(hull, 55)
    wmark(hull, s.get('rust', .26), s.get('dust', .30), s.get('dirt', .5), seed, rust_c=mix(paint, VC['rust'], .8), rust2_c=mix(paint, VC['rust_d'], .8), dust_c=s.get('dust_c', mix(paint, VC['dust'], .55)), sill=.5)
    m.add(hull)
    # fender flares
    for (x, y) in ((1, yf), (-1, yf), (1, yr), (-1, yr)):
        pts = arc_pts(y, R + .005, R + .085, 0.15, PI - 0.15, 6, 'yz', x * (w + 0.004))
        m.add(tube('flare', pts, [0.03] * len(pts), mt, seg=4, smooth=True))
    # ---- cabin
    c = s['cab']; y0, y1, y2, y3 = c['y']; zbl, zr = c['zb'], c['zr']; wb, wt = c['wb'], c['wt']; sqf, sqr = c.get('sqf', .04), c.get('sqr', .04); soft = c.get('soft', .14)
    ya, yb = y1 + .05, y2 - .05
    sp = [(y0, sqf, wb, wb * .98), (y1 - soft, .97, wb, wt), (ya, 1.0, wb, wt)]
    for q in (1, 2): sp.append((ya + (yb - ya) * q / 3, 1.0, wb, wt))
    sp += [(yb, 1.0, wb, wt), (y2 + c.get('soft_r', soft), .97, wb, wt), (y3, sqr, wb, wb * .98)]
    crings = [full_ring(cabin_half(a, b, zbl, zr, sq), y) for (y, sq, a, b) in sp]; n_int = len(crings) - 1
    glass_k = (2, 3, 4, 5, 6, 7, 8, 9, 10, 11); side_k = (2, 3, 10, 11)
    sgl = c.get('side_glass', tuple(range(1, n_int - 1)))
    def fm(i, k):
        if i == 0 or i == n_int - 1: return 1 if k in glass_k else 0
        return 1 if (k in side_k and i in sgl) else 0
    mcp = mm('cabpaint', s['cab_paint']) if s.get('cab_paint') else mp
    cab = loft(tag + '_cab', crings, mcp, facemat=fm, extra_mats=(mg,)); sm(cab, 40)
    wmark(cab, s.get('rust', .26) * .5, s.get('dust', .30) * 1.2, 0.0, seed + 5, rust_c=mix(paint, VC['rust'], .8), rust2_c=mix(paint, VC['rust_d'], .8), dust_c=s.get('dust_c', mix(s.get('cab_paint') or paint, VC['dust'], .55)), sill=-9)
    if s.get('broken'):
        for p in cab.data.polygons:
            if p.material_index == 1 and abs(p.normal.y) < .6 and vnoise(p.center.x * 3, p.center.y * 3, p.center.z * 3, seed + 11) > s['broken']: p.material_index = add_mat(cab, mcav)
    m.add(cab)
    # pillars
    zt93 = zbl + (zr - zbl) * .93
    for sx in (-1, 1):
        m.add(rod((sx * wb, y0, zbl + .01), (sx * (wt + .012), y1 - soft, zbl + (zr - zbl) * .93 * .97), .03, mcp))
        m.add(rod((sx * (wt + .012), y2 + c.get('soft_r', soft), zbl + (zr - zbl) * .93 * .97), (sx * wb, y3, zbl + .01), .034, mcp))
        ym = (y1 + y2) / 2 + c.get('b_off', 0)
        m.add(rod((sx * (wb + .004), ym, zbl + .02), (sx * (wb + (wt - wb) * .55 + .006 + .004), ym, zbl + (zr - zbl) * .5), .024, mt, seg=5))
        m.add(rod((sx * (wb + (wt - wb) * .55 + .01), ym, zbl + (zr - zbl) * .5), (sx * (wt + .018), ym, zt93), .024, mt, seg=5))
    # side skirts
    for sx in (-1, 1): m.add(box('skirt', (.05, (yr - yf) * .62, .09), (sx * (w - .005), (yf + yr) / 2, s['hull'][3][2] + .075), mt, bevel=.02, segs=1))
    # ---- bumpers
    bz = s.get('bump_z', .45)
    mb = mm('bumper', s.get('bumper_c', VC['plastic'])) if not s.get('chrome_bump') else mchr
    m.add(box('bf', (W * .97, .24, .2), (0, -L / 2 + .02, bz), mb, bevel=.07, segs=3))
    m.add(box('br', (W * .97, .24, .2), (0, L / 2 - .02, bz), mb, bevel=.07, segs=3))
    # grille / lights / plate
    gz = s.get('grille_z', .66)
    m.add(box('grille', (W * .42, .05, .16), (0, -L / 2 + .015, gz), mcav, bevel=.02))
    for i in range(3): m.add(box('gs', (W * .40, .056, .02), (0, -L / 2 - .004, gz - .05 + i * .05), mchr, bevel=.006, segs=1))
    hl = GLOW('head', '#fff2c4', 2.2) if s.get('lit_head') else mm('lamp', VC['lamp'])
    for sx in (-1, 1):
        m.add(sphere('hl', .1, (sx * w * .66, -L / 2 + .07, gz + .02), hl, seg=8, scale=(1.35, .75, .85)))
        m.add(box('tl', (.30, .06, .11), (sx * w * .68, L / 2 - .03, s.get('tail_z', .78)), mm('tail', VC['tail']), bevel=.025, segs=1))
    m.add(box('plate', (.42, .02, .12), (0, L / 2 + .002, bz + .17), S('plate'), bevel=.004, segs=1))
    # mirrors + handles + door lines
    for sx in (-1, 1):
        m.add(box('mir', (.08, .15, .11), (sx * (wb + .13), y0 + .12, zbl + .12), mt, bevel=.035, segs=2))
        m.add(rod((sx * (wb + .02), y0 + .12, zbl + .06), (sx * (wb + .1), y0 + .12, zbl + .10), .012, mt, seg=4))
    zs_mid = s['hull'][len(s['hull']) // 2][3]
    for sx in (-1, 1):
        for yy in c.get('doorlines', ()):
            m.add(box('dl', (.014, .016, .55), (sx * (w + .003), yy, zs_mid - .30), mm('dline', drk(paint, .6)), bevel=0.003, segs=1))
        for yy in c.get('handles', ()):
            m.add(box('dh', (.03, .14, .03), (sx * (w + .012), yy, zs_mid - .04), mchr, bevel=.008, segs=1))
    # ---- wheels
    flat = s.get('flat', (0, 0, 0, 0)); missing = s.get('missing', ()); bare_all = s.get('bare_all', False)
    if bare_all:
        dz = R * .3
        for o in m.parts: o.location.z -= dz
    for i, (x, y) in enumerate(((1, yf), (-1, yf), (1, yr), (-1, yr))):
        if i in missing: continue
        wo, sag = wheel(f'{tag}_w{i}', R, wd, mtire, mrim, mrimd, mchr, flat=flat[i], seg=s.get('wseg', 12), bare=(bare_all or i in s.get('bare', ())))
        wo.location = (x * wx, y, (R * .7 if bare_all else R - sag)); wo.rotation_euler = (0, 0, 0 if x > 0 else PI); m.add(wo)
    # exhaust
    m.add(cyl('exh', .035, .3, (-w * .6, L / 2 + .04, .3 - (R * .3 if bare_all else 0)), mt, seg=6, rot=(PI / 2, 0, 0)))
    m.meta.update(h=round(zr + .02, 2), kind='car')
    if bare_all: zbl -= R * .3; zr -= R * .3
    ctx.update(zbl=zbl, zr=zr, wb=wb, wt=wt, y=(y0, y1, y2, y3), R=R, yf=yf, yr=yr, wx=wx)
    if 'extra' in s: s['extra'](m, ctx)
    return ctx

def car_colliders(L, W, n=3):
    r = W * .52; ys = [(-(L / 2 - r - .15) + i * ((L - 2 * r - .3) / (n - 1))) for i in range(n)]
    return [(0, y, r) for y in ys]

def crack_star(m, mat_, c, dirv, n=7, r=.32, w_=.012, seed=3):
    """radiating crack lines on a window (c = centre, dirv = normal-ish tilt about X: slope angle)"""
    rnd = random.Random(seed)
    for i in range(n):
        a = 2 * PI * i / n + rnd.random() * .4; ln = r * (.6 + rnd.random() * .6)
        m.add(box('crk', (ln, w_, w_), (c[0] + math.cos(a) * ln / 2, c[1], c[2] + math.sin(a) * ln / 2 * .6), mat_, rot=(0, -a * .6, 0), bevel=0.0))

# ============================================================================ MODELS: cars
@model('Car_Sedan_A')
def _(m):
    # classic faded-red 4-door sedan, flat rear tyre, cracked windshield, rusty sills
    s = dict(L=4.5, W=1.8, paint='#a4443a', hull=HULLS['sedan'], R=.33, wd=.23, yf=-1.40, yr=1.32, flat=(0, 0, 0, .8),
             cab=dict(y=(-.78, -.06, .86, 1.44), zb=.86, zr=1.43, wb=.80, wt=.66, doorlines=(-.62, .2, 1.05), handles=(-.35, .45)), rust=.3, dust=.3, seed=4)
    car(m, m.name, s)
    m.collider = car_colliders(4.5, 1.8); m.tags = ['vehicle']; m.meta.update(kind='car')

@model('Car_Sedan_B')
def _(m):
    s = dict(L=4.6, W=1.78, paint='#c7b48c', hull=HULLS['sedan2'], R=.32, wd=.22, yf=-1.42, yr=1.36, flat=(.9, 0, 0, 0),
             cab=dict(y=(-.70, 0.0, .90, 1.40), zb=.88, zr=1.42, wb=.80, wt=.67, doorlines=(-.60, .2, 1.05), handles=(-.35, .45)), rust=.22, dust=.4, seed=9)
    car(m, m.name, s)
    m.collider = car_colliders(4.6, 1.78); m.tags = ['vehicle']; m.meta.update(kind='car')

# ============================================================================ shared detail helpers (doors, racks, cargo)
def open_door(m, ctx, side, yf, yb, ang=1.15, z0=.40, hh=.95, hinge='front', panel=None):
    """Swung-open car door on side (+1/-1) between yf..yb (hinge at yf if hinge=='front'). Adds a dark door opening + seat on the body."""
    mm = ctx['mm']; mp = ctx['mp']; w = ctx['w']; wb = ctx['wb']; zbl = ctx['zbl']; Ld = yb - yf; mt = ctx['mt']; mg = ctx['mg']
    cav = S('cavity'); seat = mm('seat', VC['seat'])
    xo = side * (w + .004)
    m.add(box('opening_lo', (.03, Ld, .5), (side * (w + .002), (yf + yb) / 2, z0 + .3), cav, bevel=.01, segs=1))
    m.add(box('opening_hi', (.03, Ld * .94, .5), (side * (wb + .02), (yf + yb) / 2, zbl + .25), cav, rot=(0, side * .2, 0), bevel=.01, segs=1))
    m.add(box('seat_c', (.05, Ld * .70, .13), (side * (w + .016), (yf + yb) / 2 + .02, z0 + .30), seat, bevel=.02, segs=1))
    m.add(box('seat_b', (.05, .13, .50), (side * (w + .016), yb - .12, z0 + .55), seat, rot=(0.15, 0, 0), bevel=.02, segs=1))
    # the door itself (built at hinge origin, then swung)
    d = [box('d_lo', (.07, Ld, .5), (0, Ld / 2, .25), mp, bevel=.025, segs=2), box('d_win', (.045, Ld * .94, .42), (0, Ld / 2, .5 + .21), mg, bevel=.01, segs=1),
         box('d_top', (.06, Ld * .96, .05), (0, Ld / 2, .94), mp, bevel=.015, segs=1), box('d_h', (.04, .14, .03), (.045, Ld * .7, .42), S('chrome'), bevel=.008, segs=1)]
    for o in d: o.data.transform(o.matrix_basis); o.matrix_basis = Matrix.Identity(4)
    yh = yf if hinge == 'front' else yb
    sgn = 1 if hinge == 'front' else -1
    M = Matrix.Translation((xo, yh, z0)) @ Matrix.Rotation(-side * ang * sgn, 4, 'Z')
    if hinge != 'front': M = M @ Matrix.Translation((0, -Ld, 0))
    for o in d: o.data.transform(M); m.add(o)

def jerrycan(m, loc, col, rot=(0, 0, 0)):
    m.add(box('jc', (.34, .17, .42), loc, col, rot=rot, bevel=.04, segs=2))
    m.add(box('jch', (.14, .06, .06), (loc[0], loc[1], loc[2] + .24), col, rot=rot, bevel=.015, segs=1))

def sack(m, loc, col, sc=(.34, .22, .20), seed=1, rot=(0, 0, 0)):
    m.add(blob('sack', 1.0, loc, col, subdiv=2, noise=.10, seed=seed, scale=sc, smooth=True, rot=rot))

def roof_rack(m, mat_, x, y0, y1, z, legs=True, bars=4):
    for sx in (-1, 1):
        m.add(rod((sx * x, y0, z), (sx * x, y1, z), .017, mat_, seg=5))
        if legs:
            for yy in (y0, y1): m.add(rod((sx * x, yy, z - .08), (sx * x, yy, z), .014, mat_, seg=4))
    for i in range(bars): 
        yy = y0 + (y1 - y0) * i / (bars - 1)
        m.add(rod((-x, yy, z), (x, yy, z), .014, mat_, seg=5))
    m.add(rod((-x, y0, z), (x, y0, z), .017, mat_, seg=5)); m.add(rod((-x, y1, z), (x, y1, z), .017, mat_, seg=5))

def spare_tire(m, ctx, loc, axis='y', R=.36, wd=.24):
    mtire = S('tire'); mrim = S('rim'); mrimd = S('rim_d'); mchr = S('chrome')
    wo, _ = wheel(ctx['tag'] + '_spare', R, wd, mtire, mrim, mrimd, mchr)
    wo.data.transform(Matrix.Rotation(PI / 2, 4, 'Z') if axis == 'y' else Matrix.Identity(4))
    wo.location = loc; m.add(wo)

def soot_patch(m, r, loc=(0, 0, .012), sc=(1.0, 1.0)):
    m.add(blob('soot', r, loc, S('soot'), subdiv=3, noise=.07, seed=5, scale=(sc[0], sc[1], .006), smooth=True))
    m.add(blob('soot2', r * .65, (loc[0] + .4, loc[1] + .3, loc[2] + .003), mat('v_soot_l', VC['soot_l']), subdiv=3, noise=.1, seed=8, scale=(sc[0], sc[1], .006), smooth=True))

# ============================================================================ more cars
@model('Car_Sedan_C')
def _(m):
    # sun-faded taxi: yellow, roof sign, doors ajar, two flat tyres
    def extra(m, c):
        mm = c['mm']; w = c['w']
        m.add(box('sign', (.62, .22, .15), (0, (c['y'][1] + c['y'][2]) / 2, c['zr'] + .09), mm('sign', '#d8d0b0'), bevel=.04, segs=2))
        m.add(box('signb', (.64, .24, .045), (0, (c['y'][1] + c['y'][2]) / 2, c['zr'] + .03), mm('signb', '#2d2f33'), bevel=.01, segs=1))
        for sx in (-1, 1):
            for i in range(14):
                m.add(box('chk', (.014, .16, .075), (sx * (w + .003), -1.5 + i * .27, .60 + (.075 if i % 2 else 0)), mm('chk', '#2c2d30'), bevel=.0, segs=1))
        open_door(m, c, 1, -.62, .12, ang=.95)
    s = dict(L=4.55, W=1.8, paint='#c9a63a', hull=HULLS['sedan'], R=.34, wd=.24, yf=-1.40, yr=1.34, flat=(1, 0, 0, .7), dust=.4, rust=.22, seed=14, broken=.7,
             cab=dict(y=(-.80, -.08, .86, 1.46), zb=.86, zr=1.43, wb=.80, wt=.66, doorlines=(-.62, .12, 1.05), handles=(-.35, .45)), extra=extra, lit_head=False)
    car(m, m.name, s); m.collider = car_colliders(4.55, 1.8); m.tags = ['vehicle']; m.meta.update(kind='car')

@model('Car_Hatch')
def _(m):
    def extra(m, c):
        mm = c['mm']; w = c['w']
        roof_rack(m, mm('rack', VC['steel_d']), .56, -.2, .8, c['zr'] + .045, legs=True, bars=3)
        sack(m, (0, .35, c['zr'] + .18), mm('bag', '#8a7a5a'), sc=(.45, .5, .2), seed=3)
        m.add(box('lug', (.5, .4, .22), (0, -.1, c['zr'] + .17), mm('lug', '#5b6b5e'), bevel=.05, segs=2))
        spare = None
    s = dict(L=3.85, W=1.7, paint='#4b7c7a', hull=HULLS['hatch'], R=.31, wd=.21, yf=-1.18, yr=1.12, flat=(0, 0, .9, 1), dust=.35, rust=.28, seed=21, broken=.6,
             cab=dict(y=(-.66, -.02, .98, 1.40), zb=.86, zr=1.40, wb=.77, wt=.66, sqr=.22, soft_r=.1, doorlines=(-.55, .15), handles=(-.30, .40)), extra=extra, bump_z=.42, grille_z=.62, tail_z=.74)
    car(m, m.name, s); m.collider = car_colliders(3.85, 1.7); m.tags = ['vehicle']; m.meta.update(kind='car')

def cab_x(c, f):
    """x of the cabin side surface at height fraction f (0 belt .. 1 roof) for window box placement; returns (x, slope_angle)"""
    wb, wt = c['wb'], c['wt']; xm = wb + (wt - wb) * .55
    if f <= .5: x = wb + (xm - wb) * f / .5
    else: x = xm + (wt + .012 - xm) * (f - .5) / .43
    return x, math.atan2(wb - wt, 1.0) * .9

def side_window(m, c, mat_, y0, y1, f0=.10, f1=.88, sides=(-1, 1)):
    zbl, zr = c['zbl'], c['zr']; H = zr - zbl
    for sx in sides:
        x, tilt = cab_x(c, (f0 + f1) / 2)
        m.add(box('sw', (.03, y1 - y0, (f1 - f0) * H), (sx * (x + .012), (y0 + y1) / 2, zbl + H * (f0 + f1) / 2), mat_, rot=(0, sx * tilt * .5, 0), bevel=.01, segs=1))

@model('SUV_A_PLACEHOLDER_REMOVE')
def _(m): pass
BUILDERS.pop()

@model('SUV_A')
def _(m):
    # Land-Cruiser style: dust-white, roof rack + cargo, bull bar, spare on the back
    def extra(m, c):
        mm = c['mm']; mrk = mm('rack', VC['steel_d']); zr = c['zr']
        roof_rack(m, mrk, .62, -.35, 1.75, zr + .07, bars=6)
        sack(m, (0, .5, zr + .27), mm('bag', '#8a7a5a'), sc=(.5, .62, .26), seed=2)
        m.add(box('trunk', (.62, .55, .3), (0, 1.35, zr + .24), mm('lug', '#4b5a4f'), bevel=.05, segs=2))
        jerrycan(m, (.40, -.15, zr + .22), mm('jc', '#7a7a3c')); jerrycan(m, (-.42, -.15, zr + .22), mm('jc2', '#9b4a30'), rot=(0, 0, .2))
        for sx in (-1, 1):   # bull bar
            m.add(rod((sx * .55, -c['L'] / 2 - .1, .5), (sx * .55, -c['L'] / 2 - .1, .95), .035, S('chrome')))
        m.add(rod((-.55, -c['L'] / 2 - .1, .92), (.55, -c['L'] / 2 - .1, .92), .035, S('chrome')))
        m.add(rod((-.55, -c['L'] / 2 - .1, .6), (.55, -c['L'] / 2 - .1, .6), .03, S('chrome')))
        spare_tire(m, c, (0, c['L'] / 2 + .17, 1.02), 'y', R=.4, wd=.26)
        m.add(rod((c['wb'] * .98, -.9, c['zbl'] + .1), (c['wb'] * .98, -.55, c['zr'] - .1), .025, mm('snork', VC['steel_d'])))   # snorkel
    s = dict(L=4.9, W=1.95, paint='#d6d1c2', hull=HULLS['suv'], R=.41, wd=.28, yf=-1.55, yr=1.4, flat=(0, 0, 0, .6), dust=.5, rust=.26, seed=31, wsink=.05, wseg=16,
             cab=dict(y=(-.92, -.42, 1.72, 2.22), zb=.98, zr=1.88, wb=.86, wt=.76, sqf=.1, sqr=.15, soft=.10, soft_r=.08, doorlines=(-.45, .5, 1.3), handles=(-.2, .75), b_off=-.1),
             bump_z=.5, grille_z=.78, tail_z=.9, chrome_bump=False, extra=extra, broken=.78)
    car(m, m.name, s); m.collider = car_colliders(4.9, 1.95); m.tags = ['vehicle']; m.meta.update(kind='car')

@model('SUV_B')
def _(m):
    # ranger-style boxy 4x4: olive body, cream roof, bull bar, jerrycans, all windows broken, two tyres flat
    def extra(m, c):
        mm = c['mm']; zr = c['zr']
        roof_rack(m, mm('rack', VC['steel_d']), .6, -.1, 1.45, zr + .07, bars=5)
        m.add(box('ladder', (.4, 1.2, .05), (0, .6, zr + .12), mm('lad', VC['steel']), bevel=.01, segs=1))
        for i, yy in enumerate((-.1, .2, .6, 1.0, 1.4)): m.add(box('bundle', (.6, .12, .12), (0, yy, zr + .17), mm('bun', '#6f5b3c'), bevel=.03, segs=2))
        for sx in (-1, 1):
            m.add(rod((sx * .6, -c['L'] / 2 - .1, .5), (sx * .6, -c['L'] / 2 - .12, .98), .04, mm('bb', VC['iron'])))
        m.add(rod((-.6, -c['L'] / 2 - .12, .96), (.6, -c['L'] / 2 - .12, .96), .04, mm('bb', VC['iron'])))
        m.add(rod((-.6, -c['L'] / 2 - .1, .62), (.6, -c['L'] / 2 - .1, .62), .035, mm('bb', VC['iron'])))
        for sx in (-1, 1): m.add(cyl('hd', .13, .06, (sx * .62, -c['L'] / 2 - .08, 1.0), mm('lamp', VC['lamp']), seg=10, rot=(PI / 2, 0, 0)))
        jerrycan(m, (c['w'] + .12, 1.0, 1.0), mm('jc', '#5f6e3a'), rot=(0, 0, 0))
        spare_tire(m, c, (0, c['L'] / 2 + .17, 1.0), 'y', R=.38, wd=.25)
        open_door(m, c, -1, -.45, .35, ang=1.0)
    s = dict(L=4.4, W=1.86, paint='#556b45', cab_paint='#c9bf9c', hull=HULLS['suv'], R=.40, wd=.27, yf=-1.38, yr=1.24, flat=(0, 1, 0, .5), dust=.5, rust=.34, seed=41, wsink=.05, wseg=16, broken=.45,
             cab=dict(y=(-.8, -.38, 1.55, 2.0), zb=.98, zr=1.85, wb=.83, wt=.78, sqf=.12, sqr=.14, soft=.08, soft_r=.07, doorlines=(-.35, .5, 1.2), handles=(-.1, .7), b_off=-.1),
             bump_z=.5, grille_z=.78, tail_z=.9, extra=extra)
    car(m, m.name, s); m.collider = car_colliders(4.4, 1.86); m.tags = ['vehicle']; m.meta.update(kind='car')

@model('Van_A')
def _(m):
    # Hiace-like panel van: cream + faded blue stripe, sliding door open, ladder on the roof
    def extra(m, c):
        mm = c['mm']; w = c['w']; zr = c['zr']; zbl = c['zbl']
        for sx in (-1, 1):
            m.add(box('stripe', (.016, 3.9, .20), (sx * (w + .004), .35, 1.02), mm('stripe', '#46688a'), bevel=0, segs=1))
        side_window(m, c, c['mg'], .55, 1.15, .22, .82, sides=(-1,))
        roof_rack(m, mm('rack', VC['steel_d']), .70, -.3, 2.0, zr + .06, bars=5)
        m.add(box('ladder', (.5, 2.2, .04), (0, .85, zr + .09), mm('lad', VC['steel']), bevel=.01, segs=1))
        # open sliding door on +x side: slab displaced outwards and backwards
        m.add(box('opening', (.03, 1.1, 1.0), (w + .003, .85, 1.4), S('cavity'), bevel=.01, segs=1))
        m.add(box('slide', (.06, 1.1, 1.0), (w + .38, 1.55, 1.42), mm('paint', c['mp'].name and '#d8d2bd'), bevel=.03, segs=2))
        m.add(box('slidew', (.05, .7, .42), (w + .38, 1.55, 1.7), c['mg'], bevel=.01, segs=1))
        m.add(box('seat', (.05, .8, .14), (w + .015, .85, .72), mm('seat', VC['seat']), bevel=.02, segs=1))
        m.add(box('seatb', (.05, .14, .5), (w + .015, 1.2, .98), mm('seat', VC['seat']), bevel=.02, segs=1))
    s = dict(L=5.1, W=1.95, paint='#d8d2bd', hull=HULLS['van'], R=.35, wd=.24, yf=-1.55, yr=1.45, flat=(0, .8, 0, 0), dust=.5, rust=.25, seed=51, wseg=14,
             cab=dict(y=(-1.5, -.98, 2.2, 2.46), zb=.96, zr=2.05, wb=.88, wt=.82, sqf=.18, sqr=.1, soft=.08, soft_r=.05, side_glass=(1, 2), doorlines=(-.95, -.2), handles=(-.55,), b_off=-.5),
             bump_z=.5, grille_z=.74, tail_z=.9, extra=extra, broken=.7)
    car(m, m.name, s); m.collider = car_colliders(5.1, 1.95); m.tags = ['vehicle']; m.meta.update(kind='car')

def bed_walls(m, mm, mp, L, w, y0, y1, zf=.90, hh=.52, open_gate=False, rail_c=None):
    mrail = rail_c or mm('rail', drk(mp.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value and '#8a8a8a', .0))
    for sx in (-1, 1):
        m.add(box('bw', (.07, y1 - y0, hh), (sx * (w - .04), (y0 + y1) / 2, zf + hh / 2), mp, bevel=.025, segs=2))
        m.add(rod((sx * (w - .045), y0, zf + hh + .012), (sx * (w - .045), y1, zf + hh + .012), .042, mm('railtop', '#8e9296'), seg=6))
    m.add(box('hb', (w * 2 - .12, .07, hh), (0, y0 + .035, zf + hh / 2), mp, bevel=.025, segs=2))
    if open_gate:
        m.add(box('gate', (w * 2 - .16, .5, .07), (0, y1 + .27, zf - .02), mp, bevel=.025, segs=2))
        for sx in (-1, 1): m.add(rod((sx * (w - .1), y1 - .02, zf + .05), (sx * (w - .1), y1 + .16, zf - .02), .015, mm('chain', VC['steel_d']), seg=4))
    else:
        m.add(box('tg', (w * 2 - .12, .07, hh), (0, y1 - .035, zf + hh / 2), mp, bevel=.025, segs=2))
    for i in range(6): m.add(box('rib', (.07, y1 - y0 - .1, .015), (-.65 + i * .26, (y0 + y1) / 2, zf + .006), mm('ribc', VC['rim_d']), bevel=.004, segs=1))

@model('Pickup_A')
def _(m):
    def extra(m, c):
        mm = c['mm']; mp = c['mp']; w = c['w']; L = c['L']
        bed_walls(m, mm, mp, L, w, .78, L / 2 - .02, open_gate=True)
        for sx in (-1, 1): m.add(box('hump', (.40, 1.0, .24), (sx * (w - .36), c['yr'], 1.01), mp, bevel=.08, segs=3))
        for sx in (-1, 1):   # roll bar
            m.add(rod((sx * .74, .98, .92), (sx * .74, .98, 1.62), .03, S('chrome'))); m.add(rod((sx * .74, 1.0, 1.62), (sx * .74, .55, 1.82), .03, S('chrome')))
        m.add(rod((-.74, 1.0, 1.62), (.74, 1.0, 1.62), .03, S('chrome')))
        spare_tire(m, c, (0, 1.9, 1.12), 'y', R=.38, wd=.25)
        open_door(m, c, -1, -.62, .12, ang=1.05, z0=.42)
        for sx in (-1, 1): m.add(rod((sx * .55, -L / 2 - .08, .55), (sx * .55, -L / 2 - .08, .95), .03, S('chrome')))
        m.add(rod((-.55, -L / 2 - .08, .93), (.55, -L / 2 - .08, .93), .03, S('chrome')))
    s = dict(L=5.3, W=1.86, paint='#4c6b8a', hull=HULLS['pickup'], R=.42, wd=.28, yf=-1.6, yr=1.62, flat=(0, 0, 0, 1), dust=.45, rust=.34, seed=61, wsink=.05, wseg=16,
             cab=dict(y=(-1.08, -.58, .3, .62), zb=.97, zr=1.80, wb=.82, wt=.72, sqf=.1, sqr=.30, soft=.10, soft_r=.08, doorlines=(-.62, .12, .62), handles=(-.35, .35), b_off=-.1),
             bump_z=.52, grille_z=.80, tail_z=.98, extra=extra, broken=.8)
    car(m, m.name, s); m.collider = car_colliders(5.3, 1.86); m.tags = ['vehicle']; m.meta.update(kind='car')

@model('Pickup_B')
def _(m):
    def extra(m, c):
        mm = c['mm']; mp = c['mp']; w = c['w']; L = c['L']
        bed_walls(m, mm, mp, L, w, .33, L / 2 - .02)
        for sx in (-1, 1): m.add(box('hump', (.40, 1.0, .24), (sx * (w - .36), c['yr'], 1.01), mp, bevel=.08, segs=3))
        # cargo: sacks, planks, barrel, tarp roll
        sk = [mm('sk1', '#b5a47a'), mm('sk2', '#a89868'), mm('sk3', '#c2b58c')]
        for i in range(8):
            r, k = divmod(i, 4); sack(m, (-.52 + k * .35 + (r % 2) * .1, 2.1 - r * .45, 1.1 + .0), sk[i % 3], sc=(.19, .26, .17), seed=i + 3, rot=(0, 0, (i - 3) * .06))
        for i in range(5): sack(m, (-.38 + (i % 3) * .38, 1.65 - (i // 3) * .42, 1.34), sk[(i + 1) % 3], sc=(.19, .26, .17), seed=i + 13, rot=(0, 0, .3))
        for i in range(4):
            for j in range(2):
                m.add(box('pl', (.82, .85, .05), (0, 0.85, 1.0 + (i + j * 4) * .0), mm('plk', '#b79463' if (i + j) % 2 else '#9d7a4c'), bevel=.01, segs=1)) if False else None
        for j in range(5):
            m.add(box('pl', (1.5, .2, .06), (0, .9 + (j % 2) * .02, 1.0 + j * .07 * 0 + (j // 2) * .065), mm('plk', '#b79463' if j % 2 else '#9d7a4c'), bevel=.01, segs=1)) if False else None
        for j in range(6):
            m.add(box('plank', (.14, 1.1, .045), (-.6 + j * .22, .95, 1.0 + (j % 2) * .045), mm('plk', '#b79463' if j % 2 else '#9d7a4c'), rot=(0, 0, (j - 2.5) * .01), bevel=.008, segs=1))
        for j in range(5): m.add(box('plank', (.14, 1.1, .045), (-.5 + j * .22, .95, 1.09 + (j % 2) * .045), mm('plk', '#a8885a' if j % 2 else '#c0a070'), bevel=.008, segs=1))
        m.add(cyl('barrel', .27, .8, (.45, .55, 1.3), mm('barrel', '#4a6a8a'), seg=12, bevel=.0)); m.add(cyl('bb', .275, .06, (.45, .55, 1.24), mm('bband', VC['rim_d']), seg=12)); m.add(cyl('bb', .275, .06, (.45, .55, 1.5), mm('bband', VC['rim_d']), seg=12))
        jerrycan(m, (-.55, .5, 1.2), mm('jc', '#a63a32'), rot=(0, 0, .3))
        for yy in (.75, 1.1, 1.7, 2.15):   # tie-down straps over the load
            m.add(box('strap', (1.5, .035, .03), (0, yy, 1.43 if yy > 1.5 else 1.27), mm('strap', '#c9a23a'), bevel=.004, segs=1))
        # cab roof light bar + side mirror big
        m.add(rod((.84, .35, .95), (.84, .35, 1.58), .03, S('chrome')))
    s = dict(L=5.3, W=1.84, paint='#9a5a35', trim='#3d3f42', hull=HULLS['pickup_sc'], R=.41, wd=.27, yf=-1.62, yr=1.62, flat=(0, 0, 0, 0), dust=.45, rust=.4, seed=71, wsink=.05, wseg=16,
             cab=dict(y=(-1.08, -.62, -.12, .12), zb=.97, zr=1.72, wb=.82, wt=.74, sqf=.1, sqr=.35, soft=.10, soft_r=.05, doorlines=(-.62, .0), handles=(-.30,), b_off=0),
             bump_z=.52, grille_z=.80, tail_z=.98, extra=extra, broken=.85, chrome_bump=True)
    car(m, m.name, s); m.collider = car_colliders(5.3, 1.84); m.tags = ['vehicle', 'loot']; m.meta.update(kind='car')

@model('Ambulance')
def _(m):
    def extra(m, c):
        mm = c['mm']; w = c['w']; L = c['L']; zr = c['zr']
        for sx in (-1, 1):
            m.add(box('str', (.016, 4.0, .16), (sx * (w + .004), .4, 1.25), mm('stripe', '#9a3a34'), bevel=0, segs=1))
            m.add(box('str2', (.016, 4.0, .05), (sx * (w + .004), .4, 1.0), mm('stripe2', '#46688a'), bevel=0, segs=1))
        m.add(box('lbar', (1.0, .3, .09), (0, -.3, zr + .06), mm('lbar', '#4a4d52'), bevel=.03, segs=2))
        m.add(sphere('l1', .13, (-.32, -.3, zr + .13), mm('lred', '#8a3a34'), seg=8, scale=(1.4, 1, .8))); m.add(sphere('l2', .13, (.32, -.3, zr + .13), mm('lblue', '#3d5f8f'), seg=8, scale=(1.4, 1, .8)))
        side_window(m, c, mm('frost', '#9aa8aa'), .2, .85, .35, .78); side_window(m, c, mm('frost', '#9aa8aa'), 1.1, 1.6, .35, .78)
        # open rear doors + interior + stretcher
        m.add(box('rear_open', (1.5, .03, 1.45), (0, L / 2 + .004, 1.45), S('cavity'), bevel=.01, segs=1))
        for sx in (-1, 1):
            d = [box('rd', (.05, .88, 1.5), (0, .44, .75), c['mp'], bevel=.025, segs=2), box('rdw', (.04, .5, .5), (0, .44, 1.0), mm('frost', '#9aa8aa'), bevel=.01, segs=1)]
            for o in d: o.data.transform(o.matrix_basis); o.matrix_basis = Matrix.Identity(4)
            M = Matrix.Translation((sx * (w - .03), L / 2 - .01, .62)) @ Matrix.Rotation(sx * 2.0 + (0 if sx > 0 else 0), 4, 'Z')
            for o in d: o.data.transform(M); m.add(o)
        m.add(box('stretch', (.6, 1.3, .08), (-.15, L / 2 + .4, .95), mm('pad', '#cfd2d2'), rot=(0, 0, .15), bevel=.03, segs=2))
        for sx in (-1, 1): m.add(rod((-.15 + sx * .22, L / 2 + .1, .95), (-.15 + sx * .22, L / 2 + .9, .95), .025, mm('rail2', VC['steel']), seg=5))
        for sx in (-1, 1):
            for yy in (.12, .7): m.add(rod((-.15 + sx * .22, L / 2 + yy, .92), (-.15 + sx * .22, L / 2 + yy, .35), .02, mm('rail2', VC['steel']), seg=5))
        m.add(box('strap', (.62, .05, .02), (-.15, L / 2 + .4, 1.0), mm('strapr', '#a03a34'), bevel=0.0, segs=1))
    s = dict(L=5.2, W=1.96, paint='#dad8cd', hull=HULLS['van'], R=.35, wd=.24, yf=-1.55, yr=1.45, flat=(0, 0, .7, 0), dust=.45, rust=.2, seed=81, wseg=14,
             cab=dict(y=(-1.5, -.98, 2.22, 2.5), zb=.96, zr=2.25, wb=.89, wt=.85, sqf=.18, sqr=.1, soft=.08, soft_r=.05, side_glass=(1,), doorlines=(-.95, -.2), handles=(-.55,), b_off=-.5),
             bump_z=.5, grille_z=.74, tail_z=.9, extra=extra)
    car(m, m.name, s); m.collider = car_colliders(5.2, 1.96); m.tags = ['vehicle', 'loot']; m.meta.update(kind='medical')

def wm(ob, paint, rust=.3, dust=.3, dirt=.4, seed=1, sill=.5, sc=1.0):
    return wmark(ob, rust, dust, dirt, seed, rust_c=mix(paint, VC['rust'], .8), rust2_c=mix(paint, VC['rust_d'], .8), dust_c=mix(paint, VC['dust'], .5), sill=sill, sc=sc)

@model('Army_Jeep')
def _(m):
    mm = Mats(m.name); paint = '#5e6b3c'; mp = mm('paint', paint); mt = mm('trim', '#3b4130'); mst = mm('steel', VC['steel_d']); cav = S('cavity')
    can = mm('canvas', '#8a8456'); seat = mm('seat', '#4c4a38')
    parts = []
    parts.append(box('tub', (1.62, 2.1, .58), (0, .55, .74), mp, bevel=.09, segs=3))
    parts.append(box('hood', (1.1, 1.4, .46), (0, -1.15, .92), mp, bevel=.1, segs=3))
    for sx in (-1, 1):
        parts.append(box('fender', (.56, 1.2, .14), (sx * .80, -1.18, 1.0), mp, bevel=.06, segs=3))
        parts.append(box('fflare', (.56, .14, .3), (sx * .80, -1.8, .88), mp, bevel=.06, segs=3))
        parts.append(box('rfender', (.4, 1.0, .12), (sx * .94, 1.0, 1.0), mp, bevel=.05, segs=2))
    for o in parts: wm(o, paint, .24, .30, .5, seed=7 + len(m.parts)); m.add(o)
    m.add(box('chassis', (1.5, 3.4, .12), (0, 0.0, .44), mt, bevel=.03, segs=1))
    m.add(box('grille', (1.0, .09, .44), (0, -1.88, .88), mt, bevel=.03, segs=1))
    for i in range(7): m.add(box('slot', (.045, .02, .3), (-.42 + i * .14, -1.935, .88), cav, bevel=0, segs=1))
    for sx in (-1, 1):
        m.add(cyl('hl', .105, .09, (sx * .78, -1.88, 1.02), mm('lamp', VC['lamp']), seg=10, rot=(PI / 2, 0, 0)))
        m.add(cyl('hlr', .125, .05, (sx * .78, -1.86, 1.02), mst, seg=10, rot=(PI / 2, 0, 0)))
    m.add(box('bumpf', (1.8, .14, .14), (0, -1.98, .55), mst, bevel=.05, segs=2)); m.add(box('bumpr', (1.7, .14, .14), (0, 1.66, .55), mst, bevel=.05, segs=2))
    m.add(box('platef', (.4, .02, .13), (0, -2.06, .55), S('plate'), bevel=.0, segs=1))
    # windscreen frame
    for sx in (-1, 1): m.add(rod((sx * .64, -.38, 1.03), (sx * .6, -.48, 1.52), .028, mst))
    m.add(rod((-.64, -.48, 1.52), (.64, -.48, 1.52), .028, mst)); m.add(rod((-.64, -.38, 1.04), (.64, -.38, 1.04), .028, mst))
    m.add(box('glass', (1.18, .025, .44), (0, -.43, 1.28), mm('glass', VC['glass']), rot=(-.2, 0, 0), bevel=.005, segs=1))
    # seats + wheel
    for sx in (-1, 1):
        m.add(box('seat', (.5, .5, .14), (sx * .4, .18, 1.1), seat, bevel=.04, segs=2)); m.add(box('seatb', (.5, .12, .52), (sx * .4, .48, 1.34), seat, rot=(.12, 0, 0), bevel=.04, segs=2))
    m.add(box('bench', (1.4, .5, .14), (0, 1.15, 1.1), seat, bevel=.04, segs=2)); m.add(box('benchb', (1.4, .12, .45), (0, 1.43, 1.32), seat, rot=(.12, 0, 0), bevel=.04, segs=2))
    m.add(tube('sw', arc_pts(0, 0, .19, 0, 2 * PI, 14, 'xz', -.4, -.05) , [.02] * 15, mst, seg=5)) if False else None
    ring = [(-.4 + .19 * math.cos(a), -.08 + .06 * math.sin(a) * 0, 1.55 + .19 * math.sin(a) * .35) for a in [i * 2 * PI / 14 for i in range(15)]]
    ring = [(-.4 + .19 * math.cos(a), -.12, 1.30 + .19 * math.sin(a)) for a in [i * 2 * PI / 14 for i in range(15)]]
    m.add(tube('sw', ring, [.022] * 15, mst, seg=5)); m.add(rod((-.4, -.12, 1.3), (-.4, -.0, 1.05), .03, mst))
    m.add(cyl('roll', .17, 1.5, (0, 1.2, 1.2), can, seg=8, rot=(0, PI / 2, 0)))     # canvas roll behind seats
    jerrycan(m, (.9, 1.55, 1.18), mm('jc', '#6b7040'), rot=(0, 0, 0)); jerrycan(m, (-.9, 1.5, 1.18), mm('jc2', '#58603a'))
    spare_tire(m, dict(tag=m.name), (0, 1.86, .98), 'y', R=.36, wd=.24)
    m.add(rod((.64, 1.65, 1.0), (.64, 1.65, 1.45), .02, mst)); m.add(rod((.64, 1.65, 1.45), (.45, 1.6, 1.75), .006, mst, seg=3))   # radio antenna
    # wheels (tread lugs)
    for (x, y, fl) in ((1, -1.15, 0), (-1, -1.15, 0), (1, 1.0, .7), (-1, 1.0, 0)):
        wo, sag = wheel(f'{m.name}_w', .37, .27, S('tire'), mm('rim', '#586138'), S('rim_d'), S('chrome'), flat=fl, tread=14, seg=14)
        wo.location = (x * .92, y, .37 - sag); wo.rotation_euler = (0, 0, 0 if x > 0 else PI); m.add(wo)
    m.collider = [(0, -1.1, .95), (0, .1, .95), (0, 1.2, .95)]; m.tags = ['vehicle', 'loot']; m.meta.update(kind='military', h=1.75)

@model('Car_Wreck_Burnt')
def _(m):
    def extra(m, c):
        mm = c['mm']; soot_patch(m, 1.5, (-.1, 0, .012), sc=(.75, 1.45))
        # collapsed roof beams + burnt seats poking out through the empty windows
        m.add(box('ash', (1.1, 1.5, .12), (0, .1, .95), mm('ash', '#26231f'), bevel=.04, segs=1))
        for i in range(4): m.add(rod((-.5 + i * .33, -.2, 1.0), (-.5 + i * .33, .8, 1.04), .02, mm('spring', VC['rust_d']), seg=4))
    s = dict(L=4.6, W=1.78, paint='#3a342f', glass=VC['cavity'], rim='#7a4a2e', hull=HULLS['sedan2'], R=.33, wd=.22, yf=-1.42, yr=1.36, bare_all=True, rust=.28, dust=.10, dirt=.6, seed=91,
             cab=dict(y=(-.70, 0.0, .90, 1.40), zb=.88, zr=1.34, wb=.80, wt=.69, doorlines=(-.60, .2, 1.05), handles=(-.35, .45)), extra=extra)
    car(m, m.name, s); m.collider = car_colliders(4.6, 1.78); m.tags = ['vehicle', 'ruin']; m.meta.update(kind='car_burnt')

@model('Car_Wreck_Flipped')
def _(m):
    s = dict(L=4.5, W=1.8, paint='#5d6f86', hull=HULLS['sedan'], R=.33, wd=.23, yf=-1.40, yr=1.32, flat=(1, 0, 0, 0), missing=(3,), rust=.4, dust=.35, seed=101, broken=.35,
             cab=dict(y=(-.78, -.06, .86, 1.44), zb=.86, zr=1.43, wb=.80, wt=.66, doorlines=(-.62, .2, 1.05), handles=(-.35, .45)))
    car(m, m.name, s)
    xform_all(m.meshes(), Matrix.Rotation(PI - .32, 4, 'Y'))
    drop_to_ground(m, sink=.0)
    # the missing wheel lies on the ground next to it
    wo, _ = wheel(m.name + '_lost', .33, .23, S('tire'), S('rim'), S('rim_d'), S('chrome'), seg=14)
    wo.data.transform(Matrix.Rotation(PI / 2, 4, 'Y') @ Matrix.Rotation(PI / 2, 4, 'Y')) if False else None
    wo.rotation_euler = (0, PI / 2 - .15, 0); wo.location = (2.35, -.9, .17); m.add(wo)
    soot_patch(m, 1.2, (-.3, 0, .012), sc=(1.0, 1.2))
    m.collider = [(0, -1.3, 1.0), (0, 0, 1.05), (0, 1.3, 1.0)]; m.tags = ['vehicle', 'ruin']; m.meta.update(kind='car', h=1.45)

# ============================================================================ buses & trucks: shared helpers
def wheel_at(m, tag, x, y, R, wd, rim_c, flat=0.0, tread=0, seg=16, lugs=8, rimr=.6, bare=False, z=None):
    wo, sag = wheel(f'{tag}_w', R, wd, S('tire'), mat(f'{tag}_rim', rim_c), S('rim_d'), S('chrome'), flat=flat, seg=seg, lugs=lugs, tread=tread, rim_r=rimr, bare=bare)
    wo.location = (x, y, (R - sag) if z is None else z); wo.rotation_euler = (0, 0, 0 if x > 0 else PI); m.add(wo); return wo

def arch_cut(ob, wheels, extra=.09, depth=.62, seg=18):
    if not wheels: return ob
    cut = [cyl('cut', r + extra, depth, (x, y, r + .01), S('cavity'), seg=seg, rot=(0, PI / 2, 0)) for (x, y, r) in wheels]
    cutter = merge(cut, 'cutter'); bake_xf(cutter)
    md = ob.modifiers.new('arch', 'BOOLEAN'); md.object = cutter; md.operation = 'DIFFERENCE'; md.solver = 'EXACT'; md.material_mode = 'TRANSFER'
    finalize(ob); bpy.data.objects.remove(cutter); return ob

def body_hull(m, mm, tag, L, W, st, paint, wheels, seed=1, rust=.3, dust=.3, dirt=.5, sub=True, maxdt=.85, extra=.09, depth=.62, facemat=None, extra_mats=(), loc=(0, 0, 0)):
    w = W / 2; st = densify(st, maxdt / L)
    rings = [full_ring(hull_half(w * ws, zb, zs, zt), -L / 2 + t * L) for (t, ws, zb, zs, zt) in st]
    mp = mm('paint', paint); hull = loft(tag + '_hull', rings, mp, facemat=facemat, extra_mats=extra_mats, loc=loc)
    if sub: subsurf(hull, 1); finalize(hull)
    arch_cut(hull, wheels, extra, depth)
    iu = add_mat(hull, mm('under', '#3b342d'))
    for p_ in hull.data.polygons:
        if p_.normal.z < -.55 and p_.material_index == 0: p_.material_index = iu
    sm(hull, 55)
    wmark(hull, rust, dust, dirt, seed, rust_c=mix(paint, VC['rust'], .8), rust2_c=mix(paint, VC['rust_d'], .8), dust_c=mix(paint, VC['dust'], .55), sill=.7)
    m.add(hull); return hull

def glass_row(m, mm, mat_g, mat_broken, xs, ys, z0, z1, wlen, seed=1, p_broken=.25, thick=.035, bevel=.02):
    rnd = random.Random(seed); zc = (z0 + z1) / 2
    for sx in xs:
        for y in ys[sx] if isinstance(ys, dict) else ys:
            g = mat_broken if rnd.random() < p_broken else mat_g
            m.add(box('win', (thick, wlen, z1 - z0), (sx, y, zc), g, bevel=bevel, segs=1))

def front_lights(m, mm, y, zs, xs, size=(.24, .05, .2), mat_=None):
    for x in xs: m.add(box('hl', size, (x, y, zs), mat_ or mm('lamp', VC['lamp']), bevel=.03, segs=2))

# ============================================================================ buses
@model('Bus_A')
def _(m):
    mm = Mats(m.name); L, W = 10.4, 2.5; w = W / 2; R, wd = .52, .34
    wheels = [(x * (w - wd / 2 - .06), y, R) for y in (-3.45, 3.0) for x in (1, -1)]
    st = [(0.000, .86, .78, 2.55, 2.66), (0.006, .95, .56, 2.78, 2.96), (0.016, 1.0, .46, 2.92, 3.14), (0.5, 1.0, .46, 2.95, 3.17), (0.984, 1.0, .46, 2.92, 3.14),
          (0.994, .96, .5, 2.85, 3.05), (1.0, .9, .7, 2.6, 2.8)]
    paint = '#d6d3c4'; mg = mm('glass', VC['glass']); cav = S('cavity'); mt = mm('trim', '#34383b')
    body_hull(m, mm, m.name, L, W, st, paint, wheels, seed=3, rust=.3, dust=.4, dirt=.5)
    # windows (both sides) + doors on +x side
    ys = [-2.45 + i * 1.18 for i in range(8)]
    ysp = [y for y in ys if abs(y - 1.4) > 1.0]
    glass_row(m, mm, mg, cav, [w + .008], ysp, 1.78, 2.72, 1.04, seed=2, p_broken=.35)
    glass_row(m, mm, mg, cav, [-(w + .008)], ys, 1.78, 2.72, 1.04, seed=5, p_broken=.3)
    m.add(box('door_open', (.04, .95, 2.05), (w + .004, -4.4, 1.62), cav, bevel=.01, segs=1))
    d = [box('dl', (.045, .45, 1.95), (0, .22, .97), mg, bevel=.015, segs=1)]
    for o in d: o.data.transform(o.matrix_basis); o.matrix_basis = Matrix.Identity(4); o.data.transform(Matrix.Translation((w + .02, -3.95, .6)) @ Matrix.Rotation(-1.2, 4, 'Z')); m.add(o)
    m.add(box('dl2', (.045, .45, 1.95), (w + .02, -4.62, 1.57), mg, bevel=.015, segs=1))
    for k in (-.23, .23): m.add(box('md', (.045, .44, 1.95), (w + .012, 1.4 + k, 1.57), mm('doorg', '#5f7b89'), bevel=.015, segs=1))
    m.add(box('mdframe', (.03, 1.0, .06), (w + .012, 1.4, 2.58), mt, bevel=.01, segs=1))
    # windshield, destination sign, grille, lamps, bumpers
    m.add(box('ws', (2.0, .05, .98), (0, -L / 2 - .012, 1.93), mg, bevel=.03, segs=2))
    crack_star(m, mm('crack', '#d4dde0'), (-.4, -L / 2 - .045, 1.95), None, n=8, r=.45, w_=.014, seed=7)
    m.add(box('dest', (1.5, .04, .24), (0, -L / 2 - .005, 2.5), mm('dest', '#c8952f'), bevel=.02, segs=1))
    m.add(box('grille', (1.7, .05, .36), (0, -L / 2 - .01, 1.02), mt, bevel=.02, segs=1))
    front_lights(m, mm, -L / 2 - .01, .96, (-1.0, 1.0)); front_lights(m, mm, -L / 2 - .01, .96, (-.78, .78), size=(.12, .05, .12), mat_=mm('amber', VC['amber']))
    m.add(box('bf', (2.46, .3, .26), (0, -L / 2 + .03, .58), mt, bevel=.08, segs=3)); m.add(box('br', (2.46, .3, .26), (0, L / 2 - .03, .58), mt, bevel=.08, segs=3))
    for sx in (-1, 1):
        m.add(rod((sx * 1.2, -L / 2 + .3, 2.0), (sx * 1.62, -L / 2 + .15, 2.15), .02, mt, seg=4)); m.add(box('mir', (.06, .22, .45), (sx * 1.64, -L / 2 + .15, 2.1), mt, bevel=.02, segs=1))
        m.add(box('tl', (.1, .05, .55), (sx * 1.0, L / 2 + .0, 1.2), mm('tail', VC['tail']), bevel=.02, segs=1))
        m.add(box('stripe', (.02, 8.7, .30), (sx * (w + .006), .2, 1.45), mm('stripe', '#4b7a4d'), bevel=0, segs=1))
        m.add(box('stripe2', (.02, 8.7, .06), (sx * (w + .006), .2, 1.3), mm('stripe2', '#8a6a2f'), bevel=0, segs=1))
    m.add(box('engine', (1.7, .05, .62), (0, L / 2 + .0, 1.8), mt, bevel=.02, segs=1))
    for i in range(6): m.add(box('lv', (1.6, .056, .03), (0, L / 2 + .005, 1.58 + i * .09), mm('louver', '#4d5256'), bevel=0, segs=1))
    # roof AC + hatches
    m.add(box('ac', (1.7, 3.0, .38), (0, .6, 3.3), mm('ac', '#b9b8ac'), bevel=.1, segs=3))
    for yy in (-.4, 1.6): m.add(cyl('fan', .5, .06, (0, yy, 3.51), mm('fan', '#505459'), seg=14))
    for yy in (-3.2, 3.9): m.add(box('hatch', (.9, .9, .1), (0, yy, 3.2), mm('hatch', '#a3a297'), bevel=.03, segs=1))
    for yy in (-1.5, 1.0): m.add(rod((-.6, 4.6, 3.2), (.6, 4.6, 3.2), .01, mt, seg=3)) if False else None
    for (x, y, r) in wheels:
        wheel_at(m, m.name, x, y, R, wd, '#8e9399', flat=(1.0 if (x < 0 and y > 0) else 0), seg=16, lugs=8)
    m.collider = [(0, -3.8, 1.35), (0, -1.3, 1.35), (0, 1.3, 1.35), (0, 3.8, 1.35)]; m.tags = ['vehicle']; m.meta.update(kind='bus', h=3.6)

@model('Bus_School')
def _(m):
    mm = Mats(m.name); L, W = 9.4, 2.45; w = W / 2; R, wd = .5, .33
    wheels = [(x * (w - wd / 2 - .05), y, R) for y in (-3.55, 2.55) for x in (1, -1)]
    st = [(0.000, .74, .72, 1.35, 1.50), (0.007, .84, .55, 1.50, 1.68), (0.02, .90, .45, 1.60, 1.80), (0.15, .90, .45, 1.62, 1.82), (0.162, .93, .45, 1.66, 1.86),
          (0.174, 1.0, .45, 2.62, 2.80), (0.19, 1.0, .45, 2.66, 2.84), (0.5, 1.0, .45, 2.68, 2.86), (0.985, 1.0, .45, 2.64, 2.82), (0.994, .96, .5, 2.55, 2.74), (1.0, .9, .7, 2.4, 2.6)]
    paint = '#c8a132'; mg = mm('glass', VC['glass']); cav = S('cavity'); mt = mm('trim', '#2f3134'); blk = mm('blk', '#2b2c2e')
    body_hull(m, mm, m.name, L, W, st, paint, wheels, seed=11, rust=.3, dust=.38, dirt=.5)
    yw = -L / 2 + .168 * L
    m.add(box('ws', (2.0, .05, .98), (0, yw - .035, 2.25), mg, rot=(.0, 0, 0), bevel=.03, segs=2))
    for sx in (-1, 1): m.add(box('wsp', (.06, .06, 1.0), (sx * .98, yw - .04, 2.25), blk, bevel=.015, segs=1))
    ys = [-2.45 + i * 1.04 for i in range(8)]
    glass_row(m, mm, mg, cav, [w + .008], [y for y in ys if y > -1.4 or y < -2.6], 1.97, 2.6, .82, seed=4, p_broken=.35)
    glass_row(m, mm, mg, cav, [-(w + .008)], ys, 1.97, 2.6, .82, seed=9, p_broken=.3)
    for sx in (-1, 1):
        for z, hh in ((.95, .09), (1.5, .07), (2.78, .0)):
            if hh: m.add(box('rail', (.025, 8.2, hh), (sx * (w + .006), .2, z), blk, bevel=0, segs=1))
        m.add(box('band', (.022, 8.2, .22), (sx * (w + .006), .2, 1.22), blk, bevel=0, segs=1))
        m.add(box('tl', (.1, .05, .3), (sx * 1.0, L / 2 + .0, 1.2), mm('tail', VC['tail']), bevel=.02, segs=1))
    # folding door (+x), opening dark, leaves ajar
    m.add(box('door_open', (.04, .95, 1.95), (w + .004, -2.0, 1.6), cav, bevel=.01, segs=1))
    d = box('dl', (.045, .45, 1.9), (0, .22, .95), mg, bevel=.015, segs=1); d.data.transform(d.matrix_basis); d.matrix_basis = Matrix.Identity(4)
    d.data.transform(Matrix.Translation((w + .02, -2.5, .62)) @ Matrix.Rotation(-1.05, 4, 'Z')); m.add(d)
    m.add(box('dl2', (.045, .45, 1.9), (w + .02, -1.7, 1.57), mg, bevel=.015, segs=1))
    # hood details
    m.add(box('grille', (1.2, .06, .5), (0, -L / 2 + .0, 1.05), blk, bevel=.02, segs=1))
    for i in range(5): m.add(box('gs', (1.1, .065, .025), (0, -L / 2 - .005, .88 + i * .08), mm('gslat', VC['chrome']), bevel=0, segs=1))
    front_lights(m, mm, -L / 2 + .02, 1.18, (-.72, .72), size=(.22, .06, .22))
    m.add(box('bf', (2.4, .32, .26), (0, -L / 2 - .05, .56), blk, bevel=.08, segs=3)); m.add(box('br', (2.4, .32, .26), (0, L / 2 - .02, .56), blk, bevel=.08, segs=3))
    for sx in (-1, 1):
        m.add(box('fend', (.36, 1.15, .1), (sx * (w - .05), -3.55, 1.17), mm('fend', paint), bevel=.04, segs=2))
        m.add(rod((sx * 1.15, yw - .05, 2.3), (sx * 1.5, yw - .35, 2.45), .02, blk, seg=4)); m.add(box('mir', (.06, .2, .4), (sx * 1.52, yw - .38, 2.45), blk, bevel=.02, segs=1))
        for (yy, ls) in ((yw + .15, mm('amber', VC['amber'])), (L / 2 - .2, mm('lred', '#8a3a34'))):
            for dx in (.78,): m.add(cyl('rl', .1, .07, (sx * dx, yy, 2.88), ls, seg=8))
    # stop sign arm (driver side -x)
    m.add(rod((-w - .01, -1.4, 1.6), (-w - .3, -1.4, 1.6), .02, blk, seg=4))
    m.add(prism('stop_w', ngon(8, .3, PI / 8), .03, (-w - .32, -1.4, 1.6), mm('stopw', '#d8d2bc'), rot=(PI / 2, 0, PI / 2)))
    m.add(prism('stop_r', ngon(8, .26, PI / 8), .035, (-w - .335, -1.4, 1.6), mm('stopr', '#a63a32'), rot=(PI / 2, 0, PI / 2)))
    m.add(box('emerg', (1.0, .03, 1.7), (0, L / 2 + .002, 1.6), mm('emerg', drk(paint, .18)), bevel=.01, segs=1))
    m.add(box('hatch', (.7, .7, .08), (0, 1.5, 2.88), mm('hatch', '#c9c0a8'), bevel=.03, segs=1))
    for (x, y, r) in wheels:
        wheel_at(m, m.name, x, y, R, wd, '#6a6e72', flat=(.8 if (x > 0 and y < 0) else 0), seg=16, lugs=8)
    m.collider = [(0, -3.2, 1.3), (0, -.8, 1.3), (0, 1.6, 1.3), (0, 3.6, 1.3)]; m.tags = ['vehicle']; m.meta.update(kind='bus', h=2.95)

def arc_slab(name, cy, cz, r_in, r_out, a0, a1, x0, x1, material, n=10):
    rings = []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n; c, s_ = math.cos(a), math.sin(a)
        rings.append([(x0, cy + r_in * c, cz + r_in * s_), (x1, cy + r_in * c, cz + r_in * s_), (x1, cy + r_out * c, cz + r_out * s_), (x0, cy + r_out * c, cz + r_out * s_)])
    return loft(name, rings, material, smooth_deg=50)

def truck_cab(m, mm, tag, paint, y0, y1, W, wheels, seed=1, rust=.3, dust=.35, zb=.72, zroof=2.5):
    Lc = y1 - y0; w = W / 2; mg = mm('glass', VC['glass']); cav = S('cavity'); mt = mm('trim', '#303336')
    st = [(0.00, .92, zb + .08, 1.62, 1.70), (0.018, .985, zb, 1.72, 1.82), (0.19, 1.0, zb, zroof - .08, zroof), (0.90, 1.0, zb, zroof - .08, zroof), (0.985, .985, zb, zroof - .12, zroof - .04), (1.0, .96, zb + .05, zroof - .2, zroof - .12)]
    def fm(i, k): return 1 if (i == 1 and k in (5, 6, 7, 8)) else 0
    hull = body_hull(m, mm, tag + '_cab', Lc, W, st, paint, wheels, seed=seed, rust=rust, dust=dust, dirt=.5, maxdt=.9, facemat=fm, extra_mats=(mg,), loc=(0, (y0 + y1) / 2, 0), depth=.7)
    yc = (y0 + y1) / 2
    m.add(box('grille', (1.6, .05, .5), (0, y0 - .005, 1.2), mt, bevel=.02, segs=1))
    for i in range(4): m.add(box('gs', (1.5, .056, .03), (0, y0 - .012, 1.0 + i * .12), mm('gslat', VC['chrome']), bevel=0, segs=1))
    for sx in (-1, 1):
        m.add(box('hl', (.3, .05, .22), (sx * .78, y0 - .005, 1.52), mm('lamp', VC['lamp']), bevel=.03, segs=2))
        m.add(box('win', (.03, Lc * .5, .8), (sx * (w + .003), y0 + Lc * .38, 1.95), mg, bevel=.03, segs=1))
        m.add(box('dline', (.014, .016, 1.2), (sx * (w + .004), y0 + Lc * .66, 1.5), mm('dline', drk(paint, .55)), bevel=0, segs=1))
        m.add(box('dh', (.03, .15, .03), (sx * (w + .012), y0 + Lc * .6, 1.55), S('chrome'), bevel=.008, segs=1))
        m.add(rod((sx * (w - .05), y0 + .35, 2.0), (sx * (w + .38), y0 + .25, 2.05), .022, mt, seg=4)); m.add(box('mir', (.07, .22, .5), (sx * (w + .4), y0 + .25, 2.05), mt, bevel=.025, segs=1))
    m.add(box('bump', (W * .98, .3, .26), (0, y0 - .05, .62), mt, bevel=.08, segs=3))
    m.add(box('visor', (W * .9, .3, .06), (0, y0 + .15, zroof + .02), mm('visor', drk(paint, .3)), bevel=.02, segs=1))
    return hull

def chassis(m, mm, y0, y1, z=.82, w=.46, mat_=None):
    mt = mat_ or mm('chas', '#2f3133')
    for sx in (-1, 1): m.add(box('rail', (.14, y1 - y0, .22), (sx * w, (y0 + y1) / 2, z), mt, bevel=.03, segs=1))
    for yy in (y0 + .4, (y0 + y1) / 2, y1 - .5): m.add(box('xm', (w * 2, .14, .14), (0, yy, z - .02), mt, bevel=.02, segs=1))

@model('Truck_Box')
def _(m):
    mm = Mats(m.name); W = 2.4; w = W / 2; R, wd = .52, .30; mg = mm('glass', VC['glass']); mt = mm('trim', '#303336')
    ywF, ywR = -3.05, 2.35
    cabw = [(x * (w - wd / 2 - .08), ywF, R) for x in (1, -1)]
    truck_cab(m, mm, m.name, '#3f6a94', -4.2, -2.2, W, cabw, seed=5, rust=.3, dust=.35)
    chassis(m, mm, -3.8, 4.0)
    # cargo box
    bpaint = '#d9d6c9'; mb = mm('box', bpaint); y0, y1 = -2.0, 4.0; H0, H1 = 1.12, 3.32
    bx = box('cargo', (W - .04, y1 - y0, H1 - H0), (0, (y0 + y1) / 2, (H0 + H1) / 2), mb, bevel=.1, segs=3)
    wmark(bx, .3, .45, .5, 13, rust_c=mix(bpaint, VC['rust'], .8), rust2_c=mix(bpaint, VC['rust_d'], .8), dust_c=mix(bpaint, VC['dust'], .55), sill=1.9); m.add(bx)
    m.add(box('floor', (W + .04, y1 - y0 + .1, .16), (0, (y0 + y1) / 2, H0 - .04), mm('floor', '#4a4b4e'), bevel=.03, segs=1))
    m.add(box('lip', (W + .02, y1 - y0 + .04, .08), (0, (y0 + y1) / 2, H1 - .01), mm('lip', '#b7b4a6'), bevel=.025, segs=1))
    for sx in (-1, 1):
        m.add(box('stripe', (.02, 5.6, .32), (sx * (W / 2 - .01), 1.0, 2.0), mm('stripe', '#3d6a94'), bevel=0, segs=1))
        m.add(cyl('logo', .5, .02, (sx * (W / 2 - .0), 1.0, 2.65), mm('logo', '#c9722f'), seg=16, rot=(0, PI / 2, 0)))
        for i in range(9): m.add(box('rib', (.03, .07, 2.05), (sx * (W / 2 - .0), y0 + .35 + i * .66, (H0 + H1) / 2), mm('rib', '#a9a699'), bevel=.01, segs=1))
        m.add(box('tl', (.14, .05, .34), (sx * 1.02, y1 + .0, 1.5), mm('tail', VC['tail']), bevel=.02, segs=1))
        m.add(box('flap', (.5, .04, .42), (sx * 1.0, ywR + .85, .62), mm('flap', '#26282b'), bevel=.01, segs=1))
        m.add(cyl('tank', .3, 1.2, (sx * 1.08, 0.3, .72), mm('fuel', VC['steel']), seg=10, rot=(PI / 2, 0, 0))) if sx > 0 else None
    # roll-up rear door grooves + handle
    for i in range(11): m.add(box('slat', (W - .3, .03, .03), (0, y1 + .005, 1.3 + i * .17), mm('slat', '#b0ad9f'), bevel=0, segs=1))
    m.add(box('hdl', (.5, .06, .06), (0, y1 + .03, 1.2), mt, bevel=.01, segs=1))
    m.add(box('bumper', (W * .98, .24, .2), (0, y1 + .1, .72), mt, bevel=.06, segs=2))
    m.add(box('plate', (.46, .02, .14), (0, y1 + .005 + .22, .96), S('plate'), bevel=0, segs=1)) if False else None
    for sx in (-1, 1): m.add(rod((sx * .38, y1 + .02, 1.1), (sx * .38, y1 + .06, 2.6), .02, mm('lad', VC['steel']), seg=4))
    for i in range(6): m.add(rod((-.38, y1 + .06, 1.4 + i * .22), (.38, y1 + .06, 1.4 + i * .22), .015, mm('lad', VC['steel']), seg=4))
    # wheels
    wheel_at(m, m.name, 1.0 * 0 + (w - wd / 2 - .08), ywF, R, wd, '#8e9399', flat=0, lugs=8); wheel_at(m, m.name, -(w - wd / 2 - .08), ywF, R, wd, '#8e9399', flat=.9, lugs=8)
    for x in (1, -1):
        wheel_at(m, m.name, x * (w - .17), ywR, R, wd, '#8e9399', flat=(0 if x > 0 else .5), lugs=8); wheel_at(m, m.name, x * (w - .17 - .32), ywR, R, wd, '#8e9399', lugs=8)
    m.collider = [(0, -3.4, 1.25), (0, -1.0, 1.3), (0, 1.5, 1.3), (0, 3.4, 1.3)]; m.tags = ['vehicle']; m.meta.update(kind='truck', h=3.45)

@model('Truck_Tanker')
def _(m):
    mm = Mats(m.name); W = 2.4; w = W / 2; R, wd = .52, .30; mt = mm('trim', '#303336'); mst = mm('steel', VC['steel_d'])
    ywF, ywR = -3.05, 2.2
    cabw = [(x * (w - wd / 2 - .08), ywF, R) for x in (1, -1)]
    truck_cab(m, mm, m.name, '#cfc9b4', -4.2, -2.2, W, cabw, seed=8, rust=.3, dust=.4)
    chassis(m, mm, -3.8, 3.9)
    # tank (lathe, axis Y)
    prof = [(0, -2.72), (.5, -2.68), (.85, -2.6), (.98, -2.44), (1.05, -2.2), (1.07, -1.7), (1.07, 1.7), (1.05, 2.2), (.98, 2.44), (.85, 2.6), (.5, 2.68), (0, 2.72)]
    tp = '#3e729c'; tank = lathe('tank', prof, (0, 0, 0), mm('tank', tp), seg=22, smooth=True); tank.data.transform(Matrix.Rotation(PI / 2, 4, 'X')); tank.data.transform(Matrix.Translation((0, .95, 2.2)))
    for v in tank.data.vertices: v.co.x *= 1.04
    wmark(tank, .26, .55, 0.0, 23, rust_c=mix(tp, VC['rust'], .8), rust2_c=mix(tp, VC['rust_d'], .8), dust_c=mix(tp, VC['dust'], .6), sill=1.2); m.add(tank)
    for yy in (-1.55, -.5, .55, 1.6, 2.65, 3.4)[:5]:
        r_ = 1.1
        band = lathe('band', [(1.095, yy - .05), (1.115, yy - .04), (1.115, yy + .04), (1.095, yy + .05)], (0, 0, 0), mm('band', VC['steel_d']), seg=22, closed=False)
        band.data.transform(Matrix.Rotation(PI / 2, 4, 'X')); band.data.transform(Matrix.Translation((0, 0, 2.2))); m.add(band)
    m.add(box('stripe', (2.2, 4.8, .02), (0, .95, 3.27), mm('stripe', '#d3d0c2'), bevel=0, segs=1)) if False else None
    for sx in (-1, 1): m.add(box('wstripe', (.02, 4.6, .26), (sx * 1.115, .95, 2.35), mm('wstripe', '#d6d2c0'), bevel=0, segs=1))
    # saddles
    for yy in (-1.3, .8, 2.9): m.add(box('saddle', (1.9, .35, .38), (0, yy, 1.26), mm('sad', '#34373a'), bevel=.06, segs=2))
    # manhole + walkway + railing + ladder
    m.add(cyl('manh', .34, .16, (0, .6, 3.3), mst, seg=12)); m.add(cyl('lid', .30, .07, (0, .6, 3.4), mm('lid', VC['galv']), seg=12)); m.add(cyl('hndl', .04, .3, (.0, .6, 3.5), mst, seg=6))
    m.add(box('walk', (.5, 3.8, .04), (0, .95, 3.26), mm('walk', VC['steel']), bevel=.01, segs=1))
    for sx in (-1, 1):
        m.add(rod((sx * .45, -.9, 3.26), (sx * .45, -.9, 3.9), .02, mst, seg=4)); m.add(rod((sx * .45, 2.7, 3.26), (sx * .45, 2.7, 3.9), .02, mst, seg=4)); m.add(rod((sx * .45, -.9, 3.88), (sx * .45, 2.7, 3.88), .02, mst, seg=4))
        m.add(rod((sx * .4, 3.55, 1.05), (sx * .4, 3.55, 3.3), .02, mm('lad', VC['galv']), seg=4))
    for i in range(9): m.add(rod((-.4, 3.55, 1.25 + i * .24), (.4, 3.55, 1.25 + i * .24), .016, mm('lad', VC['galv']), seg=4))
    # rear valves, outlets, hose coil
    m.add(box('vbox', (.9, .35, .6), (0, 3.2, 1.0), mm('vbox', '#3b3f44'), bevel=.04, segs=2))
    m.add(cyl('out', .07, .5, (.3, 3.55, .95), mm('pipe', VC['galv']), seg=8, rot=(PI / 2, 0, 0))); m.add(cyl('out', .07, .5, (-.3, 3.55, .95), mm('pipe', VC['galv']), seg=8, rot=(PI / 2, 0, 0)))
    m.add(cyl('wheelv', .12, .05, (.3, 3.82, .95), mm('valve', VC['rust']), seg=8, rot=(PI / 2, 0, 0)))
    coil = [(1.25 + .24 * math.cos(a), 1.4 + .06 * i, 1.55 + .24 * math.sin(a)) for i, a in enumerate([k * PI / 4 for k in range(25)])]
    m.add(tube('hose', [(1.12, c[1], c[2]) for c in coil], [.045] * len(coil), mm('hose', '#2a2d30'), seg=6))
    m.add(box('bumper', (W * .98, .24, .2), (0, 4.0, .72), mt, bevel=.06, segs=2))
    for sx in (-1, 1): m.add(box('tl', (.14, .05, .3), (sx * 1.02, 3.95, 1.0), mm('tail', VC['tail']), bevel=.02, segs=1))
    wheel_at(m, m.name, (w - wd / 2 - .08), ywF, R, wd, '#8e9399', lugs=8); wheel_at(m, m.name, -(w - wd / 2 - .08), ywF, R, wd, '#8e9399', flat=.7, lugs=8)
    for x in (1, -1):
        wheel_at(m, m.name, x * (w - .17), ywR, R, wd, '#8e9399', lugs=8); wheel_at(m, m.name, x * (w - .17 - .32), ywR, R, wd, '#8e9399', flat=(.9 if x < 0 else 0), lugs=8)
    m.collider = [(0, -3.4, 1.25), (0, -1.0, 1.3), (0, 1.5, 1.3), (0, 3.4, 1.3)]; m.tags = ['vehicle', 'water']; m.meta.update(kind='water', h=3.6)

@model('Tractor')
def _(m):
    mm = Mats(m.name); paint = '#b04a30'; mt = mm('trim', '#2f3133'); mst = mm('steel', VC['steel_d']); rimc = '#cfa233'
    Rr, wdr, Rf, wdf = .86, .5, .52, .28; xr, xf = 1.02, .88; yr_, yf_ = .85, -1.45
    # hood
    st = [(0.0, .78, .62, 1.12, 1.2), (0.02, .9, .55, 1.28, 1.42), (0.12, .96, .52, 1.36, 1.56), (0.7, 1.0, .52, 1.36, 1.54), (1.0, 1.0, .55, 1.3, 1.46)]
    hull = body_hull(m, mm, m.name + '_hood', 2.0, 1.0, st, paint, [], seed=17, rust=.32, dust=.35, dirt=.4, maxdt=.5, loc=(0, -1.45, 0))
    m.add(box('grille', (.62, .05, .5), (0, -2.46, 1.0), mt, bevel=.02, segs=1))
    for i in range(5): m.add(box('gs', (.56, .056, .025), (0, -2.475, .84 + i * .09), mm('gslat', VC['chrome']), bevel=0, segs=1))
    for sx in (-1, 1): m.add(cyl('hl', .11, .08, (sx * .3, -2.45, 1.35), mm('lamp', VC['lamp']), seg=10, rot=(PI / 2, 0, 0)))
    m.add(box('wbar', (1.1, .3, .22), (0, -2.55, .55), mm('weight', '#47494d'), bevel=.05, segs=2))
    for sx in (-1, 1): m.add(box('weight', (.3, .22, .42), (sx * .38, -2.62, .8), mm('weight', '#5a5c60'), bevel=.04, segs=2))
    m.add(box('engine_side', (1.0, 1.6, .5), (0, -1.5, .75), mt, bevel=.04, segs=1))
    # exhaust
    m.add(rod((.32, -1.9, 1.5), (.32, -1.9, 2.45), .045, mm('exh', '#4a3a30'), seg=8)); m.add(cyl('cap', .08, .05, (.32, -1.9, 2.5), mm('exh', '#4a3a30'), seg=8, r2=.04))
    # transmission / rear body
    tb = box('trans', (1.0, 1.5, .85), (0, .65, 1.0), mm('paint', paint), bevel=.1, segs=3); wm(tb, paint, .3, .3, .4, seed=19); m.add(tb)
    m.add(box('under', (.7, 3.2, .3), (0, -.3, .55), mt, bevel=.05, segs=1))
    # seat, steering
    m.add(box('seat', (.5, .48, .11), (0, .75, 1.55), mm('seat', '#3a3a38'), bevel=.04, segs=2)); m.add(box('seatb', (.5, .12, .42), (0, 1.0, 1.78), mm('seat', '#3a3a38'), rot=(.15, 0, 0), bevel=.04, segs=2))
    m.add(rod((0, .75, 1.45), (0, .75, 1.2), .05, mst))
    m.add(rod((0, -.05, 1.5), (0, -.2, 1.2), .035, mst))
    ring = [(.22 * math.cos(a), -.02 + .1 * math.sin(a) * 0, 1.62 + .22 * math.sin(a)) for a in [i * 2 * PI / 14 for i in range(15)]]
    ring = [(.22 * math.cos(a), .0 - .1 * math.sin(a), 1.62 + .22 * math.sin(a) * .55) for a in [i * 2 * PI / 14 for i in range(15)]]
    m.add(tube('sw', ring, [.024] * 15, mst, seg=5))
    # canopy
    for sx in (-1, 1):
        for yy in (.05, 1.25): m.add(rod((sx * .62, yy, 1.45), (sx * .62, yy, 3.05), .03, mst, seg=6))
    m.add(box('canopy', (1.7, 1.7, .07), (0, .65, 3.08), mm('canopy', '#6e6a54'), bevel=.025, segs=2))
    # fenders over the big wheels
    for sx in (-1, 1):
        f = arc_slab('fend', yr_, Rr, Rr + .05, Rr + .11, -.2, PI + .2, sx * xr - .3, sx * xr + .3, mm('paint', paint)); wm(f, paint, .3, .3, 0.0, seed=21); m.add(f)
    m.add(rod((0, 1.4, .55), (0, 2.3, .55), .06, mst, seg=6)); m.add(box('hitch', (.45, .25, .12), (0, 2.25, .55), mm('hitch', '#46484c'), bevel=.03, segs=1))
    for sx in (-1, 1): m.add(rod((sx * .45, 1.3, .55), (sx * .12, 2.2, .55), .035, mst, seg=5))
    # wheels (big rear with lug tread)
    for x in (1, -1):
        wheel_at(m, m.name + '_r', x * xr, yr_, Rr, wdr, rimc, tread=18, seg=18, lugs=8, rimr=.55, flat=(.0 if x > 0 else .35))
        wheel_at(m, m.name + '_f', x * xf, yf_, Rf, wdf, rimc, tread=12, seg=14, lugs=6, rimr=.55)
    m.add(rod((-xf, yf_, Rf), (xf, yf_, Rf), .05, mst, seg=6)) 
    m.collider = [(0, -1.5, 1.0), (0, .0, 1.1), (0, 1.0, 1.4)]; m.tags = ['vehicle']; m.meta.update(kind='tractor', h=3.15)

# ============================================================================ light vehicles / carts
def spoked_wheel(name, R, wd, rim_m, spoke_m, hub_m, n=10, rim_w=.05, tire_m=None, seg=16, spoke_r=.012):
    """Wheel with the axle along X (centred). Rim + spokes + hub (+ optional tyre)."""
    parts = []
    if tire_m is not None:
        prof = [(R - .05, -wd / 2), (R * .985, -wd * .42), (R, -wd * .15), (R, wd * .15), (R * .985, wd * .42), (R - .05, wd / 2)]
        parts.append(lathe(name + '_t', prof, (0, 0, 0), tire_m, seg=seg, smooth=True, closed=True))
        Rr = R - .035
    else: Rr = R
    parts.append(lathe(name + '_r', [(Rr - rim_w, -wd / 2), (Rr, -wd / 2), (Rr, wd / 2), (Rr - rim_w, wd / 2)], (0, 0, 0), rim_m, seg=seg, smooth=False, closed=True) if tire_m is None else None)
    parts.append(cyl(name + '_h', max(.045, R * .1), wd * 1.3, (0, 0, 0), hub_m, seg=8))
    for i in range(n):
        a = PI * i / n
        L_ = (Rr - rim_w) * 2
        parts.append(box(name + '_s', (L_, spoke_r * 2, wd * .55), (0, 0, 0), spoke_m, rot=(0, 0, a), bevel=0, segs=1))
    ob = merge([p for p in parts if p is not None], name)
    # spokes were built in the xz plane with the wheel axis along Y here -> rotate so the axle is X
    ob.data.transform(Matrix.Rotation(PI / 2, 4, 'Y')) if False else None
    return ob

def _wheel_axle_x(ob):
    """spoked_wheel parts are lathe (axis Z) + boxes rotated about Y: convert to axle X by rotating the lathe part frame."""
    return ob

@model('Motorbike')
def _(m):
    mm = Mats(m.name); paint = '#a23d33'; mp = mm('paint', paint); mst = mm('steel', VC['steel_d']); blk = mm('blk', '#2b2d30'); chr_ = S('chrome')
    R, yF, yR = .33, -.72, .68
    for y in (yF, yR):
        wo, _ = wheel(m.name + '_w', R, .13, S('tire'), mm('rim', '#a9aeb2'), S('rim_d'), chr_, seg=14, rim_r=.72); wo.location = (0, y, R); m.add(wo)
        for sx in (-1, 1):
            for i in range(6):
                a = i * PI / 3 + (.2 if y > 0 else 0)
                m.add(rod((sx * .06, y, R), (sx * .06, y + math.cos(a) * R * .72, R + math.sin(a) * R * .72), .006, chr_, seg=3))
    # frame, engine, tank, seat
    m.add(box('engine', (.3, .44, .34), (0, -.02, .47), mst, bevel=.05, segs=2)); m.add(box('cyl', (.2, .22, .26), (0, -.2, .72), mm('eng2', '#4f565c'), rot=(-.5, 0, 0), bevel=.03, segs=1))
    for i in range(4): m.add(box('fin', (.26, .22, .02), (0, -.24, .62 + i * .06), mm('fin', '#6a7076'), rot=(-.5, 0, 0), bevel=0, segs=1))
    m.add(rodpts([(.0, -.50, 1.0), (0, -.18, .88), (0, .12, .84), (0, .60, .72)], .03, mst, seg=5))
    m.add(rodpts([(0, -.5, .98), (0, -.28, .5), (0, .08, .38), (0, .62, .36)], .028, mst, seg=5))
    m.add(rod((0, .12, .84), (0, .08, .4), .03, mst))
    m.add(blob('tank', 1.0, (0, -.18, .98), mp, subdiv=2, noise=0, scale=(.17, .33, .15), smooth=True)); wm(m.parts[-1], paint, .3, .3, 0, seed=31)
    m.add(box('seat', (.22, .62, .1), (0, .36, .92), blk, bevel=.04, segs=2)); m.add(box('tail', (.2, .3, .06), (0, .68, .96), mp, rot=(-.15, 0, 0), bevel=.03, segs=1))
    m.add(box('tlight', (.1, .04, .06), (0, .83, .93), mm('tail', VC['tail']), bevel=0, segs=1))
    # fork, bars, headlight, fenders
    for sx in (-1, 1):
        m.add(rod((sx * .07, -.5, 1.02), (sx * .07, yF, R), .022, chr_, seg=5))
        m.add(rod((sx * .07, yR, R), (sx * .08, .08, .4), .022, mst, seg=4))
    m.add(rod((-.34, -.50, 1.14), (.34, -.50, 1.14), .017, chr_, seg=5)); m.add(rod((0, -.5, 1.0), (0, -.5, 1.14), .03, mst, seg=5))
    for sx in (-1, 1): m.add(cyl('grip', .026, .1, (sx * .36, -.5, 1.14), blk, seg=5, rot=(0, PI / 2, 0)))
    m.add(sphere('hl', .1, (0, -.64, 1.05), mm('lamp', VC['lamp']), seg=8, scale=(1, .8, 1)))
    m.add(arc_slab('ff', yF, R, R + .035, R + .055, .2, PI - .1, -.07, .07, mp)); m.add(arc_slab('rf', yR, R, R + .035, R + .055, .35, PI - .5, -.07, .07, mp))
    m.add(cyl('muf', .06, .6, (.17, .42, .34), chr_, seg=6, rot=(PI / 2, 0, 0))); m.add(rod((.17, .1, .4), (.17, .15, .36), .02, mst, seg=4))
    m.add(rod((-.05, .1, .42), (-.28, .1, 0), .02, mst, seg=4))   # kickstand
    xform_all(m.meshes(), Matrix.Rotation(-.17, 4, 'Y')); drop_to_ground(m)
    m.collider = [(0, -.4, .35), (0, .4, .35)]; m.tags = ['vehicle', 'junk']; m.meta.update(h=1.2)

@model('Bicycle')
def _(m):
    mm = Mats(m.name); fr = mm('frame', '#456f93'); chn = mm('chain', VC['rust_d']); blk = mm('blk', '#2b2d30'); chr_ = S('chrome'); R = .34
    for y in (-.56, .52):
        wo, _ = wheel(m.name + '_w', R, .045, S('tire'), mm('rim', '#a9aeb2'), S('rim_d'), chr_, seg=14, rim_r=.84); wo.location = (0, y, R); m.add(wo)
        for i in range(8):
            a = i * PI / 4
            m.add(rod((0, y, R), (0, y + math.cos(a) * R * .84, R + math.sin(a) * R * .84), .004, chr_, seg=3))
    bb = (0, .02, .3); st_ = (0, .24, .86); ht = (0, -.40, .90); hb = (0, -.44, .78); ra = (0, .52, R); fa = (0, -.56, R)
    for a, b in ((bb, st_), (st_, ht), (bb, hb), (ht, hb), (st_, ra), (bb, ra)): m.add(rod(a, b, .018, fr, seg=5))
    for sx in (-1, 1): 
        m.add(rod((sx * .04, .24, .74), (sx * .04, .52, R), .01, fr, seg=3)); m.add(rod((sx * .04, .02, .3), (sx * .04, .52, R), .01, fr, seg=3))
        m.add(rod((sx * .04, -.44, .78), (sx * .04, -.56, R), .014, chr_, seg=4))
    m.add(rod(st_, (0, .26, .95), .014, chr_, seg=4)); m.add(box('saddle', (.14, .27, .06), (0, .27, .97), mm('saddle', '#5a4636'), bevel=.025, segs=1))
    m.add(rod(ht, (0, -.38, 1.0), .016, chr_, seg=4)); m.add(rod((-.27, -.38, 1.01), (.27, -.38, 1.01), .014, chr_, seg=5))
    for sx in (-1, 1): m.add(cyl('grip', .02, .1, (sx * .29, -.38, 1.01), blk, seg=5, rot=(0, PI / 2, 0)))
    m.add(cyl('ring', .09, .02, (.04, .02, .3), mm('ring', '#6b6f73'), seg=10, rot=(0, PI / 2, 0))); m.add(cyl('cog', .04, .02, (.04, .52, R), mm('ring', '#6b6f73'), seg=8, rot=(0, PI / 2, 0)))
    m.add(rod((.05, .02 + .09, .3), (.05, .52 + .0, R + .04), .006, chn, seg=3)); m.add(rod((.05, .02 - .09, .3), (.05, .52, R - .04), .006, chn, seg=3))
    for (sx, yy, zz) in ((1, .12, .14), (-1, -.08, .46)): m.add(rod((sx * .04, .02, .3), (sx * .17, yy, zz), .012, mm('crank', VC['steel_d']), seg=4)); m.add(box('ped', (.09, .05, .02), (sx * .21, yy, zz), blk, bevel=0, segs=1))
    # front basket (wire) + rear rack
    bk = mm('basket', '#7a6a4a')
    m.add(box('bask', (.32, .22, .02), (0, -.56, .86), bk, bevel=0, segs=1))
    for sx in (-1, 1): m.add(rod((sx * .16, -.45, .86), (sx * .16, -.67, .86), .008, bk, seg=3)); m.add(rod((sx * .16, -.45, .86), (sx * .16, -.45, 1.04), .008, bk, seg=3)); m.add(rod((sx * .16, -.67, .86), (sx * .16, -.67, 1.04), .008, bk, seg=3))
    m.add(rod((-.16, -.67, 1.04), (.16, -.67, 1.04), .008, bk, seg=3)); m.add(rod((-.16, -.45, 1.04), (.16, -.45, 1.04), .008, bk, seg=3))
    m.add(box('rack', (.14, .3, .015), (0, .5, .62), chr_, bevel=0, segs=1)); m.add(box('lamp', (.07, .05, .06), (0, -.45, 1.06), mm('lamp', VC['lamp']), bevel=0, segs=1))
    m.add(rod((.0, .0, .27), (-.22, .02, 0), .01, chr_, seg=3))     # kickstand
    xform_all(m.meshes(), Matrix.Rotation(-.20, 4, 'Y')); drop_to_ground(m)
    m.collider = [(0, -.35, .3), (0, .35, .3)]; m.tags = ['vehicle', 'junk']; m.meta.update(h=1.1)

@model('Wheelbarrow')
def _(m):
    mm = Mats(m.name); paint = '#a6472f'; mp = mm('paint', paint); fr = mm('frame', '#3d3f42'); wd_ = mm('wood', '#8a6a42')
    # tray: solid lofted trough (tapers toward the wheel) + soil mound
    def ring(y, w_, z0, h):
        return full_ring([(0, z0), (w_ * .55, z0), (w_ * .92, z0 + h * .35), (w_, z0 + h * .8), (w_ * .96, z0 + h), (w_ * .5, z0 + h * 1.0), (0, z0 + h)], y)
    rings = [ring(-.62, .17, .48, .16), ring(-.45, .26, .42, .24), ring(.1, .38, .38, .3), ring(.52, .4, .42, .3)]
    tray = loft('tray', rings, mp, smooth_deg=55); subsurf(tray, 1); finalize(tray); sm(tray, 50)
    wmark(tray, .3, .3, .0, 41, rust_c=mix(paint, VC['rust'], .8), rust2_c=mix(paint, VC['rust_d'], .8), dust_c=mix(paint, VC['dust'], .5), sill=-9); m.add(tray)
    m.add(blob('soil', 1.0, (0, .0, .74), mm('soil', '#5f4a34'), subdiv=2, noise=.12, seed=4, scale=(.31, .5, .12), smooth=False))
    m.add(blob('stone', .1, (.1, .05, .84), mm('stone', VC['steel']), subdiv=1, noise=.2, seed=5)); m.add(blob('stone2', .08, (-.12, .2, .82), mm('stone2', '#8a8780'), subdiv=1, noise=.2, seed=6))
    for sx in (-1, 1):
        m.add(rodpts([(sx * .22, -.55, .44), (sx * .24, .0, .36), (sx * .30, .5, .42), (sx * .33, 1.1, .76)], .028, wd_, seg=5))
        m.add(rod((sx * .3, .5, .42), (sx * .31, .72, 0), .024, fr, seg=5))
        m.add(rod((sx * .14, -.62, .4), (sx * .06, -.68, .22), .02, fr, seg=4))
        m.add(cyl('grip', .034, .22, (sx * .335, 1.08, .75), mm('grip', '#2b2d30'), seg=6, rot=(1.2, 0, 0)))
    m.add(rod((-.3, .6, .38), (.3, .6, .38), .02, fr, seg=4))
    wo, _ = wheel(m.name + '_w', .22, .09, S('tire'), mm('rim', '#a9aeb2'), S('rim_d'), S('chrome'), seg=12, rim_r=.65); wo.location = (0, -.72, .22); m.add(wo)
    m.collider = [(0, -.1, .5), (0, .6, .4)]; m.tags = ['vehicle', 'junk']; m.meta.update(h=.9)

@model('Cart_Wood')
def _(m):
    mm = Mats(m.name); wd_ = mm('wood', '#9a7449'); wd2 = mm('wood2', '#7a5a38'); wd3 = mm('wood3', '#b08a58'); fe = mm('iron', '#3b3f44'); R = .66
    for sx in (-1, 1):
        w_ = spoked_wheel(m.name + '_wh', R, .09, wd2, wd2, wd2, n=7, rim_w=.07, tire_m=None, seg=16, spoke_r=.022)
        w_.rotation_euler = (0, PI / 2, 0); w_.location = (sx * .98, .15, R); bake_xf(w_); m.add(w_)
        m.add(cyl('tyre', R + .008, .05, (sx * .98, .15, R), fe, seg=16, r2=R + .008, rot=(0, PI / 2, 0)).__class__ and cyl('band', R + .012, .06, (sx * .98, .15, R), fe, seg=16, rot=(0, PI / 2, 0))) if False else None
    m.add(rod((-1.0, .15, R), (1.0, .15, R), .045, fe, seg=6))
    for i in range(6): m.add(box('plank', (1.7, .19, .05), (0, -.55 + i * .22, .86), wd3 if i % 2 else wd_, rot=(0, 0, (i - 2.5) * .004), bevel=.01, segs=1))
    for sx in (-1, 1):
        m.add(box('rail', (.06, 1.45, .06), (sx * .85, .1, .93), wd2, bevel=.015, segs=1))
        m.add(box('side', (.04, 1.45, .3), (sx * .85, .1, 1.1), wd_, bevel=.012, segs=1))
        m.add(box('post', (.07, .07, .4), (sx * .85, -.62, 1.08), wd2, bevel=.015, segs=1)); m.add(box('post', (.07, .07, .4), (sx * .85, .84, 1.08), wd2, bevel=.015, segs=1))
        m.add(rodpts([(sx * .55, .6, .82), (sx * .55, -.4, .8), (sx * .55, -1.4, .62), (sx * .56, -2.5, .1)], .04, wd2, seg=6))
    m.add(box('back', (1.7, .05, .32), (0, .86, 1.1), wd_, bevel=.012, segs=1)); m.add(box('front', (1.7, .05, .32), (0, -.66, 1.1), wd_, bevel=.012, segs=1))
    m.add(box('cross', (1.2, .06, .06), (0, -1.1, .74), wd2, bevel=.015, segs=1)); m.add(box('prop', (.07, .07, .62), (0, -2.15, .31), wd2, rot=(.3, 0, 0), bevel=.015, segs=1)) if False else None
    # load: sacks + crate
    sk = mm('sack', '#b5a47a'); sk2 = mm('sack2', '#a39465')
    for i, (x, y, z) in enumerate(((-.4, .4, 1.05), (.1, .5, 1.08), (.5, .35, 1.05), (-.15, .0, 1.2))): sack(m, (x, y, z), sk if i % 2 else sk2, sc=(.3, .25, .2), seed=i + 3, rot=(0, 0, i * .5))
    m.add(box('crate', (.5, .45, .35), (.1, -.35, 1.1), mm('crate', '#8a6a3f'), rot=(0, 0, .2), bevel=.02, segs=1))
    m.add(rod((-.6, -.1, 1.0), (.7, .3, 1.35), .01, mm('rope', VC['rope']), seg=3))
    m.collider = [(0, 0, 1.0), (0, 1.0, .6)]; m.tags = ['vehicle', 'junk']; m.meta.update(h=1.5)

# ============================================================================ street furniture helpers
def new_empty(name, loc):
    e = bpy.data.objects.new(name, None); K._link(e); e.location = loc; return e

def sign_poly(m, pts, thick, loc, material):
    """polygon in the XZ plane (pts = [(x,z)], counter-clockwise seen from +Y... prism rotates it), faces -Y"""
    return prism('sp', pts, thick, loc, material, rot=(PI / 2, 0, 0))

def pole(m, mat_, r0, r1, h, loc=(0, 0, 0), seg=8, lean=(0, 0)):
    o = lathe('pole', [(r0, 0), (r0 * .95 + r1 * .05, h * .08), (r1, h)], loc, mat_, seg=seg, smooth=True)
    if lean[0] or lean[1]:
        for v in o.data.vertices: t = v.co.z / h; v.co.x += lean[0] * t * t; v.co.y += lean[1] * t * t
    return o

def grid_slab(name, sx, sy, th, nx, ny, material, loc=(0, 0, 0), jitter=0.0, seed=1):
    """Flat slab (top is a nx*ny grid so vertex-colour AO/noise/dust can vary across it). Origin = centre, base on z=0."""
    rnd = random.Random(seed); bm = bmesh.new(); V = {}
    for i in range(nx + 1):
        for j in range(ny + 1):
            x = -sx / 2 + sx * i / nx; y = -sy / 2 + sy * j / ny
            z = th + (rnd.random() - .5) * 2 * jitter if (0 < i < nx and 0 < j < ny) else th
            V[(i, j)] = bm.verts.new((x, y, z))
    for i in range(nx):
        for j in range(ny): bm.faces.new((V[(i, j)], V[(i + 1, j)], V[(i + 1, j + 1)], V[(i, j + 1)]))
    base = {k: bm.verts.new((v.co.x, v.co.y, 0)) for k, v in V.items() if k[0] in (0, nx) or k[1] in (0, ny)}
    for i in range(nx):
        for (j, flip) in ((0, False), (ny, True)):
            a, b = V[(i, j)], V[(i + 1, j)]; c, d = base[(i + 1, j)], base[(i, j)]
            bm.faces.new((a, b, c, d) if not flip else (b, a, d, c))
    for j in range(ny):
        for (i, flip) in ((0, True), (nx, False)):
            a, b = V[(i, j)], V[(i, j + 1)]; c, d = base[(i, j + 1)], base[(i, j)]
            bm.faces.new((a, b, c, d) if not flip else (b, a, d, c))
    bm.faces.new([base[(i, 0)] for i in range(nx + 1)] + [base[(nx, j)] for j in range(1, ny + 1)] + [base[(i, ny)] for i in range(nx - 1, -1, -1)] + [base[(0, j)] for j in range(ny - 1, 0, -1)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return K._from_bm(name, bm, material, loc, (0, 0, 0), True)

@model('Lamp_Post_A')
def _(m):
    mm = Mats(m.name); pc = '#7e868c'; mp = mm('pole', pc); dk = mm('dark', '#3f4448'); gl = GLOW('lamp', '#ffd890', 3.0)
    m.add(cyl('plinth', .26, .5, (0, 0, .25), mm('conc', VC['concrete']), r2=.2, seg=8))
    p = pole(m, mp, .15, .075, 5.5, (0, 0, .45), seg=8, lean=(.0, -.04)); wmark(p, .3, .2, .3, 3, rust_c=mix(pc, VC['rust'], .85), rust2_c=mix(pc, VC['rust_d'], .8), dust_c=mix(pc, VC['dust'], .5), sill=1.6); m.add(p)
    m.add(box('hatch', (.18, .06, .5), (0, -.17, 1.15), dk, bevel=.015, segs=1))
    m.add(tube('arm', [(0, -.04, 5.8), (0, -.2, 6.15), (0, -.8, 6.38), (0, -1.45, 6.32)], [.07, .06, .05, .045], mp, seg=6))
    m.add(box('head', (.4, .95, .17), (0, -1.7, 6.3), mm('head', '#6a7278'), bevel=.07, segs=2))
    m.add(box('hcap', (.3, .8, .06), (0, -1.68, 6.42), mm('cap', '#8a9298'), bevel=.025, segs=1))
    m.add(box('glow', (.3, .66, .03), (0, -1.7, 6.2), gl, bevel=0, segs=1)); m.add(box('rim', (.38, .84, .03), (0, -1.7, 6.22), dk, bevel=0, segs=1))
    m.add(new_empty('Lamp_Light', (0, -1.7, 6.1)))
    m.collider = [(0, 0, .22)]; m.tags = ['light']; m.meta.update(h=6.5, lights=[[0, -1.7, 6.1]])

@model('Lamp_Post_B')
def _(m):
    mm = Mats(m.name); ic = '#2e3a34'; mi = mm('iron', ic); gl = GLOW('lamp', '#ffcf7a', 3.0); mg2 = mm('iron2', '#46564c')
    prof = [(.30, 0), (.30, .1), (.22, .2), (.2, .5), (.14, .62), (.11, .72), (.095, .85), (.095, 2.55), (.125, 2.6), (.125, 2.68), (.1, 2.74), (.16, 2.8)]
    p = lathe('shaft', prof, (0, 0, 0), mi, seg=10, smooth=True)
    for v in p.data.vertices: t = v.co.z / 2.8; v.co.x += .05 * t * t
    wmark(p, .25, .25, .35, 5, rust_c='#6a4a2c', rust2_c='#4a3320', dust_c='#8a8470', dirt_c='#4a4a3a', sill=1.0); m.add(p)
    m.add(box('plate', (.42, .42, .05), (.05, 0, 2.85), mg2, bevel=.015, segs=1))
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(rod((.05 + sx * .17, sy * .17, 2.87), (.05 + sx * .17, sy * .17, 3.55), .02, mi, seg=4))
    m.add(box('glass', (.3, .3, .62), (.05, 0, 3.2), gl, bevel=.02, segs=1))
    m.add(cyl('roof', .36, .3, (.05, 0, 3.7), mi, r2=.03, seg=4, rot=(0, 0, PI / 4)))
    m.add(sphere('fin', .06, (.05, 0, 3.9), mi, seg=6)); m.add(box('cap', (.44, .44, .05), (.05, 0, 3.56), mg2, bevel=.015, segs=1))
    for sx in (-1, 1): m.add(tube('scroll', [(.05 + sx * .1, 0, 1.2), (.05 + sx * .28, 0, 1.4), (.05 + sx * .3, 0, 1.65)], [.02, .02, .018], mi, seg=4))
    m.add(new_empty('Lamp_Light', (.05, 0, 3.2)))
    m.collider = [(0, 0, .3)]; m.tags = ['light']; m.meta.update(h=3.95, lights=[[.05, 0, 3.2]])

@model('Traffic_Cone')
def _(m):
    mm = Mats(m.name); oc = '#d9772b'
    b = box('base', (.42, .42, .04), (0, 0, .02), mm('base', '#2b2c2e'), bevel=.018, segs=1); m.add(b)
    c = lathe('cone', [(.15, .035), (.125, .3), (.095, .5), (.055, .68), (.04, .7)], (0, 0, 0), mm('cone', oc), seg=10, smooth=True)
    wmark(c, .2, .25, .4, 9, rust_c='#b86a2e', rust2_c='#8a5a30', dust_c='#c8b890', dirt_c='#5a4a38', sill=.2); m.add(c)
    m.add(cyl('band', .132, .16, (0, 0, .385), mm('band', '#d8d2bc'), r2=.108, seg=10))
    m.add(cyl('band2', .1, .06, (0, 0, .6), mm('band', '#d8d2bc'), r2=.076, seg=10)) if False else None
    m.collider = [(0, 0, .2)]; m.tags = ['junk', 'sign']; m.meta.update(h=.72)

@model('Road_Barrier')
def _(m):
    mm = Mats(m.name); red = mm('red', '#a8453b'); wht = mm('white', '#d6d2c0'); wd_ = mm('wood', '#7d6444'); dk = mm('dark', '#3a3c3f')
    for z in (.98, .68):
        for i in range(8):
            m.add(box('bd', (.275, .05, .2), (-.96 + i * .275, 0, z), red if (i + (z > .8)) % 2 else wht, bevel=0, segs=1))
        m.add(box('frame', (2.2, .045, .02), (0, 0, z + .105), dk, bevel=0, segs=1)); m.add(box('frame', (2.2, .045, .02), (0, 0, z - .105), dk, bevel=0, segs=1))
    for sx in (-1, 1):
        for sy in (-1, 1): m.add(rod((sx * 1.0, sy * .42, 0), (sx * 1.0, sy * .04, 1.18), .035, wd_, seg=5))
        m.add(box('xb', (.06, .5, .05), (sx * 1.0, 0, .35), wd_, bevel=0, segs=1))
    m.add(cyl('lamp', .08, .14, (-.98, 0, 1.28), mm('lamp', VC['amber']), seg=8)); m.add(cyl('lampc', .09, .03, (-.98, 0, 1.2), dk, seg=8))
    m.collider = [(-.7, 0, .35), (.7, 0, .35)]; m.tags = ['junk', 'fence']; m.meta.update(h=1.35)

@model('Stop_Sign')
def _(m):
    mm = Mats(m.name); pc = VC['galv']; mp = mm('pole', pc)
    m.add(cyl('foot', .22, .12, (0, 0, .06), mm('conc', VC['concrete']), r2=.18, seg=8))
    p = pole(m, mp, .04, .036, 2.55, (0, 0, .1), seg=6, lean=(.04, .0)); wmark(p, .2, .2, .3, 6, rust_c='#8a5a3a', rust2_c='#6a4028', dust_c='#a0a094', sill=1.0); m.add(p)
    x0 = .04 + .02
    m.add(sign_poly(m, ngon(8, .46, PI / 8 + 0 ), .02, (x0, .0, 2.35), mm('plate', '#c9c6b8')))
    face = sign_poly(m, ngon(8, .41, PI / 8), .025, (x0, -.015, 2.35), mm('sign', '#b4453b')); wmark(face, .15, .45, .0, 7, rust_c='#8a4030', rust2_c='#6a3028', dust_c='#c8a898', sill=-9); m.add(face)
    m.add(box('bar', (.62, .02, .1), (x0, -.043, 2.35), mm('bar', '#d8d2bc'), bevel=0, segs=1)) if False else None
    for dz in (-.18, .18): m.add(box('clamp', (.07, .07, .06), (x0, .03, 2.35 + dz), mp, bevel=0, segs=1))
    m.collider = [(0, 0, .15)]; m.tags = ['sign']; m.meta.update(h=2.85)

@model('Sign_Direction')
def _(m):
    mm = Mats(m.name); mp = mm('pole', VC['galv']); grn = '#3f7a58'
    m.add(cyl('foot', .22, .12, (0, 0, .06), mm('conc', VC['concrete']), r2=.18, seg=8))
    p = pole(m, mp, .05, .045, 3.3, (0, 0, .1), seg=6, lean=(-.05, 0)); wmark(p, .2, .2, .3, 8, rust_c='#8a5a3a', rust2_c='#6a4028', dust_c='#a0a094', sill=1.0); m.add(p)
    def arrow(sx): return [(sx * -.78, -.15), (sx * .52, -.15), (sx * .52, -.25), (sx * .86, 0), (sx * .52, .25), (sx * .52, .15), (sx * -.78, .15)] if sx > 0 else [(.78, -.15), (-.52, -.15), (-.52, -.25), (-.86, 0), (-.52, .25), (-.52, .15), (.78, .15)]
    for (sx, z, c, dx) in ((1, 3.0, grn, .12), (-1, 2.55, '#3f6a94', -.06)):
        pts = arrow(sx)
        if sx < 0: pts = list(reversed(pts)); pts = [(-x, zz) for (x, zz) in reversed(pts)] if False else pts
        bd = sign_poly(m, pts, .02, (dx, .06, z), mm('bd', '#d8d2bc')); bd.scale = (1.07, 1, 1.15); bake_xf(bd); m.add(bd)
        f = sign_poly(m, pts, .02, (dx, .04, z), mm('pl' + str(sx), c)); wmark(f, .15, .4, .0, 11 + sx, rust_c=mix(c, VC['rust'], .6), rust2_c=mix(c, VC['rust_d'], .6), dust_c=mix(c, VC['dust'], .6), sill=-9); m.add(f)
        for i in range(3): m.add(box('txt', (.22 + i * .09, .012, .05), (dx + sx * (-.38 + i * .0) + (-.0 if sx > 0 else 0), -.0, z + .08 - i * .075), mm('txt', '#e0dccb'), bevel=0, segs=1)) if False else None
        for i in range(3): m.add(box('txt', (.5 - i * .1, .012, .05), (dx - sx * .12, -.0, z + .08 - i * .08), mm('txt', '#e0dccb'), bevel=0, segs=1))
        for zz in (-.1, .1): m.add(box('clamp', (.08, .1, .05), (0, .02, z + zz), mp, bevel=0, segs=1))
    m.add(box('mini', (.42, .02, .28), (.0, -.03, 3.18), mm('mini', '#3f6a94'), bevel=0, segs=1)); m.add(box('mini2', (.28, .012, .06), (.0, -.045, 3.18), mm('txt', '#e0dccb'), bevel=0, segs=1))
    m.collider = [(0, 0, .15)]; m.tags = ['sign']; m.meta.update(h=3.35)

@model('Bus_Stop')
def _(m):
    mm = Mats(m.name); st = mm('steel', '#5c6e69'); st_d = mm('steel_d', '#3c4a47'); gl = mm('glass', VC['glass']); cav = S('cavity'); wd_ = mm('wood', '#8a6a42'); wd2 = mm('wood2', '#a58251')
    m.add(box('pad', (3.9, 2.0, .1), (0, 0, .05), mm('conc', VC['concrete']), bevel=.03, segs=1))
    for sx in (-1, 1):
        for (sy, h) in ((-.62, 2.55), (.62, 2.35)): m.add(box('post', (.09, .09, h), (sx * 1.7, sy, .1 + h / 2), st, bevel=.015, segs=1))
    roof = box('roof', (3.95, 1.9, .09), (0, 0, 2.52), mm('roof', '#6a7c76'), rot=(.085, 0, 0), bevel=.03, segs=1); wmark(roof, .3, .6, .0, 15, rust_c='#8a5a3a', rust2_c='#6a4028', dust_c='#b0a88c', sill=-9); m.add(roof)
    m.add(box('rim', (4.0, .06, .12), (0, -.96, 2.5), st_d, rot=(.085, 0, 0), bevel=0, segs=1))
    # back panels: glass / missing / cracked
    for i, (x, kind) in enumerate(((-1.12, 'g'), (0.0, 'm'), (1.12, 'c'))):
        m.add(box('pf', (1.06, .06, 1.75), (x, .62, 1.0), st_d, bevel=0, segs=1)) if kind == 'm' else None
        if kind != 'm': m.add(box('pane', (1.0, .035, 1.65), (x, .62, 1.05), gl if kind == 'g' else mm('glass2', '#7e949d'), bevel=.01, segs=1))
        else: m.add(box('hole', (.96, .02, 1.6), (x, .62, 1.05), cav, bevel=0, segs=1))
        for sx in (-.5, .5): m.add(box('pfr', (.05, .07, 1.75), (x + sx, .62, 1.0), st_d, bevel=0, segs=1))
        m.add(box('pfh', (1.06, .07, .05), (x, .62, .18), st_d, bevel=0, segs=1)); m.add(box('pfh', (1.06, .07, .05), (x, .62, 1.9), st_d, bevel=0, segs=1))
    crack_star(m, mm('crack', '#d4dde0'), (1.0, .585, 1.2), None, n=7, r=.5, w_=.012, seed=4)
    m.add(box('side', (.035, 1.0, 1.65), (-1.7, 0, 1.05), gl, bevel=.01, segs=1))
    m.add(box('ad', (.07, .96, 1.5), (1.7, 0, 1.05), mm('adf', '#33383a'), bevel=.01, segs=1))
    for i, c in enumerate(('#b5683a', '#d8c898', '#4f7d8a')): m.add(box('adp', (.02, .85, .45), (1.75, 0, .6 + i * .5), mm('ad' + str(i), c), bevel=0, segs=1))
    # bench
    for i in range(3): m.add(box('seat', (2.3, .12, .04), (-.1, .24 + i * .14, .52 + (0 if i < 3 else 0)), wd_ if i % 2 else wd2, bevel=.01, segs=1))
    for i in range(2): m.add(box('back', (2.3, .04, .12), (-.1, .54, .78 + i * .17), wd2 if i % 2 else wd_, rot=(.1, 0, 0), bevel=.01, segs=1))
    for sx in (-1, 1): m.add(box('leg', (.05, .5, .45), (-.1 + sx * 1.05, .32, .3), st_d, bevel=0, segs=1))
    # route pole with round sign + solar panel on the roof
    m.add(cyl('rpole', .035, 2.9, (2.15, -.5, 1.45), st, seg=6)); m.add(cyl('disc', .26, .03, (2.15, -.53, 2.6), mm('disc', '#3f6a94'), seg=14, rot=(PI / 2, 0, 0)))
    m.add(box('dbar', (.34, .01, .06), (2.15, -.555, 2.6), mm('txt', '#e0dccb'), bevel=0, segs=1))
    pn = box('rsp', (1.0, .6, .035), (.0, -.15, 2.7), mm('spf', VC['alu']), rot=(-.38, 0, 0), bevel=0, segs=1); m.add(pn)
    m.add(box('rspc', (.94, .55, .01), (.0, -.152, 2.72), S('cell'), rot=(-.38, 0, 0), bevel=0, segs=1)); wmark(m.parts[-1], 0, .5, 0, 19, dust_c='#a8b0b4', sill=-9)
    sack(m, (-.8, -.55, .22), mm('bag', '#3f4a40'), sc=(.2, .16, .13), seed=3)
    m.collider = [(-1.2, .45, .5), (0, .5, .5), (1.2, .45, .5)]; m.tags = ['deco', 'junk']; m.meta.update(h=2.9)

@model('Mailbox')
def _(m):
    mm = Mats(m.name); bc = '#4a6a8a'; mb = mm('box', bc)
    p = box('post', (.11, .11, 1.1), (0, 0, .55), mm('wood', '#7a6244'), bevel=.015, segs=1); bend(p, 'Y', .06, 0.0); m.add(p)
    m.add(box('arm', (.07, .4, .07), (0, -.12, .98), mm('wood', '#7a6244'), bevel=.01, segs=1))
    b = box('body', (.24, .52, .14), (0, -.12, 1.07), mb, bevel=.03, segs=1); m.add(b)
    c = cyl('arch', .12, .52, (0, -.12, 1.14), mb, seg=10, rot=(PI / 2, 0, 0)); m.add(c)
    wmark(b, .35, .4, 0, 21, rust_c='#8a5a3a', rust2_c='#6a4028', dust_c='#a8a898', sill=-9); wmark(c, .35, .4, 0, 22, rust_c='#8a5a3a', rust2_c='#6a4028', dust_c='#a8a898', sill=-9)
    m.add(cyl('cavity', .1, .02, (0, -.385, 1.14), S('cavity'), seg=10, rot=(PI / 2, 0, 0))); m.add(box('cavb', (.2, .02, .1), (0, -.385, 1.06), S('cavity'), bevel=0, segs=1))
    d = box('door', (.24, .02, .22), (0, -.0, 0), mb, bevel=.01, segs=1); d.data.transform(Matrix.Translation((0, 0, .11)) @ Matrix.Rotation(1.25, 4, 'X')); d.data.transform(Matrix.Translation((0, -.39, .98))); m.add(d)
    m.add(box('mail', (.12, .005, .08), (.02, -.38, 1.1), mm('mail', '#d8d2bc'), rot=(0, 0, .2), bevel=0, segs=1)); m.add(box('mail2', (.1, .17, .02), (-.03, -.46, 1.08), mm('mail2', '#cfc29a'), rot=(0, 0, .3), bevel=0, segs=1))
    m.add(box('flag', (.015, .1, .16), (.15, -.2, 1.22), mm('flag', '#a8453b'), bevel=0, segs=1)); m.add(box('flagp', (.02, .02, .12), (.145, -.2, 1.17), mm('flagp', VC['steel_d']), bevel=0, segs=1))
    m.collider = [(0, 0, .12)]; m.tags = ['container', 'deco']; m.meta.update(h=1.3, kind='mailbox')

@model('Billboard')
def _(m):
    mm = Mats(m.name); st = mm('steel', '#6e777d'); st_d = mm('steel_d', '#454c52'); W_, H_ = 6.0, 3.0; zc = 5.2
    for sx in (-1, 1):
        p = cyl('post', .2, 5.2, (sx * 2.3, .3, 2.6 + .05), st, r2=.17, seg=8); wmark(p, .25, .25, .3, 23, rust_c='#8a5a3a', rust2_c='#6a4028', dust_c='#a0a094', sill=1.5); m.add(p)
        m.add(box('foot', (.7, .7, .25), (sx * 2.3, .3, .125), mm('conc', VC['concrete']), bevel=.04, segs=1))
        m.add(rod((sx * 2.3, .3, 3.0), (sx * 2.3, .0, zc - H_ / 2 - .05), .06, st_d, seg=5))
    for z in (zc - H_ / 2 - .08, zc + H_ / 2 + .08): m.add(box('beam', (W_ + .3, .14, .14), (0, 0, z), st_d, bevel=.02, segs=1))
    # backing + panel (3 sheets; the right one hangs torn)
    m.add(box('back', (W_, .08, H_), (0, .08, zc), mm('back', '#5c5f5c'), bevel=.01, segs=1))
    sh = [mm('sky', '#9db8c4'), mm('sky2', '#c8c0a0'), mm('dune', '#c9a56a'), mm('dune2', '#b5895a'), mm('sun', '#e0b24a'), mm('pan', '#35527a'), mm('pan2', '#4a6a9a'), mm('mnt', '#7d6a58')]
    m.add(box('sky', (W_ - .14, .03, H_ - .1), (0, -.0, zc), sh[0], bevel=0, segs=1))
    m.add(box('sky_b', (W_ - .14, .031, H_ * .45), (0, -.0, zc + H_ * .25), sh[1], bevel=0, segs=1))
    m.add(cyl('sun', .6, .03, (-1.4, -.015, zc + .3), sh[4], seg=16, rot=(PI / 2, 0, 0)))
    m.add(sign_poly(m, [(-3, 0), (-1.6, .5), (-.6, .15), (.9, .7), (2.2, .2), (3, .45), (3, 0)], .032, (0, -.0, zc - H_ / 2 + .05), sh[7]))
    m.add(sign_poly(m, [(-2.93, 0), (-1.0, .35), (.5, .12), (2.0, .3), (2.93, .1), (2.93, 0)], .034, (0, .0, zc - H_ / 2 + .05), sh[2]))
    for i in range(5):   # little solar-panel field in the foreground
        m.add(box('pnl', (.55, .036, .3), (-1.0 + i * .75, -.0, zc - H_ / 2 + .42 - (i % 2) * .05), sh[5], rot=(0, 0, 0), bevel=0, segs=1))
        m.add(box('pnlf', (.5, .04, .24), (-1.0 + i * .75, -.0, zc - H_ / 2 + .42 - (i % 2) * .05), sh[6], bevel=0, segs=1))
    m.add(box('tear', (1.7, .05, 1.1), (W_ / 2 - .85, -.02, zc + H_ / 2 - .65), mm('torn', '#3e4244'), rot=(0, 0, .0), bevel=0, segs=1))   # missing corner
    m.add(box('flap', (1.2, .035, .8), (W_ / 2 - 1.2, .02, zc + H_ / 2 - 1.1), sh[1], rot=(.0, .55, -.35), bevel=0, segs=1))
    m.add(box('frame_l', (.1, .06, H_ + .1), (-W_ / 2 - .02, -.03, zc), st_d, bevel=0, segs=1)); m.add(box('frame_r', (.1, .06, H_ + .1), (W_ / 2 + .02, -.03, zc), st_d, bevel=0, segs=1))
    # catwalk + rail + lamp arms
    m.add(box('walk', (W_ + .3, .7, .05), (0, -.4, zc - H_ / 2 - .2), mm('walk', VC['steel']), bevel=0, segs=1))
    m.add(rod((-W_ / 2 - .1, -.75, zc - H_ / 2 + .35), (W_ / 2 + .1, -.75, zc - H_ / 2 + .35), .025, st_d, seg=4))
    for sx in (-1, 1): m.add(rod((sx * (W_ / 2 + .1), -.75, zc - H_ / 2 - .2), (sx * (W_ / 2 + .1), -.75, zc - H_ / 2 + .35), .025, st_d, seg=4))
    for x in (-2.0, 0.0, 2.0):
        m.add(rod((x, -.05, zc + H_ / 2 + .1), (x, -.85, zc + H_ / 2 + .55), .03, st_d, seg=4)); m.add(box('lamp', (.3, .22, .14), (x, -.95, zc + H_ / 2 + .55), mm('lamp', '#5b6166'), bevel=.03, segs=1))
    # little roof solar panel that once powered the lights
    m.add(box('sp', (1.4, .9, .05), (-2.0, -.5, zc + H_ / 2 + .35), mm('spf', VC['alu']), rot=(-.45, 0, 0), bevel=0, segs=1)) if False else None
    m.collider = [(-2.3, .3, .35), (2.3, .3, .35)]; m.tags = ['sign', 'deco']; m.meta.update(h=7.0)

@model('Power_Pole')
def _(m):
    mm = Mats(m.name); wd_ = '#6f5a43'; mw = mm('wood', wd_); wd2 = mm('wood2', '#5a4733'); ins = mm('ins', '#8aa09a'); iron = mm('iron', VC['steel_d']); wire = mm('wire', '#1d1f21')
    p = lathe('pole', [(.2, 0), (.17, 2), (.14, 5), (.115, 8.6), (.1, 9.0)], (0, 0, 0), mw, seg=8, smooth=True)
    for v in p.data.vertices: t = v.co.z / 9.0; v.co.x += .12 * t * t; v.co.y += .05 * t
    wmark(p, .2, .3, .5, 25, rust_c='#7a6a52', rust2_c='#5a4a36', dust_c='#a89a7c', dirt_c='#4a3a2a', sill=2.2); m.add(p)
    lean = lambda z: (.12 * (z / 9.0) ** 2, .05 * z / 9.0)
    def arm(z, w_, n_ins):
        ox, oy = lean(z)
        m.add(box('arm', (w_, .12, .13), (ox, oy, z), wd2, bevel=.02, segs=1))
        for sx in (-1, 1): m.add(rod((ox + sx * .2, oy, z - .02), (ox + sx * w_ * .42, oy, z - .55), .035, wd2, seg=4))
        xs = [(-1 + 2 * i / (n_ins - 1)) * (w_ / 2 - .1) for i in range(n_ins)]
        for x in xs:
            m.add(cyl('ins', .055, .16, (ox + x, oy, z + .16), ins, r2=.045, seg=6)); m.add(cyl('ins2', .08, .05, (ox + x, oy, z + .1), ins, seg=6)); m.add(cyl('ins3', .03, .1, (ox + x, oy, z + .28), ins, seg=5))
        return [(ox + x, oy, z + .3) for x in xs]
    tops = arm(8.5, 2.4, 3) + arm(7.5, 1.8, 2)
    ox, oy = lean(9.0); m.add(cyl('tip_ins', .045, .2, (ox, oy, 9.1), ins, seg=6))
    for (x, y, z) in tops:
        for sgn in (-1, 1):
            pts = []
            for i in range(9):
                t = i / 8; pts.append((x, y + sgn * 4.0 * t, z - .9 * (1 - (1 - t) ** 2)))
            m.add(tube('wire', pts, [.014] * 9, wire, seg=3, smooth=False))
    tb = lathe('xfmr', [(.0, 0), (.3, .02), (.34, .1), (.34, .8), (.3, .88), (.0, .9)], (.5, -.12, 6.0), mm('xfmr', '#7c8a84'), seg=10, smooth=True); wmark(tb, .3, .3, 0, 27, rust_c='#8a5a3a', rust2_c='#6a4028', dust_c='#a0a094', sill=-9); m.add(tb)
    m.add(cyl('bush', .04, .18, (.5, -.12, 6.99), ins, seg=5)); m.add(box('bracket', (.55, .08, .12), (.3, -.04, 6.6), iron, bevel=0, segs=1))
    m.add(rodpts([(.0, 0, 6.9), (.0, .15, 7.4), (.0, .25, 7.9)], .012, wire, seg=3)) if False else None
    for i in range(5): m.add(box('step', (.28, .035, .035), (.04, -.17, 1.5 + i * .35), iron, rot=(0, 0, .0), bevel=0, segs=1)) if False else None
    m.add(box('plate', (.18, .02, .26), (0, -.2, 2.6), mm('plate', '#c9c6b0'), bevel=0, segs=1))
    m.collider = [(0, 0, .25)]; m.tags = ['deco', 'tower']; m.meta.update(h=9.2)

@model('Transformer_Box')
def _(m):
    mm = Mats(m.name); gc = '#4f6a52'; mp = mm('paint', gc); dk = mm('dark', '#2d3235')
    m.add(box('pad', (1.7, 1.4, .14), (0, 0, .07), mm('conc', VC['concrete']), bevel=.03, segs=1))
    b = box('body', (1.3, 1.0, 1.28), (0, 0, .78), mp, bevel=.05, segs=2, taper=(.92, .9)); wmark(b, .3, .45, .5, 29, rust_c='#8a5a3a', rust2_c='#6a4028', dust_c=mix(gc, VC['dust'], .55), sill=.7); m.add(b)
    m.add(box('top', (1.36, 1.06, .08), (0, 0, 1.45), mm('top', '#3f5642'), bevel=.025, segs=1))
    for sx in (-1, 1):
        m.add(box('door', (.6, .03, 1.0), (sx * .31, -.5, .8), mm('door', mix(gc, '#000000', .1)), bevel=.01, segs=1))
        m.add(box('dh', (.05, .05, .2), (sx * .06, -.53, .8), S('chrome'), bevel=0, segs=1))
        for i in range(5): m.add(box('vent', (.4, .02, .025), (sx * .31, -.52, .36 + i * .05), dk, bevel=0, segs=1))
    m.add(box('seam', (.015, .03, 1.0), (0, -.51, .8), dk, bevel=0, segs=1))
    pl = [(-.14, -.08), (.14, -.08), (0, .17)]
    m.add(prism('warn', pl, .02, (.0, -.5, 1.12), mm('warn', VC['amber']), rot=(PI / 2, 0, 0)))
    m.add(box('boltx', (.05, .02, .08), (0, -.53, 1.12), dk, bevel=0, segs=1)) if False else None
    for sx in (-1, 1): m.add(cyl('cond', .06, .9, (sx * .5, .55, .6), mm('conduit', VC['steel']), seg=6)); m.add(rodpts([(sx * .5, .55, 1.05), (sx * .5, .75, 1.3), (sx * .5, 1.3, 1.3)], .045, mm('conduit', VC['steel']), seg=5)) if sx > 0 else None
    m.add(box('stripe', (1.0, .02, .16), (0, -.51, .25), mm('graf', '#b5703a'), bevel=0, segs=1))
    m.collider = [(0, 0, .85)]; m.tags = ['junk', 'deco']; m.meta.update(h=1.5)

@model('Hydrant')
def _(m):
    mm = Mats(m.name); rc = '#a63a32'; mp = mm('paint', rc)
    prof = [(.2, 0), (.21, .04), (.17, .08), (.14, .12), (.14, .55), (.17, .6), (.16, .65), (.12, .7), (.12, .75), (.15, .78), (.1, .82), (.07, .85)]
    b = lathe('body', prof, (0, 0, 0), mp, seg=10, smooth=True); wmark(b, .3, .35, .5, 31, rust_c='#8a5030', rust2_c='#6a3a24', dust_c='#c0a88c', dirt_c='#5a4a3a', sill=.3); m.add(b)
    for sx in (-1, 1):
        m.add(cyl('noz', .07, .2, (sx * .2, 0, .42), mp, seg=8, rot=(0, PI / 2, 0))); m.add(cyl('cap', .085, .05, (sx * .31, 0, .42), mm('cap', '#7a2a24'), seg=8, rot=(0, PI / 2, 0)))
    m.add(cyl('pump', .09, .18, (0, -.2, .4), mp, seg=8, rot=(PI / 2, 0, 0))); m.add(cyl('pcap', .105, .05, (0, -.31, .4), mm('cap', '#7a2a24'), seg=8, rot=(PI / 2, 0, 0)))
    m.add(box('nut', (.07, .07, .05), (0, 0, .88), mm('nut', VC['steel_d']), bevel=0, segs=1))
    m.add(tube('chain', [(.2, 0, .43), (.24, .03, .3), (.22, .08, .22), (.1, .13, .28)], [.01] * 4, mm('chain', VC['steel_d']), seg=3))
    m.add(box('stripe', (.0, 0, 0), (0, 0, -5), mp, bevel=0)) if False else None
    m.collider = [(0, 0, .22)]; m.tags = ['junk', 'deco']; m.meta.update(h=.9)

@model('Bin_Street')
def _(m):
    mm = Mats(m.name); bc = '#3f6e4c'; mp = mm('paint', bc); dk = mm('dark', '#2a2c2e')
    b = box('body', (.56, .72, .9), (0, 0, .62), mp, bevel=.05, segs=2, taper=(1.12, 1.06)); wmark(b, .2, .4, .5, 33, rust_c='#6a7a4a', rust2_c='#4a5a34', dust_c=mix(bc, VC['dust'], .5), dirt_c='#4a3f30', sill=.5); m.add(b)
    m.add(box('rim', (.64, .78, .05), (0, 0, 1.1), mm('rim', mix(bc, '#000000', .2)), bevel=.02, segs=1))
    lid = box('lid', (.62, .76, .06), (0, .38, 0), mm('lid', mix(bc, '#000000', .1)), bevel=.025, segs=1)
    lid.data.transform(Matrix.Translation((0, -.38, 0)) @ Matrix.Identity(4)); lid.data.transform(Matrix.Rotation(-1.15, 4, 'X')); lid.data.transform(Matrix.Translation((0, .39, 1.12))); m.add(lid)
    m.add(cyl('axle', .02, .62, (0, .4, .2), dk, seg=5, rot=(0, PI / 2, 0)))
    for sx in (-1, 1): m.add(cyl('wh', .1, .06, (sx * .3, .4, .1), dk, seg=8, rot=(0, PI / 2, 0)))
    m.add(box('handle', (.4, .05, .05), (0, .43, 1.04), dk, bevel=0, segs=1))
    m.add(box('inner', (.46, .6, .02), (0, 0, 1.095), S('cavity'), bevel=0, segs=1))
    for (x, y, z, c) in ((.0, .0, 1.15, '#3a3f45'), (-.12, -.1, 1.2, '#8a8f6a')): sack(m, (x, y, z), mm('bagt' + str(c), c), sc=(.2, .17, .13), seed=int(abs(x * 50)) + 2)
    for (x, y, c) in ((.55, -.3, '#2f3438'), (.75, -.1, '#b8b098'), (.45, .25, '#6a7060')): sack(m, (x, y, .08), mm('spill' + c, c), sc=(.13, .1, .07), seed=int(x * 30))
    m.add(box('can', (.1, .1, .12), (.62, -.55, .06), mm('can', '#8a8f94'), rot=(0, 0, .5), bevel=0, segs=1)); m.add(box('crate', (.2, .02, .26), (-.6, -.35, .02), mm('paper', '#cfc7a8'), rot=(0, 0, .6), bevel=0, segs=1))
    m.collider = [(0, 0, .42)]; m.tags = ['container', 'junk']; m.meta.update(h=1.35, kind='bin')

@model('Hand_Pump')
def _(m):
    mm = Mats(m.name); pc = '#3f5a44'; mp = mm('iron', pc)
    m.add(box('slab', (1.5, 1.3, .14), (0, 0, .07), mm('conc', VC['concrete']), bevel=.03, segs=1))
    m.add(box('curb', (1.36, 1.16, .03), (0, 0, .15), mm('conc2', VC['concrete_d'] if 'concrete_d' in VC else '#74726d'), bevel=0, segs=1)) if False else None
    b = lathe('base', [(.28, .14), (.28, .22), (.2, .3), (.17, .5), (.15, 1.0), (.17, 1.05), (.15, 1.15), (.14, 1.25)], (0, 0, 0), mp, seg=10, smooth=True); wmark(b, .35, .3, .4, 35, rust_c='#8a5a3a', rust2_c='#6a4028', dust_c='#8a8a78', sill=.7); m.add(b)
    m.add(cyl('top', .2, .12, (0, 0, 1.3), mp, seg=10, r2=.14)); m.add(sphere('knob', .09, (0, 0, 1.42), mp, seg=8))
    m.add(tube('spout', [(0, -.1, 1.0), (0, -.3, 1.0), (0, -.5, .95), (0, -.56, .82)], [.07, .06, .055, .05], mp, seg=7))
    m.add(box('lugs', (.16, .1, .24), (0, .2, 1.15), mp, bevel=.02, segs=1))
    hl = box('handle', (.06, 1.15, .06), (0, 0, 0), mm('handle', '#8a6a42'), bevel=.015, segs=1); hl.data.transform(Matrix.Translation((0, .4, 0))); hl.data.transform(Matrix.Rotation(.5, 4, 'X')); hl.data.transform(Matrix.Translation((0, .15, 1.2))); m.add(hl)
    m.add(sphere('cw', .1, (0, .65, 1.07), mp, seg=8)) if False else None
    m.add(cyl('pin', .03, .3, (0, .2, 1.18), mm('pin', VC['steel_d']), seg=6, rot=(0, PI / 2, 0)))
    # bucket + water puddle + stone trough
    m.add(cyl('bucket', .17, .3, (.0, -.58, .29), mm('bucket', '#7a8288'), r2=.2, seg=10)); m.add(cyl('water', .18, .02, (.0, -.58, .42), mm('water', VC['glass']), seg=10))
    m.add(blob('puddle', .4, (0, -.62, .165), mm('puddle', '#5a8aa0'), subdiv=2, noise=.12, seed=3, scale=(1.1, 1.0, .02), smooth=True))
    m.add(rod((.2, -.58, .42), (.22, -.58, .55), .008, mm('bh', VC['steel_d']), seg=3)) if False else None
    m.collider = [(0, 0, .45)]; m.tags = ['water']; m.meta.update(h=1.55, kind='water_pump')

@model('Windmill')
def _(m):
    mm = Mats(m.name); gal = mm('gal', '#8e969b'); gd = mm('gal_d', '#6c747a'); H0, H1 = .0, 6.6; b0, b1 = .95, .3
    m.add(box('base', (2.6, 2.6, .2), (0, 0, .1), mm('conc', VC['concrete']), bevel=.04, segs=1))
    def leg_pos(sx, sy, z): t = z / H1; w_ = b0 + (b1 - b0) * t; return (sx * w_, sy * w_, z + .2)
    for sx in (-1, 1):
        for sy in (-1, 1):
            m.add(rod(leg_pos(sx, sy, 0), leg_pos(sx, sy, H1), .055, gal, seg=5, r2=.04))
    levels = [0, 1.6, 3.0, 4.3, 5.5, H1]
    for a, b in zip(levels, levels[1:]):
        for (sx, sy, tx, ty) in ((1, 1, -1, 1), (-1, 1, -1, -1), (-1, -1, 1, -1), (1, -1, 1, 1)):
            p0, p1 = leg_pos(sx, sy, a), leg_pos(tx, ty, a)
            m.add(rod(p0, p1, .022, gd, seg=3))
            m.add(rod(leg_pos(sx, sy, a), leg_pos(tx, ty, b), .017, gd, seg=3)); m.add(rod(leg_pos(tx, ty, a), leg_pos(sx, sy, b), .017, gd, seg=3))
    zt = H1 + .2
    m.add(box('platform', (.75, .75, .07), (0, 0, zt + .03), gd, bevel=0, segs=1))
    # head: gearbox + wheel hub + tail boom
    m.add(box('gear', (.34, .8, .36), (0, -.05, zt + .3), mm('gear', '#5b6368'), bevel=.06, segs=2)); m.add(cyl('hub', .2, .4, (0, -.55, zt + .35), mm('hub', '#7d6a50'), seg=10, rot=(PI / 2, 0, 0)))
    m.add(rod((0, .3, zt + .35), (0, 3.2, zt + .38), .045, gal, seg=5))
    vane = prism('vane', [(0, 0), (.0, .0)], .0, (0, 0, 0), gal) if False else None
    fin = [(0, 0), (1.15, 0), (1.35, .85), (.1, 1.0)]
    v = prism('vane', [(-0.0, -.45), (1.05, -.6), (1.15, .5), (.0, .45)] , .035, (0, 0, 0), mm('vane', '#a8493a'), rot=(0, PI / 2, 0))
    bake_xf(v); v.data.transform(Matrix.Translation((0, 2.55, zt + .6))); wmark(v, .3, .3, 0, 37, rust_c='#7a3a2a', rust2_c='#5a2a20', dust_c='#c0a898', sill=-9); m.add(v)
    # wheel (axis along Y), centre in front of the hub
    cy, cz, Rw = -.78, zt + .35, 1.55
    ring_o = tube('ring_o', [(Rw * math.cos(a), cy, cz + Rw * math.sin(a)) for a in [i * 2 * PI / 16 for i in range(17)]], [.03] * 17, gd, seg=4)
    ring_i = tube('ring_i', [(.55 * math.cos(a), cy, cz + .55 * math.sin(a)) for a in [i * 2 * PI / 12 for i in range(13)]], [.025] * 13, gd, seg=4)
    m.add(ring_o, ring_i)
    for i in range(18):
        a = i * 2 * PI / 18
        bl = box('bl', (.19, .03, 1.0), (0, 0, 1.05), mm('blade', '#a2a9ad'), rot=(0, .45, 0), bevel=0, segs=1); bake_xf(bl)
        bl.data.transform(Matrix.Translation((0, cy, cz)) @ Matrix.Rotation(a, 4, 'Y')); m.add(bl)
        if i % 3 == 0: m.add(rod((0, cy, cz), (Rw * .98 * math.sin(a), cy, cz + Rw * .98 * math.cos(a)), .012, gd, seg=3))
    # pump rod, tank + trough
    m.add(rod((0, 0, 0.35), (0, 0, zt + .2), .03, mm('rodc', VC['steel_d']), seg=4))
    m.add(cyl('pump', .12, .8, (0, 0, .6), mm('pump', '#6a7a70'), seg=8)); m.add(rodpts([(.1, 0, .5), (.5, 0, .5), (.9, -.3, .45)], .05, mm('pipe', VC['galv']), seg=5))
    m.add(box('trough', (1.4, .6, .3), (1.3, -.5, .35), mm('trough', '#7a8288'), bevel=.03, segs=1)); m.add(box('tw', (1.28, .48, .02), (1.3, -.5, .5), mm('water', '#5a8aa0'), bevel=0, segs=1))
    m.add(rod((0, .0, zt + .75), (0, .0, zt + 1.1), .02, gd, seg=3)) if False else None
    m.collider = [(0, 0, .95)]; m.tags = ['tower', 'water']; m.meta.update(h=8.3, kind='windmill')

# ============================================================================ solar & infrastructure
def solar_panel(m, mm, M, w_=1.7, h_=1.0, ncol=6, nrow=8, dust=.5, cracked=False, seed=1, frame_c=None, cell_c=None):
    """A PV module built flat in local XY (face +Z), then moved by 4x4 matrix M (tilt + position). Frame, backsheet, blue cell face, grid lines."""
    obs = []; fr = mm('alu', frame_c or VC['alu']); cell = mm('cell', cell_c or VC['cell']); ln = mm('cline', VC['cell_line']); back = mm('back', '#cdd2d3')
    obs.append(box('back', (w_, h_, .03), (0, 0, 0), back, bevel=0, segs=1))
    for sy in (-1, 1): obs.append(box('fl', (w_, .04, .05), (0, sy * (h_ / 2 - .02), .012), fr, bevel=0, segs=1))
    for sx in (-1, 1): obs.append(box('fs', (.04, h_ - .08, .05), (sx * (w_ / 2 - .02), 0, .012), fr, bevel=0, segs=1))
    face = box('face', (w_ - .08, h_ - .08, .014), (0, 0, .022), cell, bevel=0, segs=1); obs.append(face)
    for i in range(1, ncol): obs.append(box('lv', (.007, h_ - .1, .004), (-(w_ - .08) / 2 + (w_ - .08) * i / ncol, 0, .03), ln, bevel=0, segs=1))
    for j in range(1, nrow): obs.append(box('lh', (w_ - .1, .006, .004), (0, -(h_ - .08) / 2 + (h_ - .08) * j / nrow, .03), ln, bevel=0, segs=1))
    if cracked:
        rnd = random.Random(seed); c0 = (rnd.uniform(-.3, .3), rnd.uniform(-.15, .15))
        for i in range(8):
            a = i * PI / 4 + rnd.random() * .4; L_ = .25 + rnd.random() * .35
            obs.append(box('crk', (L_, .008, .004), (c0[0] + math.cos(a) * L_ / 2, c0[1] + math.sin(a) * L_ / 2, .031), mm('crack', '#e4ecef'), rot=(0, 0, a), bevel=0, segs=1))
    wmark(face, 0, dust, 0, seed, dust_c='#8fa0b4', sill=-9, da=.38)
    xform_all(obs, M)
    for o in obs: m.add(o)
    return obs

def tilt_M(origin, theta, s_center, u=0.0, lift=.03):
    """matrix placing a panel (centre at slope distance s_center from `origin` along the slope, lateral offset u), tilted by theta about X (face toward -Y)."""
    c, s = math.cos(theta), math.sin(theta); n = Vector((0, -s, c))
    p = Vector(origin) + Vector((u, s_center * c, s_center * s)) + n * lift
    return Matrix.Translation(p) @ Matrix.Rotation(theta, 4, 'X')

@model('Solar_Panel_Array')
def _(m):
    mm = Mats(m.name); th = math.radians(28); pw, ph, gap = 1.7, 1.0, .03; O = (0, -1.0, .62)
    gal = mm('gal', VC['galv']); gal_d = mm('gal_d', '#6e767b'); conc = mm('conc', VC['concrete'])
    for r in range(2):
        for c in range(3):
            solar_panel(m, mm, tilt_M(O, th, r * (ph + gap) + ph / 2, (c - 1) * (pw + gap)), pw, ph, dust=.35 if (r, c) != (0, 2) else .6, cracked=(r, c) == (1, 0), seed=3 + r * 3 + c)
    S_tot = 2 * ph + gap; cs, sn = math.cos(th), math.sin(th)
    def pt(s, u, off=-.06): return (u, O[1] + s * cs - off * sn * 0 + (-sn) * off, O[2] + s * sn + cs * off)
    for s_ in (.45, S_tot - .45):
        m.add(box('rail', (5.45, .06, .06), pt(s_, 0), gal, rot=(th, 0, 0), bevel=0, segs=1))
    for u in (-2.2, -.73, .73, 2.2):
        for s_ in (.45, S_tot - .45):
            x, y, z = pt(s_, u, -.1)
            leg = box('leg', (.07, .07, z), (x, y, z / 2), gal_d, bevel=0, segs=1); wmark(leg, .25, .2, .3, 3, rust_c='#8a5a3a', rust2_c='#6a4028', dust_c='#a8a898', sill=.6); m.add(leg)
            m.add(box('foot', (.26, .26, .12), (x, y, .06), conc, bevel=.02, segs=1))
        fx = pt(.45, u, -.1); rx = pt(S_tot - .45, u, -.1)
        m.add(rod((fx[0], fx[1], fx[2] * .4), (rx[0], rx[1], rx[2] - .1), .022, gal_d, seg=4))
    # combiner box + cables
    bxp = pt(S_tot - .45, .73, -.1)
    m.add(box('comb', (.34, .14, .46), (bxp[0] + .35, bxp[1] + .12, .95), mm('comb', '#6f7a78'), bevel=.02, segs=1))
    m.add(box('combd', (.26, .02, .36), (bxp[0] + .35, bxp[1] + .045, .95), mm('combd', '#575f5e'), bevel=0, segs=1))
    cab = mm('cable', '#1d1f21')
    m.add(tube('cab1', [(.5, O[1] + S_tot * cs - .1, O[2] + S_tot * sn - .2), (.55, bxp[1] + .1, 1.3), (bxp[0] + .35, bxp[1] + .12, 1.2)], [.016] * 3, cab, seg=3))
    m.add(tube('cab2', [(bxp[0] + .35, bxp[1] + .12, .72), (bxp[0] + .5, bxp[1] + .3, .1), (bxp[0] + 1.6, bxp[1] + .8, .03), (bxp[0] + 2.4, bxp[1] + .9, .03)], [.02] * 4, cab, seg=3))
    for u in (-1.7, -.0, 1.7): m.add(tube('cab3', [(u - .1, O[1] + 1.0 * cs, O[2] + 1.0 * sn - .12), (u + .1, O[1] + 1.2 * cs, O[2] + 1.2 * sn - .35), (u + .3, O[1] + 1.4 * cs, O[2] + 1.4 * sn - .1)], [.012] * 3, cab, seg=3))
    m.collider = [(-1.7, .05, .55), (0, .05, .55), (1.7, .05, .55)]; m.tags = ['deco', 'solar']; m.meta.update(h=1.7, kind='solar')

@model('Solar_Roof_Panel')
def _(m):
    mm = Mats(m.name); th = math.radians(16); gal = mm('gal', VC['galv']); conc = mm('conc', VC['concrete']); O = (0, -.7, .25)
    for c in (-1, 1): solar_panel(m, mm, tilt_M(O, th, .85, c * .53, lift=.0), 1.0, 1.7, ncol=6, nrow=10, dust=.3, cracked=(c == 1), seed=40 + c)
    cs, sn = math.cos(th), math.sin(th)
    for s_ in (.3, 1.4):
        y = O[1] + s_ * cs; z = O[2] + s_ * sn
        m.add(box('rail', (2.25, .05, .05), (0, y, z - .05), gal, rot=(th, 0, 0), bevel=0, segs=1))
        for u in (-1.0, 0, 1.0): m.add(box('stand', (.05, .05, z - .06), (u, y, (z - .06) / 2 + 0.0), gal, bevel=0, segs=1))
    for u in (-1.0, 0, 1.0):
        m.add(box('ball', (.4, .24, .14), (u, O[1] + .25, .08), conc, bevel=.02, segs=1)); m.add(box('ball2', (.4, .24, .14), (u, O[1] + 1.55, .08), conc, bevel=.02, segs=1))
    m.add(box('base', (2.5, 2.1, .04), (0, .1, .02), mm('mem', '#4a4d50'), bevel=0, segs=1)) if False else None
    m.add(tube('cable', [(1.0, .6, .5), (1.2, .8, .2), (1.4, 1.2, .04), (1.9, 1.3, .03)], [.015] * 4, mm('cable', '#1d1f21'), seg=3))
    m.collider = []; m.tags = ['deco', 'solar']; m.meta.update(h=.9, kind='solar')

@model('Solar_Water_Heater')
def _(m):
    mm = Mats(m.name); th = math.radians(32); gal = mm('gal', VC['galv']); gal_d = mm('gal_d', '#6e767b'); cu = mm('copper', VC['copper']); tank_c = '#dcd9cd'
    cs, sn = math.cos(th), math.sin(th); O = (0, -.55, .42)
    obs = []
    fr = mm('frame', '#b9bdbf'); gl = mm('glass', '#243752'); 
    M = tilt_M(O, th, .6, 0, lift=.04); obs = [box('cf', (1.95, 1.2, .09), (0, 0, 0), fr, bevel=0, segs=1), box('abs', (1.82, 1.07, .02), (0, 0, .05), gl, bevel=0, segs=1)]
    for i in range(7): obs.append(box('tube', (1.76, .035, .012), (0, -.46 + i * .153, .062), cu, bevel=0, segs=1))
    for i in range(6): obs.append(box('hd', (.03, 1.0, .01), (-.75 + i * .3, 0, .064), mm('hdr', '#cfa070'), bevel=0, segs=1)) if False else None
    wmark(obs[1], 0, .35, 0, 51, dust_c='#8a98a8', sill=-9, da=.35)
    obs.append(box('gl', (.04, 1.1, .02), (-.5, 0, .066), mm('shine', '#5a78a0'), rot=(0, 0, .0), bevel=0, segs=1))
    xform_all(obs, M); [m.add(o) for o in obs]
    ty = O[1] + 1.15 * cs + .12; tz = O[2] + 1.15 * sn + .42
    tk = lathe('tank', [(0, -.9), (.15, -.88), (.24, -.82), (.27, -.7), (.27, .7), (.24, .82), (.15, .88), (0, .9)], (0, 0, 0), mm('tank', tank_c), seg=14, smooth=True)
    tk.data.transform(Matrix.Rotation(PI / 2, 4, 'Y')); tk.data.transform(Matrix.Translation((0, ty, tz))); wmark(tk, .15, .5, .0, 53, rust_c='#8a5a3a', rust2_c='#6a4028', dust_c='#b8b098', sill=-9); m.add(tk)
    for u in (-.55, .55):
        m.add(box('saddle', (.08, .3, .22), (u, ty, tz - .24), gal_d, bevel=0, segs=1))
        for sy in (-1, 1): pass
    m.add(box('cap', (.1, .3, .05), (.95, ty, tz), gal_d, bevel=0, segs=1)) if False else None
    # frame legs
    for u in (-.85, .85):
        y0, z0 = O[1] + .08 * cs, O[2] + .08 * sn; y1, z1 = O[1] + 1.15 * cs, O[2] + 1.15 * sn
        m.add(box('legF', (.05, .05, z0 - .03), (u, y0, (z0 - .03) / 2), gal_d, bevel=0, segs=1)); m.add(box('legR', (.05, .05, z1 - .03), (u, y1, (z1 - .03) / 2), gal_d, bevel=0, segs=1))
        m.add(rod((u, y0, .12), (u, y1, z1 - .1), .016, gal_d, seg=3)); m.add(box('foot', (.2, .2, .04), (u, y0, .02), gal_d, bevel=0, segs=1)); m.add(box('foot', (.2, .2, .04), (u, y1, .02), gal_d, bevel=0, segs=1))
    # copper pipes
    m.add(rodpts([(-.9, O[1] + 1.1 * cs - .1, O[2] + 1.1 * sn + .1), (-.9, ty - .05, tz - .3), (-.62, ty, tz - .27)], .02, cu, seg=4)) if False else None
    m.add(rodpts([(.88, O[1] + 1.05 * cs, O[2] + 1.05 * sn + .12), (.93, ty - .15, tz - .35), (.5, ty, tz - .24)], .02, cu, seg=4))
    m.add(rodpts([(-.88, O[1] + .15 * cs, O[2] + .15 * sn + .08), (-1.0, O[1] + .5, .5), (-1.0, ty, tz - .2), (-.6, ty, tz - .27)], .02, cu, seg=4))
    m.add(cyl('exp', .08, .35, (1.15, ty - .05, tz - .1), mm('exp', '#b5b8b8'), seg=8)); m.add(rodpts([(1.15, ty - .05, tz + .1), (1.15, ty - .05, tz + .3), (.95, ty, tz + .3)], .015, cu, seg=4))
    m.collider = [(0, .3, .8)]; m.tags = ['deco', 'solar']; m.meta.update(h=1.9, kind='solar')

@model('Generator_Large')
def _(m):
    mm = Mats(m.name); yc = '#c3a13a'; mp = mm('paint', yc); dk = mm('dark', '#2d3033'); st = mm('steel', VC['steel_d'])
    m.add(box('skid', (3.2, 1.3, .22), (0, 0, .11), st, bevel=.03, segs=1))
    for sx in (-1, 1): m.add(box('pocket', (.3, 1.4, .12), (sx * 1.0, 0, .06), dk, bevel=0, segs=1))
    m.add(box('tank', (3.0, 1.2, .28), (0, 0, .36), mm('tank', '#3a3e41'), bevel=.05, segs=1))
    h = box('hous', (2.9, 1.1, 1.2), (0, 0, 1.1), mp, bevel=.07, segs=2, taper=(.96, .94)); wmark(h, .3, .5, .6, 61, rust_c='#8a5a30', rust2_c='#6a4020', dust_c=mix(yc, VC['dust'], .5), dirt_c='#5a4a30', sill=.9); m.add(h)
    m.add(box('roofp', (2.78, 1.0, .06), (0, 0, 1.72), mm('roofp', mix(yc, '#000000', .2)), bevel=.02, segs=1))
    # front doors (-y side): 4 panels, one swung open
    for i in range(5): m.add(box('seam', (.018, .02, 1.05), (-1.3 + i * .65, -.555, 1.1), dk, bevel=0, segs=1)) if i != 0 else None
    m.add(box('cavity', (.62, .03, 1.0), (-.325 + .65 * 0 + .0, -.555, 1.1), S('cavity'), bevel=0, segs=1))
    d = box('door', (.62, .04, 1.0), (0, 0, 0), mp, bevel=.02, segs=1); d.data.transform(Matrix.Translation((.31, 0, 0))); d.data.transform(Matrix.Rotation(1.7, 4, 'Z')); d.data.transform(Matrix.Translation((-.64, -.56, 1.1))); m.add(d)
    for i in range(4): m.add(box('louv', (.5, .02, .035), (.65 + .0, -.56, .8 + i * .08), dk, bevel=0, segs=1))
    m.add(box('panel', (.52, .03, .36), (1.0 + .0, -.56, 1.35), dk, bevel=0, segs=1)); m.add(box('pscr', (.36, .02, .14), (1.0, -.58, 1.43), mm('scr', '#4a5e5a'), bevel=0, segs=1))
    for i in range(3): m.add(cyl('knob', .035, .03, (.82 + i * .18, -.58, 1.25), mm('knob', '#a8453b'), seg=6, rot=(PI / 2, 0, 0)))
    for i in range(2): m.add(box('hd', (.03, .04, .14), (-.95 + i * .0 + 1.0 * i, -.58, 1.1), S('chrome'), bevel=0, segs=1))
    # radiator end + fan guard (+x)
    m.add(box('rad', (.2, 1.0, 1.0), (1.55, 0, 1.0), dk, bevel=.03, segs=1))
    for i in range(7): m.add(box('slat', (.04, .96, .03), (1.66, 0, .6 + i * .12), mm('slat', '#4a5054'), bevel=0, segs=1))
    # exhaust: silencer + stack
    m.add(cyl('muf', .2, .85, (-.6, 0, 2.0), mm('muf', '#4a4038'), seg=10, rot=(0, PI / 2, 0))); m.add(rodpts([(-1.0, 0, 2.0), (-1.2, 0, 2.2), (-1.2, 0, 2.8)], .07, mm('pipe', '#3d352f'), seg=6)); m.add(cyl('cap', .13, .06, (-1.2, 0, 2.86), mm('pipe', '#3d352f'), r2=.07, seg=6))
    m.add(tube('lift', [(.6 + .12 * math.cos(a), 0, 1.78 + .12 * math.sin(a) + .12) for a in [i * PI / 4 for i in range(9)]], [.018] * 9, st, seg=4))
    m.add(box('batt', (.5, .22, .3), (-1.25, .0, .53), mm('batt', '#3d4a52'), bevel=.02, segs=1)) if False else None
    m.add(tube('cable', [(1.0, -.6, .5), (1.1, -1.0, .2), (1.8, -1.3, .05), (2.4, -1.2, .03)], [.04] * 4, mm('cable', '#1d1f21'), seg=5))
    m.add(box('plate', (.3, .02, .18), (.1, -.57, .9), mm('plate', '#cfc9b0'), bevel=0, segs=1)); m.add(box('warn', (.2, .02, .2), (-.6, -.57, 1.5), mm('warn', VC['amber']), bevel=0, segs=1))
    m.collider = [(-.9, 0, .8), (0, 0, .8), (.9, 0, .8)]; m.tags = ['junk', 'deco']; m.meta.update(h=2.9, kind='generator')

@model('Satellite_Dish')
def _(m):
    mm = Mats(m.name); wc = '#d4d0c2'; mpole = mm('pole', VC['galv'])
    m.add(box('base', (.9, .9, .3), (0, 0, .15), mm('conc', VC['concrete']), bevel=.03, segs=1))
    p = pole(m, mpole, .06, .05, 1.8, (0, 0, .3), seg=8); wmark(p, .25, .2, .3, 63, rust_c='#8a5a3a', rust2_c='#6a4028', dust_c='#a0a094', sill=1.0); m.add(p)
    prof_o = [(0, 0), (.25, .03), (.5, .12), (.75, .27), (.95, .42), (1.0, .46)]
    d = lathe('dish', prof_o + [(1.0, .5)] + [(r * .98, z + .045) for (r, z) in reversed(prof_o[:-1])], (0, 0, 0), mm('dish', wc), seg=16, smooth=True, closed=True)
    wmark(d, .2, .5, 0, 65, rust_c='#8a6a4a', rust2_c='#6a4a30', dust_c='#c0b498', sill=-9)
    dc = Vector((0, 0, 0)); T = Matrix.Translation((0, -.05, 2.15)) @ Matrix.Rotation(math.radians(55), 4, 'X') @ Matrix.Translation((0, 0, -.05))
    d.data.transform(T); m.add(d)
    ax = (T.to_3x3() @ Vector((0, 0, 1))).normalized(); c0 = T @ Vector((0, 0, 0)); tip = c0 + ax * 1.0
    m.add(rod(tuple(c0 + ax * .1), tuple(tip), .018, mm('arm', VC['steel_d']), seg=4)); m.add(box('lnb', (.1, .1, .14), tuple(tip), mm('lnb', '#3a3f44'), rot=(math.radians(55), 0, 0), bevel=.02, segs=1))
    m.add(box('mount', (.2, .14, .14), (0, .05, 2.1), mm('mount', VC['steel_d']), bevel=0, segs=1)); m.add(rod((0, .05, 2.05), (0, -.05, 2.2), .03, mm('mount', VC['steel_d']), seg=4))
    m.add(tube('cable', [tuple(tip), (tip[0] + .1, tip[1] + .4, tip[2] + .1), (.15, .2, 1.4), (.15, .12, .4), (.5, .1, .3)], [.012] * 5, mm('cable', '#1d1f21'), seg=3))
    m.collider = [(0, 0, .3)]; m.tags = ['deco']; m.meta.update(h=3.3)

@model('Radio_Mast')
def _(m):
    mm = Mats(m.name); red = mm('red', '#a8493a'); wht = mm('white', '#d6d2c4'); st = mm('steel', VC['steel_d']); H = 12.0; r0, r1 = .62, .26
    ang = [PI / 2 + i * 2 * PI / 3 for i in range(3)]
    def P(i, z): r = r0 + (r1 - r0) * (z / H); return (r * math.cos(ang[i]), r * math.sin(ang[i]), z + .3)
    m.add(box('base', (1.9, 1.9, .3), (0, 0, .15), mm('conc', VC['concrete']), bevel=.04, segs=1))
    segs = [0, 2.4, 4.8, 7.2, 9.6, H]
    for i in range(3):
        for k, (a, b) in enumerate(zip(segs, segs[1:])): m.add(rod(P(i, a), P(i, b), .05 - .01 * (a / H), red if k % 2 == 0 else wht, seg=5))
    lv = [0, 1.2, 2.4, 3.6, 4.8, 6.0, 7.2, 8.4, 9.6, 10.8, H]
    for a, b in zip(lv, lv[1:]):
        for i in range(3):
            j = (i + 1) % 3
            m.add(rod(P(i, a), P(j, a), .018, st, seg=3))
            if (int(a / 1.2) + i) % 2 == 0: m.add(rod(P(i, a), P(j, b), .015, st, seg=3))
            else: m.add(rod(P(j, a), P(i, b), .015, st, seg=3))
    for i in range(3): m.add(rod(P(i, H), P((i + 1) % 3, H), .02, st, seg=3))
    # top platform + antennas
    m.add(cyl('plat', .5, .06, (0, 0, H + .32), st, seg=9))
    m.add(rod((0, 0, H + .3), (0, 0, H + 2.2), .035, st, seg=5)); m.add(cyl('lamp', .07, .12, (0, 0, H + 2.28), mm('lamp', '#8a3a34'), seg=6))
    for i, a in enumerate(ang):
        m.add(rod((.3 * math.cos(a), .3 * math.sin(a), H + .35), (.3 * math.cos(a), .3 * math.sin(a), H + 1.6), .018, mm('whip', VC['galv']), seg=4))
    m.add(box('panelA', (.5, .08, .9), (0, -.5, H + .9), mm('panant', '#cfcab8'), bevel=.02, segs=1)); m.add(rod((0, -.4, H + .5), (0, -.2, H + .4), .02, st, seg=4))
    m.add(cyl('dishm', .45, .08, (.0, .6, H - 1.8), mm('dishm', '#d6d2c4'), seg=12, r2=.46, rot=(PI / 2 + .2, 0, 0)))
    # cable ladder, equipment box
    m.add(box('equip', (1.0, .7, 1.3), (1.6, 0, .85), mm('equip', '#5b6a63'), bevel=.04, segs=1)); m.add(box('equipd', (.8, .02, 1.0), (1.6, -.36, .85), mm('equipd', '#4a5851'), bevel=0, segs=1))
    m.add(rodpts([(1.1, 0, 1.3), (.6, 0, 1.6), (.35, 0, 2.0)], .03, mm('cab', '#1d1f21'), seg=4))
    m.collider = [(0, 0, .65), (1.6, 0, .6)]; m.tags = ['tower']; m.meta.update(h=14.6)

# ============================================================================ roads & sidewalk (flat ground tiles, no collider)
def road_tile(m, mm, seed, worn=.5, cracked=False):
    rnd = random.Random(seed)
    asp = mm('asphalt', '#4b4d51'); asp_d = mm('asphalt_d', '#3a3c40'); sand = mm('sand', '#a58f68'); ln_w = mm('line_w', '#cfcbbd'); ln_y = mm('line_y', '#c9a53a')
    a = grid_slab('asph', 7.0, 8.0, .04, 14, 16, asp, loc=(0, 0, 0), jitter=.0015, seed=seed)
    wmark(a, 0, .4 if cracked else .26, .0, seed, dust_c='#a89270', sill=-9, da=.55 if cracked else .4, sc=.7); m.add(a)
    for sx in (-1, 1):
        sh = grid_slab('shoulder', .5, 8.0, .03, 2, 16, sand, loc=(sx * 3.75, 0, 0), jitter=.002, seed=seed + 3 + sx)
        wmark(sh, 0, .3, .0, seed + 4, dust_c='#c0aa7c', sill=-9, da=.5); m.add(sh)
    z = .0415
    # worn tyre tracks
    for x in (-1.35, 1.35): m.add(box('track', (.55, 8.0, .0015), (x, 0, z), mm('track', '#45474b'), bevel=0, segs=1))
    # edge lines (a little broken) + yellow centre dashes
    for sx in (-1, 1):
        y = -4.0
        while y < 4.0 - .01:
            L_ = min(rnd.uniform(1.6, 3.2) if cracked else rnd.uniform(3.0, 5.0), 4.0 - y); gap = rnd.uniform(.25, .9) if cracked else .08
            if not (cracked and rnd.random() < .25): m.add(box('edge', (.13, L_, .005), (sx * 3.15, y + L_ / 2, z + .0025), ln_w, bevel=0, segs=1))
            y += L_ + gap
    for yy in (-3.0, -1.0, 1.0, 3.0):
        if cracked and rnd.random() < .3: continue
        m.add(box('dash', (.14, 1.2, .005), (0, yy, z + .0025), ln_y, bevel=0, segs=1))
    # repair patches / stains
    for i in range(3 if not cracked else 2):
        m.add(box('patch', (rnd.uniform(.7, 1.2), rnd.uniform(1.2, 2.2), .002), (rnd.uniform(-2.2, 2.2), rnd.uniform(-3, 3), z + .0005), asp_d if i % 2 else mm('asphalt_l', '#55575b'), rot=(0, 0, rnd.uniform(-.1, .1)), bevel=0, segs=1))
    for i in range(2): m.add(blob('oil', .4, (rnd.uniform(-1.8, 1.8), rnd.uniform(-3, 3), z), mm('oil', '#34353a'), subdiv=2, noise=.25, seed=seed + i, scale=(1, 1.4, .004), smooth=True))
    if cracked:
        crk = mm('crack', '#222326')
        def crack(x, y, ang, n):
            for k in range(n):
                L_ = rnd.uniform(.5, 1.0); ang += rnd.uniform(-.45, .45)
                if abs(x - math.sin(ang) * L_) > 3.5 or abs(y + math.cos(ang) * L_) > 3.95: break
                m.add(box('crk', (.04, L_, .002), (x + math.sin(-ang) * L_ / 2, y + math.cos(ang) * L_ / 2, z + .0008), crk, rot=(0, 0, ang), bevel=0, segs=1))
                x += -math.sin(ang) * L_; y += math.cos(ang) * L_
                if rnd.random() < .3 and n > 2: crack(x, y, ang + rnd.choice((-1, 1)) * rnd.uniform(.6, 1.1), 3)
        crack(-2.6, -3.9, .15, 8); crack(1.4, 3.9, PI - .25, 7); crack(-.6, -.4, 1.3, 6); crack(2.8, 1.0, 1.9, 5)
        for (x, y, r) in ((.9, -1.9, .55), (-2.0, 2.2, .4), (2.3, -3.2, .3)):
            m.add(blob('rimp', r * 1.25, (x, y, .043), sand, subdiv=2, noise=.18, seed=seed + int(x * 7), scale=(1, 1.15, .006), smooth=True))
            m.add(blob('pot', r, (x, y, .0455), mm('pothole', '#202124'), subdiv=2, noise=.2, seed=seed + int(y * 5), scale=(1, 1.15, .004), smooth=True))
        for (x, y) in ((-3.1, -2.0), (3.0, 2.6), (-2.9, 3.0)): m.add(blob('drift', .7, (x, y, .026), sand, subdiv=2, noise=.25, seed=seed + int(x + y * 3), scale=(.9, 1.5, .022), smooth=True))
    else:
        for (x, y) in ((-3.1, -2.4), (3.1, 2.0)): m.add(blob('drift', .6, (x, y, .026), sand, subdiv=2, noise=.25, seed=seed + int(x + y * 3), scale=(.9, 1.4, .024), smooth=True))

@model('Road_Straight')
def _(m):
    mm = Mats(m.name); road_tile(m, mm, 71); m.collider = []; m.tags = ['ground']; m.meta.update(h=.05, kind='road')

@model('Road_Cracked')
def _(m):
    mm = Mats(m.name); road_tile(m, mm, 83, cracked=True); m.collider = []; m.tags = ['ground']; m.meta.update(h=.05, kind='road')

@model('Sidewalk_Segment')
def _(m):
    mm = Mats(m.name); cc = '#a9a79f'; conc = mm('conc', cc); cb = mm('curb', '#b5b3aa'); jt = mm('joint', '#6f6d68'); sand = mm('sand', '#b09a70')
    s_ = grid_slab('slab', 1.9, 8.0, .12, 4, 16, conc, loc=(-.15, 0, 0), jitter=.0015, seed=5); wmark(s_, 0, .4, .0, 87, dust_c='#c0aa80', sill=-9, da=.6, sc=.8); m.add(s_)
    c = box('curb', (.3, 8.0, .18), (.95, 0, .09), cb, bevel=.035, segs=1); wmark(c, 0, .3, .0, 88, dust_c='#c8b48c', sill=-9, da=.5); m.add(c)
    z = .1215
    for i in range(1, 8): m.add(box('joint', (1.9, .025, .003), (-.15, -4.0 + i * 1.0, z), jt, bevel=0, segs=1))
    m.add(box('joint', (.02, 8.0, .003), (-.15, 0, z), jt, bevel=0, segs=1))
    rnd = random.Random(9); crk = mm('crack', '#4a4944')
    for i in range(4):
        x, y, ang = rnd.uniform(-.9, .6), rnd.uniform(-3.5, 3.5), rnd.uniform(0, PI)
        for k in range(4):
            L_ = rnd.uniform(.3, .6); ang += rnd.uniform(-.5, .5)
            m.add(box('crk', (.025, L_, .002), (x - math.sin(ang) * L_ / 2, y + math.cos(ang) * L_ / 2, z + .0005), crk, rot=(0, 0, ang), bevel=0, segs=1)); x += -math.sin(ang) * L_; y += math.cos(ang) * L_
    for (x, y, sc_) in ((.7, -2.2, .6), (.6, 2.6, .5), (-.8, 0.8, .4)): m.add(blob('drift', .5, (x, y, .125), sand, subdiv=2, noise=.25, seed=int(abs(y) * 10) + 3, scale=(sc_, 1.3, .08), smooth=True))
    m.add(box('chip', (.35, .3, .03), (.5, -3.7, .135), mm('chip', '#9a988f'), rot=(0, 0, .5), bevel=.01, segs=1))
    m.collider = []; m.tags = ['ground']; m.meta.update(h=.18, kind='sidewalk')

# ============================================================================ main
def compress_colors(path):
    """COLOR_0 float32 VEC4 -> uint16 normalized VEC4 (saves ~8 bytes per vertex; glTF core spec allows it)."""
    data = open(path, 'rb').read(); magic, ver, ln = struct.unpack('<III', data[:12]); off = 12; chunks = []
    while off < len(data):
        cl, ct = struct.unpack('<II', data[off:off + 8]); chunks.append([ct, data[off + 8:off + 8 + cl]]); off += 8 + cl
    j = json.loads(chunks[0][1].decode('utf8')); binb = chunks[1][1]
    cacc = set()
    for me in j.get('meshes', []):
        for pr in me['primitives']:
            if 'COLOR_0' in pr['attributes']: cacc.add(pr['attributes']['COLOR_0'])
    bv_conv = {}
    for ai in cacc:
        a = j['accessors'][ai]; bvi = a['bufferView']
        if a['componentType'] == 5126 and a['type'] == 'VEC4' and 'byteStride' not in j['bufferViews'][bvi] and a.get('byteOffset', 0) == 0: bv_conv[bvi] = ai
    newbin = bytearray(); new_views = []
    for i, bv in enumerate(j['bufferViews']):
        raw = bytes(binb[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])
        if i in bv_conv:
            a = j['accessors'][bv_conv[i]]; n = a['count'] * 4; fl = struct.unpack('<%df' % n, raw[:n * 4])
            raw = struct.pack('<%dH' % n, *[max(0, min(65535, int(round(f * 65535)))) for f in fl])
            a['componentType'] = 5123; a['normalized'] = True; a.pop('min', None); a.pop('max', None)
        while len(newbin) % 4: newbin.append(0)
        nv = dict(bv); nv['byteOffset'] = len(newbin); nv['byteLength'] = len(raw); new_views.append(nv); newbin += raw
    while len(newbin) % 4: newbin.append(0)
    j['bufferViews'] = new_views; j['buffers'][0]['byteLength'] = len(newbin)
    js = json.dumps(j, separators=(',', ':')).encode('utf8'); js += b' ' * ((4 - len(js) % 4) % 4)
    out = struct.pack('<II', len(js), chunks[0][0]) + js + struct.pack('<II', len(newbin), chunks[1][0]) + bytes(newbin)
    open(path, 'wb').write(struct.pack('<III', magic, ver, 12 + len(out)) + out)

def post_fix_glb(path):
    """Rename Blender-uniquified empties (Lamp_Light.001 -> Lamp_Light) inside the GLB JSON chunk: the game looks them up by exact name."""
    data = open(path, 'rb').read(); magic, ver, ln = struct.unpack('<III', data[:12]); off = 12; chunks = []
    while off < len(data):
        cl, ct = struct.unpack('<II', data[off:off + 8]); chunks.append([ct, data[off + 8:off + 8 + cl]]); off += 8 + cl
    j = json.loads(chunks[0][1].decode('utf8')); n = 0
    for nd in j.get('nodes', []):
        nm = nd.get('name', '')
        if nm.startswith('Lamp_Light.'): nd['name'] = 'Lamp_Light'; n += 1
    js = json.dumps(j, separators=(',', ':')).encode('utf8'); js += b' ' * ((4 - len(js) % 4) % 4); chunks[0][1] = js
    out = b''.join(struct.pack('<II', len(c[1]), c[0]) + c[1] for c in chunks)
    open(path, 'wb').write(struct.pack('<III', magic, ver, 12 + len(out)) + out)
    return n

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--only', default=''); ap.add_argument('--out', default=OUT)
    ap.add_argument('--rays', type=int, default=12); ap.add_argument('--nobake', action='store_true'); a = ap.parse_args()
    only = [x for x in a.only.split(',') if x]
    new_scene(); models = []
    for name, fn in BUILDERS:
        if only and name not in only: continue
        m = Model('Prop_' + name); fn(m); models.append(m)
    print('built', len(models), 'models')
    if not a.nobake:
        for m in models: bake_model(m, rays=a.rays); consolidate(m)
    man = export_models(models, a.out, bake=False)
    n = post_fix_glb(a.out); compress_colors(a.out); print('final size KB', os.path.getsize(a.out) // 1024)
    print('lamp lights renamed:', n, ' total polys:', sum(v['polys'] for v in man.values()))
    for k, v in man.items(): print(f"{k:28s} polys={v['polys']:5d} size={v['size']}")
