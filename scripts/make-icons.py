"""
Draws the Viblo mark and writes every icon the app needs. Run from the project root:

    python scripts/make-icons.py

The mark is original artwork made here (a rounded white V on the brand gradient); nothing
is taken from viblo.ai. Needs Pillow (pip install pillow).
"""
from PIL import Image, ImageDraw

DEEP = (25, 65, 227)    # Colors.blueDeep  #1941E3
LIGHT = (86, 105, 255)  # Colors.blueLight #5669FF
SS = 4                  # supersampling, for smooth edges


def gradient(size):
    """Diagonal brand gradient, deep blue (top left) to light blue (bottom right)."""
    img = Image.new('RGB', (size, size))
    px = img.load()
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * (size - 1))
            px[x, y] = tuple(round(DEEP[i] + (LIGHT[i] - DEEP[i]) * t) for i in range(3))
    return img


def v_mark(size, scale=1.0, color=(255, 255, 255, 255)):
    """A thick V with round ends, centred, on a transparent square."""
    big = size * SS
    img = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # Unit-square points, scaled around the centre. Nudged down a touch so it looks centred.
    pts = [(0.265, 0.315), (0.5, 0.715), (0.735, 0.315)]
    pts = [((x - 0.5) * scale + 0.5, (y - 0.515) * scale + 0.515) for x, y in pts]
    pts = [(x * big, y * big) for x, y in pts]
    w = 0.155 * scale * big
    d.line(pts, fill=color, width=round(w), joint='curve')
    for x, y in pts:
        d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=color)
    return img.resize((size, size), Image.LANCZOS)


def rounded_mask(size, radius):
    big = size * SS
    m = Image.new('L', (big, big), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, big - 1, big - 1], radius=radius * SS, fill=255)
    return m.resize((size, size), Image.LANCZOS)


def on_gradient(size, scale=1.0):
    img = gradient(size).convert('RGBA')
    img.alpha_composite(v_mark(size, scale))
    return img


out = 'assets/images/'

# App icon (iOS, and the store): full-bleed square; the system rounds the corners.
on_gradient(1024).convert('RGB').save(out + 'icon.png')

# Android adaptive icon: background + foreground kept inside the safe zone, and a one-colour version.
gradient(1024).save(out + 'android-icon-background.png')
v_mark(1024, 0.62).save(out + 'android-icon-foreground.png')
v_mark(1024, 0.62).save(out + 'android-icon-monochrome.png')

# Splash: the white V on the blue splash background set in app.json.
v_mark(400, 1.25).save(out + 'splash-icon.png')

# In-app logo mark and the browser tab icon: the same tile with rounded corners.
tile = on_gradient(256)
tile.putalpha(rounded_mask(256, 72))
tile.save(out + 'mark.png')
tile.resize((64, 64), Image.LANCZOS).save(out + 'favicon.png')

print('icons written to', out)
