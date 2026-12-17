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

BRAND = (254, 206, 10)  # ZERO MAX yellow, #FECE0A — the logo's fill
INK = (10, 10, 9)        # #0A0A09, the glyph colour, same as the in-app pill
WHITE = (255, 255, 255)
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'icons')


def draw_glyph(size, pad_ratio, rounded):
    """
    The fallback mark: a black percent sign on ZERO MAX yellow — the same
    yellow-fill / black-glyph pairing the app uses for its header pill.

    The percent is drawn from primitives rather than set in a font, so it stays
    identical at 32px and 512px and does not depend on what fonts the machine
    generating the icons happens to have.
    """
    s = size
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded:
        d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.22), fill=BRAND)
    else:
        d.rectangle([0, 0, s - 1, s - 1], fill=BRAND)

    pad = int(s * pad_ratio)
    x0, y0 = pad, pad
    box = s - 2 * pad

    # Proportions of the percent: two rings on a diagonal bar.
    ring = box * 0.34          # outer diameter of each ring
    stroke = max(2, box * 0.11)
    bar = max(2, box * 0.105)

    # The diagonal, drawn first so the rings sit cleanly at its ends.
    d.line(
        [x0 + box * 0.80, y0 + box * 0.16, x0 + box * 0.20, y0 + box * 0.84],
        fill=INK, width=int(round(bar)),
    )

    def ring_at(cx, cy):
        r = ring / 2
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=INK)
        inner = r - stroke
        if inner > 0:
            d.ellipse([cx - inner, cy - inner, cx + inner, cy + inner], fill=BRAND)

    ring_at(x0 + box * 0.235, y0 + box * 0.235)
    ring_at(x0 + box * 0.765, y0 + box * 0.765)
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
