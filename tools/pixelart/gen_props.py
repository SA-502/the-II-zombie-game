#!/usr/bin/env python3
"""Pixel-art animated map props for Dustline Outpost, drawn from code (see js/animprops.js).

  python3 tools/pixelart/gen_props.py [--sheet PREVIEW.png]

Writes assets/props/*.webp and registers them in assets/manifest.json:
  ap_heli    128x128  helicopter body (no rotor), nose up, drawn at 3 game px per art px (4x4 tiles)
  ap_rotor   1024x144 row 0: main rotor, 8 frames of 128x128 (one blade-gap = 90 deg, so 8 frames loop)
                      row 1: tail rotor, 4 frames of 16x16 (at x=0..63, y=128)
  ap_steam   96x16    6 frames of a steam puff (16x16), for the oil tanks
"""
import json, math, os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from px import *  # noqa

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HUB = (64, 52)

TAN = ramp('#b59a6a', 0.22, 0.35)
OLIVE = ramp('#6f7a45', 0.2, 0.4)
BROWN = ramp('#6b5033', 0.2, 0.4)
GLASS = ('#bfe9ff', '#5aa7c9', '#21546b')
ENGINE = ramp('#454b57', 0.25, 0.4)


def camo(cv, seed, cx, cy, rx, ry, n, rad):
    rnd = random.Random(seed)
    for i in range(n):
        a = rnd.random() * math.tau
        d = rnd.random()
        x = cx + math.cos(a) * rx * d * 0.85
        y = cy + math.sin(a) * ry * d * 0.85
        pal = OLIVE if i % 2 else BROWN
        r = rnd.uniform(rad * 0.5, rad)
        for yy in range(int(y - r), int(y + r) + 1):
            for xx in range(int(x - r * 1.3), int(x + r * 1.3) + 1):
                if ((xx - x) / (r * 1.3)) ** 2 + ((yy - y) / r) ** 2 <= 1 and \
                        ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 0.92:
                    cv.px(xx, yy, pal[1] if (xx + yy) % 5 else pal[2])


def heli():
    global cv
    cv = Cv(128, 128)
    # tail boom + fin
    cv.rect(60, 74, 8, 38, TAN, vertical=False)
    cv.flat(64, 74, 1, 38, TAN[2])
    cv.rect(56, 106, 16, 12, TAN, vertical=True)            # fin base
    cv.rect(44, 110, 40, 5, ENGINE, vertical=True)          # horizontal stabiliser
    cv.flat(46, 111, 2, 3, '#ff3b4e'); cv.flat(80, 111, 2, 3, '#3dff8b')  # nav lights
    # stub wings / sponsons
    for x0 in (36, 80):
        cv.rect(x0, 40, 12, 26, ENGINE, vertical=False)
        cv.flat(x0 + 2, 44, 8, 2, '#1c1e27'); cv.flat(x0 + 2, 50, 8, 2, '#1c1e27')
        cv.flat(x0 + (1 if x0 < 60 else 9), 58, 2, 4, '#3dff8b')      # green status lights
    # fuselage
    cv.ellipse(64, 46, 17, 35, TAN, (-0.5, -0.2))
    camo(cv, 7, 64, 46, 17, 34, 22, 6)
    # engine deck
    cv.rect(55, 38, 18, 32, ENGINE, vertical=True)
    for i in range(6):
        cv.flat(57, 41 + i * 5, 14, 2, '#1c1e27')
    cv.flat(57, 64, 14, 2, '#8a1f17')                       # scorched panel
    # cockpit
    cv.ellipse(64, 22, 10, 12, GLASS, (-0.5, -0.6))
    cv.flat(58, 14, 5, 2, '#ffffff'); cv.flat(66, 25, 4, 6, GLASS[2])
    cv.line(64, 10, 64, 34, GLASS[2])
    # skids
    cv.flat(40, 20, 2, 50, '#262933'); cv.flat(86, 20, 2, 50, '#262933')
    # hub
    cv.ellipse(HUB[0], HUB[1], 5, 5, DARK, (-0.4, -0.5))
    cv.flat(HUB[0] - 1, HUB[1] - 1, 2, 2, STEEL[0])
    # crash damage: soot streaks
    for x, y, w, h in ((50, 56, 5, 8), (72, 28, 6, 5), (60, 82, 5, 6)):
        cv.flat(x, y, w, h, '#1b1612')
    return cv.outline()


def blade(c, ang, r0, r1, w=8):
    """One rotor blade as a thin tapered polygon from r0 to r1 at angle `ang`."""
    ca, sa = math.cos(ang), math.sin(ang)
    px_, py_ = -sa, ca
    pts = []
    for r, ww in ((r0, w * 0.55), (r1, w * 0.35), (r1, -w * 0.35), (r0, -w * 0.55)):
        pts.append((HUB[0] + ca * r + px_ * ww, HUB[1] + sa * r + py_ * ww))
    c.poly(pts, METAL[1])
    # light leading edge
    c.line(round(HUB[0] + ca * r0 + px_ * w * 0.4), round(HUB[1] + sa * r0 + py_ * w * 0.4),
           round(HUB[0] + ca * r1 + px_ * w * 0.25), round(HUB[1] + sa * r1 + py_ * w * 0.25), STEEL[0])


def rotor(k):
    c = Cv(128, 128)
    R = 60
    # dithered motion-blur disc
    for y in range(128):
        for x in range(128):
            d = math.hypot(x - HUB[0], y - HUB[1])
            if 8 < d < R and (x + y) % 2 == 0:
                c.px(x, y, '#dfe6f2', 46 if d < R - 3 else 70)
    base = k * (math.pi / 2) / 8
    for i in range(4):
        blade(c, base + i * math.pi / 2, 5, R)
    # tips
    for i in range(4):
        a = base + i * math.pi / 2
        c.px(round(HUB[0] + math.cos(a) * (R - 1)), round(HUB[1] + math.sin(a) * (R - 1)), '#ffd426')
    c.ellipse(HUB[0], HUB[1], 3.5, 3.5, DARK, (-0.4, -0.5))
    c.flat(HUB[0] - 1, HUB[1] - 1, 2, 2, STEEL[0])
    return c.outline() if False else c


def tail(k):
    c = Cv(16, 16)
    a = k * (math.pi / 2) / 4
    for i in range(2):
        aa = a + i * math.pi / 2
        c.line(8, 8, round(8 + math.cos(aa) * 6), round(8 + math.sin(aa) * 6), STEEL[1])
    c.px(8, 8, DARK)
    return c


def steam(k):
    c = Cv(16, 16)
    t = k / 5
    rnd = random.Random(3)
    for i in range(3):
        r = 2.2 + t * 3 + i * 0.4
        cx = 8 + (i - 1) * 2.5 * t + rnd.uniform(-0.6, 0.6)
        cy = 13 - t * 9 - i * 1.2
        for y in range(16):
            for x in range(16):
                if math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r:
                    c.px(x, y, '#f4f6fa' if (x + y) % 3 else '#c9d0dc', int(190 * (1 - t) ** 1.3))
    return c


def main():
    sheet = sys.argv[sys.argv.index('--sheet') + 1] if '--sheet' in sys.argv else None
    os.makedirs(os.path.join(ROOT, 'assets', 'props'), exist_ok=True)
    mp = os.path.join(ROOT, 'assets', 'manifest.json')
    man = json.load(open(mp))

    body = heli()
    save(body.image(), os.path.join(ROOT, 'assets', 'props', 'heli.webp'))
    man['assets']['ap_heli'] = {'file': 'props/heli.webp', 'w': 128, 'h': 128}

    at = Image.new('RGBA', (1024, 144), (0, 0, 0, 0))
    for k in range(8):
        at.alpha_composite(rotor(k).image(), (k * 128, 0))
    for k in range(4):
        at.alpha_composite(tail(k).image(), (k * 16, 128))
    save(at, os.path.join(ROOT, 'assets', 'props', 'rotor.webp'))
    man['assets']['ap_rotor'] = {'file': 'props/rotor.webp', 'w': 1024, 'h': 144}

    st = Image.new('RGBA', (96, 16), (0, 0, 0, 0))
    for k in range(6):
        st.alpha_composite(steam(k).image(), (k * 16, 0))
    save(st, os.path.join(ROOT, 'assets', 'props', 'steam.webp'))
    man['assets']['ap_steam'] = {'file': 'props/steam.webp', 'w': 96, 'h': 16}

    json.dump(man, open(mp, 'w'), indent=2)
    print('props written')
    if sheet:
        pv = Image.new('RGBA', (128 * 3 * 2, 128 * 3), (196, 150, 90, 255))
        big = body.image().resize((384, 384), Image.NEAREST)
        pv.alpha_composite(big, (0, 0))
        r0 = at.crop((0, 0, 128, 128)).resize((384, 384), Image.NEAREST)
        pv.alpha_composite(big, (384, 0))
        pv.alpha_composite(r0, (384, 0))
        pv.save(sheet)


if __name__ == '__main__':
    main()
