#!/usr/bin/env python3
"""Turn production masters into web-ready assets for the parallax engine.

Masters go in  prototype/parallax/masters/  (not deployed), using the layout in
ASSET_SPEC.md section 4. This script writes the web versions into assets/,
forcing strict grayscale (R=G=B) and the delivery sizes and quality from the spec.

    python3 tools/prep_assets.py                 # all scenes in the manifest
    python3 tools/prep_assets.py s01-horizon     # one scene

Image sequences are prepared from video with tools/prep_sequence.sh.
Requires Pillow (pip install pillow). No network, no AI services.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
MASTERS = ROOT / "masters"
ASSETS = ROOT / "assets"

# delivery sizes (long edge first for each form factor)
DELIVERY = {"desktop": (2560, 1440), "mobile": (1080, 1920)}
QUALITY = {"layer": 80, "color": 82, "depth": 90, "poster": 72}


def gray(img: Image.Image, keep_alpha: bool) -> Image.Image:
    """Force strict grayscale; keep straight alpha for layers."""
    if keep_alpha:
        rgba = img.convert("RGBA")
        l = rgba.convert("L")
        a = rgba.getchannel("A")
        return Image.merge("RGBA", (l, l, l, a))
    l = img.convert("L")
    return Image.merge("RGB", (l, l, l))


def fit(img: Image.Image, size) -> Image.Image:
    """Cover-fit to the delivery size, centred (masters should already match the aspect)."""
    tw, th = size
    s = max(tw / img.width, th / img.height)
    r = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    left, top = (r.width - tw) // 2, (r.height - th) // 2
    return r.crop((left, top, left + tw, top + th))


def find_master(base: Path):
    for ext in (".png", ".tif", ".tiff", ".psd", ".webp", ".jpg"):
        p = base.with_suffix(ext)
        if p.exists():
            return p
    return None


def out_path(rel: str) -> Path:
    p = ASSETS / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    return p


def prep_scene(scene: dict) -> list[str]:
    done = []
    sid = scene["id"]
    for form in ("desktop", "mobile"):
        mdir = MASTERS / sid / form
        if scene["type"] == "layers":
            for layer in scene["layers"]:
                src = find_master(mdir / layer["id"])
                if not src:
                    continue
                im = gray(Image.open(src), keep_alpha=layer["depth"] > 0)
                fit(im, DELIVERY[form]).save(out_path(layer["src"][form]), "WEBP", quality=QUALITY["layer"], method=6)
                done.append(layer["src"][form])
        elif scene["type"] == "depth":
            for key, q in (("color", QUALITY["color"]), ("depthMap", QUALITY["depth"])):
                src = find_master(mdir / ("depth" if key == "depthMap" else "color"))
                if not src:
                    continue
                im = gray(Image.open(src), keep_alpha=False)
                fit(im, DELIVERY[form]).save(out_path(scene[key][form]), "WEBP", quality=q, method=6)
                done.append(scene[key][form])
    return done


def main(argv):
    manifest = json.loads((ASSETS / "manifest.json").read_text())
    wanted = set(argv[1:])
    total = []
    for scene in manifest["scenes"]:
        if wanted and scene["id"] not in wanted:
            continue
        written = prep_scene(scene)
        total += written
        print(f"{scene['id']}: {len(written)} file(s)")
    if not total:
        print(f"No masters found under {MASTERS}. See ASSET_SPEC.md section 4.")
    else:
        print("Done. Run tools/check_assets.py to validate.")


if __name__ == "__main__":
    main(sys.argv)
