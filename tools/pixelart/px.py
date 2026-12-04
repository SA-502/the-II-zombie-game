"""Tiny pixel-art toolkit: a canvas you draw on with shaded rectangles, then outline.

Everything in the game's pixel art (weapons, player skins) is drawn with this, from code, so it can be
re-made, re-coloured and extended without an artist or an image model. Facing +x (right) throughout.
"""
import numpy as np
from PIL import Image

INK = '#0e0f16'  # the outline colour


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    a, b = rgb(a), rgb(b)
    return '#%02x%02x%02x' % tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def ramp(base, light=0.28, dark=0.38):
    """(light, mid, dark) tones from one base colour."""
    return (mix(base, '#ffffff', light), base, mix(base, '#000000', dark))


# shared palettes: (light, mid, dark)
METAL = ('#a3abc0', '#626a7e', '#383c4b')
STEEL = ('#c9d1e2', '#8b93a8', '#4d5366')
DARK = ('#545a6c', '#30343f', '#1c1e27')
POLY = ('#d6b67f', '#ab8754', '#7b5d37')      # desert-tan polymer
WOOD = ('#c28a52', '#8e5d2d', '#5f3b1b')
BRASS = ('#fff0a6', '#e0a944', '#9c6a22')
RED = ('#ff8a7a', '#d6402f', '#8a1f17')
GREEN = ('#a6d58a', '#5e8f3e', '#365a22')


class Cv:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.a = np.zeros((h, w, 4), np.uint8)

    # ---- drawing -------------------------------------------------------
    def px(self, x, y, c, a=255):
        if isinstance(c, tuple):
            c = c[1]  # a palette: use its mid tone
        if 0 <= x < self.w and 0 <= y < self.h:
            self.a[int(y), int(x)] = (*rgb(c), a)

    def rect(self, x, y, w, h, pal, vertical=True):
        """A rectangle shaded light-to-dark (top to bottom, or left to right when vertical=False)."""
        x, y, w, h = int(x), int(y), int(w), int(h)
        n = h if vertical else w
        for i in range(n):
            if n == 1:
                c = pal[1]
            elif i == 0:
                c = pal[0]
            elif i == n - 1:
                c = pal[2]
            else:
                c = pal[1]
            if vertical:
                for xx in range(x, x + w):
                    self.px(xx, y + i, c)
            else:
                for yy in range(y, y + h):
                    self.px(x + i, yy, c)

    def flat(self, x, y, w, h, c):
        for yy in range(int(y), int(y + h)):
            for xx in range(int(x), int(x + w)):
                self.px(xx, yy, c)

    def line(self, x0, y0, x1, y1, c):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(n + 1):
            self.px(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), c)

    def ellipse(self, cx, cy, rx, ry, pal, light=(-0.35, -0.5)):
        """Filled ellipse, lit from `light` (a direction): light tone on that side, dark on the other."""
        for y in range(int(cy - ry - 1), int(cy + ry + 2)):
            for x in range(int(cx - rx - 1), int(cx + rx + 2)):
                dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
                d = dx * dx + dy * dy
                if d <= 1.0:
                    s = dx * light[0] + dy * light[1]
                    self.px(x, y, pal[0] if s < -0.32 else pal[2] if s > 0.38 else pal[1])

    def poly(self, pts, c):
        """Filled polygon (scanline, pixel centres)."""
        ys = [p[1] for p in pts]
        n = len(pts)
        for y in range(int(min(ys)), int(max(ys)) + 1):
            xs = []
            for i in range(n):
                (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]
                if (y0 <= y + 0.5 < y1) or (y1 <= y + 0.5 < y0):
                    xs.append(x0 + (y + 0.5 - y0) * (x1 - x0) / (y1 - y0))
            xs.sort()
            for i in range(0, len(xs) - 1, 2):
                for x in range(round(xs[i]), round(xs[i + 1])):
                    self.px(x, y, c)

    # ---- finishing -----------------------------------------------------
    def outline(self, color=INK):
        """1px outline around everything drawn (4-neighbour dilation of the alpha)."""
        al = self.a[..., 3] > 0
        grow = al.copy()
        grow[1:, :] |= al[:-1, :]
        grow[:-1, :] |= al[1:, :]
        grow[:, 1:] |= al[:, :-1]
        grow[:, :-1] |= al[:, 1:]
        edge = grow & ~al
        self.a[edge] = (*rgb(color), 255)
        return self

    def trim(self, pad=1):
        al = np.argwhere(self.a[..., 3] > 0)
        if not len(al):
            return self
        y0, x0 = al.min(0)
        y1, x1 = al.max(0) + 1
        y0, x0 = max(0, y0 - pad), max(0, x0 - pad)
        y1, x1 = min(self.h, y1 + pad), min(self.w, x1 + pad)
        out = Cv(x1 - x0, y1 - y0)
        out.a = self.a[y0:y1, x0:x1].copy()
        return out

    def image(self):
        return Image.fromarray(self.a, 'RGBA')

    def blit(self, other, x, y):
        for yy in range(other.h):
            for xx in range(other.w):
                if other.a[yy, xx, 3]:
                    if 0 <= x + xx < self.w and 0 <= y + yy < self.h:
                        self.a[y + yy, x + xx] = other.a[yy, xx]


def save(img, path, lossless=True):
    img.save(path, 'WEBP', lossless=lossless, quality=100, method=6)
