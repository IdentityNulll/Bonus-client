#!/usr/bin/env python3
"""
Generates every PWA icon the app needs, from one source image or from the
built-in gift glyph.

    python3 scripts/make-icons.py                 # draw the default glyph
    python3 scripts/make-icons.py logo.png        # use your own logo

The sizes and the padding are not arbitrary:
  * maskable icons get extra padding because Android crops them to its own
    shape, and anything outside the inner 80% can be cut off;
  * the Apple icon is flattened onto the brand colour because iOS paints
    transparency black rather than leaving it clear.

Needs Pillow:  pip install pillow
"""
import os
import sys

from PIL import Image, ImageDraw

BRAND = (61, 90, 241)  # matches Palette.primary on iOS and LightPrimary on Android
WHITE = (255, 255, 255)
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'icons')


def draw_glyph(size, pad_ratio, rounded):
    """The fallback mark: a wrapped gift, drawn to scale."""
    s = size
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded:
        d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.22), fill=BRAND)
    else:
        d.rectangle([0, 0, s - 1, s - 1], fill=BRAND)

    pad = int(s * pad_ratio)
    x0, y0, x1, y1 = pad, pad, s - pad, s - pad
    w, h = x1 - x0, y1 - y0
    lid_h = int(h * 0.20)

    d.rounded_rectangle([x0, y0 + int(h * 0.14), x1, y0 + lid_h + int(h * 0.14)],
                        radius=max(2, int(h * 0.05)), fill=WHITE)
    d.rounded_rectangle([x0 + int(w * 0.06), y0 + lid_h + int(h * 0.16),
                         x1 - int(w * 0.06), y1],
                        radius=max(2, int(h * 0.05)), fill=WHITE)
    rib = max(2, int(w * 0.10))
    cx = (x0 + x1) // 2
    d.rectangle([cx - rib // 2, y0 + int(h * 0.14), cx + rib // 2, y1], fill=BRAND)
    bow = int(w * 0.16)
    by = y0 + int(h * 0.14)
    d.ellipse([cx - bow - rib // 2, by - bow, cx - rib // 2, by + int(bow * 0.3)], fill=WHITE)
    d.ellipse([cx + rib // 2, by - bow, cx + bow + rib // 2, by + int(bow * 0.3)], fill=WHITE)
    return img


def from_logo(src, size, pad_ratio, rounded):
    """Your logo, centred on the brand colour with the right safe-zone padding."""
    canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(canvas)
    if rounded:
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 0.22), fill=BRAND)
    else:
        d.rectangle([0, 0, size - 1, size - 1], fill=BRAND)

    inner = size - 2 * int(size * pad_ratio)
    logo = src.copy()
    logo.thumbnail((inner, inner), Image.LANCZOS)
    canvas.paste(logo, ((size - logo.width) // 2, (size - logo.height) // 2),
                 logo if logo.mode in ('RGBA', 'LA') else None)
    return canvas


def main():
    src = None
    if len(sys.argv) > 1:
        src = Image.open(sys.argv[1]).convert('RGBA')
        print(f'using {sys.argv[1]}')
    else:
        print('no logo given — drawing the built-in glyph')

    make = (lambda s, p, r: from_logo(src, s, p, r)) if src else draw_glyph
    os.makedirs(OUT, exist_ok=True)

    for size in (192, 512):
        make(size, 0.20, True).save(f'{OUT}/icon-{size}.png')
        # Android crops maskable icons, so keep the mark inside the safe zone.
        make(size, 0.28, False).save(f'{OUT}/maskable-{size}.png')

    # iOS paints alpha black, so flatten it.
    make(180, 0.20, False).convert('RGB').save(f'{OUT}/apple-touch-icon.png')
    make(32, 0.16, True).save(f'{OUT}/favicon-32.png')

    for f in sorted(os.listdir(OUT)):
        print(f'  {f}')


if __name__ == '__main__':
    main()
