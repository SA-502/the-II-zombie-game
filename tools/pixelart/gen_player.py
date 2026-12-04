#!/usr/bin/env python3
"""Pixel-art player skins (top-down, facing right), drawn from code.

  python3 tools/pixelart/gen_player.py [--sheet PREVIEW.png]

Writes assets/player/skins.webp: one row per skin, 12 frames of 24x24 art pixels:
  0..7  legs, walk cycle     8  legs standing     9  legs sliding
  10    torso + head (shoulders, pack, cap)       11 torso + head, head down (hurt / downed)
and adds the key `player_skins` to assets/manifest.json. The game draws it at 1.5 game px per art px.
Skin order here is the order in the menu and in js/player.js (GW.SKINS).
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from px import *  # noqa

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
F = 24            # frame size (art px)
CX = CY = 12      # body centre
COLS = 12

SKINS = [
    dict(id='ranger', name='DESERT RANGER', jacket='#c9a566', pants='#6c7a42', boots='#3b2f22', skin='#e0b890',
         hat='#6f7b45', hat_style='helmet', trim='#ffe14d', pack='#8a6a3a', stripe='#e6b35c', sleeve='#a8854c'),
    dict(id='neon', name='NEON RUNNER', jacket='#23aebf', pants='#38334a', boots='#171320', skin='#e0b890',
         hat='#231b33', hat_style='cap', trim='#ffe14d', pack='#2a2638', stripe='#ff4fd8', sleeve='#1d8f9e'),
    dict(id='nightops', name='NIGHT OPS', jacket='#3a3f4d', pants='#23262f', boots='#101116', skin='#c99a76',
         hat='#1a1c23', hat_style='beanie', trim='#ff3b4e', pack='#262933', stripe='#ff3b4e', sleeve='#2e323e'),
    dict(id='arctic', name='ARCTIC SCOUT', jacket='#dfe9f2', pants='#7c8ea6', boots='#3a4252', skin='#f0c8a4',
         hat='#cfd9e6', hat_style='helmet', trim='#ff8a2a', pack='#7c8ea6', stripe='#ff8a2a', sleeve='#b8c7d9'),
]


def legs(cv, S, phase, mode='walk'):
    P = ramp(S['pants'], 0.22, 0.4)
    B = ramp(S['boots'], 0.25, 0.4)
    if mode == 'slide':
        cv.rect(CX - 1, 14, 11, 3, P, vertical=True)     # leading leg stretched out
        cv.rect(CX + 9, 13, 4, 5, B)
        cv.rect(CX - 6, 8, 8, 3, P)
        cv.rect(CX - 8, 7, 3, 4, B)
        return
    for side, y in ((1, 6), (-1, 15)):
        f = 0 if mode == 'stand' else round(math.sin(phase + (0 if side > 0 else math.pi)) * 4.2)
        x0, x1 = min(CX - 1, CX - 1 + f), max(CX - 1, CX - 1 + f)
        cv.rect(x0, y, max(3, x1 - x0 + 3), 3, P)
        bx = x1 if f >= 0 else x0
        cv.rect(bx, y - 1, 4, 5, B)
        cv.flat(bx + 3 if f >= 0 else bx, y, 1, 3, B[0])


def torso(cv, S, down=False):
    J = ramp(S['jacket'], 0.25, 0.38)
    SL = ramp(S['sleeve'], 0.2, 0.4)
    PK = ramp(S['pack'], 0.2, 0.4)
    SK = ramp(S['skin'], 0.2, 0.32)
    H = ramp(S['hat'], 0.3, 0.4)
    TR = ramp(S['trim'], 0.3, 0.4)
    ST = ramp(S['stripe'], 0.3, 0.4)
    cv.rect(2, 8, 6, 8, PK)                               # backpack
    cv.flat(3, 9, 4, 1, PK[0]); cv.flat(4, 12, 2, 2, PK[2])
    cv.ellipse(10.5, CY, 5.2, 9, J)                       # shoulders / jacket
    cv.rect(7, 4, 5, 3, SL, vertical=True)                # shoulder pads
    cv.rect(7, 17, 5, 3, SL, vertical=True)
    cv.flat(7, 5, 1, 14, ST[1])                           # racing stripe down the back
    cv.flat(8, 5, 1, 14, ST[0] if False else ST[1])
    hx = 12 if down else 13
    cv.ellipse(hx, CY, 4.2, 4.2, SK, (-0.3, -0.6))        # head
    style = S['hat_style']
    if style == 'cap':
        cv.ellipse(hx - 0.6, CY, 4.4, 4.4, H)
        cv.rect(hx + 3, CY - 3, 3, 7, TR, vertical=False)  # visor
    elif style == 'helmet':
        cv.ellipse(hx - 0.2, CY, 4.8, 4.8, H)
        cv.rect(hx + 3, CY - 3, 2, 7, ramp('#222831', 0.3, 0.4), vertical=False)  # goggles
        cv.flat(hx + 3, CY - 2, 1, 5, TR[0])
        cv.flat(hx - 3, CY - 1, 2, 3, H[2])               # strap / camo patch
    else:  # beanie
        cv.ellipse(hx - 0.2, CY, 4.7, 4.7, H)
        cv.flat(hx + 2, CY - 3, 1, 7, TR[1])               # cuff
        cv.flat(hx - 2, CY - 1, 2, 3, H[0])
    # hands are drawn by the game (they move to the gun); nothing else here


def build(S):
    out = Cv(F * COLS, F)
    for i in range(8):
        c = Cv(F, F); legs(c, S, i * math.tau / 8); out.blit(c.outline(), i * F, 0)
    c = Cv(F, F); legs(c, S, 0, 'stand'); out.blit(c.outline(), 8 * F, 0)
    c = Cv(F, F); legs(c, S, 0, 'slide'); out.blit(c.outline(), 9 * F, 0)
    c = Cv(F, F); torso(c, S); out.blit(c.outline(), 10 * F, 0)
    c = Cv(F, F); torso(c, S, True); out.blit(c.outline(), 11 * F, 0)
    return out


def main():
    sheet = sys.argv[sys.argv.index('--sheet') + 1] if '--sheet' in sys.argv else None
    rows = [build(S) for S in SKINS]
    atlas = Image.new('RGBA', (F * COLS, F * len(rows)), (0, 0, 0, 0))
    for r, cv in enumerate(rows):
        atlas.alpha_composite(cv.image(), (0, r * F))
    os.makedirs(os.path.join(ROOT, 'assets', 'player'), exist_ok=True)
    save(atlas, os.path.join(ROOT, 'assets', 'player', 'skins.webp'))
    mp = os.path.join(ROOT, 'assets', 'manifest.json')
    man = json.load(open(mp))
    man['assets']['player_skins'] = {'file': 'player/skins.webp', 'w': atlas.width, 'h': atlas.height}
    json.dump(man, open(mp, 'w'), indent=2)
    print('skins:', [s['id'] for s in SKINS], atlas.size)
    if sheet:
        S = 6
        pv = Image.new('RGBA', (F * 12 * 3 // 2 + 10, F * 4 * 3 + 10), (196, 150, 90, 255))
        big = atlas.resize((atlas.width * 3, atlas.height * 3), Image.NEAREST)
        pv = Image.new('RGBA', big.size, (196, 150, 90, 255))
        pv.alpha_composite(big)
        # composite legs-stand + torso rows as the game does, rotated a few ways
        demo = Image.new('RGBA', (F * 8 * 4, F * 4 * 4), (196, 150, 90, 255))
        for r in range(4):
            for k, ang in enumerate((0, 90, 180, 270)):
                im = Image.new('RGBA', (F, F), (0, 0, 0, 0))
                im.alpha_composite(atlas.crop((8 * F, r * F, 9 * F, r * F + F)))
                im.alpha_composite(atlas.crop((10 * F, r * F, 11 * F, r * F + F)))
                im = im.rotate(-ang, Image.NEAREST).resize((F * 4, F * 4), Image.NEAREST)
                demo.alpha_composite(im, (k * F * 4, r * F * 4))
        pv.save(sheet)
        demo.save(sheet.replace('.png', '_rot.png'))


if __name__ == '__main__':
    main()
