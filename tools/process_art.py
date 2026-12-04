#!/usr/bin/env python3
"""Turn the beancat images in art/incoming/ into game-ready assets in public/assets/.

- Cut-outs (characters, props, items, UI): white background -> transparent, trimmed,
  scaled down, saved as WebP with alpha.
- Sheets (fx-*): every separate piece is cut out into its own file.
- Ground textures: made to tile (offset-and-blend), saved as WebP.
- Writes assets/manifest.json (file, source, sha256, date).

Run: python3 tools/process_art.py   (needs Pillow, numpy, scipy)
"""
import hashlib
import json
import os
import sys
from datetime import date

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "art", "incoming")
OUT = os.path.join(ROOT, "public", "assets")
MANIFEST = os.path.join(ROOT, "assets", "manifest.json")

# Source files are art/incoming/<name>-<variant>.jpg (the asset catalog names in
# docs/PROJECT_CONTEXT.md section 5). Output drops the variant: sprites/<name>.webp.
# This first pass covers the park and everything shared; other districts come later.

# source stem -> max size in px of the longest side
CUTOUTS = {
    # pigeon
    "char-pigeon-front-a": 512, "char-pigeon-back-a": 512, "char-pigeon-34-a": 512,
    "char-pigeon-fly-top-a": 640, "char-pigeon-fly-side-a": 512, "char-pigeon-glide-a": 640,
    "char-pigeon-land-a": 512, "char-pigeon-deliver-a": 512, "char-pigeon-celebrate-a": 512,
    "char-pigeon-stunned-a": 512, "char-pigeon-sad-a": 512,
    # cat
    "char-cat-crouch-a": 512, "char-cat-side-a": 512, "char-cat-front-a": 512,
    "char-cat-34-a": 512, "char-cat-back-a": 512, "char-cat-pounce-a": 512,
    # crow and hawk (ready for later steps)
    "char-crow-front-a": 512, "char-crow-run-a": 512, "char-crow-fly-top-a": 512,
    "char-hawk-front-a": 512, "char-hawk-34-a": 512, "char-hawk-fly-top-a": 640,
    "char-hawk-dive-a": 512,
    # recipients
    "npc-hedgehog-a": 512, "npc-rabbit-a": 512, "npc-mouse-a": 512, "npc-duck-a": 512,
    "npc-badger-a": 512,
    # park props
    "prop-mailbox-a": 384, "prop-bush-a": 512, "prop-flowerbed-a": 512,
    "prop-tree-small-a": 512, "prop-tree-big-a": 1024, "prop-house-door-a": 512,
    "prop-lamppost-a": 512, "prop-bench-a": 512, "prop-postoffice-a": 1024,
    "prop-fountain-a": 1024,
    # hazards and pickups
    "hz-flowerpot-a": 384, "hz-thistle-a": 384, "pk-letter-a": 256,
    # ui and effects
    "ui-panel-a": 768, "logo-a": 1024, "fx-delivery-burst-a": 512, "fx-framing-leaves-a": 1792,
}

# white characters need a stricter "is this background?" test
THRESH = {"npc-duck-a": 251}

SHEETS = {  # source stem -> max size per piece
    "fx-feathers-a": 96, "fx-dust-a": 128, "fx-sparkles-a": 96,
    "fx-butterflies-a": 96, "fx-leaves-a": 96, "char-pigeon-parts-a": 384,
}

TEXTURES = {  # source stem -> (size, saturation multiplier)
    "ground-cobble-a": (1024, 1.0),
    "ground-grass-a": (1024, 0.72),  # catalog: tone down, too saturated
    "ground-dirtpath-a": (512, 1.0),
    "ground-water-a": (512, 1.0),
}


def out_name(stem):
    return stem[:-2] if stem[-2:] in ("-a", "-b", "-c") else stem


def bg_mask(img, thresh=232, sat=28):
    """True where the pixel is white background connected to the image border."""
    a = np.asarray(img.convert("RGB")).astype(np.int16)
    mn = a.min(axis=2)
    mx = a.max(axis=2)
    whiteish = (mn >= thresh) & ((mx - mn) <= sat)
    lab, _ = ndimage.label(whiteish)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    border.discard(0)
    return np.isin(lab, list(border))


def cutout(img, thresh=232):
    bg = bg_mask(img, thresh)
    # grow the object slightly into the bg so no white halo is left, then feather
    obj = ~bg
    obj = ndimage.binary_opening(obj, iterations=1)
    alpha = Image.fromarray((obj * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))
    alpha = alpha.filter(ImageFilter.GaussianBlur(1.2))
    rgba = img.convert("RGBA")
    rgba.putalpha(alpha)
    # remove the white fringe: un-premultiply against white where alpha is partial
    arr = np.asarray(rgba).astype(np.float32)
    al = arr[..., 3:4] / 255.0
    edge = (al > 0.02) & (al < 0.98)
    rgb = arr[..., :3]
    fixed = np.clip((rgb - 255.0 * (1 - al)) / np.maximum(al, 0.02), 0, 255)
    arr[..., :3] = np.where(edge, fixed, rgb)
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def trim(rgba, pad=4):
    bbox = rgba.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    if not bbox:
        return rgba
    l, t, r, b = bbox
    return rgba.crop((max(0, l - pad), max(0, t - pad), min(rgba.width, r + pad), min(rgba.height, b + pad)))


def fit(img, size):
    img = img.copy()
    img.thumbnail((size, size), Image.LANCZOS)
    return img


def make_tileable(img):
    a = np.asarray(img.convert("RGB")).astype(np.float32)
    h, w, _ = a.shape
    rolled = np.roll(np.roll(a, h // 2, axis=0), w // 2, axis=1)
    y = np.abs(np.linspace(-1, 1, h))[:, None]
    x = np.abs(np.linspace(-1, 1, w))[None, :]
    d = np.maximum(x, y)
    wgt = np.clip((1 - d) / 0.45, 0, 1)[..., None]
    wgt = wgt * wgt * (3 - 2 * wgt)
    out = a * wgt + rolled * (1 - wgt)
    return Image.fromarray(out.astype(np.uint8))


def sha(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def save(img, rel, src, entries, quality=90):
    path = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, "WEBP", quality=quality, method=6)
    entries.append({
        "file": "public/assets/" + rel,
        "source": "art/incoming/" + os.path.basename(src),
        "source_sha256": sha(src),
        "made_with": "Grok Imagine via beancat.ai",
        "processed": str(date.today()),
    })


def find(stem):
    for ext in (".jpg", ".jpeg", ".png", ".webp"):
        p = os.path.join(SRC, stem + ext)
        if os.path.exists(p):
            return p
    sys.exit(f"missing source: {stem}")


def main():
    only = set(sys.argv[1:])  # optional: process only these stems (manifest is then partial)
    entries = []
    for stem, size in CUTOUTS.items():
        if only and stem not in only:
            continue
        src = find(stem)
        img = Image.open(src)
        save(fit(trim(cutout(img, THRESH.get(stem, 232))), size), f"sprites/{out_name(stem)}.webp", src, entries)
        print("cutout", stem)

    for stem, size in SHEETS.items():
        if only and stem not in only:
            continue
        src = find(stem)
        img = Image.open(src)
        rgba = cutout(img)
        obj = np.asarray(rgba.getchannel("A")) > 20
        obj = ndimage.binary_dilation(obj, iterations=6)
        lab, n = ndimage.label(obj)
        boxes = ndimage.find_objects(lab)
        pieces = [(b[1].start, b[0].start, b[1].stop, b[0].stop) for b in boxes]
        big = max((r - l) * (bt - t) for l, t, r, bt in pieces)
        pieces = [p for p in pieces if (p[2] - p[0]) * (p[3] - p[1]) > big * 0.08]
        pieces.sort(key=lambda p: (p[1] // 150, p[0]))
        for i, box in enumerate(pieces):
            save(fit(trim(rgba.crop(box)), size), f"fx/{out_name(stem)}-{i}.webp", src, entries)
        print("sheet", stem, len(pieces), "pieces")

    for stem, (size, sat) in TEXTURES.items():
        if only and stem not in only:
            continue
        src = find(stem)
        img = Image.open(src).convert("RGB")
        s = min(img.size)
        img = img.crop(((img.width - s) // 2, (img.height - s) // 2, (img.width + s) // 2, (img.height + s) // 2))
        img = make_tileable(img.resize((size, size), Image.LANCZOS))
        if sat != 1.0:
            from PIL import ImageEnhance
            img = ImageEnhance.Color(img).enhance(sat)
        save(img, f"textures/{out_name(stem)}.webp", src, entries, quality=85)
        print("texture", stem)

    if only:
        print("partial run: manifest not rewritten")
        return
    os.makedirs(os.path.dirname(MANIFEST), exist_ok=True)
    with open(MANIFEST, "w") as f:
        json.dump({"note": "Generated by tools/process_art.py. Do not edit by hand.", "assets": entries}, f, indent=1)
    print(len(entries), "assets")


if __name__ == "__main__":
    main()
