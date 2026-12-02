"""
Writes every icon and logo image the app needs from the official Viblo logo. Run from the
project root:

    python scripts/make-icons.py

Source: assets/images/viblo-logo.svg, the logo from viblo.ai (used at the project owner's
request; see MEDIA_CREDITS.md). Its first two paths are the mark, the rest the wordmark.
Needs Pillow (pip install pillow).
"""
import re

from PIL import Image, ImageChops, ImageDraw

DEEP = (25, 65, 227)    # Colors.blueDeep  #1941E3
LIGHT = (86, 105, 255)  # Colors.blueLight #5669FF
SS = 4                  # supersampling, for smooth edges
OUT = 'assets/images/'

# ---------- read the SVG ----------

svg = open(OUT + 'viblo-logo.svg', encoding='utf-8').read()
PATHS = re.findall(r'<path d="([^"]+)"', svg)
MARK, WORDS = PATHS[:2], PATHS[2:]


def subpaths(d, steps=24):
    """Flatten a path (absolute M L H V C Z only, which is all this file uses) to point lists."""
    tok = re.findall(r'[MLHVCZ]|-?\d*\.?\d+(?:e-?\d+)?', d)
    out, cur, i, x, y, cmd = [], [], 0, 0.0, 0.0, ''
    num = lambda: float(tok[i])
    while i < len(tok):
        if tok[i] in 'MLHVCZ':
            cmd = tok[i]
            i += 1
            if cmd == 'Z':
                if cur:
                    out.append(cur)
                cur = []
            continue
        if cmd == 'M':
            if cur:
                out.append(cur)
            x, y = float(tok[i]), float(tok[i + 1]); i += 2
            cur = [(x, y)]
            cmd = 'L'
        elif cmd == 'L':
            x, y = float(tok[i]), float(tok[i + 1]); i += 2
            cur.append((x, y))
        elif cmd == 'H':
            x = num(); i += 1
            cur.append((x, y))
        elif cmd == 'V':
            y = num(); i += 1
            cur.append((x, y))
        elif cmd == 'C':
            x1, y1, x2, y2, x3, y3 = (float(t) for t in tok[i:i + 6]); i += 6
            for s in range(1, steps + 1):
                t = s / steps
                a, b, c, e = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3
                cur.append((a * x + b * x1 + c * x2 + e * x3, a * y + b * y1 + c * y2 + e * y3))
            x, y = x3, y3
    if cur:
        out.append(cur)
    return out


def bounds(paths):
    pts = [p for d in paths for sp in subpaths(d) for p in sp]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def shape(paths, width, color=(255, 255, 255, 255)):
    """The given paths, cropped to their bounds and scaled to `width` px, in one colour."""
    x0, y0, x1, y1 = bounds(paths)
    k = width * SS / (x1 - x0)
    w, h = round((x1 - x0) * k), round((y1 - y0) * k)
    mask = Image.new('1', (w, h), 0)
    for d in paths:
        one = Image.new('1', (w, h), 0)
        for sp in subpaths(d):
            hole = Image.new('1', (w, h), 0)
            ImageDraw.Draw(hole).polygon([((x - x0) * k, (y - y0) * k) for x, y in sp], fill=1)
            one = ImageChops.logical_xor(one, hole)  # even-odd, so letters keep their counters
        mask = ImageChops.logical_or(mask, one)
    alpha = mask.convert('L').resize((round(w / SS), round(h / SS)), Image.LANCZOS)
    img = Image.new('RGBA', alpha.size, color)
    img.putalpha(alpha)
    return img


def gradient(size):
    """Diagonal brand gradient, deep blue (top left) to light blue (bottom right)."""
    img = Image.new('RGB', (size, size))
    px = img.load()
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * (size - 1))
            px[x, y] = tuple(round(DEEP[i] + (LIGHT[i] - DEEP[i]) * t) for i in range(3))
    return img


def centred(canvas, art, dy=0):
    canvas.alpha_composite(art, ((canvas.width - art.width) // 2, (canvas.height - art.height) // 2 + dy))
    return canvas


def rounded_mask(size, radius):
    m = Image.new('L', (size * SS, size * SS), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size * SS - 1, size * SS - 1], radius=radius * SS, fill=255)
    return m.resize((size, size), Image.LANCZOS)


def blank(size):
    return Image.new('RGBA', (size, size), (0, 0, 0, 0))


# ---------- write the files ----------

# In-app logo: mark + wordmark in the site's black, on transparent.
shape(MARK + WORDS, 900, (15, 15, 17, 255)).save(OUT + 'logo.png')

# App icon (iOS, and the store): white mark on the brand gradient, full-bleed; the system rounds the corners.
centred(gradient(1024).convert('RGBA'), shape(MARK, 560), dy=14).convert('RGB').save(OUT + 'icon.png')

# Android adaptive icon: background, foreground inside the safe zone, and a one-colour version.
gradient(1024).save(OUT + 'android-icon-background.png')
centred(blank(1024), shape(MARK, 400), dy=10).save(OUT + 'android-icon-foreground.png')
centred(blank(1024), shape(MARK, 400), dy=10).save(OUT + 'android-icon-monochrome.png')

# Splash: the white mark on the blue splash background set in app.json.
shape(MARK, 400).save(OUT + 'splash-icon.png')

# Browser tab icon: the app icon as a small rounded tile.
tile = centred(gradient(256).convert('RGBA'), shape(MARK, 150), dy=4)
tile.putalpha(rounded_mask(256, 60))
tile.resize((64, 64), Image.LANCZOS).save(OUT + 'favicon.png')

print('icons written to', OUT)


# ---------- web tab bar icons ----------
# The web preview's tab bar used an icon font (about 1 MB) that could arrive late or not at
# all, leaving the tabs blank. These three small images ship with the app instead, so the
# tab icons always show. White on transparent; the app tints them.

import math

T = 96           # 24 pt at 4x
TS = T * SS
STROKE = 7 * SS


def tab_canvas():
    return Image.new('L', (TS, TS), 0)


def save_tab(mask, name):
    alpha = mask.resize((T, T), Image.LANCZOS)
    img = Image.new('RGBA', (T, T), (255, 255, 255, 255))
    img.putalpha(alpha)
    img.save(OUT + name)


def u(v):
    """96-px design units to supersampled pixels."""
    return v * SS


# Create: a plus in a circle.
m = tab_canvas()
d = ImageDraw.Draw(m)
d.ellipse([u(9), u(9), u(87), u(87)], outline=255, width=STROKE)
d.rounded_rectangle([u(44.5), u(28), u(51.5), u(68)], radius=u(3.5), fill=255)
d.rounded_rectangle([u(28), u(44.5), u(68), u(51.5)], radius=u(3.5), fill=255)
save_tab(m, 'tab-create.png')

# Projects: a video frame with a play triangle, and the edge of another frame behind it.
m = tab_canvas()
d = ImageDraw.Draw(m)
d.rounded_rectangle([u(9), u(27), u(69), u(87)], radius=u(9), outline=255, width=STROKE)   # the frame behind
d.rectangle([u(20), u(0), u(96), u(76)], fill=0)                                            # keep only its left and bottom edge
d.rounded_rectangle([u(27), u(9), u(87), u(69)], radius=u(9), outline=255, width=STROKE)   # the frame in front
d.polygon([(u(49), u(27)), (u(49), u(51)), (u(69), u(39))], fill=255)
save_tab(m, 'tab-projects.png')


def gear(body, tip, tooth, teeth=8):
    """A solid gear: a disc of radius `body` with `teeth` rounded teeth reaching out to `tip`."""
    g = tab_canvas()
    gd = ImageDraw.Draw(g)
    c = TS / 2
    gd.ellipse([c - u(body), c - u(body), c + u(body), c + u(body)], fill=255)
    for i in range(teeth):
        a = i * 2 * math.pi / teeth
        dx, dy = math.cos(a), math.sin(a)
        px, py = -dy, dx
        h = u(tooth) / 2
        r0, r1 = u(body - 6), u(tip)
        pts = [(c + dx * r0 + px * h, c + dy * r0 + py * h), (c + dx * r1 + px * h * 0.72, c + dy * r1 + py * h * 0.72),
               (c + dx * r1 - px * h * 0.72, c + dy * r1 - py * h * 0.72), (c + dx * r0 - px * h, c + dy * r0 - py * h)]
        gd.polygon(pts, fill=255)
    return g


# Settings: a gear drawn as an outline, with a ring in the middle.
outer = gear(31, 42, 22)
inner = gear(24, 35, 12)
m = ImageChops.subtract(outer, inner)
d = ImageDraw.Draw(m)
d.ellipse([u(34), u(34), u(62), u(62)], outline=255, width=STROKE)
save_tab(m, 'tab-settings.png')

print('tab icons written to', OUT)
