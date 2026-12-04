#!/usr/bin/env python3
"""Pixel-art weapons, drawn from code.

  python3 tools/pixelart/gen_weapons.py [--sheet PREVIEW.png]

For every weapon writes
  assets/weapons/<id>.webp        the side-view icon (wall plates, crates, HUD)      key wpn_<id>
  assets/weapons/top_<id>.webp    the top-down sprite held by the player             key wtop_<id>
and merges both keys (with exact sizes) into assets/manifest.json.
Colours: a desert-tan polymer / gunmetal base, each gun's own accent colour for the details.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from px import *  # noqa

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'assets', 'weapons')

# id -> (class, variant, accent colour, length of the gun in the game (config len) for the top-down sprite)
GUNS = {
    'stinger': ('pistol', 'std', '#ffe7a3', 15),
    'sixgun': ('pistol', 'revolver', '#ffd426', 18),
    'ranger': ('rifle', 'dmr', '#7dfcff', 26),
    'kestrel': ('rifle', 'ar', '#19f0ff', 26),
    'bulldog': ('shotgun', 'pump', '#ff7a1a', 24),
    'riptide': ('shotgun', 'auto', '#35c8ff', 23),
    'boomstick': ('shotgun', 'double', '#ff4fd8', 20),
    'buzzsaw': ('smg', 'saw', '#3dff8b', 19),
    'hornet': ('smg', 'compact', '#ffe14d', 17),
    'anvil': ('lmg', 'std', '#c44dff', 30),
    'longshot': ('sniper', 'std', '#ff3b6b', 34),
    'thumper': ('launcher', 'drum', '#ffb14d', 22),
    'ripper': ('minigun', 'std', '#ffd426', 30),
    'katana': ('katana', 'std', '#19f0ff', 30),
    'axe': ('axe', 'std', '#ff3b4e', 26),
    'knife': ('knife', 'std', '#dfe9f2', 14),
    'dragon': ('flame', 'std', '#ff7a1a', 26),
    'quasar': ('energy', 'blob', '#7dff5a', 20),
    'photon': ('energy', 'lance', '#ff3b4e', 18),
    'arccaster': ('energy', 'coil', '#8fd8ff', 26),
    # Dustline Outpost exclusives
    'sirocco': ('smg', 'sirocco', '#ffb14d', 19),
    'mirage': ('shotgun', 'mirage', '#ffd426', 22),
    'dune': ('sniper', 'dune', '#ff7a1a', 30),
}


def accent_pal(c):
    return ramp(c, 0.35, 0.45)


# ---------------------------------------------------------------- side views (facing right)
def side_pistol(a, acc, v):
    A = accent_pal(acc)
    if v == 'revolver':
        a.rect(3, 5, 22, 4, STEEL)           # long barrel with rib
        a.flat(3, 4, 21, 1, METAL[0])
        a.rect(10, 4, 7, 8, BRASS)           # cylinder
        for y in (5, 7, 9):
            a.flat(12, y, 3, 1, BRASS[2])
        a.rect(3, 9, 9, 4, METAL)            # frame
        a.px(2, 4, METAL[0]); a.px(2, 5, METAL[0])  # hammer
        a.rect(4, 12, 5, 9, WOOD)            # grip
        a.flat(5, 20, 4, 1, WOOD[2])
        a.line(9, 13, 12, 13, METAL[2]); a.px(12, 12, METAL[2])  # trigger guard
        a.flat(24, 4, 1, 2, A[0])             # front sight
        return
    a.rect(4, 4, 20, 5, STEEL)               # slide
    a.flat(6, 4, 15, 1, STEEL[0])
    for x in (7, 9, 11):
        a.flat(x, 6, 1, 3, STEEL[2])         # serrations
    a.flat(15, 5, 4, 2, DARK[1])             # ejection port
    a.rect(4, 9, 16, 3, METAL)               # frame
    a.rect(5, 12, 6, 9, POLY)                # grip
    a.flat(5, 12, 1, 9, POLY[0])
    a.flat(6, 20, 5, 1, POLY[2])
    a.line(11, 12, 14, 12, METAL[2]); a.px(14, 11, METAL[2])  # trigger guard
    a.flat(24, 5, 2, 3, DARK[1])             # muzzle
    a.flat(22, 3, 1, 1, A[0]); a.flat(5, 3, 1, 1, A[0])  # sights
    a.flat(8, 11, 3, 1, A[1])                # accent stripe


def side_smg(a, acc, v):
    A = accent_pal(acc)
    tan = v in ('sirocco',)
    body = POLY if tan else METAL
    a.rect(7, 5, 22, 7, body)                # receiver
    a.flat(7, 5, 22, 1, body[0])
    a.rect(29, 6, 8, 3, DARK)                # barrel
    a.rect(34, 5, 4, 5, METAL)               # muzzle brake
    a.flat(35, 6, 1, 3, DARK[2])
    a.rect(10, 12, 5, 10, DARK)              # grip
    a.rect(17, 12, 5, 11, DARK)              # magazine
    a.flat(18, 12, 3, 10, DARK[0] if v != 'compact' else DARK[1])
    a.px(17, 22, DARK[2])
    a.rect(1, 6, 6, 3, METAL)                # stock stub
    a.flat(0, 5, 1, 5, METAL[2])
    a.flat(12, 4, 12, 1, A[1])               # top rail glow
    a.flat(14, 7, 8, 2, A[2])                # accent panel
    a.flat(24, 7, 3, 1, A[0])
    if v == 'saw':
        a.ellipse(28, 10, 3.5, 3.5, STEEL)   # little blade ahead of the mag
        for ang in range(0, 360, 45):
            import math
            a.px(round(28 + math.cos(math.radians(ang)) * 4.2), round(10 + math.sin(math.radians(ang)) * 4.2), STEEL[0])
    if v == 'compact':
        a.flat(8, 7, 20, 1, A[0])            # yellow stripe
    if v == 'sirocco':
        a.flat(9, 5, 3, 1, A[0])
        a.flat(26, 3, 3, 2, DARK[1])         # red-dot sight
        a.px(27, 3, A[0])


def side_rifle(a, acc, v):
    A = accent_pal(acc)
    a.rect(0, 6, 11, 8, POLY)                # stock
    a.flat(0, 6, 11, 1, POLY[0])
    a.flat(0, 9, 2, 5, POLY[2])              # buttpad
    a.rect(11, 5, 20, 8, DARK if v == 'ar' else METAL)  # receiver
    a.flat(11, 5, 20, 1, METAL[0])
    a.flat(27, 7, 3, 3, A[1])                # accent
    a.rect(31, 5, 10, 7, POLY)               # handguard
    a.flat(31, 5, 10, 1, POLY[0])
    for x in (33, 36, 39):
        a.flat(x, 8, 1, 2, POLY[2])
    a.rect(41, 6, 8, 3, STEEL)               # barrel
    a.rect(47, 5, 4, 5, METAL)               # muzzle
    a.rect(16, 13, 5, 9, DARK)               # magazine
    a.flat(17, 13, 3, 8, DARK[0])
    a.rect(11, 13, 4, 8, POLY)               # grip
    if v == 'dmr':
        a.rect(17, 1, 18, 4, DARK)           # scope
        a.rect(33, 0, 4, 6, METAL)
        a.flat(35, 1, 1, 4, A[0])            # lens glint
        a.flat(20, 5, 2, 1, METAL[2]); a.flat(30, 5, 2, 1, METAL[2])
    else:
        a.flat(14, 2, 6, 3, METAL)           # carry handle
        a.flat(15, 3, 4, 1, DARK[2])
        a.flat(44, 3, 1, 3, METAL[1])        # front sight post


def side_shotgun(a, acc, v):
    A = accent_pal(acc)
    if v == 'double':
        a.rect(0, 5, 12, 8, WOOD)            # stock
        a.rect(12, 5, 8, 7, METAL)
        a.rect(18, 4, 26, 3, STEEL)          # upper barrel
        a.rect(18, 7, 26, 3, STEEL)          # lower barrel
        a.flat(18, 4, 26, 1, STEEL[0])
        a.flat(42, 4, 2, 6, DARK[2])         # muzzles
        a.rect(22, 10, 9, 3, WOOD)           # fore-end
        a.flat(20, 6, 2, 3, A[1])
        a.flat(13, 12, 5, 2, METAL[2])       # trigger guard
        return
    mirage = v == 'mirage'
    body = POLY if mirage else METAL
    a.rect(0, 6, 12, 8, WOOD if not mirage else POLY)   # stock
    a.flat(0, 6, 12, 1, (WOOD if not mirage else POLY)[0])
    a.rect(12, 5, 14, 8, body)               # receiver
    a.flat(12, 5, 14, 1, body[0])
    a.rect(26, 5, 22, 3, STEEL)              # barrel
    a.flat(26, 5, 22, 1, STEEL[0])
    a.rect(26, 8, 20, 3, METAL)              # magazine tube
    a.rect(32, 8, 9, 5, WOOD if v == 'pump' else POLY if mirage else DARK)  # fore-end
    a.flat(46, 4, 2, 1, A[0])                # bead sight
    a.flat(16, 7, 6, 2, A[2])
    if v == 'auto':
        a.ellipse(20, 17, 5, 5, DARK)        # drum magazine
        a.flat(18, 16, 4, 3, A[1])
    if v == 'mirage':
        a.rect(46, 4, 4, 7, BRASS)           # flared brass muzzle
        a.flat(47, 5, 2, 5, DARK[2])
        a.flat(30, 5, 12, 1, A[0])
    a.rect(15, 13, 5, 7, POLY if not mirage else WOOD)  # grip
    a.line(20, 13, 23, 13, METAL[2])


def side_lmg(a, acc, v):
    A = accent_pal(acc)
    a.rect(0, 7, 12, 9, DARK)                # stock
    a.rect(12, 5, 24, 10, METAL)             # receiver
    a.flat(12, 5, 24, 1, METAL[0])
    a.rect(36, 6, 18, 6, DARK)               # heat shield
    for x in range(38, 52, 3):
        a.flat(x, 8, 1, 2, METAL[1])
    a.rect(54, 7, 5, 3, STEEL)               # barrel tip
    a.rect(20, 15, 11, 10, GREEN)            # ammo box
    a.flat(21, 15, 9, 1, GREEN[0]); a.flat(22, 19, 7, 2, A[1])
    a.rect(13, 15, 5, 8, POLY)               # grip
    a.rect(16, 1, 14, 4, DARK)               # carry handle / rail
    a.flat(18, 2, 10, 1, A[0])
    a.line(46, 12, 44, 20, METAL[1]); a.line(49, 12, 51, 20, METAL[1])  # bipod


def side_sniper(a, acc, v):
    A = accent_pal(acc)
    dune = v == 'dune'
    a.rect(0, 6, 14, 10, POLY if dune else WOOD)  # stock w/ cheek rest
    a.flat(0, 6, 14, 1, (POLY if dune else WOOD)[0])
    a.flat(4, 5, 7, 1, (POLY if dune else WOOD)[1])
    a.rect(14, 6, 18, 7, METAL)              # receiver
    a.flat(14, 6, 18, 1, METAL[0])
    a.rect(32, 7, 30, 3, STEEL)              # long barrel
    a.flat(32, 7, 30, 1, STEEL[0])
    a.rect(58, 6, 5, 5, DARK)                # muzzle brake
    a.rect(16, 0, 18, 5, DARK)               # scope tube
    a.rect(13, 0, 4, 6, METAL)               # eyepiece
    a.rect(31, 0, 5, 6, METAL)               # objective lens bell
    a.flat(34, 1, 1, 4, A[0])                # lens glint
    a.flat(22, 5, 2, 1, METAL[2]); a.flat(28, 5, 2, 1, METAL[2])
    a.rect(20, 13, 4, 6, DARK)               # magazine
    a.rect(14, 13, 4, 7, POLY if dune else WOOD)  # grip
    a.px(12, 8, STEEL[0]); a.px(11, 9, STEEL[0]); a.flat(10, 9, 2, 1, STEEL[1])  # bolt handle
    a.line(48, 10, 46, 18, METAL[1]); a.line(51, 10, 53, 18, METAL[1])  # bipod
    a.flat(24, 7, 6, 2, A[1])


def side_minigun(a, acc, v):
    A = accent_pal(acc)
    a.rect(4, 3, 18, 12, METAL)              # motor housing
    a.flat(4, 3, 18, 1, METAL[0])
    a.flat(6, 6, 14, 3, A[2]); a.flat(6, 6, 14, 1, A[1])
    for y in (3, 7, 11):                     # three barrels
        a.rect(22, y, 34, 3, STEEL)
    for x in (30, 43, 54):                   # clamps
        a.rect(x, 2, 3, 13, DARK)
    a.rect(8, 15, 5, 8, DARK)                # grip
    a.rect(14, 15, 7, 4, GREEN)              # ammo feed
    a.flat(1, 6, 3, 5, DARK[1])
    a.flat(56, 4, 2, 9, DARK[2])


def side_launcher(a, acc, v):
    A = accent_pal(acc)
    a.rect(6, 4, 38, 9, METAL)               # tube
    a.flat(6, 4, 38, 1, METAL[0])
    a.rect(42, 2, 8, 13, DARK)               # flared muzzle
    a.flat(46, 5, 3, 7, DARK[2])
    a.rect(0, 5, 7, 8, POLY)                 # stock
    a.ellipse(24, 15, 5, 5, DARK)            # revolver drum
    a.flat(22, 14, 4, 3, A[1])
    a.rect(12, 13, 5, 8, POLY)               # grip
    a.rect(14, 0, 10, 4, DARK)               # sight
    a.flat(16, 1, 6, 1, A[0])
    a.flat(30, 7, 10, 2, A[2])


def side_flame(a, acc, v):
    A = accent_pal(acc)
    a.rect(6, 5, 28, 7, METAL)               # body
    a.flat(6, 5, 28, 1, METAL[0])
    a.rect(34, 6, 12, 5, DARK)               # nozzle
    a.flat(46, 6, 2, 5, A[0])                # pilot light
    a.px(49, 8, A[0]); a.px(50, 7, A[1]); a.px(50, 9, A[1]); a.px(51, 8, A[2])
    a.ellipse(14, 19, 7, 6, RED)             # fuel tank
    a.flat(10, 17, 8, 2, RED[0])
    a.rect(12, 12, 4, 3, METAL)              # neck
    a.line(18, 14, 26, 12, DARK[0]); a.line(18, 15, 26, 13, DARK[1])  # hose
    a.rect(24, 12, 5, 8, POLY)               # grip
    a.rect(0, 6, 6, 4, POLY)
    a.flat(8, 7, 16, 2, A[2])


def side_energy(a, acc, v):
    A = accent_pal(acc)
    if v == 'lance':                          # photon: slim emitter lance
        a.rect(4, 4, 24, 8, METAL)
        a.flat(4, 4, 24, 1, METAL[0])
        a.rect(28, 6, 18, 4, STEEL)
        a.flat(44, 5, 3, 6, A[0])
        a.flat(8, 6, 16, 3, A[2]); a.flat(8, 7, 16, 1, A[0])
        a.rect(10, 12, 5, 8, DARK)
        a.flat(2, 5, 2, 6, DARK[1])
        a.flat(30, 3, 10, 1, A[1])
        return
    if v == 'coil':                           # arc caster: tesla coil rings and prongs
        a.rect(2, 6, 14, 8, METAL)
        a.rect(16, 7, 8, 6, DARK)
        for x in range(24, 38, 3):
            a.rect(x, 4, 2, 12, A)           # coils
        a.flat(24, 9, 14, 2, DARK[2])
        a.rect(38, 4, 8, 2, STEEL); a.rect(38, 14, 8, 2, STEEL)    # prongs
        a.flat(44, 3, 2, 3, A[0]); a.flat(44, 14, 2, 3, A[0])
        a.rect(6, 14, 5, 8, DARK)
        a.px(46, 10, '#ffffff')
        return
    a.rect(6, 4, 22, 10, METAL)              # quasar: fat blaster with a glowing core
    a.flat(6, 4, 22, 1, METAL[0])
    a.ellipse(17, 9, 5, 4, A, (-0.2, -0.4))
    a.flat(15, 7, 4, 2, '#ffffff')
    a.rect(28, 6, 14, 6, DARK)
    a.flat(42, 5, 4, 8, A[1]); a.flat(44, 6, 2, 6, A[0])
    a.rect(10, 14, 5, 8, POLY)
    a.flat(8, 1, 10, 3, METAL[1]); a.flat(10, 1, 6, 1, A[0])
    a.rect(0, 6, 6, 6, POLY)


def side_katana(a, acc, v):
    A = accent_pal(acc)
    a.rect(0, 5, 14, 4, DARK)                # handle
    for x in range(2, 13, 3):
        a.flat(x, 5, 1, 4, A[1])             # wrap
    a.flat(0, 4, 2, 6, METAL[1])             # pommel
    a.rect(14, 1, 3, 12, BRASS, vertical=False)   # tsuba
    a.poly([(17, 5), (53, 4), (59, 3), (58, 6), (53, 8), (17, 8)], STEEL[1])
    a.flat(17, 5, 36, 1, '#ffffff')          # blade edge light
    a.flat(17, 7, 36, 1, A[1])               # glowing edge
    a.px(58, 4, '#ffffff')


def side_axe(a, acc, v):
    A = accent_pal(acc)
    a.rect(0, 15, 38, 3, WOOD)               # haft
    a.flat(0, 15, 38, 1, WOOD[0])
    a.rect(30, 12, 7, 9, METAL)              # socket
    a.poly([(27, 12), (35, 3), (43, 1), (42, 14), (38, 22), (28, 20)], STEEL[1])
    a.poly([(33, 6), (41, 3), (41, 10), (33, 12)], STEEL[0])
    a.line(42, 1, 42, 14, A[0]); a.line(43, 2, 43, 13, A[1])   # glowing edge
    a.flat(2, 14, 3, 5, DARK[1])


def side_knife(a, acc, v):
    a.poly([(12, 3), (30, 2), (35, 5), (30, 7), (12, 7)], STEEL[1])
    a.flat(12, 3, 18, 1, '#ffffff')
    a.flat(13, 6, 17, 1, STEEL[2])
    a.rect(0, 3, 12, 4, DARK)
    a.flat(11, 1, 2, 8, BRASS[1])
    a.flat(0, 3, 12, 1, DARK[0])


SIDE = {
    'pistol': ((30, 22), side_pistol), 'smg': ((40, 24), side_smg), 'rifle': ((52, 24), side_rifle),
    'shotgun': ((52, 22), side_shotgun), 'lmg': ((60, 28), side_lmg), 'sniper': ((64, 22), side_sniper),
    'minigun': ((62, 24), side_minigun), 'launcher': ((54, 24), side_launcher), 'flame': ((54, 28), side_flame),
    'energy': ((48, 24), side_energy), 'katana': ((62, 14), side_katana), 'axe': ((46, 24), side_axe),
    'knife': ((38, 12), side_knife),
}


# ---------------------------------------------------------------- top-down (facing right, as held)
# segments: (x0, x1, half-width, palette)  and extras
def top_sprite(cls, v, acc, length):
    """Top-down gun, 1 art pixel = 1.5 game pixels, so it comes out `length + 4` game px long."""
    L = max(10, round((length + 4) / 1.5))
    A = accent_pal(acc)
    h = 13
    c = Cv(L + 2, h)
    cy = h // 2

    def seg(x0, x1, hw, pal):
        x0, x1 = int(round(x0)), int(round(x1))
        t = int(round(hw))
        c.rect(x0, cy - t, max(1, x1 - x0), 2 * t + 1, pal)
        c.flat(x0, cy - t, max(1, x1 - x0), 1, pal[0])

    f = lambda r: L * r
    tan = v in ('sirocco', 'dune', 'mirage')
    body = POLY if tan else METAL
    if cls == 'pistol':
        seg(f(.05), f(.95), 1.5, STEEL)
        seg(f(.05), f(.5), 2.5, METAL) if False else None
        c.flat(int(f(.2)), cy - 1, int(f(.5)), 1, STEEL[0])
        c.flat(int(f(.3)), cy, 2, 1, A[1])
    elif cls == 'smg':
        seg(0, f(.18), 1, METAL)
        seg(f(.18), f(.72), 2.5, body)
        seg(f(.72), L - 1, 1, DARK)
        c.flat(int(f(.3)), cy, int(f(.3)), 1, A[1])
    elif cls == 'rifle':
        seg(0, f(.2), 2, POLY)
        seg(f(.2), f(.55), 2.5, DARK if v == 'ar' else METAL)
        seg(f(.55), f(.8), 2, POLY)
        seg(f(.8), L - 1, 1, STEEL)
        if v == 'dmr':
            seg(f(.3), f(.6), 1, DARK)
            c.px(int(f(.6)), cy, A[0])
        c.flat(int(f(.35)), cy, int(f(.15)), 1, A[1])
    elif cls == 'shotgun':
        seg(0, f(.25), 2, WOOD if not tan else POLY)
        seg(f(.25), f(.5), 2.5, body)
        seg(f(.5), L - 1, 1, STEEL)
        if v == 'double':
            c.flat(int(f(.4)), cy - 2, L - int(f(.4)) - 1, 1, STEEL[1])
            c.flat(int(f(.4)), cy + 2, L - int(f(.4)) - 1, 1, STEEL[2])
        else:
            seg(f(.55), f(.8), 2, WOOD if v == 'pump' else DARK if v != 'mirage' else POLY)
        if v == 'mirage':
            seg(f(.9), L, 2, BRASS)
        c.flat(int(f(.3)), cy, int(f(.1)), 1, A[1])
    elif cls == 'lmg':
        seg(0, f(.2), 2, DARK)
        seg(f(.2), f(.62), 3, METAL)
        seg(f(.62), L - 2, 2, DARK)
        seg(L - 3, L - 1, 1, STEEL)
        c.flat(int(f(.3)), cy + 3, int(f(.2)), 2, GREEN[1])   # ammo box
        c.flat(int(f(.25)), cy, int(f(.3)), 1, A[1])
    elif cls == 'sniper':
        seg(0, f(.22), 2, POLY if v == 'dune' else WOOD)
        seg(f(.22), f(.5), 2, METAL)
        seg(f(.5), L - 1, 1, STEEL)
        seg(f(.22), f(.55), 1, DARK)                      # scope on the spine
        c.px(int(f(.55)), cy, A[0])
        seg(L - 3, L, 2, DARK)
    elif cls == 'minigun':
        seg(0, f(.3), 3, METAL)
        for dy in (-2, 0, 2):
            c.flat(int(f(.3)), cy + dy, L - int(f(.3)) - 1, 1, STEEL[1] if dy else STEEL[0])
        for x in (.45, .75, .95):
            c.flat(int(f(x)), cy - 3, 1, 7, DARK[1])
        c.flat(int(f(.08)), cy, int(f(.2)), 1, A[1])
    elif cls == 'launcher':
        seg(0, f(.12), 2, POLY)
        seg(f(.12), f(.85), 3, METAL)
        seg(f(.85), L, 4, DARK)
        c.flat(int(f(.4)), cy - 1, int(f(.2)), 3, DARK[1])
        c.flat(int(f(.2)), cy, int(f(.5)), 1, A[1])
    elif cls == 'flame':
        seg(0, f(.12), 1, POLY)
        seg(f(.12), f(.65), 2, METAL)
        seg(f(.65), L - 1, 1.5 if False else 1, DARK)
        c.flat(int(f(.2)), cy + 2, int(f(.22)), 3, RED[1]); c.flat(int(f(.2)), cy + 2, int(f(.22)), 1, RED[0])  # fuel tank beside it
        c.px(L - 1, cy, A[0])
    elif cls == 'energy':
        if v == 'coil':
            seg(0, f(.4), 2, METAL)
            for x in (.45, .58, .71):
                c.flat(int(f(x)), cy - 3, 1, 7, A[1])
            c.flat(int(f(.4)), cy, L - int(f(.4)) - 1, 1, DARK[2])
            c.px(L - 1, cy - 3, A[0]); c.px(L - 1, cy + 3, A[0])
        else:
            seg(0, f(.2), 2, POLY)
            seg(f(.2), f(.6), 2.5, METAL)
            c.flat(int(f(.3)), cy, int(f(.2)), 1, A[0])
            seg(f(.6), L - 1, 1.5 if False else 1, DARK)
            c.flat(L - 2, cy - 1, 2, 3, A[1])
    return c.outline().image()


def side_icon(gid):
    cls, v, acc, _ = GUNS[gid]
    (w, h), fn = SIDE[cls]
    cv = Cv(w, h)
    fn(cv, acc, v)
    return cv.trim(0).outline().image()


def main():
    sheet = None
    if '--sheet' in sys.argv:
        sheet = sys.argv[sys.argv.index('--sheet') + 1]
    os.makedirs(OUT, exist_ok=True)
    man_path = os.path.join(ROOT, 'assets', 'manifest.json')
    man = json.load(open(man_path))
    icons = []
    for gid, (cls, v, acc, ln) in GUNS.items():
        side = side_icon(gid)
        top = top_sprite(cls, v, acc, ln)
        save(side, os.path.join(OUT, gid + '.webp'))
        save(top, os.path.join(OUT, 'top_' + gid + '.webp'))
        man['assets']['wpn_' + gid] = {'file': 'weapons/%s.webp' % gid, 'w': side.width, 'h': side.height}
        man['assets']['wtop_' + gid] = {'file': 'weapons/top_%s.webp' % gid, 'w': top.width, 'h': top.height}
        icons.append((gid, side, top))
    json.dump(man, open(man_path, 'w'), indent=2)
    print('wrote %d weapons' % len(icons))
    if sheet:
        S = 4
        cols = 4
        cw, ch = 62 * S, 36 * S
        rows = (len(icons) + cols - 1) // cols
        im = Image.new('RGBA', (cols * cw, rows * ch), (196, 150, 90, 255))
        for i, (gid, side, top) in enumerate(icons):
            x, y = (i % cols) * cw, (i // cols) * ch
            s = side.resize((side.width * S, side.height * S), Image.NEAREST)
            im.alpha_composite(s, (x + 4, y + 4))
            t = top.resize((top.width * S * 2, top.height * S * 2), Image.NEAREST) if False else top.resize((top.width * 3, top.height * 3), Image.NEAREST)
            im.alpha_composite(t, (x + 4, y + ch - t.height - 2))
        im.save(sheet)


if __name__ == '__main__':
    main()
