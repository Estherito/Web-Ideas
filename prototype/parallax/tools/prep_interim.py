#!/usr/bin/env python3
"""Build INTERIM scene stills from the supplied grayscale photographic references.

These are honest fallbacks while the final layered masters, film and depth maps
are produced: one flattened photograph per scene, graded to the shared
monochrome standard (black point 4, white point 251, one grain setting).
Every output is recorded in assets/interim-provenance.json with its source,
crop and upscale factor. Nothing here is a layer, a film frame or a depth map.

    python3 tools/prep_interim.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
REF = ROOT / "masters" / "references"
OUT = ROOT / "assets" / "scenes"
BLACK, WHITE, GRAIN_SIGMA = 4, 251, 2.2
DESK, MOB = (1920, 1080), (1080, 1920)

# scene -> (desktop source, mobile source or None, mobile crop focus x 0..1)
PLAN = {
    "s01-horizon": ("horizon-desktop.png", "horizon-mobile.png", 0.5),
    "s02-threshold": ("city-reference.png", None, 0.56),
    "s03-window": ("terrace-reference.png", None, 0.62),
    "s04-open": ("open-landscape-reference.png", None, 0.55),
}


def grade(img: Image.Image, seed: int) -> Image.Image:
    a = np.asarray(img.convert("L"), np.float64)
    lo, hi = np.percentile(a, 0.3), np.percentile(a, 99.7)
    a = (a - lo) / max(1.0, hi - lo)
    a = BLACK + np.clip(a, 0, 1) * (WHITE - BLACK)
    a += np.random.default_rng(seed).normal(0, GRAIN_SIGMA, a.shape)
    a = np.clip(a, BLACK, WHITE).astype(np.uint8)
    return Image.merge("RGB", [Image.fromarray(a, "L")] * 3)


def cover(img: Image.Image, size, focus_x=0.5):
    tw, th = size
    tr = tw / th
    if img.width / img.height > tr:  # too wide: crop width around focus
        cw = round(img.height * tr)
        left = int(np.clip(focus_x * img.width - cw / 2, 0, img.width - cw))
        box = (left, 0, left + cw, img.height)
    else:
        ch = round(img.width / tr)
        top = (img.height - ch) // 2
        box = (0, top, img.width, top + ch)
    crop = img.crop(box)
    scale = tw / crop.width
    return crop.resize(size, Image.LANCZOS), box, scale


def main():
    prov = {}
    for i, (sid, (dsrc, msrc, fx)) in enumerate(PLAN.items()):
        entries = {}
        for form, src, size in (("desktop", dsrc, DESK), ("mobile", msrc or dsrc, MOB)):
            im = Image.open(REF / src)
            out, box, scale = cover(im, size, fx if form == "mobile" and not msrc else 0.5)
            out = grade(out, seed=100 + i * 2 + (form == "mobile"))
            dest = OUT / sid / form / "still.webp"
            dest.parent.mkdir(parents=True, exist_ok=True)
            out.save(dest, "WEBP", quality=82, method=6)
            entries[form] = {
                "file": str(dest.relative_to(ROOT / "assets")),
                "source": f"masters/references/{src}",
                "source_size": list(im.size),
                "source_bit_depth": 8,
                "crop_box": list(box),
                "upscale": round(scale, 3),
                "grade": {"black": BLACK, "white": WHITE, "grain_sigma": GRAIN_SIGMA},
                "kb": round(dest.stat().st_size / 1024),
            }
        prov[sid] = entries
    (ROOT / "assets" / "interim-provenance.json").write_text(json.dumps(
        {"note": "Interim flattened stills from supplied references. Not final layers, film or depth maps.", "scenes": prov}, indent=2))
    for sid, e in prov.items():
        print(sid, {f: (v["upscale"], v["kb"]) for f, v in e.items()})


if __name__ == "__main__":
    main()
